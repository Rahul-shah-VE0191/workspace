import {Injectable} from '@angular/core';
import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from "@angular/common/http";
import {BehaviorSubject, catchError, Observable, throwError} from "rxjs";
import {filter, switchMap, take} from "rxjs/operators";
import {Router} from "@angular/router";
import {LoaderService} from "../services/loader.service";
import {API_URL_CONSTANT} from "../constants/api-constants";
import {AuthService} from "../services/auth.service";

@Injectable({
    providedIn: 'root'
})
export class ErrorInterceptor implements HttpInterceptor {
    private isRefreshing = false;
    private refreshTokenSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);

    constructor(private router: Router, private loaderService: LoaderService, private authService: AuthService) {
    }

    intercept(req: HttpRequest<any>, next: HttpHandler) {
        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                if (error.status === 401) {
                    // Check if the error is from the logout API
                    if (error.url?.includes(API_URL_CONSTANT.LOGOUT_URL)) {
                        // Just clear localStorage and redirect to login page
                        this.loaderService.hide();
                        this.authService.removeLocalStorageLogout();
                        this.router.navigate(['/login']);
                    } 
                    // Check if it's not from the refresh token endpoint
                    else if (!error.url?.includes(API_URL_CONSTANT.CHECK_USER_REFRESH_TOKEN_URL)) {
                        return this.handle401Error(req, next);
                    } else {
                        this.loaderService.hide();
                        this.authService.removeLocalStorageLogout();
                        this.router.navigate(['/login']);
                    }
                }
                return throwError(() => error);
            })
        );
    }

    private handle401Error(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        if (!this.isRefreshing) {
            this.isRefreshing = true;
            this.refreshTokenSubject.next(null);

            return this.authService.refreshToken().pipe(
                switchMap((newToken: string) => {
                    this.isRefreshing = false;
                    this.refreshTokenSubject.next(newToken);
                    return next.handle(this.addTokenHeader(request, newToken));
                }),
                catchError(err => {
                    this.isRefreshing = false;
                    // Check if the error is from the logout API
                    if (err instanceof HttpErrorResponse && err.status === 401 && err.url?.includes(API_URL_CONSTANT.LOGOUT_URL)) {
                        // Just clear localStorage and redirect to login page
                        this.authService.removeLocalStorageLogout();
                        this.router.navigate(['/login']);
                    } else {
                        // For other errors, proceed with normal logout
                        this.authService.logout();
                    }
                    return throwError(() => err);
                })
            );
        } else {
            return this.refreshTokenSubject.pipe(
                filter(token => token !== null),
                take(1),
                switchMap(token => next.handle(this.addTokenHeader(request, token!)))
            );
        }
    }

    private addTokenHeader(req: HttpRequest<any>, token: string): HttpRequest<any> {
        return req.clone({
            headers: req.headers.set('Authorization', `Bearer ${token}`)
        });
    }
}
