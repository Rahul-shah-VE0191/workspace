import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LocalStorageService } from '../services/local-storage.service';
import { environment } from '@environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl || 'http://localhost:3000/api';

  constructor(
    private http: HttpClient,
    private localStorageService: LocalStorageService
  ) {}

  /**
   * Get HTTP headers with authorization token
   */
  private getAuthHeaders(): HttpHeaders {
    const token = this.localStorageService.getToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    if (token) {
      return headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  /**
   * GET request with authentication
   */
  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}${endpoint}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * POST request with authentication
   */
  post<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}${endpoint}`, data, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * PUT request with authentication
   */
  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}${endpoint}`, data, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * DELETE request with authentication
   */
  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}${endpoint}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Example: Get user profile
   */
  getUserProfile(): Observable<any> {
    return this.get('/auth/profile');
  }

  /**
   * Example: Get tariffs (protected route)
   */
  getTariffs(): Observable<any> {
    return this.get('/tariffs');
  }

  /**
   * Example: Create new tariff (admin only)
   */
  createTariff(tariffData: any): Observable<any> {
    return this.post('/tariffs', tariffData);
  }

  /**
   * Log current user info for debugging
   */
  logCurrentUserInfo(): void {
    const userData = this.localStorageService.getUserData();
    const token = this.localStorageService.getToken();
    
    console.log('=== Current User Info ===');
    console.log('User Data:', userData);
    console.log('Token:', token ? 'Present' : 'Not found');
    console.log('User ID:', this.localStorageService.getUserId());
    console.log('User Role:', this.localStorageService.getUserRole());
    console.log('Is Admin:', this.localStorageService.isAdmin());
    console.log('Is Authenticated:', this.localStorageService.isAuthenticated());
    console.log('========================');
  }
}
