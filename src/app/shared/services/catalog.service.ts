import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../interfaces/product.interfaces';
import {
    Catalog,
    CatalogListData,
    CatalogListParams,
    CatalogPayload,
    SuggestedGroup
} from '../interfaces/catalog.interfaces';

@Injectable({
    providedIn: 'root'
})
export class CatalogService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/catalogs`;

    getCatalogs(params: CatalogListParams = {}): Observable<ApiResponse<CatalogListData>> {
        let httpParams = new HttpParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                httpParams = httpParams.set(key, String(value));
            }
        });
        return this.http.get<ApiResponse<CatalogListData>>(this.apiUrl, { params: httpParams });
    }

    /** El catálogo con cada renglón resuelto a hoy: disponibilidad, foto, precio y descuento */
    getCatalog(id: string): Observable<ApiResponse<{ catalog: Catalog }>> {
        return this.http.get<ApiResponse<{ catalog: Catalog }>>(`${this.apiUrl}/${id}`);
    }

    createCatalog(payload: CatalogPayload): Observable<ApiResponse<{ catalog: Catalog }>> {
        return this.http.post<ApiResponse<{ catalog: Catalog }>>(this.apiUrl, payload);
    }

    updateCatalog(id: string, payload: Partial<CatalogPayload>): Observable<ApiResponse<{ catalog: Catalog }>> {
        return this.http.put<ApiResponse<{ catalog: Catalog }>>(`${this.apiUrl}/${id}`, payload);
    }

    deleteCatalog(id: string): Observable<ApiResponse<{ id: string }>> {
        return this.http.delete<ApiResponse<{ id: string }>>(`${this.apiUrl}/${id}`);
    }

    /** Piezas con el mismo nombre y kilataje, para enseñarlas como un solo renglón */
    suggestGroups(productIds: string[]): Observable<ApiResponse<{ groups: SuggestedGroup[] }>> {
        return this.http.post<ApiResponse<{ groups: SuggestedGroup[] }>>(`${this.apiUrl}/suggest-groups`, { productIds });
    }
}
