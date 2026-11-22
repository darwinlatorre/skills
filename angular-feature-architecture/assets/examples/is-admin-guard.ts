// Example: functional canMatch guard that awaits the auth check.
// See references/services-and-http.md

import { inject } from '@angular/core';
import { type CanMatchFn } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const isAdminGuard: CanMatchFn = async () => {
  const authService = inject(AuthService);

  await firstValueFrom(authService.checkStatus());

  return authService.isAdmin();
};
