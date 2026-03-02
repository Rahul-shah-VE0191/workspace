import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = `${environment.apiUrl}/admin/users`;

    constructor(private http: HttpClient) { }

    getUsers(params?: any): Observable<any> {
        return this.http.get(this.apiUrl, { params });
    }

    getUserById(id: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/${id}`);
    }

    createUser(userData: any): Observable<any> {
        return this.http.post(this.apiUrl, userData);
    }

    updateUser(id: string, userData: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, userData);
    }

    deleteUser(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }

    // Mock activity logs for now as backend might not have it fully ready
    getActivityLogs(userId?: string): Observable<any> {
        // In a real app, this would hit an endpoint
        return new Observable(observer => {
            observer.next({
                data: {
                    logs: [
                        { action: 'LOGIN', timestamp: new Date(), details: 'User logged in' },
                        { action: 'UPDATE_ORDER', timestamp: new Date(Date.now() - 3600000), details: 'Updated order #1234' },
                        { action: 'CREATE_MENU_ITEM', timestamp: new Date(Date.now() - 86400000), details: 'Created "Spicy Burger"' }
                    ]
                }
            });
            observer.complete();
        });
    }
}
