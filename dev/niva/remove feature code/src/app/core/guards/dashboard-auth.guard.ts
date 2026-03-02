import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  GuardResult,
  MaybeAsync,
  Router,
  RouterStateSnapshot
} from '@angular/router';
import {APP_CONSTANT} from "../constants/app-contants";

@Injectable({
  providedIn: 'root'
})
export class DashboardAuthGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const role = localStorage.getItem(APP_CONSTANT.USER_ROLE);

    if (role === 'ADMIN') {
      return true;
    }

    this.router.navigate(['/login']);
    return false;
  }
}
