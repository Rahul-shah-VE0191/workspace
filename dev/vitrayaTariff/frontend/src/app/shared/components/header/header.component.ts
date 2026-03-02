import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonComponent } from '../../ui/button.component';
import { IconComponent } from '../../ui/icon.component';
import { AuthService } from '@app/features/auth/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule,
    ButtonComponent,
    IconComponent
  ],
  template: `
    <header class="header-toolbar">
      <div class="header-container">
        <!-- Logo and Title -->
        <div class="logo-section">
          <app-button variant="secondary" class="menu-button" (click)="toggleMobileMenu()">
            <app-icon name="menu"></app-icon>
          </app-button>
          <div class="logo-content">
             <img src="assets/images/logo_icon.svg" alt="Vitraya" class="logo-image">
            <span class="app-title">Vitraya Tariff</span>
          </div>
        </div>

        <!-- Navigation Menu -->
        <nav class="nav-menu" [class.mobile-hidden]="!isMobileMenuOpen">
          <a class="nav-link" routerLink="/dashboard" routerLinkActive="active-link">
            <app-icon name="dashboard"></app-icon>
            <span>Dashboard</span>
          </a>
          <a class="nav-link" routerLink="/tariffs" routerLinkActive="active-link">
            <app-icon name="receipt"></app-icon>
            <span>Tariffs</span>
          </a>
          <a class="nav-link" routerLink="/calculations" routerLinkActive="active-link">
            <app-icon name="calculate"></app-icon>
            <span>Calculator</span>
          </a>
          <a class="nav-link" routerLink="/reports" routerLinkActive="active-link">
            <app-icon name="analytics"></app-icon>
            <span>Reports</span>
          </a>
           <a class="nav-link" routerLink="/upload" routerLinkActive="active-link">
            <app-icon name="analytics"></app-icon>
            <span>Upload</span>
          </a>
           <a class="nav-link" routerLink="/documents" routerLinkActive="active-link">
            <app-icon name="analytics"></app-icon>
            <span>Documents</span>
          </a>
           <a class="nav-link" routerLink="/pdf-viewer" routerLinkActive="active-link">
            <app-icon name="analytics"></app-icon>
            <span>PDF Viewer</span>
          </a>
            <a class="nav-link" routerLink="/claim-list" routerLinkActive="active-link">
            <app-icon name="analytics"></app-icon>
            <span>Claim List</span>
          </a>
            <a class="nav-link" routerLink="/claim-list" routerLinkActive="active-link">
            <app-icon name="analytics"></app-icon>
            <span>Claim List</span>
          </a>
            <a class="nav-link" routerLink="/pdf-upload-orient" routerLinkActive="active-link">
            <app-icon name="analytics"></app-icon>
            <span>PDF Upload Orient</span>
          </a>  
        </nav>

        <!-- User Actions -->
        <div class="user-actions">
          <div class="notification-btn" (click)="toggleNotifications()">
            <app-icon name="notification" [size]="20"></app-icon>
            <span class="notification-badge" *ngIf="notificationCount > 0">{{ notificationCount }}</span>
          </div>
          
          <div class="user-menu-btn" (click)="toggleUserMenu()">
            <div class="user-avatar">
              <app-icon name="person" [size]="20"></app-icon>
            </div>
            <span class="user-name">{{ currentUser.name }}</span>
          </div>

          <!-- Notification Dropdown -->
          <div class="dropdown-menu notification-menu" *ngIf="showNotifications">
            <div class="dropdown-header">
              <h4>Notifications</h4>
            </div>
            <div class="notification-item" *ngFor="let notification of notifications">
              <app-icon [name]="notification.icon" [size]="16"></app-icon>
              <div class="notification-content">
                <p>{{ notification.message }}</p>
                <span class="notification-time">{{ notification.time }}</span>
              </div>
            </div>
          </div>

          <!-- User Menu Dropdown -->
          <div class="dropdown-menu user-dropdown" *ngIf="showUserMenu">
            <a routerLink="/profile" class="dropdown-item">
              <app-icon name="person" [size]="16"></app-icon>
              Profile
            </a>
            <a routerLink="/settings" class="dropdown-item">
              <app-icon name="settings" [size]="16"></app-icon>
              Settings
            </a>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item" (click)="logout()">
              <app-icon name="close" [size]="16"></app-icon>
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header-toolbar {
      background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
      color: white;
      box-shadow: 0 4px 12px rgba(25, 118, 210, 0.3);
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      min-height: 64px;
      padding: 0;
    }

    .header-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
   
      margin: 0 auto;
      padding: 0 16px;
      height: 64px;
    }

    .logo-section {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .menu-button {
      display: none;
    }

    .logo-content {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: white;
    }

    .app-title {
      font-size: 20px;
      font-weight: 600;
      letter-spacing: 0.5px;
    }

    .nav-menu {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .nav-link {
      color: rgba(255, 255, 255, 0.9);
      border-radius: 8px;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      text-decoration: none;
    }

    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.1);
      color: white;
      transform: translateY(-1px);
    }

    .nav-link.active-link {
      background-color: rgba(255, 255, 255, 0.2);
      color: white;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .user-actions {
      display: flex;
      align-items: center;
      gap: 16px;
      position: relative;
    }

    .notification-btn, .user-menu-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
    }

    .notification-btn:hover, .user-menu-btn:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }

    .notification-badge {
      position: absolute;
      top: 4px;
      right: 4px;
      background: #f44336;
      color: white;
      border-radius: 50%;
      width: 18px;
      height: 18px;
      font-size: 11px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .user-avatar {
      background-color: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .user-name {
      font-size: 14px;
      font-weight: 500;
    }

    .dropdown-menu {
      position: absolute;
      top: 100%;
      right: 0;
      background: white;
      border-radius: 8px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
      border: 1px solid #e0e0e0;
      min-width: 200px;
      z-index: 1001;
      padding: 8px 0;
    }

    .dropdown-header {
      padding: 12px 16px 8px;
      border-bottom: 1px solid #e0e0e0;
    }

    .dropdown-header h4 {
      margin: 0;
      color: #333;
      font-weight: 600;
      font-size: 14px;
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      color: #333;
      text-decoration: none;
      border: none;
      background: none;
      width: 100%;
      text-align: left;
      cursor: pointer;
      transition: background-color 0.2s ease;
    }

    .dropdown-item:hover {
      background-color: #f5f5f5;
    }

    .dropdown-divider {
      height: 1px;
      background: #e0e0e0;
      margin: 8px 0;
    }

    .notification-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 16px;
      border-bottom: 1px solid #f0f0f0;
    }

    .notification-content p {
      margin: 0 0 4px 0;
      font-size: 14px;
      color: #333;
    }

    .notification-time {
      font-size: 12px;
      color: #666;
    }

    @media (max-width: 768px) {
      .menu-button {
        display: block;
      }

      .nav-menu {
        display: none;
        position: absolute;
        top: 64px;
        left: 0;
        right: 0;
        background: #1976d2;
        flex-direction: column;
        padding: 16px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      .nav-menu:not(.mobile-hidden) {
        display: flex;
      }

      .nav-link {
        width: 100%;
        justify-content: flex-start;
      }

      .user-name {
        display: none;
      }
    }
  `]
})
export class HeaderComponent implements OnInit {
  isMobileMenuOpen = false;
  showNotifications = false;
  showUserMenu = false;
  notificationCount = 3;
  
  currentUser :any= {
    name: 'John Doe',
    role: 'Administrator'
  };

  notifications = [
    {
      icon: 'info',
      message: 'New tariff rates available',
      time: '2 hours ago'
    },
    {
      icon: 'update',
      message: 'System maintenance scheduled',
      time: '4 hours ago'
    },
    {
      icon: 'success',
      message: 'Calculation completed',
      time: '6 hours ago'
    }
  ];

  constructor(private router: Router , private authService: AuthService) { }

  ngOnInit(): void {
    if(this.authService.getCurrentUser()){

     this.currentUser['name'] = this.authService.getCurrentUser()?.name.toUpperCase()
;
    }
  
    // Initialize component
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
  }

  logout(): void {
    // Implement logout logic
    this.authService.handleLogout()
    this.router.navigate(['/auth/login']);
  }
}
