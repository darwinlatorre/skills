// Example: reactive form, feedback signals, and a guarded submit flow.
// See references/forms-and-validation.md

import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login-page.html',
})
export class LoginPage {
  private formBuilder = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  hasError = signal(false);
  isPosting = signal(false);

  loginForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.flashError();
      return;
    }

    const { email = '', password = '' } = this.loginForm.value;
    this.isPosting.set(true);

    try {
      const isAuthenticated = await firstValueFrom(this.authService.login(email!, password!));
      if (isAuthenticated) {
        this.router.navigateByUrl('/');
        return;
      }
      this.flashError();
    } finally {
      this.isPosting.set(false);
    }
  }

  private flashError(): void {
    this.hasError.set(true);
    setTimeout(() => this.hasError.set(false), 2000);
  }
}
