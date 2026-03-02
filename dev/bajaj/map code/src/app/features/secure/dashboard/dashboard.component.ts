import { Component } from '@angular/core';
import {TableData} from "../../../core/models/response/table-data";

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  hospitalClaimListData= [];

  tablePagingShowHide = false;

  claimListHeader: TableData[] = [
    { field: 'hospitalName', header: 'Hospital Name', showHide: true, sortable: false, searchable: false, type: 'anchor', tooltip: true, footer: false, input:false,  pattern: ''},
    { field: 'totalClaims', header: 'Total Claims', showHide: true, sortable: false, searchable: false, type: 'text', tooltip: true, footer: false, input:false,  pattern: ''},
    { field: 'amount', header: 'Amount', showHide: true, sortable: false, searchable: false, footer: false, type: 'text', input:false,  pattern: ''},
  ];
}
