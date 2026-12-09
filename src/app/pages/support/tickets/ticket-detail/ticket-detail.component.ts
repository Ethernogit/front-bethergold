import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupportTicket, SupportTicketStatus } from '../../../../shared/interfaces/support-ticket.interfaces';
import {
    TICKET_STATUSES,
    TICKET_STATUS_UI,
    TICKET_TYPE_UI,
    ticketOrganizationName,
    ticketReporterName
} from '../support-ticket-ui';

/**
 * Detail of a ticket. The list already brings every field, so it needs no request.
 * Closes with the X, "Cerrar", Escape or a click outside: there is nothing to lose here.
 * In `supportMode` (support inbox) it also shows the jewelry store, the reporter email and the
 * status selector; saving the status is up to the parent.
 */
@Component({
    selector: 'app-ticket-detail',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './ticket-detail.component.html',
    host: { '(document:keydown.escape)': 'close.emit()' }
})
export class TicketDetailComponent {
    ticket = input.required<SupportTicket>();
    supportMode = input(false);
    statusSaving = input(false);
    statusError = input<string | null>(null);

    close = output<void>();
    statusChange = output<SupportTicketStatus>();

    readonly statusUi = TICKET_STATUS_UI;
    readonly typeUi = TICKET_TYPE_UI;
    readonly statuses = TICKET_STATUSES;
    reporter = computed(() => ticketReporterName(this.ticket()));
    organizationName = computed(() => ticketOrganizationName(this.ticket()));

    setStatus(status: SupportTicketStatus) {
        if (this.statusSaving() || status === this.ticket().status) return;
        this.statusChange.emit(status);
    }
}
