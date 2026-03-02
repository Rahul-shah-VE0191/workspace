import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { interval, Subject, Subscription, takeUntil, TimeoutError } from "rxjs";
import { DataService } from "../../../../core/services/claimDetails-Service";
import { ClaimDetailsService } from "../../../../core/services/claim-details.service";
import { RestAPIResponse } from "../../../../core/models/response/rest-api-response";
import { ShareClaimdataService } from '../../../../core/services/claim/share-claimdata.service';
import { AuthService } from '../../../../core/services/auth.service';
import { APP_CONSTANT } from '../../../../core/constants/app-contants';
import { LoaderService } from '../../../../core/services/loader.service';
import { AlertService } from '../../../../core/services/alert.service';

@Component({
    selector: 'app-push-to-maximus',
    templateUrl: './push-to-maximus.component.html',
    styleUrl: './push-to-maximus.component.css'
})
export class PushToMaximusComponent implements OnInit, OnDestroy {
     @Output() refreshClaimDataEvent = new EventEmitter<string>();
    private ngUnsubscribe = new Subject<void>();
    APP_CONSTANT = APP_CONSTANT;
    claimData: any;
    buttonVisible: string = 'disabled';
    maximusPopUp = false;
    isButtonDisable :boolean= false;
    isClaimPushedToInsurer: boolean = true;
    retryPopUp = false;
    private countdownSubscription: Subscription | undefined;
    countdown: number = 0
    pushToMaximusresponse: any;
    constructor(private dataService: DataService,
        public authService: AuthService,
        private alertService: AlertService,
        private loaderService: LoaderService,
        public shareClaimdataService: ShareClaimdataService,
        private claimDetailsService: ClaimDetailsService) {
    }

    ngOnInit(): void {
        this.dataService.getClaimDetailsData().subscribe(data => {
            if (data) {
                this.claimData = data;
                // if (this.claimData?.status === "ENHANCEMENT_IN_PROGRESS"
                //     || this.claimData.pushedToInsurer) {
                //     this.isClaimPushedToInsurer = true;
                //     this.buttonVisible = 'disabled';
                // } else {
                //     this.buttonVisible = '';
                // }
                // console.log(data);
            }
        });
    }


    enablePushToMax(): void {
        this.isClaimPushedToInsurer = false;
        this.buttonVisible = '';
    }

    pushToMaximus($event: MouseEvent) {
         this.isButtonDisable = true;
        this.loaderService.show("Pushing to Maximus...");
        $event.preventDefault();
        this.maximusPopUp = true;
        this.claimDetailsService.pushToMaximus(this.claimData.id)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    this.pushToMaximusresponse = response;
                    if (response.success) {                       
                        this.buttonVisible = 'disabled';                      
                        this.maximusPopUp = false;                      
                        this.refreshClaimDataEvent.emit('');
                        this.isButtonDisable = false;
                    } else {
                        this.buttonVisible = '';
                        this.maximusPopUp = false;
                        this.showRetryPopup();
                    }
                      this.alertService.success(response.message, this.alertService.options);
                },
                error: (error) => {
                    this.alertService.error(error, this.alertService.options);
                    console.error('Error pushing to Maximus:', error);
                    this.maximusPopUp = false;
                    this.showRetryPopup();
                    this.loaderService.hide();
                },
                complete: () => {                   
                    this.loaderService.hide();
                }
            });
    }

    showRetryPopup(): void {
        this.retryPopUp = true;
        this.countdown = 45;
        this.countdownSubscription = interval(1000)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe(() => {
                this.countdown--;
                if (this.countdown < 0) {
                    this.closeRetryPopup();
                     this.isButtonDisable = false;
                }
            });
    }

    closeRetryPopup(): void {
        this.retryPopUp = false;
        if (this.countdownSubscription) {
            this.countdownSubscription.unsubscribe();
        }
        this.countdown = 0;
    }

    ngOnDestroy(): void {
    }

}
