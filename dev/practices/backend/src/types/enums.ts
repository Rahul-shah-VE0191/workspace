export enum UserRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    RESTAURANT_ADMIN = 'RESTAURANT_ADMIN',
    STAFF = 'STAFF',
    KITCHEN_STAFF = 'KITCHEN_STAFF',
    DELIVERY = 'DELIVERY',
    CUSTOMER = 'CUSTOMER',
}

export enum OrderStatus {
    PENDING = 'pending',
    ACCEPTED = 'accepted',
    IN_PROGRESS = 'in_progress',
    READY = 'ready',
    OUT_FOR_DELIVERY = 'out_for_delivery',
    DELIVERED = 'delivered',
    CANCELLED = 'cancelled',
    REFUNDED = 'refunded',
}

export enum OrderType {
    PICKUP = 'pickup',
    DELIVERY = 'delivery',
    DINE_IN = 'dine_in',
}

export enum PaymentMethod {
    CASH = 'cash',
    CARD = 'card',
    ONLINE = 'online',
}

export enum PaymentStatus {
    PENDING = 'pending',
    PAID = 'paid',
    FAILED = 'failed',
    REFUNDED = 'refunded',
}

export enum DiscountType {
    PERCENTAGE = 'percentage',
    FIXED = 'fixed',
    FREE_DELIVERY = 'free_delivery',
    BOGO = 'bogo', // Buy One Get One
}

export enum ModifierType {
    SINGLE = 'single',
    MULTIPLE = 'multiple',
}
