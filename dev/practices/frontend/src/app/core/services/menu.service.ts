import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class MenuService {
    constructor(private http: HttpClient) { }

    private getBaseUrl(restaurantId: string) {
        return `${environment.apiUrl}/admin/restaurants/${restaurantId}`;
    }

    // Categories
    getCategories(restaurantId: string): Observable<any> {
        return this.http.get(`${this.getBaseUrl(restaurantId)}/categories`);
    }

    createCategory(restaurantId: string, data: any): Observable<any> {
        return this.http.post(`${this.getBaseUrl(restaurantId)}/categories`, data);
    }

    updateCategory(restaurantId: string, id: string, data: any): Observable<any> {
        return this.http.put(`${this.getBaseUrl(restaurantId)}/categories/${id}`, data);
    }

    deleteCategory(restaurantId: string, id: string): Observable<any> {
        return this.http.delete(`${this.getBaseUrl(restaurantId)}/categories/${id}`);
    }

    // Items
    getItems(restaurantId: string, params?: any): Observable<any> {
        return this.http.get(`${this.getBaseUrl(restaurantId)}/items`, { params });
    }

    createItem(restaurantId: string, data: any): Observable<any> {
        return this.http.post(`${this.getBaseUrl(restaurantId)}/items`, data);
    }

    updateItem(restaurantId: string, id: string, data: any): Observable<any> {
        return this.http.put(`${this.getBaseUrl(restaurantId)}/items/${id}`, data);
    }

    deleteItem(restaurantId: string, id: string): Observable<any> {
        return this.http.delete(`${this.getBaseUrl(restaurantId)}/items/${id}`);
    }

    // Modifiers
    getModifiers(restaurantId: string): Observable<any> {
        return this.http.get(`${this.getBaseUrl(restaurantId)}/modifiers`);
    }

    createModifier(restaurantId: string, data: any): Observable<any> {
        return this.http.post(`${this.getBaseUrl(restaurantId)}/modifiers`, data);
    }

    updateModifier(restaurantId: string, id: string, data: any): Observable<any> {
        return this.http.put(`${this.getBaseUrl(restaurantId)}/modifiers/${id}`, data);
    }

    deleteModifier(restaurantId: string, id: string): Observable<any> {
        return this.http.delete(`${this.getBaseUrl(restaurantId)}/modifiers/${id}`);
    }
}
