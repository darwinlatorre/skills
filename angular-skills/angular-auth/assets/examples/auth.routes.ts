// Example: feature route table. Layout shell at '', pages as children, wildcard last.
// See ../../../angular-architecture/references/routing-and-layouts.md.

import { Routes } from '@angular/router';

import { AuthLayout } from './layout/auth-layout/auth-layout';
import { LoginPage } from './pages/login-page/login-page';

export const authRoutes: Routes = [
  {
    path: '',
    component: AuthLayout,
    children: [
      { path: 'login', component: LoginPage },
      { path: '**', redirectTo: 'login' },
    ],
  },
];

export default authRoutes;
