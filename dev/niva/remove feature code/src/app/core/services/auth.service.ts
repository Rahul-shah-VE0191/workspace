import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable, of, Subject, takeUntil, tap} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {Router} from "@angular/router";
import {environment} from "../../../environments/environment";
import {RestAPIResponse} from "../models/response/rest-api-response";
import {API_URL_CONSTANT} from "../constants/api-constants";
import {RestService} from "./rest.service";
import {APP_CONSTANT} from "../constants/app-contants";
import {catchError, map} from "rxjs/operators";
import {LoginResponse} from "../models/login/login-response";
import {UserService} from "./user.service";


@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private ngUnsubscribe = new Subject<void>();
    private isAuthenticated = new BehaviorSubject<boolean>(false);

    constructor(private http: HttpClient, private router: Router, private restService: RestService,
                private userService: UserService) {
    }

    login(credentials: { username: string; password: string }): Observable<RestAPIResponse<any>> {
        return this.http.post<RestAPIResponse<any>>(`${environment.apiUrl}/auth/login`, credentials).pipe(
            tap(response => {
                if (response.success) {
                    localStorage.setItem(APP_CONSTANT.USER_TOKEN_TEXT, response.data.token);
                    localStorage.setItem(APP_CONSTANT.REFRESH_TOKEN_TEXT, response.data.refreshToken);
                    this.isAuthenticated.next(true);
                    this.router.navigate(['/dashboard']);
                }
            })
        );
    }

    refreshToken(): Observable<string> {
        const refreshToken = localStorage.getItem(APP_CONSTANT.REFRESH_TOKEN_TEXT);

        if (!refreshToken) {
            // If no refresh token is available, return an error
            return of('').pipe(
                catchError(() => {
                    this.removeLocalStorageLogout();
                    this.router.navigate(['/login']);
                    return of('');
                })
            );
        }

        return this.restService.post(`${API_URL_CONSTANT.CHECK_USER_REFRESH_TOKEN_URL}`,
            {refreshToken}, true
        ).pipe(
            map(response => {
                response = response as RestAPIResponse<LoginResponse>;
                if (response.success) {
                    const data = response.data as LoginResponse;
                    this.userService.setLoginLocalStorageComponent(data);
                    return data.token;
                }
                throw new Error('Failed to refresh token');
            }),
            catchError(error => {
                // If refresh token is invalid or expired, logout the user
                this.removeLocalStorageLogout();
                this.router.navigate(['/login']);
                return of('');
            })
        );
    }

    logout(): void {
        this.restService.post(API_URL_CONSTANT.LOGOUT_URL, null, true)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.removeLocalStorageLogout();
                        this.isAuthenticated.next(false);
                        this.router.navigate(['/login']);
                    }
                },
                error: (error) => console.error('API Error:', error),
                complete: () => {
                }
            });
    }

    removeLocalStorageLogout() {
        localStorage.removeItem(APP_CONSTANT.USER_TOKEN_TEXT);
        localStorage.removeItem(APP_CONSTANT.REFRESH_TOKEN_TEXT);
        localStorage.removeItem('selectedColumns');
        localStorage.removeItem(APP_CONSTANT.USER_ROLE);
    }

    getToken(): string | null {
        return localStorage.getItem(APP_CONSTANT.USER_TOKEN_TEXT);
    }

    isLoggedIn(): boolean {
        return !!this.getToken();
    }

    authenticateIframeUser(encryptedData: any) {
        console.log('authenticate iframe user', encodeURIComponent(encryptedData));
        return this.restService.post(`/api/v1/auth/validate/insurer/token`,
            encodeURIComponent(encryptedData), false);
    }

    hasRole(allowedRoles: string[]): boolean {
        const current = this.getUserRole();

        if (!current) return false;

        // Admin always wins
        if (current === APP_CONSTANT.USER_ROLE_ADMIN) {
            return true
        }

        // Otherwise check the provided roles
        return allowedRoles.includes(current);
    }

    getUserRole(){
        return localStorage.getItem(APP_CONSTANT.USER_ROLE);
    }
}
