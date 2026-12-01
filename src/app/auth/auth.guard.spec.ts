import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AuthService } from './auth.service';
import { authGuard } from './auth.guard';

@Component({ selector: 'test-private-page', standalone: true, template: 'private page' })
class PrivatePage {}

@Component({ selector: 'test-login-page', standalone: true, template: 'login page' })
class LoginPage {}

describe('authGuard', () => {
  let authenticated: boolean;

  beforeEach(() => {
    authenticated = false;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'login', component: LoginPage },
          { path: 'pessoas', component: PrivatePage, canActivate: [authGuard] },
        ]),
        { provide: AuthService, useValue: { isAuthenticated: () => authenticated } },
      ],
    });
  });

  it('redirects visitors to login', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/pessoas');

    expect(TestBed.inject(Router).url).toBe('/login');
    expect(harness.routeNativeElement?.textContent).toContain('login page');
  });

  it('allows authenticated users to open the private route', async () => {
    authenticated = true;
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/pessoas');

    expect(TestBed.inject(Router).url).toBe('/pessoas');
    expect(harness.routeNativeElement?.textContent).toContain('private page');
  });
});
