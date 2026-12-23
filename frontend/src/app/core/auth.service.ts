import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'bikeshop.adminKey';

/**
 * Keeps the admin key for this browser tab only (sessionStorage),
 * so closing the tab logs the admin out.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly loggedIn = signal(!!sessionStorage.getItem(STORAGE_KEY));

  get key(): string | null {
    return sessionStorage.getItem(STORAGE_KEY);
  }

  save(key: string): void {
    sessionStorage.setItem(STORAGE_KEY, key);
    this.loggedIn.set(true);
  }

  logout(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.loggedIn.set(false);
  }
}
