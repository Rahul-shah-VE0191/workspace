import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";
import {SaveTariffUpdate} from "../models/claim/saveTariffUpdate";
import {UpdateDecision} from "../models/claim/updateDecision";
import {Observable, of} from 'rxjs';
import {delay} from 'rxjs/operators';
import {BillTariffPmlAmountListResponse} from "../models/claimDetails/billTariffPmlAmountList-response";

@Injectable({
    providedIn: 'root'
})
export class ClaimDetailsService {

    constructor(private restService: RestService, private http: HttpClient) {
    }

    getFieldsInitValues(): Observable<any> {
        return this.http.get<any>(API_URL_CONSTANT.CLAIM_CREATE_FRM_FIELDS_VALUES_PATH);
    }

    getClaimDetails(claimId: number) {
        return this.restService.get(API_URL_CONSTANT.CLAIM_DETAILS_URL.replace('@@claimId@@', String(claimId)), undefined, true);
    }

    claimReRunSubmit(claimId: number, claimReRunSubmitForm: any) {
        // console.log(claimId,claimReRunSubmitForm);
        return this.restService.post(API_URL_CONSTANT.ClAIM_RERUN.replace('@@claimId@@', String(claimId)), claimReRunSubmitForm, true);
    }


    getClaimDetailsForInsurer(encryptedData: any) {
        return this.restService.get(API_URL_CONSTANT.CLAIM_DETAILS_URL_INSURER.replace('@@encryptedData@@', String(encryptedData)), undefined, true);
    }

    saveClaim(data: FormData) {
        return this.restService.post(API_URL_CONSTANT.CLAIM_CREATE_URL, data, true);
    }

    saveTariff(data: SaveTariffUpdate) {
        // console.log(data);
        return this.restService.post(API_URL_CONSTANT.SAVE_TARIFF, data, true);
    }

    changeDecision(data: UpdateDecision) {
        return this.restService.post(API_URL_CONSTANT.UPDATE_DECISION, data, true);
    }

    pushToMaximus(claimDataId: number) {
        return this.restService.post(API_URL_CONSTANT.PUSH_TO_INSURER.replace('@@claimDataId@@', String(claimDataId)), null, true);
    }

    getProcedureIllnessesJson(prcId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.PROCEDURE_ILLNESSES_URL.replace('@@prcId@@', String(prcId)), undefined, true);
    }

    getProcedureIllnesses(prcId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.PROCEDURE_ILLNESSES_URL_NEW.replace('@@procedureId@@', String(prcId)), undefined, true);
    }

    getAllProceduresJson(): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.ALL_PROCEDURES_URL, undefined, true);
    }

    getAllPoliciessJson(): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.ALL_POLICIESS_URL, undefined, true);
    }

    getAllHospitalsJson(): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.ALL_HOSPITALS_URL, undefined, true);
    }

    getHospitalRoomTypesJson(hospitalId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.HOSPITAL_ROOM_TYPE_URL.replace('@@hospitalId@@', String(hospitalId)), undefined, true);
    }

    getAllInsurersJson(): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.CURRENT_USER_URL, undefined, true);
    }


    updateClaimData(data: any): Observable<any> {
        return this.restService.post(API_URL_CONSTANT.UPDATE_CLAIM_DATA, data, true);
    }

    savePolicyRulesData(billTariffPmlAmountList: BillTariffPmlAmountListResponse[], claimDataId: number): Observable<any> {
        return this.restService.post(API_URL_CONSTANT.SAVE_PML_RULE_DATA + '/' + claimDataId, billTariffPmlAmountList, true);
    }

    getReviewDetails(claimDataId: number): Observable<any> {
        // TODO: Replace with actual API call when backend is ready
        return this.restService.post(API_URL_CONSTANT.REVIEW_INSURER_DATA.replace('@@claimDataId@@', String(claimDataId)), null, true);

    }
}
