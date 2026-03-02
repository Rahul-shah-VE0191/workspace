import { Component } from '@angular/core';
import {TableData} from "../../../../core/models/response/table-data";
import {APP_CONSTANT} from "../../../../core/constants/app-contants";
import { ProcessingReportResponse} from "../../../../core/constants/data_contants";

@Component({
  selector: 'app-processing-report',
  templateUrl: './processing-report.component.html',
  styleUrl: './processing-report.component.css'
})
export class ProcessingReportComponent {

  processingReportData = ProcessingReportResponse;
  totalRecords = 100;
  pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
  pageSize = 20;

  processingReportListHeader: TableData[] = [
    { field: 'claimId', header: 'Claim Id', showHide: true, sortable: false, searchable: false, type: 'anchor', tooltip: true, footer: false, input:false,  pattern: ''},
    { field: 'creationDate', header: 'Creation Date', showHide: true, sortable: false, searchable: false, type: 'text', tooltip: true, input:false, footer: false,  pattern: '' },
    { field: 'updatedDate', header: 'Updated Date', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: '' },
    { field: 'status', header: 'Status', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: ''},
    { field: 'pmlResult', header: 'PML Result', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: ''},
    { field: 'billTariffResult', header: 'Bill and Tariff Result', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: ''},
    { field: 'vNeuronResult', header: 'vNeuron Result', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: ''},
    ];



  onTableFetchData(event: any) {
    this.pageNo = event.page;
    this.pageSize = event.pageSize;
    //this.getClaimList(this.pageNo, this.pageSize, event.searchTerm, event.sortField, event.sortDirection);
  }

  onClaimListPageChange(event: { pageIndex: number, pageSize: number }): void {
    this.pageNo = event.pageIndex;
    this.pageSize = event.pageSize;
    this.processingReportData = [];
    //this.getClaimList(this.pageNo, this.pageSize);
  }

}
