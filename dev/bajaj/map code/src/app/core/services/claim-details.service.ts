import { Injectable} from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { RestService } from "./rest.service";
import { API_URL_CONSTANT } from "../constants/api-constants";
import { SaveTariffUpdate } from "../models/claim/saveTariffUpdate";
import { UpdateDecision } from "../models/claim/updateDecision";
import { Observable } from 'rxjs';
import { BillTariffPmlAmountListResponse } from "../models/claimDetails/billTariffPmlAmountList-response";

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

    getProcedureIllnessesJson(prcId?: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.PROCEDURE_ILLNESSES_URL, undefined, true);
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

    getadjudicationData(claimId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.ADJUDICATION_DATA.replace('@@claimId@@', String(claimId)), undefined, true);
    }

    saveAdjudicationData(data: any): Observable<any> {
        return this.restService.post(API_URL_CONSTANT.SAVE_ADJUDICATION_DATA, data, true);
    }


    getClaimDetailsByTransation(claimId: number, claimTransitionId: number) {
        return this.restService.get(API_URL_CONSTANT.CLAIM_DETAILS_TRANSITION_ID_URL.replace('@@claimId@@', String(claimId)).replace('@@claimTransitionId@@', String(claimTransitionId)), undefined, true);
    }

    postClaimReassign(data: any): Observable<any> {
        return this.restService.post(API_URL_CONSTANT.CLAIM_REASSIGN_URL, data, true);
    }

    postClaimResolved(claimId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.CLAIM_RESOLVED.replace('@@claimId@@', String(claimId)), undefined, true);
    }

    postPlmMousDiscount(data: any): Observable<any> {
        return this.restService.post(API_URL_CONSTANT.PML_MOU_DISCOUNT, data, true);
    }

    getAllProcedureRemarks(claimId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.PROCEDURE_REMARKS.replace('@@claimId@@', String(claimId)), undefined, true);
    }

    saveReviewData(data: any, claimId: any): Observable<any> {
        return this.restService.post(API_URL_CONSTANT.SAVE_REVIEW_DATA.replace('@@claimId@@', String(claimId)), data, true);
    }

    getClaimReviewData(claimId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.CLAIM_REVIEW_DATA.replace('@@claimId@@', String(claimId)), undefined, true);
    }

    postsubmitinsurerCodeData(data: any, claimId: any): Observable<any> {
        return this.restService.post(API_URL_CONSTANT.INSURER_CODE.replace('@@claimId@@', String(claimId)), data, true);
    }

    getRevertedInsurer(claimId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.REVERT_INSURER.replace('@@claimId@@', String(claimId)), undefined, true);
    }


    postFailedByUser(data: any): Observable<any> {
        return this.restService.post(API_URL_CONSTANT.FAILED_BY_USER, data, true);
    }


    getRoomType(claimId: any): Observable<any> {
        return this.restService.get(API_URL_CONSTANT.ROOM_TYPE.replace('@@claimId@@', String(claimId)), undefined, true);
    }

}
