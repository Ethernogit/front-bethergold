import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupportService } from '../../../../services/support.service';
import { TicketCreateComponent } from '../ticket-create/ticket-create.component';

@Component({
    selector: 'app-ticket-list',
    standalone: true,
    imports: [CommonModule, TicketCreateComponent],
    templateUrl: './ticket-list.component.html',
    styles: []
})
export class TicketListComponent implements OnInit {
    tickets: any[] = [];
    isLoading = true;
    showCreateModal = false;
    currentPage = 1;
    totalPages = 1;

    constructor(private supportService: SupportService) { }

    ngOnInit() {
        this.loadTickets();
    }

    loadTickets() {
        this.isLoading = true;
        this.supportService.getTickets(this.currentPage).subscribe({
            next: (res) => {
                this.tickets = res.data.tickets;
                this.totalPages = res.data.totalPages;
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading tickets', err);
                this.isLoading = false;
            }
        });
    }

    openCreateModal() {
        this.showCreateModal = true;
    }

    closeCreateModal(created: boolean) {
        this.showCreateModal = false;
        if (created) {
            this.loadTickets(); // Refresh list
        }
    }

    // Same status pill as Descuentos: gold = waiting, orange = being worked on, green = done, gray = closed
    getStatusClass(status: string): string {
        switch (status) {
            case 'open': return 'bg-[#FBF0C9] text-[#9A6F0A] dark:bg-[#4A474D] dark:text-[#E8C97A]';
            case 'in_progress': return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400';
            case 'resolved': return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400';
            default: return 'bg-[#F5F0EC] text-[#46424A] dark:bg-white/5 dark:text-gray-400';
        }
    }

    getStatusDot(status: string): string {
        switch (status) {
            case 'open': return 'bg-[#C69214]';
            case 'in_progress': return 'bg-warning-500';
            case 'resolved': return 'bg-success-500';
            default: return 'bg-[#6B6560]';
        }
    }

    getTypeLabel(type: string): string {
        switch (type) {
            case 'bug': return 'Error';
            case 'feature_request': return 'Solicitud';
            default: return 'Otro';
        }
    }

    getStatusLabel(status: string): string {
        switch (status) {
            case 'open': return 'Abierto';
            case 'in_progress': return 'En Proceso';
            case 'resolved': return 'Resuelto';
            case 'closed': return 'Cerrado';
            default: return status;
        }
    }
}
