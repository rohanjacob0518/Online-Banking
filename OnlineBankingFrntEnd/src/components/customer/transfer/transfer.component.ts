import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { TransferService, MoneyTransferRequest } from '../../../services/transfer.service';
import { AccountService } from '../../../services/account.service';
import { Account } from '../../../models/account.model';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './transfer.component.html',
  styleUrls: ['./transfer.component.css']
})
export class TransferComponent implements OnInit {
  transferForm = {
    fromAccount: '',
    toAccount: '',
    amount: null as number | null,
    description: ''
  };

  customerAccounts: Account[] = [];
  isLoading = false;
  isLoadingAccounts = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private transferService: TransferService,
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
    console.log('Loading accounts for customer ID:', customerId);
    
    this.isLoadingAccounts = true;
    this.errorMessage = '';
    
    this.accountService.getAccountsByCustomerId(customerId).subscribe({
      next: (response: any) => {
        console.log('Raw response received:', response);
        
        // Handle the response structure - backend returns { value: [...] }
        let accounts = response;
        if (response && response.value && Array.isArray(response.value)) {
          accounts = response.value;
        } else if (Array.isArray(response)) {
          accounts = response;
        }
        
        console.log('Processed accounts:', accounts);
        
        // Filter only active accounts
        this.customerAccounts = accounts.filter((acc: any) => acc.status === 'ACTIVE');
        console.log('Active accounts for transfer:', this.customerAccounts);
        
        if (this.customerAccounts.length > 0) {
          this.transferForm.fromAccount = this.customerAccounts[0].accountNumber;
          console.log('Default selected account:', this.transferForm.fromAccount);
        } else {
          console.log('No active accounts found for customer');
        }
        
        this.isLoadingAccounts = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load accounts. Please try again.';
        console.error('Error loading accounts:', error);
        this.isLoadingAccounts = false;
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

    const transferData: MoneyTransferRequest = {
      fromAccount: this.transferForm.fromAccount,
      toAccount: this.transferForm.toAccount,
      amount: this.transferForm.amount!,
      transactionType: 'TRANSFER',
      description: this.transferForm.description || 'Money transfer'
    };

    this.transferService.processTransfer(transferData).subscribe({
      next: (response) => {
        this.successMessage = `Transfer successful! Transaction ID: ${response.transactionId}`;
        this.resetForm();
        this.loadCustomerAccounts(); // Refresh account data
        
        // Redirect to transaction history after successful transfer
        setTimeout(() => {
          this.router.navigate(['/customer/transactions']);
        }, 2000); // Wait 2 seconds to show success message
      },
      error: (error) => {
        this.errorMessage = error.error || 'Transfer failed. Please try again.';
        console.error('Error processing transfer:', error);
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private validateForm(): boolean {
    if (!this.transferForm.fromAccount) {
      this.errorMessage = 'Please select a source account.';
      return false;
    }

    if (!this.transferForm.toAccount) {
      this.errorMessage = 'Please enter the destination account number.';
      return false;
    }

    if (this.transferForm.fromAccount === this.transferForm.toAccount) {
      this.errorMessage = 'Source and destination accounts cannot be the same.';
      return false;
    }

    if (!this.transferForm.amount || this.transferForm.amount <= 0) {
      this.errorMessage = 'Please enter a valid amount greater than 0.';
      return false;
    }

    if (this.transferForm.amount > 50000) {
      this.errorMessage = 'Transfer amount cannot exceed 50,000.';
      return false;
    }

    return true;
  }

  private resetForm(): void {
    this.transferForm = {
      fromAccount: this.customerAccounts.length > 0 ? this.customerAccounts[0].accountNumber : '',
      toAccount: '',
      amount: null,
      description: ''
    };
  }

  getSelectedAccount(): Account | undefined {
    return this.customerAccounts.find(acc => acc.accountNumber === this.transferForm.fromAccount);
  }

  getAccountDisplayName(account: Account): string {
    const maskedNumber = this.formatAccountNumber(account.accountNumber);
    const accountType = this.getAccountTypeDisplayName(account.accountType);
    return `${accountType} (****${maskedNumber.slice(-4)}) - ₹${account.balance.toLocaleString('en-IN')}`;
  }

  getAccountTypeDisplayName(accountType: string): string {
    switch (accountType) {
      case 'SAVINGS': return 'Savings';
      case 'CURRENT': return 'Current'; // Updated from 'CHECKING' to 'CURRENT'
      case 'FIXED_DEPOSIT': return 'Fixed Deposit';
      default: return accountType;
    }
  }

  formatAccountNumber(accountNumber: string): string {
    if (!accountNumber || accountNumber.length < 4) {
      return accountNumber;
    }
    const lastFour = accountNumber.slice(-4);
    return `****${lastFour}`;
  }
}
