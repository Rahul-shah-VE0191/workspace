import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-customer-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet,
    RouterLink,
    RouterLinkActive],
  templateUrl: './customer-layout.component.html',
  styleUrl: './customer-layout.component.scss'
})
export class CustomerLayoutComponent implements OnInit {
  user: any;
  cartCount: any;
  isMenuOpen = false;

  constructor(
    public authService: AuthService,
    public cartService: CartService,
    public themeService: ThemeService,

  ) {

  }

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.cartCount = this.cartService.itemCount;
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  logout() {
    this.authService.logout();
  }


}
