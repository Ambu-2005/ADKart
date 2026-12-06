import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  listProducts,
  getHomeFeed,
  getPopularBrands,
  getSearchSuggestions,
  getProductDetail,
  getRecentlyViewed
} from '../controllers/productController.js';
import { getProductReviews, upsertReview } from '../controllers/reviewController.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.get('/', listProducts);
router.get('/home', getHomeFeed);
router.get('/brands/popular', getPopularBrands);
router.get('/suggestions', getSearchSuggestions);
router.get('/recently-viewed', protect, getRecentlyViewed);

router.get('/:productId/reviews', getProductReviews);
router.post(
  '/:productId/reviews',
  protect,
  [
    param('productId').isMongoId().withMessage('Invalid product ID.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('title').optional().trim().isLength({ max: 120 }).withMessage('Title max 120 characters.'),
    body('comment').trim().isLength({ min: 3, max: 1500 }).withMessage('Review comment must be 3-1500 characters.')
  ],
  validateRequest,
  upsertReview
);

router.get('/:slugOrId', optionalAuth, getProductDetail);

export default router;
