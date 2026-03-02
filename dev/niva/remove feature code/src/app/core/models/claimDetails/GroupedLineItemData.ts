import {TariffDataResponse} from "./tariffData-response";

export interface GroupedLineItemData {
    category: string,
    values: TariffDataResponse[]
}
