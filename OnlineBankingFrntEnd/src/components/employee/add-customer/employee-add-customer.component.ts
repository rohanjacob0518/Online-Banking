import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { AuditLogService } from '../../../services/audit-log.service';

@Component({
  selector: 'app-employee-add-customer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-add-customer.component.html',
  styleUrls: ['./employee-add-customer.component.css']
})
export class EmployeeAddCustomerComponent implements OnInit {
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  // Form data for new customer
  newCustomer = {
    username: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    ssn: '',
    address: '',
    city: '',
    state: '',
    postalCode: ''
  };

  constructor(
    private router: Router,
    private authService: AuthService,
    private auditLogService: AuditLogService
  ) {}

  ngOnInit(): void {
    // Component initialization
  }

  // Add new customer
  addCustomer(): void {
    // Reset messages
    this.errorMessage = '';
    this.successMessage = '';

    // Validate all required fields
    if (!this.newCustomer.username.trim() || !this.newCustomer.password.trim() ||
        !this.newCustomer.firstName.trim() || !this.newCustomer.lastName.trim() || 
        !this.newCustomer.email.trim() || !this.newCustomer.phone.trim() ||
        !this.newCustomer.ssn.trim() || !this.newCustomer.address.trim() ||
        !this.newCustomer.city.trim() || !this.newCustomer.state.trim() ||
        !this.newCustomer.postalCode.trim()) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    // Validate password confirmation
    if (this.newCustomer.password !== this.newCustomer.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(this.newCustomer.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    // Validate password format (at least 8 characters with one number and one special character)
    const passwordPattern = /^(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
    if (!passwordPattern.test(this.newCustomer.password)) {
      this.errorMessage = 'Password must be at least 8 characters long and contain at least one number and one special character.';
      return;
    }
    
    // Validate phone format
    const phonePattern = /^[+]?[\d\s\-\(\)]{10,15}$/;
    if (!phonePattern.test(this.newCustomer.phone.replace(/\s/g, ''))) {
      this.errorMessage = 'Please enter a valid phone number (10-15 digits).';
      return;
    }
    
    // Validate SSN format (exactly 12 digits)
    const ssnPattern = /^\d{12}$/;
    if (!ssnPattern.test(this.newCustomer.ssn.replace(/\D/g, ''))) {
      this.errorMessage = 'SSN must be exactly 12 digits.';
      return;
    }
    
    // Validate postal code (exactly 6 digits)
    const postalCodePattern = /^\d{6}$/;
    if (!postalCodePattern.test(this.newCustomer.postalCode.replace(/\D/g, ''))) {
      this.errorMessage = 'Postal code must be exactly 6 digits.';
      return;
    }

    this.isLoading = true;

    const customerData = {
      username: this.newCustomer.username.trim(),
      password: this.newCustomer.password.trim(),
      firstName: this.newCustomer.firstName.trim(),
      lastName: this.newCustomer.lastName.trim(),
      email: this.newCustomer.email.trim(),
      phone: this.newCustomer.phone.trim(),
      ssn: this.newCustomer.ssn.trim(),
      address: this.newCustomer.address.trim(),
      city: this.newCustomer.city.trim(),
      state: this.newCustomer.state.trim(),
      postalCode: this.newCustomer.postalCode.trim()
    };

    // Call the service to register customer
    this.authService.registerCustomer(customerData).subscribe({
      next: (response) => {
        this.successMessage = 'Customer added successfully!';
        this.clearForm();
        
        // Log the action to audit log
        this.logAuditAction('CREATE', 'customers', response.userId || 0, 'Employee added new customer');
        
        setTimeout(() => {
          this.successMessage = '';
          this.router.navigate(['/employee/customers']);
        }, 3000);
      },
      error: (error) => {
        console.error('Error adding customer:', error);
        this.isLoading = false;
        
        // Handle specific constraint violations
        const errorMessage = error?.error?.message || error?.message || '';
        
        if (errorMessage.includes('Unique index or primary key violation')) {
          if (errorMessage.includes('USERS(USERNAME')) {
            this.errorMessage = 'Username already exists. Please choose a different username.';
          } else if (errorMessage.includes('USERS(EMAIL')) {
            this.errorMessage = 'Email address already exists. Please use a different email.';
          } else if (errorMessage.includes('USERS(PHONE')) {
            this.errorMessage = 'Phone number already exists. Please use a different phone number.';
          } else {
            this.errorMessage = 'A customer with these details already exists.';
          }
        } else if (errorMessage.includes('constraint')) {
          this.errorMessage = 'Invalid data provided. Please check all fields and try again.';
        } else {
          this.errorMessage = 'Failed to add customer. Please check your input and try again.';
        }
        
        // Auto-clear error after 5 seconds
        setTimeout(() => {
          this.errorMessage = '';
        }, 5000);
      }
    });
  }

  // Clear form
  clearForm(): void {
    this.newCustomer = {
      username: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      ssn: '',
      address: '',
      city: '',
      state: '',
      postalCode: ''
    };
    this.isLoading = false;
  }

  // Navigate back to employee customers
  goToEmployeeCustomers(): void {
    this.router.navigate(['/employee/customers']);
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
