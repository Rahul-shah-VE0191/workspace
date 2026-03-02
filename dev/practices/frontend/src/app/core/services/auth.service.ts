import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../models/auth.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    private readonly TOKEN_KEY = 'access_token';
    private readonly REFRESH_TOKEN_KEY = 'refresh_token';
    private readonly USER_KEY = 'current_user';

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        // Load user from localStorage on init
        this.loadUserFromStorage();
    }

    private loadUserFromStorage(): void {
        const userJson = localStorage.getItem(this.USER_KEY);
        if (userJson) {
            try {
                const user = JSON.parse(userJson);
                this.currentUserSubject.next(user);
            } catch (e) {
                this.clearStorage();
            }
        }
    }

    login(credentials: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
            .pipe(
                tap(response => {
                    if (response.status === 'success') {
                        this.setSession(response.data);
                    }
                })
            );
    }

    register(userData: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, userData)
            .pipe(
                tap(response => {
                    if (response.status === 'success') {
                        this.setSession(response.data);
                    }
                })
            );
    }

    refreshToken(): Observable<any> {
        const refreshToken = this.getRefreshToken();
        return this.http.post<any>(`${environment.apiUrl}/auth/refresh`, { refreshToken })
            .pipe(
                tap(response => {
                    if (response.status === 'success') {
                        this.setTokens(response.data.accessToken, response.data.refreshToken);
                    }
                })
            );
    }

    logout(): void {
        const refreshToken = this.getRefreshToken();
        if (refreshToken) {
            this.http.post(`${environment.apiUrl}/auth/logout`, { refreshToken }).subscribe();
        }
        this.clearStorage();
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    private setSession(data: { user: User; accessToken: string; refreshToken: string }): void {
        localStorage.setItem(this.TOKEN_KEY, data.accessToken);
        localStorage.setItem(this.REFRESH_TOKEN_KEY, data.refreshToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify(data.user));
        this.currentUserSubject.next(data.user);
    }

    private setTokens(accessToken: string, refreshToken: string): void {
        localStorage.setItem(this.TOKEN_KEY, accessToken);
        localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
    }

    private clearStorage(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
    }

    getAccessToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    getRefreshToken(): string | null {
        return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }

    getCurrentUser(): User | null {
        return this.currentUserSubject.value;
    }

    isAuthenticated(): boolean {
        return !!this.getAccessToken();
    }

    hasRole(roles: string[]): boolean {
        const user = this.getCurrentUser();
        if (!user) return false;
        return roles.some(role => user.roles.includes(role));
    }

    hasPermission(permission: string): boolean {
        const user = this.getCurrentUser();
        if (!user) return false;
        return user.permissions.includes(permission);
    }
}
