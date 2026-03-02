import {ClaimRequestBody} from "./claim-request-body.dto";

export interface ClaimRequest {
    request:ClaimRequestBody;
    providerCode:string;
    requestType:string;
    payorCode:string;
}

