import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';
import { Account, AccountType, AccountStatus } from '../models/account.model';
import { CreateAccountRequest } from '../models/create-account-request.model';
import { environment } from '../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  private apiUrl = environment.apiUrl + '/accounts';

  constructor(private http: HttpClient) { }

  getAllAccounts(): Observable<Account[]> {
    console.log('AccountService: Fetching all accounts from:', `${this.apiUrl}`);
    console.log('AccountService: Starting HTTP request...');
    
    return this.http.get<Account[]>(`${this.apiUrl}`).pipe(
      timeout(30000),
      catchError((error) => {
        console.error('AccountService: Error fetching accounts:', error);
        console.error('AccountService: Error type:', typeof error);
        console.error('AccountService: Error status:', error.status);
        return throwError(() => error);
      })
    );
  }

  getAccountById(id: number): Observable<Account> {
    return this.http.get<Account>(`${this.apiUrl}/${id}`);
  }

  getAccountsByCustomerId(customerId: number): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.apiUrl}/customer/${customerId}`);
  }

  createAccount(request: CreateAccountRequest): Observable<Account> {
    return this.http.post<Account>(`${this.apiUrl}`, request);
  }

  updateAccount(id: number, account: Partial<Account>): Observable<Account> {
    return this.http.put<Account>(`${this.apiUrl}/${id}`, account);
  }

  filterAccounts(type?: AccountType, status?: AccountStatus): Observable<Account[]> {
    let url = `${this.apiUrl}/filter`;
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (status) params.append('status', status);
    if (params.toString()) {
      url += '?' + params.toString();
    }
    return this.http.get<Account[]>(url);
  }

  freezeAccount(accountId: number, reason?: string): Observable<any> {
    const request = { accountId, reason };
    return this.http.post<any>(`${this.apiUrl}/${accountId}/freeze`, request);
  }
}