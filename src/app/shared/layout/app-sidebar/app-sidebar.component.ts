import { CommonModule } from '@angular/common';
import { Component, ElementRef, QueryList, ViewChildren, ChangeDetectorRef, HostListener } from '@angular/core';
import { SidebarService } from '../../services/sidebar.service';
import { PermissionService } from '../../services/auth/permission.service';
import { LoginService } from '../../services/auth/login.service';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { SafeHtmlPipe } from '../../pipe/safe-html.pipe';
import { combineLatest, Subscription } from 'rxjs';

type NavItem = {
    name: string;
    icon: string;
    path?: string;
    new?: boolean;
    subItems?: { name: string; path: string; pro?: boolean; new?: boolean; permission?: string; feature?: string }[];
    permission?: string;
    /** Hidden unless the organization has this feature enabled in settings.features */
    feature?: string;
};

import { ThemeToggleButtonComponent } from '../../components/common/theme-toggle/theme-toggle-button.component';
import { UserDropdownComponent } from '../../components/header/user-dropdown/user-dropdown.component';

@Component({
    selector: 'app-sidebar',
    imports: [
        CommonModule,
        RouterModule,
        SafeHtmlPipe,
        UserDropdownComponent
    ],
    templateUrl: './app-sidebar.component.html',
})
export class AppSidebarComponent {

    // Main nav items
    navItems: NavItem[] = [
        /* {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.5 3.25C4.25736 3.25 3.25 4.25736 3.25 5.5V8.99998C3.25 10.2426 4.25736 11.25 5.5 11.25H9C10.2426 11.25 11.25 10.2426 11.25 8.99998V5.5C11.25 4.25736 10.2426 3.25 9 3.25H5.5ZM4.75 5.5C4.75 5.08579 5.08579 4.75 5.5 4.75H9C9.41421 4.75 9.75 5.08579 9.75 5.5V8.99998C9.75 9.41419 9.41421 9.74998 9 9.74998H5.5C5.08579 9.74998 4.75 9.41419 4.75 8.99998V5.5ZM5.5 12.75C4.25736 12.75 3.25 13.7574 3.25 15V18.5C3.25 19.7426 4.25736 20.75 5.5 20.75H9C10.2426 20.75 11.25 19.7427 11.25 18.5V15C11.25 13.7574 10.2426 12.75 9 12.75H5.5ZM4.75 15C4.75 14.5858 5.08579 14.25 5.5 14.25H9C9.41421 14.25 9.75 14.5858 9.75 15V18.5C9.75 18.9142 9.41421 19.25 9 19.25H5.5C5.08579 19.25 4.75 18.9142 4.75 18.5ZM12.75 5.5C12.75 4.25736 13.7574 3.25 15 3.25H18.5C19.7426 3.25 20.75 4.25736 20.75 5.5V8.99998C20.75 10.2426 19.7426 11.25 18.5 11.25H15C13.7574 11.25 12.75 10.2426 12.75 8.99998V5.5ZM15 4.75C14.5858 4.75 14.25 5.08579 14.25 5.5V8.99998C14.25 9.41419 14.5858 9.74998 15 9.74998H18.5C18.9142 9.74998 19.25 9.41419 19.25 8.99998V5.5C19.25 5.08579 18.9142 4.75 18.5 4.75H15ZM15 12.75C13.7574 12.75 12.75 13.7574 12.75 15V18.5C12.75 19.7426 13.7574 20.75 15 20.75H18.5C19.7426 20.75 20.75 19.7427 20.75 18.5V15C20.75 13.7574 19.7426 12.75 18.5 12.75H15ZM14.25 15C14.25 14.5858 14.5858 14.25 15 14.25H18.5C18.9142 14.25 19.25 14.5858 19.25 15V18.5C19.25 18.9142 18.9142 19.25 18.5 19.25H15C14.5858 19.25 14.25 18.9142 14.25 18.5V15Z" fill="currentColor"></path></svg>`,
            name: "Dashboard",
            subItems: [
                { name: "Ecommerce", path: "/" },
            ],
        }, */
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 8a1 1 0 011-1h14a1 1 0 110 2H5a1 1 0 01-1-1zm1 4a1 1 0 100 2h14a1 1 0 100-2H5zm1 6a1 1 0 110-2h14a1 1 0 110 2H6z" fill="currentColor"/></svg>`,
            name: "Ventas / POS",
            path: "/sales/new",
            permission: 'sales:create'
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M8 3C8 3.55228 8.44772 4 9 4H15C15.5523 4 16 3.55228 16 3H19C19.5523 3 20 3.44772 20 4V20C20 20.5523 19.5523 21 19 21H5C4.44772 21 4 20.5523 4 20V4C4 3.44772 4.44772 3 5 3H8ZM6 6H18V19H6V6ZM10 2C9.44772 2 9 2.44772 9 3H15C15 2.44772 14.5523 2 14 2H10Z" fill="currentColor"/><path d="M8 9H16V10H8V9Z" fill="currentColor"/><path d="M8 12H16V13H8V12Z" fill="currentColor"/><path d="M8 15H13V16H8V15Z" fill="currentColor"/></svg>`,
            name: "Notas",
            path: "/sales/history",
            permission: 'sales:read'
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M6 2C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8.41421C20 7.88378 19.7893 7.37507 19.4142 7L15 2.58579C14.6249 2.21071 14.1162 2 13.5858 2H6ZM6 4H13V8C13 8.55228 13.4477 9 14 9H18V20H6V4ZM15 4.41421L17.5858 7H15V4.41421ZM12 10.5C12.4142 10.5 12.75 10.8358 12.75 11.25V11.8C13.6 11.98 14.25 12.6 14.25 13.4C14.25 13.81 13.91 14.15 13.5 14.15C13.09 14.15 12.75 13.81 12.75 13.4C12.75 13.25 12.5 13.1 12 13.1C11.5 13.1 11.25 13.25 11.25 13.4C11.25 13.55 11.3 13.65 12.1 13.85C13.1 14.1 14.25 14.45 14.25 15.6C14.25 16.4 13.6 17.02 12.75 17.2V17.75C12.75 18.16 12.41 18.5 12 18.5C11.59 18.5 11.25 18.16 11.25 17.75V17.2C10.4 17.02 9.75 16.4 9.75 15.6C9.75 15.19 10.09 14.85 10.5 14.85C10.91 14.85 11.25 15.19 11.25 15.6C11.25 15.75 11.5 15.9 12 15.9C12.5 15.9 12.75 15.75 12.75 15.6C12.75 15.45 12.7 15.35 11.9 15.15C10.9 14.9 9.75 14.55 9.75 13.4C9.75 12.6 10.4 11.98 11.25 11.8V11.25C11.25 10.8358 11.5858 10.5 12 10.5Z" fill="currentColor"/></svg>`,
            name: "Cotizaciones",
            path: "/quotes",
            permission: 'quotes:read'
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="7" cy="7" r="2.5" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="17" r="2.5" stroke="currentColor" stroke-width="2"/></svg>`,
            name: "Descuentos",
            path: "/discounts",
            permission: 'discounts:read',
            feature: 'discounts'
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
            name: "Catálogos",
            path: "/catalogs",
            permission: 'catalogs:read'
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 18C7 16.8954 7.89543 16 9 16H15C16.1046 16 17 16.8954 17 18C17 19.1046 16.1046 20 15 20H9C7.89543 20 7 19.1046 7 18Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M3 5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5ZM5 5H19V11H5V5ZM19 13H5V19H19V13Z" fill="currentColor"/></svg>`,
            name: "Corte de Caja",
            path: "/sales/cash-cut",
            permission: 'sales:read'
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.5 4.5C6.67157 4.5 6 5.17157 6 6V7.5H18V6C18 5.17157 17.3284 4.5 16.5 4.5H7.5ZM19.5 7.5V6C19.5 4.34315 18.1569 3 16.5 3H7.5C5.84315 3 4.5 4.34315 4.5 6V7.5V9V18C4.5 19.6569 5.84315 21 7.5 21H16.5C18.1569 21 19.5 19.6569 19.5 18V9V7.5ZM18 9H6V18C6 18.8284 6.67157 19.5 7.5 19.5H16.5C17.3284 19.5 18 18.8284 18 18V9Z" fill="currentColor"></path><path d="M9 12C9 11.5858 9.33579 11.25 9.75 11.25H14.25C14.6642 11.25 15 11.5858 15 12C15 12.4142 14.6642 12.75 14.25 12.75H9.75C9.33579 12.75 9 12.4142 9 12Z" fill="currentColor"></path><path d="M9.75 14.25C9.33579 14.25 9 14.5858 9 15C9 15.4142 9.33579 15.75 9.75 15.75H12.75C13.1642 15.75 13.5 15.4142 13.5 15C13.5 14.5858 13.1642 14.25 12.75 14.25H9.75Z" fill="currentColor"></path></svg>`,
            name: "Productos",
            subItems: [
                { name: "Inventario", path: "/inventory", permission: 'inventory:read' },
                { name: "Buscar Nota de Producto", path: "/sales/legacy-lookup", permission: 'sales:read', feature: 'legacyReconciliation' },
                { name: "Lista de Productos", path: "/products" },
                { name: "Categorías", path: "/categories" },
                { name: "Subcategorías", path: "/subcategories" },
                { name: "Materiales", path: "/products/material-types", permission: 'products:read' },
                { name: "Variantes", path: "/products/gold-types", permission: 'products:read' },
                { name: "Tipos de Movimiento", path: "/products/movement-types", permission: 'products:read' },
                { name: "Proveedores", path: "/providers", permission: 'providers:read' }
            ],
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" fill="currentColor"/><path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" fill="currentColor"/></svg>`,
            name: "Clientes",
            path: "/clients",
            permission: 'clients:read'
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M3 5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5ZM5 5H19V7H5V5ZM5 9H19V19H5V9ZM7 11H9V13H7V11ZM7 15H9V17H7V15ZM11 11H13V13H11V11ZM11 15H13V17H11V15ZM15 11H17V13H15V11ZM15 15H17V17H15V15Z" fill="currentColor"/></svg>`,
            name: "Reportes",
            path: "/reportes",
            permission: 'reports:read'
        },
        /*     {
              icon: `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M8 2C8.41421 2 8.75 2.33579 8.75 2.75V3.75H15.25V2.75C15.25 2.33579 15.5858 2 16 2C16.4142 2 16.75 2.33579 16.75 2.75V3.75H18.5C19.7426 3.75 20.75 4.75736 20.75 6V9V19C20.75 20.2426 19.7426 21.25 18.5 21.25H5.5C4.25736 21.25 3.25 20.2426 3.25 19V9V6C3.25 4.75736 4.25736 3.75 5.5 3.75H7.25V2.75C7.25 2.33579 7.58579 2 8 2ZM8 5.25H5.5C5.08579 5.25 4.75 5.58579 4.75 6V8.25H19.25V6C19.25 5.58579 18.9142 5.25 18.5 5.25H16H8ZM19.25 9.75H4.75V19C4.75 19.4142 5.08579 19.75 5.5 19.75H18.5C18.9142 19.75 19.25 19.4142 19.25 19V9.75Z" fill="currentColor"></path></svg>`,
              name: "Calendar",
              path: "/calendar",
            },
            {
              icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 3.5C7.30558 3.5 3.5 7.30558 3.5 12C3.5 14.1526 4.3002 16.1184 5.61936 17.616C6.17279 15.3096 8.24852 13.5955 10.7246 13.5955H13.2746C15.7509 13.5955 17.8268 15.31 18.38 17.6167C19.6996 16.119 20.5 14.153 20.5 12C20.5 7.30558 16.6944 3.5 12 3.5ZM17.0246 18.8566V18.8455C17.0246 16.7744 15.3457 15.0955 13.2746 15.0955H10.7246C8.65354 15.0955 6.97461 16.7744 6.97461 18.8455V18.856C8.38223 19.8895 10.1198 20.5 12 20.5C13.8798 20.5 15.6171 19.8898 17.0246 18.8566ZM2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12ZM11.9991 7.25C10.8847 7.25 9.98126 8.15342 9.98126 9.26784C9.98126 10.3823 10.8847 11.2857 11.9991 11.2857C13.1135 11.2857 14.0169 10.3823 14.0169 9.26784C14.0169 8.15342 13.1135 7.25 11.9991 7.25ZM8.48126 9.26784C8.48126 7.32499 10.0563 5.75 11.9991 5.75C13.9419 5.75 15.5169 7.32499 15.5169 9.26784C15.5169 11.2107 13.9419 12.7857 11.9991 12.7857C10.0563 12.7857 8.48126 11.2107 8.48126 9.26784Z" fill="currentColor"></path></svg>`,
              name: "User Profile",
              path: "/profile",
            }, */
        /*     {
              name: "Forms",
              icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.5 3.25C4.25736 3.25 3.25 4.25736 3.25 5.5V18.5C3.25 19.7426 4.25736 20.75 5.5 20.75H18.5001C19.7427 20.75 20.7501 19.7426 20.7501 18.5V5.5C20.7501 4.25736 19.7427 3.25 18.5001 3.25H5.5ZM4.75 5.5C4.75 5.08579 5.08579 4.75 5.5 4.75H18.5001C18.9143 4.75 19.2501 5.08579 19.2501 5.5V18.5C19.2501 18.9142 18.9143 19.25 18.5001 19.25H5.5C5.08579 19.25 4.75 18.9142 4.75 18.5V5.5ZM6.25005 9.7143C6.25005 9.30008 6.58583 8.9643 7.00005 8.9643L17 8.96429C17.4143 8.96429 17.75 9.30008 17.75 9.71429C17.75 10.1285 17.4143 10.4643 17 10.4643L7.00005 10.4643C6.58583 10.4643 6.25005 10.1285 6.25005 9.7143ZM6.25005 14.2857C6.25005 13.8715 6.58583 13.5357 7.00005 13.5357H17C17.4143 13.5357 17.75 13.8715 17.75 14.2857C17.75 14.6999 17.4143 15.0357 17 15.0357H7.00005C6.58583 15.0357 6.25005 14.6999 6.25005 14.2857Z" fill="currentColor"></path></svg>`,
              subItems: [
                { name: "Form Elements", path: "/form-elements", pro: false }
              ],
            },
            {
              name: "Tables",
              icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M3.25 5.5C3.25 4.25736 4.25736 3.25 5.5 3.25H18.5C19.7426 3.25 20.75 4.25736 20.75 5.5V18.5C20.75 19.7426 19.7426 20.75 18.5 20.75H5.5C4.25736 20.75 3.25 19.7426 3.25 18.5V5.5ZM5.5 4.75C5.08579 4.75 4.75 5.08579 4.75 5.5V8.58325L19.25 8.58325V5.5C19.25 5.08579 18.9142 4.75 18.5 4.75H5.5ZM19.25 10.0833H15.416V13.9165H19.25V10.0833ZM13.916 10.0833L10.083 10.0833V13.9165L13.916 13.9165V10.0833ZM8.58301 10.0833H4.75V13.9165H8.58301V10.0833ZM4.75 18.5V15.4165H8.58301V19.25H5.5C5.08579 19.25 4.75 18.9142 4.75 18.5ZM10.083 19.25V15.4165L13.916 15.4165V19.25H10.083ZM15.416 19.25V15.4165H19.25V18.5C19.25 18.9142 18.9142 19.25 18.5 19.25H15.416Z" fill="currentColor"></path></svg>`,
              subItems: [
                { name: "Basic Tables", path: "/basic-tables", pro: false },
              ],
            },
            {
              name: "Pages",
              icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.50391 4.25C8.50391 3.83579 8.83969 3.5 9.25391 3.5H15.2777C15.4766 3.5 15.6674 3.57902 15.8081 3.71967L18.2807 6.19234C18.4214 6.333 18.5004 6.52376 18.5004 6.72268V16.75C18.5004 17.1642 18.1646 17.5 17.7504 17.5H16.248V17.4993H14.748V17.5H9.25391C8.83969 17.5 8.50391 17.1642 8.50391 16.75V4.25ZM14.748 19H9.25391C8.01126 19 7.00391 17.9926 7.00391 16.75V6.49854H6.24805C5.83383 6.49854 5.49805 6.83432 5.49805 7.24854V19.75C5.49805 20.1642 5.83383 20.5 6.24805 20.5H13.998C14.4123 20.5 14.748 20.1642 14.748 19.75L14.748 19ZM7.00391 4.99854V4.25C7.00391 3.00736 8.01127 2 9.25391 2H15.2777C15.8745 2 16.4468 2.23705 16.8687 2.659L19.3414 5.13168C19.7634 5.55364 20.0004 6.12594 20.0004 6.72268V16.75C20.0004 17.9926 18.9931 19 17.7504 19H16.248L16.248 19.75C16.248 20.9926 15.2407 22 13.998 22H6.24805C5.00541 22 3.99805 20.9926 3.99805 19.75V7.24854C3.99805 6.00589 5.00541 4.99854 6.24805 4.99854H7.00391Z" fill="currentColor"></path></svg>`,
              subItems: [
                { name: "Blank Page", path: "/blank", pro: false },
                { name: "404 Error", path: "/error-404", pro: false },
              ],
            }, */
    ];
    // Others nav items
    othersItems: NavItem[] = [
        /*  {
           icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C11.5858 2 11.25 2.33579 11.25 2.75V12C11.25 12.4142 11.5858 12.75 12 12.75H21.25C21.6642 12.75 22 12.4142 22 12C22 6.47715 17.5228 2 12 2ZM12.75 11.25V3.53263C13.2645 3.57761 13.7659 3.66843 14.25 3.80098V3.80099C15.6929 4.19606 16.9827 4.96184 18.0104 5.98959C19.0382 7.01734 19.8039 8.30707 20.199 9.75C20.3316 10.2341 20.4224 10.7355 20.4674 11.25H12.75ZM2 12C2 7.25083 5.31065 3.27489 9.75 2.25415V3.80099C6.14748 4.78734 3.5 8.0845 3.5 12C3.5 16.6944 7.30558 20.5 12 20.5C15.9155 20.5 19.2127 17.8525 20.199 14.25H21.7459C20.7251 18.6894 16.7492 22 12 22C6.47715 22 2 17.5229 2 12Z" fill="currentColor"></path></svg>`,
           name: "Charts",
           subItems: [
             { name: "Line Chart", path: "/line-chart", pro: false },
             { name: "Bar Chart", path: "/bar-chart", pro: false },
           ],
         },
         {
           icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.665 3.75618C11.8762 3.65061 12.1247 3.65061 12.3358 3.75618L18.7807 6.97853L12.3358 10.2009C12.1247 10.3064 11.8762 10.3064 11.665 10.2009L5.22014 6.97853L11.665 3.75618ZM4.29297 8.19199V16.0946C4.29297 16.3787 4.45347 16.6384 4.70757 16.7654L11.25 20.0365V11.6512C11.1631 11.6205 11.0777 11.5843 10.9942 11.5425L4.29297 8.19199ZM12.75 20.037L19.2933 16.7654C19.5474 16.6384 19.7079 16.3787 19.7079 16.0946V8.19199L13.0066 11.5425C12.9229 11.5844 12.8372 11.6207 12.75 11.6515V20.037ZM13.0066 2.41453C12.3732 2.09783 11.6277 2.09783 10.9942 2.41453L4.03676 5.89316C3.27449 6.27429 2.79297 7.05339 2.79297 7.90563V16.0946C2.79297 16.9468 3.27448 17.7259 4.03676 18.1071L10.9942 21.5857L11.3296 20.9149L10.9942 21.5857C11.6277 21.9024 12.3732 21.9024 13.0066 21.5857L19.9641 18.1071C20.7264 17.7259 21.2079 16.9468 21.2079 16.0946V7.90563C21.2079 7.05339 20.7264 6.27429 19.9641 5.89316L13.0066 2.41453Z" fill="currentColor"></path></svg>`,
           name: "UI Elements",
           subItems: [
             { name: "Alerts", path: "/alerts", pro: false },
             { name: "Avatar", path: "/avatars", pro: false },
             { name: "Badge", path: "/badge", pro: false },
             { name: "Buttons", path: "/buttons", pro: false },
             { name: "Images", path: "/images", pro: false },
             { name: "Videos", path: "/videos", pro: false },
           ],
         },
         {
           icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M14 2.75C14 2.33579 14.3358 2 14.75 2C15.1642 2 15.5 2.33579 15.5 2.75V5.73291L17.75 5.73291H19C19.4142 5.73291 19.75 6.0687 19.75 6.48291C19.75 6.89712 19.4142 7.23291 19 7.23291H18.5L18.5 12.2329C18.5 15.5691 15.9866 18.3183 12.75 18.6901V21.25C12.75 21.6642 12.4142 22 12 22C11.5858 22 11.25 21.6642 11.25 21.25V18.6901C8.01342 18.3183 5.5 15.5691 5.5 12.2329L5.5 7.23291H5C4.58579 7.23291 4.25 6.89712 4.25 6.48291C4.25 6.0687 4.58579 5.73291 5 5.73291L6.25 5.73291L8.5 5.73291L8.5 2.75C8.5 2.33579 8.83579 2 9.25 2C9.66421 2 10 2.33579 10 2.75L10 5.73291L14 5.73291V2.75ZM7 7.23291L7 12.2329C7 14.9943 9.23858 17.2329 12 17.2329C14.7614 17.2329 17 14.9943 17 12.2329L17 7.23291L7 7.23291Z" fill="currentColor"></path></svg>`,
           name: "Authentication",
           subItems: [
             { name: "Sign In", path: "/signin", pro: true },
             { name: "Sign Up", path: "/signup", pro: false },
           ],
         }, */
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97c0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49-.12-.64L4.57 11c-.04.34-.07.67-.07 1c0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z" fill="currentColor"></path></svg>`,
            name: "Configuraciones",
            subItems: [
                { name: "Usuarios", path: "/users", permission: 'users:read' },
                { name: "Roles", path: "/roles", permission: 'roles:read' },
                { name: "Permisos", path: "/permisos", permission: 'permissions:read' }
            ],
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 2C15.97 2 20 6.03 20 11C20 15.97 15.97 20 11 20C6.03 20 2 15.97 2 11C2 6.03 6.03 2 11 2ZM4 11C4 14.866 7.134 18 11 18C14.866 18 18 14.866 18 11C18 7.134 14.866 4 11 4C7.134 4 4 7.134 4 11Z" fill="currentColor"/><path d="M12 7H10V11H7V13H10V17H12V13H15V11H12V7Z" fill="currentColor"/></svg>`,
            name: "Sucursal",
            subItems: [
                { name: "Notas de Venta", path: "/sucursal/print", permission: 'organization:update' },
                { name: "Códigos y Etiquetas", path: "/sucursal/barcode", permission: 'organization:update' },
                { name: "Folios", path: "/sucursal/folio", permission: 'organization:update' },
                { name: "Form. Productos", path: "/sucursal/products", permission: 'organization:update' },
                { name: "Reglas de Precio", path: "/settings/pricing-rules", permission: 'organization:update' }
            ]
        },
        {
            icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" fill="currentColor"/></svg>`,
            name: "Ayuda y Novedades",
            path: "/help-center"
        },
    ];

    openSubmenu: string | null | number = null;
    subMenuHeights: { [key: string]: number } = {};
    @ViewChildren('subMenu') subMenuRefs!: QueryList<ElementRef>;

    readonly isExpanded$;
    readonly isMobileOpen$;
    readonly isHovered$;
    readonly currentOrganization$;
    readonly currentSucursal$;

    private subscription: Subscription = new Subscription();

    constructor(
        public sidebarService: SidebarService,
        private router: Router,
        private cdr: ChangeDetectorRef,
        private permissionService: PermissionService,
        private loginService: LoginService
    ) {
        this.isExpanded$ = this.sidebarService.isExpanded$;
        this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
        this.isHovered$ = this.sidebarService.isHovered$;

        // Signals
        this.currentOrganization$ = this.loginService.currentOrganization;
        this.currentSucursal$ = this.loginService.currentSucursal;
    }

    hoveredItem: NavItem | null = null;
    hoveredItemIndex: number = -1;
    hoveredGroup: string = '';
    hoveredTop: number | null = 0;
    hoveredBottom: number | null = null;
    hoveredMaxHeight: number | null = null;
    hoverTimeout: any;

    onMouseEnter(item: NavItem, index: number, group: string, event: MouseEvent) {
        // Only valid if sidebar is collapsed
        this.isExpanded$.subscribe(isExpanded => {
            if (!isExpanded && item.subItems && item.subItems.length > 0) {
                // Clear any pending close timer
                if (this.hoverTimeout) {
                    clearTimeout(this.hoverTimeout);
                    this.hoverTimeout = null;
                }

                // Set hover data
                this.hoveredItem = item;
                this.hoveredItemIndex = index;
                this.hoveredGroup = group;

                // Calculate position: in the lower half of the window the submenu
                // grows upwards so it is not cut off; if it still doesn't fit, it scrolls
                const target = event.target as HTMLElement;
                const rect = target.getBoundingClientRect();
                const margin = 8;
                if (rect.top > window.innerHeight / 2) {
                    this.hoveredTop = null;
                    this.hoveredBottom = window.innerHeight - rect.bottom;
                    this.hoveredMaxHeight = rect.bottom - margin;
                } else {
                    this.hoveredTop = rect.top;
                    this.hoveredBottom = null;
                    this.hoveredMaxHeight = window.innerHeight - rect.top - margin;
                }
            }
        }).unsubscribe();
    }

    onMouseLeave() {
        // Add delay before closing to allow moving to the submenu
        this.hoverTimeout = setTimeout(() => {
            this.hoveredItem = null;
            this.hoveredItemIndex = -1;
            this.hoveredGroup = '';
        }, 300);
    }

    onSubmenuEnter() {
        if (this.hoverTimeout) {
            clearTimeout(this.hoverTimeout);
            this.hoverTimeout = null;
        }
    }

    onSubmenuLeave() {
        this.hoverTimeout = setTimeout(() => {
            this.hoveredItem = null;
            this.hoveredItemIndex = -1;
            this.hoveredGroup = '';
        }, 300);
    }

    ngOnInit() {
        // Subscribe to router events
        this.subscription.add(
            this.router.events.subscribe(event => {
                if (event instanceof NavigationEnd) {
                    this.setActiveMenuFromRoute(this.router.url);
                }
            })
        );

        // Subscribe to combined observables to close submenus when all are false
        this.subscription.add(
            combineLatest([this.isExpanded$, this.isMobileOpen$, this.isHovered$]).subscribe(
                ([isExpanded, isMobileOpen, isHovered]) => {
                    if (!isExpanded && !isMobileOpen && !isHovered) {
                        // this.openSubmenu = null;
                        // this.savedSubMenuHeights = { ...this.subMenuHeights };
                        // this.subMenuHeights = {};
                        this.cdr.detectChanges();
                    } else {
                        // Restore saved heights when reopening
                        // this.subMenuHeights = { ...this.savedSubMenuHeights };
                        // this.cdr.detectChanges();
                    }
                }
            )
        );

        // Initial load
        this.setActiveMenuFromRoute(this.router.url);
    }

    ngOnDestroy() {
        // Clean up subscriptions
        this.subscription.unsubscribe();
    }

    isActive(path: string): boolean {
        return this.router.url === path;
    }

    toggleSubmenu(section: string, index: number) {
        const key = `${section}-${index}`;

        // Check if sidebar is collapsed
        this.isExpanded$.subscribe(isExpanded => {
            if (!isExpanded) {
                this.sidebarService.setExpanded(true);
            }
        }).unsubscribe();

        if (this.openSubmenu === key) {
            this.openSubmenu = null;
            this.subMenuHeights[key] = 0;
        } else {
            this.openSubmenu = key;

            setTimeout(() => {
                const el = document.getElementById(key);
                if (el) {
                    this.subMenuHeights[key] = el.scrollHeight;
                    this.cdr.detectChanges(); // Ensure UI updates
                }
            });
        }
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        if (window.innerWidth >= 1024) { // LG breakpoint
            this.sidebarService.setMobileOpen(false);
        }
    }

    onSidebarClick(event: MouseEvent) {
        const target = event.target as HTMLElement;
        // Check if the click is on an interactive element or inside one
        const interactive = target.closest('a, button, input, .menu-item, app-user-dropdown');

        if (!interactive) {
            // It's a click on empty space, expand the sidebar if collapsed
            this.isExpanded$.subscribe(expanded => {
                if (!expanded) {
                    this.sidebarService.setExpanded(true);
                }
            }).unsubscribe();
        }
    }

    private skipNextActiveMenuRestore = false;

    private setActiveMenuFromRoute(currentUrl: string) {
        if (this.skipNextActiveMenuRestore) {
            this.skipNextActiveMenuRestore = false;
            return;
        }

        const menuGroups = [
            { items: this.navItems, prefix: 'main' },
            { items: this.othersItems, prefix: 'others' },
        ];

        menuGroups.forEach(group => {
            group.items.forEach((nav, i) => {
                if (nav.subItems) {
                    nav.subItems.forEach(subItem => {
                        if (currentUrl === subItem.path) {
                            const key = `${group.prefix}-${i}`;
                            this.openSubmenu = key;

                            setTimeout(() => {
                                const el = document.getElementById(key);
                                if (el) {
                                    this.subMenuHeights[key] = el.scrollHeight;
                                    this.cdr.detectChanges(); // Ensure UI updates
                                }
                            });
                        }
                    });
                }
            });
        });
    }

    onNavigationClick() {
        this.openSubmenu = null;
        this.subMenuHeights = {};
        this.skipNextActiveMenuRestore = true;

        // Handle Mobile
        this.isMobileOpen$.subscribe(isMobile => {
            if (isMobile) {
                this.sidebarService.setMobileOpen(false);
            }
        }).unsubscribe();

        // Handle Desktop - Auto close if expanded
        this.isExpanded$.subscribe(isExpanded => {
            if (isExpanded) {
                this.sidebarService.setExpanded(false);
            }
        }).unsubscribe();
    }

    /** Feature flags come from the organization on login (settings.features). */
    private hasFeature(feature: string): boolean {
        const org = this.currentOrganization$() as { settings?: { features?: { [k: string]: boolean } } } | null;
        return org?.settings?.features?.[feature] === true;
    }

    hasPermission(item: NavItem | any): boolean {
        // 0. Modules gated behind an organization feature flag
        if (item.feature && !this.hasFeature(item.feature)) {
            return false;
        }

        // 1. Check direct permission if it exists
        if (item.permission && !this.permissionService.hasPermission(item.permission)) {
            // If explicit permission fails, hide it immediately
            return false;
        }

        // 2. If it has sub-items, allow ONLY if at least one sub-item is permitted
        if (item.subItems && item.subItems.length > 0) {
            return item.subItems.some((sub: any) => this.hasPermission(sub));
        }

        // 3. If no sub-items and no specific permission failed above, it's allowed
        return true;
    }
}
