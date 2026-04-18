import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../../services/transaction.service';
import { Transaction, TransactionType, TransactionStatus } from '../../../models/transaction.model';

@Component({
  selector: 'app-employee-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-transactions.component.html',
  styleUrls: ['./employee-transactions.component.css']
})
export class EmployeeTransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  filtered: Transaction[] = [];
  loading = false;
  errorMessage = '';

  // Filters
  typeFilter: string = '';
  statusFilter: string = '';
  dateFilter?: string;
  searchAccount: string = '';
  amountFilter?: number;

  constructor(private transactionService: TransactionService) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.transactionService.getAllTransactionsForEmployee().subscribe({
      next: (transactions) => {
        console.log('=== LOADED TRANSACTIONS ===');
        console.log('Total transactions:', transactions.length);
        
        // Debug first few transactions
        if (transactions.length > 0) {
          console.log('Sample transaction structure:', transactions[0]);
          console.log('FromAccount:', transactions[0].fromAccount);
          console.log('ToAccount:', transactions[0].toAccount);
          if (transactions[0].fromAccount) {
            console.log('FromAccount.accountNumber:', transactions[0].fromAccount.accountNumber);
            console.log('FromAccount.customer:', transactions[0].fromAccount.customer);
          }
          if (transactions[0].toAccount) {
            console.log('ToAccount.accountNumber:', transactions[0].toAccount.accountNumber);
            console.log('ToAccount.customer:', transactions[0].toAccount.customer);
          }
        }
        console.log('============================');
        
        this.transactions = transactions;
        this.filtered = transactions;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading transactions:', error);
        this.errorMessage = 'Failed to load transactions. Please try again.';
        this.loading = false;
      }
    });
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

  // Get account numbers for filtering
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

  getTransactionTypeLabel(type: string): string {
    switch (type) {
      case 'DEPOSIT': return 'Deposit';
      case 'WITHDRAWAL': return 'Withdrawal';
      case 'TRANSFER': return 'Transfer';
      default: return type;
    }
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'completed': return 'completed';
      case 'pending': return 'pending';
      case 'failed': return 'failed';
      default: return 'unknown';
    }
  }

  getCustomerName(transaction: Transaction): string {
    console.log('=== getCustomerName Debug ===');
    console.log('Transaction:', transaction);
    console.log('Transaction type:', transaction.transactionType);
    console.log('FromAccount customer:', transaction.fromAccount?.customer);
    console.log('ToAccount customer:', transaction.toAccount?.customer);
    
    // For DEPOSIT transactions, show the destination account customer
    if (transaction.transactionType === 'DEPOSIT' && transaction.toAccount?.customer?.user) {
      const user = transaction.toAccount.customer.user;
      const result = `${user.firstName} ${user.lastName}`;
      console.log('DEPOSIT - returning toAccount customer:', result);
      return result;
    }
    
    // For WITHDRAWAL transactions, show the source account customer
    if (transaction.transactionType === 'WITHDRAWAL' && transaction.fromAccount?.customer?.user) {
      const user = transaction.fromAccount.customer.user;
      const result = `${user.firstName} ${user.lastName}`;
      console.log('WITHDRAWAL - returning fromAccount customer:', result);
      return result;
    }
    
    // For TRANSFER transactions, show both customers if available
    if (transaction.transactionType === 'TRANSFER') {
      let customerInfo = '';
      
      if (transaction.fromAccount?.customer?.user) {
        const fromUser = transaction.fromAccount.customer.user;
        customerInfo += `From: ${fromUser.firstName} ${fromUser.lastName}`;
      }
      
      if (transaction.toAccount?.customer?.user) {
        const toUser = transaction.toAccount.customer.user;
        if (customerInfo) customerInfo += ' | ';
        customerInfo += `To: ${toUser.firstName} ${toUser.lastName}`;
      }
      
      if (customerInfo) {
        console.log('TRANSFER - returning both customers:', customerInfo);
        return customerInfo;
      }
    }
    
    // Fallback: try to get any available customer name
    if (transaction.fromAccount?.customer?.user) {
      const user = transaction.fromAccount.customer.user;
      const result = `${user.firstName} ${user.lastName}`;
      console.log('Fallback - returning fromAccount customer:', result);
      return result;
    }
    if (transaction.toAccount?.customer?.user) {
      const user = transaction.toAccount.customer.user;
      const result = `${user.firstName} ${user.lastName}`;
      console.log('Fallback - returning toAccount customer:', result);
      return result;
    }
    
    console.log('No customer name found, returning Unknown Customer');
    return 'Unknown Customer';
  }

  getAccountNumber(transaction: Transaction): string {
    console.log('=== getAccountNumber Debug ===');
    console.log('Transaction:', transaction);
    console.log('Transaction type:', transaction.transactionType);
    console.log('FromAccount:', transaction.fromAccount);
    console.log('ToAccount:', transaction.toAccount);
    
    // For DEPOSIT transactions, show the destination account
    if (transaction.transactionType === 'DEPOSIT' && transaction.toAccount?.accountNumber) {
      console.log('DEPOSIT - returning toAccount number:', transaction.toAccount.accountNumber);
      return transaction.toAccount.accountNumber;
    }
    
    // For WITHDRAWAL transactions, show the source account
    if (transaction.transactionType === 'WITHDRAWAL' && transaction.fromAccount?.accountNumber) {
      console.log('WITHDRAWAL - returning fromAccount number:', transaction.fromAccount.accountNumber);
      return transaction.fromAccount.accountNumber;
    }
    
    // For TRANSFER transactions, show both accounts if available
    if (transaction.transactionType === 'TRANSFER') {
      if (transaction.fromAccount?.accountNumber && transaction.toAccount?.accountNumber) {
        const result = `${transaction.fromAccount.accountNumber} → ${transaction.toAccount.accountNumber}`;
        console.log('TRANSFER - returning both account numbers:', result);
        return result;
      } else if (transaction.fromAccount?.accountNumber) {
        console.log('TRANSFER - returning fromAccount number:', transaction.fromAccount.accountNumber);
        return transaction.fromAccount.accountNumber;
      } else if (transaction.toAccount?.accountNumber) {
        console.log('TRANSFER - returning toAccount number:', transaction.toAccount.accountNumber);
        return transaction.toAccount.accountNumber;
      }
    }
    
    // Fallback: try to get any available account number
    if (transaction.fromAccount?.accountNumber) {
      console.log('Fallback - returning fromAccount number:', transaction.fromAccount.accountNumber);
      return transaction.fromAccount.accountNumber;
    }
    if (transaction.toAccount?.accountNumber) {
      console.log('Fallback - returning toAccount number:', transaction.toAccount.accountNumber);
      return transaction.toAccount.accountNumber;
    }
    
    console.log('No account number found, returning N/A');
    return 'N/A';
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

  refreshTransactions(): void {
    this.loadTransactions();
  }
}
