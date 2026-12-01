import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface LoginResponse {
  access: string;
  refresh?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/api/auth/';
  private tokenKey = 'access_token';
  private refreshKey = 'refresh_token';

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(this.apiUrl + 'login/', { username, password })
      .pipe(
        tap((response) => {
          sessionStorage.setItem(this.tokenKey, response.access);
          if (response.refresh) {
            sessionStorage.setItem(this.refreshKey, response.refresh);
          }
        }),
      );
  }

  refreshToken(): Observable<{ access: string }> {
    const refresh = sessionStorage.getItem(this.refreshKey);
    return this.http
      .post<{ access: string }>(this.apiUrl + 'refresh/', { refresh })
      .pipe(tap((response) => sessionStorage.setItem(this.tokenKey, response.access)));
  }

  isAuthenticated(): boolean {
    return !!sessionStorage.getItem(this.tokenKey);
  }

  getAccessToken(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }

  logout(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.refreshKey);
  }
}
