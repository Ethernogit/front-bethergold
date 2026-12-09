import { Injectable, inject } from '@angular/core';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { environment } from '../../../environments/environment';
import { Catalog } from '../interfaces/catalog.interfaces';
import { LoginService } from './auth/login.service';
import { CatalogPdfAssets, buildCatalogDocument, catalogImageUrls, visibleEntries } from '../utils/catalog-pdf.builder';

pdfMake.addVirtualFileSystem(pdfFonts);

// Fotos que se bajan a la vez: de una en una tarda, todas juntas satura la conexión del celular
const PARALLEL_DOWNLOADS = 6;

export interface CatalogPdfReady {
    assets: CatalogPdfAssets;
    /** Fotos que no se pudieron bajar; esas piezas salen con el dibujo de "sin foto" */
    missingPhotos: number;
}

/**
 * PDF del catálogo con la marca de la sucursal. El documento lo arma buildCatalogDocument
 * (catalog-pdf.builder.ts); aquí solo se bajan el logo y las fotos, porque pdfmake no descarga.
 */
@Injectable({
    providedIn: 'root'
})
export class CatalogPdfService {
    private loginService = inject(LoginService);

    /** Cuántos renglones saldrían en el PDF (los que tienen alguna pieza disponible) */
    visibleCount(catalog: Catalog): number {
        return visibleEntries(catalog).length;
    }

    /** Baja el logo y las fotos que lleva el PDF */
    async prepare(catalog: Catalog): Promise<CatalogPdfReady> {
        const urls = catalogImageUrls(catalog);
        const images: Record<string, string> = {};
        let next = 0;
        const worker = async () => {
            while (next < urls.length) {
                const url = urls[next++];
                const data = await this.toDataUrl(url);
                if (data) images[url] = data;
            }
        };
        const [logo] = await Promise.all([
            this.loadLogo(catalog),
            ...Array.from({ length: Math.min(PARALLEL_DOWNLOADS, urls.length) }, worker)
        ]);

        return {
            assets: {
                brandName: this.loginService.currentOrganization()?.name || catalog.sucursalId?.name || '',
                logo,
                images
            },
            missingPhotos: urls.length - Object.keys(images).length
        };
    }

    /**
     * El PDF como archivo. Se genera una vez y con él se descarga, se abre o se comparte al
     * instante: el menú de compartir del teléfono solo abre justo después del clic, y bajar
     * las fotos tarda.
     */
    async getFile(catalog: Catalog, assets: CatalogPdfAssets): Promise<File> {
        const blob = await pdfMake.createPdf(buildCatalogDocument(catalog, assets)).getBlob();
        return new File([blob], this.fileName(catalog), { type: 'application/pdf' });
    }

    private fileName(catalog: Catalog): string {
        const slug = catalog.title.normalize('NFD').replace(/[̀-ͯ]/g, '')
            .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        // "Catálogo Navidad" no debe quedar "Catalogo-Catalogo-Navidad"
        return /^catalogo\b/i.test(slug) ? `${slug}.pdf` : `Catalogo-${slug || 'piezas'}.pdf`;
    }

    private loadLogo(catalog: Catalog): Promise<string | null> {
        const logoUrl = catalog.sucursalId?.printConfig?.logoUrl;
        if (!logoUrl) return Promise.resolve(null);
        // El logo lo sirve el back (/uploads), igual que en la cotización
        return this.toDataUrl(environment.apiUrl.replace('/api/v1', '') + logoUrl);
    }

    private async toDataUrl(url: string): Promise<string | null> {
        try {
            const response = await fetch(url);
            if (!response.ok) return null;
            const blob = await response.blob();
            return await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch {
            return null;
        }
    }
}
