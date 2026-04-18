import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { AuditLogService } from '../../../services/audit-log.service';

@Component({
  selector: 'app-employee-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-register.component.html',
  styleUrls: ['./employee-register.component.css']
})
export class EmployeeRegisterComponent implements OnInit {
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  // Form data for new employee
  newEmployee = {
    username: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  };

  constructor(
    private router: Router,
    private authService: AuthService,
    private auditLogService: AuditLogService
  ) {}

  ngOnInit(): void {
    // Component initialization
  }

  // Register new employee
  registerEmployee(): void {
    // Reset messages
    this.errorMessage = '';
    this.successMessage = '';

    // Validate all required fields
    if (!this.newEmployee.username.trim() || !this.newEmployee.password.trim() ||
        !this.newEmployee.firstName.trim() || !this.newEmployee.lastName.trim() || 
        !this.newEmployee.email.trim() || !this.newEmployee.phone.trim()) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    // Validate password confirmation
    if (this.newEmployee.password !== this.newEmployee.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    // Validate phone number format (10 digits)
    const phonePattern = /^\d{10}$/;
    if (!phonePattern.test(this.newEmployee.phone.trim())) {
      this.errorMessage = 'Phone number must be exactly 10 digits.';
      return;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(this.newEmployee.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    // Validate password format (at least 8 characters with one number and one special character)
    const passwordPattern = /^(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
    if (!passwordPattern.test(this.newEmployee.password)) {
      this.errorMessage = 'Password must be at least 8 characters long and contain at least one number and one special character.';
      return;
    }

    this.isLoading = true;

    const employeeData = {
      username: this.newEmployee.username.trim(),
      password: this.newEmployee.password.trim(),
      firstName: this.newEmployee.firstName.trim(),
      lastName: this.newEmployee.lastName.trim(),
      email: this.newEmployee.email.trim(),
      phone: this.newEmployee.phone.trim()
    };

    // Call the service to register employee
    this.authService.addEmployee(employeeData).subscribe({
      next: (response) => {
        this.successMessage = 'Employee registered successfully!';
        this.clearForm();
        
        // Log the action to audit log
        this.logAuditAction('CREATE', 'users', response.userId || 0, 'Admin registered new employee');
        
        setTimeout(() => {
          this.successMessage = '';
          this.router.navigate(['/admin/dashboard']);
        }, 3000);
      },
      error: (error) => {
        console.error('Error registering employee:', error);
        this.errorMessage = 'Failed to register employee. Please try again.';
        this.isLoading = false;
      }
    });
  }

  // Clear form
  clearForm(): void {
    this.newEmployee = {
      username: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: ''
    };
    this.isLoading = false;
  }

  // Navigate back to admin dashboard
  goToAdminDashboard(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  // Log audit actions
  private logAuditAction(action: string, tableName: string, recordId: number, description: string): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      console.log('Audit Log:', {
        action,
        tableName,
        recordId,
        modifiedBy: currentUser.username,
        timestamp: new Date()
      });
    }
  }
}
