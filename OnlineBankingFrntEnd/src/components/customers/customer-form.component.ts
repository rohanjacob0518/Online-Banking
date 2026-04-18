import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CustomerService } from '../../services/customer.service';
import { Customer } from '../../models/customer.model';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-form.component.html',
  styleUrls: ['./customer-form.component.css']
})
export class CustomerFormComponent implements OnInit {
  customer: Customer = {
    customerId: 0,
    user: {
      userId: 0,
      username: '',
      password: '',
      role: { roleId: 0, roleName: '', description: '' },
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      isActive: true,
      createdAt: new Date(),
      lastLogin: undefined,
      customerId: undefined
    },
    ssn: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'USA',
    isVerified: false,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Registration form data
  registrationData = {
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

  isEditMode = false;
  isRegistrationMode = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private customerService: CustomerService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.loadCustomer(parseInt(id));
    } else {
      this.isRegistrationMode = true;
    }
  }

  private loadCustomer(id: number): void {
    this.customerService.getCustomerById(id).subscribe({
      next: (customer) => {
        this.customer = customer;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load customer data';
        console.error('Error loading customer:', error);
      }
    });
  }

  onSubmit(): void {
    if (this.isRegistrationMode) {
      this.handleRegistration();
    } else if (this.isEditMode) {
      this.handleUpdate();
    } else {
      this.handleCreate();
    }
  }

  private handleRegistration(): void {
    if (!this.validateRegistrationForm()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const registrationRequest = {
      username: this.registrationData.username,
      password: this.registrationData.password,
      firstName: this.registrationData.firstName,
      lastName: this.registrationData.lastName,
      email: this.registrationData.email,
      phone: this.registrationData.phone,
      ssn: this.registrationData.ssn,
      address: this.registrationData.address,
      city: this.registrationData.city,
      state: this.registrationData.state,
      postalCode: this.registrationData.postalCode
    };

    this.authService.registerCustomer(registrationRequest).subscribe({
      next: (response) => {
        this.successMessage = 'Customer registered successfully! You can now login.';
        this.isLoading = false;
        // Redirect to login after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        console.error('Error registering customer:', error);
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
        } else if (error.error && error.error.message) {
          this.errorMessage = error.error.message;
        } else if (error.message) {
          this.errorMessage = error.message;
        } else {
          this.errorMessage = 'Failed to register customer. Please try again.';
        }
        
        // Auto-clear error after 5 seconds
        setTimeout(() => {
          this.errorMessage = '';
        }, 5000);
      }
    });
  }

  private handleUpdate(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.customerService.updateCustomer(this.customer.customerId, this.customer).subscribe({
      next: () => {
        this.router.navigate(['/customers']);
      },
      error: (error) => {
        this.errorMessage = 'Failed to update customer data';
        this.isLoading = false;
        console.error('Error updating customer:', error);
      }
    });
  }

  private handleCreate(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.customerService.createCustomer(this.customer).subscribe({
      next: () => {
        this.router.navigate(['/customers']);
      },
      error: (error) => {
        this.errorMessage = 'Failed to save customer data';
        this.isLoading = false;
        console.error('Error saving customer:', error);
      }
    });
  }

  private validateRegistrationForm(): boolean {
    if (!this.registrationData.username || !this.registrationData.password || 
        !this.registrationData.confirmPassword || !this.registrationData.firstName || 
        !this.registrationData.lastName || !this.registrationData.email || 
        !this.registrationData.phone || !this.registrationData.ssn || 
        !this.registrationData.address || !this.registrationData.city || 
        !this.registrationData.state || !this.registrationData.postalCode) {
      this.errorMessage = 'All fields are required';
      return false;
    }

    if (this.registrationData.password !== this.registrationData.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return false;
    }

    if (this.registrationData.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters long';
      return false;
    }

    // Check password pattern (at least 1 number and 1 special character)
    const passwordPattern = /^(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
    if (!passwordPattern.test(this.registrationData.password)) {
      this.errorMessage = 'Password must contain at least 1 number and 1 special character';
      return false;
    }

    // Check phone pattern (exactly 10 digits)
    const phonePattern = /^[0-9]{10}$/;
    if (!phonePattern.test(this.registrationData.phone)) {
      this.errorMessage = 'Phone must be exactly 10 digits';
      return false;
    }

    // Check SSN pattern (exactly 12 digits)
    const ssnPattern = /^[0-9]{12}$/;
    if (!ssnPattern.test(this.registrationData.ssn)) {
      this.errorMessage = 'SSN must be exactly 12 digits';
      return false;
    }
    
    // Check postal code pattern (exactly 6 digits)
    const postalCodePattern = /^[0-9]{6}$/;
    if (!postalCodePattern.test(this.registrationData.postalCode)) {
      this.errorMessage = 'Postal code must be exactly 6 digits';
      return false;
    }

    return true;
  }

  private validateForm(): boolean {
    // TODO: Add comprehensive validation
    // - SSN format validation
    // - Phone number format validation
    // - Email format validation
    // - Age validation (must be 18+)
    return true;
  }

  // Helper methods for date handling (if needed in the future)
  getFormattedDate(date: Date | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  parseDate(dateString: string): Date {
    return dateString ? new Date(dateString) : new Date();
  }

  goBack(): void {
    if (this.isRegistrationMode) {
      this.router.navigate(['/login']);
    } else {
      this.router.navigate(['/customers']);
    }
  }
}