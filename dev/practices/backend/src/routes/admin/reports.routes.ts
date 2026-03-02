import { Router } from 'express';
import {
    getDashboardStats,
    getSales,
    getTopItems
} from '../../controllers/admin/reports.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';
import { UserRole } from '../../types/enums';

const router = Router();

router.use(authenticate);
router.use(requireRole(UserRole.SUPER_ADMIN, UserRole.RESTAURANT_ADMIN));

/**
 * @route   GET /api/admin/reports/dashboard
 * @desc    Get dashboard statistics
 * @access  Admin
 */
router.get('/dashboard', getDashboardStats);

/**
 * @route   GET /api/admin/reports/sales
 * @desc    Get sales data
 * @access  Admin
 */
router.get('/sales', getSales);

/**
 * @route   GET /api/admin/reports/top-items
 * @desc    Get top selling items
 * @access  Admin
 */
router.get('/top-items', getTopItems);

export default router;
