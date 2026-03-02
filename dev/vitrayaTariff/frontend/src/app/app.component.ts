import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { HeaderComponent } from './shared/components/header/header.component';
import { FooterComponent } from './shared/components/footer/footer.component';

import { LocalStorageService } from './core/services/local-storage.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent],
  template: `
    <div class="app-container" [class.auth-layout]="isAuthRoute">
      <app-header *ngIf="!isAuthRoute"></app-header>
      <main class="main-content" [class.auth-content]="isAuthRoute">
        <router-outlet></router-outlet>
      </main>
      <app-footer *ngIf="!isAuthRoute"></app-footer>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      position: relative;
      overflow-x: hidden;
    }
    
    .app-container:not(.auth-layout) {
      background: var(--gradient-bg);
      position: relative;
    }
    
    .app-container:not(.auth-layout)::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-image: 
        radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
        radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.2) 0%, transparent 50%);
      pointer-events: none;
      z-index: -1;
      animation: backgroundFloat 20s ease-in-out infinite;
    }
    
    @keyframes backgroundFloat {
      0%, 100% {
        transform: translate(0, 0) rotate(0deg);
        opacity: 0.3;
      }
      33% {
        transform: translate(30px, -30px) rotate(1deg);
        opacity: 0.6;
      }
      67% {
        transform: translate(-20px, 20px) rotate(-1deg);
        opacity: 0.4;
      }
    }
    
    .main-content {
      flex: 1;
      position: relative;
    }
    
    .main-content:not(.auth-content) {
      margin-top: 70px;
      padding: 32px;
      min-height: calc(100vh - 70px);
      background: rgba(255, 255, 255, 0.02);
      backdrop-filter: blur(1px);
      -webkit-backdrop-filter: blur(1px);
    }
    
    .auth-content {
      padding: 0;
      min-height: 100vh;
      background: rgba(0, 0, 0, 0.1);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }
    
    .auth-layout {
      background: var(--gradient-bg);
      background-attachment: fixed;
      position: relative;
    }
    
    .auth-layout::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-image: 
        radial-gradient(circle at 25% 75%, rgba(102, 51, 255, 0.4) 0%, transparent 50%),
        radial-gradient(circle at 75% 25%, rgba(255, 51, 153, 0.4) 0%, transparent 50%),
        radial-gradient(circle at 50% 50%, rgba(51, 153, 255, 0.3) 0%, transparent 50%);
      pointer-events: none;
      z-index: -1;
      animation: authBackgroundFloat 15s ease-in-out infinite;
    }
    
    @keyframes authBackgroundFloat {
      0%, 100% {
        transform: scale(1) rotate(0deg);
        opacity: 0.4;
      }
      50% {
        transform: scale(1.1) rotate(2deg);
        opacity: 0.7;
      }
    }
    
    @media (max-width: 768px) {
      .main-content:not(.auth-content) {
        padding: 20px 16px;
        margin-top: 70px;
      }
      
      .app-container:not(.auth-layout)::before,
      .auth-layout::before {
        animation-duration: 25s;
      }
    }
    
    @media (max-width: 480px) {
      .main-content:not(.auth-content) {
        padding: 16px 12px;
      }
    }
    
    /* Enhanced glass effects for better performance */
    .main-content {
      transform: translateZ(0);
      will-change: transform;
    }
    
    /* Smooth scroll */
    .app-container {
      scroll-behavior: smooth;
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Vitraya Tariff Management System';
  isAuthRoute = false;
  private routerSubscription: Subscription = new Subscription();

  constructor(private router: Router, private localStorageService: LocalStorageService) {}

  ngOnInit(): void {
    debugger

    this.localStorageService.getToken()
    if (this.localStorageService.getToken()) {
      // User is authenticated
    } else {
      this.router.navigate(['/auth/login']);
    }
    // Listen to router events to determine if we're on auth routes
    this.routerSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.isAuthRoute = event.url.startsWith('/auth');
      });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }
}
