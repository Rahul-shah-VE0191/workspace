import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuService } from '../../../../core/services/menu.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-list.component.html',
  styleUrl: './menu-list.component.scss'
})
export class MenuListComponent implements OnInit {
  categories: any[] = [];
  items: any[] = [];
  loading = false;
  activeTab: 'categories' | 'items' = 'categories';
  restaurantId = '';

  constructor(
    private menuService: MenuService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // Get restaurant ID from user
    const user = this.authService.getCurrentUser();
    this.restaurantId = user?.restaurantIds[0] || '';

    if (this.restaurantId) {
      this.loadCategories();
    }
  }

  setTab(tab: 'categories' | 'items'): void {
    this.activeTab = tab;
    if (tab === 'categories') {
      this.loadCategories();
    } else {
      this.loadItems();
    }
  }

  loadCategories(): void {
    this.loading = true;
    this.menuService.getCategories(this.restaurantId).subscribe({
      next: (response) => {
        this.categories = response.data.categories || [];
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  loadItems(): void {
    this.loading = true;
    this.menuService.getItems(this.restaurantId).subscribe({
      next: (response) => {
        this.items = response.data.items || [];
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  deleteCategory(id: string): void {
    if (confirm('Delete this category?')) {
      this.menuService.deleteCategory(this.restaurantId, id).subscribe({
        next: () => this.loadCategories()
      });
    }
  }

  addItem(): void {
    this.router.navigate(['/admin/menu/items/new']);
  }

  editItem(item: any): void {
    this.router.navigate(['/admin/menu/items', item._id]);
  }

  deleteItem(id: string): void {
    if (confirm('Delete this item?')) {
      this.menuService.deleteItem(this.restaurantId, id).subscribe({
        next: () => this.loadItems()
      });
    }
  }
}
