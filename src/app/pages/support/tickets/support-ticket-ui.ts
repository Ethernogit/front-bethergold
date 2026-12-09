import { HttpErrorResponse } from '@angular/common/http';
import { SupportTicket, SupportTicketStatus, SupportTicketType } from '../../../shared/interfaces/support-ticket.interfaces';

/** Status pill, same as Descuentos: gold = waiting, orange = in progress, green = done, gray = closed */
export const TICKET_STATUS_UI: Record<SupportTicketStatus, { label: string; pill: string; dot: string }> = {
    open: {
        label: 'Abierto',
        pill: 'bg-[#FBF0C9] text-[#9A6F0A] dark:bg-[#4A474D] dark:text-[#E8C97A]',
        dot: 'bg-[#C69214]'
    },
    in_progress: {
        label: 'En Proceso',
        pill: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
        dot: 'bg-warning-500'
    },
    resolved: {
        label: 'Resuelto',
        pill: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400',
        dot: 'bg-success-500'
    },
    closed: {
        label: 'Cerrado',
        pill: 'bg-[#F5F0EC] text-[#46424A] dark:bg-white/5 dark:text-gray-400',
        dot: 'bg-[#6B6560]'
    }
};

export const TICKET_TYPE_UI: Record<SupportTicketType, { label: string; dot: string }> = {
    bug: { label: 'Error', dot: 'bg-error-500' },
    feature_request: { label: 'Solicitud', dot: 'bg-success-500' },
    other: { label: 'Otro', dot: 'bg-[#6B6560]' }
};

/** "First Last" of the reporter, or null if the back did not send it */
export function ticketReporterName(ticket: SupportTicket): string | null {
    const profile = ticket.user?.profile;
    const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ');
    return name || null;
}

/** Order of the states in the support inbox (filter and selector) */
export const TICKET_STATUSES = Object.keys(TICKET_STATUS_UI) as SupportTicketStatus[];

/** Name of the jewelry store of the ticket, when the back populated it */
export function ticketOrganizationName(ticket: SupportTicket): string | null {
    const organization = ticket.organization;
    return typeof organization === 'object' && organization?.name ? organization.name : null;
}

/** Message for the user from a failed request to the support API */
export function supportErrorMessage(err: HttpErrorResponse, fallback: string): string {
    if (err.status === 0) {
        return 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.';
    }
    const body = err.error as { error?: { message?: string; details?: { msg?: string }[] }; message?: string } | null;
    return body?.error?.details?.[0]?.msg
        || body?.error?.message
        || body?.message
        || fallback;
}
