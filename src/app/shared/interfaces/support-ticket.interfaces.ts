export type SupportTicketType = 'bug' | 'feature_request' | 'other';

export type SupportTicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

/** Image in R2: the back stores it as JPEG, max 2000 px, without metadata */
export interface SupportTicketImage {
    key: string;
    url: string;
    width?: number;
    height?: number;
    size?: number;
}

export interface SupportTicket {
    _id: string;
    title: string;
    description: string;
    type: SupportTicketType;
    status: SupportTicketStatus;
    priority: 'low' | 'medium' | 'high' | 'critical';
    /** Populated by the list; null if the user no longer exists */
    user?: { _id: string; email?: string; profile?: { firstName?: string; lastName?: string } } | null;
    organization?: { _id: string; name?: string } | string;
    attachments: SupportTicketImage[];
    createdAt: string;
    updatedAt: string;
}

/** All the back accepts on create: status and priority never come from the client */
export interface CreateSupportTicketPayload {
    title: string;
    description: string;
    type: SupportTicketType;
}

export interface SupportTicketListData {
    tickets: SupportTicket[];
    totalPages: number;
    currentPage: number;
    totalTickets: number;
}

/** GET /platform/me: platform admins are PLATFORM_ADMIN_EMAILS in the back */
export interface PlatformAccess {
    isPlatformAdmin: boolean;
}

/** Filters of the support inbox (tickets of every organization) */
export interface SupportInboxParams {
    page?: number;
    limit?: number;
    status?: SupportTicketStatus;
    organization?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}
