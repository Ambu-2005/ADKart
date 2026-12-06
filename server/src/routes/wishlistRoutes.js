import { Router } from 'express';
import { param } from 'express-validator';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  moveWishlistToCart
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getWishlist);
router.post('/:productId', [param('productId').isMongoId().withMessage('Invalid productId.')], validateRequest, addToWishlist);
router.delete('/:productId', [param('productId').isMongoId().withMessage('Invalid productId.')], validateRequest, removeFromWishlist);
router.post('/:productId/move-to-cart', [param('productId').isMongoId().withMessage('Invalid productId.')], validateRequest, moveWishlistToCart);

export default router;
