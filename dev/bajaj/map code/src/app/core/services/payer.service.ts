import { Injectable } from '@angular/core';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";

@Injectable({
  providedIn: 'root'
})
export class PayerService {

  constructor(private restService: RestService) { }

  getInsurerList() {
    return this.restService.get(API_URL_CONSTANT.PAYER_LIST, undefined, false);
  }

  getInsurerListCreateClaim() {
    return this.restService.get(API_URL_CONSTANT.INSURER_URL, undefined, true);
  }

  fetchPolicyStatus(txnId: string) {
    return this.restService.get(`${API_URL_CONSTANT.FETCH_STATUS_URL}`.replace('@@txnId@@', txnId),
        undefined, true);
  }
}
