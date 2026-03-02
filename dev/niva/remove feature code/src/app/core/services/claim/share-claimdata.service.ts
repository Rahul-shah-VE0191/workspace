import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { TariffDataResponse } from '../../models/claimDetails/tariffData-response';
import { AuthService } from '../auth.service';
import { APP_CONSTANT } from '../../constants/app-contants';

export interface SortConfig {
  category: string;
  sortBy: string;
  direction: 'asc' | 'desc';
}
@Injectable({
  providedIn: 'root'
})
export class ShareClaimdataService {
  private dragEndSource = new Subject<any>();
  dragEnd$ = this.dragEndSource.asObservable();
  claimEditPage: any;
  isUserPerform: boolean = true;
  isshowUpdateTariff: boolean = false;
  isShowDargMasterCatgoryData: boolean = false;
  isDragSelectdedRow: any = {};
  reviewData: any = {};
  private scrollPositions: Record<string, number> = {};
  shortTableByCategory: any = {};

  constructor( public authService: AuthService,) { }

  notifyEnd(data?: any) {
    this.dragEndSource.next(data);
  }


  setTariffRowData(data: any) {
    const obj: any = {};
    obj.row_id = data?.row_id;
    obj.bill_line_item = data['bill_line_item'];
    obj.master_category = data.master_category;
    obj.unit = parseInt(data['insurer_unit'], 10);
    obj.unit_amount = parseInt(data['insurer_unit_amount'], 10);
    obj.tariff_rate = parseInt(data['insurer_tariff_rate'], 10);
    obj.allowed_units_by_proc_construct = obj.unit;
    obj.irdai_payable = data['insurer_irdai_payable'];
    obj.edit_remarks = data['insurer_remarks'];
    obj.insurer_remarks = data['insurer_remarks'];
    obj.level2CategoryName = '';
    obj.total_bill_amount = obj.unit * obj.unit_amount;
    const deduction = this.getDeduction(obj);
    obj.tariff_rate_for_additional_room_type = obj.tariff_rate;
    obj.cost_depends_on_room_type = false;
    obj.tariff_amount = obj.unit * obj.tariff_rate;
    obj.tariff_amount_actual = obj.tariff_amount;
    obj.admissible_amount = obj.total_bill_amount - deduction;
    obj.tariff_application_reference_text = obj.bill_line_item.toUpperCase();
    obj.procedure_construct_payable = data['procedure_construct_payable'];
    obj.procedure_construct_payable_text = "Payable by Procedure Construct";
    obj.color = "#ffffff";
    obj.savings = (data.insurer_savings || data.savings) || 0;
    obj.savingsAfterModification = obj.deduction;
    obj.admissible_amount_without_procedure_construct = obj.tariff_amount; // ToDO: We will handle this later.
    obj.deleted = false;
    obj.isAdded = true;
    obj.insurer_cover_master = data['insurer_cover_master'];
    obj.line_item_date = data['insurer_line_item_date'] ?? data['line_item_date'];
    obj.remarks = this.getBillLineItemRemarks(data);
    return obj;
  }

  private getBillLineItemRemarks(tariffDataResponse: TariffDataResponse) {
    let remarks: string = "";
    if (!tariffDataResponse.insurer_irdai_payable) {
      remarks = `NME deduction of Rs. ${tariffDataResponse.insurer_bill_amount} deducted for ${tariffDataResponse.bill_line_item}`;
    } else if (tariffDataResponse.insurer_bill_amount > tariffDataResponse.insurer_tariff_amount) {
      remarks = `As per agreed Tariff Rs ${tariffDataResponse.insurer_bill_amount - tariffDataResponse.insurer_tariff_amount} has been deducted against the charges of ${tariffDataResponse.bill_line_item} of Rs ${tariffDataResponse.insurer_bill_amount}`;
    }

    return remarks;
  }

  getDeduction(tariffRowData: TariffDataResponse) {
    let tariffDifference = Math.max(0, tariffRowData.unit_amount - tariffRowData.tariff_rate);
    let notAllowedUnits = Math.max(0, tariffRowData.unit - tariffRowData.allowed_units_by_proc_construct);
    let irdaiSavings = 0;
    let pcDeduction = 0;
    let tariffSavings = 0;
    if (!tariffRowData.irdai_payable) {
      irdaiSavings = tariffRowData.unit * tariffRowData.unit_amount;
    } else {
      if (notAllowedUnits > 0) {
        pcDeduction = notAllowedUnits * tariffRowData.unit_amount;
      }
      // To calculate the tariff savings
      if (tariffDifference > 0) {
        tariffSavings = tariffDifference * Math.max(0, tariffRowData.unit - notAllowedUnits);
      }
    }
    return irdaiSavings + pcDeduction + tariffSavings;
  }


  setSortTableByCategory(category: any) {
    this.shortTableByCategory = category;
  }
   sortStates: { category: string; sortBy: string; direction: 'asc' | 'desc' }[] = [];

  // store or update sort state
  setSortState(category: string, sortBy: string, direction: 'asc' | 'desc') {
    const existing = this.sortStates.find(s => s.category === category);
    if (existing) {
      existing.sortBy = sortBy;
      existing.direction = direction;
    } else {
      this.sortStates.push({ category, sortBy, direction });
    }
  }

  // get sort state for a category
  getSortState(category: string) {
    return this.sortStates.find(s => s.category === category);
  }

  // apply sort to given data array
  sortData<T extends Record<string, any>>(data: T[], category: string): T[] {
    const state = this.getSortState(category);
    if (!state) return data;

    const { sortBy, direction } = state;

    return [...data].sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      let compareResult = 0;

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        compareResult = aVal - bVal;
      } else {
        compareResult = String(aVal).localeCompare(String(bVal));
      }

      return direction === 'asc' ? compareResult : -compareResult;
    });
  }

  getUniqueValues<T>(data: T[], key: keyof T): any[] {
  const uniqueMap = new Map<any, T>();

  data.forEach(item => {
    const keyValue = item[key];
    if (!uniqueMap.has(keyValue)) {
      uniqueMap.set(keyValue, item);
    }
  });

  return Array.from(uniqueMap.values());
}


  setScroll(key: string, position: number): void {
      this.scrollPositions[key] = position;
  }

   getScroll(key: string): number {
    return this.scrollPositions[key] || 0;
  }

   clearScroll(key?: string): void {
    if (key) {
      delete this.scrollPositions[key];
    } else {
      this.scrollPositions = {};
    }
  }

isButtonDisabled(): boolean {
    const isUserPerform = this.isUserPerform;
    const isEditor = this.authService.hasRole([APP_CONSTANT.USER_ROLE_EDITOR]);
    const isAdmin = this.authService.hasRole([APP_CONSTANT.USER_ROLE_ADMIN]);

    // Highest priority: user perform false → disable
    if (!isUserPerform) return true;

    // Admin always enabled
    if (isAdmin) return false;

    // Editor disabled
    if (isEditor) return true;

    // Everyone else enabled
    return false;
  }

}
