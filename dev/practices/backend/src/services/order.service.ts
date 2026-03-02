import { Order, IOrder } from '../models/order.model';
import { Item } from '../models/item.model';
import { Restaurant } from '../models/restaurant.model';
import { discountService } from './discount.service';
import mongoose from 'mongoose';
import { OrderStatus, OrderType, PaymentMethod } from '../types/enums';

interface CreateOrderData {
    restaurantId: mongoose.Types.ObjectId | string;
    userId: mongoose.Types.ObjectId | string;
    orderType: OrderType;
    items: Array<{
        itemId: mongoose.Types.ObjectId | string;
        qty: number;
        modifiers?: any[];
    }>;
    discountCodes?: string[];
    payment: {
        method: PaymentMethod;
    };
    deliveryAddress?: any;
    specialInstructions?: string;
}

export class OrderService {
    /**
     * Calculate order totals including discounts and taxes
     */
    async calculateOrderTotals(
        restaurantId: mongoose.Types.ObjectId | string,
        items: any[],
        userId?: mongoose.Types.ObjectId | string,
        discountCodes?: string[],
        orderType?: OrderType
    ) {
        // Get restaurant for tax rate and delivery fee
        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            throw new Error('Restaurant not found');
        }

        // Calculate item subtotals
        let subtotal = 0;
        const orderItems = [];

        for (const item of items) {
            const dbItem = await Item.findById(item.itemId);
            if (!dbItem || !dbItem.isActive) {
                throw new Error(`Item ${item.itemId} not found or inactive`);
            }

            let itemPrice = dbItem.price;

            // Add modifier prices
            if (item.modifiers && item.modifiers.length > 0) {
                for (const mod of item.modifiers) {
                    itemPrice += mod.price || 0;
                }
            }

            const itemSubtotal = itemPrice * item.qty;
            subtotal += itemSubtotal;

            orderItems.push({
                itemId: dbItem._id,
                name: dbItem.name,
                qty: item.qty,
                price: itemPrice,
                modifiers: item.modifiers || [],
            });
        }

        // Apply discounts
        const discountsApplied = [];
        let totalDiscount = 0;

        if (discountCodes && discountCodes.length > 0) {
            for (const code of discountCodes) {
                const result = await discountService.applyDiscountCode(
                    restaurantId,
                    code,
                    items,
                    subtotal,
                    userId,
                    orderType
                );

                if (result.valid && result.discount && result.savings) {
                    discountsApplied.push({
                        discountId: result.discount._id,
                        code: result.discount.code,
                        amount: result.savings,
                    });
                    totalDiscount += result.savings;
                }
            }
        }

        // Calculate taxes
        const taxableAmount = restaurant.settings.taxInclusive ? subtotal : subtotal - totalDiscount;
        const taxes = (taxableAmount * restaurant.settings.taxRate) / 100;

        // Add delivery fee if applicable
        const deliveryFee = orderType === OrderType.DELIVERY ? restaurant.settings.deliveryFee : 0;

        // Calculate total
        const total = subtotal - totalDiscount + taxes + deliveryFee;

        return {
            subtotal,
            discountsApplied,
            totalDiscount,
            taxes,
            deliveryFee,
            total,
            orderItems,
        };
    }

    /**
     * Create a new order
     */
    async createOrder(data: CreateOrderData): Promise<IOrder> {
        // Calculate totals
        const totals = await this.calculateOrderTotals(
            data.restaurantId,
            data.items,
            data.userId,
            data.discountCodes,
            data.orderType
        );

        // Check inventory availability
        for (const item of data.items) {
            const dbItem = await Item.findById(item.itemId);
            if (dbItem && dbItem.inventory.track) {
                if (dbItem.inventory.qty < item.qty) {
                    throw new Error(`Insufficient inventory for item: ${dbItem.name}`);
                }
            }
        }

        // Create order
        const order = await Order.create({
            restaurantId: data.restaurantId,
            userId: data.userId,
            orderType: data.orderType,
            items: totals.orderItems,
            subtotal: totals.subtotal,
            taxes: totals.taxes,
            deliveryFee: totals.deliveryFee,
            discountsApplied: totals.discountsApplied,
            total: totals.total,
            payment: data.payment,
            deliveryAddress: data.deliveryAddress,
            specialInstructions: data.specialInstructions,
            status: OrderStatus.PENDING,
            timestamps: {
                placedAt: new Date(),
            },
        });

        // Decrement inventory
        for (const item of data.items) {
            const dbItem = await Item.findById(item.itemId);
            if (dbItem && dbItem.inventory.track) {
                dbItem.inventory.qty -= item.qty;
                await dbItem.save();
            }
        }

        // Increment discount usage counts
        for (const discount of totals.discountsApplied) {
            await discountService.incrementUsageCount(discount.discountId);
        }

        return order;
    }

    /**
     * Update order status with validation
     */
    async updateOrderStatus(
        orderId: mongoose.Types.ObjectId | string,
        newStatus: OrderStatus
    ): Promise<IOrder> {
        const order = await Order.findById(orderId);
        if (!order) {
            throw new Error('Order not found');
        }

        // Validate status transition
        const validTransitions: Record<OrderStatus, OrderStatus[]> = {
            [OrderStatus.PENDING]: [OrderStatus.ACCEPTED, OrderStatus.CANCELLED],
            [OrderStatus.ACCEPTED]: [OrderStatus.IN_PROGRESS, OrderStatus.CANCELLED],
            [OrderStatus.IN_PROGRESS]: [OrderStatus.READY, OrderStatus.CANCELLED],
            [OrderStatus.READY]: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED],
            [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
            [OrderStatus.DELIVERED]: [OrderStatus.REFUNDED],
            [OrderStatus.CANCELLED]: [],
            [OrderStatus.REFUNDED]: [],
        };

        if (!validTransitions[order.status].includes(newStatus)) {
            throw new Error(`Cannot transition from ${order.status} to ${newStatus}`);
        }

        // Update status and timestamps
        order.status = newStatus;

        switch (newStatus) {
            case OrderStatus.ACCEPTED:
                order.timestamps.acceptedAt = new Date();
                break;
            case OrderStatus.IN_PROGRESS:
                order.timestamps.inProgressAt = new Date();
                break;
            case OrderStatus.READY:
                order.timestamps.readyAt = new Date();
                break;
            case OrderStatus.OUT_FOR_DELIVERY:
                order.timestamps.outForDeliveryAt = new Date();
                break;
            case OrderStatus.DELIVERED:
                order.timestamps.deliveredAt = new Date();
                break;
            case OrderStatus.CANCELLED:
                order.timestamps.cancelledAt = new Date();
                break;
        }

        await order.save();
        return order;
    }
}

export const orderService = new OrderService();
