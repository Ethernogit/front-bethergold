import { Injectable, inject } from '@angular/core';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { UserManual } from '../interfaces/user-manual.interfaces';

/** Última versión publicada de la app de escritorio (Windows). */
export interface DesktopRelease {
  version: string;
  /** Fecha de publicación (ISO) o null si no viene. */
  publishedAt: string | null;
  notes: string;
  /** Tamaño del instalador en MB, o null si no viene. */
  sizeMb: number | null;
}

/** Sobre firmado que publica `desktop-bethergold/herramientas/publicar-version.mjs`. */
interface SignedManifest {
  manifest: string;
  signature: string;
}

interface ManifestContent {
  version?: string;
  publishedAt?: string;
  notes?: string;
  size?: number;
}

/**
 * Descarga de la app de escritorio de etiquetas. El instalador y su manifiesto viven en
 * R2 (el mismo dominio público de fotos y logos); la app instalada se actualiza sola
 * leyendo ese manifiesto, así que la liga de descarga siempre da la última versión.
 */
@Injectable({ providedIn: 'root' })
export class DesktopAppService {
  /** Liga fija: siempre la última versión. */
  static readonly DOWNLOAD_URL = 'https://fotos.bethergold.com/desktop/windows/BetherGold.msi';
  /** PDF de la guía en public/manuales/ (su entrada en USER_MANUALS da la fecha para la liga). */
  static readonly GUIDE_FILE = 'Guia-Etiquetas-Escritorio-Bether-Gold.pdf';
  /** Lo que hace la app, para la portada y la página Descargas del panel. */
  static readonly HIGHLIGHTS: readonly string[] = [
    'Funciona con impresoras Zebra y con las que usan TSPL, como Ribetec.',
    'Diseña tu etiqueta a tu gusto: acomoda los datos, pon tu logo y hazla distinta por categoría.',
    'Se actualiza sola al abrir: no tienes que volver a instalarla.',
    'Entras con tu misma cuenta de Bether Gold.',
  ];
  private static readonly MANIFEST_URL = 'https://fotos.bethergold.com/desktop/windows/manifest.json';

  // HttpBackend se salta los interceptores: el AuthInterceptor le pondría el token de la
  // sesión a cualquier petición, y a R2 no se le manda nunca.
  private readonly http = new HttpClient(inject(HttpBackend));

  /** Liga a la guía con su fecha (?v=), si ya está en la lista de manuales; si no, null. */
  static guideUrl(manuals: UserManual[]): string | null {
    const guide = manuals.find((m) => m.file === DesktopAppService.GUIDE_FILE);
    return guide ? `/manuales/${guide.file}?v=${guide.updated}` : null;
  }

  /** La versión publicada, o null si no se pudo leer (la descarga sigue funcionando). */
  latestRelease(): Observable<DesktopRelease | null> {
    return this.http
      .get<SignedManifest>(DesktopAppService.MANIFEST_URL, { params: { t: Date.now().toString() } })
      .pipe(
        map((sobre) => DesktopAppService.parse(sobre)),
        catchError(() => of(null))
      );
  }

  private static parse(sobre: SignedManifest | null): DesktopRelease | null {
    if (!sobre || typeof sobre.manifest !== 'string') return null;
    const m = JSON.parse(sobre.manifest) as ManifestContent;
    if (!m.version || !/^\d{1,5}(\.\d{1,5}){0,2}$/.test(m.version)) return null;
    return {
      version: m.version,
      publishedAt: m.publishedAt ?? null,
      notes: m.notes ?? '',
      sizeMb: typeof m.size === 'number' && m.size > 0 ? Math.round(m.size / 1048576) : null,
    };
  }
}
