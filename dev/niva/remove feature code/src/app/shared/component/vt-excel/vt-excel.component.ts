import { Component, Input, OnInit } from '@angular/core';
import * as XLSX from 'xlsx';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { MASTER_CATEGORY_LIST } from '../../../core/constants/data_contants';
@Component({
  selector: 'app-vt-excel',
  templateUrl: './vt-excel.component.html',
  styleUrl: './vt-excel.component.css'
})
export class VtExcelComponent  implements OnInit {
    @Input() claimNumber: any;
    @Input() claimBillLineItemList: any;
  private gridApi!: GridApi;
categories: string[] = MASTER_CATEGORY_LIST;
// keep original data safe
originalRowData: any[] = [];
pinnedBottomRowData: any[] = [];
// selected categories
selectedCategories = new Set<string>();
  // Column Definitions
  columnDefs: ColDef[] = [
     { field: 'master_category', headerName: 'Master Category', sortable: true, filter: true, width: 700 },
    { field: 'bill_line_item', headerName: 'Bill Line Item', sortable: true, filter: true, width: 800 },
    { field: 'insurer_unit', headerName: 'Unit', sortable: true, filter: true, width: 300 },
    { field: 'insurer_unit_amount', headerName: 'Unit Amount', sortable: true, filter: true, width: 500 },
    { field: 'insurer_bill_amount', headerName: 'Total Bill', sortable: true, filter: true, width: 400 },
    { field: 'insurer_tariff_rate', headerName: 'Tariff Rate', sortable: true, filter: true, width: 400 },
    { field: 'insurer_savings', headerName: 'Savings', sortable: true, filter: true, width: 400 },
    { field: 'insurer_tariff_amount', headerName: 'Tariff Amount', sortable: true, filter: true, width: 500 },
    {
      headerName: 'Total',
      valueGetter: p => (p.data.insurer_unit || 1) * (p.data.insurer_unit_amount|| 0),
      width: 400,
       headerStyle: { fontWeight: 'bold' }
    }
  ];

calculateTotals() {
  const totals = {
    master_category: 'TOTAL',
    insurer_unit: 0,
    insurer_unit_amount: 0,
    insurer_bill_amount: 0,
    insurer_tariff_amount: 0,
    insurer_savings: 0,
    Total: 0
  };

  this.rowData.forEach((row:any) => {
    totals.insurer_unit += Number(row.insurer_unit) || 0;
    totals.insurer_unit_amount += Number(row.insurer_unit_amount) || 0;
    totals.insurer_bill_amount += Number(row.insurer_bill_amount) || 0;
    totals.insurer_tariff_amount += Number(row.insurer_tariff_amount) || 0;
    totals.insurer_savings += Number(row.insurer_savings) || 0;
    totals.Total +=
      (Number(row.insurer_unit) || 1) *
      (Number(row.insurer_unit_amount) || 0);
  });

  this.pinnedBottomRowData = [totals];
}


  // Row Data
  rowData :any= [];
  
  ngOnInit(): void {   
   this.originalRowData  = this.claimBillLineItemList.map((r: any) => {
            return {
                ...r,
                bill_line_item: r.bill_line_item ?? '',
                insurer_unit: r.insurer_unit ? r.insurer_unit : r.unit,
                insurer_unit_amount: r.insurer_unit_amount ?? r.unit_amount,
                insurer_bill_amount: r.insurer_bill_amount ?? r.total_bill_amount,
                insurer_tariff_rate: r.insurer_tariff_rate ?? r.tariff_rate,
                insurer_tariff_amount: r.insurer_tariff_amount ?? r.tariff_amount,
                insurer_savings: r.insurer_savings ?? r.savings,
                insurer_irdai_payable: r.insurer_irdai_payable ?? r.irdai_payable,
                insurer_line_item_date: r.insurer_line_item_date ? r.insurer_line_item_date : r.line_item_date,
                master_category: r.master_category ? r.master_category : r.master_category,
            }
        })

        this.rowData = [...this.originalRowData];
       this.onCellValueChanged()
  }

  // Default Column Definition
  defaultColDef: ColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    editable: true
  };

  // Grid Options
  paginationPageSize = 20;
  pagination = true;

  // Grid Ready Event
  onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
    params.api.sizeColumnsToFit();
  }

  // Export to Excel
  exportToExcel() {
    const rowData: any[] = [];
    this.gridApi.forEachNode(node => rowData.push(node.data));

    const worksheet = XLSX.utils.json_to_sheet(rowData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    
    const fileName = `grid-export-${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  }

  // Export to CSV (using ag-Grid built-in)
  exportToCSV() {
    this.gridApi.exportDataAsCsv({
      fileName: `grid-export-${new Date().getTime()}.csv`
    });
  }

  // Add new row
  addRow() {
    const newRow = {
      id: this.rowData.length + 1,
     bill_line_item: '',
     insurer_unit: '',
     insurer_unit_amount: 0,
     insurer_bill_amount: 0,
     insurer_tariff_rate: 0,
     insurer_savings: 0,
     insurer_tariff_amount: 0
    };
    this.rowData = [...this.rowData, newRow];
    this.calculateTotals();
  }

  // Delete selected rows
  deleteSelectedRows() {
    const selectedRows = this.gridApi.getSelectedRows();
    this.rowData = this.rowData.filter((row:any) => !selectedRows.includes(row));
     this.calculateTotals();
  }


  onCategoryChange(category: string, event: any) {
  if (event.target.checked) {
    this.selectedCategories.add(category);
  } else {
    this.selectedCategories.delete(category);
  }
  this.applyCategoryFilter();
}

applyCategoryFilter() {
  if (this.selectedCategories.size === 0) {
    this.rowData = [...this.originalRowData];
    this.calculateTotals();
    return;
  }

  this.rowData = this.originalRowData.filter(row =>
    this.selectedCategories.has(row.master_category)
  );
  this.calculateTotals();
}

clearCategoryFilter() {
  this.selectedCategories.clear();
  this.rowData = [...this.originalRowData];
}

onCellValueChanged() {  
  this.calculateTotals();
}
}