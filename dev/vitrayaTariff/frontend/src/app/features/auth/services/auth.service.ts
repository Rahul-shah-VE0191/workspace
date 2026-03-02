import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '@environments/environment';
import { LocalStorageService } from '../../../core/services/local-storage.service';


export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string | null;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
  __v?: number;
  id: string;
}

export interface LoginResponse {
  user: User;
  token?: string;
}

export interface AuthResponse {
  status: string;
  token: string;
  data: {
    user: User;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl || 'http://localhost:3000/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);

  public currentUser$ = this.currentUserSubject.asObservable();
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private localStorageService: LocalStorageService
  ) {
    // Check if user is already logged in on app start
    this.checkAuthStatus();
  }

  /**
   * Check authentication status from stored token
   */
  private checkAuthStatus(): void {
    debugger
    const token = this.localStorageService.getToken();
    const userData = this.localStorageService.getUserData();
    
    if (token && userData) {
      // Set user data from localStorage
      this.setCurrentUser(userData);
      this.isAuthenticatedSubject.next(true);
      
      // Optionally verify token with backend
      this.verifyToken().subscribe({
        next: (user) => {
          // Update user data if verification succeeds
          this.localStorageService.setUserData(user);
          this.setCurrentUser(user);
        },
        error: () => {
          // If verification fails, keep local data but don't clear it
          console.warn('Token verification failed, but keeping local auth state');
        }
      });
    } else {
      this.clearAuthData();
    }
  }

  /**
   * Login user
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          this.handleLoginSuccess(response);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Register new user
   */
  register(userData: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/register`, userData)
      .pipe(
        tap(response => {
          this.handleLoginSuccess(response);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Handle successful login response
   */
  private handleLoginSuccess(response: any): void {
    debugger
    // Store user data using localStorage service
    this.localStorageService.setUserData(response?.data.user);
    
    // Store token if provided
    if (response.token) {
      this.localStorageService.setToken(response.token);
    }
    
    // Update subjects
    this.setCurrentUser(response?.data?.user);
    this.isAuthenticatedSubject.next(true);
    
    console.log('Login successful:', response?.data.user);
  }

  /**
   * Store user data in localStorage
   */
  private storeUserData(user: User): void {
    debugger
    this.localStorageService.setUserData(user);
  }

  /**
   * Get stored user data
   */
  public getStoredUserData(): User | null {
    return this.localStorageService.getUserData();
  }

  /**
   * Logout user
   */
  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/logout`, {})
      .pipe(
        tap(() => {
          this.handleLogout();
        }),
        catchError(() => {
          // Even if logout request fails, clear local data
          this.handleLogout();
          return throwError(() => new Error('Logout failed'));
        })
      );
  }

  /**
   * Verify current token
   */
  private verifyToken(): Observable<User> {
    return this.http.get<{ data: { user: User } }>(`${this.apiUrl}/auth/me`)
      .pipe(
        map(response => response.data.user),
        catchError(this.handleError)
      );
  }

  /**
   * Handle successful authentication
   */
  private handleAuthSuccess(response: AuthResponse): void {
    this.storeToken(response.token);
    this.setCurrentUser(response.data.user);
    this.isAuthenticatedSubject.next(true);
  }

  /**
   * Handle logout
   */
 handleLogout(): void {
    this.clearAuthData();
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/auth/login']);
  }

  /**
   * Store authentication token
   */
  private storeToken(token: string): void {
    this.localStorageService.setToken(token);
  }

  /**
   * Get stored authentication token
   */
  private getStoredToken(): string | null {
    return this.localStorageService.getToken();
  }

  /**
   * Get token for HTTP requests
   */
  public getToken(): string | null {
    return this.localStorageService.getToken();
  }

  /**
   * Clear authentication data
   */
  private clearAuthData(): void {
    this.localStorageService.clearAuthData();
  }

  /**
   * Set current user
   */
  private setCurrentUser(user: User): void {
    debugger
    this.currentUserSubject.next(user);
    // Update localStorage with latest user data
    this.localStorageService.setUserData(user);
  }

  /**
   * Get current user value
   */
  public getCurrentUser(): User | null {
    return this.currentUserSubject.value || this.localStorageService.getUserData();
  }

  /**
   * Get user role
   */
  public getUserRole(): string | null {
    const user = this.getCurrentUser();
    return user ? user.role : this.localStorageService.getUserRole();
  }

  /**
   * Get user ID
   */
  public getUserId(): string | null {
    const user = this.getCurrentUser();
    return user ? user._id : this.localStorageService.getUserId();
  }

  /**
   * Check if user has specific role
   */
  public hasRole(role: string): boolean {
    return this.localStorageService.hasRole(role);
  }

  /**
   * Check if user is admin
   */
  public isAdmin(): boolean {
    return this.localStorageService.isAdmin();
  }

  /**
   * Check if user is authenticated
   */
  public isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  /**
   * Handle HTTP errors
   */
  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'An unexpected error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else if (error.status === 0) {
        errorMessage = 'Unable to connect to server';
      } else {
        errorMessage = `Server error: ${error.status}`;
      }
    }

    console.error('Auth Error:', error);
    return throwError(() => new Error(errorMessage));
  };

  /**
   * Forgot password
   */
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/forgot-password`, { email })
      .pipe(catchError(this.handleError));
  }

  /**
   * Reset password
   */
  resetPassword(token: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/reset-password/${token}`, { password })
      .pipe(catchError(this.handleError));
  }

  /**
   * Update user profile
   */
  updateProfile(userData: Partial<User>): Observable<User> {
    return this.http.patch<{ data: { user: User } }>(`${this.apiUrl}/auth/profile`, userData)
      .pipe(
        map(response => response.data.user),
        tap(user => this.setCurrentUser(user)),
        catchError(this.handleError)
      );
  }

  /**
   * Change password
   */
  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/change-password`, {
      currentPassword,
      newPassword
    }).pipe(catchError(this.handleError));
  }
}
