import { Injectable } from '@angular/core';
import { Observable, map, catchError, timeout, throwError } from 'rxjs';
import { Customer, CustomerDisplay } from '../models/customer.model';
import { environment } from '../environments/environment';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private apiUrl = environment.apiUrl + '/customers';
  private readonly TIMEOUT_MS = 10000;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  // Helper method to include current user information in requests
  private includeCurrentUser(data: any): any {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      return {
        ...data,
        currentUser: {
          username: currentUser.username,
          userId: currentUser.userId,
          roleName: currentUser.role?.roleName
        }
      };
    }
    return data;
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      console.error('Full Backend Error Response:', error.error);
      
      if (error.status === 400 && error.error) {
        if (typeof error.error === 'string') {
          errorMessage = error.error;
        } else if (error.error.message) {
          errorMessage = error.error.message;
          if (error.error.errors || error.error.fieldErrors) {
            console.error('Field validation errors:', error.error.errors || error.error.fieldErrors);
          }
        }
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
        if (error.error && error.error.message) {
          errorMessage = error.error.message;
        }
      }
      
      console.error('HTTP Error Details:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        error: error.error,
        fullErrorObject: JSON.stringify(error.error, null, 2)
      });
    }
    
    console.error('CustomerService Error:', error);
    return throwError(() => new Error(errorMessage));
  }

  getAllCustomers(): Observable<Customer[]> {
    console.log('=== getAllCustomers HTTP Request ===');
    console.log('Making GET request to:', `${this.apiUrl}`);
    
    return this.http.get<Customer[]>(`${this.apiUrl}`)
      .pipe(
        timeout(this.TIMEOUT_MS),
        map(response => {
          console.log('=== getAllCustomers HTTP Response ===');
          console.log('Raw response:', response);
          console.log('Response type:', typeof response);
          if (Array.isArray(response) && response.length > 0) {
            console.log('First customer in response:', response[0]);
            console.log('First customer keys:', Object.keys(response[0]));
            if (response[0].user) {
              console.log('First customer user object:', response[0].user);
              console.log('First customer user keys:', Object.keys(response[0].user));
              console.log('First customer user isActive:', response[0].user.isActive);
              console.log('First customer user isActive type:', typeof response[0].user.isActive);
            }
          }
          console.log('=====================================');
          return response;
        }),
        catchError(this.handleError)
      );
  }

  advancedSearchCustomers(name?: string, ssn?: string, status?: string, city?: string): Observable<Customer[]> {
    let url = `${this.apiUrl}/search/advanced?`;
    const params: string[] = [];
    
    if (name) params.push(`name=${encodeURIComponent(name)}`);
    if (ssn) params.push(`ssn=${encodeURIComponent(ssn)}`);
    if (status) params.push(`status=${encodeURIComponent(status)}`);
    if (city) params.push(`city=${encodeURIComponent(city)}`);
    
    url += params.join('&');
    
    return this.http.get<Customer[]>(url)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  getAllCustomersForDisplay(): Observable<CustomerDisplay[]> {
    return this.getAllCustomers().pipe(
      map(customers => {
        console.log('Raw customers from backend:', customers);
        if (customers.length > 0) {
          console.log('First raw customer:', customers[0]);
          console.log('First customer keys:', Object.keys(customers[0]));
          if (customers[0].user) {
            console.log('First customer user object:', customers[0].user);
            console.log('First customer user keys:', Object.keys(customers[0].user));
          }
        }
        return customers.map(customer => this.mapToCustomerDisplay(customer));
      })
    );
  }

  getCustomerById(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.apiUrl}/${id}`)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  createCustomer(customer: Omit<Customer, 'customerId' | 'isVerified'>): Observable<Customer> {
    return this.http.post<Customer>(`${this.apiUrl}/register`, customer)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  updateCustomer(id: number, customer: Partial<Customer>): Observable<Customer> {
    const requestData = this.includeCurrentUser(customer);
    return this.http.put<Customer>(`${this.apiUrl}/${id}`, requestData)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  updateCustomerProfile(customerId: number, updateData: any): Observable<any> {
    const requestData = this.includeCurrentUser(updateData);
    return this.http.put<any>(`${this.apiUrl}/${customerId}`, requestData)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  deactivateCustomer(customerId: number): Observable<any> {
    const url = `${this.apiUrl}/${customerId}/status`;
    const payload = this.includeCurrentUser({ isActive: false });
    
    console.log('deactivateCustomer - Making HTTP PATCH request to:', url);
    console.log('deactivateCustomer - Request payload:', payload);
    
    return this.http.patch<any>(url, payload, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      timeout(this.TIMEOUT_MS),
      catchError((error) => {
        console.error('deactivateCustomer - HTTP Error:', error);
        console.error('deactivateCustomer - Error details:', {
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          error: error.error
        });
        return this.handleError(error);
      })
    );
  }

  searchCustomers(searchTerm: string): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.apiUrl}/search?q=${searchTerm}`)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  searchCustomersForDisplay(searchTerm: string): Observable<CustomerDisplay[]> {
    return this.searchCustomers(searchTerm).pipe(
      map(customers => customers.map(customer => this.mapToCustomerDisplay(customer)))
    );
  }

  private mapToCustomerDisplay(customer: Customer): CustomerDisplay {
    try {
      console.log('Mapping customer:', customer);
      console.log('Customer user object:', customer.user);
      
      // Enhanced logging for isActive field
      console.log('Customer user isActive value:', customer.user?.isActive);
      console.log('Customer user isActive type:', typeof customer.user?.isActive);
      console.log('Customer user keys:', customer.user ? Object.keys(customer.user) : 'No user object');
      
      const result = {
        customerId: customer.customerId,
        username: customer.user?.username || 'N/A',
        ssn: customer.ssn || 'N/A',
        firstName: customer.user?.firstName || 'N/A',
        lastName: customer.user?.lastName || 'N/A',
        email: customer.user?.email || 'N/A',
        phone: customer.user?.phone || 'N/A',
        address: {
          street: customer.address || 'N/A',
          city: customer.city || 'N/A',
          state: customer.state || 'N/A',
          zipCode: customer.postalCode || 'N/A',
          country: customer.country || 'USA'
        },
        city: customer.city || 'N/A',
        state: customer.state || 'N/A',
        postalCode: customer.postalCode || 'N/A',
        isActive: customer.user?.isActive ?? false, // Changed default to false and added better logging
        isVerified: customer.isVerified ?? false,
        createdAt: customer.user?.createdAt ? new Date(customer.user.createdAt) : new Date(),
        lastLogin: customer.user?.lastLogin ? new Date(customer.user.lastLogin) : undefined,
        roleName: customer.user?.role?.roleName || 'N/A'
      };
      
      console.log('Mapped result isActive:', result.isActive);
      console.log('Mapped result:', result);
      return result;
    } catch (error) {
      console.error('Error mapping customer:', error, customer);
      // Return a default customer display object if mapping fails
      return {
        customerId: customer.customerId || 0,
        username: 'Error',
        ssn: 'Error',
        firstName: 'Error',
        lastName: 'Error',
        email: 'Error',
        phone: 'Error',
        address: {
          street: 'Error',
          city: 'Error',
          state: 'Error',
          zipCode: 'Error',
          country: 'USA'
        },
        city: 'Error',
        state: 'Error',
        postalCode: 'Error',
        isActive: false,
        isVerified: false,
        createdAt: new Date(),
        lastLogin: undefined,
        roleName: 'Error'
      };
    }
  }


  updateCustomerDetails(customerId: number, updateData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
  }): Observable<Customer> {
    const url = `${this.apiUrl}/${customerId}`;
    
    console.log('=== UPDATE CUSTOMER DETAILS DEBUG ===');
    console.log('Customer ID:', customerId);
    console.log('API URL:', url);
    console.log('Raw updateData received:', updateData);
    
    Object.keys(updateData).forEach(key => {
      const value = updateData[key as keyof typeof updateData];
      console.log(`${key}: "${value}" (type: ${typeof value}, length: ${value?.length || 0})`);
    });
    
    const sanitizedData = {
      firstName: updateData.firstName?.trim() || '',
      lastName: updateData.lastName?.trim() || '',
      email: updateData.email?.trim() || '',
      phone: updateData.phone?.trim() || '',
      address: updateData.address?.trim() || '',
      city: updateData.city?.trim() || '',
      state: updateData.state?.trim() || '',
      postalCode: updateData.postalCode?.trim() || ''
    };
    
    console.log('After sanitization:');
    Object.keys(sanitizedData).forEach(key => {
      const value = sanitizedData[key as keyof typeof sanitizedData];
      console.log(`${key}: "${value}" (length: ${value?.length || 0})`);
    });
    
    const emptyFields = Object.keys(sanitizedData).filter(key => {
      const value = sanitizedData[key as keyof typeof sanitizedData];
      return !value || value.trim() === '' || value === 'N/A' || value === 'Error';
    });
    
    if (emptyFields.length > 0) {
      console.error('ERROR: Empty or invalid fields detected:', emptyFields);
      console.error('Field values:', sanitizedData);
      return throwError(() => new Error(`Empty or invalid required fields: ${emptyFields.join(', ')}`));
    }
    
    const requestData = this.includeCurrentUser(sanitizedData);
    
    console.log('Final request body being sent:', JSON.stringify(requestData, null, 2));
    console.log('=== END DEBUG ===');
    
    return this.http.put<Customer>(url, requestData, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      timeout(this.TIMEOUT_MS),
      catchError((error) => {
        console.error('Update customer details failed:', error);
        return this.handleError(error);
      })
    );
  }

  toggleCustomerVerification(customerId: number, isVerified: boolean): Observable<Customer> {
    const payload = this.includeCurrentUser({ isVerified });
    return this.http.patch<Customer>(`${this.apiUrl}/${customerId}/verification`, payload)
      .pipe(
        timeout(this.TIMEOUT_MS),
        catchError(this.handleError)
      );
  }

  toggleCustomerStatus(customerId: number, isActive: boolean): Observable<any> {
    const url = `${this.apiUrl}/${customerId}/status`;
    const payload = this.includeCurrentUser({ isActive });
    
    console.log('toggleCustomerStatus - Making HTTP PATCH request to:', url);
    console.log('toggleCustomerStatus - Request payload:', payload);
    console.log('toggleCustomerStatus - Request payload JSON:', JSON.stringify(payload));
    
    return this.http.patch<any>(url, payload, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      timeout(this.TIMEOUT_MS),
      catchError((error) => {
        console.error('toggleCustomerStatus - HTTP Error:', error);
        console.error('toggleCustomerStatus - Error details:', {
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          error: error.error
        });
        return this.handleError(error);
      })
    );
  }


}