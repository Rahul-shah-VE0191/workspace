import { Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { MenuCategory } from '../../models/menu-category.model';
import { Item } from '../../models/item.model';
import { Modifier } from '../../models/modifier.model';
import { AppError, asyncHandler } from '../../utils/error.utils';
import { AuthRequest } from '../../middleware/auth.middleware';

// ============ CATEGORIES ============

export const getCategories = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { rid } = req.params;

        const categories = await MenuCategory.find({ restaurantId: rid, isActive: true }).sort({
            order: 1,
        });

        return res.status(200).json({
            status: 'success',
            data: { categories },
        });
    }
);

export const createCategory = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { rid } = req.params;
        const { name, description, order } = req.body;

        const category = await MenuCategory.create({
            restaurantId: rid,
            name,
            description,
            order: order || 0,
        });

        return res.status(201).json({
            status: 'success',
            data: { category },
        });
    }
);

export const updateCategory = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { categoryId } = req.params;

        const category = await MenuCategory.findByIdAndUpdate(categoryId, req.body, {
            new: true,
            runValidators: true,
        });

        if (!category) {
            return next(new AppError('Category not found', 404));
        }

        return res.status(200).json({
            status: 'success',
            data: { category },
        });
    }
);

export const deleteCategory = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { categoryId } = req.params;

        const category = await MenuCategory.findById(categoryId);
        if (!category) {
            return next(new AppError('Category not found', 404));
        }

        category.isActive = false;
        await category.save();

        return res.status(200).json({
            status: 'success',
            message: 'Category deleted successfully',
        });
    }
);

// ============ ITEMS ============

export const getItems = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { rid } = req.params;
        const { categoryId, page = 1, limit = 50 } = req.query;

        const filter: any = { restaurantId: rid };
        if (categoryId) filter.categoryId = categoryId;

        const skip = (Number(page) - 1) * Number(limit);

        const items = await Item.find(filter)
            .populate('categoryId', 'name')
            .populate('modifiers.modifierId', 'name type options')
            .skip(skip)
            .limit(Number(limit))
            .sort({ createdAt: -1 });

        const total = await Item.countDocuments(filter);

        return res.status(200).json({
            status: 'success',
            data: {
                items,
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

export const getItemById = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { itemId } = req.params;

        const item = await Item.findById(itemId)
            .populate('categoryId', 'name')
            .populate('modifiers.modifierId');

        if (!item) {
            return next(new AppError('Item not found', 404));
        }

        return res.status(200).json({
            status: 'success',
            data: { item },
        });
    }
);

export const createItem = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { rid } = req.params;

        const item = await Item.create({
            ...req.body,
            restaurantId: rid,
        });

        return res.status(201).json({
            status: 'success',
            data: { item },
        });
    }
);

export const updateItem = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { itemId } = req.params;

        const item = await Item.findByIdAndUpdate(itemId, req.body, {
            new: true,
            runValidators: true,
        });

        if (!item) {
            return next(new AppError('Item not found', 404));
        }

        return res.status(200).json({
            status: 'success',
            data: { item },
        });
    }
);

export const deleteItem = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { itemId } = req.params;

        const item = await Item.findById(itemId);
        if (!item) {
            return next(new AppError('Item not found', 404));
        }

        item.isActive = false;
        await item.save();

        return res.status(200).json({
            status: 'success',
            message: 'Item deleted successfully',
        });
    }
);

// ============ MODIFIERS ============

export const getModifiers = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { rid } = req.params;

        const modifiers = await Modifier.find({ restaurantId: rid, isActive: true });

        return res.status(200).json({
            status: 'success',
            data: { modifiers },
        });
    }
);

export const createModifier = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { rid } = req.params;

        const modifier = await Modifier.create({
            ...req.body,
            restaurantId: rid,
        });

        return res.status(201).json({
            status: 'success',
            data: { modifier },
        });
    }
);

export const updateModifier = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { modifierId } = req.params;

        const modifier = await Modifier.findByIdAndUpdate(modifierId, req.body, {
            new: true,
            runValidators: true,
        });

        if (!modifier) {
            return next(new AppError('Modifier not found', 404));
        }

        return res.status(200).json({
            status: 'success',
            data: { modifier },
        });
    }
);

export const deleteModifier = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const { modifierId } = req.params;

        const modifier = await Modifier.findById(modifierId);
        if (!modifier) {
            return next(new AppError('Modifier not found', 404));
        }

        modifier.isActive = false;
        await modifier.save();

        return res.status(200).json({
            status: 'success',
            message: 'Modifier deleted successfully',
        });
    }
);
