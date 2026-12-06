import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    fullName: {
      type: String,
      required: [true, 'Recipient full name is required'],
      trim: true,
      maxlength: 80
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian mobile number']
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      match: [/^\d{6}$/, 'Pincode must be 6 digits']
    },
    addressLine1: {
      type: String,
      required: [true, 'House/Flat/Building is required'],
      trim: true,
      maxlength: 160
    },
    addressLine2: {
      type: String,
      trim: true,
      default: '',
      maxlength: 160
    },
    landmark: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 80
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: 80
    },
    addressType: {
      type: String,
      enum: ['Home', 'Work', 'Other'],
      default: 'Home'
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export const Address = mongoose.model('Address', addressSchema);
