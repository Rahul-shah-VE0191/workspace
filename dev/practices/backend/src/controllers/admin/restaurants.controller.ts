import { Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { Restaurant } from '../../models/restaurant.model';
import { AppError, asyncHandler } from '../../utils/error.utils';
import { AuthRequest } from '../../middleware/auth.middleware';
import { UserRole } from '../../types/enums';

export const getAllRestaurants = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { page = 1, limit = 20, isActive } = req.query;

        const filter: any = {};
        if (isActive !== undefined) filter.isActive = isActive === 'true';

        // If not super admin, only show restaurants user has access to
        if (!req.user.roles.includes(UserRole.SUPER_ADMIN)) {
            filter._id = { $in: req.user.restaurantIds };
        }

        const skip = (Number(page) - 1) * Number(limit);

        const restaurants = await Restaurant.find(filter)
            .skip(skip)
            .limit(Number(limit))
            .sort({ createdAt: -1 });

        const total = await Restaurant.countDocuments(filter);

        res.status(200).json({
            status: 'success',
            data: {
                restaurants,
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

export const getRestaurantById = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const restaurant = await Restaurant.findById(req.params.id);

        if (!restaurant) {
            return next(new AppError('Restaurant not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { restaurant },
        });
    }
);

export const createRestaurant = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const restaurant = await Restaurant.create(req.body);

        return res.status(201).json({
            status: 'success',
            data: { restaurant },
        });
    }
);

export const updateRestaurant = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!restaurant) {
            return next(new AppError('Restaurant not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { restaurant },
        });
    }
);

export const deleteRestaurant = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const restaurant = await Restaurant.findById(req.params.id);

        if (!restaurant) {
            return next(new AppError('Restaurant not found', 404));
        }

        // Soft delete
        restaurant.isActive = false;
        await restaurant.save();

        res.status(200).json({
            status: 'success',
            message: 'Restaurant deactivated successfully',
        });
    }
);
