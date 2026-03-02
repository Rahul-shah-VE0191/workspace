import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private API = "http://localhost:3000/api/auth";

  constructor(private http: HttpClient , private router: Router) {}

  login(data: any) {
    return this.http.post(`${this.API}/login`, data).pipe(
      tap((res: any) => {
        localStorage.setItem("accessToken", res.accessToken);
        localStorage.setItem("refreshToken", res.refreshToken);
        localStorage.setItem("user", JSON.stringify(res.user));
      })
    );
  }

  signup(data: any) {
    return this.http.post(`${this.API}/signup`, data);
  }

  refreshToken() {
    return this.http.post(`${this.API}/refresh-token`, {
      refreshToken: localStorage.getItem("refreshToken")
    });
  }

  logout() {
    localStorage.clear();
  }

  isLoggedIn() {
    return !!localStorage.getItem("accessToken");
  }

  navigateToSignup() {
    this.router.navigate(['/signup']);
  }

  navigateToLogin() {
    this.router.navigate(['/login']);
  }

  navigateToCustomers() {
    this.router.navigate(['/customers']);
  }
}
