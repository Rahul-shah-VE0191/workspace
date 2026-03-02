import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RestaurantService } from '../../../core/services/restaurant.service';

@Component({
  selector: 'app-restaurant-browser',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './restaurant-browser.component.html',
  styleUrl: './restaurant-browser.component.scss'
})
export class RestaurantBrowserComponent implements OnInit {
  restaurants: any[] = [];
  loading = false;

  constructor(private restaurantService: RestaurantService) { }

  ngOnInit(): void {
    this.loadRestaurants();
  }

  loadRestaurants(): void {
    this.loading = true;
    this.restaurantService.getAll().subscribe({
      next: (res) => {
        // Filter only active restaurants
        this.restaurants = (res.data.restaurants || []).filter((r: any) => r.isActive);
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
