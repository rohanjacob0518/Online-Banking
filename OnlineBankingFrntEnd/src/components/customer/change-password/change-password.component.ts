import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent {
  form = { oldPassword: '', newPassword: '', confirm: '' };
  message = '';
  messageType: 'success' | 'error' = 'error';
  isLoading = false;

  constructor(
    private userService: UserService, 
    private authService: AuthService,
    private router: Router
  ) {}

  submit() {
    if (this.form.newPassword !== this.form.confirm) {
      this.message = 'New passwords do not match';
      this.messageType = 'error';
      return;
    }
    
    if (this.form.newPassword.length < 8) {
      this.message = 'New password must be at least 8 characters long';
      this.messageType = 'error';
      return;
    }
    
    this.isLoading = true;
    this.message = '';
    
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      this.message = 'User not found. Please log in again.';
      this.messageType = 'error';
      this.isLoading = false;
      return;
    }

    this.userService.changePassword(currentUser.userId, { oldPassword: this.form.oldPassword, newPassword: this.form.newPassword })
      .subscribe({
        next: (response) => {
          this.message = response.message || 'Password changed successfully!';
          this.messageType = 'success';
          this.form = { oldPassword: '', newPassword: '', confirm: '' };
          
          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            this.router.navigate(['/customer/dashboard']);
          }, 2000);
        },
        error: (error) => {
          this.message = error.error?.message || 'Failed to change password. Please try again.';
          this.messageType = 'error';
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }
}
