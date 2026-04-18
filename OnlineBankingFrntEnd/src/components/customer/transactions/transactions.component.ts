import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TransactionService } from '../../../services/transaction.service';
import { AuthService } from '../../../services/auth.service';
import { Transaction } from '../../../models/transaction.model';

@Component({
  selector: 'app-customer-transactions',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class CustomerTransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  loading = false;
  error: string | null = null;

  constructor(private txService: TransactionService, private auth: AuthService) {}

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    const customerId = user?.customerId || user?.customer?.customerId;
    if (!user || !customerId) { 
      console.error('No customer ID found for current user');
      return; 
    }
    this.loading = true;
    // TODO (Spring Boot): GET {API}/customers/{customerId}/transactions
    // Replace mock call with HTTP request in TransactionService
    this.txService.getAllTransactionsByUser(customerId).subscribe({
      next: (data: Transaction[]) => { this.transactions = data; this.loading = false; },
      error: () => { this.error = 'Failed to load transactions'; this.loading = false; }
    });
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
}
