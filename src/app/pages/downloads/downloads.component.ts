import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DesktopAppService, DesktopRelease } from '../../shared/services/desktop-app.service';
import { USER_MANUALS } from '../support/manuals/user-manuals.data';

/**
 * Descargas dentro del panel. La portada (#descargas) solo la ve quien no tiene sesión,
 * porque con sesión manda al dashboard; aquí la encuentran los clientes ya registrados.
 */
@Component({
  selector: 'app-downloads',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './downloads.component.html',
})
export class DownloadsComponent implements OnInit {
  private desktopApp = inject(DesktopAppService);

  readonly downloadUrl = DesktopAppService.DOWNLOAD_URL;
  readonly highlights = DesktopAppService.HIGHLIGHTS;
  /** null mientras la guía no esté en Ayuda › Manuales: no se muestra la liga. */
  readonly guideUrl = DesktopAppService.guideUrl(USER_MANUALS);
  /** Versión publicada; null mientras carga o si no se pudo leer (la descarga funciona igual). */
  release = signal<DesktopRelease | null>(null);

  ngOnInit() {
    this.desktopApp.latestRelease().subscribe((release) => this.release.set(release));
  }
}
