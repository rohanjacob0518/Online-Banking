import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  currentUser: User | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  hasRole(role: string): boolean {
    return this.authService.hasRole(role);
  }

  getDashboardTitle(): string {
    if (!this.currentUser) return '';
    switch (this.currentUser.role.roleName) {
      case 'ADMIN': return 'Admin Panel';
      case 'EMPLOYEE': return 'Employee Portal';
      case 'CUSTOMER': return 'Customer Portal';
      default: return 'Dashboard';
    }
  }
}