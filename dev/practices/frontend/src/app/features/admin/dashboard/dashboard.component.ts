import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService } from '../../../core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';

interface KPI {
  label: string;
  value: string;
  change: string;
  icon: string;
  trend: 'up' | 'down';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  kpis: KPI[] = [
    { label: 'Total Orders', value: '0', change: '0%', icon: '📦', trend: 'up' },
    { label: 'Revenue', value: '₹0', change: '0%', icon: '💰', trend: 'up' },
    { label: 'Pending Orders', value: '0', change: '0%', icon: '⏰', trend: 'down' },
    { label: 'Active Customers', value: '0', change: '0%', icon: '👥', trend: 'up' },
  ];

  recentOrders: any[] = [];
  restaurantId = '';

  constructor(
    private reportService: ReportService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.restaurantId = user?.restaurantIds[0] || '';
    if (this.restaurantId) {
      this.loadDashboardData();
    }
  }

  loadDashboardData(): void {
    this.reportService.getDashboardStats(this.restaurantId).subscribe({
      next: (res) => {
        const stats = res.data;
        this.kpis = [
          { label: 'Total Orders', value: stats.totalOrders.toString(), change: '+12%', icon: '📦', trend: 'up' },
          { label: 'Revenue', value: `₹${stats.totalRevenue}`, change: '+8%', icon: '💰', trend: 'up' },
          { label: 'Pending Orders', value: stats.pendingOrders.toString(), change: '-5%', icon: '⏰', trend: 'down' },
          { label: 'Active Customers', value: stats.activeCustomers.toString(), change: '+15%', icon: '👥', trend: 'up' },
        ];
        this.recentOrders = stats.recentOrders || [];
      }
    });
  }

  getStatusClass(status: string): string {
    const statusMap: any = {
      'delivered': 'badge-success',
      'in_progress': 'badge-info',
      'pending': 'badge-warning',
      'ready': 'badge-info'
    };
    return statusMap[status] || 'badge-info';
  }
}
