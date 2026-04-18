import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface Task {
  icon: string;
  title: string;
  description?: string;
  status: 'pending' | 'in-progress' | 'completed';
}

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './employee-dashboard.component.html',
  styleUrls: ['./employee-dashboard.component.css']
})
export class EmployeeDashboardComponent implements OnInit {
  tasks: Task[] = [];

  ngOnInit(): void {
    // Placeholder tasks (later replaced with backend service call)
    this.tasks = [
      {
        icon: '📝',
        title: 'KYC Verifications',
        description: 'Complete verification for pending customers',
        status: 'pending'
      },
      {
        icon: '💰',
        title: 'Transaction Approvals',
        description: 'Review pending transactions for approval',
        status: 'in-progress'
      },
      {
        icon: '📊',
        title: 'Monthly Reports',
        description: 'Prepare reports for management review',
        status: 'completed'
      }
    ];

    // 🔜 Later: fetch tasks from backend
    // this.taskService.getEmployeeTasks().subscribe(data => this.tasks = data);
  }
}
