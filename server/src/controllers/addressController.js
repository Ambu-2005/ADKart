import { Address, User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, updatedAt: -1 }).lean();
  res.status(200).json({ success: true, addresses });
});

export const createAddress = asyncHandler(async (req, res) => {
  const payload = { ...req.body, user: req.user._id };
  const existingCount = await Address.countDocuments({ user: req.user._id });
  const shouldBeDefault = Boolean(payload.isDefault) || existingCount === 0;

  if (shouldBeDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }

  const address = await Address.create({ ...payload, isDefault: shouldBeDefault });
  if (shouldBeDefault) {
    await User.findByIdAndUpdate(req.user._id, { defaultAddress: address._id });
  }

  res.status(201).json({
    success: true,
    message: 'Address saved.',
    address
  });
});

export const updateAddress = asyncHandler(async (req, res, next) => {
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) {
    return next(new AppError('Address not found.', 404));
  }

  const allowedFields = [
    'fullName',
    'phone',
    'pincode',
    'addressLine1',
    'addressLine2',
    'landmark',
    'city',
    'state',
    'addressType',
    'isDefault'
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      address[field] = req.body[field];
    }
  });

  if (req.body.isDefault === true) {
    await Address.updateMany({ user: req.user._id, _id: { $ne: address._id } }, { isDefault: false });
    await User.findByIdAndUpdate(req.user._id, { defaultAddress: address._id });
  }

  await address.save();
  res.status(200).json({
    success: true,
    message: 'Address updated.',
    address
  });
});

export const setDefaultAddress = asyncHandler(async (req, res, next) => {
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) {
    return next(new AppError('Address not found.', 404));
  }

  await Address.updateMany({ user: req.user._id }, { isDefault: false });
  address.isDefault = true;
  await address.save();
  await User.findByIdAndUpdate(req.user._id, { defaultAddress: address._id });

  res.status(200).json({
    success: true,
    message: 'Default delivery address updated.',
    address
  });
});

export const deleteAddress = asyncHandler(async (req, res, next) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) {
    return next(new AppError('Address not found.', 404));
  }

  if (address.isDefault) {
    const nextAddr = await Address.findOne({ user: req.user._id }).sort({ updatedAt: -1 });
    if (nextAddr) {
      nextAddr.isDefault = true;
      await nextAddr.save();
      await User.findByIdAndUpdate(req.user._id, { defaultAddress: nextAddr._id });
    } else {
      await User.findByIdAndUpdate(req.user._id, { defaultAddress: null });
    }
  }

  res.status(200).json({
    success: true,
    message: 'Address deleted.'
  });
});
