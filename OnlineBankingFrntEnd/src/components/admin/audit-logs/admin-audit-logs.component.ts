import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuditLogService, AuditLog, AuditLogFilter } from '../../../services/audit-log.service';

@Component({
  selector: 'app-admin-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-audit-logs.component.html',
  styleUrls: ['./admin-audit-logs.component.css']
})
export class AdminAuditLogsComponent implements OnInit {
  auditLogs: AuditLog[] = [];
  filteredLogs: AuditLog[] = [];
  isLoading = false;
  errorMessage = '';
  
  // Filter properties
  filter: AuditLogFilter = {};
  availableActions: string[] = [];
  availableTables: string[] = [];

  constructor(private auditLogService: AuditLogService) {}

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.auditLogService.getAllAuditLogs().subscribe({
      next: (logs) => {
        
        if (logs && Array.isArray(logs)) {
          this.auditLogs = this.processAuditLogs(logs);
        } else if (logs && typeof logs === 'object') {
          
          this.auditLogs = this.processAuditLogs([logs]);
        } else {
          this.auditLogs = [];
        }
        
        
        this.filteredLogs = [...this.auditLogs];
        this.extractFilterOptions();
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading audit logs:', error);
        this.errorMessage = 'Failed to load audit logs. Please try again.';
        this.isLoading = false;
      }
    });
  }



  getStatusClass(isActive: boolean): string {
    return isActive ? 'status-active' : 'status-inactive';
  }

  getActionClass(action: string): string {
    switch (action.toUpperCase()) {
      case 'CREATE':
        return 'action-create';
      case 'UPDATE':
        return 'action-update';
      case 'DELETE':
        return 'action-delete';
      case 'LOGIN':
        return 'action-login';
      case 'LOGOUT':
        return 'action-logout';
      default:
        return 'action-default';
    }
  }

  
  private processAuditLogs(logs: any[]): AuditLog[] {
    return logs.map(log => {
     
      const processedLog: AuditLog = {
        logId: log.logId || 0,
        user: {
          userId: log.user?.userId || 0,
          username: log.user?.username || '',
          firstName: log.user?.firstName || '',
          lastName: log.user?.lastName || '',
          email: log.user?.email || '',
          phone: log.user?.phone || '',
          isActive: log.user?.isActive || false,
          createdAt: this.parseDate(log.user?.createdAt) || new Date(),
          lastLogin: log.user?.lastLogin ? this.parseDate(log.user.lastLogin) : undefined,
          role: {
            roleId: log.user?.role?.roleId || 0,
            roleName: log.user?.role?.roleName || '',
            description: log.user?.role?.description || ''
          }
        },
        action: log.action || '',
        tableName: log.tableName || '',
        recordId: log.recordId || 0,
        modifiedBy: log.modifiedBy || '',
        timestamp: this.parseDate(log.timestamp) || new Date()
      };
      
      return processedLog;
    });
  }

 
  private parseDate(dateValue: any): Date | null {
    if (!dateValue) return null;
    
    
    if (dateValue instanceof Date) return dateValue;
    
    
    if (typeof dateValue === 'string') {
      
      if (dateValue.includes(',')) {
        const parts = dateValue.split(',').map(Number);
        if (parts.length >= 6) {
         
          return new Date(parts[0], parts[1] - 1, parts[2], parts[3], parts[4], parts[5]);
        }
      }
      
  
      const parsed = new Date(dateValue);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    
   
    if (typeof dateValue === 'number') {
      return new Date(dateValue);
    }
    
    
    return null;
  }

  // Filter methods
  extractFilterOptions(): void {
    if (this.auditLogs.length > 0) {
      this.availableActions = [...new Set(this.auditLogs.map(log => log.action))];
      this.availableTables = [...new Set(this.auditLogs.map(log => log.tableName))];
    }
  }

  applyFilters(): void {
    this.filteredLogs = this.auditLogs.filter(log => {
      let matches = true;
      
      if (this.filter.action && log.action !== this.filter.action) {
        matches = false;
      }
      
      if (this.filter.tableName && log.tableName !== this.filter.tableName) {
        matches = false;
      }
      
      if (this.filter.dateFrom && log.timestamp) {
        const logDate = new Date(log.timestamp);
        const fromDate = new Date(this.filter.dateFrom);
        if (logDate < fromDate) {
          matches = false;
        }
      }
      
      if (this.filter.dateTo && log.timestamp) {
        const logDate = new Date(log.timestamp);
        const toDate = new Date(this.filter.dateTo);
        if (logDate > toDate) {
          matches = false;
        }
      }
      
      return matches;
    });
  }

  clearFilters(): void {
    this.filter = {};
    this.filteredLogs = [...this.auditLogs];
  }

  hasActiveFilters(): boolean {
    return !!(this.filter.action || this.filter.tableName || this.filter.dateFrom || this.filter.dateTo);
  }

  
  formatDate(date: any): string {
    if (!date) return 'N/A';
    
    try {
      
      if (Array.isArray(date)) {
        const [year, month, day, hour, minute, second] = date;
        return new Date(year, month - 1, day, hour, minute, second).toLocaleDateString();
      }
      
      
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
