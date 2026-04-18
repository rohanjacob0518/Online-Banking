import { Injectable } from '@angular/core';
import { Observable, catchError, timeout, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../environments/environment';

export interface AuditLog {
  logId: number;
  user: {
    userId: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    isActive: boolean;
    createdAt: Date | null;
    lastLogin?: Date | null;
    role: {
      roleId: number;
      roleName: string;
      description?: string;
    };
  };
  action: string;
  tableName: string;
  recordId: number;
  modifiedBy: string;
  timestamp: Date | null;
}

export interface AuditLogFilter {
  action?: string;
  tableName?: string;
  dateFrom?: string;
  dateTo?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuditLogService {
  private apiUrl = environment.apiUrl + '/audit-logs';
  private readonly TIMEOUT_MS = 10000; // 10 seconds timeout

  constructor(private http: HttpClient) { }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      }
      console.error('HTTP Error Details:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        error: error.error
      });
    }
    
    console.error('AuditLogService Error:', error);
    return throwError(() => new Error(errorMessage));
  }

  getAllAuditLogs(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.apiUrl)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  getAuditLogsByTable(tableName: string): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(`${this.apiUrl}/table/${tableName}`)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  getAuditLogsByUser(username: string): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(`${this.apiUrl}/user/${username}`)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  filterAuditLogs(filter: AuditLogFilter): Observable<AuditLog[]> {
    let params = new URLSearchParams();
    
    if (filter.action) params.append('action', filter.action);
    if (filter.tableName) params.append('tableName', filter.tableName);
    if (filter.dateFrom) params.append('dateFrom', filter.dateFrom);
    if (filter.dateTo) params.append('dateTo', filter.dateTo);

    const url = `${this.apiUrl}/filter?${params.toString()}`;
    
    return this.http.get<AuditLog[]>(url)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }
}