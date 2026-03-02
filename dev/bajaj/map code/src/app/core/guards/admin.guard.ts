import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {

  constructor(private router: Router ,private authService: AuthService) {}

  canActivate(): boolean {
    const isAdminLoggedIn = this.authService.getUserRole();

    if (isAdminLoggedIn == 'ADMIN') {
      return true; // allow route
    } else {
      // redirect to login
      this.authService.logout();
      this.router.navigate(['/login']);
      return false;
    }
  }
}