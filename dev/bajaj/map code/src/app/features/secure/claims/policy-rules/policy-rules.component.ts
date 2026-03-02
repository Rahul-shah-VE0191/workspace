import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { APP_CONSTANT } from "../../../../core/constants/app-contants";
import { ClaimDetailsResponse } from "../../../../core/models/claimDetails/claimDetails-response";
import { BillTariffPmlAmountListResponse } from "../../../../core/models/claimDetails/billTariffPmlAmountList-response";
import { SharedService } from '../../../../core/services/shared.service';
import { AlertService } from "../../../../core/services/alert.service";
import { Subject, takeUntil } from "rxjs";
import { RestAPIResponse } from "../../../../core/models/response/rest-api-response";
import { ClaimDetailsService } from "../../../../core/services/claim-details.service";
import { LoaderService } from "../../../../core/services/loader.service";
import { ReAssignmentService } from '../../../../core/services/re-assignment/re-assignment.service';
import { PmlDiscountService } from '../../../../core/services/pml-discount/pml-discount.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ShareClaimdataService } from '../../../../core/services/claim/share-claimdata.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
    selector: 'app-policy-rules',
    templateUrl: './policy-rules.component.html',
    styleUrl: './policy-rules.component.css'
})
export class PolicyRulesComponent implements OnInit , OnChanges{
    @Input() claimData!: ClaimDetailsResponse ;
    copayForm!: FormGroup;
    totalRecords = 100;
    pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
    pageSize = 20;
    tablePagingShowHide = false;
    pmlTariffMergedData: BillTariffPmlAmountListResponse[] | undefined | any;
    roundAmount!: (value: number) => number;
    editRowIndex: number = -1;
    patientPayableDeduction: number = 0;
    hospitalPayableDeduction: number = 0;
    remarks: string = '';
    private ngUnsubscribe = new Subject<void>();
    @Output() refreshClaimDataEvent = new EventEmitter<string>();
    editRowPerIndex: number = -1;
    editLineRowPerIndex: number = -1;
    // Create an list of BillTariffPmlAmountListResponse
    billTariffPmlAmountList: BillTariffPmlAmountListResponse[] = [];
    APP_CONSTANT = APP_CONSTANT;
    isShowWarningText: boolean = false;
    @ViewChild('collapseBtn', { static: false }) collapseBtn!: ElementRef;
    constructor(public sharedService: SharedService, private alertService: AlertService,
        public shareClaimdataService: ShareClaimdataService,
        private claimDetailService: ClaimDetailsService,
        public authService: AuthService,
        private loaderService: LoaderService, private fb: FormBuilder,
        private reAssignmentService: ReAssignmentService,
        private pmlDiscountService: PmlDiscountService) {
        this.roundAmount = this.sharedService.roundAmount;
    }

    ngOnInit(): void {
        this.roundAmount = this.sharedService.roundAmount;
        if (this.claimData) {         
            this.pmlTariffMergedData = this.pmlDiscountService.applyDiscounts(this.claimData.tariffPmlDataMerged.billTariffPmlAmountList);
        }
        this.createCopyForm()
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['claimData']) {
            const prev = changes['claimData'].previousValue?.tariffPmlDataMerged?.billTariffPmlAmountList;
            const curr = changes['claimData'].currentValue?.tariffPmlDataMerged?.billTariffPmlAmountList;

            if (JSON.stringify(prev) !== JSON.stringify(curr)) {
                if (this.claimData) {
                    this.pmlTariffMergedData = this.pmlDiscountService.applyDiscounts(this.claimData.tariffPmlDataMerged.billTariffPmlAmountList);
                }
            }
        }
    }


    createCopyForm() {
        this.copayForm = this.fb.group({
            zonal_copay: [
                '',
                [Validators.max(100), Validators.pattern(/^\d*\.?\d*$/)]
            ],
            mandatory_copay: [
                '',
                [Validators.max(100), Validators.pattern(/^\d*\.?\d*$/)]
            ],
            proportionate_discount: [
                '',
                [  Validators.max(100), Validators.pattern(/^\d*\.?\d*$/)]
            ],
            voluntary_discount: [
                '',
                [Validators.max(100), Validators.pattern(/^\d*\.?\d*$/)]
            ],

        });

        this.copayForm.patchValue({
            zonal_copay: this.claimData?.tariffPmlDataMerged?.claimZonalCopay ?? 0,
            mandatory_copay: this.claimData?.tariffPmlDataMerged?.claimMandatoryCopay ?? 0,
            proportionate_discount: this.claimData?.pmlClaimResult?.claimPropotionateDiscount ?? '',
            voluntary_discount: this.claimData?.tariffPmlDataMerged?.claimVoluntaryCopay ?? 0,
        })

        this.copayForm.get('proportionate_discount')?.valueChanges.pipe(takeUntil(this.ngUnsubscribe)).subscribe((value:any) => {
          this.pmlTariffMergedData = this.pmlDiscountService.applyRoomProportionalDiscount(this.claimData.tariffPmlDataMerged.billTariffPmlAmountList, value);
        })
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


    reAssinment() {
        const lineData = { reAssignType: 'pml', lineItemData: this.claimData }
        this.reAssignmentService.openReassinment(lineData)

    }

    editCell(i: number) {
        this.editRowPerIndex = i;
    }

    editCelllineItem(i: number) {
        this.editLineRowPerIndex = i;
    }

    // blueValueChanges(masterCategoryData: any, $event: any, type: any, index: number) {
    //     if (type == 'roomProportionalDiscount') {
    //         masterCategoryData['insurer_roomProportionalDiscount'] = $event.target.value;
    //         masterCategoryData['insurer_roomProportionalDiscount_amountAfterDiscount'] = $event.target.value;
    //     }
    //     if (type == 'mouAmountApplied') {
    //         masterCategoryData['insurer_mouAmountApplied'] = $event.target.value;
    //         masterCategoryData['insurer_mouAmountApplied_amountAfterDiscount'] = $event.target.value;
    //     }
    //     if (type == 'copay') {
    //         masterCategoryData['insurer_copay'] = $event.target.value;
    //         masterCategoryData['insurer_copay_amountAfterDiscount'] = $event.target.value;
    //     }
    //     this.pmlTariffMergedData[index] = this.pmlDiscountService.updateInsuranceDiscounts(masterCategoryData);
    //     masterCategoryData['updated'] = true;
    //     masterCategoryData = this.pmlTariffMergedData[index];

    //     // We need to check if the masterCategoryData is already present in the list then replace it else add to the list.
    //     // Check if masterCategoryData already exists in the list

    //     const indexRow = this.billTariffPmlAmountList.findIndex(
    //         item => item.category_name === masterCategoryData.category_name);

    //     if (indexRow !== -1) {
    //         // Replace the existing item
    //         this.billTariffPmlAmountList[indexRow] = masterCategoryData;
    //     } else {
    //         // Add the new item
    //         this.billTariffPmlAmountList.push(masterCategoryData);
    //     }

    // }

    blockInvalidKey(event: KeyboardEvent, currentValue: number) {
        const key = event.key;
        // Allow control keys
        if (
            ['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete', 'Tab'].includes(key)
        ) {
            return;
        }
        // Only digits
        if (!/^\d$/.test(key)) {
            event.preventDefault();
            return;
        }
        // Predict next value
        const predicted = Number(String(currentValue ?? '') + key);
        if (predicted > 100) {
            event.preventDefault();
        }        
    }

    onRoomProportionalDiscountInputChange(subTableData: any) {
        this.isShowWarningText = true;
        }

    getvalue(e: any) {
        console.log(e);
    }

    get f(): any {
        return this.copayForm.controls;
    }

    onSubmitMousDiscount() {
        // if (this.shareClaimdataService.isButtonDisabled()) {
        //     this.alertService.error('You have Not Authorized for Submit PML Discount', this.alertService.options);
        //     return;
        // }
        delete this.copayForm.value.proportionate_discount;
        const payloadObj: any = { ...this.copayForm.value, "intimation_number": this.claimData.intimationNumber };
        payloadObj['mou_discount'] = [];
        payloadObj['proportionate_deductions'] = [];
        this.pmlTariffMergedData?.forEach((item: any) => {
            if (item.mouAmountApplied) {
                payloadObj['mou_discount'].push({
                    category: item.category_name,
                    mou_discount: Number(item.mouAmountApplied)
                });
            }

            if (item?.billItemList) {
                item.billItemList.forEach((lineItem: any) => {
                    if (lineItem.roomProportionalDiscountApplied) {
                        payloadObj['proportionate_deductions'].push({
                            rowId: lineItem.row_id,
                            editedItemPd: Number(lineItem.roomProportionalDiscountApplied)
                        });
                    }
                });
            }

        });
        this.loaderService.show("Apply PML Discount...");
        this.claimDetailService.postPlmMousDiscount(payloadObj).subscribe({
            next: (response: RestAPIResponse<any>) => {
                if (response.success) {
                    this.alertService.error(response.message, this.alertService.options);
                    this.copayForm.reset();
                    this.loaderService.hide();
                    this.refreshClaimDataEvent.emit('');
                    this.pmlTariffMergedData = []
                    setTimeout(() => {                     
                     this.pmlTariffMergedData = this.pmlDiscountService.applyDiscounts(this.claimData.tariffPmlDataMerged.billTariffPmlAmountList);
                    }, 300);
                }
            }, error: (e) => {
                this.alertService.error(e, this.alertService.options);
                this.loaderService.hide();
            },
            complete: () => {
                this.loaderService.hide();
                this.isShowWarningText = false;
            }
        });
    }

}
