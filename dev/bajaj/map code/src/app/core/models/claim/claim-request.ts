import {AttributeTypeFilterRequest} from "./attributeTypeFilter-request";
import {DataTypeFilterRequest} from "./dataTypeFilter-request";

export interface ClaimRequest {
    startDate:string,
    endDate:string,
    attributeName:string | undefined,
    attributeValue:string,
    sortBy:any,

    pageNo: number,
    pageSize: number,
    insurerId: number,
}
