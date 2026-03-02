import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss'
})
export class CheckoutComponent implements OnInit {
  checkoutForm!: FormGroup;
  cart!: any;
  loading = false;

  constructor(
    privatefb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    this.cart = this.cartService.cart$;
    if (this.cart().items.length === 0) {
      this.router.navigate(['/']);
      return;
    }

    this.initForm();
  }

  initForm(): void {
    this.checkoutForm = this.fb.group({
      deliveryAddress: this.fb.group({
        street: ['', Validators.required],
        city: ['', Validators.required],
        state: ['', Validators.required],
        postcode: ['', Validators.required],
        country: ['India', Validators.required]
      }),
      paymentMethod: ['card', Validators.required],
      notes: ['']
    });
  }

  onSubmit(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.checkoutForm.value;
    const cart = this.cart();

    const orderData = {
      items: cart.items.map((item: any) => ({
        menuItem: item.menuItem._id,
        quantity: item.quantity,
        modifiers: item.modifiers,
        price: item.price
      })),
      deliveryAddress: formValue.deliveryAddress,
      paymentMethod: formValue.paymentMethod,
      notes: formValue.notes,
      subtotal: cart.subtotal,
      tax: cart.tax,
      deliveryFee: cart.deliveryFee,
      total: cart.total
    };

    this.orderService.createOrder(cart.restaurantId, orderData).subscribe({
      next: (res) => {
        this.cartService.clearCart();
        // Redirect to order tracking or success page
        // For now, redirect to orders list if logged in, or home
        this.router.navigate(['/orders']);
      },
      error: (err) => {
        this.loading = false;
        alert('Failed to place order. Please try again.');
      }
    });
  }
}
