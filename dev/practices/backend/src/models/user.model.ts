import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '../types/enums';

export interface IUser extends Document {
    name: string;
    email: string;
    phone: string;
    passwordHash: string;
    roles: UserRole[];
    permissions: string[];
    restaurantIds: mongoose.Types.ObjectId[];
    metadata: {
        address?: {
            street?: string;
            city?: string;
            state?: string;
            postcode?: string;
            country?: string;
        };
        birthdate?: Date;
        loyaltyPoints?: number;
    };
    refreshTokens: string[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        roles: {
            type: [String],
            enum: Object.values(UserRole),
            default: [UserRole.CUSTOMER],
        },
        permissions: {
            type: [String],
            default: [],
        },
        restaurantIds: {
            type: [Schema.Types.ObjectId],
            ref: 'Restaurant',
            default: [],
        },
        metadata: {
            address: {
                street: String,
                city: String,
                state: String,
                postcode: String,
                country: String,
            },
            birthdate: Date,
            loyaltyPoints: {
                type: Number,
                default: 0,
            },
        },
        refreshTokens: {
            type: [String],
            default: [],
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

// Indexes for performance
UserSchema.index({ email: 1 });
UserSchema.index({ roles: 1 });
UserSchema.index({ restaurantIds: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);
