import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  credentials = {
    userType: '',
    username: '',
    password: ''
  };
  
  errorMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.credentials.userType || !this.credentials.username || !this.credentials.password) {
      this.errorMessage = 'User type, username and password are required.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials.username, this.credentials.password, this.credentials.userType)
      .subscribe({
        next: (user) => {
          console.log("Login successful for user:", user.username, "Role:", user.role.roleName);
          
          // Validate that the selected user type matches the actual user role
          if (user.role.roleName !== this.credentials.userType) {
            this.errorMessage = `Access denied. You selected ${this.credentials.userType} but your account is ${user.role.roleName}.`;
            this.isLoading = false;
            return;
          }
          
          // Redirect user to appropriate dashboard based on role
          const redirectUrl = this.authService.getRedirectUrl(user);
          this.router.navigate([redirectUrl]);
        },
        error: (error) => {
          this.errorMessage = error.message || 'Login failed. Please check your credentials and try again.';
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }
}