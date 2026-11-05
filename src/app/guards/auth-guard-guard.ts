import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Login } from '../services/login';

export const canActivateGuard: CanActivateFn = () => {
  const authService = inject(Login);
  const toastr = inject(ToastrService);
  const router = inject(Router);

  if (authService.isLoggedIn) {
    return true;
  }

  toastr.info('Please login to access this feature.');

  return router.createUrlTree(['/home']);
};