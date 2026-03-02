
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./features/customer/customer-layout/customer-layout.component').then(m => m.CustomerLayoutComponent),
        children: [
            {
                path: '',
                loadComponent: () => import('./features/customer/restaurant-browser/restaurant-browser.component').then(m => m.RestaurantBrowserComponent)
            },
            {
                path: 'restaurant/:id',
                loadComponent: () => import('./features/customer/menu-browser/menu-browser.component').then(m => m.MenuBrowserComponent)
            },
            {
                path: 'cart',
                loadComponent: () => import('./features/customer/cart/cart.component').then(m => m.CartComponent)
            },
            {
                path: 'checkout',
                loadComponent: () => import('./features/customer/checkout/checkout.component').then(m => m.CheckoutComponent)
            }
        ]
    },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
    },
    {
        path: 'admin',
        canActivate: [authGuard],
        loadComponent: () => import('./features/admin/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'restaurants',
                loadComponent: () => import('./features/admin/restaurants/restaurant-list/restaurant-list.component').then(m => m.RestaurantListComponent)
            },
            {
                path: 'restaurants/new',
                loadComponent: () => import('./features/admin/restaurants/restaurant-form/restaurant-form.component').then(m => m.RestaurantFormComponent)
            },
            {
                path: 'restaurants/:id',
                loadComponent: () => import('./features/admin/restaurants/restaurant-form/restaurant-form.component').then(m => m.RestaurantFormComponent)
            },
            {
                path: 'menu',
                loadComponent: () => import('./features/admin/menu/menu-list/menu-list.component').then(m => m.MenuListComponent)
            },
            {
                path: 'menu/items/new',
                loadComponent: () => import('./features/admin/menu/item-form/item-form.component').then(m => m.ItemFormComponent)
            },
            {
                path: 'menu/items/:id',
                loadComponent: () => import('./features/admin/menu/item-form/item-form.component').then(m => m.ItemFormComponent)
            },
            {
                path: 'discounts',
                loadComponent: () => import('./features/admin/discounts/discount-list/discount-list.component').then(m => m.DiscountListComponent)
            },
            {
                path: 'orders',
                loadComponent: () => import('./features/admin/orders/order-list/order-list.component').then(m => m.OrderListComponent)
            },
            {
                path: 'orders/:id',
                loadComponent: () => import('./features/admin/orders/order-detail/order-detail.component').then(m => m.OrderDetailComponent)
            },
            {
                path: 'staff',
                loadComponent: () => import('./features/admin/staff/staff-list/staff-list.component').then(m => m.StaffListComponent)
            },
            {
                path: 'staff/new',
                loadComponent: () => import('./features/admin/staff/staff-form/staff-form.component').then(m => m.StaffFormComponent)
            },
            {
                path: 'staff/:id',
                loadComponent: () => import('./features/admin/staff/staff-form/staff-form.component').then(m => m.StaffFormComponent)
            },
            {
                path: 'reports',
                loadComponent: () => import('./features/admin/reports/reports.component').then(m => m.ReportsComponent)
            }
        ]
    },
    {
        path: '**',
        redirectTo: '/'
    }
];
