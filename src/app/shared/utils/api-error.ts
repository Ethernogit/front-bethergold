import { HttpErrorResponse } from '@angular/common/http';

// Nombres de los módulos y acciones de RBAC (models/RBCA/Permission.js del back) como los ve el usuario
const MODULOS: Record<string, string> = {
    clients: 'Clientes', 'client-history': 'Historial de clientes', providers: 'Proveedores',
    products: 'Productos', categories: 'Categorías', subcategories: 'Subcategorías', inventory: 'Inventario',
    sales: 'Ventas', quotes: 'Cotizaciones', discounts: 'Descuentos', reports: 'Reportes',
    users: 'Usuarios', roles: 'Roles', permissions: 'Permisos', sucursales: 'Sucursales',
    organization: 'Organización', settings: 'Configuración'
};
const ACCIONES: Record<string, string> = { read: 'ver', create: 'crear', update: 'editar', delete: 'eliminar' };

/**
 * Mensaje para el usuario a partir de un error del API.
 * El back responde `{ success: false, error: { message } }`; algunos endpoints viejos, `{ message }`.
 * Un 403 de RBAC ("Permission 'clients:read' required") se traduce a qué permiso falta y dónde se agrega.
 */
export function apiErrorMessage(err: unknown, fallback = 'Ocurrió un error. Intenta de nuevo.'): string {
    if (!(err instanceof HttpErrorResponse)) {
        return err instanceof Error && err.message ? err.message : fallback;
    }
    if (err.status === 0) {
        return 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.';
    }

    const body = err.error;
    const message: unknown = body?.error?.message ?? body?.message;

    if (err.status === 403) {
        const permiso = typeof message === 'string' ? message.match(/^Permission '([\w-]+):(\w+)' required$/) : null;
        if (permiso) {
            const [, modulo, accion] = permiso;
            return `Tu rol no tiene permiso para ${ACCIONES[accion] ?? accion} ${(MODULOS[modulo] ?? modulo).toLowerCase()} `
                + `(${modulo}:${accion}). Pide al dueño de la cuenta que lo agregue a tu rol en Configuraciones → Roles.`;
        }
        return 'Tu rol no tiene permiso para esta acción. Pide al dueño de la cuenta que lo revise en Configuraciones → Roles.';
    }

    return typeof message === 'string' && message ? message : fallback;
}
