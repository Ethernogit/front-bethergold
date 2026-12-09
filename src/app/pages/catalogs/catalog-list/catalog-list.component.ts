import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CatalogService } from '../../../shared/services/catalog.service';
import { PermissionService } from '../../../shared/services/auth/permission.service';
import { ToastService } from '../../../shared/services/toast.service';
import { ModalComponent } from '../../../shared/components/ui/modal/modal.component';
import { CatalogListItem } from '../../../shared/interfaces/catalog.interfaces';

@Component({
    selector: 'app-catalog-list',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, ModalComponent],
    templateUrl: './catalog-list.component.html',
    styles: [`:host { display: flex; flex-direction: column; height: 100%; }`],
    // app-modal (z-99999) queda debajo del menú lateral (z-[100001]); aquí se sube solo para catálogos
    host: { class: '[&_.modal]:z-[100002]' }
})
export class CatalogListComponent implements OnInit {
    private catalogService = inject(CatalogService);
    private toastService = inject(ToastService);
    readonly permissionService = inject(PermissionService);

    catalogs = signal<CatalogListItem[]>([]);
    loading = signal(false);
    term = signal('');
    currentPage = signal(1);
    totalPages = signal(0);
    totalItems = signal(0);

    toDelete = signal<CatalogListItem | null>(null);
    deleting = signal(false);

    ngOnInit(): void {
        this.loadCatalogs();
    }

    loadCatalogs() {
        this.loading.set(true);
        this.catalogService.getCatalogs({ term: this.term().trim() || undefined, page: this.currentPage(), limit: 20 })
            .pipe(finalize(() => this.loading.set(false)))
            .subscribe({
                next: (res) => {
                    this.catalogs.set(res.data.catalogs);
                    this.totalPages.set(res.data.pagination.totalPages);
                    this.totalItems.set(res.data.pagination.totalItems);
                },
                error: (err) => this.toastService.error(this.apiMessage(err, 'Error al cargar los catálogos'))
            });
    }

    onSearch() {
        this.currentPage.set(1);
        this.loadCatalogs();
    }

    onPageChange(page: number) {
        this.currentPage.set(page);
        this.loadCatalogs();
    }

    confirmDelete() {
        const catalog = this.toDelete();
        if (!catalog) return;
        this.deleting.set(true);
        this.catalogService.deleteCatalog(catalog._id)
            .pipe(finalize(() => this.deleting.set(false)))
            .subscribe({
                next: () => {
                    this.toastService.success('Catálogo borrado');
                    this.toDelete.set(null);
                    this.loadCatalogs();
                },
                error: (err) => this.toastService.error(this.apiMessage(err, 'No se pudo borrar el catálogo'))
            });
    }

    piecesLabel(catalog: CatalogListItem): string {
        const pieces = `${catalog.pieceCount} ${catalog.pieceCount === 1 ? 'pieza' : 'piezas'}`;
        // Si hay grupos, hay menos renglones que piezas
        return catalog.entryCount < catalog.pieceCount ? `${pieces} en ${catalog.entryCount} renglones` : pieces;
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
