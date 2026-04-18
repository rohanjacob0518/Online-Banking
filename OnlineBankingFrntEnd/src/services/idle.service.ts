import { Injectable, NgZone, Inject } from '@angular/core';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class IdleService {
  private timeoutMs = 10 * 60 * 1000;
  private timer: any;

  constructor(
    private auth: AuthService, 
    private zone: NgZone,
    private router: Router
  ) {}

  startWatch() {
    this.resetTimer();
    ['mousemove','keydown','click','scroll','touchstart'].forEach(evt => {
      window.addEventListener(evt, () => this.resetTimer(), { passive: true });
    });
  }

  private resetTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.zone.run(() => {
        this.auth.logoutAndRedirect(this.router);
      });
    }, this.timeoutMs);
  }
}
