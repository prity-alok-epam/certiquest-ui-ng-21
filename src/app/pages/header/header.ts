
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
  searchTerm = '';

  private readonly destroying$ = new Subject<void>();

  constructor(
    public loginService: Login,
    private router: Router,
    private userService: UserProfile
  ) {}

  ngOnInit(): void {

    // Restore the existing login session.
    this.loginService.setLoginDisplay();

    // Subscribe to login claims.
    this.loginService.claims$
      .pipe(takeUntil(this.destroying$))
      .subscribe((claims) => {

        this.claims = claims;
        this.loginDisplay = this.loginService.isLoggedIn;

        // The Login service creates a claim named 'roles'.
        const roleClaim = claims.find(
          claim => claim.claim === 'roles'
        );

        this.isAdmin = roleClaim
          ? roleClaim.value
              .split(',')
              .some(role => role.trim() === 'Admin')
          : this.loginService.userRoles.includes('Admin');

        // Load profile when a user logs in.
        if (this.loginDisplay) {
          this.getUserInfo();
        } else {
          this.profilePictureUrl = '';
        }
      });

    // Refresh profile information every 30 seconds.
    timer(0, 30000)
      .pipe(takeUntil(this.destroying$))
      .subscribe(() => {
        this.getUserInfo();
      });

    // Restore search text.
    this.searchTerm =
      this.router.parseUrl(this.router.url).queryParams['search'] || '';
  }

  setLoginDisplay(): void {
    this.loginService.setLoginDisplay();
    this.loginDisplay = this.loginService.isLoggedIn;
  }

  // Navigate to the local Login component.
  login(): void {
    this.router.navigate(['/login']);
  }

  loginRedirect(): void {
    this.login();
  }

  loginPopup(): void {
    this.login();
  }

  // Logout the current user.
  logout(): void {

    this.loginService.logout();

    this.loginDisplay = false;
    this.isAdmin = false;
    this.claims = [];
    this.profilePictureUrl = '';

    this.router.navigate(['/home']);
  }

  // Search courses.
  searchCourses(): void {

    const searchText = this.searchTerm.trim();

    this.router.navigate(['/courses'], {
      queryParams: {
        search: searchText || null
      }
    });
  }

  // Load logged-in user's profile.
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
          }
        });
    }
  }

  // Navigate to Update Profile.
  editProfile(): void {
    this.router.navigate(['/user/update-profile']);
  }

  ngOnDestroy(): void {
    this.destroying$.next();
    this.destroying$.complete();
  }
}
