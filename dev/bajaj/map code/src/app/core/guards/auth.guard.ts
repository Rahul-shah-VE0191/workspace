import {CanActivate, CanActivateFn, Router} from '@angular/router';
import {AuthService} from "../services/auth.service";
import {Injectable} from "@angular/core";
import {Subject, takeUntil, timeout, TimeoutError} from "rxjs";
import {RestAPIResponse} from "../models/response/rest-api-response";
import {APP_ROUTE_CONSTANT} from "../constants/app-route-constants";
import {UserService} from "../services/user.service";

@Injectable({
    providedIn: 'root'
})
export class AuthGuard implements CanActivate {
    private ngUnsubscribe = new Subject<void>();

    constructor(private authService: AuthService, private router: Router, private userService: UserService) {
    }

    canActivate(): boolean {
        if (this.authService.isLoggedIn()) {
            this.userService.checkLogin()
                .pipe(timeout(35000), takeUntil(this.ngUnsubscribe))
                .subscribe({
                    next: (response: RestAPIResponse<any>) => {
                        if (response.success) {
                            return;
                        } else {
                            this.router.navigate(['/login']).then(r => {
                            });
                        }
                    },
                    error: (error) => {
                        if (error instanceof TimeoutError) {
                            this.router.navigate(['/']).then(r => {
                            });
                        }
                    }
                });
            return true;
        } else {
            this.router.navigate(['/login']);
            return false;
        }
    }
}
