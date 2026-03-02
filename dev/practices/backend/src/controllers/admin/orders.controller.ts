import { Response, NextFunction } from 'express';
import { Order } from '../../models/order.model';
import { orderService } from '../../services/order.service';
import { AppError, asyncHandler } from '../../utils/error.utils';
import { AuthRequest } from '../../middleware/auth.middleware';
import { OrderStatus } from '../../types/enums';
import { io } from '../../server';

export const getAllOrders = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { rid } = req.params;
        const { status, from, to, page = 1, limit = 50 } = req.query;

        const filter: any = { restaurantId: rid };

        if (status) filter.status = status;
        if (from || to) {
            filter.createdAt = {};
            if (from) filter.createdAt.$gte = new Date(from as string);
            if (to) filter.createdAt.$lte = new Date(to as string);
        }

        const skip = (Number(page) - 1) * Number(limit);

        const orders = await Order.find(filter)
            .populate('userId', 'name email phone')
            .skip(skip)
            .limit(Number(limit))
            .sort({ createdAt: -1 });

        const total = await Order.countDocuments(filter);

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

export const getOrderById = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { orderId } = req.params;

        const order = await Order.findById(orderId)
            .populate('userId', 'name email phone')
            .populate('assignedDriverId', 'name phone');

        if (!order) {
            return next(new AppError('Order not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { order },
        });
    }
);

export const updateOrderStatus = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { orderId } = req.params;
        const { status } = req.body;

        if (!status) {
            return next(new AppError('Status is required', 400));
        }

        try {
            const order = await orderService.updateOrderStatus(orderId, status);

            // Emit real-time update
            io.to(`restaurant_${order.restaurantId}`).emit('order_updated', order);
            io.to(`order_${order._id}`).emit('status_changed', {
                orderId: order._id,
                status: order.status,
            });

            res.status(200).json({
                status: 'success',
                data: { order },
            });
        } catch (error: any) {
            return next(new AppError(error.message, 400));
        }
    }
);

export const assignDriver = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { orderId } = req.params;
        const { driverId } = req.body;

        if (!driverId) {
            return next(new AppError('Driver ID is required', 400));
        }

        const order = await Order.findByIdAndUpdate(
            orderId,
            { assignedDriverId: driverId },
            { new: true }
        );

        if (!order) {
            return next(new AppError('Order not found', 404));
        }

        // Emit real-time update
        io.to(`restaurant_${order.restaurantId}`).emit('driver_assigned', {
            orderId: order._id,
            driverId,
        });

        res.status(200).json({
            status: 'success',
            data: { order },
        });
    }
);

export const processRefund = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { orderId } = req.params;
        const { amount, reason } = req.body;

        const order = await Order.findById(orderId);

        if (!order) {
            return next(new AppError('Order not found', 404));
        }

        if (order.status === OrderStatus.REFUNDED) {
            return next(new AppError('Order is already refunded', 400));
        }

        // Determine refund type
        const refundStatus = amount >= order.total ? 'full' : 'partial';

        order.refund = {
            status: refundStatus,
            amount,
            reason,
        };

        if (refundStatus === 'full') {
            order.status = OrderStatus.REFUNDED;
        }

        await order.save();

        // TODO: Process actual refund via payment gateway (Stripe)

        res.status(200).json({
            status: 'success',
            message: 'Refund processed successfully',
            data: { order },
        });
    }
);
