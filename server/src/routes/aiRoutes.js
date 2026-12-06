import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  aiChat,
  aiCompareProducts,
  aiProductSearch,
  aiRecommendations,
  deleteAiHistoryById,
  getAiHistoryById,
  getAiStatus,
  listAiHistory,
  submitAiFeedback,
  updateAiHistoryById
} from '../controllers/aiController.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';
import { VALID_LANGUAGE_CODES } from '../data/aiLanguages.js';

const router = Router();

router.use(aiLimiter);

router.get('/status', getAiStatus);

router.post(
  '/chat',
  optionalAuth,
  [
    body('message').trim().isLength({ min: 1, max: 1500 }).withMessage('Message must be between 1 and 1500 characters.'),
    body('language').optional().isIn(VALID_LANGUAGE_CODES).withMessage('Unsupported language code.'),
    body('conversationId').optional({ nullable: true }).isString(),
    body('history').optional().isArray({ max: 30 })
  ],
  validateRequest,
  aiChat
);

router.post(
  '/product-search',
  optionalAuth,
  [
    body('query').optional().isString().isLength({ max: 300 }),
    body('minPrice').optional().isFloat({ min: 0 }),
    body('maxPrice').optional().isFloat({ min: 0 }),
    body('minRating').optional().isFloat({ min: 0, max: 5 }),
    body('minDiscount').optional().isFloat({ min: 0, max: 95 }),
    body('limit').optional().isInt({ min: 1, max: 20 })
  ],
  validateRequest,
  aiProductSearch
);

router.post(
  '/recommendations',
  optionalAuth,
  [
    body('budget').optional({ nullable: true }).isFloat({ min: 0 }),
    body('useCase').optional().isString().isLength({ max: 200 }),
    body('requirements').optional().isString().isLength({ max: 300 }),
    body('category').optional().isString().isLength({ max: 100 }),
    body('minRating').optional().isFloat({ min: 0, max: 5 }),
    body('limit').optional().isInt({ min: 1, max: 10 })
  ],
  validateRequest,
  aiRecommendations
);

router.post(
  '/compare',
  optionalAuth,
  [
    body('productIds').optional().isArray({ min: 2, max: 4 }),
    body('productIdsOrSlugs').optional().isArray({ min: 2, max: 4 })
  ],
  validateRequest,
  aiCompareProducts
);

router.get('/history', protect, listAiHistory);
router.get('/history/:id', protect, [param('id').isMongoId().withMessage('Invalid conversation ID.')], validateRequest, getAiHistoryById);
router.patch(
  '/history/:id',
  protect,
  [
    param('id').isMongoId().withMessage('Invalid conversation ID.'),
    body('title').optional().trim().isLength({ min: 1, max: 120 }),
    body('language').optional().isIn(VALID_LANGUAGE_CODES)
  ],
  validateRequest,
  updateAiHistoryById
);
router.delete('/history/:id', protect, [param('id').isMongoId().withMessage('Invalid conversation ID.')], validateRequest, deleteAiHistoryById);

router.post(
  '/feedback',
  optionalAuth,
  [
    body('rating').isIn(['up', 'down']).withMessage('Feedback rating must be up or down.'),
    body('comment').optional().trim().isLength({ max: 400 }),
    body('queryText').optional().trim().isLength({ max: 400 })
  ],
  validateRequest,
  submitAiFeedback
);

export default router;
