// Catálogos de piezas para mandar a los clientes (back: /api/v1/catalogs)

// grid4 = 4 piezas por hoja (2×2); grid6 = 6 por hoja (3×2)
export type CatalogLayout = 'grid4' | 'grid6';

export type CatalogEntryKind = 'product' | 'group';

// Por qué una pieza ya no sale en el catálogo (lo calcula el back)
export type CatalogUnavailableReason =
    'not_found' | 'inactive' | 'discontinued' | 'consignment' | 'reserved' | 'out_of_stock';

export interface CatalogImage {
    url: string;
    thumbUrl: string;
}

interface NamedRef {
    _id: string;
    name: string;
}

// Una pieza del renglón, con su precio y disponibilidad de hoy
export interface CatalogPiece {
    productId: string;
    name?: string;
    code?: string;
    description?: string;
    category?: NamedRef | null;
    goldType?: string;
    karatage?: string;
    diamondPoints?: number;
    weight?: number;
    image?: CatalogImage | null;
    stock?: number;
    listPrice?: number;
    finalPrice?: number;
    discountPercent?: number;
    discountNames?: string[];
    available: boolean;
    unavailableReason?: CatalogUnavailableReason;
}

// Lo que se dibuja en la tarjeta: sale solo de las piezas que siguen disponibles
export interface CatalogEntrySummary {
    name: string;
    category?: NamedRef | null;
    image?: CatalogImage | null;
    goldType?: string;
    karatage?: string;
    priceFrom: number;
    priceTo: number;
    listPrice: number;
    discountPercent: number;
    discountNames: string[];
    pieceCount: number;
    units: number;
    // Solo en renglones de una pieza
    code?: string;
    weight?: number;
    diamondPoints?: number;
    description?: string;
}

export interface CatalogEntry {
    _id?: string;
    kind: CatalogEntryKind;
    title?: string;
    featured: boolean;
    pieces: CatalogPiece[];
    available: boolean;
    summary: CatalogEntrySummary | null;
}

// De la sucursal sale la marca del PDF
export interface CatalogSucursal {
    _id: string;
    name: string;
    code?: string;
    phone?: string;
    address?: { street?: string; city?: string; state?: string; zipCode?: string };
    printConfig?: {
        logoUrl?: string;
        showAddress?: boolean;
        showPhone?: boolean;
        website?: string;
        facebook?: string;
        instagram?: string;
    };
}

export interface CatalogStats {
    entries: number;
    availableEntries: number;
    pieces: number;
    unavailablePieces: number;
    withoutPhoto: number;
}

export interface Catalog {
    _id: string;
    title: string;
    subtitle?: string;
    sucursalId: CatalogSucursal;
    // Fin del día de México que se eligió ("precios válidos hasta")
    validUntil?: string | null;
    showPrices: boolean;
    showDiscounts: boolean;
    layout: CatalogLayout;
    whatsapp?: string;
    entries: CatalogEntry[];
    expired: boolean;
    stats: CatalogStats;
    createdAt: string;
    updatedAt: string;
}

export interface CatalogListItem {
    _id: string;
    title: string;
    subtitle?: string;
    sucursalId?: { _id: string; name: string; code?: string } | null;
    validUntil?: string | null;
    layout: CatalogLayout;
    entryCount: number;
    pieceCount: number;
    expired: boolean;
    updatedAt: string;
    createdBy?: { profile?: { firstName?: string; lastName?: string } } | null;
}

export interface CatalogEntryPayload {
    kind: CatalogEntryKind;
    productIds: string[];
    title?: string | null;
    featured?: boolean;
}

// Lo que se captura. validUntil va como "AAAA-MM-DD" (día de México); null lo borra.
export interface CatalogPayload {
    title: string;
    sucursalId: string;
    subtitle?: string | null;
    validUntil?: string | null;
    showPrices?: boolean;
    showDiscounts?: boolean;
    layout?: CatalogLayout;
    whatsapp?: string | null;
    entries?: CatalogEntryPayload[];
}

// Piezas con el mismo nombre y kilataje que el back propone enseñar juntas
export interface SuggestedGroup {
    title: string;
    karatage: string;
    productIds: string[];
    minPrice: number;
    maxPrice: number;
}

export interface CatalogListParams {
    term?: string;
    page?: number;
    limit?: number;
}

export interface CatalogListData {
    catalogs: CatalogListItem[];
    pagination: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        pageSize: number;
        hasNext: boolean;
        hasPrevious: boolean;
    };
}
