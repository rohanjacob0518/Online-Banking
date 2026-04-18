import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AccountService } from '../../services/account.service';
import { TransactionService } from '../../services/transaction.service';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { Account } from '../../models/account.model';
import { Transaction, TransactionType, TransactionStatus } from '../../models/transaction.model';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.css']
})
export class CustomerDashboardComponent implements OnInit {
  accounts: Account[] = [];
  recentTransactions: Transaction[] = [];
  currentUserName = '';
  currentUser: any = null;

  constructor(
    private accountService: AccountService,
    private transactionService: TransactionService,
    private authService: AuthService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.currentUserName = this.currentUser ? `${this.currentUser.firstName} ${this.currentUser.lastName}` : 'Customer';
    
    console.log('=== CUSTOMER DASHBOARD DEBUG ===');
    console.log('Current User Object:', this.currentUser);
    console.log('User Keys:', this.currentUser ? Object.keys(this.currentUser) : 'No user');
    console.log('Customer Property:', this.currentUser?.customer);
    console.log('User Role:', this.currentUser?.role);
    console.log('================================');
    
    this.loadCustomerAccounts();
    this.loadRecentTransactions();
  }

  private loadCustomerAccounts(): void {
    const currentUser = this.authService.getCurrentUser();
    console.log('=== LOAD CUSTOMER ACCOUNTS DEBUG ===');
    console.log('Current User:', currentUser);
    console.log('Has Customer:', !!currentUser?.customer);
    console.log('Customer ID (nested):', currentUser?.customer?.customerId);
    console.log('Customer ID (root):', currentUser?.customerId);
    
    // Try to get customer ID from either root level or nested customer object
    const customerId = currentUser?.customerId || currentUser?.customer?.customerId;
    
    if (!currentUser || !customerId) {
      console.error('No customer ID found for current user');
      console.error('User object:', currentUser);
      console.error('Customer object:', currentUser?.customer);
      console.error('Root customer ID:', currentUser?.customerId);
      return;
    }
    
    console.log('Calling accountService.getAccountsByCustomerId with ID:', customerId);
    this.accountService.getAccountsByCustomerId(customerId).subscribe({
      next: (accounts) => {
        console.log('Accounts loaded successfully:', accounts);
        this.accounts = accounts;
        
        // Load transactions for all accounts
        if (accounts.length > 0) {
          this.loadTransactionsForAccounts(accounts);
        } else {
          console.log('No accounts found for customer');
        }
      },
      error: (error) => {
        console.error('Error loading customer accounts:', error);
      }
    });
  }

  private loadRecentTransactions(): void {
    const currentUser = this.authService.getCurrentUser();
    console.log('=== LOAD RECENT TRANSACTIONS DEBUG ===');
    console.log('Current User:', currentUser);
    console.log('Has Customer:', !!currentUser?.customer);
    console.log('Customer ID (nested):', currentUser?.customer?.customerId);
    console.log('Customer ID (root):', currentUser?.customerId);
    
    // Try to get customer ID from either root level or nested customer object
    const customerId = currentUser?.customerId || currentUser?.customer?.customerId;
    
    if (!currentUser || !customerId) {
      console.error('No customer ID found for current user in loadRecentTransactions');
      console.error('User object:', currentUser);
      console.error('Customer object:', currentUser?.customer);
      console.error('Root customer ID:', currentUser?.customerId);
      return;
    }
    
    console.log('Calling transactionService.getAllTransactionsByUser with ID:', customerId);
    this.transactionService.getAllTransactionsByUser(customerId).subscribe({
      next: (response: any) => {
        console.log('=== DASHBOARD: RAW API RESPONSE ===');
        console.log('Response:', response);
        
        // Handle the response structure
        let transactions = response;
        if (response && response.value && Array.isArray(response.value)) {
          transactions = response.value;
        } else if (Array.isArray(response)) {
          transactions = response;
        }
        
        // Map to the expected format and handle date sorting
        const mappedTransactions = transactions
          .map((t: any) => ({
            id: t.transactionId || t.id || 0,
            fromAccountId: t.fromAccount?.accountId || t.fromAccountId || null,
            toAccountId: t.toAccount?.accountId || t.toAccountId || null,
            amount: t.amount || 0,
            type: this.parseTransactionType(t.transactionType || t.type),
            description: t.description || 'No description',
            status: this.parseTransactionStatus(t.status),
            createdAt: this.parseDate(t.createdAt)
          }));
          
        console.log('=== DASHBOARD: MAPPED TRANSACTIONS ===');
        console.log('Mapped transactions before sorting:', mappedTransactions);
        
        const sortedTransactions = mappedTransactions
          .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          
        console.log('=== DASHBOARD: SORTED TRANSACTIONS ===');
        console.log('Sorted transactions:', sortedTransactions);
        
        this.recentTransactions = sortedTransactions.slice(0, 3);
          
        console.log('=== DASHBOARD: FINAL RESULT ===');
        console.log('Final recent transactions (max 3):', this.recentTransactions);
        console.log('Total transactions available:', transactions.length);
        console.log('Transactions after mapping:', mappedTransactions.length);
        console.log('Transactions after sorting:', sortedTransactions.length);
        console.log('Transactions after slicing:', this.recentTransactions.length);
      },
      error: (error) => {
        console.error('Error loading recent transactions:', error);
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
    
    const accountIds = accounts.map(acc => acc.accountId);
    this.transactionService.getAllTransactionsByUser(customerId).subscribe({
      next: (response: any) => {
        // Handle the response structure
        let transactions = response;
        if (response && response.value && Array.isArray(response.value)) {
          transactions = response.value;
        } else if (Array.isArray(response)) {
          transactions = response;
        }
        
        // Map to the expected format and filter by accounts
        const mappedTransactions = transactions
          .map((t: any) => ({
            id: t.transactionId || t.id || 0,
            fromAccountId: t.fromAccount?.accountId || t.fromAccountId || null,
            toAccountId: t.toAccount?.accountId || t.toAccountId || null,
            amount: t.amount || 0,
            type: this.parseTransactionType(t.transactionType || t.type),
            description: t.description || 'No description',
            status: this.parseTransactionStatus(t.status),
            createdAt: this.parseDate(t.createdAt)
          }));
          
        console.log('=== DASHBOARD: ACCOUNT FILTERING ===');
        console.log('Account IDs to filter by:', accountIds);
        console.log('Mapped transactions before filtering:', mappedTransactions);
        
        const filteredTransactions = mappedTransactions
          .filter((t: any) => accountIds.includes(t.fromAccountId) || (t.toAccountId && accountIds.includes(t.toAccountId)));
          
        console.log('=== DASHBOARD: FILTERED TRANSACTIONS ===');
        console.log('Transactions after account filtering:', filteredTransactions);
        
        const sortedTransactions = filteredTransactions
          .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          
        console.log('=== DASHBOARD: SORTED TRANSACTIONS ===');
        console.log('Sorted transactions:', sortedTransactions);
        
        this.recentTransactions = sortedTransactions.slice(0, 3);
        
        console.log('=== DASHBOARD: FINAL RESULT (ACCOUNT FILTERED) ===');
        console.log('Final recent transactions (max 3):', this.recentTransactions);
        console.log('Total transactions available:', transactions.length);
        console.log('Transactions after mapping:', mappedTransactions.length);
        console.log('Transactions after filtering:', filteredTransactions.length);
        console.log('Transactions after sorting:', sortedTransactions.length);
        console.log('Transactions after slicing:', this.recentTransactions.length);
      },
      error: (error) => {
        console.error('Error loading transactions for accounts:', error);
      }
    });
  }

  getTransactionDescription(transaction: Transaction): string {
    // Use the description from backend if available (our new detailed descriptions)
    if (transaction.description) {
      return transaction.description;
    }
    
    // Fallback to basic descriptions
    switch (transaction.transactionType) {
      case 'DEPOSIT':
        return 'Deposit';
      case 'WITHDRAWAL':
        return 'Withdrawal';
      case 'TRANSFER':
        return 'Transfer';
      case 'UNKNOWN':
        return 'Unknown Transaction';
      default:
        return 'Transaction';
    }
  }

  // Get transaction amount with proper sign (+ for credit, - for debit)
  getTransactionAmount(transaction: Transaction): string {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !currentUser.customer) return transaction.amount.toString();
    
    // For transfers, determine if this is a credit or debit for the current user
    if (transaction.transactionType === 'TRANSFER') {
      // Check the description to determine if it's money deducted or credited
      if (transaction.description && transaction.description.includes('Money Deducted')) {
        return `-₹${transaction.amount}`;
      } else if (transaction.description && transaction.description.includes('Money Credited')) {
        return `+₹${transaction.amount}`;
      }
      
      // Fallback: If current user is the sender (fromAccount), show as negative
      if (transaction.fromAccount?.accountId) {
        const fromAccountId = transaction.fromAccount.accountId;
        if (this.accounts.some(acc => acc.accountId === fromAccountId)) {
          return `-₹${transaction.amount}`;
        }
      }
      // If current user is the receiver (toAccount), show as positive
      if (transaction.toAccount?.accountId) {
        const toAccountId = transaction.toAccount.accountId;
        if (this.accounts.some(acc => acc.accountId === toAccountId)) {
          return `+₹${transaction.amount}`;
        }
      }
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

  // Method to refresh dashboard data (can be called from other components)
  refreshDashboard(): void {
    this.loadCustomerAccounts();
    this.loadRecentTransactions();
  }

  // Method to format account number for better readability
  formatAccountNumber(accountNumber: string): string {
    if (!accountNumber || accountNumber.length !== 12) {
      return accountNumber;
    }
    // Format: 12-01-12345678 (Bank-Branch-Sequential)
    return `${accountNumber.substring(0, 2)}-${accountNumber.substring(2, 4)}-${accountNumber.substring(4)}`;
  }

  // Parse Java LocalDateTime array format to JavaScript Date
  private parseDate(dateInput: any): Date {
    if (!dateInput) {
      return new Date();
    }
    
    try {
      // Handle Java LocalDateTime array format [year, month, day, hour, minute, second, nanosecond]
      if (Array.isArray(dateInput)) {
        const [year, month, day, hour, minute, second] = dateInput;
        // Note: month is 0-indexed in JavaScript, so subtract 1
        const date = new Date(year, month - 1, day, hour, minute, second);
        if (isNaN(date.getTime())) {
          console.warn('Invalid date from array:', dateInput);
          return new Date();
        }
        return date;
      } else if (typeof dateInput === 'string') {
        const date = new Date(dateInput);
        if (isNaN(date.getTime())) {
          console.warn('Invalid date from string:', dateInput);
          return new Date();
        }
        return date;
      } else if (typeof dateInput === 'number') {
        const date = new Date(dateInput);
        if (isNaN(date.getTime())) {
          console.warn('Invalid date from number:', dateInput);
          return new Date();
        }
        return date;
      } else {
        const date = new Date(dateInput);
        if (isNaN(date.getTime())) {
          console.warn('Invalid date from object:', dateInput);
          return new Date();
        }
        return date;
      }
    } catch (error) {
      console.error('Error parsing date:', dateInput, error);
      return new Date();
    }
  }

  // Parse transaction type string to TransactionType enum
  private parseTransactionType(typeInput: any): TransactionType {
    if (!typeInput) {
      return TransactionType.UNKNOWN;
    }
    
    const typeStr = String(typeInput).toUpperCase().trim();
    
    switch (typeStr) {
      case 'TRANSFER':
        return TransactionType.TRANSFER;
      case 'DEPOSIT':
        return TransactionType.DEPOSIT;
      case 'WITHDRAWAL':
        return TransactionType.WITHDRAWAL;
      default:
        return TransactionType.UNKNOWN;
    }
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



  // Parse transaction status string to TransactionStatus enum
  private parseTransactionStatus(statusInput: any): TransactionStatus {
    if (!statusInput) {
      return TransactionStatus.PENDING;
    }
    
    const statusStr = String(statusInput).toUpperCase().trim();
    
    switch (statusStr) {
      case 'PENDING':
        return TransactionStatus.PENDING;
      case 'COMPLETED':
        return TransactionStatus.COMPLETED;
      case 'FAILED':
        return TransactionStatus.FAILED;
      default:
        return TransactionStatus.UNKNOWN;
    }
  }



  // Navigate to profile page for editing customer details
  navigateToProfile(): void {
    // Navigate to the profile component where customers can edit their details
    // You can implement routing here or use a service to open profile editing
    console.log('Navigate to profile for editing customer details');
    // For now, we'll just show a message - you can implement actual navigation later
    alert('Profile editing will be available in the profile section');
  }
}