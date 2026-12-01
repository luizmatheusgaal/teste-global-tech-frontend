import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../auth.service';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let element: HTMLElement;
  let authMock: { login: ReturnType<typeof vi.fn> };
  let routerMock: { navigateByUrl: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authMock = { login: vi.fn() };
    routerMock = { navigateByUrl: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        { provide: AuthService, useValue: authMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(LoginPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('shows username and password fields', () => {
    expect(element.querySelector('#username')).toBeTruthy();
    expect(element.querySelector('#password')).toBeTruthy();
    expect(element.textContent).toContain('Entrar na sua conta');
  });

  it('does not submit empty credentials', () => {
    fixture.componentInstance.entrar();

    expect(authMock.login).not.toHaveBeenCalled();
    expect(fixture.componentInstance.form.controls.username.touched).toBe(true);
  });

  it('logs in and navigates to Pessoas after success', async () => {
    authMock.login.mockReturnValue(of({ access: 'access-token', refresh: 'refresh-token' }));
    fixture.componentInstance.form.setValue({ username: 'ana', password: 'secret' });

    fixture.componentInstance.entrar();
    await fixture.whenStable();

    expect(authMock.login).toHaveBeenCalledWith('ana', 'secret');
    expect(routerMock.navigateByUrl).toHaveBeenCalledWith('/pessoas');
  });

  it('shows a helpful error when credentials are rejected', async () => {
    authMock.login.mockReturnValue(throwError(() => new Error('Unauthorized')));
    fixture.componentInstance.form.setValue({ username: 'ana', password: 'wrong' });

    fixture.componentInstance.entrar();
    await fixture.whenStable();

    expect(element.textContent).toContain('Usuário ou senha incorretos');
    expect(fixture.componentInstance.enviando()).toBe(false);
  });

  it('includes backend error message when returned on login failure', async () => {
    authMock.login.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            error: { detail: 'No active account found with the given credentials' },
            status: 401,
          }),
      ),
    );
    fixture.componentInstance.form.setValue({ username: 'ana', password: 'wrong' });

    fixture.componentInstance.entrar();
    await fixture.whenStable();

    expect(element.textContent).toContain(
      'Usuário ou senha incorretos. Tente novamente: No active account found with the given credentials',
    );
    expect(fixture.componentInstance.enviando()).toBe(false);
  });
});
