import { Component } from '@angular/core';
import { ClaimTariffResponse} from "../../../../core/constants/data_contants";
import {APP_CONSTANT} from "../../../../core/constants/app-contants";
import {TableData} from "../../../../core/models/response/table-data";
import {LoaderService} from "../../../../core/services/loader.service";
import {ActivatedRoute, Router} from "@angular/router";

@Component({
  selector: 'app-edit-tariff',
  templateUrl: './edit-tariff.component.html',
  styleUrl: './edit-tariff.component.css'
})
export class EditTariffComponent {
  // claimListData = ClaimTariffEditResponse;
  // totalRecords = 100;
  // pageNo = APP_CONSTANT.DEFAULT_PAGE_NUMBER;
  // pageSize = 20;
  // tablePagingShowHide = false;
  // isEditable: any;
  // selectedClaim: any;
  // selectedClaimIndex: number | null = null;
  // addNewRowPopUp = false;
  //
  //
  // tariffEditListHeader: TableData[] = [
  //   { field: 'masterCategory', header: 'Master Category', showHide: true, sortable: false, searchable: false, type: 'anchor', tooltip: true, footer: false, input:false, },
  //   { field: 'billLine', header: 'Bill Line Item', showHide: true, sortable: false, searchable: true, type: 'text', tooltip: false, footer: false, input:false, },
  //   { field: 'unit', header: 'Unit', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false, },
  //   { field: 'unitAmount', header: 'Unit Amount', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:true, },
  //   { field: 'totalBillAmount', header: 'Total Bill Amount', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:true },
  //   { field: 'tariffRate', header: 'Tariff Rate', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:true },
  //   { field: 'tariffAmount', header: 'Tariff Amount', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:true },
  //   { field: 'savings', header: 'Savings', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:true },
  //   { field: 'abhiAmount', header: 'ABHI Amount', showHide: true, sortable: false, searchable: false, footer: false, type: 'html', input:true },
  //   { field: 'remarks', header: 'Remarks', showHide: true, sortable: false, searchable: false, footer: false, type: 'html', input:true,},
  //   { field: 'action', header: 'Action', showHide: true, sortable: false, searchable: false, footer: false, type: 'html', input:false,
  //     htmlValue: '<a href="javascript:void(0);" click="editClaim()"><img width="16px" src="../../../../assets/images/edit.svg" alt="refresh" /></a>' },
  // ];
  //
  // constructor(private loaderService: LoaderService, private route: ActivatedRoute, private router: Router,
  // ) {
  // }
  //
  // ngOnInit(): void {
  //
  // }
  //
  // onTableFetchData(event: any) {
  //   this.pageNo = event.page;
  //   this.pageSize = event.pageSize;
  //   //this.getClaimList(this.pageNo, this.pageSize, event.searchTerm, event.sortField, event.sortDirection);
  // }
  // onClaimListPageChange(event: { pageIndex: number, pageSize: number }): void {
  //   this.pageNo = event.pageIndex;
  //   this.pageSize = event.pageSize;
  //   this.claimListData = [];
  //   //this.getClaimList(this.pageNo, this.pageSize);
  // }
  //
  // onActionClick(row: any, action: string) {
  //   alert(`Action: ${action} triggered for Claim Intimation No: ${row.claimIntimationNo}`);
  // }
  //
  // viewClaimDetails(claimDetail: ClaimListResponse, index: number): void {
  //   this.claimListData.forEach(claim => {
  //     if (claim.rowId === index) {
  //       this.selectedClaimIndex = index;
  //       this.isEditable = true;
  //       console.log(claim.rowId);
  //       console.log(this.selectedClaimIndex);
  //     }
  //   });
  //   console.log(index);
  //   this.selectedClaim = { ...claimDetail };
  //
  // }
  //
  // closeNewRowPopUp() {
  //   this.addNewRowPopUp = false;
  // }
  //
  // addRowPopUP() {
  //   this.addNewRowPopUp = true;
  // }
  //
  // ngOnDestroy(): void {
  //
  // }
}
