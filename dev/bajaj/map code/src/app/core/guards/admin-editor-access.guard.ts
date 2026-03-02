import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { UserService } from '../services/user.service';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { APP_CONSTANT } from '../constants/app-contants';
import { RestAPIResponse } from '../models/response/rest-api-response';
import { LoginResponse } from '../models/login/login-response';

export const adminEditorAccessGuard: CanActivateFn = (route, state) => {
  const userService = inject(UserService);
  const router = inject(Router);

  return userService.checkLogin().pipe(
    map((response: any) => {
      const res = response as RestAPIResponse<LoginResponse>;    
      if (res.success && res.data) {
        const role = res.data.roleName;
        if (role === APP_CONSTANT.USER_ROLE_ADMIN || role === APP_CONSTANT.USER_ROLE_EDITOR) {
          return true;
        }
      }
      router.navigate(['/login']);
      return false;
    }),
    catchError(() => {
      router.navigate(['/login']);
      return of(false);
    })
  );
};
