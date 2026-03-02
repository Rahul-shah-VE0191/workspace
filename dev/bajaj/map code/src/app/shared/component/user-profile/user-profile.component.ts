import {Component, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {Subject, takeUntil} from "rxjs";
import {RestAPIResponse} from "../../../core/models/response/rest-api-response";
import {LoaderService} from "../../../core/services/loader.service";
import {SignupService} from "../../../core/services/signup.service";
import {AlertService} from "../../../core/services/alert.service";
import {ActivatedRoute, Router} from "@angular/router";
import {UserRegisterResponse} from "../../../core/models/signupform/user-register-response";
import {UserRegisterRequest} from "../../../core/models/signupform/user-register-request";
import {APP_CONSTANT} from "../../../core/constants/app-contants";

@Component({
    selector: 'app-user-profile',
    templateUrl: './user-profile.component.html',
    styleUrls: ['./user-profile.component.css'] // corrected from styleUrl to styleUrls
})
export class UserProfileComponent implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    SignUpUserInfoForm!: FormGroup;
    userResponse: UserRegisterResponse | undefined;
    submitted = false;
    passwordFieldTextType = false;
    confirmFieldTextType = false;
    emailId: string | undefined = undefined;

    constructor(public formBuilder: FormBuilder, private loaderService: LoaderService,private signupService: SignupService,
                private alertService: AlertService, private router: Router, private activatedRoute: ActivatedRoute,) {
    }

    ngOnInit(): void {
        this.SignUpUserInfoForm = this.formBuilder.group({
            userId: new FormControl('', [Validators.required]),
            password: new FormControl('', [
                Validators.required,
                Validators.minLength(6),
                Validators.maxLength(30)
            ]),
            confirmPassword: new FormControl('', [
                Validators.required,
                Validators.minLength(6),
                Validators.maxLength(30)
            ]),
        }, {
            validators: this.passwordMatchValidator
        });

        this.activatedRoute.queryParams.subscribe(params => {
            this.emailId = params['email'];
            if (this.emailId) {
                this.SignUpUserInfoForm.patchValue({
                    userId: this.emailId
                });
                this.SignUpUserInfoForm.controls['userId'].disable();
            }
        });
    }


    get f() {
        return this.SignUpUserInfoForm.controls;
    }

    UserInfoSubmit($event: any) {
        this.submitted = true;
        if (this.SignUpUserInfoForm.invalid) {
            return;
        }
        this.signUpNewUser();
    }

    signUpNewUser() {
        const formValues = this.SignUpUserInfoForm.value;
        const hospitalId = localStorage.getItem(APP_CONSTANT.HOSPITAL_ID_TEXT)!;
        console.log(hospitalId);
        const userRegisterRequest: UserRegisterRequest = {
            corporateId: hospitalId,
            password: formValues.password,
            userId: formValues.userId || this.emailId,
        };
        this.loaderService.show('Signing Up New User...');
        this.signupService.saveUserRegisterInfo(userRegisterRequest)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.userResponse = response.data as UserRegisterResponse;
                        localStorage.setItem(APP_CONSTANT.USER_TOKEN_TEXT, response.data.accessToken);
                        this.loaderService.hide();
                    } else {
                        this.alertService.error('Submission failed', this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: (error: any) => {
                }, complete: () => this.loaderService.hide()
            });
    }

    passwordMatchValidator(formGroup: FormGroup) {
        const password = formGroup.get('password');
        const confirmPassword = formGroup.get('confirmPassword');


        if (password && confirmPassword) {
            return password.value === confirmPassword.value ? null : {passwordNotMatch: true};
        }
        return null;
    }

    passwordTextType() {
        this.passwordFieldTextType = !this.passwordFieldTextType;
    }

    confirmPasswordTextType() {
        this.confirmFieldTextType = !this.confirmFieldTextType;
    }

    ngOnDestroy(): void {
        this.ngUnsubscribe.next();
        this.ngUnsubscribe.complete();
    }
}
