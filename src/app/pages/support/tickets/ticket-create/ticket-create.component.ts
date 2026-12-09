import { Component, OnDestroy, computed, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SupportService } from '../../../../services/support.service';
import { SupportTicketType } from '../../../../shared/interfaces/support-ticket.interfaces';
import { compressImage } from '../../../../shared/utils/image-compress';
import { supportErrorMessage } from '../support-ticket-ui';

interface PendingImage {
    blob: Blob;
    preview: string;
}

/** Same limit as the back (uploadSupportImages) */
const MAX_IMAGES = 3;

// Blocks "only spaces", which the back rejects
const NOT_BLANK = Validators.pattern(/\S/);

@Component({
    selector: 'app-ticket-create',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './ticket-create.component.html',
    host: { '(window:paste)': 'onPaste($event)' }
})
export class TicketCreateComponent implements OnDestroy {
    private fb = inject(FormBuilder);
    private supportService = inject(SupportService);

    close = output<boolean>();

    readonly maxImages = MAX_IMAGES;
    readonly typeOptions: { value: SupportTicketType; label: string }[] = [
        { value: 'bug', label: 'Error / Fallo' },
        { value: 'feature_request', label: 'Sugerencia' },
        { value: 'other', label: 'Otro' }
    ];

    ticketForm = this.fb.nonNullable.group({
        title: ['', [Validators.required, NOT_BLANK, Validators.maxLength(100)]],
        type: ['bug' as SupportTicketType, Validators.required],
        description: ['', [Validators.required, NOT_BLANK, Validators.maxLength(5000)]]
    });

    images = signal<PendingImage[]>([]);
    preparing = signal(false);
    isSubmitting = signal(false);
    imageError = signal<string | null>(null);
    submitError = signal<string | null>(null);
    canAddImages = computed(() => this.images().length < MAX_IMAGES);

    private destroyed = false;

    onFiles(event: Event) {
        const inputEl = event.target as HTMLInputElement;
        const files = Array.from(inputEl.files ?? []);
        inputEl.value = '';
        void this.addFiles(files);
    }

    /** Ctrl+V with a screenshot in the clipboard. Text still pastes normally into the fields. */
    onPaste(event: ClipboardEvent) {
        const files = Array.from(event.clipboardData?.files ?? []).filter(file => file.type.startsWith('image/'));
        if (files.length === 0) return;
        event.preventDefault();
        void this.addFiles(files);
    }

    /** Each image is compressed in the browser (JPEG, max 2000 px) before it is shown and sent */
    async addFiles(files: File[]) {
        if (files.length === 0 || this.preparing()) return;
        this.imageError.set(null);

        const images = files.filter(file => file.type.startsWith('image/'));
        if (images.length < files.length) {
            this.imageError.set('Solo se pueden adjuntar imágenes.');
        }

        this.preparing.set(true);
        for (const file of images) {
            if (this.images().length >= MAX_IMAGES) {
                this.imageError.set(`Puedes adjuntar hasta ${MAX_IMAGES} imágenes.`);
                break;
            }
            try {
                const blob = await compressImage(file);
                if (this.destroyed) break;
                this.images.update(list => [...list, { blob, preview: URL.createObjectURL(blob) }]);
            } catch (err) {
                this.imageError.set(err instanceof Error ? err.message : 'No se pudo leer la imagen.');
            }
        }
        this.preparing.set(false);
    }

    removeImage(index: number) {
        this.images.update(list => {
            URL.revokeObjectURL(list[index].preview);
            return list.filter((_, i) => i !== index);
        });
        this.imageError.set(null);
    }

    onSubmit() {
        if (this.ticketForm.invalid || this.isSubmitting() || this.preparing()) return;

        this.isSubmitting.set(true);
        this.submitError.set(null);
        this.supportService.createTicket(this.ticketForm.getRawValue(), this.images().map(image => image.blob)).subscribe({
            next: () => {
                this.isSubmitting.set(false);
                this.close.emit(true);
            },
            error: (err: HttpErrorResponse) => {
                this.isSubmitting.set(false);
                this.submitError.set(supportErrorMessage(err, 'No se pudo enviar el reporte. Intenta de nuevo.'));
            }
        });
    }

    onCancel() {
        this.close.emit(false);
    }

    ngOnDestroy() {
        this.destroyed = true;
        this.images().forEach(image => URL.revokeObjectURL(image.preview));
    }
}
