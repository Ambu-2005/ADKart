import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  placeCodOrder,
  listMyOrders,
  getOrderById,
  cancelMyOrder
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.post(
  '/cod',
  [body('addressId').isMongoId().withMessage('Valid delivery addressId is required.')],
  validateRequest,
  placeCodOrder
);

router.get('/my', listMyOrders);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid order ID.')], validateRequest, getOrderById);
router.patch(
  '/:id/cancel',
  [
    param('id').isMongoId().withMessage('Invalid order ID.'),
    body('reason').optional().trim().isLength({ max: 200 })
  ],
  validateRequest,
  cancelMyOrder
);

export default router;
