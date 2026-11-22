// Example: guard revalidates the session before checking permissions.
// See references/session-and-permissions.md.

import { inject } from '@angular/core';
import { type CanMatchFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const isAdminGuard: CanMatchFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  const session = auth.session();

  if (session.status === 'anonymous') return router.parseUrl('/auth/login');
  if (session.status !== 'authenticated') return router.parseUrl('/session-unavailable');

  return session.user.permissions.includes('admin:access') || router.parseUrl('/forbidden');
};
