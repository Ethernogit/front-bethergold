import { UserManual } from '../../../shared/interfaces/user-manual.interfaces';

// To publish a new version of a guide: replace its PDF in public/manuales/ (same file name)
// and change `updated` here. The date goes in the link (?v=), so nobody gets a cached copy.
// Same order as the side menu.
export const USER_MANUALS: UserManual[] = [
    {
        id: 'ventas',
        title: 'Ventas',
        audience: 'Para el mostrador y el dueño',
        summary: 'Abrir la caja, cobrar, apartar, abonos, el ticket, cancelar una venta y cerrar la caja.',
        file: 'Guia-Ventas-Bether-Gold.pdf',
        pages: 13,
        updated: '2026-12-07'
    },
    {
        id: 'cotizaciones',
        title: 'Cotizaciones',
        audience: 'Para todos',
        summary: 'Hacer una cotización, ver si las piezas siguen disponibles y mandarla en PDF.',
        file: 'Guia-Cotizaciones-Bether-Gold.pdf',
        pages: 10,
        updated: '2026-12-07'
    },
    {
        id: 'descuentos',
        title: 'Descuentos',
        audience: 'Para el dueño y para caja',
        summary: 'Cómo se ponen los descuentos y cómo salen en la caja y en el ticket.',
        file: 'Guia-Descuentos-Bether-Gold.pdf',
        pages: 8,
        updated: '2026-11-12',
        feature: 'discounts'
    },
    {
        id: 'productos',
        title: 'Productos',
        audience: 'Para el dueño y el mostrador',
        summary: 'Categorías, materiales, registrar piezas, fotos, buscar piezas e imprimir etiquetas.',
        file: 'Guia-Productos-Bether-Gold.pdf',
        pages: 11,
        updated: '2026-12-07'
    },
    {
        // Desktop app (not in the side menu): next to Productos because it prints their labels.
        // The landing's Descargas section links to this same file (DesktopAppService.GUIDE_FILE).
        id: 'etiquetas-escritorio',
        title: 'App de etiquetas',
        audience: 'Para el dueño y el mostrador',
        summary: 'Instalar la app en Windows, conectar la impresora, imprimir etiquetas y hacer tu propio diseño.',
        file: 'Guia-Etiquetas-Escritorio-Bether-Gold.pdf',
        pages: 15,
        updated: '2027-01-01'
    },
    {
        id: 'inventario',
        title: 'Inventario',
        audience: 'Para el dueño y el mostrador',
        summary: 'Hacer un conteo de las piezas de la tienda, paso a paso, y guardarlo.',
        file: 'Guia-Inventario-Bether-Gold.pdf',
        pages: 7,
        updated: '2026-12-07'
    },
    {
        id: 'clientes',
        title: 'Clientes',
        audience: 'Para el dueño y el mostrador',
        summary: 'Escoger o registrar al cliente al vender, la lista de clientes y su perfil con sus puntos.',
        file: 'Guia-Clientes-Bether-Gold.pdf',
        pages: 8,
        updated: '2026-12-07'
    },
    {
        id: 'reportes',
        title: 'Reportes',
        audience: 'Para el dueño',
        summary: 'Cómo te pagaron, quién vendió, lo que tienes en la tienda y cómo cerraron tus cajas.',
        file: 'Guia-Reportes-Bether-Gold.pdf',
        pages: 6,
        updated: '2026-12-07'
    },
    {
        id: 'usuarios',
        title: 'Usuarios y permisos',
        audience: 'Para el dueño',
        summary: 'Entrar al sistema, tu contraseña, dar de alta a tus empleados y qué puede hacer cada quien.',
        file: 'Guia-Usuarios-Bether-Gold.pdf',
        pages: 8,
        updated: '2026-12-07'
    },
    {
        id: 'proveedores-sucursal',
        title: 'Proveedores y sucursal',
        audience: 'Para el dueño',
        summary: 'Proveedores, precio del gramo, ticket, códigos de barras y folios.',
        file: 'Guia-Proveedores-Sucursal-Bether-Gold.pdf',
        pages: 7,
        updated: '2026-12-07'
    }
];
