import {Injectable} from '@angular/core';
import {TariffDataResponse} from "../models/claimDetails/tariffData-response";
import {GroupedLineItemData} from "../models/claimDetails/GroupedLineItemData";
import {APP_CONSTANT} from "../constants/app-contants";
import { Annotation } from '../models/claimDetails/annotation.response';

@Injectable({
    providedIn: 'root'
})
export class BillTariffService {
  private scrollPositions: Record<string, number> = {};
    constructor() {
    }

    async setAmountComponents(tariffDataResponse: TariffDataResponse) {
        const unit_considered = tariffDataResponse.insurer_unit || tariffDataResponse.unit;
        const unit_amount_considered = tariffDataResponse.insurer_unit_amount || tariffDataResponse.unit_amount;
        const tariff_unit_amount_considered = tariffDataResponse.insurer_tariff_rate || tariffDataResponse.tariff_rate;
        const irdai_payable_considered = tariffDataResponse.irdai_payable;
        const tariff_allowed_units_considered = irdai_payable_considered ? unit_considered : 0;

        tariffDataResponse.insurer_tariff_amount = tariff_unit_amount_considered * tariff_allowed_units_considered;
        tariffDataResponse.insurer_admissible_amount = tariff_unit_amount_considered * tariff_allowed_units_considered;
        tariffDataResponse.insurer_unit = unit_considered;
        tariffDataResponse.insurer_unit_amount = unit_amount_considered;
        tariffDataResponse.insurer_bill_amount = unit_considered * unit_amount_considered;
        tariffDataResponse.insurer_savings = tariffDataResponse.insurer_bill_amount - tariffDataResponse.insurer_admissible_amount;
        tariffDataResponse.insurer_tariff_rate = tariff_unit_amount_considered;
        tariffDataResponse.insurer_irdai_payable = irdai_payable_considered;
        tariffDataResponse.remarks = this.getBillLineItemRemarks(tariffDataResponse);
        tariffDataResponse.procedure_construct_savings = 0;
        tariffDataResponse.allowed_units_by_proc_construct = tariff_allowed_units_considered;
        tariffDataResponse.allowed_quantity_by_construct = tariff_allowed_units_considered;
        // console.log("checkpoint4- " + JSON.stringify(tariffDataResponse, null, 2));
        return tariffDataResponse;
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

    isTariffRowValuesValid(tariffDataResponse: TariffDataResponse): boolean {
        return tariffDataResponse.insurer_unit > 0 && tariffDataResponse.insurer_unit !== null
            && tariffDataResponse.insurer_unit_amount > 0 && tariffDataResponse.insurer_unit_amount !== null
            && tariffDataResponse.insurer_tariff_rate > 0 && tariffDataResponse.insurer_tariff_rate !== null;
    }

    getOrderedLineItems(tariffDataList: TariffDataResponse[]): GroupedLineItemData[] {
        const groupedData: Map<string, TariffDataResponse[]> = new Map<string, TariffDataResponse[]>();
        const groupedDataOrdered: GroupedLineItemData[] = [];
        if (tariffDataList && tariffDataList.length > 0) {
            tariffDataList.forEach((item: TariffDataResponse) => {
                if (!groupedData.has(item.master_category)) {
                    groupedData.set(item.master_category, []);
                }
                item.insurer_unit_actual = item.insurer_unit;
                item.insurer_amount_actual = item.insurer_amount;
                item.irdai_payable_actual = item.irdai_payable;
                groupedData.get(item.master_category)?.push(item);
            });

            const predefinedOrder = APP_CONSTANT.DEFAULT_CATEGORY_ORDER_NIVA;

            // Now we need add data based on the order defined above
            predefinedOrder.forEach((category) => {
                if (groupedData.has(category)) {
                    groupedDataOrdered.push({category, values: groupedData.get(category) || []});
                    groupedData.delete(category);
                }
            });

            // Now add the remaining data
            groupedData.forEach((data, category) => {
                groupedDataOrdered.push({category, values: data});
            });
        }

        return groupedDataOrdered;
    }

    getAnnotationFromCoordinates(tariffData: TariffDataResponse, isBill: boolean, billWidth: number, billHeight: number,
                                 socAnhWidth: number, socAnhHeight: number) {
        const pageWidth = isBill ? billWidth : socAnhWidth;
        const pageHeight = isBill ? billHeight : socAnhHeight;
        const pageNumber = isBill ? tariffData.bill_line_item_coordinates.page_number : tariffData.page_number;
        const transformedX = (isBill ? tariffData.bill_line_item_coordinates.left : tariffData.line_item_coordinates.left) * pageWidth;
        const transformedY = (isBill ? tariffData.bill_line_item_coordinates.top : tariffData.line_item_coordinates.top) * pageHeight;
        const width = isBill ? (tariffData.bill_line_item_coordinates.right - tariffData.bill_line_item_coordinates.left) :
            tariffData.line_item_coordinates.width;
        const height = isBill ? (tariffData.bill_line_item_coordinates.bottom - tariffData.bill_line_item_coordinates.top) :
            tariffData.line_item_coordinates.height;
        const transformedWidth = width * pageWidth;
        const transformedHeight = height * pageHeight;

        return {
            x: transformedX,
            y: transformedY,
            pageIndex: pageNumber,
            height: transformedHeight,
            width: transformedWidth,
            pageHeight: pageHeight,
            pageWidth: pageWidth,
            name: tariffData.bill_line_item
        };
    }

    transformAnnotationCoordinates(coordinates: Annotation, canvasWidth: number, canvasHeight: number): Annotation | null {
        if (!coordinates) return null;

        const { x, y, width, height, left, top, right, bottom, pageIndex, page_number } = coordinates;

        let transformedCoordinates: Annotation | null = null;

        if (typeof x === 'number' && typeof y === 'number' && typeof width === 'number' && typeof height === 'number') {
            transformedCoordinates = {
                x,
                y: canvasHeight - (y + height),
                width,
                height,
                pageIndex: (pageIndex ?? 0) + 1
            };
        } else if (typeof left === 'number' && typeof top === 'number' && typeof right === 'number' && typeof bottom === 'number') {
            transformedCoordinates = {
                x: left * canvasWidth,
                y: top * canvasHeight,
                width: (right - left) * canvasWidth,
                height: (bottom - top) * canvasHeight,
                pageIndex: page_number ?? 0
            };
        } else if (typeof left === 'number' && typeof top === 'number' && typeof width === 'number' && typeof height === 'number') {
            transformedCoordinates = {
                x: left * canvasWidth,
                y: top * canvasHeight,
                width: width * canvasWidth,
                height: height * canvasHeight,
                pageIndex: page_number ?? 0
            };
        }

        return transformedCoordinates;
    }


      // Save scroll value
  setScroll(key: string, value: number) {    
    this.scrollPositions[key] = value;
  }

  // Get scroll value
  getScroll(key: string): number {
    return this.scrollPositions[key] ?? 0;
  }

  // Clear scroll value
  clearScroll(key: string) {
    delete this.scrollPositions[key];
  }

}
