import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = environment.apiUrl + '/users';

  constructor(private http: HttpClient) {}

  /**
   * Update user profile information
   */
  updateUserProfile(userId: number, updateData: any): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${userId}/profile`, updateData);
  }

  /**
   * Get user profile by ID
   */
  getUserProfile(userId: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${userId}/profile`);
  }

  /**
   * Update customer information
   */
  updateCustomerInfo(customerId: number, updateData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/customers/${customerId}`, updateData);
  }

  /**
   * Change user password
   */
  changePassword(userId: number, payload: { oldPassword: string; newPassword: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${userId}/change-password`, payload);
  }
}
