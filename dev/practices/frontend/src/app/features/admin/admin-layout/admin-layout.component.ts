import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent implements OnInit {
  sidebarOpen = signal(true);
  currentUser: any;
  currentTheme: any;

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: '📊', route: '/admin/dashboard' },
    { label: 'Restaurants', icon: '🏪', route: '/admin/restaurants', roles: ['SUPER_ADMIN', 'RESTAURANT_ADMIN'] },
    { label: 'Menu', route: '/admin/menu', icon: '🍔', roles: ['SUPER_ADMIN', 'RESTAURANT_ADMIN'] },
    { label: 'Discounts', route: '/admin/discounts', icon: '🏷️', roles: ['SUPER_ADMIN', 'RESTAURANT_ADMIN'] },
    { label: 'Orders', route: '/admin/orders', icon: '📦', roles: ['SUPER_ADMIN', 'RESTAURANT_ADMIN', 'STAFF'] },
    { label: 'Staff', route: '/admin/staff', icon: '👥', roles: ['SUPER_ADMIN', 'RESTAURANT_ADMIN'] },
    { label: 'Reports', route: '/admin/reports', icon: '📊', roles: ['SUPER_ADMIN', 'RESTAURANT_ADMIN'] }
  ];

  constructor(
    public authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.currentTheme = this.themeService.currentTheme;
  }

  toggleSidebar(): void {
    this.sidebarOpen.set(!this.sidebarOpen());
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  hasAccess(item: NavItem): boolean {
    if (!item.roles) return true;
    return this.authService.hasRole(item.roles);
  }

  logout(): void {
    this.authService.logout();
  }
}
