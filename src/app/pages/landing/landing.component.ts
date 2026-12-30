import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { LoginService } from '../../shared/services/auth/login.service';
import { DesktopAppService, DesktopRelease } from '../../shared/services/desktop-app.service';
import { USER_MANUALS } from '../support/manuals/user-manuals.data';

interface ComingSoonItem {
  icon: string;
  title: string;
  description: string;
  eta?: string;
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.component.html',
})
export class LandingComponent implements OnInit {
  constructor(private loginService: LoginService, private router: Router) {}

  private desktopApp = inject(DesktopAppService);

  /** Liga fija del instalador de Windows (siempre la última versión). */
  readonly desktopDownloadUrl = DesktopAppService.DOWNLOAD_URL;
  /** Guía de la app (la misma de Ayuda › Manuales); null si todavía no está en la lista: no se muestra la liga. */
  readonly desktopGuideUrl = DesktopAppService.guideUrl(USER_MANUALS);
  /** Lo que hace la app de escritorio (sección Descargas). */
  readonly desktopHighlights = [
    'Funciona con impresoras Zebra y con las que usan TSPL, como Ribetec.',
    'Diseña tu etiqueta a tu gusto: acomoda los datos, pon tu logo y hazla distinta por categoría.',
    'Se actualiza sola al abrir: no tienes que volver a instalarla.',
    'Entras con tu misma cuenta de Bether Gold.',
  ];
  /** Versión publicada; null mientras carga o si no se pudo leer (la descarga funciona igual). */
  desktopRelease = signal<DesktopRelease | null>(null);

  ngOnInit() {
    if (this.loginService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.desktopApp.latestRelease().subscribe((release) => this.desktopRelease.set(release));
  }
  lightboxSrc: string | null = null;
  lightboxAlt = '';

  openLightbox(src: string, alt: string) {
    this.lightboxSrc = src;
    this.lightboxAlt = alt;
    document.body.style.overflow = 'hidden';
  }

  closeLightbox() {
    this.lightboxSrc = null;
    document.body.style.overflow = '';
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeLightbox();
  }

  posHighlights = [
    'Búsqueda de productos por nombre o código',
    'Múltiples métodos de pago',
    'Ticket impreso al finalizar la venta',
    'Descuentos y notas por venta',
  ];

  inventoryHighlights = [
    'Registro por categoría, subcategoría y material',
    'Impresión de etiquetas con código de barras',
    'Control de entradas y salidas de stock',
    'Búsqueda y filtros avanzados',
  ];

  salesHighlights = [
    'Historial completo de notas de venta',
    'Filtro por fecha, cliente o folio',
    'Reimpresión de tickets anteriores',
    'Detalle completo de cada operación',
  ];

  noteHighlights = [
    'Apartados y abonos con historial de pagos',
    'Notas de mayoreo para clientes frecuentes',
    'Envío de la nota directamente por correo',
    'Seguimiento del saldo pendiente por nota',
  ];

  // Agrega o elimina elementos para actualizar la sección "En Construcción"
  comingSoonItems: ComingSoonItem[] = [
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0H3" /></svg>`,
      title: 'Versión de Escritorio',
      description: 'Ya puedes imprimir tus etiquetas desde Windows (ve Descargas). Le seguimos agregando funciones.',
      eta: 'Ya disponible'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 8.25h3m-3 3h3m-6 3h.008v.008H6.75V15Zm0-3h.008v.008H6.75V12Zm0-3h.008v.008H6.75V9Z" /></svg>`,
      title: 'App Móvil',
      description: 'Consulta tu inventario y ventas desde tu celular en cualquier momento.',
      eta: 'En desarrollo'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" /></svg>`,
      title: 'Reportes Avanzados',
      description: 'Estadísticas detalladas de ventas, productos más vendidos y rendimiento por período.',
      eta: 'Próxima versión'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z" /></svg>`,
      title: 'Integración con Contabilidad',
      description: 'Exporta tus ventas directamente a tu sistema contable favorito.',
      eta: 'Planificado'
    },
  ];

  planFeatures: string[] = [
    'Punto de venta (POS) completo',
    'Control de inventario en tiempo real',
    'Etiquetas con código de barras',
    'Tickets impresos al instante',
    'Historial completo de ventas',
    'Clientes, apartados y abonos',
    'Roles y permisos por usuario',
    'Notas de mayoreo',
    'Soporte por WhatsApp',
  ];

  features = [
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" /></svg>`,
      title: 'Control de Inventario',
      description: 'Registra todas tus piezas, conoce tus existencias en tiempo real y evita perder ventas por falta de stock.'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" /></svg>`,
      title: 'Punto de Venta',
      description: 'Realiza cobros rápidos, genera tickets impresos al instante y mantén un historial de cada venta.'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z" /><path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6Z" /></svg>`,
      title: 'Etiquetas de Precio',
      description: 'Genera e imprime etiquetas con código de barras y precio para cada pieza de tu joyería.'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" /></svg>`,
      title: 'Clientes y Proveedores',
      description: 'Lleva un registro de tus clientes frecuentes y proveedores para facilitar compras y seguimiento.'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>`,
      title: 'Roles y Permisos',
      description: 'Asigna accesos diferenciados a cada empleado. Tú decides quién ve qué.'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" /></svg>`,
      title: 'Historial de Ventas',
      description: 'Consulta todas tus ventas pasadas, filtra por fecha y revisa el detalle de cada operación.'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" /></svg>`,
      title: 'Apartados y Abonos',
      description: 'Registra apartados con pagos parciales y lleva el historial de abonos de cada cliente.'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" /></svg>`,
      title: 'Notas de Mayoreo',
      description: 'Crea notas especiales para clientes de mayoreo con precios y condiciones diferenciadas.'
    },
    {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>`,
      title: 'Envío por Correo',
      description: 'Envía el detalle de cualquier nota directamente al correo del cliente con un solo clic.'
    },
  ];
}
