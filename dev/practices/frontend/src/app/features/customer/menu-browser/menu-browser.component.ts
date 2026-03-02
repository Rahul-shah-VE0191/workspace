import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MenuService } from '../../../core/services/menu.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-menu-browser',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-browser.component.html',
  styleUrl: './menu-browser.component.scss'
})
export class MenuBrowserComponent implements OnInit {
  restaurant: any = null;
  categories: any[] = [];
  items: any[] = [];
  loading = false;
  restaurantId: string | null = null;
  activeCategory = 'all';

  constructor(
    private route: ActivatedRoute,
    private menuService: MenuService,
    private restaurantService: RestaurantService,
    private cartService: CartService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.restaurantId = params['id'];
      if (this.restaurantId) {
        this.loadRestaurant(this.restaurantId);
        this.loadMenu(this.restaurantId);
      }
    });
  }

  loadRestaurant(id: string): void {
    this.restaurantService.getById(id).subscribe({
      next: (res) => {
        this.restaurant = res.data.restaurant;
      }
    });
  }

  loadMenu(id: string): void {
    this.loading = true;
    // Load categories
    this.menuService.getCategories(id).subscribe({
      next: (res) => {
        this.categories = res.data.categories || [];
      }
    });

    // Load items
    this.menuService.getItems(id).subscribe({
      next: (res) => {
        this.items = res.data.items || [];
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  get filteredItems() {
    if (this.activeCategory === 'all') {
      return this.items;
    }
    return this.items.filter(item => item.categoryId === this.activeCategory);
  }

  addToCart(item: any): void {
    if (!this.restaurantId) return;
    // Simple add for now, modifiers would require a modal
    this.cartService.addToCart(item, 1, [], this.restaurantId);
    // Show toast or feedback
    alert('Added to cart!');
  }
}
