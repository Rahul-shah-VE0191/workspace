import { Response, NextFunction } from 'express';
import { Order } from '../../models/order.model';
import { User } from '../../models/user.model';
import { asyncHandler } from '../../utils/error.utils';
import { AuthRequest } from '../../middleware/auth.middleware';
import mongoose from 'mongoose';

export const getDashboardStats = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { restaurantId } = req.query;
        const filter: any = {};

        if (restaurantId) {
            filter.restaurantId = new mongoose.Types.ObjectId(restaurantId as string);
        }

        // Get today's date range
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const [
            totalOrders,
            totalRevenueResult,
            pendingOrders,
            activeCustomers,
            recentOrders
        ] = await Promise.all([
            Order.countDocuments(filter),
            Order.aggregate([
                { $match: { ...filter, status: { $ne: 'cancelled' } } },
                { $group: { _id: null, total: { $sum: '$total' } } }
            ]),
            Order.countDocuments({ ...filter, status: { $in: ['pending', 'accepted', 'preparing', 'ready'] } }),
            User.countDocuments({ isActive: true, roles: 'CUSTOMER' }), // Global active customers
            Order.find(filter)
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('userId', 'name')
                .select('orderNumber total status items createdAt')
        ]);

        const totalRevenue = totalRevenueResult.length > 0 ? totalRevenueResult[0].total : 0;

        res.status(200).json({
            status: 'success',
            data: {
                totalOrders,
                totalRevenue,
                pendingOrders,
                activeCustomers,
                recentOrders: recentOrders.map(order => ({
                    id: order.orderNumber,
                    customer: (order.userId as any)?.name || 'Guest',
                    items: order.items.length,
                    amount: `₹${order.total}`,
                    status: order.status
                }))
            }
        });
    }
);

export const getSales = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { restaurantId, period = 'weekly' } = req.query;
        const filter: any = { status: { $ne: 'cancelled' } };

        if (restaurantId) {
            filter.restaurantId = new mongoose.Types.ObjectId(restaurantId as string);
        }

        let groupBy: any;
        const now = new Date();
        const startDate = new Date();

        switch (period) {
            case 'daily':
                startDate.setDate(now.getDate() - 30); // Last 30 days
                groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
                break;
            case 'weekly':
                startDate.setDate(now.getDate() - 90); // Last 12 weeks
                groupBy = { $week: '$createdAt' };
                break;
            case 'monthly':
                startDate.setFullYear(now.getFullYear() - 1); // Last 12 months
                groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
                break;
            default:
                groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
        }

        filter.createdAt = { $gte: startDate };

        const sales = await Order.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: groupBy,
                    amount: { $sum: '$total' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.status(200).json({
            status: 'success',
            data: {
                sales: sales.map(s => ({
                    date: s._id,
                    amount: s.amount,
                    count: s.count
                }))
            }
        });
    }
);

export const getTopItems = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { restaurantId } = req.query;
        const filter: any = { status: { $ne: 'cancelled' } };

        if (restaurantId) {
            filter.restaurantId = new mongoose.Types.ObjectId(restaurantId as string);
        }

        const topItems = await Order.aggregate([
            { $match: filter },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.menuItemId',
                    name: { $first: '$items.name' },
                    count: { $sum: '$items.quantity' },
                    revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        res.status(200).json({
            status: 'success',
            data: {
                items: topItems
            }
        });
    }
);
