import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { Restaurant } from '../models/restaurant.model';
import { MenuCategory } from '../models/menu-category.model';
import { Item } from '../models/item.model';
import { Order } from '../models/order.model';
import { orderService } from '../services/order.service';
import { AppError, asyncHandler } from '../utils/error.utils';
import { AuthRequest } from '../middleware/auth.middleware';
import { io } from '../server';

/**
 * Get restaurant menu (public access)
 */
export const getMenu = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { rid } = req.params;

    const restaurant = await Restaurant.findById(rid);
    if (!restaurant || !restaurant.isActive) {
        return next(new AppError('Restaurant not found', 404));
    }

    const categories = await MenuCategory.find({ restaurantId: rid, isActive: true }).sort({
        order: 1,
    });

    const items = await Item.find({ restaurantId: rid, isActive: true }).populate('categoryId');

    res.status(200).json({
        status: 'success',
        data: {
            restaurant: {
                id: restaurant._id,
                name: restaurant.name,
                description: restaurant.description,
                address: restaurant.address,
                contactInfo: restaurant.contactInfo,
                logo: restaurant.logo,
                banner: restaurant.banner,
                businessHours: restaurant.businessHours,
            },
            categories,
            items,
        },
    });
});

/**
 * Preview cart totals with discounts
 */
export const previewCart = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { restaurantId, items, discountCodes, orderType } = req.body;

        if (!restaurantId || !items || items.length === 0) {
            return next(new AppError('Restaurant ID and items are required', 400));
        }

        try {
            const totals = await orderService.calculateOrderTotals(
                restaurantId,
                items,
                req.user?._id,
                discountCodes,
                orderType
            );

            res.status(200).json({
                status: 'success',
                data: totals,
            });
        } catch (error: any) {
            return next(new AppError(error.message, 400));
        }
    }
);

/**
 * Create a new order
 */
export const createOrder = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        if (!req.user) {
            return next(new AppError('Authentication required', 401));
        }

        try {
            const order = await orderService.createOrder({
                ...req.body,
                userId: req.user._id,
            });

            // Emit real-time notification to restaurant
            io.to(`restaurant_${order.restaurantId}`).emit('new_order', order);

            res.status(201).json({
                status: 'success',
                data: { order },
            });
        } catch (error: any) {
            return next(new AppError(error.message, 400));
        }
    }
);

/**
 * Get order by ID (authenticated user only - their own orders)
 */
export const getOrder = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { id } = req.params;

        if (!req.user) {
            return next(new AppError('Authentication required', 401));
        }

        const order = await Order.findOne({
            _id: id,
            userId: req.user._id, // Users can only view their own orders
        }).populate('restaurantId', 'name address contactInfo');

        if (!order) {
            return next(new AppError('Order not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { order },
        });
    }
);

/**
 * Get user's order history
 */
export const getOrderHistory = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError('Authentication required', 401));
        }

        const { page = 1, limit = 20 } = req.query;

        const skip = (Number(page) - 1) * Number(limit);

        const orders = await Order.find({ userId: req.user._id })
            .populate('restaurantId', 'name address')
            .skip(skip)
            .limit(Number(limit))
            .sort({ createdAt: -1 });

        const total = await Order.countDocuments({ userId: req.user._id });

        res.status(200).json({
            status: 'success',
            data: {
                orders,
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
