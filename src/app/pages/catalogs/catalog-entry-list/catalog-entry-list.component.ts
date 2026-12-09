import { Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    EditorEntry,
    REASON_LABELS,
    availablePieces,
    entryName,
    entryThumb,
    groupEntries,
    ungroupEntry
} from '../catalog-editor/editor-entry';

/**
 * Los renglones del catálogo en el orden en que salen: subir, bajar, destacar, renombrar,
 * agrupar y quitar. No guarda nada: emite la lista nueva y la página decide.
 */
@Component({
    selector: 'app-catalog-entry-list',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './catalog-entry-list.component.html'
})
export class CatalogEntryListComponent {
    entries = input.required<EditorEntry[]>();
    canEdit = input(false);
    showPrices = input(true);
    entriesChange = output<EditorEntry[]>();

    selected = signal<Set<string>>(new Set());
    renamingKey = signal<string | null>(null);

    // Solo cuentan los seleccionados que siguen en la lista
    selectedKeys = computed(() => new Set(this.entries().filter(e => this.selected().has(e.key)).map(e => e.key)));
    selectedPieces = computed(() => this.entries()
        .filter(e => this.selectedKeys().has(e.key))
        .reduce((n, e) => n + e.pieces.length, 0));

    name = entryName;
    thumb = entryThumb;

    toggleSelected(key: string) {
        this.selected.update(set => {
            const next = new Set(set);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    }

    clearSelection() {
        this.selected.set(new Set());
    }

    move(index: number, delta: number) {
        const list = [...this.entries()];
        const target = index + delta;
        if (target < 0 || target >= list.length) return;
        [list[index], list[target]] = [list[target], list[index]];
        this.entriesChange.emit(list);
    }

    toggleFeatured(key: string) {
        this.patch(key, entry => ({ ...entry, featured: !entry.featured }));
    }

    rename(key: string, title: string) {
        this.patch(key, entry => ({ ...entry, title: title.trim() }));
        this.renamingKey.set(null);
    }

    remove(key: string) {
        this.entriesChange.emit(this.entries().filter(e => e.key !== key));
    }

    groupSelected() {
        this.entriesChange.emit(groupEntries(this.entries(), this.selectedKeys()));
        this.clearSelection();
    }

    ungroup(key: string) {
        this.entriesChange.emit(ungroupEntry(this.entries(), key));
    }

    /** "Clave · Categoría" o, en un grupo, cuántas piezas trae y cuántas quedan */
    detail(entry: EditorEntry): string {
        if (entry.kind === 'group') {
            const left = availablePieces(entry).length;
            const total = `Grupo de ${entry.pieces.length} piezas`;
            return left < entry.pieces.length ? `${total} · quedan ${left}` : total;
        }
        const piece = entry.pieces[0];
        return [piece?.code, piece?.categoryName].filter(Boolean).join(' · ');
    }

    /** Precio de la pieza o "desde" el más bajo de las que quedan en el grupo */
    price(entry: EditorEntry): { from: boolean; amount: number } | null {
        const prices = availablePieces(entry).map(p => p.price).filter((p): p is number => typeof p === 'number');
        if (prices.length === 0) return null;
        const min = Math.min(...prices);
        return { from: Math.max(...prices) > min, amount: min };
    }

    /** Por qué no sale: solo si ya no queda ninguna pieza disponible en el renglón */
    unavailableLabel(entry: EditorEntry): string | null {
        if (availablePieces(entry).length > 0) return null;
        const reason = entry.pieces[0]?.reason;
        return entry.kind === 'group' ? 'Sin piezas disponibles' : (reason ? REASON_LABELS[reason] : 'No disponible');
    }

    private patch(key: string, change: (entry: EditorEntry) => EditorEntry) {
        this.entriesChange.emit(this.entries().map(entry => (entry.key === key ? change(entry) : entry)));
    }
}
