import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Staff {
    _id: string;
    name: string;
    email: string;
    phone: string;
    roles: string[];
    restaurantIds: string[];
    isActive: boolean;
    createdAt: string;
}

@Injectable({
    providedIn: 'root'
})
export class StaffService {
    private apiUrl = `${environment.apiUrl}/admin/staff`;

    constructor(private http: HttpClient) { }

    getAll(restaurantId?: string): Observable<any> {
        const params = restaurantId ? { restaurantId } : {};
        return this.http.get(this.apiUrl, { params });
    }

    getById(id: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/${id}`);
    }

    create(data: Partial<Staff>): Observable<any> {
        return this.http.post(this.apiUrl, data);
    }

    update(id: string, data: Partial<Staff>): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, data);
    }

    delete(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
