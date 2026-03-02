import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Restaurant {
    _id: string;
    name: string;
    description?: string;
    address: {
        street: string;
        city: string;
        state: string;
        postcode: string;
        country: string;
        geo?: { lat: number; lng: number };
    };
    contactInfo: {
        phone: string;
        email: string;
    };
    logo?: string;
    banner?: string;
    isActive: boolean;
    settings: {
        taxRate: number;
        taxInclusive: boolean;
        deliveryFee: number;
        minOrderValue: number;
        deliveryRadius: number;
    };
}

@Injectable({
    providedIn: 'root'
})
export class RestaurantService {
    private apiUrl = `${environment.apiUrl}/admin/restaurants`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<any> {
        return this.http.get(this.apiUrl);
    }

    getById(id: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/${id}`);
    }

    create(data: Partial<Restaurant>): Observable<any> {
        return this.http.post(this.apiUrl, data);
    }

    update(id: string, data: Partial<Restaurant>): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, data);
    }

    delete(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
