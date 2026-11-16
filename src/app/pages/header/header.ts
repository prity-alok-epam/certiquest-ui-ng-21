
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil, timer } from 'rxjs';

import { Login } from '../../services/login';
import { UserProfile } from '../../services/user-profile';

interface Claim {
  claim: string;
  value: string;
  description: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit, OnDestroy {
  loginDisplay = false;
  isAdmin = false;
  claims: Claim[] = [];
  profilePictureUrl = '';
  // Course search
  searchTerm: string = '';

  private readonly destroying$ = new Subject<void>();

  constructor(
    public loginService: Login,
    private router: Router,
    private userService: UserProfile
  ) {}

  ngOnInit(): void {
    // Check the current login status
    this.loginService.setLoginDisplay();
    this.loginDisplay = this.loginService.loginDisplay;

    // Subscribe to user claims and roles
    this.loginService.claims$
      .pipe(takeUntil(this.destroying$))
      .subscribe((claims) => {
        this.claims = claims;

        const roleClaim = claims.find(
          (claim) => claim.claim === 'extension_userRoles'
        );

        this.isAdmin = roleClaim
          ? roleClaim.value.split(',').some((role) => role.trim() === 'Admin')
          : false;

        this.loginDisplay = this.loginService.loginDisplay;
      });

    // Load user profile immediately and refresh every 30 seconds
    timer(0, 30000)
      .pipe(takeUntil(this.destroying$))
      .subscribe(() => {
        this.getUserInfo();
      });

    // Redirect to the previously requested page after login
    if (this.loginDisplay) {
      const redirectStartPage = localStorage.getItem('redirectStartPage');

      if (redirectStartPage) {
        localStorage.removeItem('redirectStartPage');
        this.router.navigateByUrl(redirectStartPage);
      }
    }

    // Restore search text when returning to the header
    this.searchTerm = this.router.parseUrl(this.router.url)
      .queryParams['search'] || '';
  }

  setLoginDisplay(): void {
    this.loginService.setLoginDisplay();
    this.loginDisplay = this.loginService.loginDisplay;
  }

  // Navigate to the local login page
  login(): void {
    this.router.navigate(['/home']);
  }

  loginRedirect(): void {
    this.login();
  }

  loginPopup(): void {
    this.login();
  }

  // Local logout
  logout(): void {
    this.loginService.logout();
    this.loginDisplay = false;
    this.isAdmin = false;
    this.claims = [];
    this.profilePictureUrl = '';

    this.router.navigate(['/home']);
  }

  // Search courses
  searchCourses(): void {
    const searchText = this.searchTerm.trim();

    this.router.navigate(['/courses'], {
      queryParams: {
        search: searchText || null
      }
    });
  }

  getUserInfo(): void {
    const userId = this.loginService.userId;

    if (userId && userId > 0) {
      this.userService
        .getUserProfile(userId)
        .pipe(takeUntil(this.destroying$))
        .subscribe({
          next: (user) => {
            this.profilePictureUrl = user.profileImageUrl || '';
          },
          error: (error) => {
            console.error('Failed to load user profile:', error);
          },
        });
    }
  }

  editProfile(): void {
    this.router.navigate(['/user/update-profile']);
  }

  ngOnDestroy(): void {
    this.destroying$.next();
    this.destroying$.complete();
  }
}
