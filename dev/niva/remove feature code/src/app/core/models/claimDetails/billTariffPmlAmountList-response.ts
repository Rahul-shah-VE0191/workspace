import {BillItemListResponse} from "./billItemList-response";

export interface BillTariffPmlAmountListResponse {
    copayApplied: number;
    amountAfterDrop: number,
    amountAfterMou: number,
    amountAfterRoomProportionalDiscount: number,
    amountBeforeCopay: number,
    benefit_covered: boolean,
    benefit_group_admissible_amount: number,
    benefit_group_claimed_amount: number,
    billItemList: BillItemListResponse[],
    bill_requested_amount: number,
    category_name: string,
    copay: number,
    copayAmountApplied: number,
    finalAmount: number,
    finalAmountActual: number;
    limit: number,
    mouApplicable: number,
    mouAmountApplied: number
    remarks: string,
    roomProportionalDiscount: number,
    savings: number,
    tariffAmount: number,
    tariff_admissible_amount: number,
    tariff_admissible_amount_without_procedure_construct: number,
    patientPayableDeduction: number,
    hospitalPayableDeduction: number,
    updated: boolean
}
