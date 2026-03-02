import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Discount {
    _id: string;
    code: string;
    description: string;
    type: 'percentage' | 'fixed' | 'free_delivery' | 'bogo';
    value: number;
    active: boolean;
    usageCount: number;
    rules: {
        minOrderValue?: number;
        maxUses?: number;
        validFrom?: string;
        validUntil?: string;
    };
    restaurantIds?: string[];
}

@Injectable({
    providedIn: 'root'
})
export class DiscountService {
    private apiUrl = `${environment.apiUrl}/admin/discounts`;

    constructor(private http: HttpClient) { }

    getAll(restaurantId?: string): Observable<any> {
        const params: any = restaurantId ? { restaurantId } : {};
        return this.http.get(this.apiUrl, { params });
    }

    getById(id: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/${id}`);
    }

    create(data: Partial<Discount>): Observable<any> {
        return this.http.post(this.apiUrl, data);
    }

    update(id: string, data: Partial<Discount>): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, data);
    }

    delete(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }

    validate(code: string, cartValue: number, restaurantId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/validate`, { code, cartValue, restaurantId });
    }
}
