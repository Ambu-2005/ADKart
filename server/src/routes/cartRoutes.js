import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getCart);

router.post(
  '/items',
  [
    body('productId').isMongoId().withMessage('Valid productId is required.'),
    body('quantity').optional().isInt({ min: 1, max: 50 }).withMessage('Quantity must be 1 to 50.')
  ],
  validateRequest,
  addToCart
);

router.patch(
  '/items/:productId',
  [
    param('productId').isMongoId().withMessage('Invalid productId.'),
    body('quantity').isInt({ min: 0, max: 50 }).withMessage('Quantity must be 0 to 50.')
  ],
  validateRequest,
  updateCartItemQuantity
);

router.delete(
  '/items/:productId',
  [param('productId').isMongoId().withMessage('Invalid productId.')],
  validateRequest,
  removeFromCart
);

router.delete('/', clearCart);

export default router;
