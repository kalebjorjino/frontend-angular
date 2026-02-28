import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const auth = inject(AuthService);
  const token = auth.getToken();

  const authReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Basic ${token}`
        }
      })
    : req;

  return next(authReq).pipe(
    catchError(err => {

      if (err.status === 401) {
        auth.logout();
      }

      return throwError(() => err);
    })
  );
};
