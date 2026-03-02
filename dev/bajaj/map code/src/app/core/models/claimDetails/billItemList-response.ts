export interface BillItemListResponse {
    actual_amount: number,
    admissible_amount: number,
    amountBeforeCopay: number,
    amount_after_mou_discount: number,
    amount_after_room_proportional_discount: number,
    bill_item_name: string,
    copay: number,
    copay_applied: number,
    insurer_final_amount_after_drop?: number,
    final_amount: number,
    final_amount_after_drop: number,
    irdaiPayable: boolean,
    limit: number,
    master_category: string,
    mou_discount: number,
    procedureConstructPayable: boolean,
    remarks: string,
    room_proportional_discount: number,
    row_id: number,
    si_sublimit_drop: boolean
    updated: boolean
    requested_amount: number,
    requested_units: number,
    mou_discount_applied: number
}
