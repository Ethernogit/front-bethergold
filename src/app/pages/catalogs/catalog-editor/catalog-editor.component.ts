import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CatalogService } from '../../../shared/services/catalog.service';
import { CatalogPdfService } from '../../../shared/services/catalog-pdf.service';
import { LoginService } from '../../../shared/services/auth/login.service';
import { PermissionService } from '../../../shared/services/auth/permission.service';
import { ToastService } from '../../../shared/services/toast.service';
import { Product } from '../../../shared/services/product.service';
import { ModalComponent } from '../../../shared/components/ui/modal/modal.component';
import { Catalog, CatalogLayout, CatalogPayload, SuggestedGroup } from '../../../shared/interfaces/catalog.interfaces';
import { CatalogEntryListComponent } from '../catalog-entry-list/catalog-entry-list.component';
import { CatalogPiecePickerComponent } from '../catalog-piece-picker/catalog-piece-picker.component';
import {
    EditorEntry,
    availablePieces,
    dropUnavailable,
    entryThumb,
    fromCatalogEntry,
    fromProduct,
    groupByProductIds,
    toPayload
} from './editor-entry';

// Mismos topes que el back (utils/constants/catalogs.js)
const MAX_PIECES = 500;
const MAX_ENTRIES = 200;

export const LAYOUT_OPTIONS: { value: CatalogLayout; label: string; help: string }[] = [
    { value: 'grid4', label: 'Grande', help: '2 columnas · 4 piezas por hoja' },
    { value: 'grid6', label: 'Compacto', help: '3 columnas · de 6 a 9 por hoja' }
];

// validUntil llega como el fin del día de México; el campo de fecha quiere "AAAA-MM-DD"
const toDateInput = (iso?: string | null): string =>
    (iso ? new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date(iso)) : '');

@Component({
    selector: 'app-catalog-editor',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, ModalComponent, CatalogEntryListComponent, CatalogPiecePickerComponent],
    templateUrl: './catalog-editor.component.html',
    // app-modal (z-99999) queda debajo del menú lateral (z-[100001]); aquí se sube solo para catálogos
    host: { class: '[&_.modal]:z-[100002]' }
})
export class CatalogEditorComponent implements OnInit, OnDestroy {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private catalogService = inject(CatalogService);
    private catalogPdf = inject(CatalogPdfService);
    private loginService = inject(LoginService);
    private permissionService = inject(PermissionService);
    private toastService = inject(ToastService);

    readonly layouts = LAYOUT_OPTIONS;

    /** El catálogo como quedó guardado, ya resuelto por el back: de aquí sale el PDF */
    catalog = signal<Catalog | null>(null);
    loading = signal(false);
    notFound = signal(false);
    saving = signal(false);
    /** Hay cambios en pantalla que todavía no se guardan */
    dirty = signal(false);

    title = signal('');
    subtitle = signal('');
    validUntil = signal('');
    whatsapp = signal('');
    layout = signal<CatalogLayout>('grid4');
    showPrices = signal(true);
    showDiscounts = signal(true);
    entries = signal<EditorEntry[]>([]);

    pickerOpen = signal(false);
    suggesting = signal(false);
    suggestions = signal<SuggestedGroup[] | null>(null);

    generating = signal(false);
    /** PDF ya generado: con él se descarga, se abre o se comparte al instante */
    pdfFile = signal<File | null>(null);
    canShareFile = signal(false);

    isNew = computed(() => !this.catalog());
    canEdit = computed(() => this.permissionService.hasPermission(this.isNew() ? 'catalogs:create' : 'catalogs:update'));
    pieceIds = computed(() => new Set(this.entries().flatMap(e => e.pieces.map(p => p.productId))));
    room = computed(() => MAX_PIECES - this.pieceIds().size);
    hiddenEntries = computed(() => this.entries().filter(e => availablePieces(e).length === 0).length);
    goneGroupPieces = computed(() => this.entries()
        .filter(e => availablePieces(e).length > 0)
        .reduce((n, e) => n + e.pieces.length - availablePieces(e).length, 0));
    withoutPhoto = computed(() => this.entries().filter(e => availablePieces(e).length > 0 && !entryThumb(e)).length);
    /** Piezas sueltas: entre ellas se buscan los grupos sugeridos */
    loosePieceIds = computed(() => this.entries().filter(e => e.kind === 'product').map(e => e.pieces[0].productId));
    visibleInPdf = computed(() => {
        const catalog = this.catalog();
        return catalog ? this.catalogPdf.visibleCount(catalog) : 0;
    });

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (!id) return;

        this.loading.set(true);
        this.catalogService.getCatalog(id)
            .pipe(finalize(() => this.loading.set(false)))
            .subscribe({
                next: (res) => this.applySaved(res.data.catalog),
                error: () => this.notFound.set(true)
            });
    }

    ngOnDestroy(): void {
        this.dropPdf();
    }

    /** Cualquier cambio en pantalla deja el PDF generado sin vigencia */
    touch() {
        this.dirty.set(true);
        this.dropPdf();
    }

    onEntriesChange(entries: EditorEntry[]) {
        this.entries.set(entries);
        this.touch();
    }

    onPiecesPicked(products: Product[]) {
        const known = this.pieceIds();
        const added = products.filter(p => p._id && !known.has(p._id)).map(fromProduct);
        if (this.entries().length + added.length > MAX_ENTRIES) {
            this.toastService.error(`Un catálogo admite hasta ${MAX_ENTRIES} renglones. Agrupa piezas iguales para que quepan más.`, 5000);
            return;
        }
        this.pickerOpen.set(false);
        if (added.length === 0) return;
        this.entries.update(list => [...list, ...added]);
        this.touch();
        this.toastService.success(added.length === 1 ? '1 pieza agregada' : `${added.length} piezas agregadas`);
    }

    removeUnavailable() {
        this.entries.update(dropUnavailable);
        this.touch();
    }

    suggestGroups() {
        const ids = this.loosePieceIds();
        if (ids.length < 2) {
            this.toastService.info('Agrega al menos dos piezas sueltas para buscar grupos.');
            return;
        }
        this.suggesting.set(true);
        this.catalogService.suggestGroups(ids)
            .pipe(finalize(() => this.suggesting.set(false)))
            .subscribe({
                next: (res) => {
                    if (res.data.groups.length === 0) {
                        this.toastService.info('No hay piezas con el mismo nombre y kilataje.');
                        return;
                    }
                    this.suggestions.set(res.data.groups);
                },
                error: (err) => this.toastService.error(this.apiMessage(err, 'No se pudieron buscar los grupos'))
            });
    }

    acceptGroup(group: SuggestedGroup) {
        this.entries.update(list => groupByProductIds(list, group.productIds, group.title));
        this.touch();
        const rest = (this.suggestions() || []).filter(g => g !== group);
        this.suggestions.set(rest.length ? rest : null);
    }

    acceptAllGroups() {
        (this.suggestions() || []).forEach(group => this.entries.update(list => groupByProductIds(list, group.productIds, group.title)));
        this.touch();
        this.suggestions.set(null);
    }

    save() {
        const title = this.title().trim();
        if (!title) {
            this.toastService.error('Ponle un título al catálogo.');
            return;
        }
        const saved = this.catalog();
        const sucursalId = saved?.sucursalId?._id || this.loginService.currentSucursal()?._id;
        if (!sucursalId) {
            this.toastService.error('Sesión inválida. Recargue la página.');
            return;
        }

        const payload: CatalogPayload = {
            title,
            sucursalId,
            subtitle: this.subtitle().trim() || null,
            validUntil: this.validUntil() || null,
            whatsapp: this.whatsapp().trim() || null,
            layout: this.layout(),
            showPrices: this.showPrices(),
            showDiscounts: this.showDiscounts(),
            entries: toPayload(this.entries())
        };

        this.saving.set(true);
        const request = saved ? this.catalogService.updateCatalog(saved._id, payload) : this.catalogService.createCatalog(payload);
        request.pipe(finalize(() => this.saving.set(false))).subscribe({
            next: (res) => {
                this.toastService.success('Catálogo guardado');
                this.applySaved(res.data.catalog);
                // Un catálogo nuevo ya tiene dirección propia: recargar no lo pierde
                if (!saved) this.router.navigate(['/catalogs', res.data.catalog._id], { replaceUrl: true });
            },
            error: (err) => this.toastService.error(this.apiMessage(err, 'No se pudo guardar el catálogo'), 5000)
        });
    }

    async generatePdf() {
        const catalog = this.catalog();
        if (!catalog || this.dirty() || this.generating()) return;
        this.generating.set(true);
        try {
            const { assets, missingPhotos } = await this.catalogPdf.prepare(catalog);
            const file = await this.catalogPdf.getFile(catalog, assets);
            this.pdfFile.set(file);
            this.canShareFile.set(!!navigator.canShare && navigator.canShare({ files: [file] }));
            if (missingPhotos > 0) {
                this.toastService.warning(`${missingPhotos} ${missingPhotos === 1 ? 'foto no se pudo bajar' : 'fotos no se pudieron bajar'}; esas piezas salen sin foto.`, 6000);
            }
        } catch {
            this.toastService.error('Error al generar el PDF.');
        } finally {
            this.generating.set(false);
        }
    }

    downloadPdf() {
        const file = this.pdfFile();
        if (!file) return;
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }

    /** En una pestaña nueva, con el visor del navegador: desde ahí se imprime */
    openPdf() {
        const file = this.pdfFile();
        if (!file) return;
        const url = URL.createObjectURL(file);
        if (!window.open(url, '_blank')) {
            this.toastService.warning('El navegador bloqueó la ventana. Permite ventanas emergentes para este sitio o usa Descargar.', 5000);
        }
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }

    sharePdf() {
        const file = this.pdfFile();
        const catalog = this.catalog();
        if (!file || !catalog) return;
        navigator.share({ files: [file], title: catalog.title, text: catalog.title })
            .catch((err: DOMException) => {
                // AbortError = el usuario cerró el menú sin elegir
                if (err.name !== 'AbortError') this.toastService.error('No se pudo compartir. Usa Descargar y adjunta el archivo.', 5000);
            });
    }

    private applySaved(catalog: Catalog) {
        this.catalog.set(catalog);
        this.title.set(catalog.title);
        this.subtitle.set(catalog.subtitle || '');
        this.validUntil.set(toDateInput(catalog.validUntil));
        this.whatsapp.set(catalog.whatsapp || '');
        this.layout.set(catalog.layout);
        this.showPrices.set(catalog.showPrices);
        this.showDiscounts.set(catalog.showDiscounts);
        this.entries.set(catalog.entries.map(fromCatalogEntry));
        this.dirty.set(false);
        this.dropPdf();
    }

    private dropPdf() {
        this.pdfFile.set(null);
    }

    // El back manda { error: { message, details } }. express-validator trae { msg } por campo;
    // el modelo manda el texto suelto, y en desarrollo se cuela el stack trace, que no se muestra.
    private apiMessage(err: HttpErrorResponse, fallback: string): string {
        const body = err?.error;
        const first = body?.error?.details?.[0];
        const detail = typeof first === 'string' ? (first.includes('\n    at ') ? null : first) : first?.msg;
        return detail || body?.error?.message || body?.message || fallback;
    }
}
