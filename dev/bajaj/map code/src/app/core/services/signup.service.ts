import { Injectable } from '@angular/core';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";

@Injectable({
    providedIn: 'root'
})
export class SignupService {

    constructor(private restService: RestService) { }

    saveHospitalInfo(hospitalInfoRequest: any) {
        return this.restService.post(API_URL_CONSTANT.SIGNUP_URL, hospitalInfoRequest, false);
    }

    saveUserRegisterInfo(userRegisterRequest: any) {
        return this.restService.post(API_URL_CONSTANT.NEW_USER_URL, userRegisterRequest, false);
    }

}
