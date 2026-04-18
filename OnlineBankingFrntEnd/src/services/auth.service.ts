import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, Observable, of, tap, throwError } from 'rxjs';
import { User, Role } from '../models/user.model';
import { environment } from '../environments/environment';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private apiUrl = environment.apiUrl + '/users';

  constructor(private http: HttpClient) {
    this.checkStoredUser();
  }

  private checkStoredUser(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user && user.userId && user.role) {
          this.currentUserSubject.next(user);
        } else {
          localStorage.removeItem('currentUser');
        }
      } catch (error) {
        localStorage.removeItem('currentUser');
      }
    }
  }

  login(username: string, password: string, userType?: string): Observable<User> {
    const credentials = { username, password, userType };
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        console.log('=== LOGIN RESPONSE DEBUG ===');
        console.log('Raw response:', response);
        
        const user: User = {
          userId: response.userId,
          username: response.username,
          firstName: response.firstName,
          lastName: response.lastName,
          email: response.email,
          phone: response.phone,
          role: response.role,
          isActive: response.isActive,
          createdAt: response.createdAt ? new Date(response.createdAt) : new Date(),
          lastLogin: response.lastLogin ? new Date(response.lastLogin) : undefined,
          customerId: response.customerId,
          customerSsn: response.customerSsn,
          customerAddress: response.customerAddress,
          customerCity: response.customerCity,
          customerState: response.customerState,
          customerPostalCode: response.customerPostalCode,
          customerIsVerified: response.customerIsVerified
        };
        
        if (response.customerId) {
          user.customer = {
            customerId: response.customerId,
            ssn: response.customerSsn,
            address: response.customerAddress,
            city: response.customerCity,
            state: response.customerState,
            postalCode: response.customerPostalCode,
            isVerified: response.customerIsVerified || false
          };
        }
        
        console.log('Converted user object:', user);
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      }),
      catchError(this.handleError)
    );
  }

  getRedirectUrl(user: User): string {
    switch (user.role.roleName.toUpperCase()) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'EMPLOYEE':
        return '/employee/dashboard';
      case 'CUSTOMER':
        return '/customer/dashboard';
      default:
        return '/login';
    }
  }

  getLogoutRedirectUrl(): string {
    return '/login';
  }

  customerLogin(username: string, password: string): Observable<User> {
    return this.login(username, password);
  }

  // Helper method to include current user information in requests
  private includeCurrentUser(data: any): any {
    const currentUser = this.getCurrentUser();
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

  registerCustomer(customerData: any): Observable<User> {
    const requestData = this.includeCurrentUser(customerData);
    
    return this.http.post<User>(`${this.apiUrl}/register`, requestData).pipe(
      catchError(this.handleError)
    );
  }

  addEmployee(employeeData: any): Observable<User> {
    const requestData = this.includeCurrentUser(employeeData);
    
    return this.http.post<User>(`${this.apiUrl}/admin/add-employee`, requestData).pipe(
      catchError(this.handleError)
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}).pipe(
      tap(() => {
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
      }),
      catchError(error => {
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
        return throwError(() => error);
      })
    );
  }

  logoutAndRedirect(router: any): void {
    this.logout().subscribe({
      next: () => {
        const redirectUrl = this.getLogoutRedirectUrl();
        router.navigate([redirectUrl]);
      },
      error: () => {
        const redirectUrl = this.getLogoutRedirectUrl();
        router.navigate([redirectUrl]);
      }
    });
  }

  private handleError(error: HttpErrorResponse) {
    console.log(error);
    let errorMessage = 'An unknown error occurred!';
    if (error.error?.message) {
      errorMessage = error.error.message;
    }
    return throwError(() => new Error(errorMessage));
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  hasRole(roleName: string): boolean {
    const user = this.getCurrentUser();
    return user?.role.roleName === roleName;
  }

  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    return user?.role.roleName === 'ADMIN';
  }

  setupSessionManagement(): void {
    window.addEventListener('beforeunload', () => {
    });

    setInterval(() => {
      this.validateSession();
    }, 5 * 60 * 1000);
  }

  private validateSession(): void {
    const user = this.getCurrentUser();
    if (user && user.userId) {
      if (!user.role || !user.role.roleName) {
        this.logout().subscribe();
      }
    }
  }
}