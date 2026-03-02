import {Component, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {Subject, takeUntil, timeout, TimeoutError} from "rxjs";
import {RestAPIResponse} from "../../../core/models/response/rest-api-response";
import {LoginResponse} from "../../../core/models/login/login-response";
import {UserService} from "../../../core/services/user.service";
import {AlertService} from "../../../core/services/alert.service";
import {ActivatedRoute, Router} from "@angular/router";
import {LoaderService} from "../../../core/services/loader.service";
import {APP_CONSTANT} from "../../../core/constants/app-contants";
import {APP_ROUTE_CONSTANT} from "../../../core/constants/app-route-constants";
import {AuthService} from "../../../core/services/auth.service";
import {environment} from "../../../../environments/environment";

declare const grecaptcha: any; // Declare global reCAPTCHA object

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    loginForm!: FormGroup;
    otpForm!: FormGroup;
    fieldTextType: boolean = false;
    submitted: boolean = false;
    captchaWidgetId: any; // Store widget ID for validation
    otpFlow = false;
    otpMessage = '';

    constructor(private formBuilder: FormBuilder, private userService: UserService, private alertService: AlertService,
                private router: Router, private loaderService: LoaderService, private activatedRoute: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.loginForm = this.formBuilder.group({
            username: new FormControl('', [Validators.required]),
            /*password: new FormControl('', [Validators.required, Validators.minLength(6)]),*/
            captchaToken: new FormControl('', [Validators.required]),
        });

        this.otpForm = this.formBuilder.group({
            otp: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(8)]],
            otpIdentifier: ['', Validators.required],
            username: ['', Validators.required],
        });

        // Assign the global callback function
        (window as any)['onRecaptchaLoadCallback'] = () => {
            this.renderCaptcha();
        };
    }

    ngAfterViewInit() {
        if (typeof grecaptcha !== 'undefined') {
            this.renderCaptcha();
        }
    }

    get form() {
        return this.loginForm.controls;
    }

    loginSubmit($event: any) {
        $event.preventDefault();
        this.submitted = true;
        if (this.loginForm.invalid) {
            return;
        }
        this.loaderService.show('Processing your login request, please hold on...');
        this.userService.login(this.loginForm.value)
            .pipe(timeout(35000), takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        if (response.data && response.data.otpFlow) {
                            this.otpFlow = response.data.otpFlow;
                            this.otpMessage = response.data.otpmessage;

                            this.otpForm.patchValue({
                                otpIdentifier: response.data.otpIdentifier,
                                username: this.loginForm.get('username')?.value
                            });
                        } else {
                            this.processLogin(response);
                        }
                    } else if (response.message && typeof response.message === 'object' && 'text' in response.message) {
                        this.alertService.error(response.message.text, this.alertService.options);
                    } else {
                        this.alertService.error(response.data.text, this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: (error) => {
                    if (error instanceof TimeoutError) {
                        this.alertService.error(error.message, this.alertService.options);
                    } else {
                        this.alertService.error(error, this.alertService.options);
                    }
                    this.loaderService.hide();
                },
                complete: () => {
                    this.loaderService.hide();
                    this.resetCaptcha();
                }
            });
    }

    OtpLogin(): void {
        if (this.otpForm.invalid) {
            this.alertService.error('Please enter the OTP received.');
            return;
        }
        this.userService.verifyOtp(this.otpForm)
            .pipe(timeout(35000), takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        if (response.data && response.data.otpFlow) {
                            this.otpFlow = response.data.otpFlow;
                            this.otpMessage = response.data.otpmessage;

                            this.otpForm.patchValue({
                                otpIdentifier: response.data.otpIdentifier,
                                username: this.loginForm.get('username')?.value
                            });
                        } else {
                            this.processLogin(response);
                        }
                    } else {
                        this.alertService.error(response.message.text);
                    }
                },
                error: (error) => {
                    if (error instanceof TimeoutError) {
                        this.alertService.error('Something is wrong. Please try again.', this.alertService.options);
                    } else {
                        this.alertService.error('Something is wrong. Please try again.', this.alertService.options);
                    }
                    this.loaderService.hide();
                },
                complete: () => {
                    this.loaderService.hide();
                }
            });
    }

    toggleFieldTextType() {
        this.fieldTextType = !this.fieldTextType;
    }

    ngOnDestroy(): void {
        this.ngUnsubscribe.next();
        this.ngUnsubscribe.complete();
    }

    // Force rendering the CAPTCHA explicitly
    renderCaptcha() {
        if (!this.captchaWidgetId) {
            this.captchaWidgetId = grecaptcha.render('recaptcha-container', {
                sitekey: environment.recaptcha.siteKey, // Replace with your valid Site Key
                callback: (response: string) => {
                    this.loginForm.patchValue({captchaToken: response});
                }
            });
        }
    }

    // Reset the CAPTCHA after failed login attempt
    resetCaptcha() {
        if (this.captchaWidgetId !== undefined) {
            grecaptcha.reset(this.captchaWidgetId);
        }
    }

    private processLogin(response: any) {
        const data = response.data as LoginResponse;
        this.userService.setLoginLocalStorageComponent(data);
        const returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'] || APP_ROUTE_CONSTANT.DEFAULT_ROUTE;
        this.router.navigate([returnUrl]);
        this.alertService.success(`User logged in successfully`, this.alertService.options);
        this.loaderService.hide();
    }
}
