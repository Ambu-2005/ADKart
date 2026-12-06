import { Router } from 'express';
import { param } from 'express-validator';
import { deleteReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.delete(
  '/:id',
  protect,
  [param('id').isMongoId().withMessage('Invalid review ID.')],
  validateRequest,
  deleteReview
);

export default router;
