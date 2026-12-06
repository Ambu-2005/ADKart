import { Router } from 'express';
import { body } from 'express-validator';
import {
  createRazorpayOrder,
  verifyAndPlaceRazorpayOrder
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';
import { paymentLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect, paymentLimiter);

router.post(
  '/razorpay/order',
  [body('addressId').isMongoId().withMessage('Valid addressId is required.')],
  validateRequest,
  createRazorpayOrder
);

router.post(
  '/razorpay/verify',
  [
    body('addressId').isMongoId().withMessage('Valid addressId is required.'),
    body('razorpay_order_id').notEmpty().withMessage('razorpay_order_id is required.'),
    body('razorpay_payment_id').notEmpty().withMessage('razorpay_payment_id is required.'),
    body('razorpay_signature').notEmpty().withMessage('razorpay_signature is required.')
  ],
  validateRequest,
  verifyAndPlaceRazorpayOrder
);

export default router;
