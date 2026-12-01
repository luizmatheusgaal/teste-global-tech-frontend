import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('posts credentials and stores access and refresh tokens', () => {
    service.login('ana', 'senha').subscribe();

    const request = httpMock.expectOne('http://localhost:8000/api/auth/login/');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: 'ana', password: 'senha' });
    request.flush({ access: 'jwt-access-token', refresh: 'jwt-refresh-token' });

    expect(service.isAuthenticated()).toBe(true);
    expect(sessionStorage.getItem('access_token')).toBe('jwt-access-token');
    expect(sessionStorage.getItem('refresh_token')).toBe('jwt-refresh-token');
  });

  it('refreshes the access token using the stored refresh token', () => {
    sessionStorage.setItem('refresh_token', 'jwt-refresh-token');

    service.refreshToken().subscribe();

    const request = httpMock.expectOne('http://localhost:8000/api/auth/refresh/');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ refresh: 'jwt-refresh-token' });
    request.flush({ access: 'new-access-token' });

    expect(sessionStorage.getItem('access_token')).toBe('new-access-token');
  });

  it('starts unauthenticated if no token is stored', () => {
    expect(service.isAuthenticated()).toBe(false);
  });

  it('clears the tokens on logout', () => {
    sessionStorage.setItem('access_token', 'jwt-access-token');
    sessionStorage.setItem('refresh_token', 'jwt-refresh-token');

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('access_token')).toBeNull();
    expect(sessionStorage.getItem('refresh_token')).toBeNull();
  });
});
