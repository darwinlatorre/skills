// Example: functional interceptor reading a signal from a service.
// See references/services-and-http.md

import { HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const token = inject(AuthService).token();

  return next(
    req.clone({ headers: req.headers.append('Authorization', `Bearer ${token}`) }),
  );
}
