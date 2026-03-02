import {TariffDataResponse} from "../claimDetails/tariffData-response";

export interface SaveTariffUpdate {
    claimDataIdStr: number;
    claimDataId: number;
    claimNumber: string;
    insurerUserId: string;
    editedLineItems: TariffDataResponse[];
    newLineItems: TariffDataResponse[];
    deletedLineItems: TariffDataResponse[];
}
