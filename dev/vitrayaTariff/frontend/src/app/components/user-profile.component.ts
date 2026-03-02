import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../features/auth/services/auth.service';
import { LocalStorageService } from '../core/services/local-storage.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="profile-container">
      <div class="profile-card">
        <h2>User Profile</h2>
        
        <div class="user-info" *ngIf="currentUser">
          <div class="info-item">
            <label>ID:</label>
            <span>{{ currentUser._id }}</span>
          </div>
          
          <div class="info-item">
            <label>Name:</label>
            <span>{{ currentUser.name }}</span>
          </div>
          
          <div class="info-item">
            <label>Email:</label>
            <span>{{ currentUser.email }}</span>
          </div>
          
          <div class="info-item">
            <label>Role:</label>
            <span class="role-badge" [class]="'role-' + currentUser.role">
              {{ currentUser.role }}
            </span>
          </div>
          
          <div class="info-item">
            <label>Last Login:</label>
            <span>{{ currentUser.lastLogin | date:'medium' }}</span>
          </div>
          
          <div class="info-item">
            <label>Active:</label>
            <span class="status-badge" [class]="currentUser.isActive ? 'active' : 'inactive'">
              {{ currentUser.isActive ? 'Active' : 'Inactive' }}
            </span>
          </div>
        </div>
        
        <div class="storage-debug">
          <h3>LocalStorage Debug Info</h3>
          <pre>{{ localStorageData | json }}</pre>
        </div>
        
        <div class="actions">
          <button class="btn primary" (click)="refreshUserData()">
            Refresh User Data
          </button>
          <button class="btn secondary" (click)="clearAuthData()">
            Clear Auth Data
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      display: flex;
      justify-content: center;
      padding: 2rem;
      min-height: 100vh;
      background: var(--gradient-bg);
    }
    
    .profile-card {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 20px;
      padding: 2rem;
      max-width: 600px;
      width: 100%;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    }
    
    h2 {
      color: var(--text-inverse);
      margin-bottom: 1.5rem;
      text-align: center;
      font-size: 2rem;
      font-weight: 700;
    }
    
    .user-info {
      margin-bottom: 2rem;
    }
    
    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .info-item label {
      font-weight: 600;
      color: var(--text-inverse);
      min-width: 120px;
    }
    
    .info-item span {
      color: var(--text-secondary-inverse);
      text-align: right;
    }
    
    .role-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .role-admin {
      background: linear-gradient(135deg, #ff6b6b, #ee5a24);
      color: white;
    }
    
    .role-user {
      background: linear-gradient(135deg, #4ecdc4, #44a08d);
      color: white;
    }
    
    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
    }
    
    .active {
      background: linear-gradient(135deg, #5f27cd, #00d2d3);
      color: white;
    }
    
    .inactive {
      background: linear-gradient(135deg, #c44569, #f8b500);
      color: white;
    }
    
    .storage-debug {
      margin-bottom: 2rem;
      padding: 1rem;
      background: rgba(0, 0, 0, 0.2);
      border-radius: 12px;
    }
    
    .storage-debug h3 {
      color: var(--text-inverse);
      margin-bottom: 1rem;
      font-size: 1.125rem;
    }
    
    pre {
      color: var(--text-secondary-inverse);
      font-size: 0.875rem;
      white-space: pre-wrap;
      word-break: break-all;
    }
    
    .actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }
    
    .btn {
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .btn.primary {
      background: var(--gradient-primary);
      color: white;
    }
    
    .btn.secondary {
      background: rgba(255, 255, 255, 0.1);
      color: var(--text-inverse);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }
  `]
})
export class UserProfileComponent implements OnInit {
  currentUser: any = null;
  localStorageData: any = {};

  constructor(
    private authService: AuthService,
    private localStorageService: LocalStorageService
  ) {}

  ngOnInit(): void {
    this.loadUserData();
  }

  loadUserData(): void {
    // Get user data from auth service
    this.currentUser = this.authService.getCurrentUser();
    
    // Get all localStorage debug info
    this.localStorageData = this.localStorageService.getAllAuthKeys();
    
    console.log('Current User:', this.currentUser);
    console.log('LocalStorage Data:', this.localStorageData);
  }

  refreshUserData(): void {
    this.loadUserData();
  }

  clearAuthData(): void {
    if (confirm('Are you sure you want to clear all authentication data?')) {
      this.localStorageService.clearAuthData();
      this.loadUserData();
    }
  }
}
