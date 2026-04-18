import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AccountService } from '../../../../services/account.service';
import { TransactionService } from '../../../../services/transaction.service';
import { AuthService } from '../../../../services/auth.service';
import { Account } from '../../../../models/account.model';
import { Transaction } from '../../../../models/transaction.model';

@Component({
  selector: 'app-customer-accounts',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './accounts.component.html',
  styleUrls: ['./accounts.component.css']
})
export class CustomerAccountsComponent implements OnInit {
  accounts: Account[] = [];
  accountTransactions: Map<number, Transaction[]> = new Map();
  isLoading = false;
  errorMessage = '';

  constructor(
    private accountService: AccountService,
    private transactionService: TransactionService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadCustomerAccounts();
  }

  private loadCustomerAccounts(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    // Get current user's customer ID from auth service
    const currentUser = this.authService.getCurrentUser();
    const customerId = currentUser?.customerId || currentUser?.customer?.customerId;
    if (!currentUser || !customerId) {
      this.errorMessage = 'No customer ID found for current user. Please log in again.';
      this.isLoading = false;
      console.error('No customer ID found for current user');
      return;
    }
    console.log('Loading accounts for customer ID:', customerId);
    
    this.accountService.getAccountsByCustomerId(customerId).subscribe({
      next: (response: any) => {
        console.log('Raw response received:', response);
        
        // Handle the response structure - backend returns { value: [...] }
        let accounts = response;
        if (response && response.value && Array.isArray(response.value)) {
          accounts = response.value;
        } else if (Array.isArray(response)) {
          accounts = response;
        } else {
          console.error('Unexpected response format:', response);
          this.errorMessage = 'Invalid data format received from server.';
          this.isLoading = false;
          return;
        }
        
        console.log('Processed accounts:', accounts);
        console.log('Number of accounts:', accounts.length);
        
        // Convert date arrays to Date objects
        const processedAccounts = accounts.map((account: any) => ({
          ...account,
          openingDate: this.convertDateArrayToDate(account.openingDate)
        }));
        
        if (processedAccounts.length > 0) {
          console.log('First account details:', {
            id: processedAccounts[0].accountId,
            accountNumber: processedAccounts[0].accountNumber,
            type: processedAccounts[0].accountType,
            balance: processedAccounts[0].balance,
            status: processedAccounts[0].status,
            openingDate: processedAccounts[0].openingDate
          });
        }
        
        this.accounts = processedAccounts;
        this.loadTransactionsForAccounts(processedAccounts);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading accounts:', error);
        this.errorMessage = 'Failed to load accounts. Please try again.';
        this.isLoading = false;
      }
    });
  }

  private loadTransactionsForAccounts(accounts: Account[]): void {
    const currentUser = this.authService.getCurrentUser();
    const customerId = currentUser?.customerId || currentUser?.customer?.customerId;
    if (!currentUser || !customerId) {
      console.error('No customer ID found for current user');
      return;
    }
    
    // Use the user-specific transaction method instead of getting all transactions
    this.transactionService.getAllTransactionsByUser(customerId).subscribe({
      next: (transactions: Transaction[]) => {
        // Group transactions by account
        accounts.forEach((account: Account) => {
          const accountTransactions = transactions.filter((t: Transaction) => 
            t.fromAccountId === account.accountId || (t.toAccountId && t.toAccountId === account.accountId)
          );
          this.accountTransactions.set(account.accountId, accountTransactions);
        });
      },
      error: (error: any) => {
        console.error('Error loading transactions:', error);
      }
    });
  }

  // Format account number to show only last 4 digits
  formatAccountNumber(accountNumber: string): string {
    console.log('Formatting account number:', accountNumber);
    
    if (!accountNumber) {
      console.log('Account number is null/undefined');
      return 'N/A';
    }
    
    if (typeof accountNumber !== 'string') {
      console.log('Account number is not a string:', typeof accountNumber);
      return String(accountNumber);
    }
    
    if (accountNumber.length < 4) {
      console.log('Account number too short:', accountNumber);
      return accountNumber;
    }
    
    const lastFour = accountNumber.slice(-4);
    const maskedNumber = `****${lastFour}`;
    console.log('Masked account number:', maskedNumber);
    return maskedNumber;
  }

  // Get account type display name
  getAccountTypeDisplayName(accountType: string): string {
    switch (accountType) {
      case 'SAVINGS': return 'Savings Account';
      case 'CURRENT': return 'Current Account'; // Updated from 'CHECKING' to 'CURRENT'
      case 'FIXED_DEPOSIT': return 'Fixed Deposit';
      default: return accountType;
    }
  }

  // Get status display name
  getStatusDisplayName(status: string): string {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  }

  // Get recent transactions for an account
  getRecentTransactions(accountId: number): Transaction[] {
    const transactions = this.accountTransactions.get(accountId) || [];
    return transactions
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5); // Show only last 5 transactions
  }

  // Convert date array to Date object
  private convertDateArrayToDate(dateArray: any): Date {
    if (Array.isArray(dateArray) && dateArray.length >= 7) {
      // Format: [year, month, day, hour, minute, second, nanosecond]
      return new Date(dateArray[0], dateArray[1] - 1, dateArray[2], dateArray[3], dateArray[4], dateArray[5]);
    }
    return new Date(dateArray);
  }

  // Format date for display in template
  formatDate(date: any): string {
    if (!date) return 'N/A';
    
    try {
      // Handle LocalDateTime array from Java backend
      if (Array.isArray(date)) {
        const [year, month, day, hour, minute, second] = date;
        return new Date(year, month - 1, day, hour, minute, second).toLocaleDateString();
      }
      
      // Handle string or Date objects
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

  // Refresh accounts data
  refreshAccounts(): void {
    this.loadCustomerAccounts();
  }
}
