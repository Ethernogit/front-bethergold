import { environment } from '../../../environments/environment';

/**
 * URL of a file the back stores for us (e.g. the sucursal logo, printConfig.logoUrl).
 * Logos uploaded before December 2026 are paths served by the API ("/uploads/logos/…");
 * new ones are absolute R2 URLs ("https://fotos.bethergold.com/logos/…").
 */
export function apiAssetUrl(url: string): string {
    if (!url) return '';
    return /^https?:\/\//i.test(url) ? url : environment.apiUrl.replace('/api/v1', '') + url;
}
