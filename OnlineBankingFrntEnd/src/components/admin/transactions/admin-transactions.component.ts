import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../../services/transaction.service';
import { Transaction, TransactionType, TransactionStatus } from '../../../models/transaction.model';

@Component({
  selector: 'app-admin-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-transactions.component.html',
  styleUrls: ['./admin-transactions.component.css']
})
export class AdminTransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  filtered: Transaction[] = [];

  // Filters
  typeFilter: string = '';
  statusFilter: string = '';
  dateFilter?: string;
  searchAccount: string = '';
  amountFilter?: number;

  constructor(private txService: TransactionService) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  private loadTransactions(): void {
    this.txService.getAllTransactionsForEmployee().subscribe({
      next: (data) => {
        console.log('Loaded transactions:', data);
        this.logTransactionDetails(data);
        this.transactions = data;
        this.filtered = data;
      },
      error: (error) => {
        console.error('Error loading transactions:', error);
        // Fallback to regular method if employee method fails
        this.txService.getAllTransactions().subscribe({
          next: (data) => {
            console.log('Loaded transactions (fallback):', data);
            this.logTransactionDetails(data);
            this.transactions = data;
            this.filtered = data;
          },
          error: (fallbackError) => {
            console.error('Fallback method also failed:', fallbackError);
          }
        });
      }
    });
  }

  private logTransactionDetails(transactions: Transaction[]): void {
    console.log('=== TRANSACTION DATA STRUCTURE ANALYSIS ===');
    if (transactions.length > 0) {
      const sample = transactions[0];
      console.log('Sample transaction:', sample);
      console.log('From account structure:', sample.fromAccount);
      console.log('To account structure:', sample.toAccount);
      console.log('Has fromAccount.accountNumber?', !!sample.fromAccount?.accountNumber);
      console.log('Has toAccount.accountNumber?', !!sample.toAccount?.accountNumber);
    }
    console.log('Total transactions:', transactions.length);
    console.log('==========================================');
  }

  applyFilters(): void {
    console.log('Applying filters - dateFilter:', this.dateFilter);
    
    this.filtered = this.transactions.filter(tx => {
      const matchType = !this.typeFilter || tx.transactionType === this.typeFilter;
      const matchStatus = !this.statusFilter || tx.status === this.statusFilter;
      
      let matchDate = true;
      if (this.dateFilter) {
        try {
          let transactionDate: Date;
          
          // Handle Java LocalDateTime array format [year, month, day, hour, minute, second, nano]
          if (Array.isArray(tx.createdAt)) {
            const [year, month, day, hour, minute, second] = tx.createdAt;
            // Note: month is 1-based in Java, but 0-based in JavaScript
            transactionDate = new Date(year, month - 1, day, hour, minute, second);
          } else {
            // Handle string or other date formats
            transactionDate = new Date(tx.createdAt);
          }
          
          const filterDate = new Date(this.dateFilter);
          
          console.log('Date comparison:', {
            transactionId: tx.transactionId,
            originalCreatedAt: tx.createdAt,
            parsedTransactionDate: transactionDate,
            filterDate: filterDate,
            transactionDateValid: !isNaN(transactionDate.getTime()),
            filterDateValid: !isNaN(filterDate.getTime())
          });
          
          // Check if dates are valid
          if (isNaN(transactionDate.getTime()) || isNaN(filterDate.getTime())) {
            matchDate = false;
            console.log('Invalid date detected');
          } else {
            // Normalize both dates to remove time components
            const txDateOnly = new Date(transactionDate.getFullYear(), transactionDate.getMonth(), transactionDate.getDate());
            const filterDateOnly = new Date(filterDate.getFullYear(), filterDate.getMonth(), filterDate.getDate());
            
            // Compare normalized dates
            matchDate = txDateOnly.getTime() === filterDateOnly.getTime();
            
            console.log('Normalized dates:', {
              txDateOnly: txDateOnly,
              filterDateOnly: filterDateOnly,
              matchDate: matchDate
            });
          }
        } catch (error) {
          console.error('Error in date filtering:', error);
          matchDate = false;
        }
      }
      
      const matchAccount = !this.searchAccount ||
        this.getFromAccountNumber(tx)?.includes(this.searchAccount) ||
        this.getToAccountNumber(tx)?.includes(this.searchAccount);

      return matchType && matchStatus && matchDate && matchAccount;
    });
    
    console.log('Filtered results:', this.filtered.length, 'of', this.transactions.length);
  }

  searchByAmount(): void {
    if (this.amountFilter !== undefined && this.amountFilter !== null) {
      console.log('Searching by amount:', this.amountFilter);
      
      this.filtered = this.transactions.filter(tx => {
        return tx.amount === this.amountFilter;
      });
      
      console.log('Amount search results:', this.filtered.length, 'of', this.transactions.length);
    }
  }

  resetFilters(): void {
    this.typeFilter = '';
    this.statusFilter = '';
    this.dateFilter = undefined;
    this.searchAccount = '';
    this.amountFilter = undefined;
    this.filtered = this.transactions;
  }

  // Get account numbers
  getFromAccountNumber(transaction: Transaction): string {
    if (transaction.fromAccount?.accountNumber) {
      return transaction.fromAccount.accountNumber;
    }
    // Fallback: if we have accountId but no accountNumber, generate a placeholder
    if (transaction.fromAccount?.accountId) {
      return `Account ${transaction.fromAccount.accountId}`;
    }
    return 'N/A';
  }

  getToAccountNumber(transaction: Transaction): string {
    if (transaction.toAccount?.accountNumber) {
      return transaction.toAccount.accountNumber;
    }
    // Fallback: if we have accountId but no accountNumber, generate a placeholder
    if (transaction.toAccount?.accountId) {
      return `Account ${transaction.toAccount.accountId}`;
    }
    return 'N/A';
  }

  // Remove masking methods since admin view shows full account numbers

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
}
