import mongoose, { Schema, Document } from 'mongoose';
import { ModifierType } from '../types/enums';

export interface IModifierOption {
    name: string;
    price: number;
    sku?: string;
    isDefault?: boolean;
}

export interface IModifier extends Document {
    restaurantId: mongoose.Types.ObjectId;
    name: string;
    type: ModifierType;
    options: IModifierOption[];
    required: boolean;
    min?: number; // For multiple type
    max?: number; // For multiple type
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ModifierSchema = new Schema<IModifier>(
    {
        restaurantId: {
            type: Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        type: {
            type: String,
            enum: Object.values(ModifierType),
            required: true,
        },
        options: [
            {
                name: { type: String, required: true },
                price: { type: Number, required: true, default: 0 },
                sku: String,
                isDefault: { type: Boolean, default: false },
            },
        ],
        required: {
            type: Boolean,
            default: false,
        },
        min: Number,
        max: Number,
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

ModifierSchema.index({ restaurantId: 1, isActive: 1 });

export const Modifier = mongoose.model<IModifier>('Modifier', ModifierSchema);
