
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

// Login request sent to the .NET API
export interface LoginRequest {
  email: string;
  password: string;
}

// Expected response from the .NET API
export interface LoginResponse {
  token: string;
  user: {
    userId: number;
    userName: string;
    roles: string[];
  };
}

// Claim structure used by the application
export interface Claim {
  claim: string;
  value: string;
  description: string;
}

@Injectable({
  providedIn: 'root',
})
export class Login {

  private readonly baseUrl = `${environment.apiUrl}/Auth`;

  private claimsSubject = new BehaviorSubject<Claim[]>([]);
  claims$ = this.claimsSubject.asObservable();

  private userIdSubject = new BehaviorSubject<number>(0);
  userId$ = this.userIdSubject.asObservable();

  loginDisplay = false;
  isLoggedIn = false;

  displayedColumns: string[] = ['claim', 'value', 'description'];

  userName = '';
  userId = 0;
  userRoles: string[] = [];

  constructor(private http: HttpClient) {
    this.restoreSession();
  }

  // Login using the local .NET API
  login(credentials: LoginRequest): Observable<LoginResponse> {

    return this.http
      .post<LoginResponse>(`${this.baseUrl}/login`, credentials)
      .pipe(
        tap((response) => {
          this.setUser(response);
        })
      );
  }

  // Store authenticated user information
  setUser(response: LoginResponse): void {

    const { token, user } = response;

    localStorage.setItem('access_token', token);
    localStorage.setItem('current_user', JSON.stringify(user));

    this.userId = user.userId;
    this.userName = user.userName;
    this.userRoles = user.roles ?? [];

    this.loginDisplay = true;
    this.isLoggedIn = true;

    // Prepare user claims
    const claims: Claim[] = [
      {
        claim: 'userId',
        value: String(user.userId),
        description: 'User ID'
      },
      {
        claim: 'userName',
        value: user.userName,
        description: 'User Name'
      },
      {
        claim: 'roles',
        value: this.userRoles.join(','),
        description: 'User Roles'
      }
    ];

    this.claimsSubject.next(claims);
    this.userIdSubject.next(this.userId);
  }

  // Restore user session after refreshing the browser
  private restoreSession(): void {

    const token = localStorage.getItem('access_token');
    const storedUser = localStorage.getItem('current_user');

    if (!token || !storedUser) {
      this.clearSession();
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      this.userId = user.userId;
      this.userName = user.userName;
      this.userRoles = user.roles ?? [];

      this.loginDisplay = true;
      this.isLoggedIn = true;

      const claims: Claim[] = [
        {
          claim: 'userId',
          value: String(user.userId),
          description: 'User ID'
        },
        {
          claim: 'userName',
          value: user.userName,
          description: 'User Name'
        },
        {
          claim: 'roles',
          value: this.userRoles.join(','),
          description: 'User Roles'
        }
      ];

      this.claimsSubject.next(claims);
      this.userIdSubject.next(this.userId);

    } catch {
      this.clearSession();
    }
  }

  // Update login status
  setLoginDisplay(): void {
  this.restoreSession();
}

  // Logout the current user
  logout(): void {
    this.clearSession();
  }

  // Clear all local authentication information
  private clearSession(): void {

    localStorage.removeItem('access_token');
    localStorage.removeItem('current_user');

    this.userId = 0;
    this.userName = '';
    this.userRoles = [];

    this.loginDisplay = false;
    this.isLoggedIn = false;

    this.claimsSubject.next([]);
    this.userIdSubject.next(0);
  }

  // Get the stored authentication token
  getToken(): string | null {
    return localStorage.getItem('access_token');
  }
}
