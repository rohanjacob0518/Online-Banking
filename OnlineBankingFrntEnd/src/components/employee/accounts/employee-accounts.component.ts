import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AccountService } from '../../../services/account.service';
import { CustomerService } from '../../../services/customer.service';
import { Account, AccountType } from '../../../models/account.model';
import { Customer } from '../../../models/customer.model';
import { Router, ActivatedRoute } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { Subscription } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-employee-accounts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-accounts.component.html',
  styleUrls: ['./employee-accounts.component.css']
})
export class EmployeeAccountsComponent implements OnInit, OnDestroy, AfterViewInit {
  accounts: Account[] = [];
  filteredAccounts: Account[] = [];
  customers: Customer[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';
  freezingAccountId: number | null = null;
  selectedAccountType: string = '';
  accountTypes = Object.values(AccountType);
  private customerStatusSubscription: Subscription | undefined;
  private navigationSubscription: Subscription | undefined;

  constructor(
    private accountService: AccountService,
    private customerService: CustomerService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {
    this.filteredAccounts = [];
  }

  ngOnInit(): void {
    this.loadAccounts();
    this.loadCustomers();
    
    this.customerStatusSubscription = this.notificationService.customerStatusChanged$.subscribe((notification) => {
      if (notification) {
        this.successMessage = `Accounts automatically refreshed due to customer status change. Customer ${notification.customerId} is now ${notification.isActive ? 'active' : 'inactive'}.`;
        this.loadAccounts();
        
        setTimeout(() => {
          this.successMessage = '';
        }, 5000);
      }
    });
    
    this.navigationSubscription = this.route.params.pipe(
      distinctUntilChanged()
    ).subscribe(() => {
      console.log('Route parameters changed, refreshing accounts data...');
      this.loadAccounts();
    });
  }

  ngAfterViewInit(): void {
    console.log('View initialized, ensuring accounts are loaded...');
    setTimeout(() => {
      if (this.accounts.length === 0 && !this.loading) {
        console.log('No accounts found after view init, reloading...');
        this.loadAccounts();
      }
    }, 500);
  }

  ngOnDestroy(): void {
    this.customerStatusSubscription?.unsubscribe();
    this.navigationSubscription?.unsubscribe();
  }

  loadAccounts(): void {
    this.loading = true;
    this.errorMessage = '';
    console.log('Loading accounts...');
    
    this.accounts = [];
    
    this.accountService.getAllAccounts().subscribe({
      next: (accounts) => {
        console.log('Accounts loaded successfully:', accounts);
        console.log('Total accounts received:', accounts.length);
        
        this.accounts = [...accounts];
        this.applyFilter();
        this.loading = false;
        
        if (accounts.length > 0) {
          console.log('Sample account data:', accounts[0]);
          console.log('First account ID:', accounts[0].accountId);
          console.log('First account number:', accounts[0].accountNumber);
        }
        
        setTimeout(() => {
          console.log('Accounts array after timeout:', this.accounts.length);
        }, 100);
      },
      error: (error) => {
        console.error('Error loading accounts:', error);
        console.error('Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error
        });
        this.errorMessage = `Failed to load accounts: ${error.status} ${error.statusText}`;
        this.loading = false;
      }
    });
  }

  loadCustomers(): void {
    this.customerService.getAllCustomers().subscribe({
      next: (customers) => {
        this.customers = customers;
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.errorMessage = 'Failed to load customers';
      }
    });
  }

  getAccountTypeLabel(type: string): string {
    switch (type) {
      case 'SAVINGS':
        return 'Savings';
      case 'CURRENT':
        return 'Current';
      case 'FIXED_DEPOSIT':
        return 'Fixed Deposit';
      default:
        return type;
    }
  }

  getAccountTypeOptions(): { value: string; label: string }[] {
    return [
      { value: '', label: 'All Account Types' },
      { value: AccountType.SAVINGS, label: 'Savings' },
      { value: AccountType.CHECKING, label: 'Current' },
      { value: AccountType.FIXED_DEPOSIT, label: 'Fixed Deposit' }
    ];
  }

  onAccountTypeChange(): void {
    this.applyFilter();
  }

  applyFilter(): void {
    if (!this.selectedAccountType) {
      this.filteredAccounts = [...this.accounts];
    } else {
      this.filteredAccounts = this.accounts.filter(account => 
        account.accountType === this.selectedAccountType
      );
    }
  }

  resetFilter(): void {
    this.selectedAccountType = '';
    this.applyFilter();
  }

  getCustomerName(customerId: number): string {
    const customer = this.customers.find(c => c.customerId === customerId);
    return customer ? `${customer.user?.firstName} ${customer.user?.lastName}` : `Customer ${customerId}`;
  }

  goToCreateAccount(): void {
    this.router.navigate(['/employee/create-account']);
  }

  refreshAccounts(): void {
    console.log('Manual refresh triggered');
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    
    this.selectedAccountType = '';
    
    setTimeout(() => {
      this.loadAccounts();
    }, 100);
  }

  freezeAccount(accountId: number): void {
    if (confirm('Are you sure you want to freeze this account? This action cannot be undone.')) {
      this.freezingAccountId = accountId;
      this.errorMessage = '';
      this.successMessage = '';

      this.accountService.freezeAccount(accountId).subscribe({
        next: (response) => {
          this.successMessage = response.message || 'Account frozen successfully!';
          this.freezingAccountId = null;
          
          this.loadAccounts();
          
          setTimeout(() => {
            this.successMessage = '';
          }, 5000);
        },
        error: (error) => {
          console.error('Error freezing account:', error);
          this.errorMessage = error.error?.message || 'Failed to freeze account. Please try again.';
          this.freezingAccountId = null;
          
          setTimeout(() => {
            this.errorMessage = '';
          }, 5000);
        }
      });
    }
  }

  isFreezing(accountId: number): boolean {
    return this.freezingAccountId === accountId;
  }

  formatDate(date: any): string {
    if (!date) return 'N/A';
    
    try {
      if (Array.isArray(date)) {
        const [year, month, day, hour, minute, second] = date;
        return new Date(year, month - 1, day, hour, minute, second).toLocaleDateString();
      }
      
      const dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) {
        return 'Invalid Date';
      }
      return dateObj.toLocaleDateString();
    } catch (error) {
      console.error('Error formatting date:', error, date);
      return 'Invalid Date';
    }
  }
}
