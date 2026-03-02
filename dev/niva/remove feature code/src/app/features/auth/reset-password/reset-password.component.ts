import {Component, OnDestroy, OnInit} from '@angular/core';
import {Location} from "@angular/common";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {AlertService} from "../../../core/services/alert.service";
import {UserService} from "../../../core/services/user.service";
import {ActivatedRoute, Router} from "@angular/router";
import {LoaderService} from "../../../core/services/loader.service";
import {Subject, takeUntil} from "rxjs";
import {RestAPIResponse} from "../../../core/models/response/rest-api-response";
import {ResetPasswordRequest} from "../../../core/models/login/reset-password-request";
import {APP_ROUTE_CONSTANT} from "../../../core/constants/app-route-constants";
import {TranslateService} from "@ngx-translate/core";

@Component({
    selector: 'app-reset-password',
    templateUrl: './reset-password.component.html',
    styleUrl: './reset-password.component.css'
})
export class ResetPasswordComponent implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    newPasswordBox = false;
    passwordFieldTextType: any;
    confirmFieldTextType: any;
    submitted = false;
    token: any;
    userListData: any[] = [];
    resetPasswordForm: any;

    constructor(private activatedRoute: ActivatedRoute, private location: Location,
                private formBuilder: FormBuilder, private alertService: AlertService,
                private userService: UserService, private router: Router, private loaderService: LoaderService,
                ) {
    }

    ngOnInit(): void {
        this.token = this.activatedRoute.snapshot.params['token'];
        this.getUsers(this.token);
        this.resetPasswordForm = this.formBuilder.group({
            userList: new FormControl('', [Validators.required]),
            password: new FormControl('', Validators.compose([Validators.required,
                Validators.minLength(6),
                Validators.maxLength(30)
            ])),
            confirmPassword: new FormControl('', Validators.compose([
                Validators.required,
                Validators.minLength(6),
                Validators.maxLength(30)
            ])),
            token: new FormControl('', [Validators.required])
        });
        this.resetPasswordForm.patchValue({
            token: this.token
        });
    }

    get f() {
        return this.resetPasswordForm.controls;
    }

    password(formGroup: FormGroup) {
        // @ts-ignore
        const {value: password} = formGroup.get('password');
        // @ts-ignore
        const {value: confirmPassword} = formGroup.get('confirmPassword');
        return password === confirmPassword ? null : {passwordNotMatch: true};
    }

    onTeamsSelected(value: string) {
        this.newPasswordBox = true;
    }

    passwordTextType() {
        this.passwordFieldTextType = !this.passwordFieldTextType;
    }

    confirmPasswordTextType() {
        this.confirmFieldTextType = !this.confirmFieldTextType;
    }

    getUsers(token: any) {
        this.loaderService.show('Processing your Forgot Password Request, please hold on...');
        this.userService.getUsersList(token)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.userListData = response.data;
                        this.loaderService.hide();
                    } else {
                        console.log('Error while fetching the user details.');
                        this.loaderService.hide();
                    }
                },
                error: (error) => console.error('API Error:', error),
                complete: () => this.loaderService.hide()
            });
    }

    resetPasswordSubmit() {
        const reSetPassword = this.resetPasswordForm.value;
        const reSetPasswordRequest: ResetPasswordRequest = {
            token: reSetPassword.token,
            userName: reSetPassword.userList,
            newPassword: reSetPassword.password,
        };
        this.loaderService.show('Resetting the password...');
        this.userService.reSetPassword(reSetPasswordRequest)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.submitted = true;
                        this.alertService.success("Password reset successfully", this.alertService.options);
                        const returnUrl = APP_ROUTE_CONSTANT.LOGIN_URL;
                        this.router.navigate([returnUrl]);
                        this.loaderService.hide();
                    } else {
                        this.loaderService.hide();
                        this.alertService.error("Error while resetting the password", this.alertService.options);
                    }
                },
                error: (error) => console.error('API Error:', error),
                complete: () => this.loaderService.hide()
            });
    }

    ngOnDestroy(): void {
    }

}
