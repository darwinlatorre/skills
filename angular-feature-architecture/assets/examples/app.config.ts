// Example: application providers with functional interceptors.
// See references/services-and-http.md

import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { type ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';

import { authInterceptor } from './auth/interceptors/auth.interceptor';
import { AuthService } from './auth/services/auth.service';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAppInitializer(() => firstValueFrom(inject(AuthService).checkStatus())),
    provideTanStackQuery(() => new QueryClient({
      defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
    })),
  ],
};
