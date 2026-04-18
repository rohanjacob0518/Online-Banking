import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Transaction, TransactionForEmployee, TransactionType, TransactionStatus } from '../models/transaction.model';
import { environment } from '../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private apiUrl = environment.apiUrl + '/transactions';

  constructor(private http: HttpClient) {}

  /**
   * Get all transactions for employee view
   */
  getAllTransactionsForEmployee(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}`);
  }

  /**
   * Get all transactions
   */
  getAllTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}`);
  }

  /**
   * Get all transactions for a given user
   */
  getAllTransactionsByUser(userId: number): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}/customers/${userId}/transactions`);
  }

  /**
   * Get all transactions for a given account
   */
  getTransactionsByAccountId(accountId: number): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}/account/${accountId}`);
  }

  /**
   * Transfer money
   */
  transfer(payload: {
    fromAccountNumber: string;
    toAccountNumber: string;
    amount: number;
    description?: string;
  }): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.apiUrl}/transfer`, payload);
  }

  /**
   * Create deposit
   */
  createDeposit(deposit: {
    accountId: number;
    amount: number;
    description: string;
  }): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.apiUrl}/deposit`, deposit);
  }

  /**
   * Create withdrawal
   */
  createWithdrawal(withdrawal: {
    accountId: number;
    amount: number;
    description: string;
  }): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.apiUrl}/withdrawal`, withdrawal);
  }
}
