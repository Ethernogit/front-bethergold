import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupportService } from '../../../../services/support.service';
import { SupportTicket } from '../../../../shared/interfaces/support-ticket.interfaces';
import { TicketCreateComponent } from '../ticket-create/ticket-create.component';
import { TicketDetailComponent } from '../ticket-detail/ticket-detail.component';
import { TICKET_STATUS_UI, TICKET_TYPE_UI } from '../support-ticket-ui';

@Component({
    selector: 'app-ticket-list',
    standalone: true,
    imports: [CommonModule, TicketCreateComponent, TicketDetailComponent],
    templateUrl: './ticket-list.component.html'
})
export class TicketListComponent implements OnInit {
    private supportService = inject(SupportService);

    tickets = signal<SupportTicket[]>([]);
    isLoading = signal(true);
    showCreateModal = signal(false);
    selectedTicket = signal<SupportTicket | null>(null);
    currentPage = signal(1);
    totalPages = signal(1);

    readonly statusUi = TICKET_STATUS_UI;
    readonly typeUi = TICKET_TYPE_UI;

    ngOnInit() {
        this.loadTickets();
    }

    loadTickets() {
        this.isLoading.set(true);
        this.supportService.getTickets(this.currentPage()).subscribe({
            next: (res) => {
                this.tickets.set(res.data.tickets);
                this.totalPages.set(res.data.totalPages);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error loading tickets', err);
                this.isLoading.set(false);
            }
        });
    }

    openCreateModal() {
        this.showCreateModal.set(true);
    }

    closeCreateModal(created: boolean) {
        this.showCreateModal.set(false);
        if (created) {
            this.loadTickets();
        }
    }

    openDetail(ticket: SupportTicket) {
        this.selectedTicket.set(ticket);
    }

    closeDetail() {
        this.selectedTicket.set(null);
    }
}
