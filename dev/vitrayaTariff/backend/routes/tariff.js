const express = require('express');
const { body } = require('express-validator');
const tariffController = require('../controllers/tariffController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const tariffValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Tariff name is required and must be less than 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Description is required and must be less than 500 characters'),
  body('category')
    .isIn(['residential', 'commercial', 'industrial', 'agricultural'])
    .withMessage('Category must be one of: residential, commercial, industrial, agricultural'),
  body('baseRate')
    .isFloat({ min: 0 })
    .withMessage('Base rate must be a positive number'),
  body('effectiveFrom')
    .isISO8601()
    .withMessage('Effective from date must be a valid date')
];

// Public routes (no authentication required)
router.get('/public', tariffController.getPublicTariffs);
router.get('/calculate', tariffController.calculateTariff);

// Protected routes
router.use(protect);

router.get('/', tariffController.getAllTariffs);
router.get('/:id', tariffController.getTariff);

// Admin/Manager only routes
router.use(restrictTo('admin', 'manager'));

router.post('/', tariffValidation, tariffController.createTariff);
router.patch('/:id', tariffController.updateTariff);
router.delete('/:id', tariffController.deleteTariff);
router.patch('/:id/approve', tariffController.approveTariff);
router.patch('/:id/activate', tariffController.activateTariff);
router.patch('/:id/deactivate', tariffController.deactivateTariff);

module.exports = router;
