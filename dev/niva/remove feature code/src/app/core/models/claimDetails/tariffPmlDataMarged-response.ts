import {BillTariffPmlAmountListResponse} from "./billTariffPmlAmountList-response";

export interface TariffPmlDataMargedResponse {
    billTariffPmlAmountList: BillTariffPmlAmountListResponse[]
    bill_tariff_status: string,
    pml_status: string,
    roomProportionalDiscountNonZero: boolean,
    total_bill_amount: number,
    total_deduction: number,
    total_pml_admissible_amount: number,
    total_tariff_admissible_amount: number,
    nmeTariffDeductionAmount: number,
    irdaiNonPayableDeductionAmount: number,
    claim_approved_amount_after_ucr_application: number
}
