import { Injectable } from '@angular/core';
import { RestService } from '../rest.service';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL_CONSTANT } from '../../constants/api-constants';

@Injectable({
  providedIn: 'root'
})
export class ResponseLogService {

  constructor(private restService: RestService, private http: HttpClient) {
  }

  getResponseLogList(claimId: string, module: string, fetchHistory: boolean): Observable<any> {
    const url = API_URL_CONSTANT.RESPONSE_LOG_API.replace(
      '@@claimId@@',
      String(claimId)
    );

    const params = new HttpParams()
      .set('module', module)
      .set('fetchHistory', fetchHistory.toString());

    // use your custom get()
    return this.restService.get<any>(url, params, true);
  }
}
