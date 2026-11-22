import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, InjectionToken, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

interface SessionUser {
  id: string;
  permissions: readonly string[];
}

type Session =
  | { status: 'checking' | 'anonymous' | 'unavailable' }
  | { status: 'authenticated'; user: SessionUser };

function isSessionUser(value: unknown): value is SessionUser {
  if (!value || typeof value !== 'object') return false;
  const { id, permissions } = value as Record<string, unknown>;
  return typeof id === 'string' && id.trim() !== ''
    && Array.isArray(permissions) && permissions.every((entry) => typeof entry === 'string');
}

// The application can supply its private-cache reset without coupling Auth to a query library.
export const RESET_SESSION_CACHE = new InjectionToken<() => void>('Reset session cache', {
  factory: () => () => {},
});

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly resetCache = inject(RESET_SESSION_CACHE);
  private readonly state = signal<Session>({ status: 'checking' });
  private revision = 0;
  private cacheOwner: string | undefined;
  private logoutPending = false;

  readonly session = this.state.asReadonly();

  // Restore at startup and revalidate before entering a protected route.
  async restore(): Promise<void> {
    if (this.logoutPending) return;
    const revision = ++this.revision;
    this.state.set({ status: 'checking' });
    try {
      const user = await firstValueFrom(this.http.get<unknown>('/api/session').pipe(timeout(5_000)));
      if (revision !== this.revision) return;
      if (!isSessionUser(user)) throw new Error('Invalid session response');
      if (this.cacheOwner !== undefined && this.cacheOwner !== user.id) this.clearPrivateCache();
      this.cacheOwner = user.id;
      this.state.set({ status: 'authenticated', user });
    } catch (error) {
      if (revision !== this.revision) return;
      this.clearPrivateCache();
      this.state.set({
        status: error instanceof HttpErrorResponse && error.status === 401 ? 'anonymous' : 'unavailable',
      });
    }
  }

  // The view should disable repeat submits and show errors without claiming logout succeeded.
  async logout(): Promise<void> {
    if (this.logoutPending) throw new Error('Logout already in progress');
    this.logoutPending = true;
    ++this.revision;
    this.state.set({ status: 'checking' });
    try {
      await firstValueFrom(this.http.post<void>('/api/session/logout', null).pipe(timeout(5_000)));
      this.clearPrivateCache();
      this.state.set({ status: 'anonymous' });
    } catch (error) {
      this.clearPrivateCache();
      this.state.set({ status: 'unavailable' });
      throw error;
    } finally {
      this.logoutPending = false;
    }
  }

  private clearPrivateCache(): void {
    this.resetCache();
    this.cacheOwner = undefined;
  }
}
