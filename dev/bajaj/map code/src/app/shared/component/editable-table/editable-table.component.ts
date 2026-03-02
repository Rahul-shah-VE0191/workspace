import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, Renderer2, ViewChild, } from '@angular/core';
import { INSURER_REMARKS_LIST } from '../../../core/constants/data_contants';
import { ShareClaimdataService } from '../../../core/services/claim/share-claimdata.service';
import { ReAssignmentService } from '../../../core/services/re-assignment/re-assignment.service';
import { AuthService } from '../../../core/services/auth.service';
import { APP_CONSTANT } from '../../../core/constants/app-contants';
import { DataService } from '../../../core/services/claimDetails-Service';
import { ModalConfig } from '../../modals/confirm-modal/confirm-modal.component';
export interface SortOption {
  value: string;
  label: string;
}
@Component({
  selector: 'app-editable-table',
  templateUrl: './editable-table.component.html',
  styleUrl: './editable-table.component.css'
})
export class EditableTableComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() data: any = [];
  @Input() editType: any = '';
  @Input() maxRowId: any;
  @Output() focusOnBillLineItem = new EventEmitter<any>();
  @Output() dataChange = new EventEmitter<any[]>();
  @Output() dataChangepayable = new EventEmitter<any[]>();
  @Output() updatemodifytariff = new EventEmitter<any>();
  @Output() addLineItemData = new EventEmitter<any>();
  @Output() addedAfterDelete = new EventEmitter<any>();
  @Output() rowChanged = new EventEmitter<{ rowIndex: number, field: string, oldValue: any, newValue: any }>();
  @Input() getCheckTableRow: any;
  @ViewChild('tableContainer') tableContainer!: ElementRef;
  uniqueId: any;
  insurerRemarkList = INSURER_REMARKS_LIST;
  sortedData: any[] = [];
  selectedSort: string = '';
  sortDirection: any = '';
  selectedCell = { rowIndex: -1, subRow: -1, columnIndex: -1 };
  options: string[] = ['OTChg.', 'Miscellaneous', 'Discount', 'Less Advance Amount', 'Phaco Charges'];
  filtered: any = new Set([...this.options]);
  showList = false;
  inputValue = '';
  showFilterListId: any;
  showCoverMasterList: boolean = false;
  showCoverMasterId: any;
  sortOptions: SortOption[] = [
    { value: 'master_category', label: 'Bill Line Item' },
    { value: 'insurer_unit', label: 'Unit' },
    { value: 'insurer_unit_amount', label: 'Unit Amount' },
    { value: 'insurer_bill_amount', label: 'Total Bill' },
    { value: 'insurer_tariff_rate', label: 'Tariff Rate' },
    { value: 'insurer_savings', label: 'Savings' },
    { value: 'insurer_tariff_amount', label: 'Tariff Amount' },
    // { value: 'insurer_remarks', label: 'Insurer Remarks' }
  ];
  addedLineItemDelete: {} = {}
  insurerCoverMasterDropdownDefault = [
    { label: "In-patient Hospitalisation Treatment", value: "IPTT" }]
  insurerCoverMasterList: any[] = [];
  APP_CONSTANT = APP_CONSTANT;
  isshowSavetarif: boolean = false;
  draggedIndex: number | null = null;
  customDragText: HTMLElement | null = null;
  mouseMoveListener: (() => void) | null = null;
  isShowWarn: boolean = false;
  alertHeading: string = 'Worng Selected';
  alertTitle: string = 'Please Review Checked Bill Line Item and Moving Category Is Different';
  isaddRow: boolean = false;
  isShowSaveBillLine: any;
  addDataObj: any;
  newAddeddDataRow: any = [];
  isChecked = false;
  isShowConfirm: boolean = false;
  modalConfig: any = {
    title: "Delete Line Item",
    message: `Are you sure you want to delete the selected line item?`,
    confirmText: "Yes, Delete",
    cancelText: "No, Cancel",
    type: "warning",
    showCancelButton: true,
    showConfirmButton: true,
    closeOnConfirm: true,
    closeOnCancel: true,
  };
  private scrollTimeout: any; // for debouncing

  constructor(private eRef: ElementRef,
    public authService: AuthService,
    private renderer: Renderer2,
    public shareClaimdataService: ShareClaimdataService,
    public reAssignmentService: ReAssignmentService,
    private dataService: DataService
  ) {
    this.createCustomDragText();
    this.insurerCoverMasterList = this.dataService.claimData()?.coverList;
    this.insurerCoverMasterList = this.insurerCoverMasterList?.length > 0 ? this.insurerCoverMasterList : this.insurerCoverMasterDropdownDefault;

  }
  ngOnInit() {
    this.data = this.data.map((r: any) => {
      return {
        ...r,
        insurer_bill_line_item: r.insurer_bill_line_item ?? r.bill_line_item,
        insurer_unit: r.insurer_unit ? r.insurer_unit : r.unit,
        insurer_unit_amount: r.insurer_unit_amount ?? r.unit_amount,
        insurer_bill_amount: r.insurer_bill_amount ?? r.total_bill_amount,
        insurer_tariff_rate: r.insurer_tariff_rate ?? r.tariff_rate,
        insurer_tariff_amount: r.insurer_tariff_amount ?? r.tariff_amount,
        insurer_savings: r.insurer_savings ?? r.savings,
        insurer_irdai_payable: r.insurer_irdai_payable ?? r.irdai_payable,
        insurer_line_item_date: r.insurer_line_item_date ? r.insurer_line_item_date : r.line_item_date,
        insurer_cover_master: r.insurer_cover_master ? r.insurer_cover_master : r.cover_master,
      }
    })

    this.uniqueId = `checkbox-${Math.random().toString(36).substr(2, 9)}`;
    this.applySorting();
  }

  ngAfterViewInit() {
    const saved = this.shareClaimdataService.getScroll(this.editType.category);
    if (this.tableContainer?.nativeElement && saved > 0) {
      setTimeout(() => {
        this.tableContainer.nativeElement.scrollTop = saved;
      }, 100);
    }
    this.tableContainer.nativeElement.addEventListener(
      'scroll',
      this.debouncedScroll.bind(this),
      { passive: true } // ✅ Prevents Angular from re-entering zone
    );
  }

  debouncedScroll() {
    clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
      const position = this.tableContainer?.nativeElement?.scrollTop ?? 0;
      this.shareClaimdataService.setScroll(this.editType.category, position);
    }, 150);
  }

  applySorting() {
    this.sortedData = this.shareClaimdataService.sortData([...this.data], this.editType.category);
    const state = this.shareClaimdataService.sortStates.find(s => s.category === this.editType.category);
    if (state) {
      this.selectedSort = state.sortBy;
      this.sortDirection = state.direction;
      this.getSortIcon(state.sortBy);
    }
  }

  onSortChange(column: string) {
    if (this.selectedSort === column) {
      // toggle direction if same column clicked
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';

    } else {
      // new column → reset to asc
      this.selectedSort = column;
      this.sortDirection = 'asc';
    }
    this.shareClaimdataService.setSortState(this.editType.category, this.selectedSort, this.sortDirection);
    this.sortedData = [...this.data].sort((a, b) => {
      const aVal = a[column as keyof any];
      const bVal = b[column as keyof any];
      let compareResult = 0;

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        compareResult = aVal - bVal;
      } else {
        compareResult = String(aVal).localeCompare(String(bVal));
      }

      return this.sortDirection === 'asc' ? compareResult : -compareResult;
    });
  }

  getSortIcon(column: string): string {
    if (this.selectedSort !== column) return '⇅'; // no sort yet
    return this.sortDirection === 'asc' ? '▲' : '▼';
  }

  toggleRowExpansion(rowIndex: number) {
    this.sortedData[rowIndex].isExpanded = !this.sortedData[rowIndex].isExpanded;
    this.updateOriginalData();
  }

  saveRowEdit() {   
    if (this.sortedData.at(-1).isNewRow) {
      const isAddingBillLine = this.checkRowLineItemValid(this.sortedData.at(-1))
      if (!isAddingBillLine) {
        return
      }
    }
    this.addLineItemData.emit(this.saveAddLine());
    const row = this.sortedData.find(item => item.colorLine == false);
    if (row) {
      this.shareClaimdataService.isshowUpdateTariff = false;
    } else {
      this.shareClaimdataService.isshowUpdateTariff = true;
    }
    const filteredData = this.sortedData;
    this.updatemodifytariff.emit(filteredData);
  }

  toggleButton(rowIndex: number, buttonField: 'insurer_irdai_payable' | 'procedure_construct_payable', event: any) {
     const isChecked = event.target.checked;     
    this.sortedData[rowIndex][buttonField] = isChecked;
    this.dataChangepayable.emit(this.sortedData[rowIndex]);
    const checkedLine = this.calculateDependentFields(rowIndex, buttonField);
    if (!checkedLine) {
      this.shareClaimdataService.isshowUpdateTariff = false;
      return
    }
    this.isshowSavetarif = true;
    this.updateOriginalData();
    this.updateAllSyncData();
  }

  selectCell(rowIndex: number, subRow: number, columnIndex: number) {
    this.selectedCell = { rowIndex, subRow, columnIndex };
  }

  onCellChangeCoverMaster(rowIndex: number, field: string, event: any, rowData?: any) {
    this.onCellChange(rowIndex, field, { target: { value: event } }, rowData)
  }

  onCellChange(rowIndex: number, field: string, event: any, rowData?: any) {

    const oldValue = this.sortedData[rowIndex][field as keyof any];
    let newValue = event?.target?.value;

    // Type conversion based on field
    if (['insurer_unit', 'insurer_unit_amount', 'insurer_bill_amount', 'insurer_tariff_rate', 'insurer_savings', 'insurer_tariff_amount'].includes(field)) {
      newValue = parseFloat(newValue) || 0;
    }
    // if (field == 'insurer_tariff_rate') {
    //   const maxTariffRate = newValue > this.sortedData[rowIndex]['insurer_unit_amount' as keyof any];
    //   if (maxTariffRate) {
    //     this.alertHeading = 'Not Acceptable Tariff Rate';
    //     this.alertTitle = 'Tariff Rate no more then Unit Amount'
    //     this.isShowWarn = true;
    //     this.sortedData[rowIndex][field as keyof any] = oldValue - 1;
    //     return
    //   }
    // }

    this.sortedData[rowIndex][field as keyof any] = newValue;
    if (rowData && rowData.isNewRow) {      
      this.addDataObj = this.shareClaimdataService.setTariffRowData(rowData);
    }

    const checkedLine = this.calculateDependentFields(rowIndex, field);
    if (!checkedLine) {
      this.shareClaimdataService.isshowUpdateTariff = false;
      return
    }

    this.updateOriginalData();
    this.dataChange.emit(this.sortedData[rowIndex]);
    if(!this.sortedData[rowIndex].insurer_irdai_payable || !this.sortedData[rowIndex].procedure_construct_payable ){
    this.dataChangepayable.emit(this.sortedData[rowIndex]);
    }  
    this.isshowSavetarif = true;
    this.rowChanged.emit({
      rowIndex,
      field,
      oldValue,
      newValue
    });
    this.updateAllSyncData();

  }

  addNewRow() {
    this.isaddRow = true;
    const isAddingBillLine = this.checkRowLineItemValid(this.sortedData.at(-1))
    if (isAddingBillLine) {
      const newRow: any = {
        row_id: ++this.maxRowId,
        irdai_payable: true,
        master_category: this.editType['category'],
        procedure_construct_payable: true,
        insurer_bill_line_item: '',
        insurer_unit: 1,
        insurer_unit_amount: 0,
        insurer_bill_amount: 0,
        insurer_tariff_rate: 0,
        insurer_savings: 0,
        insurer_tariff_amount: 0,
        // insurer_remarks: '',
        remarks: '',
        isHide: false,
        isNewRow: true,
      };
      this.shareClaimdataService.isshowUpdateTariff = false;
      this.sortedData.push(newRow);
    }

    if (this.addDataObj) {
      this.newAddeddDataRow.push(this.addDataObj);
    }
  }

  deleteRow(rowIndex: number, row: any) {
    this.addedLineItemDelete = { rowIndex: rowIndex, row: row };

    this.modalConfig = {
      title: "Delete Line Item",
      message: `Are you sure you want to delete this row?`,
      confirmText: "Yes, Delete",
      cancelText: "No, Cancel",
      type: "warning",
      showCancelButton: true,
      showConfirmButton: true,
      closeOnConfirm: true,
      closeOnCancel: true,
    };
    this.isShowConfirm = true;
    // if (confirm('Are you sure you want to delete this row?')) {
    //   const rowToDelete = this.sortedData[rowIndex];
    //   const originalIndex = this.data.findIndex((row: any) => row.id === rowToDelete.id);
    //   this.data.splice(originalIndex, 1);
    //   this.sortedData.splice(rowIndex, 1);
    //   const filteredUsers = this.sortedData.filter(row => row.isNewRow == true);
    //   this.addedAfterDelete.emit(row.row_id);
    // }
  }

  checkRowLineItemValid(row: any): boolean {   
    const isInvalid =
      (row.insurer_bill_line_item == null || row.insurer_bill_line_item === '' || row.insurer_unit_amount === 0) ||
      (row.insurer_unit_amount == null || row.insurer_unit_amount === ''|| row.insurer_unit_amount === 0) ||
      (row.insurer_unit == null || row.insurer_unit === '' || row.insurer_unit === 0) ||
      (
        row.isNewRow
        && (row.insurer_tariff_rate == null || row.insurer_tariff_rate === '')
      );

    if (isInvalid) {
      // this.alertHeading = 'CHECK REQUIRED FIELDS';
      // this.alertTitle = 'Please Fill Required Fields';
      // this.isShowWarn = true;
      this.shareClaimdataService.isshowUpdateTariff = false;
      return false
    }
    this.shareClaimdataService.isshowUpdateTariff = true
    return true;
  }



  private updateOriginalData() {
    this.sortedData.forEach(sortedRow => {
      const originalIndex = this.data.findIndex((row: any) => row.id === sortedRow.id);
      if (originalIndex !== -1) {
        this.data[originalIndex] = { ...sortedRow, };
      }
    });
  }

  // getInsurerRemarksLabel(value: string): string {
  //   const labels: { [key: string]: string } = {
  //     'approved': 'Approved',
  //     'pending': 'Pending',
  //     'rejected': 'Rejected',
  //     'under_review': 'Under Review'
  //   };
  //   return labels[value] || value;
  // }

  // getCurrentTimestamp(): string {
  //   return new Date().toLocaleString();
  // }

  focusOnBillLine(data: any) {
    this.focusOnBillLineItem.emit(data);
  }

  truncate(text: string, length: number = 20): string {
    return text.length > length ? text.substring(0, length) + '…' : text;
  }

  // Called whenever user types
  onInput(i: number, key: any, event: Event) {

    const value = (event.target as HTMLInputElement).value;
    this.inputValue = value;          // store current text
    if (value.length > 3) {
      this.showList = true;
      const matches = this.options.filter(o =>
        o.toLowerCase().includes(value.toLowerCase())
      );
      // if no match, allow creating new option
      this.filtered = matches.length ? matches : [value];
    } else {
      this.showList = false;
      this.filtered = [];
    }
    this.sortedData[i][key as keyof any] = value.toUpperCase();
    this.updateOriginalData()
  }

  toggleCoverMasterListBlure(i: number) {
    this.showCoverMasterList = false;
    this.showCoverMasterId = i;
  }

  //   onInputCoverMaster(i: number, key: any, event: Event) {

  //  const value = (event.target as HTMLInputElement).value;
  //     this.inputValue = value;          // store current text
  //     if (value.length > 3) {
  //       this.showCoverMasterList = true;
  //       const matches = this.insurerCoverMasterList.filter(o =>
  //         o.toLowerCase().includes(value.toLowerCase())
  //       );
  //       // if no match, allow creating new option
  //       this.insurerCoverMasterList = matches.length ? matches : [{label: value, value: value}];
  //     } else {
  //       this.showCoverMasterList = false;       
  //     }
  //     this.sortedData[i][key as keyof any] = value;
  //     this.updateOriginalData()
  //   }

  selectOption(i: number, key: any, option: string) {
    if (option) {
      const newItem = option
      //this.options.push(newItem);
      this.sortedData[i][key as keyof any] = option.toUpperCase();
      this.updateOriginalData()

      // this.inputValue = newItem;
    } else {
      this.sortedData[i][key as keyof any] = option.toUpperCase();
      this.updateOriginalData()
    }
    this.showList = false;
    this.updateAllSyncData();
  }


  selectCoverMasterOption(i: number, key: any, option: any) {
    if (option) {
      const newItem = option
      //this.options.push(newItem);
      this.sortedData[i][key as keyof any] = option?.value;
      this.updateOriginalData()

      // this.inputValue = newItem;
    } else {
      this.sortedData[i][key as keyof any] = option?.value;
      this.updateOriginalData()
    }
    this.onCellChangeCoverMaster(i, 'insurer_cover_master', option?.value, this.sortedData[i]);
    this.showCoverMasterList = false;
    this.updateAllSyncData();
  }

  toggleList(i: number) {
    this.showFilterListId = i;
    // this.showList = !this.showList;
    this.filtered = [...this.options];
  }

  toggleCoverMasterList(i: number) {
    this.showCoverMasterId = i;
    this.showCoverMasterList = true;

  }

  toggleListblure(i: number) {
    this.showFilterListId = null;
    this.showList = false;
  }

  toggleCoverMasterblure(i: number) {
    this.showCoverMasterId = null
    this.showCoverMasterList = false
  }

  onEnter(i: number) {
    // this.showFilterListId = null;
    // this.showList = false

    this.sortedData[i]['insurer_bill_line_item' as keyof any] = this.filtered;
    this.updateOriginalData();
    this.showFilterListId = null;
  }

  onEnterCoverMaster(i: number) {
    this.sortedData[i]['insurer_cover_master' as keyof any] = this.filtered;
    this.updateOriginalData();
    this.showCoverMasterId = null;
  }


  private calculateDependentFields(rowIndex: number, changedField: string): boolean {  
    const row = this.sortedData[rowIndex];
    if (changedField === 'insurer_tariff_rate') {
      if (row.insurer_tariff_rate > row.insurer_unit_amount) {
        row.colorLine = false
        return false;  // stop further calculation
      }
    }

    if (changedField === 'insurer_unit_amount') {
      if (row.insurer_unit_amount < row.insurer_tariff_rate) {
        row.colorLine = false
        return false;  // stop further calculation
      }
    }
    switch (changedField) {
      case 'insurer_unit':
        row.insurer_bill_amount = Number((row.insurer_unit || 0) * (row.insurer_unit_amount || 0)).toFixed(2);
        row.insurer_tariff_amount = Number((row.insurer_unit || 0) * (row.insurer_tariff_rate || 0)).toFixed(2);
        row.insurer_savings = Number((row.insurer_bill_amount || 0) - (row.insurer_tariff_amount || 0)).toFixed(2);
        break;

      case 'insurer_unit_amount':
        row.insurer_bill_amount = Number((row.insurer_unit || 0) * (row.insurer_unit_amount || 0)).toFixed(2);
        row.insurer_savings = Number((row.insurer_bill_amount || 0) - (row.insurer_tariff_amount || 0)).toFixed(2);
        break;

      case 'insurer_tariff_rate':
        row.insurer_tariff_amount = Number((row.insurer_unit || 0) * (row.insurer_tariff_rate || 0)).toFixed(2);
        row.insurer_savings = Number((row.insurer_bill_amount || 0) - (row.insurer_tariff_amount || 0)).toFixed(2);
        break;

      case 'insurer_bill_amount':
        row.insurer_savings = Number((row.insurer_bill_amount || 0) - (row.insurer_tariff_amount || 0)).toFixed(2);
        break;

      case 'insurer_tariff_amount':
        row.insurer_savings = Number((row.insurer_bill_amount || 0) - (row.insurer_tariff_amount || 0)).toFixed(2);
        break;


    }

    // Update the original data array
    this.updateOriginalData();
    row.colorLine = true
    return true;
  }

  toggle(event: Event) {
    const input = event.target as HTMLInputElement;
    this.isChecked = input.checked;
  }

  togglecheckBoxReassign(event: any, rowIndex: number, field: string) {
    event.preventDefault();
    const inputEl = event.target as HTMLInputElement;
    this.sortedData[rowIndex][field as keyof any] = inputEl.checked;
    this.updateOriginalData();
    this.dataChange.emit(this.sortedData[rowIndex]);
    this.updatemodifytariff.emit(this.sortedData);
  }


  onDragEnd($event: any) {
    this.shareClaimdataService.isShowDargMasterCatgoryData = false;
    this.shareClaimdataService.notifyEnd();
    // // Remove mouse listener
    if (this.mouseMoveListener) {
      this.mouseMoveListener();
      this.mouseMoveListener = null;
    }
    this.draggedIndex = null;
    this.hideCustomText();
  }


  private createCustomDragText(): void {
    // Create custom drag text element
    this.customDragText = this.renderer.createElement('div');
    // Style the custom drag text
    this.renderer.setStyle(this.customDragText, 'position', 'fixed');
    this.renderer.setStyle(this.customDragText, 'background', '#04080cff');
    this.renderer.setStyle(this.customDragText, 'color', 'white');
    this.renderer.setStyle(this.customDragText, 'padding', '8px 12px');
    this.renderer.setStyle(this.customDragText, 'border-radius', '4px');
    this.renderer.setStyle(this.customDragText, 'font-size', '14px');
    this.renderer.setStyle(this.customDragText, 'z-index', '9999');
    this.renderer.setStyle(this.customDragText, 'pointer-events', 'none');
    this.renderer.setStyle(this.customDragText, 'display', 'none');
    this.renderer.setStyle(this.customDragText, 'box-shadow', '0 2px 8px rgba(0,0,0,0.2)');

    // Add to body
    this.renderer.appendChild(document.body, this.customDragText);
  }

  onDragStart(event: DragEvent, item: any, index: number): void {
    let mapRowId = this.getCheckTableRow.map((s: any) => {
      return s.row_id
    })
    let checkRowIdWithaddedd = mapRowId.length >= 2 ? ('and ' + (mapRowId.length - 1) + ' more') : '';
    const checkRow = mapRowId.includes(item.row_id);
    if (this.getCheckTableRow.length == 0 || checkRow) {
      // Show custom text
      this.shareClaimdataService.isShowDargMasterCatgoryData = true;
      this.shareClaimdataService.isDragSelectdedRow = item;
      this.draggedIndex = index;

      // Hide default drag image
      const emptyImage = new Image();
      if (event.dataTransfer) {
        event.dataTransfer.setDragImage(emptyImage, 0, 0);
        event.dataTransfer.effectAllowed = 'move';
      }
      const customText = `Change Catergory: ${item.insurer_bill_line_item} ${checkRowIdWithaddedd}`;
      this.showCustomText(customText, event.clientX, event.clientY);

      // Track mouse movement
      this.mouseMoveListener = this.renderer.listen('document', 'dragover', (e: DragEvent) => {
        this.updateTextPosition(e.clientX, e.clientY);
      });
    } else {
      this.isShowWarn = true;
    }
  }

  private showCustomText(text: string, x: number, y: number): void {
    if (this.customDragText) {
      this.renderer.setProperty(this.customDragText, 'textContent', text);
      this.renderer.setStyle(this.customDragText, 'display', 'block');
      this.updateTextPosition(x, y);
    }
  }

  hideCustomText(): void {
    if (this.customDragText) {
      this.renderer.setStyle(this.customDragText, 'display', 'none');
    }
  }

  private updateTextPosition(x: number, y: number): void {
    if (this.customDragText) {
      // Position text slightly offset from cursor
      this.renderer.setStyle(this.customDragText, 'left', `${x + 1}px`);
      this.renderer.setStyle(this.customDragText, 'top', `${y - 1}px`);
    }
  }

  closeModalBox() {
    this.alertHeading = '';
    this.alertTitle = ''
    this.isShowWarn = false;
    this.isShowConfirm = false;
  }

  saveAddLine() {
    if ((this.newAddeddDataRow || []).length > 0 && this.addDataObj) {
      this.newAddeddDataRow.push(this.addDataObj)
      return this.newAddeddDataRow;
    }
    else if ((this.newAddeddDataRow || []).length > 0) {
      return this.newAddeddDataRow;
    } else if (this.addDataObj) {
      return [this.addDataObj];
    } else {
      return [];
    }
  }


  updateAllSyncData() {
    setTimeout(() => {
      this.saveRowEdit()
    }, 100);
  }


  ngOnDestroy(): void {
    // this.shareClaimdataService.getScroll(this.editType.category);
    // if (this.tableContainer?.nativeElement) {
    //   this.shareClaimdataService.setScroll(this.editType.category, 0);
    // }
  }

  getItemByValue(value: string) {
    let item = this.insurerCoverMasterList.find(item => item.value === value) || null;
    if (item) {
      return item.label;
    }
    else {
      return ''
    }
  }

  confirmClicked(event: any) {
    if (event?.button?.text == "Cancel") {
      this.isShowConfirm = false;
    }
    if (event?.button?.text == "Confirm") {
      const { rowIndex, row }: any = this.addedLineItemDelete;
      const rowToDelete = this.sortedData[rowIndex];
      const originalIndex = this.data.findIndex((row: any) => row.id === rowToDelete.id);
      this.data.splice(originalIndex, 1);
      this.sortedData.splice(rowIndex, 1);
      const filteredUsers = this.sortedData.filter(row => row.isNewRow == true);
      this.addedAfterDelete.emit(row.row_id);
       this.isShowConfirm = false;
       this.isaddRow = false;       
    }
  }

}