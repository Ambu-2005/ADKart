import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  listAddresses,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress
} from '../controllers/addressController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

const addressRules = [
  body('fullName').trim().isLength({ min: 2, max: 80 }).withMessage('Recipient name is required.'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit mobile number is required.'),
  body('pincode').matches(/^\d{6}$/).withMessage('Valid 6-digit pincode is required.'),
  body('addressLine1').trim().isLength({ min: 4, max: 160 }).withMessage('Address line 1 is required.'),
  body('city').trim().isLength({ min: 2, max: 80 }).withMessage('City is required.'),
  body('state').trim().isLength({ min: 2, max: 80 }).withMessage('State is required.'),
  body('addressType').optional().isIn(['Home', 'Work', 'Other']).withMessage('Invalid address type.')
];

router.get('/', listAddresses);
router.post('/', addressRules, validateRequest, createAddress);
router.patch('/:id', [param('id').isMongoId().withMessage('Invalid address ID.')], validateRequest, updateAddress);
router.patch('/:id/default', [param('id').isMongoId().withMessage('Invalid address ID.')], validateRequest, setDefaultAddress);
router.delete('/:id', [param('id').isMongoId().withMessage('Invalid address ID.')], validateRequest, deleteAddress);

export default router;
