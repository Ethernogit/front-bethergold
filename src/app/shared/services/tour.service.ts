import { Injectable } from '@angular/core';
import { driver, Driver, DriveStep } from 'driver.js';

// Primer renglón de la lista de productos (las columnas cambian, pero la casilla va primero,
// la foto segunda y las acciones al final).
const FIRST_PRODUCT_ROW = '#tour-products-table tbody tr:first-child';

@Injectable({
    providedIn: 'root'
})
export class TourService {
    private driverObj: Driver;
    private isTourActive = false;

    constructor() {
        this.driverObj = driver({
            showProgress: true,
            animate: true,
            allowClose: true,
            progressText: '{{current}} de {{total}}',
            doneBtnText: 'Finalizar',
            nextBtnText: 'Siguiente',
            prevBtnText: 'Anterior',
            onDestroyStarted: () => {
                this.isTourActive = false;
                this.driverObj.destroy();
            },
        });
    }

    isActive(): boolean {
        return this.isTourActive;
    }

    startCategoryTour() {
        this.isTourActive = true;
        this.driverObj.setSteps([
            {
                element: '#btn-new-category',
                popover: {
                    title: 'Crear Nueva Categoría',
                    description: 'Haga clic en este botón para abrir el formulario de creación de categorías. El tour continuará automáticamente cuando se abra el modal.',
                    side: 'left',
                    align: 'center'
                }
            }
        ]);
        this.driverObj.drive();
    }

    continueCategoryModalTour() {
        if (!this.isTourActive) return;

        // Destroy previous instance to avoid double popovers/overlays
        this.driverObj.destroy();

        // Re-initialize for the next phase
        // We need to set isTourActive back to true because destroy() sets it to false via the callback
        this.isTourActive = true;

        // Small delay to ensure modal is rendered and previous driver is fully cleaned up
        setTimeout(() => {
            this.driverObj.setSteps([
                {
                    element: '#modal-category-form',
                    popover: {
                        title: 'Formulario de Categoría',
                        description: 'Aquí puede ingresar los datos generales de la categoría. Es fundamental llenar correctamente estos campos.',
                        side: 'right',
                        align: 'start'
                    }
                },
                {
                    element: '#input-code',
                    popover: {
                        title: 'Código',
                        description: 'Asigne un código único para identificar esta categoría en el sistema (ej: ANILLOS-ORO).',
                        side: 'right'
                    }
                },
                {
                    element: '#input-name',
                    popover: {
                        title: 'Nombre',
                        description: 'El nombre que se mostrará en los reportes y filtros.',
                        side: 'left'
                    }
                },
                {
                    element: '#input-status',
                    popover: {
                        title: 'Estado',
                        description: 'Define si la categoría está activa para su uso en nuevos productos.',
                        side: 'top'
                    }
                },
                {
                    element: '#print-config-section',
                    popover: {
                        title: 'Configuración de Impresión',
                        description: 'Esta es la sección más importante para las etiquetas. Aquí decide qué información aparecerá impresa.',
                        side: 'top',
                        align: 'center'
                    }
                },
                {
                    element: '#check-show-price',
                    popover: {
                        title: 'Mostrar Precio',
                        description: 'Active esta casilla si desea que el precio de venta aparezca en la etiqueta.',
                        side: 'top'
                    }
                },
                {
                    element: '#check-show-weight',
                    popover: {
                        title: 'Mostrar Peso',
                        description: 'Útil para joyería. Muestra el peso en gramos.',
                        side: 'top'
                    }
                },
                {
                    element: '#check-show-gold-type',
                    popover: {
                        title: 'Variante',
                        description: 'Característica o subtipo del producto (ej. Amarillo, Madera).',
                        side: 'top'
                    }
                },
                {
                    element: '#btn-save-category',
                    popover: {
                        title: 'Guardar',
                        description: 'Una vez configurado, guarde la categoría para aplicar los cambios.',
                        side: 'top'
                    }
                }
            ]);
            this.driverObj.drive();
        }, 500);
    }
    // Lista de productos. Escrito para el mostrador: frases cortas, de "tú", sin palabras de sistema.
    // El último paso pide abrir "Nuevo Producto"; al abrirse, sigue continueProductFormTour().
    startProductTour() {
        this.isTourActive = true;
        this.driveExisting([
            {
                element: '#tour-products-table',
                popover: {
                    title: 'Tu lista de piezas',
                    description: 'Cada renglón es una pieza: su código, su nombre, de qué es, cuántas hay (Stock) y su precio.',
                    align: 'start'
                }
            },
            {
                element: `${FIRST_PRODUCT_ROW} td:first-child`,
                popover: {
                    title: 'Escoger piezas',
                    description: 'Marca el cuadrito de una o varias piezas. Arriba salen dos botones: la impresora, para imprimir sus etiquetas, y la cámara, para ponerles la misma foto.',
                    side: 'right'
                }
            },
            {
                element: `${FIRST_PRODUCT_ROW} td:nth-child(2)`,
                popover: {
                    title: 'Foto',
                    description: 'Aquí se ve la foto de la pieza. Da clic para ver sus fotos o agregar una.',
                    side: 'right'
                }
            },
            {
                element: `${FIRST_PRODUCT_ROW} td:last-child`,
                popover: {
                    title: 'Cambiar, borrar y movimientos',
                    description: 'El lápiz es para cambiar los datos. El bote rojo borra la pieza y ya no se puede recuperar. El reloj muestra sus ventas, apartados y ajustes; solo sale en las piezas que no son Pieza Única.',
                    side: 'left'
                }
            },
            {
                element: '#tour-products-filter',
                popover: {
                    title: 'Buscar piezas',
                    description: 'En Filtrar buscas por código de barras, categoría, subcategoría o material. También puedes ver solo las piezas únicas o solo las que tienen varias iguales.',
                    side: 'bottom'
                }
            },
            {
                element: '#tour-products-pagination',
                popover: {
                    title: 'Ver más piezas',
                    description: 'Aquí escoges cuántas piezas ver a la vez. Con las flechas pasas a la siguiente página.',
                    side: 'top'
                }
            },
            {
                element: '#btn-new-product',
                popover: {
                    title: 'Registrar una pieza',
                    description: 'Da clic en Nuevo Producto. El tutorial sigue dentro de la ventana.',
                    side: 'left',
                    align: 'center'
                }
            }
        ]);
    }

    continueProductFormTour() {
        if (!this.isTourActive) return;

        this.driverObj.destroy();
        this.isTourActive = true;

        setTimeout(() => {
            this.driveExisting([
                {
                    element: '#product-barcode',
                    popover: { title: 'Código de barras', description: 'Es el número de la etiqueta, el que se pasa con el lector al vender. Sale solo cuando escoges la categoría y la subcategoría. Si no sale, escríbelo o pásalo con el lector. Ya guardada la pieza, no se puede cambiar.', side: 'bottom' }
                },
                {
                    element: '#product-provider',
                    popover: { title: 'Proveedor', description: 'Escoge a quién se le compró la pieza. Si el proveedor tiene anotado el precio del gramo, los precios salen solos.', side: 'bottom' }
                },
                {
                    element: '#product-category',
                    popover: { title: 'Categoría', description: 'Escoge qué tipo de pieza es. Por ejemplo: Anillos o Cadenas.', side: 'bottom' }
                },
                {
                    element: '#product-subcategory',
                    popover: { title: 'Subcategoría', description: 'Escoge el grupo dentro de la categoría. Con la categoría y la subcategoría sale el código de barras.', side: 'bottom' }
                },
                {
                    element: '#product-material',
                    popover: { title: 'Material', description: 'Escoge el metal y sus kilates. Por ejemplo: Oro 10k.', side: 'top' }
                },
                {
                    element: '#product-gold-type',
                    popover: { title: 'Variante', description: 'Escoge el color del metal. Por ejemplo: Amarillo o Blanco.', side: 'top' }
                },
                {
                    element: '#product-weight',
                    popover: { title: 'Peso', description: 'Escribe cuánto pesa en gramos. Con punto si lleva decimales: 3.2', side: 'top' }
                },
                {
                    element: '#product-diamond-points',
                    popover: { title: 'Puntos diamante', description: 'Si la pieza lleva diamante, escribe sus puntos. Si no lleva, déjalo en 0.', side: 'top' }
                },
                {
                    element: '#product-cost',
                    popover: { title: 'Precio compra', description: 'Lo que costó la pieza. Sale solo con el proveedor, el material y el peso. Si sale en 0, escríbelo tú.', side: 'top' }
                },
                {
                    element: '#product-price',
                    popover: { title: 'Precio venta', description: 'En cuánto se vende. También sale solo, con la ganancia que el dueño le puso al proveedor. Revísalo siempre antes de guardar.', side: 'top' }
                },
                {
                    element: '#product-unique',
                    popover: { title: 'Pieza Única', description: 'Déjala marcada si solo hay una pieza así. Si tienes varias iguales, quita la marca y escribe cuántas en Stock Inicial.', side: 'top' }
                },
                {
                    element: '#product-description',
                    popover: { title: 'Descripción', description: 'Escribe qué es la pieza. Por ejemplo: Argolla lisa oro 10k. Es el nombre con el que vas a ver la pieza. Si la dejas vacía, se guarda como "Producto sin nombre".', side: 'top' }
                },
                {
                    element: '#product-photos',
                    popover: { title: 'Fotos', description: 'Da clic en Agregar foto y escoge una o varias. Se suben cuando guardas la pieza. También puedes agregarlas después con el lápiz.', side: 'top' }
                },
                {
                    element: '#product-submit',
                    popover: { title: 'Guardar', description: 'Revisa los precios y da clic en Guardar Producto. Si el botón no se deja, revisa que tenga código de barras, proveedor y categoría.', side: 'top' }
                }
            ]);
        }, 500);
    }

    // Arranca el recorrido solo con los pasos cuyo elemento está en pantalla
    // (lista vacía, Puntos diamante apagado por la sucursal, etc.).
    private driveExisting(steps: DriveStep[]) {
        const visible = steps.filter(step => typeof step.element !== 'string' || !!document.querySelector(step.element));
        this.driverObj.setSteps(visible);
        this.driverObj.drive();
    }
    startInventoryTour() {
        this.isTourActive = true;
        this.driverObj.setSteps([
            {
                element: '#tour-inventory-scanner-toggle',
                popover: {
                    title: 'Modo Escáner',
                    description: 'Active este interruptor para habilitar el modo de revisión rápida. Al escanear un código, el sistema marcará el producto como "Revisado" automáticamente.',
                    side: 'bottom',
                    align: 'start'
                }
            },
            {
                element: '#tour-inventory-search',
                popover: {
                    title: 'Búsqueda / Escaneo',
                    description: 'En modo normal, busca productos por nombre o código. En modo escáner, aquí se ingresa el código para marcarlo como revisado.',
                    side: 'bottom'
                }
            },
            {
                element: '#tour-inventory-filter',
                popover: {
                    title: 'Filtros Avanzados',
                    description: 'Utilice estos filtros para ver productos "Faltantes" (No Revisados), "Revisados", "Apartados" o por Categoría.',
                    side: 'bottom'
                }
            },
            {
                element: '#tour-inventory-summary',
                popover: {
                    title: 'Resumen de Progreso',
                    description: 'Haga clic aquí para ver gráficamente cuánto lleva avanzado del inventario (Total vs Revisados).',
                    side: 'bottom'
                }
            },
            {
                element: '#tour-inventory-table',
                popover: {
                    title: 'Listado y Estado',
                    description: 'Aquí verá sus productos. Los marcados como "Apartado" tienen una etiqueta especial. Puede validar manualmente el estado de revisión usando el check (si está habilitado).',
                    side: 'top'
                }
            }
        ]);
        this.driverObj.drive();
    }
}
