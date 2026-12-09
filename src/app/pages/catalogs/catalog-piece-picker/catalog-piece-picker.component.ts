import { Component, OnDestroy, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription, catchError, debounceTime, of, switchMap } from 'rxjs';
import { ProductService, Product } from '../../../shared/services/product.service';
import { CategoryService } from '../../../shared/services/category.service';
import { ModalComponent } from '../../../shared/components/ui/modal/modal.component';
import { Category, ProductStatus } from '../../../shared/interfaces/product.interfaces';

const PAGE_SIZE = 60;

interface ProductPage {
    data?: Product[];
    pagination?: { total: number };
}

/**
 * Elegir piezas del inventario para el catálogo: buscar, filtrar por categoría o por las que
 * ya tienen foto, y agregar varias de una vez. Solo lista las piezas en venta (activas).
 */
@Component({
    selector: 'app-catalog-piece-picker',
    standalone: true,
    imports: [CommonModule, FormsModule, ModalComponent],
    templateUrl: './catalog-piece-picker.component.html'
})
export class CatalogPiecePickerComponent implements OnInit, OnDestroy {
    private productService = inject(ProductService);
    private categoryService = inject(CategoryService);

    /** Piezas que ya están en el catálogo: se muestran, pero no se pueden volver a agregar */
    excludedIds = input<Set<string>>(new Set());
    /** Cuántas piezas más caben en el catálogo */
    room = input(500);
    close = output<void>();
    add = output<Product[]>();

    term = signal('');
    categoryId = signal('');
    onlyWithPhoto = signal(false);
    categories = signal<Category[]>([]);

    products = signal<Product[]>([]);
    total = signal(0);
    loading = signal(false);
    failed = signal(false);
    picked = signal<Map<string, Product>>(new Map());

    // "Solo con foto" filtra lo ya cargado: el listado del back no tiene ese filtro
    shown = computed(() => (this.onlyWithPhoto() ? this.products().filter(p => p.images?.length) : this.products()));
    hasMore = computed(() => this.products().length < this.total());
    selectable = computed(() => this.shown().filter(p => !this.excludedIds().has(p._id as string)));
    overRoom = computed(() => this.picked().size > this.room());

    private load$ = new Subject<boolean>();
    private sub?: Subscription;

    ngOnInit(): void {
        this.categoryService.getCategories({ status: ProductStatus.ACTIVE }).subscribe({
            next: (res) => this.categories.set(res.data ?? []),
            error: () => this.categories.set([])
        });

        // true = página siguiente; false = búsqueda nueva
        this.sub = this.load$.pipe(
            debounceTime(250),
            switchMap(more => {
                this.loading.set(true);
                this.failed.set(false);
                const skip = more ? this.products().length : 0;
                return this.productService.getProducts({
                    search: this.term().trim() || null,
                    category: this.categoryId() || null,
                    limit: PAGE_SIZE,
                    skip
                }).pipe(
                    switchMap((res: ProductPage) => of({ more, items: res.data ?? [], total: res.pagination?.total ?? 0 })),
                    catchError(() => {
                        this.failed.set(true);
                        return of({ more, items: [] as Product[], total: more ? this.total() : 0 });
                    })
                );
            })
        ).subscribe(({ more, items, total }) => {
            this.products.set(more ? [...this.products(), ...items] : items);
            this.total.set(total);
            this.loading.set(false);
        });

        this.load$.next(false);
    }

    ngOnDestroy(): void {
        this.sub?.unsubscribe();
    }

    search() {
        this.load$.next(false);
    }

    loadMore() {
        this.load$.next(true);
    }

    toggle(product: Product) {
        const id = product._id as string;
        if (this.excludedIds().has(id)) return;
        this.picked.update(map => {
            const next = new Map(map);
            if (next.has(id)) next.delete(id);
            else next.set(id, product);
            return next;
        });
    }

    /** Marca todas las que se ven; si ya están todas, las desmarca */
    toggleAllShown() {
        const list = this.selectable();
        const allPicked = list.length > 0 && list.every(p => this.picked().has(p._id as string));
        this.picked.update(map => {
            const next = new Map(map);
            list.forEach(p => (allPicked ? next.delete(p._id as string) : next.set(p._id as string, p)));
            return next;
        });
    }

    allShownPicked(): boolean {
        const list = this.selectable();
        return list.length > 0 && list.every(p => this.picked().has(p._id as string));
    }

    confirm() {
        if (this.picked().size === 0 || this.overRoom()) return;
        this.add.emit([...this.picked().values()]);
    }

    thumb(product: Product): string | null {
        const image = product.images?.find(i => i.isPrimary) || product.images?.[0];
        return image?.thumbUrl || image?.url || null;
    }

    categoryName(product: Product): string {
        return typeof product.category === 'object' ? product.category?.name || '' : '';
    }

    /** Una pieza única apartada no sale en el PDF hasta que se libere */
    isReserved(product: Product): boolean {
        return !!product.reservation && product.isUnique !== false;
    }
}
