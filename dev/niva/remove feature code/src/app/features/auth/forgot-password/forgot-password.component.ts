import {Component, OnDestroy, OnInit} from '@angular/core';
import {Location} from "@angular/common";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {LoaderService} from "../../../core/services/loader.service";
import {Router} from "@angular/router";
import {UserService} from "../../../core/services/user.service";
import {Subject, takeUntil} from "rxjs";
import {RestAPIResponse} from "../../../core/models/response/rest-api-response";
import {AlertService} from "../../../core/services/alert.service";

@Component({
    selector: 'app-forgot-password',
    templateUrl: './forgot-password.component.html',
    styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    forgotPassword!: FormGroup;

    constructor(private location: Location, private formBuilder: FormBuilder, private alertService: AlertService,
                private userService: UserService, private router: Router, private loaderService: LoaderService) {

    }

    ngOnInit(): void {
        this.forgotPassword = this.formBuilder.group({
            emailId: new FormControl('', [Validators.required])
        });
    }

    goBack() {
        this.location.back();
    }

    forgotPasswordLink() {
        const forgotPassword = this.forgotPassword.value
        this.loaderService.show('Processing your Forgot Password Request, please hold on...');
        this.userService.forgotPassword(forgotPassword)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.alertService.success(response.message.text, this.alertService.options);
                        this.loaderService.hide();
                    } else {
                        this.loaderService.hide();
                        this.alertService.error(response.data.text, this.alertService.options);
                    }
                },
                error: (error) => console.error('API Error:', error),
                complete: () => this.loaderService.hide()
            });
    }

    ngOnDestroy(): void {
    }
}
