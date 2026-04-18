import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from '../../../services/account.service';
import { CustomerService } from '../../../services/customer.service';
import { AuthService } from '../../../services/auth.service';
import { Account } from '../../../models/account.model';
import { Customer } from '../../../models/customer.model';
import { CreateAccountRequest } from '../../../models/create-account-request.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-employee-create-account',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee-create-account.component.html',
  styleUrls: ['./employee-create-account.component.css']
})
export class EmployeeCreateAccountComponent implements OnInit {
  customers: Customer[] = [];
  loading = false;
  accountForm: FormGroup;
  accountTypes = ['SAVINGS', 'CURRENT', 'FIXED_DEPOSIT'];
  successMessage = '';
  errorMessage = '';

  constructor(
    private accountService: AccountService,
    private customerService: CustomerService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    this.accountForm = this.formBuilder.group({
      customerId: ['', [Validators.required]],
      accountType: ['', [Validators.required]],
      initialDeposit: ['', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.loadCustomers();
    this.setupFormValidation();
  }

  loadCustomers(): void {
    this.loading = true;
    console.log('=== LOADING CUSTOMERS ===');
    console.log('CustomerService URL:', this.customerService);
    
    this.customerService.getAllCustomers().subscribe({
      next: (customers) => {
        console.log('=== CUSTOMERS LOADED SUCCESSFULLY ===');
        console.log('Total customers:', customers.length);
        console.log('Customers data:', customers);
        
        if (customers.length > 0) {
          console.log('First customer:', customers[0]);
          console.log('First customer keys:', Object.keys(customers[0]));
          if (customers[0].user) {
            console.log('First customer user:', customers[0].user);
            console.log('First customer user keys:', Object.keys(customers[0].user));
          }
        }
        
        this.customers = customers;
        this.loading = false;
        console.log('=== END CUSTOMERS LOADING ===');
      },
      error: (error) => {
        console.error('=== ERROR LOADING CUSTOMERS ===');
        console.error('Error details:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        console.error('Error error:', error.error);
        this.errorMessage = 'Failed to load customers. Please try again.';
        this.loading = false;
        console.log('=== END ERROR LOGGING ===');
      }
    });
  }

  setupFormValidation(): void {
    // Dynamic validation for minimum balance based on account type
    this.accountForm.get('accountType')?.valueChanges.subscribe(accountType => {
      const initialDepositControl = this.accountForm.get('initialDeposit');
      if (initialDepositControl) {
        const minBalance = this.getMinBalance(accountType);
        initialDepositControl.setValidators([
          Validators.required,
          Validators.min(minBalance)
        ]);
        initialDepositControl.updateValueAndValidity();
      }
    });
  }

  createAccount(): void {
    if (this.accountForm.valid) {
      this.loading = true;
      this.successMessage = '';
      this.errorMessage = '';

      const formData = this.accountForm.value;
      const createAccountRequest: CreateAccountRequest = {
        customerId: formData.customerId,
        accountType: formData.accountType,
        balance: formData.initialDeposit
      };

      this.accountService.createAccount(createAccountRequest).subscribe({
        next: (newAccount) => {
          this.successMessage = `Account created successfully! Account ID: ${newAccount.accountId}`;
          this.accountForm.reset();
          this.loading = false;
          
          // Clear success message after 5 seconds
          setTimeout(() => {
            this.successMessage = '';
          }, 5000);
        },
        error: (error) => {
          console.error('Error creating account:', error);
          this.errorMessage = error.error?.message || 'Failed to create account. Please try again.';
          this.loading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  cancelCreate(): void {
    this.accountForm.reset();
    this.successMessage = '';
    this.errorMessage = '';
  }

  getMinBalance(accountType: string): number {
    switch (accountType) {
      case 'SAVINGS': return 500;
      case 'CURRENT': return 5000;
      case 'FIXED_DEPOSIT': return 10000;
      default: return 0;
    }
  }

  getAccountTypeLabel(type: string): string {
    switch (type) {
      case 'SAVINGS': return 'Savings Account';
      case 'CURRENT': return 'Current Account';
      case 'FIXED_DEPOSIT': return 'Fixed Deposit';
      default: return type;
    }
  }

  getCustomerName(customerId: number): string {
    const customer = this.customers.find(c => c.customerId === customerId);
    return customer ? `${customer.user?.firstName} ${customer.user?.lastName}` : 'Unknown Customer';
  }

  private markFormGroupTouched(): void {
    Object.keys(this.accountForm.controls).forEach(key => {
      const control = this.accountForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.accountForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  getFieldError(fieldName: string): string {
    const field = this.accountForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return `${this.getFieldLabel(fieldName)} is required.`;
      if (field.errors['min']) {
        const minValue = field.errors['min'].min;
        return `${this.getFieldLabel(fieldName)} must be at least ₹${minValue}.`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      customerId: 'Customer',
      accountType: 'Account Type',
      initialDeposit: 'Initial Deposit'
    };
    return labels[fieldName] || fieldName;
  }

  goToAccounts(): void {
    this.router.navigate(['/employee/accounts']);
  }
}
