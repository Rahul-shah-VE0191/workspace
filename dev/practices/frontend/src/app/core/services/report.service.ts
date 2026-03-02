import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ReportData {
    period: string;
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    topItems: Array<{ name: string; count: number; revenue: number }>;
    salesByDay: Array<{ date: string; amount: number }>;
}

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private apiUrl = `${environment.apiUrl}/admin/reports`;

    constructor(private http: HttpClient) { }

    getDashboardStats(restaurantId?: string): Observable<any> {
        const params: any = restaurantId ? { restaurantId } : {};
        return this.http.get(`${this.apiUrl}/dashboard`, { params });
    }

    getSales(period: 'daily' | 'weekly' | 'monthly', restaurantId?: string): Observable<any> {
        const params: any = { period };
        if (restaurantId) params.restaurantId = restaurantId;
        return this.http.get(`${this.apiUrl}/sales`, { params });
    }

    getTopItems(restaurantId?: string): Observable<any> {
        const params: any = restaurantId ? { restaurantId } : {};
        return this.http.get(`${this.apiUrl}/top-items`, { params });
    }
}
