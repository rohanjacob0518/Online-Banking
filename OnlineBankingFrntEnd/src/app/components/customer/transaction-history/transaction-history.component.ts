import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionService } from '../../../../services/transaction.service';
import { AuthService } from '../../../../services/auth.service';
import { AccountService } from '../../../../services/account.service';
import { Transaction, CustomerTransaction } from '../../../../models/transaction.model';

@Component({
  selector: 'app-transaction-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './transaction-history.component.html',
  styleUrls: ['./transaction-history.component.css']
})
export class TransactionHistoryComponent implements OnInit {
  transactions: CustomerTransaction[] = [];
  isLoading = false;
  errorMessage = '';
  currentCustomerId: number | null = null;
  
  constructor(
    private transactionService: TransactionService,
    private authService: AuthService,
    private accountService: AccountService
  ) {}

  ngOnInit(): void {
    this.loadCurrentCustomer();
    this.loadTransactionHistory();
  }

  loadCurrentCustomer(): void {
    const currentUser = this.authService.getCurrentUser();
    const customerId = currentUser?.customerId || currentUser?.customer?.customerId;
    if (currentUser && customerId) {
      this.currentCustomerId = customerId;
      console.log('Current customer ID:', this.currentCustomerId);
    } else {
      this.errorMessage = 'Customer information not found. Please log in again.';
      console.error('No customer ID found for current user');
    }
  }

  loadTransactionHistory(): void {
    if (!this.currentCustomerId) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Load all transactions for the current user
    this.transactionService.getAllTransactionsByUser(this.currentCustomerId).subscribe({
      next: (response: any) => {
        console.log('=== RAW API RESPONSE ===');
        console.log('Response type:', typeof response);
        console.log('Response:', response);
        console.log('Response keys:', response ? Object.keys(response) : 'No response');
        console.log('========================');
        
        // Handle the response structure
        let transactions = response;
        if (response && response.value && Array.isArray(response.value)) {
          transactions = response.value;
        } else if (Array.isArray(response)) {
          transactions = response;
        }

        // Convert backend TransactionDTO to CustomerTransaction format
        this.transactions = transactions.map((t: any) => ({
          transactionId: t.transactionId,
          fromAccountId: t.fromAccountId,
          toAccountId: t.toAccountId,
          amount: t.amount,
          transactionType: t.transactionType,
          status: t.status,
          description: t.description,
          createdAt: t.createdAt,
          fromAccountNumber: undefined,
          toAccountNumber: undefined
        }));
        
        // Fetch account details for each transaction
        this.fetchAccountDetails();
        
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading transaction history:', error);
        this.errorMessage = 'Failed to load transaction history. Please try again.';
        this.isLoading = false;
      }
    });
  }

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

  getTransactionTypeLabel(type: string): string {
    switch (type) {
      case 'DEPOSIT': return 'Deposit';
      case 'WITHDRAWAL': return 'Withdrawal';
      case 'TRANSFER': return 'Transfer';
      default: return type;
    }
  }

  getAmountDisplay(transaction: CustomerTransaction): string {
    // For transfers, determine if this is a credit or debit for the current user
    if (transaction.transactionType === 'TRANSFER') {
      // Check the description to determine if this is money deducted or credited
      if (transaction.description && transaction.description.includes('Money Deducted')) {
        return `-₹${transaction.amount}`;
      } else if (transaction.description && transaction.description.includes('Money Credited')) {
        return `+₹${transaction.amount}`;
      }
      
      // For the new single transaction format, determine based on account ownership
      // Since we're filtering by customer ID, if fromAccountId exists, it's a deduction (negative)
      // If toAccountId exists, it's a credit (positive)
      if (transaction.fromAccountId) {
        // Current user is sending money (deduction)
        return `-₹${transaction.amount}`;
      } else if (transaction.toAccountId) {
        // Current user is receiving money (credit)
        return `+₹${transaction.amount}`;
      }
      
      // Fallback: Check if fromAccount or toAccount objects exist
      if (transaction.fromAccount?.accountNumber) {
        // Current user is sending money (deduction)
        return `-₹${transaction.amount}`;
      } else if (transaction.toAccount?.accountNumber) {
        // Current user is receiving money (credit)
        return `+₹${transaction.amount}`;
      }
      
      // If we can't determine, show as neutral
      return `₹${transaction.amount}`;
    }
    
    // For deposits, always positive
    if (transaction.transactionType === 'DEPOSIT') {
      return `+₹${transaction.amount}`;
    }
    
    // For withdrawals, always negative
    if (transaction.transactionType === 'WITHDRAWAL') {
      return `-₹${transaction.amount}`;
    }
    
    // For unknown types, just show the amount
    return `₹${transaction.amount}`;
  }

  getAmountClass(transaction: Transaction): string {
    const amount = this.getAmountDisplay(transaction);
    if (amount.startsWith('+')) return 'credit';
    if (amount.startsWith('-')) return 'debit';
    return 'neutral';
  }

  private isCurrentUserAccount(accountId: number): boolean {
    // This method should check if the account belongs to the current user
    // For now, we'll assume all accounts belong to the current user since we're filtering by customer ID
    return true;
  }



  getFromAccountNumber(transaction: CustomerTransaction): string {
    if (transaction.fromAccountNumber) {
      return transaction.fromAccountNumber;
    }
    return 'N/A';
  }

  getToAccountNumber(transaction: CustomerTransaction): string {
    if (transaction.toAccountNumber) {
      return transaction.toAccountNumber;
    }
    return 'N/A';
  }

  getFromCustomerName(transaction: Transaction): string {
    if (transaction.fromAccount?.customer?.user) {
      const user = transaction.fromAccount.customer.user;
      return `${user.firstName} ${user.lastName}`;
    }
    return 'N/A';
  }

  getToCustomerName(transaction: Transaction): string {
    if (transaction.toAccount?.customer?.user) {
      const user = transaction.toAccount.customer.user;
      return `${user.firstName} ${user.lastName}`;
    }
    return 'N/A';
  }

  getMaskedFromAccountNumber(transaction: Transaction): string {
    const accountNumber = this.getFromAccountNumber(transaction);
    if (accountNumber === 'N/A') return 'N/A';
    return this.maskAccountNumber(accountNumber);
  }

  getMaskedToAccountNumber(transaction: Transaction): string {
    const accountNumber = this.getToAccountNumber(transaction);
    if (accountNumber === 'N/A') return 'N/A';
    return this.maskAccountNumber(accountNumber);
  }

  private maskAccountNumber(accountNumber: string): string {
    if (!accountNumber || accountNumber.length < 4) {
      return accountNumber;
    }
    
    // Show only last 4 digits, mask the rest with asterisks
    const lastFour = accountNumber.slice(-4);
    const maskedPart = '*'.repeat(Math.max(0, accountNumber.length - 4));
    return `${maskedPart}${lastFour}`;
  }

  private fetchAccountDetails(): void {
    // Get unique account IDs from all transactions
    const accountIds = new Set<number>();
    
    this.transactions.forEach(transaction => {
      if (transaction.fromAccountId) {
        accountIds.add(transaction.fromAccountId);
      }
      if (transaction.toAccountId) {
        accountIds.add(transaction.toAccountId);
      }
    });

    // Fetch account details for each unique account ID
    accountIds.forEach(accountId => {
      this.fetchAccountById(accountId);
    });
  }

  private fetchAccountById(accountId: number): void {
    this.accountService.getAccountById(accountId).subscribe({
      next: (account) => {
        // Update all transactions that reference this account
        this.transactions.forEach(transaction => {
          if (transaction.fromAccountId === accountId) {
            transaction.fromAccountNumber = account.accountNumber;
          }
          if (transaction.toAccountId === accountId) {
            transaction.toAccountNumber = account.accountNumber;
          }
        });
      },
      error: (error) => {
        console.error(`Error fetching account ${accountId}:`, error);
        // Fallback to generated account number if service fails
        this.updateTransactionAccountNumbers(accountId);
      }
    });
  }

  private updateTransactionAccountNumbers(accountId: number): void {
    // Fetch account details from the backend using account ID
    // For now, we'll use a simple approach - in production, you'd use an AccountService
    
    // Simulate fetching account number from backend
    // Replace this with actual service call: this.accountService.getAccountById(accountId)
    const mockAccountNumber = this.generateAccountNumber(accountId);
    
    this.transactions.forEach(transaction => {
      if (transaction.fromAccountId === accountId) {
        transaction.fromAccountNumber = mockAccountNumber;
      }
      if (transaction.toAccountId === accountId) {
        transaction.toAccountNumber = mockAccountNumber;
      }
    });
  }

  private generateAccountNumber(accountId: number): string {
    // This is a temporary solution to generate readable account numbers
    // In production, you would fetch the actual account number from the backend
    // Format: 12-digit account number based on account ID
    const paddedId = accountId.toString().padStart(6, '0');
    return `120${paddedId}`;
  }
}
