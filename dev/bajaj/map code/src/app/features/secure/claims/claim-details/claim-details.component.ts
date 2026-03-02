import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subject, Subscription, takeUntil, TimeoutError, } from "rxjs";
import { ActivatedRoute } from "@angular/router";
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
import { ReAssignmentService } from '../../../../core/services/re-assignment/re-assignment.service';
import { TariffComponent } from '../tariff/tariff.component';
import { ShareClaimdataService } from '../../../../core/services/claim/share-claimdata.service';
import { SharedService } from '../../../../core/services/shared.service';
import { GlobleDataService } from '../../../../core/services/globle-data/globle-data.service';

@Component({
    selector: 'app-claim-details',
    templateUrl: './claim-details.component.html',
    styleUrl: './claim-details.component.css'
})
export class ClaimDetailsComponent implements OnInit, OnDestroy {
    @ViewChild('closeModal') closeModal: ElementRef | undefined
    @ViewChild(PushToMaximusComponent) pushToMaximusComponent: PushToMaximusComponent | undefined;
    @ViewChild(TariffComponent) tariff!: TariffComponent;
    claimId: any;
    private ngUnsubscribe = new Subject<void>();
    isCollapsed = true;
    claimDetailsShow = false;
    ReadMore = true;
    private notificationSubscription: Subscription;
    APP_CONSTANT = APP_CONSTANT;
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
    openClaimEditPopUp: boolean = false;
    procedureList: any[] = [];
    icdCodeList: IllnessResponse[] = [];
    hospitalServiceTypeList: RoomType[] = [];
    // for modal
    showModal: boolean = false;
    isShowReAssinment: boolean = false;
    assignmentLineItemData: any = [];
    isShowReAssinmentView: boolean = false;
    claimReassignmnetViewData: any;
    isShowWarn: boolean = false;
    alertHeading: any;
    alertTitle: any;
    isIframeUserApi: boolean = false;
    isHistoryShow: boolean = false;
    isclaimPolicyShow: boolean = false;
    isShowClaimDetails: boolean = true;
    errorMessage: string = `  This claim is currently under process.<br>
      You will be able to view the details once it is completed.`;
    isBtnShow: boolean = true;
    detailData: any;
    history: any;
    claimReviewData: any;
    isShowClaimSummery:boolean = false;
    otherDetails:any;
    isShowInsurerCode:boolean = false;
    failUserPopUp:boolean = false;
    isShowrRoomType:boolean = false;
    roundAmount: any;
    constructor(private activatedRoute: ActivatedRoute, private formBuilder: FormBuilder,
        private loaderService: LoaderService, private alertService: AlertService,
        private claimDetailservice: ClaimDetailsService, private dataService: DataService,
        private sharedservice: SharedService,
        private notificationService: NotificationService, public authService: AuthService,
        private reAssignmentService: ReAssignmentService, public shareClaimdataService: ShareClaimdataService,
        private globleDataService:GlobleDataService
    ) {
        this.notificationSubscription = this.notificationService.notificationSubject
            .asObservable()
            .subscribe((message: NotificationMessage) => {
                if (message.notificationType === NotificationType.BILL_TARIFF_NOTIFICATION
                    || message.notificationType === NotificationType.VNEURON_EXECUTION_NOTIFICATION
                    || message.notificationType === NotificationType.PML_EXECUTION_NOTIFICATION) {
                    // this.refreshClaimData('');claimDetailService
                    window.location.reload();
                }
            });
       this.globleDataService.callProcedureData()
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
        this.roundAmount = this.sharedservice.roundAmount;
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
                            //this.claimDetailsList = data;
                            localStorage.setItem(APP_CONSTANT.USER_TOKEN_TEXT, data.token);
                            localStorage.setItem(APP_CONSTANT.USER_EMAIL_TEXT, data.email);
                            localStorage.setItem(APP_CONSTANT.USER_TYPE, data.type);
                            localStorage.setItem(APP_CONSTANT.USER_ROLE, data.roleName);                         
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
        this.reAssinmnentFlow();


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

        this.claimId = this.activatedRoute.snapshot.params['claimId'];
        this.loaderService.show('Fetching Claim Details...');
        this.claimDetailservice.claimReRunSubmit(this.claimId, this.claimReRunSubmitForm.value)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        const data = response.data;
                        this.alertService.success((response.message || response.data), this.alertService.options);
                        this.loaderService.hide();
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                        this.loaderService.hide();
                    }
                },
                error: (error) => console.error('API Error:', error),
                complete: () => {
                    this.refreshClaimData('')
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
                        this.patchEditClaimForm(this.claimDetailsList);
                        this.dataService.setClaimDetails(this.claimDetailsList);
                        this.dataService.setClaimData(this.claimDetailsList);
                        this.claimStatusResponse = this.claimDetailsList?.adjudicationStatus?.toLowerCase();
                        this.tariff?.populateBillTariffDataByRefresh(this.claimDetailsList);                       
                        this.claimAction(this.claimDetailsList);
                        this.detailData = this.claimDetailsList?.claimPolicy ? JSON.parse(this.claimDetailsList?.claimPolicy) : null;
                        // this.detailData = JSON.stringify(detailData, null, 2);
                        this.history = this.claimDetailsList?.claimHistory ? JSON.parse(this.claimDetailsList?.claimHistory) : null;
                        // this.history = JSON.stringify(this.history, null, 2);
                        //    this.loaderService.hide(); 
                        this.getClaimReviewData();               
                        // if ((this.claimDetailsList?.claimReviewData || []).length != 0) {
                        //     // this.claimReviewData = this.claimDetailsList?.claimReviewData;
                        // } else {
                        //     this.getClaimReviewData()
                        // }

                        if(this.authService.hasRole([APP_CONSTANT.USER_ROLE_EDITOR]) && this.claimDetailsList?.insurerVisible){                          
                              this.shareClaimdataService.isUserPerform = false;
                        }else{
                            this.shareClaimdataService.isUserPerform = true;
                        }
                    } else {
                        this.loaderService.hide();
                    }

                    // this.showSplitView();
                },
                error: (e) => {
                    this.loaderService.hide();
                    this.alertService.error(e, this.alertService.options);
                    this.iframeUserCheck(e)
                },
                complete: () => {
                    setTimeout(() => {
                        this.loaderService.hide();
                        this.selectSummaryTab();
                       this.otherDetails= this.tariff?.otherFilterData
                    }, 1000);

                    // this.showSplitView();
                }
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
                        this.patchEditClaimForm(this.claimDetailsList);
                        this.dataService.setClaimDetails(this.claimDetailsList);                      
                        this.dataService.setClaimData(this.claimDetailsList);
                        this.claimAction(this.claimDetailsList);
                        this.tariff?.populateBillTariffDataByRefresh(this.claimDetailsList);
                            this.detailData = response.data?.claimPolicy ? JSON.parse(response.data?.claimPolicy) : null;
                            this.history = response.data?.claimHistory ? JSON.parse(response.data?.claimHistory) : null;
                        // this.queryDataList = response.data.query as QueryDataResponse;
                            this.getClaimReviewData();
                        this.loaderService.hide();
                    } else {
                        this.loaderService.hide();
                    }
                },
                error: (error) => {                   
                     this.alertService.error(error, this.alertService.options);
                    console.error('API Error:', error);
                    this.claimAction(this.claimDetailsList);
                    this.loaderService.hide();
                },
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
        if (tab === 'claim-document') {
            this.shareClaimdataService.claimEditPage = false;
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

    refreshClaimData($event: string) {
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
        // if (this.claimDetailsList.adjudicationStatus === 'REJECTED') {
        //     this.selectedTab = 'claim-summary';
        // }
    }

    isFormValid(): boolean {
        return Object.values(this.editClaimForm.controls).some(control => control.value);
    }


    openEditClaimModal(event: Event) {
        this.selectedTab = 'claim-document'
        this.shareClaimdataService.claimEditPage = true;
      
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

    submitAdjudicationData(event: any) {
        this.loaderService.show('Submitting Adjudication Data...');
        const requestPayload = { ...event, intimationNumber: this.claimDetailsList.intimationNumber };
        this.claimDetailservice.saveAdjudicationData(requestPayload)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.getClaimDetails(this.claimId);
                        this.closeModalBox();
                        this.alertService.success('Claim Submitted Successfully', this.alertService.options);
                        this.refreshClaimData('');
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error: any) => {
                    this.alertService.error('somthing Went Wrong', this.alertService.options);
                    console.error('API Error:', error);
                    this.loaderService.hide();

                },
                complete: () => {
                    this.loaderService.hide();
                    this.closeModalBox();
                }
            });
    }

    openReAssinmentModal() {
        if (this.claimDetailsList.claimReassignmentData?.hasOwnProperty('claim_intimation_number')) {
            this.claimReassignmnetViewData = this.claimDetailsList.claimReassignmentData;
            this.isShowReAssinmentView = true;
        } else {
            const reAassignData = localStorage.getItem('reAssignmentData')
            if (reAassignData) {
                this.claimReassignmnetViewData = JSON.parse(reAassignData);
                this.isShowReAssinmentView = true;
            }
            // if (this.claimReassignmnetViewData && ((this.claimReassignmnetViewData?.bill_re_assignments?.reasons || []).length > 0)) {
            //     this.isShowReAssinmentView = true;
            // } else if ((this.claimReassignmnetViewData?.bill_re_assignments?.reasons || []).length == 0) {
            //     this.tariff?.saveTariffpage('forTariff');
            // }
            else {
                this.alertHeading = "Reassigned"
                this.alertTitle = "Please Reassigned Any modaule or Line Item";
                this.isShowWarn = true;
                //    this.tariff?.saveTariffpage()
            }
        }
    }
    
    claimReassignmentResolved(){      
        if(this.claimDetailsList?.claimReassignmentData){
   this.claimReassignmnetViewData = this.claimDetailsList?.claimReassignmentData;
     this.isShowReAssinmentView = true;
        }
  
    }

    closeModalBox() {
        this.showModal = false;
        this.isShowReAssinment = false;
        this.isShowReAssinmentView = false;
        this.isShowWarn = false;
        this.isShowClaimSummery = false;
        this.isShowInsurerCode = false;
        this.isShowrRoomType = false;
    }

    reAssinmnentFlow() {
        this.reAssignmentService.reassinmentData$.subscribe(r => {
            this.assignmentLineItemData = { claim_Id: this.claimDetailsList?.intimationNumber, ...r };
            this.isShowReAssinment = true;
        })
    }

    updateTariff() {
        this.tariff?.saveTariffpage()
    }

    updateClaimTariff(event: any) {
        if (event == 'update') {
            // this.getClaimDetails(this.claimId);
            this.refreshClaimData('');
        } else if (event == 'forTariff') {
            this.saveTariffpageAPICall();
        }
    }

    claimDetailsByTransitionId(claimData: any) {           
            this.loaderService.show('Fetching Claim Details...');
            this.claimDetailservice.getClaimDetailsByTransation(this.claimDetailsList?.id, claimData[0]?.claimTransitionId)
                .pipe(takeUntil(this.ngUnsubscribe))
                .subscribe({
                    next: (response: RestAPIResponse<any>) => {
                        if (response.success) {
                            this.shareClaimdataService.isUserPerform = false;
                            this.claimDetailsList = response.data as ClaimDetailsResponse;
                            this.patchEditClaimForm(this.claimDetailsList);
                            this.dataService.setClaimDetails(this.claimDetailsList);
                            this.claimStatusResponse = this.claimDetailsList?.adjudicationStatus?.toLowerCase();
                            this.tariff?.populateBillTariffDataByRefresh(this.claimDetailsList);
                            this.loaderService.hide();
                            //this.tariff.ngOnInit();
                        } else {
                            this.loaderService.hide();
                        }

                        // this.showSplitView();
                    },
                    error: (e) => {
                        this.loaderService.hide();
                        this.alertService.error(e, this.alertService.options);
                    },
                    complete: () => {
                        this.loaderService.hide();
                        this.selectSummaryTab();
                        // this.showSplitView();
                    }
                });
        
        //  else {
        //     this.getClaimDetails(this.claimId);
        //     this.shareClaimdataService.isUserPerform = true;
        //     //this.tariff.ngOnInit();
        // }
    }

    handleSubmit(updatedData: any) {
        this.ApiReassignCall();
    }

    handleCancel() {
        this.isShowReAssinmentView = false;
    }

    ApiReassignCall() {
        const ischecktype = this.checkAnyReassigned(this.claimReassignmnetViewData);
        if (ischecktype) {
            this.tariff?.saveTariffpage('forTariff');
        } else {
            this.saveTariffpageAPICall();
        }
    }

    saveTariffpageAPICall() {
        this.loaderService.show('Claim Re-Assigning...');
        this.claimDetailservice.postClaimReassign(this.claimReassignmnetViewData).pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: any) => {
                    this.alertService.success(response.message, this.alertService.options);
                    this.getClaimDetails(this.claimId);
                    this.isShowReAssinmentView = false;
                    this.reAssignmentService.removeItem();
                },
                error: (error) => {
                    this.alertService.error(error, this.alertService.options);
                    this.reAssignmentService.removeItem();
                    this.loaderService.hide();
                },
                complete: () => {
                    this.loaderService.hide();
                }
            });
    }

    claimResolved() {
        // console.log(this.tariff.tariffDataList)
        this.claimDetailservice.postClaimResolved(this.claimDetailsList?.intimationNumber)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: any) => {
                    this.alertService.success(response.message, this.alertService.options);
                    this.getClaimDetails(this.claimId);
                    this.reAssignmentService.removeItem();
                },
                error: (error) => console.error('API Error:', error),
                complete: () => {
                }
            });
    }

    checkAnyReassigned(data: any): boolean {
        const keys = [
            'bill_re_assignments',
            'tariff_re_assignments',
            'vneuron_re_assignments',
            'pml_re_assignments'
        ];
        return keys.some(k =>
            Array.isArray(data?.[k]?.reassigned_rows) &&
            data[k].reassigned_rows.length > 0
        );
    }

    isShowReAssignment() {
        let claimReassignmnetData: any;
        const reAassignData = localStorage.getItem('reAssignmentData')
        if (reAassignData) {
            claimReassignmnetData = JSON.parse(reAassignData);
        }
        return claimReassignmnetData || this.tariff?.editedLineItems?.some((v: any) => v.reAssigned == true) || false;
    }

    onAlertConfirm() {
        this.isShowWarn = false
    }

    resolveReassignment($event: any) {
        this.claimResolved();
        this.isShowReAssinmentView = false;
    }

    iframeUserCheck(apiResponse: any) {    
        if (apiResponse == "Claim under Progress") {
            this.isIframeUserApi = true;
            this.isShowClaimDetails =false;
        }
    }

    showPolicyDetails() {
        this.isHistoryShow = false;
        this.isclaimPolicyShow = !this.isclaimPolicyShow;
    }

    showPolicyHistory() {
        this.isHistoryShow = !this.isHistoryShow;
        this.isclaimPolicyShow = false;
    }

    claimAction(claimDetailsList: any) {      
        if (claimDetailsList?.status == 'UNDER_REVIEW') {
            this.selectedTab = 'claim-document'
        }
        if (this.authService.hasRole([APP_CONSTANT.IFRAME_USER]) && this.authService.getUserRole() !== APP_CONSTANT.USER_ROLE_ADMIN) {
            if (claimDetailsList?.status !== "ADJUDICATION_IN_PROGRESS") {
                this.isShowClaimDetails = true;
            } else {
                this.isShowClaimDetails = false;
            }
        }
        if (this.authService.hasRole([APP_CONSTANT.IFRAME_USER]) && this.authService.getUserRole() !== APP_CONSTANT.USER_ROLE_ADMIN) {
            if (claimDetailsList?.insurerVisible) {
                this.isShowClaimDetails = true;
            } else {
                this.isBtnShow = true;
                this.isShowClaimDetails = false;
            }
        }
    }

    submitClaimDataFrom($event: any) {
        const requestPayload = $event
        this.loaderService.show('Claim Submitting Form...');
        this.claimDetailservice.saveReviewData(requestPayload, this.claimDetailsList.intimationNumber).pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {
                        this.getClaimDetails(this.claimId);
                        this.alertService.success('Claim Submitted Successfully', this.alertService.options);
                        this.refreshClaimData('');
                        this.selectedTab = 'tariff';                       
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error: any) => {
                    this.alertService.error(error, this.alertService.options);
                    console.error('API Error:', error);
                },
                complete: () => {
                    this.loaderService.hide();
                    this.closeModalBox();
                }
            });

    }


    getClaimReviewData() {
        this.claimDetailservice.getClaimReviewData(this.claimDetailsList?.intimationNumber).pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {  
                        if ((this.claimDetailsList?.claimReviewData || []).length == 0) {
                            this.claimReviewData = response.data;
                        }  
                        this.shareClaimdataService.reviewData = response.data;                  
                        
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error: any) => {
                    this.alertService.error(error, this.alertService.options);
                    console.error('API Error:', error);
                },
                complete: () => {
                }
            });

    }

    submitinsurerCodeData(event: any) {       
      this.alertService.success('Insurer Code Submitting...', this.alertService.options);
        // const requestPayload = {...$event};
        this.claimDetailservice.postsubmitinsurerCodeData(event?.procedures, this.claimDetailsList.intimationNumber ).pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: RestAPIResponse<any>) => {
                    if (response.success) {                        
                        this.alertService.success('Insurer Code Submitted Successfully', this.alertService.options);
                        this.refreshClaimData('');
                        this.selectedTab = 'tariff';
                    } else {
                        this.alertService.error(response.message, this.alertService.options);
                    }
                },
                error: (error: any) => {
                    this.alertService.error(error, this.alertService.options);                   ;
                },
                complete: () => {
                    this.loaderService.hide();
                    this.closeModalBox();
                    
                }
            });
    }

    cancelModal(event: any) {      
        this.closeModalBox();
    }


    isDisableforEditor(): boolean {     
        return !this.authService.hasRole([APP_CONSTANT.USER_ROLE_EDITOR]) && this.claimDetailsList?.insurerVisible;
    }

    revertInsurerFinal(){
        this.loaderService.show('Reverting Claim to Insurer...');
        this.claimDetailservice.getRevertedInsurer(this.claimDetailsList.intimationNumber).pipe(takeUntil(this.ngUnsubscribe))
        .subscribe({
            next: (response: RestAPIResponse<any>) => {
                if (response.success) {                        
                    this.alertService.success('Claim Reverted to Insurer Successfully', this.alertService.options);
                    this.refreshClaimData('');
                } else {
                    this.alertService.error(response.message, this.alertService.options);
                }
            },
            error: (error: any) => {
                this.alertService.error(error, this.alertService.options);                   ;
            },
            complete: () => {
                this.loaderService.hide();
            }
        });
    }


    confirmClicked(type?: any) {
    }
getPrimaryProcedureInfo(claimData: any) {
  const details = claimData?.claimProcedureDetails;

  if (Array.isArray(details) && details.length > 0) {
    // All procedure names & ICD codes
    const allProcedureNames = details.map((p: any) => p.procedureName || '').filter(Boolean);
    const allIcdCodes = details.map((p: any) => p.icdCode || '').filter(Boolean);

    // Find primary record
    const primary = details.find((p: any) => p.procedureLevelName === 'Primary');

    const primaryProcedureName = primary?.procedureName || claimData?.procedureName || null;
    const primaryIcdCode = primary?.icdCode || null;

    const extraCount = details.length - 1;

    return {
      // 👉 Colostomy + 2
      procedureName:
        details.length > 1
          ? `${primaryProcedureName} ✚ ${extraCount}`
          : primaryProcedureName,

      // 👉 Colostomy, Surgery XYZ, Laparoscopy
      procedureTitle: allProcedureNames.join(', ') || null,

      // 👉 C78.5 + 2
      icdCode:
        details.length > 1
          ? `${primaryIcdCode} ✚ ${extraCount}`
          : primaryIcdCode,

      // 👉 C78.5, C34.1, K56.4
      icdCodeTitle: allIcdCodes.join(', ') || null
    };
  }

  // If array missing → fallback
  return {
    procedureName: claimData?.procedureName || null,
    procedureTitle: claimData?.procedureName || null,
    icdCode: claimData?.icdCode || null,
    icdCodeTitle: claimData?.icdCode || null,
    
  };
}





handleRoomUpdated(event: any) {
    const payload :any={
    "claimNumber": this.claimDetailsList.intimationNumber,
    "claimDataIdStr": this.claimDetailsList.id,
    "deletedLineItems": [],
    "newLineItems": [],
    "editedLineItems": [],
    "insurerUserId": "",
    "insurerSelectedRoomType":event
}
      
    this.loaderService.show("Room Type Updating...");
    this.claimDetailservice.saveTariff(payload)
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe({
        next: (response: RestAPIResponse<any>) => {
          if (response.success) {  
            this.alertService.success(response.message || 'Room Type Updated Successfully', this.alertService.options);
           this.getClaimDetails(this.claimId);
          }
        },
        error: (e: any) => {
          this.loaderService.hide();
          this.alertService.error(
            e ?? "Oops! Something went wrong.",
            this.alertService.options
          );        
        },
        complete: () => {
          this.loaderService.hide();
          this.shareClaimdataService.isshowUpdateTariff = false;
          this.closeModalBox()
        },
      });


}

    checkClaimVisibility(): boolean {
        const claim = this.claimDetailsList;

        if (claim?.status === 'ADJUDICATION_IN_PROGRESS') {
            return false;
        }
        if (claim?.insurerVisible === true && this.authService.hasRole([APP_CONSTANT.IFRAME_USER])) {
            return true;
        }

        if (claim?.insurerVisible === false && this.authService.hasRole([APP_CONSTANT.USER_ROLE_EDITOR])) {
            return true;
        }
        return false;
    }

    getClaimKeys(claimTransitions: any): string[] {
        return claimTransitions ? Object.keys(claimTransitions) : [];
    }

}