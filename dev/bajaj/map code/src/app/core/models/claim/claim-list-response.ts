import {ClaimDataListResponse} from "./claimDataList-response";
import {ClaimDataListAssignedResponse} from "./claimDataListAssigned-response";

export interface ClaimListResponse {
  totalClaimCount: number,
  totalClaimCountAssigned: number,
  claimDataList: ClaimDataListResponse[],
  claimDataListAssigned: string,
  multiTabView: boolean,
  //claimDataListAssigned: ClaimDataListAssignedResponse,
}
