import mongoose, { Schema, Document } from 'mongoose';
import { OrderStatus, OrderType, PaymentMethod, PaymentStatus } from '../types/enums';

export interface IOrderItem {
    itemId: mongoose.Types.ObjectId;
    name: string;
    qty: number;
    price: number;
    modifiers: Array<{
        modifierId: mongoose.Types.ObjectId;
        name: string;
        optionName: string;
        price: number;
    }>;
}

export interface IOrder extends Document {
    restaurantId: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    orderNumber: string;
    orderType: OrderType;
    items: IOrderItem[];
    subtotal: number;
    taxes: number;
    deliveryFee: number;
    discountsApplied: Array<{
        discountId: mongoose.Types.ObjectId;
        code: string;
        amount: number;
    }>;
    total: number;
    payment: {
        method: PaymentMethod;
        status: PaymentStatus;
        providerId?: string;
        providerStatus?: string;
        paidAt?: Date;
        captureId?: string;
    };
    status: OrderStatus;
    deliveryAddress?: {
        street: string;
        city: string;
        state: string;
        postcode: string;
        geo?: {
            lat: number;
            lng: number;
        };
    };
    pickupTime?: Date;
    tableNumber?: string; // For dine-in
    assignedDriverId?: mongoose.Types.ObjectId;
    specialInstructions?: string;
    timestamps: {
        placedAt: Date;
        acceptedAt?: Date;
        inProgressAt?: Date;
        readyAt?: Date;
        outForDeliveryAt?: Date;
        deliveredAt?: Date;
        cancelledAt?: Date;
    };
    refund: {
        status: 'none' | 'partial' | 'full';
        amount: number;
        reason?: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
    {
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        orderNumber: {
            type: String,
            required: true,
            unique: true,
        },
        orderType: {
            type: String,
            enum: Object.values(OrderType),
            required: true,
        },
        items: [
            {
                itemId: { type: Schema.Types.ObjectId, ref: 'Item', required: true },
                name: { type: String, required: true },
                qty: { type: Number, required: true, min: 1 },
                price: { type: Number, required: true },
                modifiers: [
                    {
                        modifierId: { type: Schema.Types.ObjectId, ref: 'Modifier' },
                        name: String,
                        optionName: String,
                        price: Number,
                    },
                ],
            },
        ],
        subtotal: {
            type: Number,
            required: true,
        },
        taxes: {
            type: Number,
            default: 0,
        },
        deliveryFee: {
            type: Number,
            default: 0,
        },
        discountsApplied: [
            {
                discountId: { type: Schema.Types.ObjectId, ref: 'Discount' },
                code: String,
                amount: Number,
            },
        ],
        total: {
            type: Number,
            required: true,
        },
        payment: {
            method: {
                type: String,
                enum: Object.values(PaymentMethod),
                required: true,
            },
            status: {
                type: String,
                enum: Object.values(PaymentStatus),
                default: PaymentStatus.PENDING,
            },
            providerId: String,
            providerStatus: String,
            paidAt: Date,
            captureId: String,
        },
        status: {
            type: String,
            enum: Object.values(OrderStatus),
            default: OrderStatus.PENDING,
        },
        deliveryAddress: {
            street: String,
            city: String,
            state: String,
            postcode: String,
            geo: {
                lat: Number,
                lng: Number,
            },
        },
        pickupTime: Date,
        tableNumber: String,
        assignedDriverId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        specialInstructions: String,
        timestamps: {
            placedAt: { type: Date, required: true, default: Date.now },
            acceptedAt: Date,
            inProgressAt: Date,
            readyAt: Date,
            outForDeliveryAt: Date,
            deliveredAt: Date,
            cancelledAt: Date,
        },
        refund: {
            status: {
                type: String,
                enum: ['none', 'partial', 'full'],
                default: 'none',
            },
            amount: { type: Number, default: 0 },
            reason: String,
        },
    },
    {
        timestamps: true,
    }
);

OrderSchema.index({ restaurantId: 1, status: 1 });
OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ orderNumber: 1 });
OrderSchema.index({ assignedDriverId: 1, status: 1 });

// Generate unique order number before saving
OrderSchema.pre('save', async function (next) {
    if (!this.orderNumber) {
        const count = await mongoose.model('Order').countDocuments();
        this.orderNumber = `ORD-${Date.now()}-${count + 1}`;
    }
    next();
});

export const Order = mongoose.model<IOrder>('Order', OrderSchema);
