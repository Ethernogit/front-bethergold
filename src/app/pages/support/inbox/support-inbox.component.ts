import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { SupportService } from '../../../services/support.service';
import { SupportTicket, SupportTicketStatus } from '../../../shared/interfaces/support-ticket.interfaces';
import { TicketDetailComponent } from '../tickets/ticket-detail/ticket-detail.component';
import {
    TICKET_STATUSES,
    TICKET_STATUS_UI,
    TICKET_TYPE_UI,
    supportErrorMessage,
    ticketOrganizationName
} from '../tickets/support-ticket-ui';

const PAGE_SIZE = 20;

/**
 * Support inbox: tickets of every jewelry store, for platform admins only (the back checks
 * PLATFORM_ADMIN_EMAILS; the Help tab is shown only to them).
 */
@Component({
    selector: 'app-support-inbox',
    standalone: true,
    imports: [CommonModule, TicketDetailComponent],
    templateUrl: './support-inbox.component.html'
})
export class SupportInboxComponent implements OnInit {
    private supportService = inject(SupportService);

    tickets = signal<SupportTicket[]>([]);
    isLoading = signal(true);
    loadError = signal<string | null>(null);
    statusFilter = signal<SupportTicketStatus | ''>('');
    currentPage = signal(1);
    totalPages = signal(1);
    totalTickets = signal(0);

    selectedTicket = signal<SupportTicket | null>(null);
    statusSaving = signal(false);
    statusError = signal<string | null>(null);

    readonly statusUi = TICKET_STATUS_UI;
    readonly typeUi = TICKET_TYPE_UI;
    readonly statuses = TICKET_STATUSES;
    readonly organizationName = ticketOrganizationName;

    emptyMessage = computed(() => {
        const status = this.statusFilter();
        return status ? `No hay reportes en "${TICKET_STATUS_UI[status].label}"` : 'Todavía no hay reportes';
    });

    ngOnInit() {
        this.loadTickets();
    }

    loadTickets() {
        this.isLoading.set(true);
        this.loadError.set(null);
        this.supportService.getInboxTickets({
            page: this.currentPage(),
            limit: PAGE_SIZE,
            status: this.statusFilter() || undefined
        }).subscribe({
            next: (res) => {
                this.tickets.set(res.data.tickets);
                this.totalPages.set(Math.max(res.data.totalPages, 1));
                this.totalTickets.set(res.data.totalTickets);
                this.isLoading.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.tickets.set([]);
                this.loadError.set(supportErrorMessage(err, 'No se pudieron cargar los reportes. Intenta de nuevo.'));
                this.isLoading.set(false);
            }
        });
    }

    onStatusFilter(event: Event) {
        this.statusFilter.set((event.target as HTMLSelectElement).value as SupportTicketStatus | '');
        this.currentPage.set(1);
        this.loadTickets();
    }

    onPageChange(page: number) {
        if (page < 1 || page > this.totalPages()) return;
        this.currentPage.set(page);
        this.loadTickets();
    }

    openDetail(ticket: SupportTicket) {
        this.statusError.set(null);
        this.selectedTicket.set(ticket);
    }

    closeDetail() {
        this.selectedTicket.set(null);
    }

    changeStatus(status: SupportTicketStatus) {
        const ticket = this.selectedTicket();
        if (!ticket || this.statusSaving()) return;

        this.statusSaving.set(true);
        this.statusError.set(null);
        this.supportService.updateTicketStatus(ticket._id, status).subscribe({
            next: (res) => {
                const updated = res.data;
                // The row keeps its place until the next load, even if it no longer matches the filter
                this.tickets.update(list => list.map(t => (t._id === updated._id ? updated : t)));
                // The detail may have been closed while saving: do not reopen it
                if (this.selectedTicket()?._id === updated._id) this.selectedTicket.set(updated);
                this.statusSaving.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.statusError.set(supportErrorMessage(err, 'No se pudo cambiar el estado. Intenta de nuevo.'));
                this.statusSaving.set(false);
            }
        });
    }
}
