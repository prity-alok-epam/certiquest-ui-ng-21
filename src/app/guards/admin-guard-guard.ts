
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Login } from '../services/login';

export const canActivateAdminGuard: CanActivateFn = () => {
  const authService = inject(Login);
  const toastrService = inject(ToastrService);
  const router = inject(Router);

  if (!authService.isLoggedIn) {
    toastrService.warning(
      'Please login to access this page.',
      'Authentication Required'
    );

    return router.createUrlTree(['/home']);
  }

  if (authService.userRoles.includes('Admin')) {
    return true;
  }

  toastrService.error(
    'You do not have access to Admin Module.',
    'Access Denied'
  );

  return router.createUrlTree(['/home']);
};
