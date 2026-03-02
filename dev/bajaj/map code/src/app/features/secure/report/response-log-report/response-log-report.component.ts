import { Component } from '@angular/core';
import {ProcessingReportResponse, ResponseLogReprtResponse} from "../../../../core/constants/data_contants";
import {APP_CONSTANT} from "../../../../core/constants/app-contants";
import {TableData} from "../../../../core/models/response/table-data";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {AlertService} from "../../../../core/services/alert.service";
import {MatTableDataSource} from "@angular/material/table";

@Component({
  selector: 'app-response-log-report',
  templateUrl: './response-log-report.component.html',
  styleUrl: './response-log-report.component.css'
})
export class ResponseLogReportComponent {
  responseLogReportData = ResponseLogReprtResponse;
  totalRecords = 100;
  pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
  pageSize = 20;

  responseLogReportListHeader: TableData[] = [
    { field: 'creationDate', header: 'Creation Date', showHide: true, sortable: false, searchable: false, type: 'anchor', tooltip: true, footer: false, input:false,  pattern: ''},
    { field: 'updatedDate', header: 'Updated Date', showHide: true, sortable: false, searchable: false, type: 'text', tooltip: true, input:false, footer: false,  pattern: '' },
    { field: 'request', header: 'Request', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: '' },
    { field: 'response', header: 'Response', showHide: true, sortable: false, searchable: false, footer: false, type: 'html', popUp:true,
      htmlValue: '',  pattern: ''},
    { field: 'status', header: 'Status', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: ''},
  ];


  constructor(private formBuilder: FormBuilder,
  ) { }

  responseSearchForm: FormGroup = new FormGroup({
    searchType: new FormControl('', [Validators.required]),
    searchTerm: new FormControl('', [Validators.required]),
    searchCheck: new FormControl('', [Validators.required]),
  });


  onTableFetchData(event: any) {
    this.pageNo = event.page;
    this.pageSize = event.pageSize;
    //this.getClaimList(this.pageNo, this.pageSize, event.searchTerm, event.sortField, event.sortDirection);
  }

  onClaimListPageChange(event: { pageIndex: number, pageSize: number }): void {
    this.pageNo = event.pageIndex;
    this.pageSize = event.pageSize;
    this.responseLogReportData = [];
    //this.getClaimList(this.pageNo, this.pageSize);
  }

  submitPolicyInfo(): void {
  }

}
