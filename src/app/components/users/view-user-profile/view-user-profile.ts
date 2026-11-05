import { Component, Input } from '@angular/core';
import { UserModel } from '../../../models/usermodel';
import { Login } from '../../../services/login';
import { UserProfile } from '../../../services/user-profile';

@Component({
  selector: 'app-view-user-profile',
  imports: [],
  templateUrl: './view-user-profile.html',
  styleUrl: './view-user-profile.css',
})
export class ViewUserProfile {
  @Input() userId = 0;

  user: UserModel = {
    userId: 0,
    displayName: '',
    firstName: '',
    lastName: '',
    email: '',
    adObjId: '',
    profileImageUrl: '',
    bio: '',
  };

  constructor(private userService: UserProfile, private loginService: Login) {}

  ngOnInit(): void {
    this.loginService.userId$.subscribe((id: number) => {
      this.userId = id; // Update user ID when login service emits new value
      this.getUserProfile();
    });
  }

  getUserProfile() {
    // Fetch user data, for now using static values for demo
    this.userService.getUserProfile(this.userId).subscribe({
      next: (data) => {
        this.user = data;
        this.user.bio = this.user.bio?.replace(/\n/g, '<br>');
      },
      error: (err) => {
        console.error('Error fetching user profile', err);
      },
    });
  }
}
