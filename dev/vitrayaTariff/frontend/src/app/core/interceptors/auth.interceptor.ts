import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private router: Router) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    debugger
    // Get the auth token from localStorage
    const authToken = localStorage.getItem('auth_token');

    // Clone the request and add the authorization header if token exists
    let authReq = request;
    if (authToken && !request.url.includes('/auth/login') && !request.url.includes('/auth/register')) {
      authReq = request.clone({
        headers: request.headers.set('Authorization', `Bearer ${authToken}`)
      });
    }

    // Add common headers
    let headers = authReq.headers.set('Accept', 'application/json');

    // Only set Content-Type to application/json if there is a body and it's not a file upload (FormData)
    if (request.body && !(request.body instanceof FormData)) {
      headers = headers.set('Content-Type', 'application/json');
    }

    authReq = authReq.clone({ headers });

    return next.handle(authReq).pipe(
      tap((event: HttpEvent<any>) => {
        // Handle successful responses
        if (event instanceof HttpResponse) {
          // Check if response contains auth data
          if (event.body && this.isLoginResponse(event.body)) {
            console.log('Login response intercepted:', event.body);
            this.handleLoginResponse(event.body);
          }

          // Check if response contains token in headers
          const tokenHeader = event.headers.get('Authorization') || event.headers.get('x-auth-token');
          if (tokenHeader) {
            const token = tokenHeader.replace('Bearer ', '');
            localStorage.setItem('auth_token', token);
          }
        }
      }),
      catchError((error: HttpErrorResponse) => {
        // Handle authentication errors
        if (error.status === 401) {
          console.warn('Authentication error - redirecting to login');
          this.handleAuthError();
        }

        // Handle forbidden errors
        if (error.status === 403) {
          console.warn('Forbidden access');
        }

        // Handle server errors
        if (error.status >= 500) {
          console.error('Server error:', error.message);
        }

        return throwError(() => error);
      })
    );
  }

  /**
   * Check if response is a login response
   */
  private isLoginResponse(body: any): boolean {
    return body &&
      body.user &&
      typeof body.user === 'object' &&
      body.user._id &&
      body.user.email;
  }

  /**
   * Handle login response from interceptor
   */
  private handleLoginResponse(response: any): void {
    try {
      if (response.user) {
        // Store user data
        localStorage.setItem('user_data', JSON.stringify(response.user));
        localStorage.setItem('user_id', response.user._id);
        localStorage.setItem('user_role', response.user.role);
        localStorage.setItem('user_name', response.user.name);
        localStorage.setItem('user_email', response.user.email);

        // Store token if present
        if (response.token) {
          localStorage.setItem('auth_token', response.token);
        }

        console.log('User data stored in localStorage:', {
          id: response.user._id,
          name: response.user.name,
          email: response.user.email,
          role: response.user.role
        });
      }
    } catch (error) {
      console.error('Error handling login response in interceptor:', error);
    }
  }

  /**
   * Handle authentication errors
   */
  private handleAuthError(): void {
    // Clear stored auth data
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_email');

    // Redirect to login page
    this.router.navigate(['/auth/login'], {
      queryParams: { returnUrl: this.router.url }
    });
  }
}
