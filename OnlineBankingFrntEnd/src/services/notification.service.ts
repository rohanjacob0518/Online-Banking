import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private customerStatusChangedSource = new BehaviorSubject<{customerId: number, isActive: boolean} | null>(null);
  customerStatusChanged$ = this.customerStatusChangedSource.asObservable();

  notifyCustomerStatusChanged(customerId: number, isActive: boolean): void {
    this.customerStatusChangedSource.next({ customerId, isActive });
  }

  clearNotification(): void {
    this.customerStatusChangedSource.next(null);
  }
}
