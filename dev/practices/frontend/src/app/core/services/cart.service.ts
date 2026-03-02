import { Injectable, signal, computed } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
    menuItem: any;
    quantity: number;
    modifiers: any[];
    price: number;
    totalPrice: number;
}

export interface Cart {
    restaurantId: string;
    items: CartItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    total: number;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private cart = signal<Cart>({
        restaurantId: '',
        items: [],
        subtotal: 0,
        tax: 0,
        deliveryFee: 0,
        total: 0
    });

    readonly cart$ = this.cart.asReadonly();
    readonly itemCount = computed(() => this.cart().items.reduce((acc, item) => acc + item.quantity, 0));

    constructor() {
        this.loadCart();
    }

    private loadCart() {
        const saved = localStorage.getItem('cart');
        if (saved) {
            this.cart.set(JSON.parse(saved));
        }
    }

    private saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart()));
    }

    addToCart(item: any, quantity: number, modifiers: any[] = [], restaurantId: string) {
        const currentCart = this.cart();

        // Check if adding from different restaurant
        if (currentCart.restaurantId && currentCart.restaurantId !== restaurantId && currentCart.items.length > 0) {
            if (!confirm('Start a new basket? Adding items from a different restaurant will clear your current cart.')) {
                return;
            }
            this.clearCart();
        }

        const price = this.calculateItemPrice(item, modifiers);
        const cartItem: CartItem = {
            menuItem: item,
            quantity,
            modifiers,
            price,
            totalPrice: price * quantity
        };

        this.cart.update(state => {
            const existingItemIndex = state.items.findIndex(i =>
                i.menuItem._id === item._id &&
                JSON.stringify(i.modifiers) === JSON.stringify(modifiers)
            );

            let newItems = [...state.items];
            if (existingItemIndex > -1) {
                newItems[existingItemIndex].quantity += quantity;
                newItems[existingItemIndex].totalPrice = newItems[existingItemIndex].price * newItems[existingItemIndex].quantity;
            } else {
                newItems.push(cartItem);
            }

            const newState = {
                ...state,
                restaurantId,
                items: newItems
            };

            return this.recalculateTotals(newState);
        });

        this.saveCart();
    }

    removeFromCart(index: number) {
        this.cart.update(state => {
            const newItems = state.items.filter((_, i) => i !== index);
            return this.recalculateTotals({ ...state, items: newItems });
        });
        this.saveCart();
    }

    updateQuantity(index: number, quantity: number) {
        if (quantity <= 0) {
            this.removeFromCart(index);
            return;
        }

        this.cart.update(state => {
            const newItems = [...state.items];
            newItems[index].quantity = quantity;
            newItems[index].totalPrice = newItems[index].price * quantity;
            return this.recalculateTotals({ ...state, items: newItems });
        });
        this.saveCart();
    }

    clearCart() {
        this.cart.set({
            restaurantId: '',
            items: [],
            subtotal: 0,
            tax: 0,
            deliveryFee: 0,
            total: 0
        });
        this.saveCart();
    }

    private calculateItemPrice(item: any, modifiers: any[]): number {
        let price = item.price;
        modifiers.forEach(mod => {
            mod.selectedOptions.forEach((opt: any) => {
                price += opt.price || 0;
            });
        });
        return price;
    }

    private recalculateTotals(state: Cart): Cart {
        const subtotal = state.items.reduce((acc, item) => acc + item.totalPrice, 0);
        // TODO: Fetch restaurant settings for tax and delivery fee
        const tax = subtotal * 0.05; // Mock 5% tax
        const deliveryFee = subtotal > 0 ? 50 : 0; // Mock fee

        return {
            ...state,
            subtotal,
            tax,
            deliveryFee,
            total: subtotal + tax + deliveryFee
        };
    }
}
