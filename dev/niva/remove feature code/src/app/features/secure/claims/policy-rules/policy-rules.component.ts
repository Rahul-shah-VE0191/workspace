import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {APP_CONSTANT} from "../../../../core/constants/app-contants";
import {ClaimDetailsResponse} from "../../../../core/models/claimDetails/claimDetails-response";
import {BillTariffPmlAmountListResponse} from "../../../../core/models/claimDetails/billTariffPmlAmountList-response";
import {SharedService} from '../../../../core/services/shared.service';
import {AlertService} from "../../../../core/services/alert.service";
import {Subject, takeUntil} from "rxjs";
import {RestAPIResponse} from "../../../../core/models/response/rest-api-response";
import {ClaimDetailsService} from "../../../../core/services/claim-details.service";
import {LoaderService} from "../../../../core/services/loader.service";

@Component({
    selector: 'app-policy-rules',
    templateUrl: './policy-rules.component.html',
    styleUrl: './policy-rules.component.css'
})
export class PolicyRulesComponent implements OnInit {
    @Input() claimData!: ClaimDetailsResponse;

    totalRecords = 100;
    pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
    pageSize = 20;
    tablePagingShowHide = false;
    pmlTariffMergedData: BillTariffPmlAmountListResponse[] | undefined;
    roundAmount!: (value: number) => number;
    editRowIndex: number = -1;
    patientPayableDeduction: number = 0;
    hospitalPayableDeduction: number = 0;
    remarks: string = '';
    private ngUnsubscribe = new Subject<void>();
    @Output() refreshClaimDataEvent = new EventEmitter<string>();

    // Create an list of BillTariffPmlAmountListResponse
    billTariffPmlAmountList: BillTariffPmlAmountListResponse[] = [];

    constructor(private sharedService: SharedService, private alertService: AlertService,
                private claimDetailService: ClaimDetailsService, private loaderService: LoaderService) {
        this.roundAmount = this.sharedService.roundAmount;
    }

    ngOnInit(): void {
        this.roundAmount = this.sharedService.roundAmount
        if (this.claimData) {
            this.pmlTariffMergedData = this.claimData.tariffPmlDataMerged.billTariffPmlAmountList;
        }
    }

    trackByCategoryName(index: number, item: any): string {
        return item.category_name;
    }

    editPolicyRules($event: any, masterCategoryData: BillTariffPmlAmountListResponse, i: number) {
        $event.stopPropagation();
        if (this.editRowIndex > -1) {
            this.alertService.error('Please save or cancel the current edit before editing another row.', this.alertService.options);
            return;
        }

        this.editRowIndex = i;
        this.hospitalPayableDeduction = masterCategoryData.hospitalPayableDeduction ? masterCategoryData.hospitalPayableDeduction : 0;
        this.patientPayableDeduction = masterCategoryData.patientPayableDeduction ? masterCategoryData.patientPayableDeduction : 0;
        this.remarks = masterCategoryData.remarks ? masterCategoryData.remarks : '';
    }

    stopPropagation($event: MouseEvent) {
        $event.stopPropagation();
    }

    cancelRowEdit($event: MouseEvent) {
        $event.preventDefault();
        this.stopPropagation($event);
        this.resetEditRow();
    }

    saveEditedLine($event: MouseEvent, masterCategoryData: BillTariffPmlAmountListResponse, i: number) {
        $event.preventDefault();
        this.stopPropagation($event);

        if (!this.remarks) {
            this.alertService.error('Please enter remarks', this.alertService.options);
            return;
        }

        masterCategoryData.finalAmount = masterCategoryData.finalAmount
            + (masterCategoryData.hospitalPayableDeduction > 0 ? masterCategoryData.hospitalPayableDeduction : 0)
            + (masterCategoryData.patientPayableDeduction > 0 ? masterCategoryData.patientPayableDeduction : 0);
        masterCategoryData.hospitalPayableDeduction = this.hospitalPayableDeduction >= 0 ? this.hospitalPayableDeduction : 0;
        masterCategoryData.patientPayableDeduction = this.patientPayableDeduction >= 0 ? this.patientPayableDeduction : 0;
        masterCategoryData.finalAmount = this.roundAmount(masterCategoryData.finalAmount
            - masterCategoryData.hospitalPayableDeduction - masterCategoryData.patientPayableDeduction);
        masterCategoryData.remarks = this.remarks;
        masterCategoryData.updated = true;

        // We need to check if the masterCategoryData is already present in the list then replace it else add to the list.
        // Check if masterCategoryData already exists in the list
        const index = this.billTariffPmlAmountList.findIndex(
            item => item.category_name === masterCategoryData.category_name);

        if (index !== -1) {
            // Replace the existing item
            this.billTariffPmlAmountList[index] = masterCategoryData;
        } else {
            // Add the new item
            this.billTariffPmlAmountList.push(masterCategoryData);
        }

        // Data updated now reset the values.
        this.resetEditRow();
    }

    private resetEditRow() {
        this.editRowIndex = -1;
        this.hospitalPayableDeduction = 0;
        this.patientPayableDeduction = 0;
    }

    savePolicyRulesData($event: MouseEvent) {
        this.stopPropagation($event);
        if (this.billTariffPmlAmountList.length === 0) {
            this.alertService.error('Please update at least one policy rule before saving.', this.alertService.options);
            return;
        }

        this.loaderService.show("Submitting policy data...");
        this.claimDetailService.savePolicyRulesData(this.billTariffPmlAmountList, this.claimData.id)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.loaderService.hide();
                        this.alertService.success('Data saved successfully.', this.alertService.options);
                        this.refreshClaimDataEvent.emit('refresh');
                        this.resetEditRow();
                        this.billTariffPmlAmountList = []; // Clear the list after saving
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: () => {
                    this.loaderService.hide();
                    this.alertService.error("Oops! Something went wrong.", this.alertService.options);
                },
                complete: () => {
                    this.loaderService.hide();
                }
            });
    }

    getHospitalPayableAmount() {
        return this.roundAmount(this.claimData.tariffPmlDataMerged?.nmeTariffDeductionAmount + this.claimData.hospitalPayableDeductable);
    }

    getPatientPayableAmount() {
        return this.roundAmount(this.claimData.tariffPmlDataMerged?.irdaiNonPayableDeductionAmount + this.claimData.patientPayableDeductable);
    }
}
