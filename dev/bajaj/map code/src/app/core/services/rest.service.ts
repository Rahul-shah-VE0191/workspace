import {Injectable} from '@angular/core';
import {catchError, map, Observable, throwError, timeout} from "rxjs";
import {environment} from "../../../environments/environment";
import {HttpClient, HttpErrorResponse, HttpHeaders, HttpParams, HttpResponse} from "@angular/common/http";
import {RestAPIResponse} from "../models/response/rest-api-response";
import {APP_CONSTANT} from "../constants/app-contants";

@Injectable({
  providedIn: 'root'
})
export class RestService {
  API_URL: string = environment.apiUrl;
  // API_URL: string = environment.apiServerUrl;

  constructor(private http: HttpClient) {
  }

  private createHeaders(isAuth: boolean, contentType: string | undefined = undefined): HttpHeaders {
    let headers = new HttpHeaders();
    if (contentType) {
      headers.set('Content-Type', contentType);
    }
    if (isAuth) {
      headers = headers.set('Requires-Auth', 'true');


    }

    return headers;
  }

  get<T>(
    url: string,
    params?: HttpParams,
    isAuth: boolean = false
  ): Observable<RestAPIResponse<T>> {
    //console.log('Get request called.')
    return this.http
      .get<RestAPIResponse<T>>(this.API_URL + url, {
        headers: this.createHeaders(isAuth),
        params,
      })
      .pipe( catchError(this.handleError));
  }

  post<T>(
    url: string,
    body: any,
    isAuth: boolean = false
  ): Observable<RestAPIResponse<T>> {

    return this.http
      .post<RestAPIResponse<T>>(this.API_URL + url, body, {
        headers: this.createHeaders(isAuth),

      })
      .pipe(catchError(this.handleError));
  }


  // post<T>(url: string, body: any, isAuth: boolean = false): Observable<RestAPIResponse<T>> {
  //   let headers = new HttpHeaders();
  //
  //   headers = headers.set('Content-Type', 'application/json');
  //
  //   if (isAuth) {
  //     headers = headers.set('Requires-Auth', 'true');
  //   }
  //
  //   const authToken = localStorage.getItem(APP_CONSTANT.USER_TOKEN_TEXT);
  //   if (authToken) {
  //     headers = headers.set('x-auth-token', authToken);
  //   }
  //   headers = headers.set('x-client-platform', 'CLAIM-ENHANCEMENT');
  //
  //   return this.http
  //       .post<RestAPIResponse<T>>(this.API_URL + url, body, { headers })
  //       .pipe(catchError(this.handleError)); // Error handling
  // }

  put<T>(
    url: string,
    body: any,
    isAuth: boolean = false
  ): Observable<RestAPIResponse<T>> {
    return this.http
      .put<RestAPIResponse<T>>(this.API_URL + url, body, {
        headers: this.createHeaders(isAuth),
      })
      .pipe(catchError(this.handleError));
  }

  patch<T>(
    url: string,
    body: any,
    isAuth: boolean = false
  ): Observable<RestAPIResponse<T>> {
    return this.http
      .patch<RestAPIResponse<T>>(this.API_URL + url, body, {
        headers: this.createHeaders(isAuth),
      })
      .pipe(catchError(this.handleError));
  }

  delete<T>(
    url: string,
    params?: HttpParams,
    isAuth: boolean = false
  ): Observable<RestAPIResponse<T>> {
    return this.http
      .delete<RestAPIResponse<T>>(this.API_URL + url, {
        headers: this.createHeaders(isAuth),
        params,
      })
      .pipe(catchError(this.handleError));
  }

  downloadFile(
    url: string,
    params?: HttpParams,
    isAuth: boolean = false
  ): Observable<Blob> {
    return this.http
      .get(this.API_URL + url, {
        headers: this.createHeaders(isAuth),
        params,
        responseType: 'blob', // Expecting binary data (file)
        observe: 'response', // Get full response to extract headers if needed
      })
      .pipe(
        catchError(this.handleError),
        map((response: HttpResponse<Blob>) => {
          return response.body as Blob;
        })
      );
  }

  uploadFile<T>(
    url: string,
    formData: FormData,
    isAuth: boolean = false
  ): Observable<RestAPIResponse<T>> {
    return this.http
      .post<RestAPIResponse<T>>(this.API_URL + url, formData, {
        headers: this.createHeaders(isAuth, 'multipart/form-data'),
      })
      .pipe(catchError(this.handleError));
  }


  private handleError(error: HttpErrorResponse): Observable<never> {    
    let errorMsg = '';
    if (error.error instanceof ErrorEvent) {
      // Client-side errors
      errorMsg = `Client-side error: ${error.error.message}`;
    } else {
      // Server-side errors     
      errorMsg = `${error.error.message}`;
    }

    // Optionally log to external service
    //console.error(errorMsg);
    if (error.error) {
      return throwError(() => errorMsg);
    } else
      return throwError('Something went wrong; please try again later.');
  }
}
