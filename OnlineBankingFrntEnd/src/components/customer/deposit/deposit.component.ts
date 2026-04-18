import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { TransactionService } from '../../../services/transaction.service';
import { AccountService } from '../../../services/account.service';
import { AuthService } from '../../../services/auth.service';
import { Account } from '../../../models/account.model';

@Component({
  selector: 'app-deposit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './deposit.component.html',
  styleUrls: ['./deposit.component.css']
})
export class DepositComponent implements OnInit {
  depositForm = {
    accountId: null as number | null,
    amount: null as number | null,
    description: ''
  };

  customerAccounts: Account[] = [];
  isLoading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private transactionService: TransactionService,
    private accountService: AccountService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCustomerAccounts();
  }

  private loadCustomerAccounts(): void {
    const currentUser = this.authService.getCurrentUser();
    const customerId = currentUser?.customerId || currentUser?.customer?.customerId;
    if (!currentUser || !customerId) {
      this.errorMessage = 'No customer ID found for current user. Please log in again.';
      console.error('No customer ID found for current user');
      return;
    }
    this.accountService.getAccountsByCustomerId(customerId).subscribe({
        next: (accounts) => {
          this.customerAccounts = accounts.filter(acc => acc.status === 'ACTIVE');
          if (this.customerAccounts.length > 0) {
            this.depositForm.accountId = this.customerAccounts[0].accountId;
          }
        },
        error: (error) => {
          this.errorMessage = 'Failed to load accounts. Please try again.';
          console.error('Error loading accounts:', error);
        }
      });
  }

  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    const depositData = {
      accountId: this.depositForm.accountId!,
      amount: this.depositForm.amount!,
      description: this.depositForm.description || 'Deposit'
    };

    this.transactionService.createDeposit(depositData).subscribe({
      next: (transaction) => {
        this.successMessage = `Successfully deposited ${this.depositForm.amount} to your account!`;
        this.resetForm();
        this.loadCustomerAccounts(); // Refresh account data to show new balance
        
        // Redirect to transaction history after successful deposit
        setTimeout(() => {
          this.router.navigate(['/customer/transactions']);
        }, 2000); // Wait 2 seconds to show success message
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Deposit failed. Please try again.';
        console.error('Error creating deposit:', error);
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private validateForm(): boolean {
    if (!this.depositForm.accountId) {
      this.errorMessage = 'Please select an account.';
      return false;
    }

    if (!this.depositForm.amount || this.depositForm.amount <= 0) {
      this.errorMessage = 'Please enter a valid amount greater than 0.';
      return false;
    }

    if (this.depositForm.amount > 1000000) {
      this.errorMessage = 'Deposit amount cannot exceed 1,000,000.';
      return false;
    }

    return true;
  }

  private resetForm(): void {
    this.depositForm = {
      accountId: this.customerAccounts.length > 0 ? this.customerAccounts[0].accountId : null,
      amount: null,
      description: ''
    };
  }

  getSelectedAccount(): Account | undefined {
    return this.customerAccounts.find(acc => acc.accountId === this.depositForm.accountId);
  }

  getAccountDisplayName(account: Account): string {
    return `${account.accountType} Account - ${account.accountNumber}`;
  }
}
