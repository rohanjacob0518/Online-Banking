import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-login.html',
  styleUrls: ['./employee-login.css']
})
export class EmployeeLoginComponent {
  credentials = {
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
    if (!this.credentials.username || !this.credentials.password) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      this.authService.login(this.credentials.username, this.credentials.password)
        .subscribe({
          next: (user) => {
            // Redirect based on role using centralized logic
            const redirectUrl = this.authService.getRedirectUrl(user);
            this.router.navigate([redirectUrl]);
          },
          error: (error) => {
            this.errorMessage = error.message || 'Login failed. Please try again.';
            this.isLoading = false;
          }
        });
    } catch (error: any) {
      this.errorMessage = error.message || 'Login failed. Please try again.';
      this.isLoading = false;
    }
  }
}