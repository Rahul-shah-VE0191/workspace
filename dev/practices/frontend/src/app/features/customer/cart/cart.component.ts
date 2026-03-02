import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent implements OnInit {
  cart: any

  constructor(public cartService: CartService) { }

  ngOnInit(): void {
    this.cart = this.cartService.cart$;
  }

  updateQuantity(index: number, change: number) {
    const currentQty = this.cart().items[index].quantity;
    this.cartService.updateQuantity(index, currentQty + change);
  }

  removeItem(index: number) {
    this.cartService.removeFromCart(index);
  }
}
