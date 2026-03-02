import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { LoaderService } from "../../../../core/services/loader.service";
import { DataService } from "../../../../core/services/claimDetails-Service";
import { ClaimDetailsService } from "../../../../core/services/claim-details.service";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
// import * as console from "console";
import { distinctUntilChanged, Subject, take, takeUntil, TimeoutError } from "rxjs";
import { RestAPIResponse } from "../../../../core/models/response/rest-api-response";
import { UpdateDecision } from "../../../../core/models/claim/updateDecision";
import { DECISION_LIST } from "../../../../core/constants/data_contants";
import { AlertService } from "../../../../core/services/alert.service";
import { APP_CONSTANT } from '../../../../core/constants/app-contants';
import { ShareClaimdataService } from '../../../../core/services/claim/share-claimdata.service';
import { AuthService } from '../../../../core/services/auth.service';

interface DocumentRequest {
    text: string;       // The message/instruction
    value?: string;     // User can fill this
    toShowInput?: boolean; // Whether to show input field
}
@Component({
    selector: 'app-change-decision',
    templateUrl: './change-decision.component.html',
    styleUrl: './change-decision.component.css'
})
export class ChangeDecisionComponent implements OnInit, OnDestroy {
    showinglabelRemarks: any = {
        "Query": "Type Of Query",
        "Rejection": "IRDAI Categories",
        "Repudiation": "Denial Description"
    }
    showinglabelQuery: any = {
        "Query": "Query Remark",
        "Rejection": "Clause Description",
        "Repudiation": "Repudiation Remark"
    }

    documentRequests: DocumentRequest[] = [
        { text: "Kindly provide All document with correct patient name as", value: "", toShowInput: true },
        { text: "Kindly provide Age proof of the patient.", value: "" },
        { text: "Kindly provide Photo identity and address proof of the patient. (Pan Card and Aadhaar Card-Both are Mandatory).", value: "" },
        { text: "Kindly provide Room category availed by patient", value: "" },
        { text: "Kindly provide per day room rent charges of", value: "", toShowInput: true },
        { text: "Kindly provide per day breakup of Room & Nursing charges", value: "" },
        { text: "Kindly provide complete final bill with detail bill breakp", value: "" },
        { text: "Kindly provide day wise detail bill break of final bill for Room rent differential co-pay calculation", value: "" },
        { text: "Kindly provide Investigation report of", value: "", toShowInput: true },
        { text: "Details & break up of charges for", value: "", toShowInput: true },
        { text: "Detail break up of estimate amount.", value: "" },
        { text: "Guardian / parents photo ID card, incase there is no Photo ID of the Minor.", value: "" },
        { text: "Kindly send discharge summary & final bill  with detail breakup of medicines / consumables charges at the time of discharge for faster and smoother cashless settlement.", value: "" },
        { text: "Kindly confirm correct Date of Admission/Discharge of patient", value: "" }
    ];
    remarkOptions: any[] = [];
    changeDecisionOption: any;
    changeDecisionOptionQueryRemarks: any;
    changeDecisionOptionRepudiationRemarks: any;
    changeDecisionOptionDenialRemarks: any;
    isShowCloserInputs: boolean = false;
    selectedRepeatedDecision: any;
    isShowselectedRepeated: boolean = false;

    submitted: boolean = false;
    private ngUnsubscribe = new Subject<void>();
    claimDetailsList: any;
    changeDecisionPopUp = false;
    decisionList = DECISION_LIST;
    UpdateDecisionRequest: UpdateDecision = {} as UpdateDecision;
    isApprovedDecision = false;
    isQueryDecision = false;
    buttonVisible: boolean = true;
    APP_CONSTANT = APP_CONSTANT;
    @Output() refreshClaimDataEvent = new EventEmitter<string>();
    @Output() pushToMaxRequestEvent = new EventEmitter<boolean>();
    MAX_AMOUNT: number = APP_CONSTANT.MAX_AMOUNT;
    changeDecisionForm: FormGroup;
    isShowQueryRemark: boolean = false;
    filteredRemarkOptions: any[] = [];
    approvedOriginalData: any = [];       // your dataset
    approvedDropdownList: any = [];    // only remaining items for dropdown

    constructor(private loaderService: LoaderService,
        private alertService: AlertService,
        private dataService: DataService,
        private fb: FormBuilder,
        public authService: AuthService,
        private claimDetailService: ClaimDetailsService,
        public shareClaimdataService: ShareClaimdataService,) {
        this.changeDecisionForm = new FormGroup({
            decision: new FormControl('', [Validators.required]),
            decisionRemark: new FormControl('', [Validators.required]),
            amount: new FormControl(0, []),
            queryText: new FormControl(null, []),
            additionalRemark: new FormControl('', []),
            decisionRemarks: this.fb.array([]),
            approvedAutoRemarks: this.fb.array([]),
            selectedRemarks: this.fb.array([]),
            selectedCode: new FormControl(null, []),
        });

    }



    ngOnInit(): void {
        this.dataService.getClaimDetailsData().pipe(takeUntil(this.ngUnsubscribe)).subscribe(data => {
            if (data) {
                this.claimDetailsList = data;
                this.buttonVisible = this.claimDetailsList?.status === "ENHANCEMENT_IN_PROGRESS";
            }
        });

        this.changeDecisionForm.get('decision')?.valueChanges.subscribe((decision) => {
            this.onDecisionChanges();
        });
        // this.subscribeValueChanges()

    }

    getLabels(type: string) {
        const remarkLabel = this.showinglabelRemarks[type] || 'Remarks';
        const queryLabel = this.showinglabelQuery[type] || '';
        return {
            remarkLabel,
            queryLabel
        };
    }

    getAllProcedureRemarks() {
        this.dataService.getClaimDetailsData().pipe(takeUntil(this.ngUnsubscribe)).subscribe(data => {
            if (data) {
                this.claimDetailsList = data;
                this.buttonVisible = this.claimDetailsList?.status === "ENHANCEMENT_IN_PROGRESS";
            }
        });

        this.claimDetailService.getAllProcedureRemarks(this.claimDetailsList?.intimationNumber).pipe(takeUntil(this.ngUnsubscribe)).subscribe({
            next: (response: any) => {
                this.changeDecisionOption = response;
                this.changeDecisionOptionQueryRemarks = this.shareClaimdataService.getUniqueValues(this.changeDecisionOption.queryRemarks, 'masterQueryRemark')
                this.changeDecisionOptionDenialRemarks = this.shareClaimdataService.getUniqueValues(this.changeDecisionOption.denialRemarks, 'masterDenialRemark');

            },
            error: (error) => {
                this.alertService.error(error, this.alertService.options);
            },
            complete: () => {
            }
        });
    } 


    closeNewRowPopUp() {
        this.changeDecisionPopUp = false;
    }

    changeDecisionClick() {
        this.getAllProcedureRemarks();
        this.changeDecisionPopUp = true;
    }

    submitForm() {
        if (this.changeDecisionForm.invalid) {
            this.submitted = true;
            Object.keys(this.changeDecisionForm.controls).forEach(key => {
                this.changeDecisionForm.get(key)?.markAsTouched();
            });

            this.markFormGroupTouched(this.changeDecisionForm);
            return;
        }        
        this.UpdateDecisionRequest.claimNumber = this.claimDetailsList.intimationNumber;
        this.UpdateDecisionRequest.claimDataIdStr = this.claimDetailsList.id;
        this.UpdateDecisionRequest.status = this.changeDecisionForm.value.decision;
        this.UpdateDecisionRequest.remarks = this.changeDecisionForm.value.decisionRemark;
        this.UpdateDecisionRequest.amountApproved = this.changeDecisionForm.value.amount;
        this.UpdateDecisionRequest.queryText = this.changeDecisionForm.value.queryText;
        this.UpdateDecisionRequest.additionalRemark = this.changeDecisionForm.value.additionalRemark;
        this.UpdateDecisionRequest.remarkSet = this.changeDecisionForm.value.decisionRemarks;
        if (this.changeDecisionForm.value.decision == "Repudiation") {
            this.UpdateDecisionRequest.denialSet = this.UpdateDecisionRequest.remarkSet.map((item: any) => {
                return {
                    ...item,
                    clauseDescription: item?.additionalRemark,
                    additionalRemark: '',
                    decisionRemark: ''
                }
            })
            this.UpdateDecisionRequest.remarkSet = [];
            this.UpdateDecisionRequest.approvedSet = [];
        } else if (this.changeDecisionForm.value.decision == "Query") {
            this.UpdateDecisionRequest.remarkSet = this.UpdateDecisionRequest.remarkSet.map((item: any) => ({
                decisionRemark: item.decisionRemark,
                additionalRemark: item.additionalRemark
            }));
            this.UpdateDecisionRequest.denialSet = [];
            this.UpdateDecisionRequest.approvedSet = [];
        } else if (this.changeDecisionForm.value.decision == "Approve") {
            this.UpdateDecisionRequest.remarkSet = [];
            this.UpdateDecisionRequest.denialSet = [];
            this.UpdateDecisionRequest.approvedSet = [
                ...this.changeDecisionForm.value.approvedAutoRemarks,
                ...this.changeDecisionForm.value.selectedRemarks
            ];
        } else {
            this.UpdateDecisionRequest.remarkSet = [];
            this.UpdateDecisionRequest.denialSet = [];
               this.UpdateDecisionRequest.approvedSet = [];
        }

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

    subscribeValueChanges() {
        this.changeDecisionForm.get('decision')?.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.ngUnsubscribe)).subscribe((value: any) => {
            const arr = ['Query', 'Rejection', 'Repudiation',]
            if (!arr.includes(value)) {
                this.changeDecisionForm.patchValue({ additionalRemark: '', decisionRemark: '' });
                this.isShowQueryRemark = false;
            } else {
                this.changeDecisionForm.patchValue({ additionalRemark: '' });
                this.isShowQueryRemark = false;
            }
        })

        this.changeDecisionForm.get('decisionRemark')?.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.ngUnsubscribe)).subscribe((value: any) => {
            const arr = ['Query', 'Rejection', 'Repudiation',]
            if (arr.includes(this.changeDecisionForm.get('decision')?.value)) {
                let detailText = '';
                let clauseCode = '';
                let clauseRemarkText = '';
                let queryMatch;
                let rejectionMatch;
                const queryFilter = this.changeDecisionOption.queryRemarks?.filter(
                    (r: any) => r.masterQueryRemark === value
                );
                const rejectionFilter = this.changeDecisionOption.denialRemarks?.filter(
                    (r: any) => r.masterDenialRemark === value
                );
                if ((queryFilter || []).length > 1) {
                    this.isShowselectedRepeated = true;
                    this.selectedRepeatedDecision = queryFilter
                } else {
                    queryMatch = this.changeDecisionOption.queryRemarks.find(
                        (r: any) => r.masterQueryRemark === value
                    );
                }
                if ((rejectionFilter || []).length > 1) {
                    this.isShowselectedRepeated = true;
                    this.selectedRepeatedDecision = rejectionFilter
                } else {
                    rejectionMatch = this.changeDecisionOption.denialRemarks.find(
                        (r: any) => r.masterDenialRemark === value
                    );
                }
                const repudiationMatch = this.changeDecisionOption.denialRemarks.find(
                    (r: any) => r.masterRepudiationRemark === value
                );

                if (queryMatch) {
                    detailText = queryMatch.detailedQueryRemark;
                    clauseCode = '';
                    clauseRemarkText = '';
                } else if (repudiationMatch) {
                    detailText = repudiationMatch.detailedRepudiationRemark;
                    clauseCode = repudiationMatch.clauseCode;
                    clauseRemarkText = repudiationMatch.clauseRemarkText;
                } else if (rejectionMatch) {
                    detailText = rejectionMatch.detailedDenialRemark;
                    clauseCode = '';
                    clauseRemarkText = '';
                }
                this.changeDecisionForm.patchValue({ additionalRemark: detailText, clauseRemark: clauseRemarkText, clauseCode: clauseCode });
                this.isShowQueryRemark = true;

            } else {
                this.changeDecisionForm.patchValue({ additionalRemark: '' });
                this.isShowQueryRemark = false;
            }
        });

        this.changeDecisionForm.get('additionalRemark')?.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.ngUnsubscribe)).subscribe((value: any) => {
            const arr = ['Query', 'Rejection', 'Repudiation',]
            if (arr.includes(this.changeDecisionForm.get('decision')?.value)) {
                this.changeDecisionForm.patchValue({ additionalRemark: value });
                this.isShowQueryRemark = true;
                if (value == "") {
                    this.isShowselectedRepeated = true;
                } else {
                    this.isShowselectedRepeated = false;
                }
            }
        })

        this.changeDecisionForm.get('clauseRemark')?.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.ngUnsubscribe)).subscribe((value: any) => {
            const arr = ['Repudiation',]
            if (arr.includes(this.changeDecisionForm.get('decision')?.value)) {
                this.changeDecisionForm.patchValue({ clauseRemark: value });
                this.isShowQueryRemark = true;
                if (value == "") {
                    this.isShowselectedRepeated = true;
                } else {
                    this.isShowselectedRepeated = false;
                }
            }
        })
    }

    ngOnDestroy(): void {
        this.ngUnsubscribe.next();
        this.ngUnsubscribe.complete();
    }

    get decisionRemarks(): FormArray {
        return this.changeDecisionForm.get('decisionRemarks') as FormArray;
    }

    get showFormArray(): boolean {
        const decision = this.changeDecisionForm.get('decision')?.value;
        return ['Query', 'Rejection', 'Repudiation'].includes(decision);
    }

    onDecisionChanges() {
        const decision = this.changeDecisionForm.get('decision')?.value;
        const decisionRemarkCtrl = this.changeDecisionForm.get('decisionRemark');
        this.decisionRemarks.clear();
        if (decision === 'Query') {
            this.remarkOptions = this.changeDecisionOption.queryRemarks;
            this.isShowCloserInputs = false;
            this.markAsUntouched()
        } else if (decision === 'Rejection') {
            this.remarkOptions = this.changeDecisionOption.denialRemarks;
            this.isShowCloserInputs = true;
            this.markAsUntouched()
        } else if (decision === 'Repudiation') {
            this.remarkOptions = this.changeDecisionOption.clauseRemarks;
            this.isShowCloserInputs = true;
            this.markAsUntouched()
        } else if (decision === 'Approve') {

            this.approvedOriginalData = this.changeDecisionOption?.approvedRemarks;

            const autoItems = this.approvedOriginalData.filter((x: any) => x.authorizationType === 'AUTO');
            const manualItems = this.approvedOriginalData.filter((x: any) => x.authorizationType === 'MANUAL');

            // Add AUTO items to form (prefilled)
            autoItems.forEach((item: any) => {
                this.approvedAutoRemarks.push(this.createItem(item, false)); // disabled
            });

            // Dropdown initially contains all MANUAL items
            this.approvedDropdownList = [...manualItems];
            this.isShowCloserInputs = false;

        }

        else {
            this.remarkOptions = [];
            this.isShowCloserInputs = false;

        }

        // For Approve — single dropdown instead of array
        if (decision === 'Approve') {
            this.changeDecisionForm.addControl('decisionRemark', this.fb.control(''));
        } else {
            this.resetAll()
        }

        decisionRemarkCtrl?.clearValidators();
        decisionRemarkCtrl?.setValue('');

        if (decision === 'Approve') {
            // Single dropdown required
            // decisionRemarkCtrl?.setValidators([Validators.required]);
            // decisionRemarkCtrl?.updateValueAndValidity();
        } else {
            // Add one remark row by default
            this.addRemark(true);
        }
    }

    resetAll() {
        this.approvedAutoRemarks.clear();
        this.selectedRemarks.clear();
        this.changeDecisionForm.get('selectedCode')?.reset();
    }


    markAsUntouched() {
        this.markFormGroupTouched(this.changeDecisionForm);
        this.submitted = false
    }

    addRemark(initial = false) {
        const fa = this.decisionRemarks; // FormArray reference

        if (!initial && fa.length > 0) {
            const lastGroup = fa.at(fa.length - 1) as FormGroup;
            const lastRemarkCtrl = lastGroup.get('decisionRemark');

            // Mark as touched for validation UI
            lastRemarkCtrl?.markAsTouched();

            // Stop if the last remark is empty
            if (!lastRemarkCtrl?.value) return;
        }

        fa.push(this.createRemarkGroup());
    }

    createRemarkGroup(): FormGroup {
        return this.fb.group({
            decisionRemark: ['', Validators.required],
            additionalRemark: [''],
            clauseCode: [''],
            clauseDescription: [''],
            detailedRemarkSelection: [''],
            denialCode: [''],
            denialDescription: [''],
            denialRemarks: [''],
        });
    }


    removeRemark(index: number) {
        if (this.decisionRemarks.length > 1) {
            this.decisionRemarks.removeAt(index);
        }
    }


    submitFormFromCloser(event: any) {
        this.submitForm();
    }

    markFormGroupTouched(formGroup: FormGroup | FormArray) {
        Object.values(formGroup.controls).forEach(control => {
            if (control instanceof FormGroup || control instanceof FormArray) {
                this.markFormGroupTouched(control);
            } else {
                control.markAsTouched();
            }
        });
    }

    markFormGroupUntouched(formGroup: FormGroup | FormArray) {
        Object.values(formGroup.controls).forEach(control => {
            if (control instanceof FormGroup || control instanceof FormArray) {
                this.markFormGroupUntouched(control);
            } else {
                control.markAsUntouched();
            }
        });
    }


    // Add this property to your component
    private usedRemarkIndexes = new Set<number>();

    // Get unique master remarks (no duplicates in dropdown)
    getFilteredMasterRemarks(currentIndex: number): string[] {
        const decision = this.changeDecisionForm.value.decision;
        this.updateUsedRemarkIndexes(currentIndex, decision);

        const masterRemarks = new Set<string>();

        this.remarkOptions?.forEach((item, index) => {
            if (this.usedRemarkIndexes.has(index)) {
                return;
            }

            let masterRemark = '';
            if (decision === 'Query') {
                masterRemark = item.masterQueryRemark;
            } else if (decision === 'Rejection') {
                masterRemark = item.masterDenialRemark;
            } else if (decision === 'Repudiation') {
                masterRemark = item.clauseDescription;
            }
            else if (decision === 'Repudiation') {
                masterRemark = item.clauseDescription;
            }
            if (masterRemark) {
                masterRemarks.add(masterRemark);
            }
        });
        return Array.from(masterRemarks);
    }

    // Check if detailed dropdown should be shown
    showDetailedRemarkDropdown(index: number): boolean {
        const control = this.decisionRemarks.at(index) as FormGroup;
        const selectedMasterRemark = control.get('decisionRemark')?.value;
        if (!selectedMasterRemark) {
            return false;
        }
        const detailedOptions = this.getDetailedRemarkOptions(index);
        return detailedOptions.length > 1;
    }

    // Get detailed remark options for selected master remark
    getDetailedRemarkOptions(index: number): string[] {
        const control = this.decisionRemarks.at(index) as FormGroup;
        const selectedMasterRemark = control.get('decisionRemark')?.value;
        const decision = this.changeDecisionForm.value.decision;

        if (!selectedMasterRemark) {
            return [];
        }
        const detailedRemarks: string[] = [];

        this.remarkOptions?.forEach((item, idx) => {
            if (this.usedRemarkIndexes.has(idx)) {
                return;
            }
            let masterRemark = '';
            let detailedRemark = '';

            if (decision === 'Query') {
                masterRemark = item.masterQueryRemark;
                detailedRemark = item.detailedQueryRemark;
            } else if (decision === 'Rejection') {
                masterRemark = item.masterDenialRemark;
                detailedRemark = item.detailedDenialRemark;
            } else if (decision === 'Repudiation') {
                masterRemark = item.clauseCode;
                detailedRemark = item.clauseDescription;
            }
            if (masterRemark === selectedMasterRemark && detailedRemark) {
                detailedRemarks.push(detailedRemark);
            }
        });
        return detailedRemarks;
    }

    getDetailedReputationOptions(index: number): any {
        const control = this.decisionRemarks.at(index) as FormGroup;
        const selectedMasterRemark = control.get('decisionRemark')?.value;
        const decision = this.changeDecisionForm.value.decision;
        if (decision === '"Query"') {
            return
        }
        if (!selectedMasterRemark) {
            return [];
        }
        const detailedRemarks: any = [];
        this.remarkOptions?.forEach((item, idx) => {
            if (this.usedRemarkIndexes.has(idx)) {
                return;
            }
            let masterRemark = '';
            let detailedRemark = null;

            if (decision === 'Repudiation') {
                masterRemark = item.clauseDescription;
                detailedRemark = {
                    clauseCode: item.clauseCode,
                    clauseDescription: item.clauseDescription
                };
            }

            if (masterRemark === selectedMasterRemark && detailedRemark) {
                detailedRemarks.push(detailedRemark);
            }
        });

        control.get('clauseCode')?.setValue(detailedRemarks[0]?.clauseCode);
        control.get('additionalRemark')?.setValue(detailedRemarks[0]?.clauseDescription);
    }


    getDenialDescriptionOptions(index: number): any {
        const control = this.decisionRemarks.at(index) as FormGroup;
        const selectedMasterRemark = control.get('denialDescription')?.value;
        const decision = this.changeDecisionForm.value.decision;

        if (!selectedMasterRemark) {
            return [];
        }
        const detailedRemarks: any = [];

        this.changeDecisionOption?.denialRemarks?.forEach((item: any, idx: any) => {
            if (this.usedRemarkIndexes.has(idx)) {
                return;
            }

            let masterRemark = '';
            let detailedRemark = null;

            if (decision === 'Repudiation') {
                masterRemark = item.denialDescription
                    ;
                detailedRemark = {
                    denialCode: item.denialCode,
                    denialDescription: item.denialDescription,
                    denialRemarks: item.denialRemarks
                };
            }

            if (masterRemark === selectedMasterRemark && detailedRemark) {
                detailedRemarks.push(detailedRemark);
            }
        });

        return detailedRemarks;
    }

    // Handle master remark selection
    onMasterRemarkSelect(index: number) {
        const control = this.decisionRemarks.at(index) as FormGroup;
        const selectedValue = control.get('decisionRemark')?.value;

        if (!selectedValue) {
            control.get('additionalRemark')?.setValue('');
            control.get('detailedRemarkSelection')?.setValue('');
            return;
        }

        const detailedOptions = this.getDetailedRemarkOptions(index);
        const RepudiationValue = this.getDetailedReputationOptions(index);

        // If only one detailed option, auto-select it
        if (detailedOptions.length === 1) {
            control.get('additionalRemark')?.setValue(detailedOptions[0]);
            // control.get('clauseCode')?.setValue(RepudiationValue[0]?.clauseCode);
            // control.get('clauseDescription')?.setValue(RepudiationValue[0]?.clauseDescription);
            this.markRemarkAsUsed(index, selectedValue, detailedOptions[0]);
        } else {
            if (this.changeDecisionForm.value.decision !== "Repudiation") {
                // Multiple options - wait for user to select from detailed dropdown
                control.get('additionalRemark')?.setValue('');
                control.get('detailedRemarkSelection')?.setValue('');
            }

        }
    }


    onDenialDescriptionSelect(index: number) {
        const control = this.decisionRemarks.at(index) as FormGroup;
        const selectedValue = control.get('denialDescription')?.value;

        if (!selectedValue) {
            control.get('denialCode')?.setValue('');
            control.get('denialRemarks')?.setValue('');
            control.get('denialDescription')?.setValue('');
            return;
        }
        const RepudiationValue = this.getDenialDescriptionOptions(index);
        // If only one detailed option, auto-select it
        if (RepudiationValue.length >= 1) {
            control.get('denialCode')?.setValue(RepudiationValue[0]?.denialCode);
            control.get('denialDescription')?.setValue(RepudiationValue[0]?.denialDescription);
            control.get('denialRemarks')?.setValue(RepudiationValue[0]?.denialRemarks);
            //this.markRemarkAsUsed(index, selectedValue, RepudiationValue[0]);
        } else {
            // Multiple options - wait for user to select from detailed dropdown
            control.get('denialCode')?.setValue('');
            control.get('denialDescription')?.setValue('');
            control.get('denialRemarks')?.setValue('');
        }
    }

    // Handle detailed remark selection
    onDetailedRemarkSelect(index: number) {     
        const control = this.decisionRemarks.at(index) as FormGroup;
        const selectedMasterRemark = control.get('decisionRemark')?.value;
        const detailedIndex = control.get('detailedRemarkSelection')?.value;

        if (detailedIndex === '' || detailedIndex === null) {
            control.get('additionalRemark')?.setValue('');
            return;
        }
        const detailedOptions = this.getDetailedRemarkOptions(index);
        const selectedDetailedRemark = detailedOptions[detailedIndex];

        control.get('additionalRemark')?.setValue(selectedDetailedRemark ??detailedIndex);
        this.markRemarkAsUsed(index, selectedMasterRemark, selectedDetailedRemark);
    }

    // Mark a specific remark as used
    private markRemarkAsUsed(index: number, masterRemark: string, detailedRemark: string) {
        const decision = this.changeDecisionForm.value.decision;
        const exactIndex = this.remarkOptions.findIndex(item => {
            let master = '';
            let detailed = '';

            if (decision === 'Query') {
                master = item.masterQueryRemark;
                detailed = item.detailedQueryRemark;
            } else if (decision === 'Rejection') {
                master = item.masterDenialRemark;
                detailed = item.detailedDenialRemark;
            } else if (decision === 'Repudiation') {
                master = item.masterRepudiationRemark;
                detailed = item.detailedRepudiationRemark;
            }

            return master === masterRemark && detailed === detailedRemark;
        });
        if (exactIndex !== -1) {
            this.usedRemarkIndexes.add(exactIndex);
        }
    }

    // Update used remark indexes based on current form state
    private updateUsedRemarkIndexes(currentIndex: number, decision: string) {
        this.usedRemarkIndexes.clear();
        for (let i = 0; i < currentIndex; i++) {
            const selectedMaster = this.decisionRemarks.at(i).get('decisionRemark')?.value;
            const selectedDetail = this.decisionRemarks.at(i).get('additionalRemark')?.value;
            if (selectedMaster && selectedDetail) {
                const exactIndex = this.remarkOptions.findIndex(item => {
                    let master = '';
                    let detailed = '';

                    if (decision === 'Query') {
                        master = item.masterQueryRemark;
                        detailed = item.detailedQueryRemark;
                    } else if (decision === 'Rejection') {
                        master = item.masterDenialRemark;
                        detailed = item.detailedDenialRemark;
                    } else if (decision === 'Repudiation') {
                        master = item.masterRepudiationRemark;
                        detailed = item.detailedRepudiationRemark;
                    }

                    return master === selectedMaster && detailed === selectedDetail;
                });

                if (exactIndex !== -1) {
                    this.usedRemarkIndexes.add(exactIndex);
                }
            }
        }
    }

    // --------- Getters ---------
    get approvedAutoRemarks(): FormArray {
        return this.changeDecisionForm.get('approvedAutoRemarks') as FormArray;
    }

    get selectedRemarks(): FormArray {
        return this.changeDecisionForm.get('selectedRemarks') as FormArray;
    }

    // --------- Create FormGroup ---------
    createItem(item: any, disabled: boolean) {
        return this.fb.group({
            authorizationCode: [item.authorizationCode],
            authorizationDescription: [{ value: item.authorizationDescription, disabled }],
            authorizationType: [item.authorizationType],
        });
    }

    // --------- Add Selected Item ---------
    addSelected() {      
        const code = this.changeDecisionForm.value.selectedCode;
        if (!code) return;

        // Find selected item
        const item = this.approvedDropdownList.find((x: any) => x.authorizationCode === code);
        if (!item) return;

        // Push into selected array
        this.selectedRemarks.push(this.createItem(item, false));

        // Remove from dropdown permanently
        this.approvedDropdownList = this.approvedDropdownList.filter((x: any) => x.authorizationCode !== code);

        // Clear dropdown selection
        this.changeDecisionForm.patchValue({ selectedCode: null });
    }

    // --------- Remove Selected Item ---------
    removeSelected(index: number) {
        const removedItem: any = this.selectedRemarks.at(index).value;

        // Add item back to dropdown
        this.approvedDropdownList.push(removedItem);

        // Re-sort dropdown to maintain order (optional)
        this.approvedDropdownList = [...this.approvedDropdownList];

        // Remove from selected list
        this.selectedRemarks.removeAt(index);
    }
}
