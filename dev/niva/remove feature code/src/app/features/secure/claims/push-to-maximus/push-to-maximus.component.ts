import {Component,  OnDestroy, OnInit, Output} from '@angular/core';
import {interval, Subject, Subscription, takeUntil, TimeoutError} from "rxjs";
import {DataService} from "../../../../core/services/claimDetails-Service";
import {ClaimDetailsService} from "../../../../core/services/claim-details.service";
import {RestAPIResponse} from "../../../../core/models/response/rest-api-response";

@Component({
    selector: 'app-push-to-maximus',
    templateUrl: './push-to-maximus.component.html',
    styleUrl: './push-to-maximus.component.css'
})
export class PushToMaximusComponent implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();

    claimData: any;
    buttonVisible: string = 'disabled';
    maximusPopUp = false;
    isButtonDisable = false;
    isClaimPushedToInsurer: boolean = true;
    retryPopUp = false;
    private countdownSubscription: Subscription | undefined;
    countdown: number = 0
    reviewModalVisible = false;
    reviewData: any[] = [];
    reviewTableColumns: string[] = [];
    reviewTableColumnLabels: { [key: string]: string } = {}; // Custom labels for columns
    loaderMessage: string = 'Sending claim to niva...';
    episodeDetailsColumnsConfig: string[] = ['serviceType', 'serviceTypeDescription', 'bedType', 'benType', 'benHead', 'qty', 'requestedAmt', 'approvedAmt', 'rejectQty', 'rejectAmt', 'rejectionReason'];
    episodeDetailsColumnLabels: { [key: string]: string } = {
        'serviceType':'ServiceType', 'serviceTypeDescription': 'ServiceTypeDescription', 'bedType': 'BedType', 'benType': 'BenType', 'benHead': 'BenHead', 'qty': 'Qty', 'requestedAmt': 'RequestedAmt (₹)', 'approvedAmt': 'ApprovedAmt (₹)', 'rejectQty': 'RejectQty', 'rejectAmt': 'RejectAmt (₹)', 'rejectionReason': 'RejectionReason'
    };

    constructor(private dataService: DataService, private claimDetailsService: ClaimDetailsService) {
    }

    ngOnInit(): void {
        this.dataService.getClaimDetailsData().subscribe(data => {
            if (data) {              
                this.claimData = data;
                if (this.claimData.status === "ENHANCEMENT_IN_PROGRESS"                   
                    || !this.claimData.pushedToInsurer) {
                    this.isClaimPushedToInsurer = false;
                    this.buttonVisible = 'disabled';
                } else {
                    this.buttonVisible = '';
                      this.isClaimPushedToInsurer = true;
                }
                // console.log(data);
            }
        });
    }


    enablePushToMax(): void {
        this.isClaimPushedToInsurer = false;
        this.buttonVisible = '';
    }

    pushToMaximus($event: MouseEvent) {
        if (this.isClaimPushedToInsurer) return;
        $event.preventDefault();
        this.loaderMessage = 'Waiting for details...';
        this.maximusPopUp = true;
        this.claimDetailsService.getReviewDetails(this.claimData.id)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    this.maximusPopUp = false;
                    if (response.success && response.data) {
                        let episodeDetails: any[] = [];
                        if (response.data.episodeDetails && Array.isArray(response.data.episodeDetails)) {
                            episodeDetails = response.data.episodeDetails;
                        }
                        if (episodeDetails.length > 0 && typeof episodeDetails[0] === 'object' && episodeDetails[0] !== null) {
                            const allColumns = Object.keys(episodeDetails[0]);
                            let selectedColumns: string[] = [];
                            if (this.episodeDetailsColumnsConfig.length > 0) {
                                selectedColumns = this.episodeDetailsColumnsConfig.filter(col => allColumns.includes(col));
                            } else {
                                selectedColumns = allColumns;
                            }
                            this.reviewTableColumns = selectedColumns;
                            this.reviewTableColumnLabels = {};
                            selectedColumns.forEach(col => {
                                this.reviewTableColumnLabels[col] = this.episodeDetailsColumnLabels[col] || col;
                            });
                            this.reviewData = episodeDetails;
                            this.reviewModalVisible = true;
                        } else {
                            this.showRetryPopup();
                        }
                    } else {
                        this.showRetryPopup();
                    }
                },
                error: (error) => {
                    console.error('Error fetching review details:', error);
                    this.maximusPopUp = false;
                    this.showRetryPopup();
                }
            });
    }

    executePushToMaximus() {
        this.reviewModalVisible = false;
        this.loaderMessage = 'Sending claim to niva...';
        this.maximusPopUp = true;
        this.claimDetailsService.pushToMaximus(this.claimData.id)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.buttonVisible = 'disabled';
                        this.isButtonDisable = true;
                        this.maximusPopUp = false;
                    } else {
                        this.buttonVisible = '';
                        this.maximusPopUp = false;
                        this.showRetryPopup();
                    }
                },
                error: (error) => {
                    console.error('Error pushing to Maximus:', error);
                    this.maximusPopUp = false;
                    this.isButtonDisable = true;
                    this.showRetryPopup();
                }
            });
    }

    closeReviewModal() {
        this.reviewModalVisible = false;
        this.reviewData = [];
        this.reviewTableColumns = [];
        this.reviewTableColumnLabels = {};
    }

    getColumnLabel(column: string): string {
        return this.reviewTableColumnLabels[column] || column;
    }

    getCellValue(row: any, column: string): string {
        const value = row[column];
        if (value === null || value === undefined) {
            return '-';
        }
        if (typeof value === 'object') {
            return JSON.stringify(value);
        }
        return String(value);
    }

    isObject(value: any): boolean {
        return typeof value === 'object' && value !== null && !Array.isArray(value);
    }

    showRetryPopup(): void {
        this.retryPopUp = true;
        this.countdown = 10;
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
