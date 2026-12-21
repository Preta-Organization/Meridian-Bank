import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Session } from './session';

export const authGuard: CanActivateFn = async () => {
  const router = inject(Router);
  return (await inject(Session).ensure()) || router.createUrlTree(['/login']);
};
