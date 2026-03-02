import {Component, OnInit} from '@angular/core';
import {ClaimSummaryResponse} from "../../../../core/constants/data_contants";
import {APP_CONSTANT} from "../../../../core/constants/app-contants";
import {TableData} from "../../../../core/models/response/table-data";
import {DataService} from "../../../../core/services/claimDetails-Service";
import {SharedService} from '../../../../core/services/shared.service';


interface BillTariffPmlData {
    bill_requested_amount: number;
    tariffAmount: number;
    finalAmount: number;
    savings: number,
}

@Component({
    selector: 'app-claim-summary',
    templateUrl: './claim-summary.component.html',
    styleUrl: './claim-summary.component.css'
})
export class ClaimSummaryComponent implements OnInit {

    claimSummaryData = ClaimSummaryResponse;
    pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
    pageSize = 20;
    currentDate: any;
    totalRecords = 100;
    selectedColumns: TableData[] = [];
    claimDetails: any;

    // pmlTariffMergedData: any;

    pmlTariffMergedData: BillTariffPmlData[] = [];
    totalBillRequestedAmount: number = 0;
    totalTariffAmount: number = 0;
    totalSavings: number = 0;
    totalPolicyApprovedAmount: number = 0;
    tablePagingShowHide = false;

    claimListHeader: TableData[] = [
        {
            field: 'category_name',
            header: 'Name',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'anchor',
            tooltip: true,
            footer: true,
            input: false,
            pattern: '',
            style: 'min-width: 250px;'
        },
        {
            field: 'bill_requested_amount',
            header: 'Bill Amount',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'text',
            footer: true,
            input: false,
            currency: true,
            pattern: '',
            style: 'min-width: 180px;'
        },
        {
            field: 'tariffAmount',
            header: 'Tariff Amount',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'text',
            footer: true,
            input: false,
            currency: true,
            pattern: '',
             style: 'min-width: 180px;'
        },
        {
            field: 'finalAmount',
            header: 'Policy Approved Amount',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'text',
            footer: true,
            input: false,
            currency: true,
            pattern: '',
             style: 'min-width: 180px;'
        },
        {
            field: 'savings',
            header: 'Savings',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'text',
            footer: true,
            input: false,
            currency: true,
            pattern: '',
             style: 'min-width: 180px;'
        },
        {
            field: 'remarks',
            header: 'Remarks',
            showHide: true,
            sortable: false,
            searchable: false,
            type: 'text',
            footer: true,
            input: false,
            pattern: '',
            style: 'width: 20%;'
        },
    ];

    footerData = {
        category_name: 'Total',
        bill_requested_amount: 0,
        tariffAmount: 0,
        finalAmount: 0,
        savings: 0,
        remark: '',
    };
    roundAmount!: (value: number) => number;
    constructor(private dataService: DataService,     
        private sharedservice: SharedService) {
    }

    ngOnInit(): void {
        this.roundAmount = this.sharedservice.roundAmount;
        this.dataService.getClaimDetailsData().subscribe(data => {
            if (data) {
                this.claimDetails = data;
                this.pmlTariffMergedData = data.tariffPmlDataMerged.billTariffPmlAmountList;               
            }
            this.tableTdTotalshow();
        });

    }

    tableTdTotalshow() {
        if (this.pmlTariffMergedData && this.pmlTariffMergedData.length > 0) {
            this.totalBillRequestedAmount = this.pmlTariffMergedData.reduce((total, item) => {
                return total + (item.bill_requested_amount || 0);
            }, 0);
            this.totalTariffAmount = this.pmlTariffMergedData.reduce((total, item) => {
                return total + (item.tariffAmount || 0);
            }, 0);
            this.totalPolicyApprovedAmount = this.pmlTariffMergedData.reduce((total, item) => {
                return total + (item.finalAmount || 0);
            }, 0);
            this.totalSavings = this.pmlTariffMergedData.reduce((total, item) => {
                return total + (item.savings || 0);
            }, 0);

            this.footerData.bill_requested_amount = this.totalBillRequestedAmount;
            this.footerData.tariffAmount = this.totalTariffAmount;
            this.footerData.finalAmount = this.totalPolicyApprovedAmount;
            this.footerData.savings = this.totalSavings;
        }
    }


    onActionClick() {
        alert('hi');
    }

    onTableFetchData(event: any) {
        this.pageNo = event.page;
        this.pageSize = event.pageSize;
    }

    onClaimListPageChange(event: { pageIndex: number, pageSize: number }): void {
        this.pageNo = event.pageIndex;
        this.pageSize = event.pageSize;
        this.dataService.updatePageData({pageIndex: this.pageNo, pageSize: this.pageSize});
    }

    getVneuronRemarks() {
        if (this.claimDetails && this.claimDetails.vneuronDecision === "QUERY" && this.claimDetails.vneuronResponseDTO) {
            if (this.claimDetails.vneuronResponseDTO.queryType === "Information") {
                const evidence = this.claimDetails.vneuronResponseDTO.infoNotFound.find((item: {
                    evidence: any;
                }) => item.evidence)?.evidence || [];
                return evidence.length > 0 ? `${this.claimDetails.vneuronRemarks}: ${evidence.join(", ")}` : `${this.claimDetails.vneuronRemarks}: ${evidence}`;
            } else {
                const documents = this.claimDetails.vneuronResponseDTO.docsNotFound.find((item: {
                    document: any;
                }) => item.document)?.document || [];
                return documents.length > 0 ? `${this.claimDetails.vneuronRemarks}: ${documents.join(", ")}` : `${this.claimDetails.vneuronRemarks}: ${documents}`;
            }
        } else {
            return this.claimDetails.vneuronDecision === 'ACCEPTED'
                ? 'Accepted' : (this.claimDetails.vneuronRemarks ? this.claimDetails.vneuronRemarks : "Pending");
        }
    }


    getRemarks(remarks: string) {
        let remarksData: any = []
        if (remarks == 'QUERY') {
            remarksData = this.claimDetails?.queriesRemarks?.map((item: any) => (item?.queryRemark));
        }
        else if (remarks == 'REJECTED') {
            remarksData = this.claimDetails?.rejectionRemarks?.map((item: any) => (item?.denialRemarks));
        } else {
            remarksData = this.claimDetails?.authorizationRemarks?.map((item: any) => (item?.authorizationDescription));
        }
        return remarksData;
    }

}
