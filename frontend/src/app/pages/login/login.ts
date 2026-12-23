import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html'
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  key = '';
  readonly busy = signal(false);
  readonly error = signal('');

  login(): void {
    const value = this.key.trim();
    if (!value) return;

    this.busy.set(true);
    this.error.set('');
    this.auth.save(value);

    this.api.verifyKey().subscribe({
      next: () => {
        this.busy.set(false);
        this.router.navigateByUrl('/admin/dashboard');
      },
      error: () => {
        this.auth.logout();
        this.busy.set(false);
        this.error.set('Wrong admin key, or the server is not reachable.');
      }
    });
  }
}
