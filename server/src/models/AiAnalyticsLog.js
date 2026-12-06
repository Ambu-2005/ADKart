import mongoose from 'mongoose';

const aiAnalyticsLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AiConversation',
      default: null,
      index: true
    },
    eventType: {
      type: String,
      enum: ['chat', 'search', 'recommend', 'compare', 'feedback'],
      required: true,
      index: true
    },
    queryText: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    },
    detectedIntent: {
      type: String,
      trim: true,
      default: 'general'
    },
    language: {
      type: String,
      default: 'en-IN',
      index: true
    },
    categorySlugs: {
      type: [String],
      default: []
    },
    productIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Product',
      default: []
    },
    toolsUsed: {
      type: [String],
      default: []
    },
    unanswered: {
      type: Boolean,
      default: false,
      index: true
    },
    status: {
      type: String,
      enum: ['success', 'fallback', 'error'],
      default: 'success',
      index: true
    },
    errorCode: {
      type: String,
      default: ''
    },
    latencyMs: {
      type: Number,
      default: 0,
      min: 0
    },
    feedback: {
      rating: {
        type: String,
        enum: ['up', 'down', null],
        default: null
      },
      comment: {
        type: String,
        trim: true,
        maxlength: 400,
        default: ''
      }
    }
  },
  { timestamps: true }
);

aiAnalyticsLogSchema.index({ createdAt: -1, eventType: 1 });

export const AiAnalyticsLog = mongoose.model('AiAnalyticsLog', aiAnalyticsLogSchema);
