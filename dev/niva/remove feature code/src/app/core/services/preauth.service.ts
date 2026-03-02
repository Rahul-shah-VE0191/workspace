import { Injectable } from '@angular/core';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";
import {UploadedFile} from "../../features/secure/claims/create-claim/create-claim.component";
import {BehaviorSubject, Observable} from "rxjs";
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {environment} from "../../../environments/environment";
import {APP_CONSTANT} from "../constants/app-contants";

@Injectable({
  providedIn: 'root'
})
export class PreauthService {
  constructor(private restService: RestService, private http: HttpClient) { }

  uploadFileAndClaimData(files: UploadedFile[], value: any): any {
    const claimSubmitUrl = API_URL_CONSTANT.PRE_AUTH_SUBMIT_URL;
    return this.authenticUploadFile(claimSubmitUrl, files, JSON.stringify(value), null);
  }

  submitQueryReply(claimId: any, queryId: any, value: any, files: UploadedFile[]): any {
    const claimSubmitUrl = API_URL_CONSTANT.QUERY_REPLY_ROUTE.replace('@@claimId@@', claimId).replace('@@queryId@@', queryId);
    return this.authenticUploadFile(claimSubmitUrl, files, JSON.stringify(value.requestData), null);
  }


  authenticUploadFile(endPoint: string, fileToUpload: UploadedFile[], requestData: any,
                      httpOptionsOptional: any): Observable<any> {
    const httpHeadersTempObject = this.getAuthenticHeaderMap(httpOptionsOptional);
    return this.uploadFileMethod(endPoint, fileToUpload, requestData, httpHeadersTempObject);
  }

  private getAuthenticHeaderMap(httpOptionsOptional: object) {
    const httpHeadersTempObject = {
      'Authorization': "Bearer:" + localStorage.getItem(APP_CONSTANT.USER_TOKEN_TEXT),
    };

    if (httpOptionsOptional != null) {
      Object.assign(httpHeadersTempObject, httpOptionsOptional);
    }

    return httpHeadersTempObject;
  }

  uploadFileMethod(endPoint: string, fileToUpload: UploadedFile[], requestData: any, httpOptionsOptional: object) {
    const formData: FormData = new FormData();
    if (fileToUpload) {
      fileToUpload.forEach(fileObj => {
        formData.append(fileObj.fileName, fileObj.file, fileObj.file.name);
      });
    }

    if (requestData) {
      formData.append('requestData', requestData);
    }

    return this.restService.uploadFile(endPoint, formData, true);
  }

  markDocumentDelete(docs: any): any {
    return this.restService.get(API_URL_CONSTANT.MARK_DOCUMENT_DELETE_ROUTE.replace('@@docId@@', docs), undefined, true);

  }

  uploadReconsiderationData() {

  }
}
