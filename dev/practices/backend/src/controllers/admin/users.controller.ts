import { Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { User } from '../../models/user.model';
import { hashPassword } from '../../utils/password.utils';
import { AppError, asyncHandler } from '../../utils/error.utils';
import { AuthRequest } from '../../middleware/auth.middleware';

export const getAllUsers = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { role, restaurantId, page = 1, limit = 20 } = req.query;

        const filter: any = {};
        if (role) filter.roles = role;
        if (restaurantId) filter.restaurantIds = restaurantId;

        const skip = (Number(page) - 1) * Number(limit);

        const users = await User.find(filter)
            .select('-passwordHash -refreshTokens')
            .skip(skip)
            .limit(Number(limit))
            .sort({ createdAt: -1 });

        const total = await User.countDocuments(filter);

        res.status(200).json({
            status: 'success',
            data: {
                users,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    pages: Math.ceil(total / Number(limit)),
                },
            },
        });
    }
);

export const getUserById = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const user = await User.findById(req.params.id).select('-passwordHash -refreshTokens');

        if (!user) {
            return next(new AppError('User not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { user },
        });
    }
);

export const createUser = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, phone, password, roles, permissions, restaurantIds } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return next(new AppError('User with this email already exists', 400));
        }

        // Hash password
        const passwordHash = await hashPassword(password);

        // Create user
        const user = await User.create({
            name,
            email,
            phone,
            passwordHash,
            roles: roles || ['CUSTOMER'],
            permissions: permissions || [],
            restaurantIds: restaurantIds || [],
        });

        res.status(201).json({
            status: 'success',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    roles: user.roles,
                    permissions: user.permissions,
                    restaurantIds: user.restaurantIds,
                },
            },
        });
    }
);

export const updateUser = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { name, phone, roles, permissions, restaurantIds, isActive } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return next(new AppError('User not found', 404));
        }

        // Update fields
        if (name) user.name = name;
        if (phone) user.phone = phone;
        if (roles) user.roles = roles;
        if (permissions) user.permissions = permissions;
        if (restaurantIds !== undefined) user.restaurantIds = restaurantIds;
        if (isActive !== undefined) user.isActive = isActive;

        await user.save();

        res.status(200).json({
            status: 'success',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    roles: user.roles,
                    permissions: user.permissions,
                    restaurantIds: user.restaurantIds,
                    isActive: user.isActive,
                },
            },
        });
    }
);

export const deleteUser = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const user = await User.findById(req.params.id);

        if (!user) {
            return next(new AppError('User not found', 404));
        }

        // Soft delete - just deactivate
        user.isActive = false;
        await user.save();

        res.status(200).json({
            status: 'success',
            message: 'User deactivated successfully',
        });
    }
);
