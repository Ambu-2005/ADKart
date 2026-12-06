import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getDashboardAnalytics,
  adminListProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminListCategories,
  adminCreateCategory,
  adminUpdateCategory,
  adminReorderCategories,
  adminAddSubcategory,
  adminUpdateSubcategory,
  adminDeleteSubcategory,
  adminDeleteCategory,
  adminListOrders,
  adminUpdateOrderStatus,
  adminListCustomers,
  adminToggleCustomerStatus
} from '../controllers/adminController.js';
import { getAdminAiAnalytics } from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/analytics', getDashboardAnalytics);
router.get('/ai-analytics', getAdminAiAnalytics);

// Products
router.get('/products', adminListProducts);
router.post(
  '/products',
  [
    body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Title is required.'),
    body('brand').trim().notEmpty().withMessage('Brand is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
    body('category').isMongoId().withMessage('Valid category ID is required.'),
    body('price').isFloat({ min: 0 }).withMessage('Valid MRP price is required.'),
    body('discountPercent').optional().isFloat({ min: 0, max: 95 }),
    body('stock').isInt({ min: 0 }).withMessage('Valid stock quantity is required.'),
    body('sku').trim().notEmpty().withMessage('SKU is required.'),
    body('images').isArray({ min: 1 }).withMessage('At least one product image is required.')
  ],
  validateRequest,
  adminCreateProduct
);
router.patch('/products/:id', [param('id').isMongoId()], validateRequest, adminUpdateProduct);
router.delete('/products/:id', [param('id').isMongoId()], validateRequest, adminDeleteProduct);

// Categories
router.get('/categories', adminListCategories);
router.post(
  '/categories',
  [body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Category name is required.')],
  validateRequest,
  adminCreateCategory
);
router.patch(
  '/categories/reorder',
  [body('orders').isArray({ min: 1 }).withMessage('orders array is required.')],
  validateRequest,
  adminReorderCategories
);
router.patch('/categories/:id', [param('id').isMongoId()], validateRequest, adminUpdateCategory);
router.delete('/categories/:id', [param('id').isMongoId()], validateRequest, adminDeleteCategory);

// Subcategories
router.post(
  '/categories/:id/subcategories',
  [param('id').isMongoId(), body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Subcategory name is required.')],
  validateRequest,
  adminAddSubcategory
);
router.patch(
  '/categories/:id/subcategories/:subId',
  [param('id').isMongoId(), param('subId').isMongoId()],
  validateRequest,
  adminUpdateSubcategory
);
router.delete(
  '/categories/:id/subcategories/:subId',
  [param('id').isMongoId(), param('subId').isMongoId()],
  validateRequest,
  adminDeleteSubcategory
);

// Orders
router.get('/orders', adminListOrders);
router.patch(
  '/orders/:id/status',
  [
    param('id').isMongoId(),
    body('orderStatus')
      .isIn(['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'])
      .withMessage('Invalid order status.')
  ],
  validateRequest,
  adminUpdateOrderStatus
);

// Customers
router.get('/customers', adminListCustomers);
router.patch(
  '/customers/:id/status',
  [param('id').isMongoId(), body('isActive').isBoolean()],
  validateRequest,
  adminToggleCustomerStatus
);

export default router;
