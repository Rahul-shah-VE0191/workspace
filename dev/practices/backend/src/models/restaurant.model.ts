import mongoose, { Schema, Document } from 'mongoose';

export interface IRestaurant extends Document {
    name: string;
    description: string;
    address: {
        street: string;
        city: string;
        state: string;
        postcode: string;
        country: string;
        geo: {
            lat: number;
            lng: number;
        };
    };
    timezone: string;
    currency: string;
    businessHours: Array<{
        day: number; // 0-6 (Sunday-Saturday)
        open: string; // HH:mm format
        close: string;
        isClosed: boolean;
    }>;
    settings: {
        taxRate: number;
        taxInclusive: boolean;
        inventoryMode: 'item' | 'ingredient';
        autoAssignDriver: boolean;
        minOrderValue: number;
        deliveryFee: number;
        deliveryRadius: number; // in km
    };
    contactInfo: {
        phone: string;
        email: string;
    };
    logo?: string;
    banner?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const RestaurantSchema = new Schema<IRestaurant>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        address: {
            street: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            postcode: { type: String, required: true },
            country: { type: String, required: true },
            geo: {
                lat: { type: Number, required: true },
                lng: { type: Number, required: true },
            },
        },
        timezone: {
            type: String,
            default: 'Asia/Kolkata',
        },
        currency: {
            type: String,
            default: 'INR',
        },
        businessHours: [
            {
                day: { type: Number, required: true, min: 0, max: 6 },
                open: { type: String, required: true },
                close: { type: String, required: true },
                isClosed: { type: Boolean, default: false },
            },
        ],
        settings: {
            taxRate: { type: Number, default: 0 },
            taxInclusive: { type: Boolean, default: false },
            inventoryMode: {
                type: String,
                enum: ['item', 'ingredient'],
                default: 'item',
            },
            autoAssignDriver: { type: Boolean, default: false },
            minOrderValue: { type: Number, default: 0 },
            deliveryFee: { type: Number, default: 0 },
            deliveryRadius: { type: Number, default: 10 },
        },
        contactInfo: {
            phone: { type: String, required: true },
            email: { type: String, required: true },
        },
        logo: String,
        banner: String,
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Geospatial index for location-based queries
RestaurantSchema.index({ 'address.geo': '2dsphere' });
RestaurantSchema.index({ isActive: 1 });

export const Restaurant = mongoose.model<IRestaurant>('Restaurant', RestaurantSchema);
