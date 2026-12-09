import {
    CatalogEntry,
    CatalogEntryKind,
    CatalogEntryPayload,
    CatalogUnavailableReason
} from '../../../shared/interfaces/catalog.interfaces';
import { Product } from '../../../shared/services/product.service';

// Lo que el editor necesita de cada renglón mientras se arma el catálogo. El precio con
// descuento y la disponibilidad definitivos los da el back al guardar.

export interface EditorPiece {
    productId: string;
    name: string;
    code?: string;
    thumbUrl?: string | null;
    price?: number;
    categoryName?: string;
    available: boolean;
    reason?: CatalogUnavailableReason;
}

export interface EditorEntry {
    /** Llave solo de pantalla: los renglones nuevos todavía no tienen _id */
    key: string;
    kind: CatalogEntryKind;
    title: string;
    featured: boolean;
    pieces: EditorPiece[];
}

export const REASON_LABELS: Record<CatalogUnavailableReason, string> = {
    not_found: 'Ya no existe',
    inactive: 'Vendida o dada de baja',
    discontinued: 'Descontinuada',
    consignment: 'En consignación',
    reserved: 'Apartada',
    out_of_stock: 'Sin existencia'
};

let sequence = 0;
const nextKey = () => `renglon-${++sequence}`;

export function fromCatalogEntry(entry: CatalogEntry): EditorEntry {
    return {
        key: nextKey(),
        kind: entry.kind,
        title: entry.title || '',
        featured: entry.featured,
        pieces: entry.pieces.map(piece => ({
            productId: piece.productId,
            name: piece.name || 'Pieza que ya no existe',
            code: piece.code,
            thumbUrl: piece.image?.thumbUrl,
            price: piece.finalPrice,
            categoryName: piece.category?.name,
            available: piece.available,
            reason: piece.unavailableReason
        }))
    };
}

/** Una pieza recién elegida en el buscador (viene del listado de productos) */
export function fromProduct(product: Product): EditorEntry {
    const image = product.images?.find(i => i.isPrimary) || product.images?.[0];
    const reserved = !!product.reservation && product.isUnique !== false;
    return {
        key: nextKey(),
        kind: 'product',
        title: '',
        featured: false,
        pieces: [{
            productId: product._id as string,
            name: product.name,
            code: product.sku || product.barcode,
            thumbUrl: image?.thumbUrl || image?.url,
            price: product.price,
            categoryName: typeof product.category === 'object' ? product.category?.name : undefined,
            available: !reserved,
            reason: reserved ? 'reserved' : undefined
        }]
    };
}

export const entryName = (entry: EditorEntry): string => entry.title.trim() || entry.pieces[0]?.name || '';

export const availablePieces = (entry: EditorEntry): EditorPiece[] => entry.pieces.filter(p => p.available);

export const entryThumb = (entry: EditorEntry): string | null =>
    (availablePieces(entry).find(p => p.thumbUrl) || entry.pieces.find(p => p.thumbUrl))?.thumbUrl || null;

/**
 * Junta varios renglones en un grupo, en el lugar del primero. El grupo toma el nombre que
 * se le dé o el de su primera pieza.
 */
export function groupEntries(entries: EditorEntry[], keys: Set<string>, title = ''): EditorEntry[] {
    const picked = entries.filter(e => keys.has(e.key));
    if (picked.reduce((n, e) => n + e.pieces.length, 0) < 2) return entries;

    const group: EditorEntry = {
        key: nextKey(),
        kind: 'group',
        title: title || picked.find(e => e.kind === 'group')?.title || picked[0].pieces[0]?.name || '',
        featured: picked.some(e => e.featured),
        pieces: picked.flatMap(e => e.pieces)
    };
    const first = entries.findIndex(e => keys.has(e.key));
    const rest = entries.filter(e => !keys.has(e.key));
    rest.splice(Math.min(first, rest.length), 0, group);
    return rest;
}

/** Junta en un grupo los renglones de una pieza que traen esas piezas (un grupo sugerido) */
export function groupByProductIds(entries: EditorEntry[], productIds: string[], title: string): EditorEntry[] {
    const ids = new Set(productIds);
    const keys = new Set(entries.filter(e => e.kind === 'product' && ids.has(e.pieces[0]?.productId)).map(e => e.key));
    return groupEntries(entries, keys, title);
}

/** Deshace un grupo: cada pieza vuelve a ser un renglón, en el mismo lugar */
export function ungroupEntry(entries: EditorEntry[], key: string): EditorEntry[] {
    return entries.flatMap(entry => (entry.key !== key ? [entry] : entry.pieces.map(piece => ({
        key: nextKey(),
        kind: 'product' as const,
        title: '',
        featured: false,
        pieces: [piece]
    }))));
}

/** Quita las piezas que ya no están disponibles; un grupo que se queda con una pasa a ser pieza */
export function dropUnavailable(entries: EditorEntry[]): EditorEntry[] {
    return entries
        .map(entry => ({ ...entry, pieces: availablePieces(entry) }))
        .filter(entry => entry.pieces.length > 0)
        .map(entry => (entry.kind === 'group' && entry.pieces.length === 1 ? { ...entry, kind: 'product' as const } : entry));
}

export function toPayload(entries: EditorEntry[]): CatalogEntryPayload[] {
    return entries.map(entry => ({
        kind: entry.kind,
        productIds: entry.pieces.map(p => p.productId),
        title: entry.title.trim() || null,
        featured: entry.featured
    }));
}
