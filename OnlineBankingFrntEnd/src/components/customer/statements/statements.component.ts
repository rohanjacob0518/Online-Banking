import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatementService } from '../../../services/statement.service';
import { Statement } from '../../../models/statement.model';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-statements',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './statements.component.html',
  styleUrls: ['./statements.component.css']
})
export class StatementsComponent implements OnInit {
  items: Statement[] = [];
  loading = true;

  constructor(
    private svc: StatementService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    const customerId = currentUser?.customerId || currentUser?.customer?.customerId;
    if (!currentUser || !customerId) {
      console.error('No customer ID found for current user');
      return;
    }
    
    this.svc.listByUser(customerId).subscribe(list => { 
      this.items = list; 
      this.loading = false; 
    });
  }

  download(s: Statement) {
    this.svc.download(s.userId, s.month, s.year).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `statement_${s.year}_${s.month}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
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
