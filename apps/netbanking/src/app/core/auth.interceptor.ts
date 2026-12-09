import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, finalize, shareReplay, switchMap, throwError } from 'rxjs';
import { Session } from './session';

let renewing: Observable<unknown> | null = null;

/**
 * The access cookie lasts 15 minutes. When a call comes back 401, renew once with the refresh
 * cookie and repeat the call. If renewing fails too, the session is over.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(Session);
  if (req.url.startsWith('/api/auth/')) return next(req);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse) || err.status !== 401) return throwError(() => err);
      renewing ??= next(new HttpRequest('POST', '/api/auth/refresh', {})).pipe(
        finalize(() => (renewing = null)),
        shareReplay(1),
      );
      return renewing.pipe(
        catchError((refreshErr: unknown) => {
          if (session.customerId()) void session.end('expired');
          return throwError(() => refreshErr);
        }),
        switchMap(() => next(req)),
      );
    }),
  );
};
