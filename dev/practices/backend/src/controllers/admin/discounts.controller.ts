import { Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { Discount } from '../../models/discount.model';
import { discountService } from '../../services/discount.service';
import { AppError, asyncHandler } from '../../utils/error.utils';
import { AuthRequest } from '../../middleware/auth.middleware';

export const getAllDiscounts = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { rid } = req.params;
        const { active, page = 1, limit = 20 } = req.query;

        const filter: any = { restaurantId: rid };
        if (active !== undefined) filter.active = active === 'true';

        const skip = (Number(page) - 1) * Number(limit);

        const discounts = await Discount.find(filter)
            .skip(skip)
            .limit(Number(limit))
            .sort({ createdAt: -1 });

        const total = await Discount.countDocuments(filter);

        res.status(200).json({
            status: 'success',
            data: {
                discounts,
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

export const getDiscountById = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { discountId } = req.params;

        const discount = await Discount.findById(discountId);

        if (!discount) {
            return next(new AppError('Discount not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { discount },
        });
    }
);

export const createDiscount = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { rid } = req.params;

        // Check if code already exists for this restaurant
        const existing = await Discount.findOne({
            restaurantId: rid,
            code: req.body.code.toUpperCase(),
        });

        if (existing) {
            return next(new AppError('Discount code already exists for this restaurant', 400));
        }

        const discount = await Discount.create({
            ...req.body,
            restaurantId: rid,
            code: req.body.code.toUpperCase(),
        });

        res.status(201).json({
            status: 'success',
            data: { discount },
        });
    }
);

export const updateDiscount = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { discountId } = req.params;

        const discount = await Discount.findByIdAndUpdate(discountId, req.body, {
            new: true,
            runValidators: true,
        });

        if (!discount) {
            return next(new AppError('Discount not found', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { discount },
        });
    }
);

export const deleteDiscount = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { discountId } = req.params;

        const discount = await Discount.findById(discountId);

        if (!discount) {
            return next(new AppError('Discount not found', 404));
        }

        discount.active = false;
        await discount.save();

        res.status(200).json({
            status: 'success',
            message: 'Discount deactivated successfully',
        });
    }
);

export const previewDiscount = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { rid } = req.params;
        const { cartItems, subtotal, discountCode, orderType } = req.body;

        if (!cartItems || !subtotal) {
            return next(new AppError('Cart items and subtotal are required', 400));
        }

        let result;

        if (discountCode) {
            // Apply specific discount code
            result = await discountService.applyDiscountCode(
                rid,
                discountCode,
                cartItems,
                subtotal,
                req.user._id,
                orderType
            );

            if (!result.valid) {
                return res.status(400).json({
                    status: 'fail',
                    message: result.error,
                });
            }

            res.status(200).json({
                status: 'success',
                data: {
                    discount: result.discount,
                    savings: result.savings,
                    finalTotal: subtotal - (result.savings || 0),
                },
            });
        } else {
            // Find best discount combination
            const bestDiscounts = await discountService.findBestDiscountCombination(
                rid,
                cartItems,
                subtotal,
                req.user._id,
                orderType
            );

            const totalSavings = bestDiscounts.reduce((sum, d) => sum + d.savings, 0);

            res.status(200).json({
                status: 'success',
                data: {
                    discounts: bestDiscounts.map((d) => ({
                        discount: d.discount,
                        savings: d.savings,
                    })),
                    totalSavings,
                    finalTotal: subtotal - totalSavings,
                },
            });
        }
    }
);
