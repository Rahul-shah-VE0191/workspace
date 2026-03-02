import {Component, OnDestroy, OnInit} from '@angular/core';
import {ClaimBillResponse, claimListDataResponse} from "../../../../core/constants/data_contants";
import {APP_CONSTANT} from "../../../../core/constants/app-contants";
import {LoaderService} from "../../../../core/services/loader.service";
import {ActivatedRoute, Router} from "@angular/router";
import {TableData} from "../../../../core/models/response/table-data";

@Component({
  selector: 'app-bills',
  templateUrl: './bills.component.html',
  styleUrl: './bills.component.css'
})
export class BillsComponent implements OnInit, OnDestroy{
  claimListData = ClaimBillResponse;
  totalRecords = 100;
  pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
  pageSize = 20;
  tablePagingShowHide = false;

  claimListHeader: TableData[] = [
    { field: 'category', header: 'Category', showHide: true, sortable: false, searchable: false, type: 'anchor', tooltip: true, footer: false, input:false, pattern: ''},
    { field: 'name', header: 'Name', showHide: true, sortable: false, searchable: false, type: 'text', tooltip: false, footer: false, input:false, pattern: '' },
    { field: 'rate', header: 'Rate', showHide: true, sortable: false, searchable: false, type: 'text', tooltip: false, footer: false, input:false,  pattern: ''},
    { field: 'quantity', header: 'Quantity', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: '' },
    { field: 'amount', header: 'Amount', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: ''},
  ];

  constructor(private loaderService: LoaderService, private route: ActivatedRoute, private router: Router,
              ) {
  }

  ngOnInit(): void {

  }

  onTableFetchData(event: any) {
    this.pageNo = event.page;
    this.pageSize = event.pageSize;
    //this.getClaimList(this.pageNo, this.pageSize, event.searchTerm, event.sortField, event.sortDirection);
  }
  onClaimListPageChange(event: { pageIndex: number, pageSize: number }): void {
    this.pageNo = event.pageIndex;
    this.pageSize = event.pageSize;
    this.claimListData = [];
    //this.getClaimList(this.pageNo, this.pageSize);
  }

  ngOnDestroy(): void {

  }


}
