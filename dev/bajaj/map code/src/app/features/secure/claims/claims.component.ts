import { Component, OnDestroy, OnInit, } from '@angular/core';
import { LoaderService } from "../../../core/services/loader.service";
import { Subject, Subscription, takeUntil } from "rxjs";
import { ClaimListService } from "../../../core/services/claim-list.service";
import { APP_CONSTANT } from "../../../core/constants/app-contants";
import { formatDate } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router";
import { AlertService } from "../../../core/services/alert.service";
import { APP_ROUTE_CONSTANT } from "../../../core/constants/app-route-constants";
import { TableData } from "../../../core/models/response/table-data";
import { ClaimRequest } from "../../../core/models/claim/claim-request";
import { ClaimListResponse } from "../../../core/models/claim/claim-list-response";
import { ClaimListApiResponse } from "../../../core/models/response/claimList-api-response";
import { DataService } from "../../../core/services/claimDetails-Service";
import { NotificationService } from "../../../core/services/notification.service";
import { NotificationMessage } from "../../../core/models/notification/notification-message";
import { NotificationType } from "../../../core/models/notification/notification-type";
import { ReAssignmentService } from '../../../core/services/re-assignment/re-assignment.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-claims',
    templateUrl: './claims.component.html',
    styleUrl: './claims.component.css'
})
export class ClaimsComponent implements OnInit, OnDestroy {
    private ngUnsubscribe = new Subject<void>();
    private notificationSubscription: Subscription;
    claimListReq: ClaimRequest = {
        startDate: "",
        endDate: "",
        attributeName: '',
        attributeValue: "",
        sortBy: "",
        pageNo: APP_CONSTANT.DEFAULT_PAGE_NUMBER,
        pageSize: 100,
        insurerId: 2,
    };
    isShowWarn: boolean = false;
    alertHeading: string = 'Claim Under Process';
    alertTitle: string = 'This claim is currently under review and cannot be accessed at this time. Please try again later.';
    claimListData: ClaimListResponse[] = [];
    claimListDataForSearch: ClaimListResponse[] = [];
    pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
    pageSize = 100;
    currentDate: any;
    claimStartDate: any;
    claimEndDate: any;
    totalRecords = 0;
    selectedColumns: TableData[] = [];
    mulitTableView = false;

    claimListHeader: TableData[] = [
        {
            field: 'intimationNumber',
            header: 'Claim Intimation No.',
            showHide: true,
            sortable: true,
            searchable: false,
            type: 'anchor',
            tooltip: true,
            footer: false,
            input: false,
            pattern: ''
        },
        // {
        //     field: 'insurerIdentifier',
        //     header: 'Preauth ID',
        //     showHide: true,
        //     sortable: false,
        //     searchable: false,
        //     type: 'text',
        //     tooltip: false,
        //     input: false,
        //     footer: false,
        //     pattern: ''
        // },
        {
            field: 'patientName',
            header: 'Patient Name',
            showHide: true,
            sortable: true,
            searchable: false,
            type: 'text',
            tooltip: false,
            input: false,
            footer: false,
            pattern: ''
        },
        {
            field: 'hospitalName',
            header: 'Hospital Name',
            showHide: true,
            sortable: true,
            searchable: false,
            type: 'text',
            tooltip: true,
            input: false,
            footer: false,
            pattern: ''
        },
        {
            field: 'claimStatusText',
            header: 'Claim Status',
            showHide: true,
            sortable: true,
            searchable: true,
            type: 'html',
            footer: false,
            input: false,
            htmlValue: `{{ claimStatusText }}`,
            custom_class: `{{ claimStatusText }}`,
            pattern: ''
        },
        {
            field: 'status',
            header: 'Processing Status',
            showHide: true,
            sortable: true,
            searchable: true,
            type: 'text',
            footer: false,
            input: false,
            pattern: ''
        },
        // {
        //     field: 'billAmount',
        //     header: 'Bill Amount',
        //     showHide: true,
        //     sortable: false,
        //     searchable: true,
        //     type: 'text',
        //     footer: false,
        //     input: false,
        //     currency: true,
        //     pattern: ''
        // },
        {
            field: 'initialTat',
            tatDecision: 'preAuthDecision',
            header: 'Initial TAT',
            showHide: true,
            sortable: true,
            searchable: false,
            footer: false,
            type: 'tatTime',
            input: false,
            pattern: ''
        },
        {
            field: 'dischargeTat',
            tatDecision: 'dischargeClaimDecision',
            header: 'Discharge TAT',
            showHide: true,
            sortable: true,
            searchable: false,
            footer: false,
            type: 'tatTime',
            input: false,
            pattern: ''
        },
        // {
        //     field: 'approvedAmount',
        //     header: 'Approved Amount',
        //     showHide: true,
        //     sortable: false,
        //     searchable: false,
        //     footer: false,
        //     type: 'text',
        //     input: false,
        //     pattern: '',
        //     currency: true
        // },
        {
            field: 'dateCreated',
            header: 'Date Created',
            showHide: true,
            sortable: true,
            searchable: false,
            footer: false,
            type: 'date',
            input: false,
            pattern: 'MMM dd, yyyy'
        },
        {
            field: 'dateUpdated',
            header: 'Date Updated',
            showHide: true,
            sortable: true,
            searchable: false,
            footer: false,
            type: 'date',
            input: false,
            pattern: 'MMM dd, yyyy'
        }
        /*{ field: 'action', header: 'Action', showHide: true, sortable: false, searchable: false, footer: false, type: 'html', input:false,
             htmlValue: '<a href="javascript:void(0);" click="editClaim()">Click Here</a>' },*/
    ];

    constructor(private loaderService: LoaderService, private route: ActivatedRoute, private router: Router,
        public claimListService: ClaimListService, private alertService: AlertService,
        public authService: AuthService, private dataService: DataService,
        public notificationService: NotificationService, private reAssignmentService: ReAssignmentService) {
        // console.log('Constructor');
        this.setGetDefaultClaimListParam();
        this.notificationSubscription = this.notificationService.notificationSubject
            .asObservable()
            .subscribe((message: NotificationMessage) => {
                if (message.notificationType === NotificationType.NEW_CLAIM_NOTIFICATION) {
                    this.getClaimList();
                }
            });
    }

    ngOnInit(): void {
        // console.log('Init');
        this.currentDate = new Date();
        this.claimStartDate = this.calculateDateBeforeDays(this.currentDate, 30);
        this.claimEndDate = formatDate(this.currentDate, 'yyyy-MM-dd', 'en-US');
        this.claimListReq.startDate = this.claimStartDate;
        this.claimListReq.endDate = this.claimEndDate;

        this.getClaimList();

        const savedColumns = localStorage.getItem('selectedColumns');
        if (savedColumns) {
            this.selectedColumns = JSON.parse(savedColumns);
            this.claimListHeader.forEach(column => {
                column.showHide = this.selectedColumns.some(selected => selected.field === column.field);
            });
            this.selectedColumns = this.claimListHeader.filter(column => column.showHide);
        } else {
            this.selectedColumns = [...this.claimListHeader];
            this.claimListHeader.forEach(column => column.showHide = true);
        }

        this.dataService.pageChange$.subscribe(data => {
            if (data && data.pageIndex > 0) {
                this.claimListReq.pageNo = data.pageIndex;
                this.claimListReq.pageSize = data.pageSize;
                this.claimListData = [];
                this.getClaimList();
            }
        });
        this.dataService.setClaimStartDataEndData(this.claimListReq);

    }

    private setGetDefaultClaimListParam() {
        this.claimListReq.startDate = this.claimStartDate;
        this.claimListReq.endDate = this.claimEndDate;
        this.claimListReq.pageNo = this.pageNo;
        this.claimListReq.pageSize = this.pageSize;
        this.claimListReq.insurerId = 0;
    }

    private calculateDateBeforeDays(date: Date, days: number): string {
        const resultDate = new Date(date);
        resultDate.setDate(resultDate.getDate() - days);
        return formatDate(resultDate, 'yyyy-MM-dd', 'en-US');
    }

    private getClaimList(): void {
        this.loaderService.show('Downloading Claim List...');
        this.claimListService.getClaimList(this.claimListReq)
            .pipe(takeUntil(this.ngUnsubscribe))
            .subscribe({
                next: (response: ClaimListApiResponse<any>) => {
                    if (response.success) {
                        this.mulitTableView = response.data.multiTabView;
                        this.totalRecords = response.data.totalClaimCount;
                        this.claimListData = response.data.claimDataList as ClaimListResponse[];                        
                    } else if (response.message && typeof response.message === 'object' && 'text' in response.message) {
                        this.alertService.error(response.message.text, this.alertService.options);
                    } else {
                        this.alertService.error('Failed to load claims.', this.alertService.options);
                    }
                },
                error: (error: any) => {
                    this.alertService.error('Error loading claims.');
                },
                complete: () => this.loaderService.hide()
            });
    }


    onColumnSelect() {
        this.claimListHeader.forEach(column => {
            column.showHide = this.selectedColumns.some(selected => selected.field === column.field);
        });
        localStorage.setItem('selectedColumns', JSON.stringify(this.selectedColumns));
    }

    onClaimListDateRangeChange(dateRange: { startDate: Date; endDate: Date }): void {
        if (dateRange.startDate && dateRange.endDate) {
            this.claimStartDate = formatDate(dateRange.startDate, 'yyyy-MM-dd', 'en-US');
            this.claimEndDate = formatDate(dateRange.endDate, 'yyyy-MM-dd', 'en-US');
            this.claimListReq.startDate = this.claimStartDate;
            this.claimListReq.endDate = this.claimEndDate;
            this.claimListReq.pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
            this.claimListReq.pageSize = this.pageSize;
            this.claimListData = [];
            this.getClaimList();
        } else {
            this.alertService.error('Please select a valid date range.', this.alertService.options);
        }
    }

    onClaimListSearchData(searchData: {
        searchType: string;
        searchTerm: string;
        startDate: Date | null;
        endDate: Date | null
    }): void {
        if (searchData.startDate && searchData.endDate) {
            this.claimListReq.startDate = formatDate(searchData.startDate, 'yyyy-MM-dd', 'en-US');
            this.claimListReq.endDate = formatDate(searchData.endDate, 'yyyy-MM-dd', 'en-US');
        } else if (searchData.startDate === null || searchData.endDate === null) {
            this.claimListReq.startDate = this.claimStartDate;
            this.claimListReq.endDate = this.claimEndDate;
        } else {
            this.alertService.error('Please select a valid date range.', this.alertService.options);
            return;
        }
        if (searchData.searchType === 'all') {

        } else {
            // Set other request parameters
            this.claimListReq.attributeName = searchData.searchType;
            this.claimListReq.attributeValue = searchData.searchTerm;
            this.claimListReq.pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
            this.claimListReq.pageSize = this.pageSize;


            // Reset previous claim list data and fetch new data
            this.claimListData = [];
            this.getClaimList();
        }

    }


    onClaimListPageChange(event: { pageIndex: number, pageSize: number }): void {
        this.claimListReq.pageNo = event.pageIndex;
        this.claimListReq.pageSize = event.pageSize;
        this.claimListData = [];
        this.getClaimList();
    }

    onTableFetchData(event: any) {
        this.claimListReq.pageNo = event.page;
        this.claimListReq.pageSize = event.pageSize;
        this.getClaimList();
    }


    viewClaimDetails(claimDetail: any, index: number): void {       
        const claimId = claimDetail.id;
        if (claimDetail?.status === "UNDER_REVIEW" && this.authService.getUserRole() === APP_CONSTANT.IFRAME_USER) {
            this.isShowWarn = true;
            return;
        }
        if (claimId) {
            const returnUrl = APP_ROUTE_CONSTANT.CLAIM_DETAILS_URL + '/' + claimId;
            this.router.navigate([returnUrl]);
        } else {
            this.alertService.error('No claim details found.');
        }
    }

    onActionClick(row: any, action: string) {
        alert(`Action: ${action} triggered for Claim Intimation No: ${row.claimIntimationNo}`);
    }

    ngOnDestroy(): void {
        this.ngUnsubscribe.unsubscribe();
        this.notificationSubscription.unsubscribe();
        this.reAssignmentService.removeItem()
    }

    closeModalBox() {
        this.isShowWarn = false;
    }

    onAlertConfirm() {
        this.isShowWarn = false;
    }

    onClaimListAllSearchData(searchTerm: string): void {
        if (searchTerm.trim() !== '' && searchTerm.trim().length > 2) {
            const keysToSearch = ['intimationNumber', 'insurerIdentifier', 'claimStatusText', 'status', 'patientName', 'hospitalName'];
            this.claimListDataForSearch = this.dataService.searchByKeys(this.claimListData, searchTerm, keysToSearch);
        } else {
            this.claimListDataForSearch = [];
        }
    }


    onOpenInNewTab(event: { row: any, index: number }): void {
        const claimId = event.row.id;
        if (event.row?.status === "UNDER_REVIEW" && this.authService.getUserRole() === APP_CONSTANT.IFRAME_USER) {
            this.isShowWarn = true;
            return;
        }
        if (claimId) {
            // Option 1: Navigate to a new route in a new tab
            const url = this.router.serializeUrl(
                this.router.createUrlTree([APP_ROUTE_CONSTANT.CLAIM_DETAILS_URL, event.row.id])
            );
            window.open(url, '_blank');
        } else {
            this.alertService.error('No claim details found.');
        }
    }
}
