import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../../../core/services/order.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.scss'
})
export class OrderDetailComponent implements OnInit {
  order: any = null;
  loading = false;
  orderId: string | null = null;
  restaurantId: string = '';

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.restaurantId = user?.restaurantIds[0] || '';

    this.route.params.subscribe(params => {
      this.orderId = params['id'];
      if (this.orderId && this.restaurantId) {
        this.loadOrder(this.restaurantId, this.orderId);
      }
    });
  }

  loadOrder(restaurantId: string, orderId: string): void {
    this.loading = true;
    this.orderService.getOrderById(restaurantId, orderId).subscribe({
      next: (res: any) => {
        this.order = res.data.order;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  updateStatus(status: string): void {
    if (!this.orderId || !this.restaurantId) return;
    this.orderService.updateStatus(this.restaurantId, this.orderId, status).subscribe({
      next: (res: any) => {
        this.order = res.data.order;
      }
    });
  }

  getStatusClass(status: string): string {
    const map: any = {
      'PENDING': 'badge-warning',
      'CONFIRMED': 'badge-info',
      'PREPARING': 'badge-primary',
      'READY': 'badge-purple',
      'OUT_FOR_DELIVERY': 'badge-indigo',
      'DELIVERED': 'badge-success',
      'CANCELLED': 'badge-danger'
    };
    return map[status] || 'badge-secondary';
  }
}
