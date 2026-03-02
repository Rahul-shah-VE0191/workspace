import mongoose, { Schema, Document } from 'mongoose';
import { DiscountType } from '../types/enums';

export interface IDiscount extends Document {
    restaurantId: mongoose.Types.ObjectId;
    code: string;
    description: string;
    type: DiscountType;
    value: number; // Percentage or fixed amount
    rules: {
        minOrderValue: number;
        maxUses?: number;
        perUserLimit?: number;
        validFrom?: Date;
        validTo?: Date;
        allowedItems?: mongoose.Types.ObjectId[];
        allowedCategories?: mongoose.Types.ObjectId[];
        excludedItems?: mongoose.Types.ObjectId[];
        firstTimeUserOnly?: boolean;
        applicableOrderTypes?: string[]; // pickup, delivery, dine_in
    };
    stackable: boolean;
    priority: number; // Higher priority = applied first
    active: boolean;
    usageCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const DiscountSchema = new Schema<IDiscount>(
    {
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
        },
        code: {
            type: String,
            required: true,
            uppercase: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        type: {
            type: String,
            enum: Object.values(DiscountType),
            required: true,
        },
        value: {
            type: Number,
            required: true,
            min: 0,
        },
        rules: {
            minOrderValue: { type: Number, default: 0 },
            maxUses: Number,
            perUserLimit: Number,
            validFrom: Date,
            validTo: Date,
            allowedItems: [{ type: Schema.Types.ObjectId, ref: 'Item' }],
            allowedCategories: [{ type: Schema.Types.ObjectId, ref: 'MenuCategory' }],
            excludedItems: [{ type: Schema.Types.ObjectId, ref: 'Item' }],
            firstTimeUserOnly: { type: Boolean, default: false },
            applicableOrderTypes: [String],
        },
        stackable: {
            type: Boolean,
            default: false,
        },
        priority: {
            type: Number,
            default: 0,
        },
        active: {
            type: Boolean,
            default: true,
        },
        usageCount: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

DiscountSchema.index({ restaurantId: 1, code: 1 }, { unique: true });
DiscountSchema.index({ restaurantId: 1, active: 1 });
DiscountSchema.index({ 'rules.validFrom': 1, 'rules.validTo': 1 });

export const Discount = mongoose.model<IDiscount>('Discount', DiscountSchema);
