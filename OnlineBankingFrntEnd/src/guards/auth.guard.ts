import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    if (this.authService.isAuthenticated()) {
      return true;
    }
    
    // Clear any stale data and redirect to appropriate login page
    const logoutRedirectUrl = this.authService.getLogoutRedirectUrl();
    this.authService.logout().subscribe(() => {
      this.router.navigate([logoutRedirectUrl]);
    });
    
    return false;
  }
}