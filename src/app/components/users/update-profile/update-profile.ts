import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UserProfile } from '../../../services/user-profile';
import { Login } from '../../../services/login';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-update-profile',
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './update-profile.html',
  styleUrl: './update-profile.css',
})
export class UpdateProfile {
  profileForm: FormGroup;
  selectedFile!: File;
  previewUrl: string | ArrayBuffer | null = null;
  isInstructor = false;
  userProfileId = 0;

  constructor(
    private fb: FormBuilder,
    private userProfileService: UserProfile,
    private loginService: Login,
    private toastrService: ToastrService,
    private router:Router
  ) {
    // Initialize form with bio control, conditionally required
    this.profileForm = this.fb.group({
      bio: [{ value: '', disabled: true }],
    });
  }

  ngOnInit(): void {
    if(!this.loginService.isLoggedIn){
      this.router.navigateByUrl('/home');
      return;
    }
    this.loginService.userId$.subscribe((id: number) => {
      this.userProfileId = id; // Update user ID when login service emits new value
      
    });

    //this.userProfileId = this.loginService.userId; // Assuming user ID is from loginService
 
    if (this.isInstructor) {
      this.profileForm.get('bio')?.enable(); // Enable bio if instructor
    } else {
      this.profileForm.get('bio')?.clearValidators(); // Clear bio validators if not instructor
      this.profileForm.get('bio')?.updateValueAndValidity();
    }

    // Fetch user profile data on component load
    this.userProfileService.getUserProfile(this.userProfileId).subscribe(
      (response) => {
        this.profileForm.patchValue({
          bio: response.bio || '', // Pre-fill bio if available
        });
        if (response.profileImageUrl) {
          this.previewUrl = response.profileImageUrl;
        }
      },
      (error) => {
        this.toastrService.error('Error fetching user profile');
      }
    );
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];

    // Preview the image
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.previewUrl = e.target.result;
    };
    reader.readAsDataURL(this.selectedFile);
  }

  onSubmit() {
    const formData = new FormData();    
    formData.append('userId', this.loginService.userId$.toString());
    formData.append('picture', this.selectedFile);

    this.userProfileService.updateProfile(formData).subscribe(
      (response) => {
        this.toastrService.success('Profile updated successfully');
      },
      (error) => {
        this.toastrService.error('Error updating profile');
      }
    );
    if (this.profileForm.valid) {
  
    }
  }
}
