import { Routes } from '@angular/router';

import { authGuard } from './auth/auth.guard';
import { LoginPage } from './auth/login/login-page';
import { PessoaPage } from './auth/pessoa-page';

export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: 'pessoas', component: PessoaPage, canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'pessoas' },
  { path: '**', redirectTo: 'pessoas' },
];
