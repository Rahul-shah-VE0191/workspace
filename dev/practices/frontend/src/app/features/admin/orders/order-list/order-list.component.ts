import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { OrderService } from '../../../../core/services/order.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-list.component.html',
  styleUrl: './order-list.component.scss'
})
export class OrderListComponent implements OnInit {
  orders: any[] = [];
  loading = false;
  selectedStatus = 'all';
  restaurantId = '';

  statusFilters = [
    { label: 'All Orders', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Ready', value: 'ready' },
    { label: 'Delivered', value: 'delivered' },
  ];

  constructor(
    private orderService: OrderService,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.restaurantId = user?.restaurantIds[0] || '';

    if (this.restaurantId) {
      this.loadOrders();
    }
  }

  viewOrder(order: any): void {
    this.router.navigate(['/admin/orders', order._id]);
  }

  loadOrders(): void {
    this.loading = true;
    const params = this.selectedStatus !== 'all' ? { status: this.selectedStatus } : {};

    this.orderService.getOrders(this.restaurantId, params).subscribe({
      next: (response) => {
        this.orders = response.data.orders || [];
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
    this.loadOrders();
  }

  updateStatus(orderId: string, newStatus: string): void {
    this.orderService.updateStatus(this.restaurantId, orderId, newStatus).subscribe({
      next: () => this.loadOrders()
    });
  }

  getStatusClass(status: string): string {
    const map: any = {
      'pending': 'badge-warning',
      'accepted': 'badge-info',
      'in_progress': 'badge-info',
      'ready': 'badge-success',
      'out_for_delivery': 'badge-info',
      'delivered': 'badge-success',
      'cancelled': 'badge-error'
    };
    return map[status] || 'badge-info';
  }
}
