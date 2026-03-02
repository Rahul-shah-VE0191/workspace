export interface UpdateDecision {
    claimDataIdStr: string;
    claimNumber: string;
    claimDataId: number;
    status: string;
    remarks: string;
    amountApproved: number;
    queryText: string;
    additionalRemark?: string;
    remarkSet?: any,
    denialSet?: any,
    approvedSet?: any
}
