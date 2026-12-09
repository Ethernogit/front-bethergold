import type { Content, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces';
import type { Catalog, CatalogEntry, CatalogEntrySummary, CatalogLayout } from '../interfaces/catalog.interfaces';

/**
 * Documento del catálogo (carta): portada oscura, piezas por categoría en cuadrícula, una hoja
 * para cada pieza destacada y contraportada con el contacto.
 *
 * Función pura, sin Angular ni navegador: recibe el catálogo ya resuelto por el back y las
 * imágenes en base64 (pdfmake no descarga). Así el mismo documento se puede generar y revisar
 * fuera de la aplicación.
 */

export interface CatalogPdfAssets {
    /** Nombre de la joyería (organización) */
    brandName: string;
    /** Logo de la sucursal en base64, o null */
    logo: string | null;
    /** url de la foto → base64. La que falte se dibuja como "sin foto" */
    images: Record<string, string>;
}

/** Un renglón que sí sale: tiene al menos una pieza disponible */
type VisibleEntry = CatalogEntry & { summary: CatalogEntrySummary };

interface GridSize { cols: number; gap: number; photo: number; pad: number; name: number; price: number; nameMax: number }

interface Block { title: string; featured: boolean; entries: VisibleEntry[] }

// Marca de BetherGold
const C = {
    gold: '#C69214', deep: '#9A6F0A', black: '#191817',
    gray: '#6B6760', light: '#A8A39A', card: '#FAF7F1', dim: '#8A847A', rule: '#E4DCCB'
};

const PAGE = { width: 612, height: 792, margin: 36 };
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;

// nameMax: lo que cabe en dos líneas. Hay nombres de 200 letras (la hechura completa en el
// nombre) y una tarjeta muy alta deja la hoja con una sola fila.
const SIZES: Record<CatalogLayout, GridSize> = {
    grid4: { cols: 2, gap: 14, photo: 196, pad: 12, name: 11.5, price: 15, nameMax: 70 },
    grid6: { cols: 3, gap: 12, photo: 152, pad: 8, name: 10, price: 13, nameMax: 52 }
};

const BARE = {
    hLineWidth: () => 0, vLineWidth: () => 0,
    paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 0, paddingBottom: () => 0
};

// Para la pieza que todavía no tiene foto
const NO_PHOTO = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
<defs><radialGradient id="bg" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#ECE5D8"/></radialGradient></defs>
<rect x="0" y="0" width="600" height="600" fill="url(#bg)"/>
<g fill="none" stroke="#D8C9A3" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<polygon points="236,252 364,252 404,300 300,416 196,300"/>
<polyline points="196,300 404,300"/>
<polyline points="236,252 268,300 300,252 332,300 364,252"/>
<polyline points="268,300 300,416 332,300"/>
</g>
</svg>`;

const money = (n: number) => `$${(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

// validUntil es el fin del día de México que se eligió: se lee en esa zona
const longDate = (iso: string) => new Date(iso).toLocaleDateString('es-MX', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Mexico_City'
});

const shorten = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

export function visibleEntries(catalog: Catalog): VisibleEntry[] {
    return catalog.entries.filter((entry): entry is VisibleEntry => entry.available && !!entry.summary);
}

/** La foto de la portada: la primera pieza destacada con foto o, si no hay, la primera con foto */
function coverEntry(entries: VisibleEntry[]): VisibleEntry | undefined {
    return entries.find(e => e.featured && e.summary.image) || entries.find(e => e.summary.image);
}

/**
 * Las fotos que necesita el PDF. Las cuadrículas usan la miniatura (400 px) para que el
 * archivo se pueda mandar por WhatsApp; la portada y las destacadas, la foto grande.
 */
export function catalogImageUrls(catalog: Catalog): string[] {
    const entries = visibleEntries(catalog);
    const urls = new Set<string>();
    entries.forEach(entry => {
        const image = entry.summary.image;
        if (image) urls.add(entry.featured ? image.url : image.thumbUrl);
    });
    const cover = coverEntry(entries)?.summary.image;
    if (cover) urls.add(cover.url);
    return [...urls];
}

/** Liga de WhatsApp: un número de 10 dígitos es de México (52) */
export function whatsappLink(phone: string | undefined): string | null {
    const digits = (phone || '').replace(/\D/g, '');
    if (digits.length === 10) return `https://wa.me/52${digits}`;
    if (digits.length >= 11 && digits.length <= 13) return `https://wa.me/${digits}`;
    return null;
}

// Cada categoría empieza hoja, en el orden en que aparece en el catálogo. Primero sus piezas
// destacadas, cada una en su hoja, y después las demás en cuadrícula: si la destacada cortara
// la cuadrícula a la mitad quedarían hojas con una sola tarjeta.
function buildBlocks(entries: VisibleEntry[]): Block[] {
    const byCategory = new Map<string, VisibleEntry[]>();
    entries.forEach(entry => {
        const name = entry.summary.category?.name?.trim() || 'Otras piezas';
        byCategory.set(name, [...(byCategory.get(name) || []), entry]);
    });

    const blocks: Block[] = [];
    byCategory.forEach((list, title) => {
        list.filter(entry => entry.featured)
            .forEach(entry => blocks.push({ title: 'Pieza destacada', featured: true, entries: [entry] }));
        const grid = list.filter(entry => !entry.featured);
        if (grid.length) blocks.push({ title, featured: false, entries: grid });
    });
    return blocks;
}

export function buildCatalogDocument(catalog: Catalog, assets: CatalogPdfAssets): TDocumentDefinitions {
    const entries = visibleEntries(catalog);
    const sucursal = catalog.sucursalId;
    const printConfig = sucursal?.printConfig;
    const brand = (assets.brandName || sucursal?.name || 'Joyería').toUpperCase();
    const validUntil = catalog.showPrices && catalog.validUntil ? longDate(catalog.validUntil) : null;

    // Cada foto entra una sola vez al PDF aunque la compartan varias piezas
    const images: Record<string, string> = {};
    const imageKeys = new Map<string, string>();
    const imageKey = (url: string | undefined): string | null => {
        if (!url || !assets.images[url]) return null;
        if (!imageKeys.has(url)) {
            const key = `foto${imageKeys.size}`;
            imageKeys.set(url, key);
            images[key] = assets.images[url];
        }
        return imageKeys.get(url) as string;
    };
    if (assets.logo) images['logo'] = assets.logo;

    const photo = (summary: CatalogEntrySummary, size: number, big: boolean): Content => {
        const key = imageKey(big ? summary.image?.url : summary.image?.thumbUrl);
        return key
            ? { image: key, fit: [size, size], alignment: 'center' }
            : { svg: NO_PHOTO, width: size, height: size, alignment: 'center' };
    };

    const detail = (summary: CatalogEntrySummary): string => {
        const karat = (summary.karatage || '').replace(/\s+/g, '').toUpperCase();
        return [
            [summary.goldType?.trim(), karat].filter(Boolean).join(' '),
            summary.weight ? `${summary.weight} g` : '',
            summary.diamondPoints ? `Diamante ${summary.diamondPoints} pts` : ''
        ].filter(Boolean).join('  ·  ');
    };

    const priceLine = (summary: CatalogEntrySummary, size: number): Content | null => {
        if (!catalog.showPrices) return null;
        if (!(summary.priceFrom > 0)) {
            return { text: 'Precio a consultar', fontSize: size * 0.7, color: C.gray };
        }
        const from = summary.priceTo > summary.priceFrom
            ? [{ text: 'Desde ', fontSize: size * 0.7, color: C.gray }]
            : [];
        if (summary.discountPercent > 0) {
            return {
                text: [
                    ...from,
                    { text: money(summary.listPrice), decoration: 'lineThrough', color: C.light, fontSize: size * 0.72 },
                    { text: '   ' },
                    { text: money(summary.priceFrom), bold: true, fontSize: size, color: C.black },
                    { text: '   ' },
                    { text: ` -${Math.round(summary.discountPercent)}% `, background: C.gold, color: '#FFFFFF', bold: true, fontSize: size * 0.62 }
                ]
            };
        }
        return { text: [...from, { text: money(summary.priceFrom), bold: true, fontSize: size, color: C.black }] };
    };

    const availability = (entry: VisibleEntry): string | null => {
        if (entry.kind === 'group') return `${entry.summary.pieceCount} piezas disponibles`;
        return entry.summary.units > 1 ? `${entry.summary.units} disponibles` : null;
    };

    const cardCell = (entry: VisibleEntry, s: GridSize): TableCell => {
        const summary = entry.summary;
        const detailText = detail(summary);
        const price = priceLine(summary, s.price);
        const avail = availability(entry);
        const stack: Content[] = [
            photo(summary, s.photo, false),
            { text: shorten(summary.name, s.nameMax), bold: true, fontSize: s.name, color: C.black, alignment: 'center', margin: [0, 9, 0, 0] }
        ];
        if (detailText) stack.push({ text: detailText, fontSize: s.name - 2.5, color: C.gray, alignment: 'center', margin: [0, 3, 0, 0] });
        if (price) stack.push({ stack: [price], alignment: 'center', margin: [0, 6, 0, 0] });
        if (avail) stack.push({ text: avail, fontSize: s.name - 2.5, color: C.deep, bold: true, alignment: 'center', margin: [0, 2, 0, 0] });
        if (summary.code) stack.push({ text: `Clave ${summary.code}`, fontSize: 7.5, color: C.light, alignment: 'center', margin: [0, 4, 0, 0] });
        return { fillColor: C.card, margin: [s.pad, s.pad, s.pad, s.pad], stack };
    };

    // Una tabla por bloque: las tarjetas de una fila quedan del mismo alto y la fila no se parte
    // entre hojas. Las columnas y filas impares son el espacio entre tarjetas.
    const grid = (list: VisibleEntry[], s: GridSize): Content => {
        const widths: (string | number)[] = [];
        for (let c = 0; c < s.cols; c++) widths.push('*', ...(c < s.cols - 1 ? [s.gap] : []));
        const spacer = (): TableCell => ({ text: '', fontSize: 1 });
        const body: TableCell[][] = [];
        for (let i = 0; i < list.length; i += s.cols) {
            if (i > 0) body.push(widths.map(spacer));
            const row: TableCell[] = [];
            for (let c = 0; c < s.cols; c++) {
                const entry = list[i + c];
                row.push(entry ? cardCell(entry, s) : spacer());
                if (c < s.cols - 1) row.push(spacer());
            }
            body.push(row);
        }
        return {
            table: { widths, body, dontBreakRows: true, heights: (row: number) => (row % 2 === 1 ? s.gap : 'auto') },
            layout: BARE
        };
    };

    const featured = (entry: VisibleEntry): Content[] => {
        const summary = entry.summary;
        const detailText = detail(summary);
        const price = priceLine(summary, 24);
        const avail = availability(entry);
        const nodes: Content[] = [
            {
                table: { widths: ['*'], body: [[{ fillColor: C.card, margin: [0, 18, 0, 18], stack: [photo(summary, 380, true)] }]] },
                layout: 'noBorders'
            },
            { text: shorten(summary.name, 110), fontSize: 24, bold: true, color: C.black, alignment: 'center', margin: [0, 22, 0, 0] }
        ];
        if (detailText) nodes.push({ text: detailText, fontSize: 11, color: C.gray, alignment: 'center', margin: [0, 6, 0, 0] });
        if (summary.description) nodes.push({ text: shorten(summary.description, 220), fontSize: 11, italics: true, color: C.gray, alignment: 'center', margin: [60, 10, 60, 0] });
        if (price) nodes.push({ stack: [price], alignment: 'center', margin: [0, 16, 0, 0] });
        if (avail) nodes.push({ text: avail, fontSize: 10, color: C.deep, bold: true, alignment: 'center', margin: [0, 4, 0, 0] });
        if (summary.code) nodes.push({ text: `Clave ${summary.code}`, fontSize: 8.5, color: C.light, alignment: 'center', margin: [0, 8, 0, 0] });
        return nodes;
    };

    const sectionTitle = (title: string): Content[] => [
        { text: title.toUpperCase(), fontSize: 15, bold: true, characterSpacing: 3, color: C.black, pageBreak: 'before' },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 42, y2: 0, lineWidth: 2, lineColor: C.gold }], margin: [0, 6, 0, 14] }
    ];

    // El fondo oscuro va dentro de la página y no en `background`, que no sabe cuál es la última
    const darkPage = (): Content => ({
        absolutePosition: { x: 0, y: 0 },
        canvas: [
            { type: 'rect', x: 0, y: 0, w: PAGE.width, h: PAGE.height, color: C.black },
            { type: 'rect', x: 18, y: 18, w: PAGE.width - 36, h: PAGE.height - 36, lineWidth: 0.8, lineColor: C.gold }
        ]
    });

    const pieceCount = entries.reduce((sum, entry) => sum + entry.summary.pieceCount, 0);
    const coverSummary = coverEntry(entries)?.summary;
    const coverPhoto = coverSummary ? imageKey(coverSummary.image?.url) : null;
    const city = sucursal?.address?.city?.trim();

    const cover: Content[] = [darkPage()];
    if (assets.logo) cover.push({ image: 'logo', fit: [80, 80], alignment: 'center' });
    cover.push(
        { text: brand, color: '#FFFFFF', characterSpacing: 6, fontSize: 13, bold: true, alignment: 'center', margin: [0, assets.logo ? 10 : 40, 0, 0] },
        { text: [sucursal?.name, city].filter(Boolean).join('  ·  '), color: C.light, fontSize: 9, alignment: 'center', margin: [0, 4, 0, 26] }
    );
    if (coverPhoto) cover.push({ image: coverPhoto, fit: [290, 290], alignment: 'center' });
    cover.push(
        { text: 'COLECCIÓN', color: C.gold, characterSpacing: 6, fontSize: 10, alignment: 'center', margin: [0, coverPhoto ? 28 : 120, 0, 4] },
        { text: catalog.title, color: '#FFFFFF', fontSize: catalog.title.length > 28 ? 26 : 36, bold: true, alignment: 'center', margin: [30, 0, 30, 0] },
        {
            text: [catalog.subtitle, `${pieceCount} ${pieceCount === 1 ? 'pieza' : 'piezas'}`].filter(Boolean).join('  ·  '),
            color: C.light, fontSize: 11, alignment: 'center', margin: [30, 6, 30, 24]
        }
    );
    if (validUntil) cover.push({ text: `Precios válidos hasta el ${validUntil}`, color: C.gold, fontSize: 10, alignment: 'center' });

    // Contacto: el WhatsApp del catálogo o, si no se capturó, el teléfono de la sucursal
    const phone = catalog.whatsapp?.trim() || (printConfig?.showPhone !== false ? sucursal?.phone?.trim() : '') || '';
    const waLink = whatsappLink(phone);
    const address = sucursal?.address;
    const addressText = printConfig?.showAddress !== false && address
        ? [address.street?.trim(), address.city, address.state, address.zipCode ? `C.P. ${address.zipCode}` : ''].filter(Boolean).join(', ')
        : '';
    const social = [
        printConfig?.website,
        printConfig?.facebook ? `FB: ${printConfig.facebook}` : '',
        printConfig?.instagram ? `IG: ${printConfig.instagram}` : ''
    ].filter(Boolean).join('   ·   ');
    const legal = catalog.showPrices
        ? `Precios en pesos mexicanos${validUntil ? `, válidos hasta el ${validUntil}` : ''}. Piezas sujetas a disponibilidad; en las que se venden por peso, el precio final puede variar.`
        : 'Piezas sujetas a disponibilidad.';

    const backCover: Content[] = [{ ...(darkPage() as object), pageBreak: 'before' } as Content];
    if (assets.logo) backCover.push({ image: 'logo', fit: [64, 64], alignment: 'center', margin: [0, 40, 0, 0] });
    backCover.push(
        { text: '¿Te gustó alguna pieza?', color: '#FFFFFF', fontSize: 26, bold: true, alignment: 'center', margin: [0, assets.logo ? 40 : 110, 0, 0] },
        {
            text: waLink
                ? 'Escríbenos por WhatsApp con la clave de la pieza que te interesa.'
                : 'Visítanos y pregunta por la clave de la pieza que te interesa.',
            color: C.light, fontSize: 11, alignment: 'center', margin: [60, 10, 60, 30]
        }
    );
    if (waLink) {
        backCover.push({
            columns: [
                { width: '*', text: '' },
                // El relleno de una celda queda detrás del fondo oscuro: el recuadro blanco (zona de
                // silencio para que el QR se pueda escanear) va como figura y el QR encima
                {
                    width: 150,
                    stack: [
                        { canvas: [{ type: 'rect', x: 0, y: 0, w: 150, h: 150, r: 6, color: '#FFFFFF' }] },
                        { qr: waLink, fit: 130, foreground: C.black, background: '#FFFFFF', margin: [10, -140, 0, 0] }
                    ]
                },
                { width: '*', text: '' }
            ]
        });
    }
    if (phone) backCover.push({ text: `${waLink ? 'WhatsApp' : 'Tel.'}  ${phone}`, color: '#FFFFFF', fontSize: 15, bold: true, alignment: 'center', margin: [0, 34, 0, 0] });
    if (addressText) backCover.push({ text: addressText, color: C.light, fontSize: 10, alignment: 'center', margin: [40, 8, 40, 0] });
    if (social) backCover.push({ text: social, color: C.light, fontSize: 9, alignment: 'center', margin: [40, 8, 40, 0] });
    backCover.push(
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 42, y2: 0, lineWidth: 2, lineColor: C.gold }], margin: [CONTENT_WIDTH / 2 - 21, 34, 0, 18] },
        // Sin margen de abajo: en el último elemento abre una hoja en blanco
        { text: legal, color: C.dim, fontSize: 8, alignment: 'center', margin: [70, 0, 70, 0] }
    );

    const content: Content[] = [...cover];
    buildBlocks(entries).forEach(block => {
        content.push(...sectionTitle(block.title));
        if (block.featured) content.push(...featured(block.entries[0]));
        else content.push(grid(block.entries, SIZES[catalog.layout] || SIZES.grid4));
    });
    content.push(...backCover);

    const isDark = (page: number, pageCount: number) => page === 1 || page === pageCount;
    const footerNote = validUntil
        ? `Precios válidos hasta el ${validUntil}  ·  sujetos a disponibilidad`
        : 'Piezas sujetas a disponibilidad';

    return {
        pageSize: 'LETTER',
        pageMargins: [PAGE.margin, 70, PAGE.margin, 50],
        info: { title: `Catálogo ${catalog.title} - ${assets.brandName || sucursal?.name || ''}`.trim() },
        images,
        header: (page: number, pageCount: number): Content => (isDark(page, pageCount) ? '' : {
            margin: [PAGE.margin, 26, PAGE.margin, 0],
            stack: [
                {
                    columns: [
                        ...(assets.logo ? [{ image: 'logo', fit: [20, 20], width: 20 } as Content] : []),
                        { text: brand, fontSize: 9, bold: true, characterSpacing: 2, color: C.black, margin: [assets.logo ? 8 : 0, 5, 0, 0] },
                        { text: `Colección ${shorten(catalog.title, 50)}`, fontSize: 9, color: C.gray, alignment: 'right', margin: [0, 5, 0, 0] }
                    ]
                },
                { canvas: [{ type: 'line', x1: 0, y1: 0, x2: CONTENT_WIDTH, y2: 0, lineWidth: 0.6, lineColor: C.rule }], margin: [0, 8, 0, 0] }
            ]
        }),
        footer: (page: number, pageCount: number): Content => (isDark(page, pageCount) ? '' : {
            margin: [PAGE.margin, 16, PAGE.margin, 0],
            columns: [
                { text: footerNote, fontSize: 7.5, color: C.light },
                { text: `${page} / ${pageCount}`, fontSize: 7.5, color: C.light, alignment: 'right' }
            ]
        }),
        content,
        defaultStyle: { font: 'Roboto' }
    };
}
