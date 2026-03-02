import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../shared/ui/card.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ButtonComponent } from '../../shared/ui/button.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardComponent,
    IconComponent,
    ButtonComponent
  ],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1>Dashboard</h1>
        <p class="subtitle">Welcome to Vitraya Tariff Management System</p>
      </div>

      <div class="dashboard-grid">
        <!-- Total Tariffs Card -->
        <app-card title="Total Tariffs" class="dashboard-card">
          <div slot="header">
            <app-icon name="receipt" [size]="24" color="primary"></app-icon>
          </div>
          <div class="metric-value">24</div>
          <div class="metric-label">Active Tariff Plans</div>
        </app-card>

        <!-- Monthly Revenue Card -->
        <app-card title="Monthly Revenue" class="dashboard-card">
          <div slot="header">
            <app-icon name="money" [size]="24" color="success"></app-icon>
          </div>
          <div class="metric-value">₹1,24,500</div>
          <div class="metric-label">Current Month</div>
        </app-card>

        <!-- Active Users Card -->
        <app-card title="Active Users" class="dashboard-card">
          <div slot="header">
            <app-icon name="people" [size]="24" color="primary"></app-icon>
          </div>
          <div class="metric-value">1,234</div>
          <div class="metric-label">Registered Users</div>
        </app-card>

        <!-- Calculations Card -->
        <app-card title="Calculations" class="dashboard-card">
          <div slot="header">
            <app-icon name="calculate" [size]="24" color="warning"></app-icon>
          </div>
          <div class="metric-value">5,678</div>
          <div class="metric-label">This Month</div>
        </app-card>
      </div>

      <!-- Recent Activities -->
      <app-card title="Recent Activities" class="recent-activities-card">
        <div class="activity-item">
          <app-icon name="update" [size]="20" color="primary"></app-icon>
          <span>Tariff plan "Commercial-A" was updated</span>
          <span class="activity-time">2 hours ago</span>
        </div>
        <div class="activity-item">
          <app-icon name="person" [size]="20" color="success"></app-icon>
          <span>New user registration: john.doe&#64;example.com</span>
          <span class="activity-time">4 hours ago</span>
        </div>
        <div class="activity-item">
          <app-icon name="calculate" [size]="20" color="primary"></app-icon>
          <span>Bulk calculation completed for 150 users</span>
          <span class="activity-time">6 hours ago</span>
        </div>
      </app-card>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 24px;
      background-color: #fafafa;
      min-height: calc(100vh - 64px);
    }

    .dashboard-header {
      margin-bottom: 32px;
    }

    .dashboard-header h1 {
      color: #1976d2;
      margin: 0;
      font-size: 2.5rem;
      font-weight: 300;
    }

    .subtitle {
      color: #666;
      margin: 8px 0 0 0;
      font-size: 1.1rem;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .dashboard-card {
      height: 180px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      text-align: center;
    }

    .metric-value {
      font-size: 2rem;
      font-weight: bold;
      color: #1976d2;
      margin: 16px 0 8px 0;
    }

    .metric-label {
      color: #666;
      font-size: 0.9rem;
    }

    .recent-activities-card {
      width: 100%;
    }

    .activity-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px 0;
      border-bottom: 1px solid #eee;
    }

    .activity-item:last-child {
      border-bottom: none;
    }

    .activity-item app-icon {
      color: #1976d2;
    }

    .activity-time {
      margin-left: auto;
      color: #999;
      font-size: 0.85rem;
    }

    @media (max-width: 1200px) {
      .dashboard-grid {
        grid-template-columns: repeat(2, 1fr) !important;
      }
    }

    @media (max-width: 768px) {
      .dashboard-grid {
        grid-template-columns: 1fr !important;
      }
      
      .dashboard-container {
        padding: 16px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    // Initialize dashboard data
  }
}
