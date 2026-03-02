import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    constructor(private http: HttpClient) { }

    private getBaseUrl(restaurantId: string) {
        return `${environment.apiUrl}/admin/restaurants/${restaurantId}/orders`;
    }

    getOrders(restaurantId: string, params?: any): Observable<any> {
        return this.http.get(this.getBaseUrl(restaurantId), { params });
    }

    createOrder(restaurantId: string, orderData: any): Observable<any> {
        return this.http.post(this.getBaseUrl(restaurantId), orderData);
    }

    getOrderById(restaurantId: string, orderId: string): Observable<any> {
        return this.http.get(`${this.getBaseUrl(restaurantId)}/${orderId}`);
    }

    updateStatus(restaurantId: string, orderId: string, status: string): Observable<any> {
        return this.http.put(`${this.getBaseUrl(restaurantId)}/${orderId}/status`, { status });
    }

    assignDriver(restaurantId: string, orderId: string, driverId: string): Observable<any> {
        return this.http.post(`${this.getBaseUrl(restaurantId)}/${orderId}/assign-driver`, { driverId });
    }

    processRefund(restaurantId: string, orderId: string, amount: number, reason: string): Observable<any> {
        return this.http.post(`${this.getBaseUrl(restaurantId)}/${orderId}/refund`, { amount, reason });
    }
}
