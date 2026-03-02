import {Component, EventEmitter, OnDestroy, OnInit, Output} from '@angular/core';
import {LoaderService} from "../../../../core/services/loader.service";
import {DomSanitizer} from "@angular/platform-browser";
import {DataService} from "../../../../core/services/claimDetails-Service";
import {PdfannotationService} from "../../../../core/services/pdfannotation.service";
import {ClaimDetailsService} from "../../../../core/services/claim-details.service";
import {FormControl, FormGroup, Validators} from "@angular/forms";
// import * as console from "console";
import {Subject, takeUntil, TimeoutError} from "rxjs";
import {RestAPIResponse} from "../../../../core/models/response/rest-api-response";
import {UpdateDecision} from "../../../../core/models/claim/updateDecision";
import {DECISION_LIST} from "../../../../core/constants/data_contants";
import {AlertService} from "../../../../core/services/alert.service";
import { APP_CONSTANT } from '../../../../core/constants/app-contants';

@Component({
    selector: 'app-change-decision',
    templateUrl: './change-decision.component.html',
    styleUrl: './change-decision.component.css'
})
export class ChangeDecisionComponent implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    claimDetailsList: any;
    changeDecisionPopUp = false;
    decisionList = DECISION_LIST;
    UpdateDecisionRequest: UpdateDecision = {} as UpdateDecision;
    isApprovedDecision = false;
    isQueryDecision = false;
    buttonVisible: boolean = true;
    @Output() refreshClaimDataEvent = new EventEmitter<string>();
    @Output() pushToMaxRequestEvent = new EventEmitter<boolean>();
    MAX_AMOUNT:number =APP_CONSTANT.MAX_AMOUNT;
    constructor(private loaderService: LoaderService, private alertService: AlertService, private dataService: DataService,
                private claimDetailService: ClaimDetailsService) {
    }

    changeDecisionForm: FormGroup = new FormGroup({
        decision: new FormControl('', [Validators.required]),
        decisionRemark: new FormControl('', [Validators.required]),
        amount: new FormControl(0, []),
        queryText: new FormControl('', []),
    });


    ngOnInit(): void {
        this.dataService.getClaimDetailsData().subscribe(data => {
            if (data) {
                this.claimDetailsList = data;
                this.buttonVisible = this.claimDetailsList.status === "ENHANCEMENT_IN_PROGRESS";
            }
        });

        this.changeDecisionForm.get('decision')?.valueChanges.subscribe((decision) => {
            this.onDecisionChange(decision);
        });

    }

    onDecisionChange(decision: string) {
        if (decision === 'Approve') {
            this.isApprovedDecision = true;
            this.isQueryDecision = false;
            this.changeDecisionForm.get('amount')?.setValidators([Validators.required]); // Make amount field required
        } else if (decision === 'Query') {
            this.isQueryDecision = true;
            this.isApprovedDecision = false;
            this.changeDecisionForm.get('queryText')?.setValidators([Validators.required]); // Remove validation if not "approved"
        } else {
            this.isApprovedDecision = false;
            this.isQueryDecision = false;
            this.changeDecisionForm.get('amount')?.clearValidators();
            this.changeDecisionForm.get('queryText')?.clearValidators(); // Remove validation if not "approved"
        }
        this.changeDecisionForm.get('amount')?.updateValueAndValidity(); // Re-validate the amount field
    }


    closeNewRowPopUp() {
        this.changeDecisionPopUp = false;
    }

    changeDecisionClick() {
        this.changeDecisionPopUp = true;
    }

    submitForm() {
        if (this.changeDecisionForm.invalid) {
            return;
        }
        this.UpdateDecisionRequest.claimNumber = this.claimDetailsList.intimationNumber;
        this.UpdateDecisionRequest.claimDataIdStr = this.claimDetailsList.id;
        this.UpdateDecisionRequest.status = this.changeDecisionForm.value.decision;
        this.UpdateDecisionRequest.remarks = this.changeDecisionForm.value.decisionRemark;
        this.UpdateDecisionRequest.amountApproved = this.changeDecisionForm.value.amount;
        this.UpdateDecisionRequest.queryText = this.changeDecisionForm.value.queryText;
        this.claimDetailService.changeDecision(this.UpdateDecisionRequest)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.closeNewRowPopUp();
                        this.alertService.success(response.data, this.alertService.options);
                        this.refreshClaimDataEvent.emit();
                        this.pushToMaxRequestEvent.emit(true);
                        // this.pushToma.emit(true);
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error) => {
                    if (error instanceof TimeoutError) {
                        this.alertService.error('Something is wrong. Please try again.', this.alertService.options);
                        this.closeNewRowPopUp();
                    } else {
                        this.alertService.error('Something is wrong. Please try again.', this.alertService.options);
                        this.closeNewRowPopUp();
                    }
                    this.loaderService.hide();
                },
                complete: () => this.changeDecisionForm.reset(),
            });

    }

    ngOnDestroy(): void {
    }

}
