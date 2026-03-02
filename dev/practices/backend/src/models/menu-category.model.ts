import mongoose, { Schema, Document } from 'mongoose';

export interface IMenuCategory extends Document {
    restaurantId: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    order: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const MenuCategorySchema = new Schema<IMenuCategory>(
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
        description: {
            type: String,
            trim: true,
        },
        order: {
            type: Number,
            default: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

MenuCategorySchema.index({ restaurantId: 1, order: 1 });
MenuCategorySchema.index({ restaurantId: 1, isActive: 1 });

export const MenuCategory = mongoose.model<IMenuCategory>('MenuCategory', MenuCategorySchema);
