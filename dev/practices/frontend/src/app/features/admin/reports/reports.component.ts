import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-reports',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './reports.component.html',
    styleUrl: './reports.component.scss'
})
export class ReportsComponent implements OnInit {
    loading = false;
    restaurantId: string = '';

    // Mock data for charts/metrics
    metrics = {
        totalSales: 0,
        totalOrders: 0,
        avgOrderValue: 0,
        topItems: [] as any[]
    };

    salesData: any[] = []; // For chart

    constructor(
        private orderService: OrderService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        const user = this.authService.getCurrentUser();
        this.restaurantId = user?.restaurantIds[0] || '';

        if (this.restaurantId) {
            this.loadReports();
        }
    }

    loadReports(): void {
        this.loading = true;
        // In a real app, we'd have a dedicated reports endpoint.
        // Here we'll fetch orders and calculate locally for demo purposes.
        this.orderService.getOrders(this.restaurantId).subscribe({
            next: (res) => {
                const orders = res.data.orders || [];
                this.calculateMetrics(orders);
                this.loading = false;
            },
            error: () => this.loading = false
        });
    }

    calculateMetrics(orders: any[]): void {
        const completedOrders = orders.filter(o => o.status === 'DELIVERED');

        this.metrics.totalOrders = completedOrders.length;
        this.metrics.totalSales = completedOrders.reduce((sum, o) => sum + o.total, 0);
        this.metrics.avgOrderValue = this.metrics.totalOrders > 0
            ? this.metrics.totalSales / this.metrics.totalOrders
            : 0;

        // Calculate top items
        const itemMap = new Map();
        completedOrders.forEach(order => {
            order.items.forEach((item: any) => {
                const current = itemMap.get(item.menuItem.name) || 0;
                itemMap.set(item.menuItem.name, current + item.quantity);
            });
        });

        this.metrics.topItems = Array.from(itemMap.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        // Mock sales trend data (last 7 days)
        this.salesData = Array.from({ length: 7 }, (_, i) => ({
            day: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString('en-US', { weekday: 'short' }),
            amount: Math.floor(Math.random() * 5000) + 1000
        }));
    }

    getMaxSales(): number {
        return Math.max(...this.salesData.map(d => d.amount), 100);
    }
}
