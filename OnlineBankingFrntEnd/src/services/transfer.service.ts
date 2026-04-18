import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface MoneyTransferRequest {
  fromAccount: string;
  toAccount: string;
  amount: number;
  transactionType: string;
  description?: string;
}

export interface TransferResponse {
  transactionId: number;
  fromAccount: string;
  toAccount: string;
  amount: number;
  status: string;
  description: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class TransferService {
  private apiUrl = environment.apiUrl + '/transfer';

  constructor(private http: HttpClient) { }

  /**
   * Process a money transfer between two accounts
   * @param transferRequest The transfer request
   * @returns Observable of the transfer response
   */
  processTransfer(transferRequest: MoneyTransferRequest): Observable<TransferResponse> {
    return this.http.post<TransferResponse>(this.apiUrl, transferRequest);
  }
}
