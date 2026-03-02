import {Component, OnInit} from '@angular/core';
import {TranslateService} from "@ngx-translate/core";
import {Router} from "@angular/router";
import {Subject, takeUntil, timeout, TimeoutError} from "rxjs";
import {RestAPIResponse} from "../../core/models/response/rest-api-response";
import {LoginResponse} from "../../core/models/login/login-response";
import {APP_CONSTANT} from "../../core/constants/app-contants";
import {APP_ROUTE_CONSTANT} from "../../core/constants/app-route-constants";
import {UserService} from "../../core/services/user.service";
import {AuthService} from "../../core/services/auth.service";

@Component({
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrl: './auth.component.css'
})
export class AuthComponent implements OnInit {
    private ngUnsubscribe = new Subject<void>();

    constructor(private translate: TranslateService, private router: Router, private userService: UserService,
                private authService: AuthService) {
        this.translate.setDefaultLang('en');
    }

    ngOnInit(): void {
        this.checkLoginStatus();
    }

    // Now this is the component which we are going to use for all the authentication related stuff.
    // We have to check for the user login status and if user is logged in we need to redirect user to dashboard page.
    private checkLoginStatus() {
        if (this.authService.isLoggedIn()) {
            this.userService.checkLogin()
                .pipe(timeout(35000), takeUntil(this.ngUnsubscribe))
                .subscribe({
                    next: (response: RestAPIResponse<any>) => {
                        if (response.success) {
                            this.router.navigate([APP_ROUTE_CONSTANT.DEFAULT_ROUTE]).then(r => {
                                
                            });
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
        }
    }
}
