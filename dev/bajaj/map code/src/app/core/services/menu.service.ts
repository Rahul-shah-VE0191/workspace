import { Injectable } from '@angular/core';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  isShowtopLogo: boolean = true;
  constructor(private restService: RestService) { }

  getMenuList() {
    return this.restService.get(API_URL_CONSTANT.MENU_URL, undefined, true);
  }

}
