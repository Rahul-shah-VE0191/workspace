import {Injectable} from '@angular/core';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";
import {FormGroup} from "@angular/forms";
import {APP_CONSTANT} from "../constants/app-contants";
import {LoginResponse} from "../models/login/login-response";

@Injectable({
    providedIn: 'root'
})
export class UserService {

    constructor(private restService: RestService) {
    }

    login(loginForm: any) {
        return this.restService.post(API_URL_CONSTANT.LOGIN_URL, loginForm, false);
    }
    forgotPassword(forgotPassword: any) {
        return this.restService.post(API_URL_CONSTANT.FORGOT_PASSWORD_URL, forgotPassword, false);
    }


    getUsersList(token: any){
        return this.restService.get(API_URL_CONSTANT.TOKEN_URL.replace('@@token@@', String(token)), undefined, false);
    }

    reSetPassword(reSetPasswordRequest: any) {
        return this.restService.post(API_URL_CONSTANT.RESET_PASSWORD_URL, reSetPasswordRequest, false);
       // return this.restService.post(API_URL_CONSTANT.FORGOT_PASSWORD_URL, reSetPassword, false);
    }

    checkLogin() {
        return this.restService.post(API_URL_CONSTANT.CHECK_USER_TOKEN_URL, null, true);
    }

    verifyOtp(otpForm: FormGroup) {
        return this.restService.post(API_URL_CONSTANT.USER_OTP_VERIFY_API_URL, otpForm.value, false);
    }

    setLoginLocalStorageComponent(data: LoginResponse) {
        localStorage.setItem(APP_CONSTANT.USER_TOKEN_TEXT, data.token);
        localStorage.setItem(APP_CONSTANT.REFRESH_TOKEN_TEXT, data.refreshToken);
        localStorage.setItem(APP_CONSTANT.USER_EMAIL_TEXT, data.email);
        localStorage.setItem(APP_CONSTANT.USER_TYPE, data.type);
        localStorage.setItem(APP_CONSTANT.USER_ROLE, data.roleName);
    }
}
