import {Injectable} from '@angular/core';
import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from "@angular/common/http";
import {Observable} from "rxjs";
import {APP_CONSTANT} from "../constants/app-contants";

@Injectable({
  providedIn: 'root'
})
export class AuthInterceptor implements HttpInterceptor {
  constructor() {
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (req.headers.has('Requires-Auth')) {
      let AUTH_TOKEN = localStorage.getItem(APP_CONSTANT.USER_TOKEN_TEXT);
      // Check of the request is for the refresh token endpoint. If yes add the refresh token instead of the access token
      if (req.url.includes('refresh-token')) {
        AUTH_TOKEN = localStorage.getItem(APP_CONSTANT.REFRESH_TOKEN_TEXT);
      }

      if (!AUTH_TOKEN) {
        // If no token is found, you might want to handle it (e.g., redirect to login)
        console.error('No auth token found');
      } else {
        const authReq = req.clone({
          headers: req.headers
              .delete('Requires-Auth')
              .set('Authorization', `Bearer ${AUTH_TOKEN}`),
        });
        return next.handle(authReq);
      }
    }

    return next.handle(req);
  }
}
