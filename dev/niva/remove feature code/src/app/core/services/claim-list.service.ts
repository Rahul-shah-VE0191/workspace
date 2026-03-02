import { Injectable } from '@angular/core';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";
import {ClaimPolicyRulesResponse} from "../constants/data_contants";

@Injectable({
  providedIn: 'root'
})
export class ClaimListService {

  constructor(private restService: RestService) { }

  // getClaimList(page: number, size: number, startDate: string, endDate: string) {
  //   let url = API_URL_CONSTANT.CLAIM_LIST_URL
  //       .replace('@page@', page.toString())
  //       .replace('@size@', size.toString())
  //       .replace('@startDate@', startDate.toString())
  //       .replace('@endDate@', endDate.toString())
  //   ;
  //   return this.restService.get(url, undefined, true);
  // }

  getClaimList(claimListReq: any) {
    let url = API_URL_CONSTANT.CLAIM_LIST_URL ;
    return this.restService.get(url, claimListReq, true);
  }
}
