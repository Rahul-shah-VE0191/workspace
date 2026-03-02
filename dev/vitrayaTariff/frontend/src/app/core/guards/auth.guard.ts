import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { AuthService } from '../../features/auth/services/auth.service';
import { LocalStorageService } from '../services/local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private localStorageService: LocalStorageService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    
    // Check if user is authenticated using localStorage
    const isAuthenticated = this.localStorageService.isAuthenticated();
    
    if (isAuthenticated) {
      // Check role-based access if required
      const requiredRole = route.data?.['role'];
      if (requiredRole) {
        const hasRequiredRole = this.localStorageService.hasRole(requiredRole);
        if (!hasRequiredRole) {
          console.warn(`Access denied. Required role: ${requiredRole}`);
          this.router.navigate(['/unauthorized']);
          return false;
        }
      }
      
      return true;
    }

    // Not authenticated, redirect to login
    console.log('User not authenticated, redirecting to login');
    this.router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
    return false;
  }
}

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {

  constructor(
    private localStorageService: LocalStorageService,
    private router: Router
  ) {}

  canActivate(): boolean {
    if (this.localStorageService.isAuthenticated() && this.localStorageService.isAdmin()) {
      return true;
    }

    console.warn('Admin access required');
    this.router.navigate(['/unauthorized']);
    return false;
  }
}

@Injectable({
  providedIn: 'root'
})
export class GuestGuard implements CanActivate {

  constructor(
    private localStorageService: LocalStorageService,
    private router: Router
  ) {}

  canActivate(): boolean {
    if (!this.localStorageService.isAuthenticated()) {
      return true;
    }

    // Already authenticated, redirect to dashboard
    this.router.navigate(['/dashboard']);
    return false;
  }
}
