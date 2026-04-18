import { Component, OnInit } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { routes } from './app/app.routes';
import { HeaderComponent } from './components/shared/header/header.component';
import { SidebarComponent } from './components/shared/sidebar/sidebar.component';
import { AuthService } from './services/auth.service';
import { provideHttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, SidebarComponent],
  template: `
    <div class="app">
      <app-header *ngIf="shouldShowLayout()"></app-header>
      
      <div class="app-body" [class.with-sidebar]="shouldShowLayout()">
        <app-sidebar *ngIf="shouldShowLayout()"></app-sidebar>
        
        <main class="main-content" [class.full-width]="!shouldShowLayout()">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-body {
      flex: 1;
      display: flex;
    }

    .app-body.with-sidebar {
      background: #f8fafc;
    }

    .main-content {
      flex: 1;
      overflow-y: auto;
    }

    .main-content.full-width {
      width: 100%;
    }

    @media (max-width: 768px) {
      .app-body.with-sidebar {
        flex-direction: column;
      }
    }
  `]
})
export class App implements OnInit {
  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.setupSessionManagement();
  }

  shouldShowLayout(): boolean {
    return this.authService.isAuthenticated();
  }
}

bootstrapApplication(App, {
  providers: [
    provideRouter(routes),
    provideHttpClient()
  ]
});