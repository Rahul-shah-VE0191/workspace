import { Injectable } from '@angular/core';
import {RestService} from "./rest.service";
import {API_URL_CONSTANT} from "../constants/api-constants";

@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  constructor(private restService: RestService) { }

  downloadDocs(docs: any ) {
    return this.restService.downloadFile(API_URL_CONSTANT.DOWNLOAD_DOC_URL.replace('@@fileName@@', docs.storageFileName), undefined, true);
  }

  downloadTransactionLetter(docs: any ) {
    return this.restService.downloadFile(API_URL_CONSTANT.DOWNLOAD_TRANSACTION_LETTER_URL.replace('@@transactionId@@', docs.insurerClaimResponseID), undefined, true);
  }

  downloadQueryLetter(docs: any, fileType: string, queryId: number) {
    if (fileType === 'queryFile') {
      return this.restService.downloadFile(API_URL_CONSTANT.DOWNLOAD_QUERY_LETTER.replace('@@queryId@@', String(queryId)).replace('@@docId@@', docs.docId), undefined, true);
    } else {
      return this.downloadDocs(docs);
    }
  }

}
