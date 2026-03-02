import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subject, Subscription, takeUntil, timeout, TimeoutError, } from "rxjs";
import { ActivatedRoute, Router } from "@angular/router";
import { LoaderService } from "../../../../core/services/loader.service";
import { AlertService } from "../../../../core/services/alert.service";
import { ClaimDetailsService } from "../../../../core/services/claim-details.service";
import { RestAPIResponse } from "../../../../core/models/response/rest-api-response";
import { ClaimDetailsResponse } from "../../../../core/models/claimDetails/claimDetails-response";
import { DataService } from "../../../../core/services/claimDetails-Service";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { NotificationService } from "../../../../core/services/notification.service";
import { NotificationMessage } from "../../../../core/models/notification/notification-message";
import { NotificationType } from "../../../../core/models/notification/notification-type";
import { IllnessResponse } from "../../../../core/models/claimDetails/illnessResponse";
import { RoomType } from "../../../../core/models/claimDetails/RoomType";
import { PushToMaximusComponent } from "../push-to-maximus/push-to-maximus.component";
import { AuthService } from "../../../../core/services/auth.service";
import { LoginResponse } from "../../../../core/models/login/login-response";
import { APP_CONSTANT } from "../../../../core/constants/app-contants";
import { APP_ROUTE_CONSTANT } from "../../../../core/constants/app-route-constants";
import { ErrorMessageLogs } from "../../../../core/models/claimDetails/errorMessageLogs-response";
import { SharedService } from '../../../../core/services/shared.service';
import { TariffComponentNew } from '../tariff-new/tariff.component';
import { Location } from '@angular/common';
@Component({
    selector: 'app-claim-details',
    templateUrl: './claim-details.component.html',
    styleUrl: './claim-details.component.css'
})
export class ClaimDetailsComponent implements OnInit, OnDestroy {
    @ViewChild('closeModal') closeModal: ElementRef | undefined
    @ViewChild(PushToMaximusComponent) pushToMaximusComponent: PushToMaximusComponent | undefined;
    claimId: any;
    private ngUnsubscribe = new Subject<void>();
    isCollapsed = true;
    claimDetailsShow = false;
    ReadMore = true;
    private notificationSubscription: Subscription;
    @ViewChild(TariffComponentNew) tariff!: TariffComponentNew;
    private routerSubscription: Subscription = new Subscription();
    isClaimStatusHidden = false;
    isSideShow = false;
    isClaimStatusBox = false;
    isClaimDetailsHidden = false;
    addTopFixedClass: boolean = false;
    claimDetailsList: any | undefined;
    submitted: boolean = false;
    claimReRunSubmitForm!: FormGroup;
    reRunPopupShowHide = false;
    claimEditPopUpShowHide = false;
    claimStatusResponse: string = ''; // approved | query | rejected | manual
    hideRerun: boolean = true;
    isIframeClaim: boolean = false;
    selectedTab: string = 'tariff';
    compareTariffShow: boolean = false;
    procedureList: any[] = [];
    icdCodeList: IllnessResponse[] = [];
    hospitalServiceTypeList: RoomType[] = [];
    allErrorMessageLogs: ErrorMessageLogs[] = [];
    copiedText = '';
    copiedPosition = { x: 0, y: 0 };
    showCopied = false;
    combinedHoverMessage = "";
    isNiva = false;
    ridersList: string[] = [];
    showMailOnly = false;
    showManualOnly = false;
    tooltipVisible = false;
    tooltipX = 0;
    tooltipY = 0;
    private lastPressTime = 0;
    private doublePressDelay = 300; // milliseconds
    private lastPressTimec = 0;
    private doublePressDelayc = 300; // milliseconds
    isShowCalculatorModal: boolean = false;
    isShowExcelModal: boolean = false;
    constructor(private activatedRoute: ActivatedRoute, private formBuilder: FormBuilder,
        private loaderService: LoaderService, private alertService: AlertService,
        public sharedservice: SharedService,
        private router: Router, private location: Location,
        private claimDetailservice: ClaimDetailsService, private dataService: DataService,
        private notificationService: NotificationService, private authService: AuthService
    ) {
        this.notificationSubscription = this.notificationService.notificationSubject
            .asObservable()
            .subscribe((message: NotificationMessage) => {
                if (message.notificationType === NotificationType.BILL_TARIFF_NOTIFICATION
                    || message.notificationType === NotificationType.VNEURON_EXECUTION_NOTIFICATION
                    || message.notificationType === NotificationType.PML_EXECUTION_NOTIFICATION) {
                    // this.refreshClaimData('');
                    window.location.reload();
                }
            });
    }

    claimEditSubmitForm: FormGroup = new FormGroup({
        procedure: new FormControl('', [Validators.required]),
        roomType: new FormControl('', [Validators.required]),
        reasonHospitalisation: new FormControl('', [Validators.required]),
        preExistingDiseases: new FormControl('', [Validators.required]),
        illness: new FormControl('', [Validators.required]),
        billFilename: new FormControl('', [Validators.required]),
        detailedBillPages: new FormControl('', [Validators.required]),
        SummaryBillPages: new FormControl('', [Validators.required]),
        dataOfDischarge: new FormControl('', [Validators.required]),
        dataOfAdmission: new FormControl('', [Validators.required]),
    });

    // ICD code, room type, procedure & DOA, DOD
    editClaimForm: FormGroup = new FormGroup({
        icdCode: new FormControl('', [Validators.required]),
        roomType: new FormControl('', [Validators.required]),
        procedure: new FormControl('', [Validators.required]),
        dateOfAdmission: new FormControl('', [Validators.required]),
        dateOfDischarge: new FormControl('', [Validators.required])
    });


    ngOnInit(): void {
        this.claimId = this.activatedRoute.snapshot.params['claimId'];
        const encryptedData = this.activatedRoute.snapshot.queryParams['data'];
        this.claimReRunSubmitForm = this.formBuilder.group({
            claimRunIdentifier: new FormControl('', [Validators.required]),
        });
        if (encryptedData) {
            this.isIframeClaim = true;
            this.authService.authenticateIframeUser(encryptedData)
                .pipe(takeUntil(this.ngUnsubscribe))
                .subscribe({
                    next: (response: RestAPIResponse<any>) => {
                        if (response.success) {
                            const data = response.data as LoginResponse;
                            localStorage.setItem(APP_CONSTANT.USER_TOKEN_TEXT, data.token);
                            localStorage.setItem(APP_CONSTANT.USER_EMAIL_TEXT, data.email);
                            localStorage.setItem(APP_CONSTANT.USER_TYPE, data.type);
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
                        this.handleEncryptedData(encryptedData);
                    }
                });
        } else if (this.claimId) {
            this.getClaimDetails(this.claimId);
        }
        // this.loadErrorMessageLogs();

        //  const listViewType = localStorage.getItem("toggleView");
        // if (listViewType) {
        //     this.toggleView = this.sharedservice.toBoolean(listViewType);
        // }
    }

    pushToMaxButtonEvent(event: any) {
        if (event) {
            // @ts-ignore
            this.pushToMaximusComponent.enablePushToMax();
        }
    }

    get form() {
        return this.claimReRunSubmitForm.controls;
    }

    submitForm() {
        this.submitted = true;
        if (this.claimReRunSubmitForm.invalid) {
            return;
        }
        if (this.isIframeClaim) {
            this.claimId = this.claimDetailsList.id;
        } else {
            this.claimId = this.activatedRoute.snapshot.params['claimId'];
        }
        this.loaderService.show('Fetching Claim Details...');
        this.claimDetailservice.claimReRunSubmit(this.claimId, this.claimReRunSubmitForm.value)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        const data = response.data;
                        this.loaderService.hide();
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: (error) => console.error('API Error:', error),
                complete: () => {
                    this.loaderService.hide();
                    this.reRunPopupShowHide = false;
                }
            });
        this.hideRerun = false;
    }

    getClaimDetails(claimId: any) {
        this.loaderService.show('Fetching Claim Details...');
        this.claimDetailservice.getClaimDetails(claimId)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.claimDetailsList = response.data as ClaimDetailsResponse;
                        this.getRiders();
                        this.allErrorMessageLogs = this.claimDetailsList.errorMessageLogsList || [];
                        this.loadErrorMessageLogs();
                        this.dataService.setClaimData(this.claimDetailsList);
                        this.patchEditClaimForm(this.claimDetailsList);
                        this.dataService.setClaimDetails(this.claimDetailsList);
                        this.claimStatusResponse = this.claimDetailsList.adjudicationStatus.toLowerCase();
                        this.tariff?.populateBillTariffDataByRefresh(this.claimDetailsList);
                        this.loaderService.hide();
                    } else {
                        this.loaderService.hide();
                    }

                    // this.showSplitView();
                },
                error: () => {
                    this.loaderService.hide();
                    this.alertService.error("Oops! Something went wrong while retrieving the claim details.", this.alertService.options);
                },
                complete: () => {
                    this.loaderService.hide();
                    this.selectSummaryTab();
                    // this.showSplitView();
                }
            });
    }


    loadErrorMessageLogs(): void {
        const logs = this.allErrorMessageLogs ?? [];

        if (logs.length === 0) {
            this.claimDetailsList.errorMessageLogsList = [];
            this.combinedHoverMessage = "";
            this.isNiva = false;
            return;
        }

        const firstEngine = (logs[0].failureEngine || "").toLowerCase();

        this.isNiva = firstEngine.startsWith("niva");
        this.showMailOnly = firstEngine.startsWith("vitraya");
        this.showManualOnly = firstEngine.includes("manual");

        const seen = new Set<string>();
        const finalList = logs.filter(log => {
            const msg = (log.errorMessage || "").trim();
            if (seen.has(msg)) return false;
            seen.add(msg);
            return true;
        });

        this.claimDetailsList.errorMessageLogsList = finalList;

        this.combinedHoverMessage = finalList.map(l => l.errorMessage).join("\n");
    }


    showTooltip(event: MouseEvent) {
        this.tooltipVisible = true;
        this.updateTooltip(event);
    }

    updateTooltip(event: MouseEvent) {
        this.tooltipX = event.clientX - 15;
        this.tooltipY = event.clientY + 15;
    }

    hideTooltip() {
        this.tooltipVisible = false;
    }


    copyToClipboard(message: string, event: MouseEvent) {
        if (!message) return;

        navigator.clipboard.writeText(message).then(() => {
            this.copiedText = "Copied!";
            this.copiedPosition = { x: event.clientX, y: event.clientY };
            this.showCopied = true;

            setTimeout(() => this.showCopied = false, 500);
        });
    }


    handleEncryptedData(encryptedData: any) {
        this.loaderService.show('Fetching Claim Details...');
        this.claimDetailservice.getClaimDetailsForInsurer(encryptedData)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.claimDetailsList = response.data as ClaimDetailsResponse;
                        this.getRiders();
                        this.allErrorMessageLogs = this.claimDetailsList.errorMessageLogsList || [];
                        this.loadErrorMessageLogs();
                        this.patchEditClaimForm(this.claimDetailsList);
                        this.dataService.setClaimData(this.claimDetailsList);
                        this.dataService.setClaimDetails(this.claimDetailsList);
                        this.tariff?.populateBillTariffDataByRefresh(this.claimDetailsList);
                        // this.queryDataList = response.data.query as QueryDataResponse;
                        this.loaderService.hide();
                    } else {
                        this.loaderService.hide();
                    }
                },
                error: (error) => console.error('API Error:', error),
                complete: () => {
                    this.loaderService.hide();
                    this.selectSummaryTab();
                }
            });
    }

    // Listen to the scroll event on the window

    @HostListener('window:scroll')
    onScroll(): void {
        const scrollPosition = window.scrollY;
        this.addTopFixedClass = scrollPosition >= 59;
    }

    toggleVisibility() {
        this.isCollapsed = !this.isCollapsed;
        this.ReadMore = !this.ReadMore;
        this.claimDetailsShow = !this.claimDetailsShow;
    }

    get compareTariffHide(): boolean {
        return !this.compareTariffShow;
    }

    selectTab($event: any, tab: string) {
        if ($event) $event.preventDefault();
        if (!this.isVneuronDataPending() && tab === 'medical-admissibility') {
            this.selectedTab = tab;
        } else if (tab !== 'medical-admissibility') {
            this.selectedTab = tab;
        }

        if (tab === 'claim-compare-tariff') {
            this.compareTariffShow = true;
        }
    }


    toggleClasses() {
        this.isClaimStatusHidden = !this.isClaimStatusHidden;
        this.isSideShow = !this.isSideShow;
        this.isClaimStatusBox = !this.isClaimStatusBox;
        this.isClaimDetailsHidden = !this.isClaimDetailsHidden;
    }

    reRunPopUpShow() {
        this.reRunPopupShowHide = true;
    }

    claimEditPopupHide() {
        this.claimEditPopUpShowHide = false;
    }

    reRunPopupHide() {
        this.reRunPopupShowHide = false;
        this.claimReRunSubmitForm.reset();

    }

    isVneuronDataPending() {
        return !(this.claimDetailsList && this.claimDetailsList.vneuronResponseDTO != null);
    }

    ngOnDestroy(): void {
        this.routerSubscription.unsubscribe();
        this.notificationSubscription.unsubscribe();
    }

    refreshClaimData($event: any) {
        if (this.isIframeClaim) {
            const encryptedData = this.activatedRoute.snapshot.queryParams['data'];
            this.handleEncryptedData(encryptedData);
        } else {
            this.getClaimDetails(this.claimId);
        }
    }

    backBtnClicked($event: string) {
        this.compareTariffShow = false;
        this.selectedTab = 'tariff';
    }

    private showSplitView() {
        this.compareTariffShow = true;
        this.selectedTab = 'claim-compare-tariff';
    }

    selectCompareTariffTab($event: string, claimCompareTariff: string) {
        this.selectTab(null, claimCompareTariff);
    }

    selectSummaryTab() {
        if (this.claimDetailsList.adjudicationStatus === 'REJECTED') {
            this.selectedTab = 'claim-summary';
        }
    }

    isFormValid(): boolean {
        return Object.values(this.editClaimForm.controls).some(control => control.value);
    }


    openEditClaimModal(event: Event) {
        if (this.claimDetailsList?.status === 'ENHANCEMENT_IN_PROGRESS'
            || this.claimDetailsList.receivedReverseFeed) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }

        const modalElement = document.getElementById('claimEditModel');
        if (modalElement) {
            const modal = new (window as any).bootstrap.Modal(modalElement);
            modal.show();
        }
    }

    editClaimMethod($event: any) {
        $event.preventDefault();
        const updatedFormValue = {
            ...this.editClaimForm.value,
            claimId: this.claimDetailsList.id
        };
        this.claimDetailservice.updateClaimData(updatedFormValue)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        // @ts-ignore
                        this.pushToMaximusComponent.enablePushToMax();
                        // @ts-ignore
                        this.closeModal.nativeElement.click();
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error: any) => console.error('API Error:', error)
            });
        // @ts-ignore
        this.closeModal.nativeElement.click();
        this.clearForm();
    }

    clearForm(): void {
        this.editClaimForm.reset();
    }

    fetchIllnesses($event: any) {
        // console.log('value', $event.target.value);
        this.claimDetailservice.getProcedureIllnesses($event.target.value)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.icdCodeList = response.data;
                        this.editClaimForm.controls['icdCode'].setValue('');
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error) => console.error('API Error:', error)
            });
    }

    private patchEditClaimForm(claimDetailsList: any) {
        if (claimDetailsList) {
            this.editClaimForm.patchValue({
                dateOfAdmission: this.claimDetailsList?.dateOfAdmission,
                dateOfDischarge: this.claimDetailsList?.dateOfDischarge
            });
        }
    }


    getRiders() {
        const rider = this.claimDetailsList?.claimRiderDetails;

        this.ridersList = rider ? [
            rider.refillFlagPolicy && 'Refill',
            rider.reassureBenefitAmount && 'Reassure',
            rider.policyPorted && 'Ported Policy',
            rider.safeguard && 'Safeguard',
            rider.safeguardPlus && 'Safeguard Plus'
        ].filter(Boolean) as string[] : [];
    }

    get ridersTooltip(): string {
        if (!this.ridersList.length) {
            return '';
        }
        return this.ridersList.map((rider, index) => `${index + 1}. ${rider}`).join('\n');
    }


    closeCalculatorBox() {
        this.isShowCalculatorModal = false;
        this.isShowExcelModal = false;
    }

    @HostListener('window:keydown', ['$event'])
    handleKeyDown(event: KeyboardEvent) {
       
        if (event.key.toLowerCase() === 'e') {
             event.preventDefault();
            const now = Date.now();

            if (now - this.lastPressTime <= this.doublePressDelay) {
                this.onDoubleE();
                this.lastPressTime = 0; // reset
            } else {
                this.lastPressTime = now;
            }
        }
        if (event.key.toLowerCase() === 'c') {
              event.preventDefault();
            const now = Date.now();
            if (now - this.lastPressTimec <= this.doublePressDelayc) {
                this.onDoubleC();
                this.lastPressTimec = 0; // reset
            } else {
                this.lastPressTimec = now;
            }
        }
        if (event.key === 'Escape') {
              event.preventDefault();

            this.isShowCalculatorModal = false;
            this.isShowExcelModal = false;

           
        }
    }

    onDoubleE() {
        // this.router.navigate(['/secure/claim/excel-blank']);
    }

    onDoubleC() {
        this.isShowCalculatorModal = true;
        // your logic here
    }


    //     openExcel() {
    //   window.open('assets/files/Bill Calculation NIVA 1.xlsx', '_blank');
    // }
}
