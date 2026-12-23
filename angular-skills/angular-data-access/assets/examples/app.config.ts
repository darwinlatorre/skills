// Example: browser bootstrap for a same-origin cookie session and an in-memory query cache.
// See references/services-and-http.md

import { provideHttpClient } from '@angular/common/http';
import { type ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';

import { AuthService, RESET_SESSION_CACHE } from './auth/services/auth.service';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    provideHttpClient(),
    provideTanStackQuery(() => new QueryClient({
      defaultOptions: {
        mutations: { networkMode: 'always' },
        queries: { networkMode: 'always', refetchOnReconnect: true, staleTime: 60_000, retry: 1 },
      },
    })),
    {
      provide: RESET_SESSION_CACHE,
      useFactory: () => {
        const client = inject(QueryClient);
        return () => client.clear();
      },
    },
    provideAppInitializer(() => inject(AuthService).restore()),
  ],
};
