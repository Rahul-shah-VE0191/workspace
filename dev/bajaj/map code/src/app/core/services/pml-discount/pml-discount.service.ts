import { Injectable } from '@angular/core';
import { BillTariffPmlAmountListResponse } from '../../models/claimDetails/billTariffPmlAmountList-response';

@Injectable({
  providedIn: 'root'
})
export class PmlDiscountService {

  constructor() { }
  /**
   * Apply the sequence of discount calculations to a list of categories
   */
  applyDiscounts(categories:BillTariffPmlAmountListResponse[]) {
    return categories?.map((cat:any) => {
      const tariff = cat.tariffAmount ?? 0;
      const mou = cat.mou ?? 0;
      const prop = cat.proportionalDiscount ?? 0;
      const copay = cat.copay ?? 0;

    // Step 1 — MOU discount
      const afterMou = this.applyPercentCut(tariff, mou);    
      // Step 2 — Proportional discount
      const afterProp = this.applyPercentCut(afterMou, prop);

      // Step 3 — Copay
      const afterCopay = this.applyPercentCut(afterProp, copay);

      // Step 4 — Final amount
      const finalAmt = afterCopay;

      // Update category
      const updatedCategory: BillTariffPmlAmountListResponse = {
        ...cat,
        amountAfterMou: this.round(afterMou),
        amountAfterRoomProportionalDiscount: this.round(afterProp),
        amount_after_copay: this.round(afterCopay),
        finalAmount: this.round(finalAmt),
        mouAmountApplied: this.round(mou)
      };

      // Apply same logic to items
      updatedCategory.billItemList = cat.billItemList?.map((item:any) => this.applyItemDiscounts(item)) ?? [];

      return updatedCategory;
    });
  }

  /**
   * Apply sequential discount logic to each bill item
   */
  private applyItemDiscounts(item: any) {
    const base = item.actual_amount ?? 0;
    const mou = item.mou_discount ?? 0;
    const prop = item.room_proportional_discount ?? 0;
    const copay = item.copay ?? 0;

    // Step 1
    const afterMou = this.applyPercentCut(base, mou);

    // Step 2
    const afterProp = this.applyPercentCut(afterMou, prop);

    // Step 3
    const afterCopay = this.applyPercentCut(afterProp, copay);

    // Step 4
    const finalAmt = afterCopay;

    return {
      ...item,
      amount_after_mou_discount: this.round(afterMou),
      amount_after_room_proportional_discount: this.round(afterProp),
      amount_after_copay: this.round(afterCopay),
      final_amount_after_drop: this.round(finalAmt),
      roomProportionalDiscountApplied: this.round(prop),
    };
  }

  /**
   * Generic percentage cut helper
   */
  private applyPercentCut(amount: number, percent: number): number {
    if (!percent || percent === 0) return amount;
    return amount - (amount * percent) / 100;
  }

  /**
   * Round to 2 decimals (for currency)
   */
  private round(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }


  applyRoomProportionalDiscount(masterData :any,discountValue: number) {
  const updatedData = masterData.map((category:any) => {
    return {
      ...category,
      billItemList: category.billItemList.map((item:any) => {
        return {
          ...item,
          room_proportional_discount: discountValue,  // set static
          roomProportionalDiscountApplied: discountValue, // set static
        };
         
      })       
    };
  });
  return updatedData;
}
}




