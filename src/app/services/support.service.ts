import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    ApiResponse,
    CreateSupportTicketPayload,
    PlatformAccess,
    SupportInboxParams,
    SupportTicket,
    SupportTicketListData,
    SupportTicketStatus
} from '../shared/interfaces/support-ticket.interfaces';

@Injectable({
    providedIn: 'root'
})
export class SupportService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/support-tickets`;
    private roadmapUrl = `${environment.apiUrl}/roadmap`;
    private platformUrl = `${environment.apiUrl}/platform`;

    // Tickets

    /** Multipart: the fields plus up to 3 images (already compressed in the browser) as `images` */
    createTicket(data: CreateSupportTicketPayload, images: Blob[] = []): Observable<ApiResponse<SupportTicket>> {
        const form = new FormData();
        form.append('title', data.title);
        form.append('description', data.description);
        form.append('type', data.type);
        images.forEach((image, index) => form.append('images', image, `captura-${index + 1}.jpg`));
        return this.http.post<ApiResponse<SupportTicket>>(this.apiUrl, form);
    }

    getTickets(page: number = 1, limit: number = 10, status?: SupportTicketStatus): Observable<ApiResponse<SupportTicketListData>> {
        let params = new HttpParams()
            .set('page', page)
            .set('limit', limit);

        if (status) params = params.set('status', status);

        return this.http.get<ApiResponse<SupportTicketListData>>(this.apiUrl, { params });
    }

    getTicketById(id: string): Observable<ApiResponse<SupportTicket>> {
        return this.http.get<ApiResponse<SupportTicket>>(`${this.apiUrl}/${id}`);
    }

    // Support inbox (platform admins only; the back answers 403 to anyone else)

    getPlatformAccess(): Observable<ApiResponse<PlatformAccess>> {
        return this.http.get<ApiResponse<PlatformAccess>>(`${this.platformUrl}/me`);
    }

    getInboxTickets(filters: SupportInboxParams = {}): Observable<ApiResponse<SupportTicketListData>> {
        let params = new HttpParams();
        for (const [key, value] of Object.entries(filters)) {
            if (value !== undefined && value !== null && value !== '') params = params.set(key, String(value));
        }
        return this.http.get<ApiResponse<SupportTicketListData>>(`${this.platformUrl}/support-tickets`, { params });
    }

    updateTicketStatus(id: string, status: SupportTicketStatus): Observable<ApiResponse<SupportTicket>> {
        return this.http.patch<ApiResponse<SupportTicket>>(`${this.platformUrl}/support-tickets/${id}/status`, { status });
    }

    // Roadmap
    getRoadmapItems(): Observable<any> {
        return this.http.get(this.roadmapUrl);
    }

    createRoadmapItem(data: any): Observable<any> {
        return this.http.post(this.roadmapUrl, data);
    }
}
