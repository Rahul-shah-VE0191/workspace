import { Router } from 'express';
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getItems,
    getItemById,
    createItem,
    updateItem,
    deleteItem,
    getModifiers,
    createModifier,
    updateModifier,
    deleteModifier,
} from '../../controllers/admin/menu.controller';
import {
    authenticate,
    requireRole,
    requireRestaurantAccess,
} from '../../middleware/auth.middleware';
import {
    createItemValidation,
    restaurantIdValidation,
} from '../../middleware/validation.middleware';
import { UserRole } from '../../types/enums';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(requireRole(UserRole.SUPER_ADMIN, UserRole.RESTAURANT_ADMIN, UserRole.STAFF));
router.use(requireRestaurantAccess);

// ============ CATEGORIES ============

/**
 * @route   GET /api/admin/restaurants/:rid/categories
 * @desc    Get all categories for a restaurant
 * @access  Admin
 */
router.get('/categories', restaurantIdValidation, getCategories);

/**
 * @route   POST /api/admin/restaurants/:rid/categories
 * @desc    Create category
 * @access  Admin
 */
router.post('/categories', restaurantIdValidation, createCategory);

/**
 * @route   PUT /api/admin/restaurants/:rid/categories/:categoryId
 * @desc    Update category
 * @access  Admin
 */
router.put('/categories/:categoryId', restaurantIdValidation, updateCategory);

/**
 * @route   DELETE /api/admin/restaurants/:rid/categories/:categoryId
 * @desc    Delete category
 * @access  Admin
 */
router.delete('/categories/:categoryId', restaurantIdValidation, deleteCategory);

// ============ ITEMS ============

/**
 * @route   GET /api/admin/restaurants/:rid/items
 * @desc    Get all items for a restaurant
 * @access  Admin
 */
router.get('/items', restaurantIdValidation, getItems);

/**
 * @route   GET /api/admin/restaurants/:rid/items/:itemId
 * @desc    Get item by ID
 * @access  Admin
 */
router.get('/items/:itemId', restaurantIdValidation, getItemById);

/**
 * @route   POST /api/admin/restaurants/:rid/items
 * @desc    Create item
 * @access  Admin
 */
router.post('/items', restaurantIdValidation, createItemValidation, createItem);

/**
 * @route   PUT /api/admin/restaurants/:rid/items/:itemId
 * @desc    Update item
 * @access  Admin
 */
router.put('/items/:itemId', restaurantIdValidation, updateItem);

/**
 * @route   DELETE /api/admin/restaurants/:rid/items/:itemId
 * @desc    Delete item
 * @access  Admin
 */
router.delete('/items/:itemId', restaurantIdValidation, deleteItem);

// ============ MODIFIERS ============

/**
 * @route   GET /api/admin/restaurants/:rid/modifiers
 * @desc    Get all modifiers for a restaurant
 * @access  Admin
 */
router.get('/modifiers', restaurantIdValidation, getModifiers);

/**
 * @route   POST /api/admin/restaurants/:rid/modifiers
 * @desc    Create modifier
 * @access  Admin
 */
router.post('/modifiers', restaurantIdValidation, createModifier);

/**
 * @route   PUT /api/admin/restaurants/:rid/modifiers/:modifierId
 * @desc    Update modifier
 * @access  Admin
 */
router.put('/modifiers/:modifierId', restaurantIdValidation, updateModifier);

/**
 * @route   DELETE /api/admin/restaurants/:rid/modifiers/:modifierId
 * @desc    Delete modifier
 * @access  Admin
 */
router.delete('/modifiers/:modifierId', restaurantIdValidation, deleteModifier);

export default router;
