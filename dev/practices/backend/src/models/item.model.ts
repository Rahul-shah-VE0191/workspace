import mongoose, { Schema, Document } from 'mongoose';

export interface IItem extends Document {
    restaurantId: mongoose.Types.ObjectId;
    categoryId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    sku?: string;
    price: number;
    compareAtPrice?: number; // For showing discounted price
    currency: string;
    isActive: boolean;
    availability: {
        days: number[]; // 0-6 (Sunday-Saturday)
        from?: string; // HH:mm
        to?: string; // HH:mm
    };
    modifiers: Array<{
        modifierId: mongoose.Types.ObjectId;
        required: boolean;
        min?: number;
        max?: number;
    }>;
    inventory: {
        track: boolean;
        qty: number;
        lowStockThreshold: number;
    };
    images: string[];
    tags: string[];
    isVeg?: boolean;
    spiceLevel?: number; // 0-5
    createdAt: Date;
    updatedAt: Date;
}

const ItemSchema = new Schema<IItem>(
    {
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
        },
        categoryId: {
            type: Schema.Types.ObjectId,
            ref: 'MenuCategory',
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        sku: {
            type: String,
            trim: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        compareAtPrice: {
            type: Number,
            min: 0,
        },
        currency: {
            type: String,
            default: 'INR',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        availability: {
            days: {
                type: [Number],
                default: [0, 1, 2, 3, 4, 5, 6],
            },
            from: String,
            to: String,
        },
        modifiers: [
            {
                modifierId: {
                    type: Schema.Types.ObjectId,
                    ref: 'Modifier',
                    required: true,
                },
                required: { type: Boolean, default: false },
                min: Number,
                max: Number,
            },
        ],
        inventory: {
            track: { type: Boolean, default: false },
            qty: { type: Number, default: 0 },
            lowStockThreshold: { type: Number, default: 5 },
        },
        images: [String],
        tags: [String],
        isVeg: Boolean,
        spiceLevel: {
            type: Number,
            min: 0,
            max: 5,
        },
    },
    {
        timestamps: true,
    }
);

ItemSchema.index({ restaurantId: 1, categoryId: 1 });
ItemSchema.index({ restaurantId: 1, isActive: 1 });
ItemSchema.index({ tags: 1 });

export const Item = mongoose.model<IItem>('Item', ItemSchema);
