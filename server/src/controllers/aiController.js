import mongoose from 'mongoose';
import { AiAnalyticsLog, AiConversation, Product } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { env } from '../config/env.js';
import {
  compareProductsTool,
  getRecommendationsTool,
  sanitizeUntrustedText,
  searchProductsTool
} from '../services/aiTools.js';
import {
  generateShoppingAssistantReply,
  getLiveAudioBlueprint
} from '../services/geminiService.js';
import {
  detectLanguageFromText,
  SUPPORTED_LANGUAGES,
  VALID_LANGUAGE_CODES
} from '../data/aiLanguages.js';

function parseBudgetHint(queryText) {
  const cleaned = String(queryText || '').replace(/,/g, '');
  const m = cleaned.match(/(?:under|below|less\s*than|upto|max|budget(?:\s*of)?|₹|rs\.?)\s*₹?\s*(\d{2,7})/i);
  return m ? Number(m[1]) : undefined;
}

async function safeLogAnalytics(entry) {
  try {
    await AiAnalyticsLog.create(entry);
  } catch {
    // Non-blocking telemetry
  }
}

export const getAiStatus = asyncHandler(async (req, res) => {
  const lang = VALID_LANGUAGE_CODES.includes(req.query.language) ? req.query.language : 'en-IN';
  res.status(200).json({
    success: true,
    enabled: env.aiChatEnabled,
    geminiConfigured: Boolean(env.geminiApiKey),
    model: env.geminiModel,
    languages: SUPPORTED_LANGUAGES,
    liveAudio: getLiveAudioBlueprint(lang)
  });
});

export const aiChat = asyncHandler(async (req, res) => {
  const startedAt = Date.now();
  const rawMessage = String(req.body.message || '').trim();
  const requestedLanguage = VALID_LANGUAGE_CODES.includes(req.body.language)
    ? req.body.language
    : 'en-IN';
  const conversationId = req.body.conversationId || null;
  const guestSessionId = req.user ? '' : String(req.body.guestSessionId || '').trim().slice(0, 80);

  let conversation = null;
  let historyMessages = Array.isArray(req.body.history) ? req.body.history : [];
  let historyProducts = [];

  if (conversationId && mongoose.isValidObjectId(conversationId) && req.user) {
    conversation = await AiConversation.findOne({ _id: conversationId, user: req.user._id });
    if (!conversation) {
      throw new AppError('Conversation not found.', 404);
    }
    historyMessages = conversation.messages.slice(-env.aiMaxHistory);
    const lastWithProducts = [...conversation.messages].reverse().find((m) => m.products?.length > 0);
    if (lastWithProducts) {
      historyProducts = lastWithProducts.products;
    }
  } else if (Array.isArray(req.body.recentProductIds) && req.body.recentProductIds.length > 0) {
    historyProducts = req.body.recentProductIds
      .filter((id) => mongoose.isValidObjectId(id))
      .slice(0, 6)
      .map((id) => ({ _id: String(id) }));
  }

  const language = detectLanguageFromText(rawMessage, conversation?.language || requestedLanguage);

  const aiResult = await generateShoppingAssistantReply({
    message: rawMessage,
    language,
    history: historyMessages,
    context: { user: req.user || null },
    historyProducts
  });

  const userMsg = {
    role: 'user',
    text: sanitizeUntrustedText(rawMessage, 1500),
    language
  };

  const assistantMsg = {
    role: 'assistant',
    text: aiResult.text,
    language: aiResult.language,
    products: (aiResult.products || []).slice(0, 8),
    comparison: aiResult.comparison || null,
    pendingAction: aiResult.pendingAction || null,
    toolsUsed: aiResult.toolsUsed || [],
    fallback: Boolean(aiResult.fallback)
  };

  if (req.user) {
    if (!conversation) {
      const autoTitle = sanitizeUntrustedText(rawMessage, 56) || 'Shopping Assistance';
      conversation = new AiConversation({
        user: req.user._id,
        title: autoTitle,
        language,
        messages: [userMsg, assistantMsg],
        lastActiveAt: new Date()
      });
    } else {
      conversation.language = language;
      conversation.messages.push(userMsg, assistantMsg);
      if (conversation.messages.length > 60) {
        conversation.messages = conversation.messages.slice(-60);
      }
      conversation.lastActiveAt = new Date();
    }
    await conversation.save();
  }

  const categorySlugs = [
    ...new Set((aiResult.products || []).map((p) => p.categorySlug).filter(Boolean))
  ];
  const productIds = (aiResult.products || [])
    .map((p) => p._id)
    .filter((id) => mongoose.isValidObjectId(id));

  await safeLogAnalytics({
    user: req.user?._id || null,
    conversation: conversation?._id || null,
    eventType: 'chat',
    queryText: sanitizeUntrustedText(rawMessage, 400),
    detectedIntent: aiResult.detectedIntent || 'chat',
    language: aiResult.language,
    categorySlugs,
    productIds,
    toolsUsed: aiResult.toolsUsed || [],
    unanswered: Boolean(aiResult.unanswered),
    status: aiResult.errorCode ? 'error' : aiResult.fallback ? 'fallback' : 'success',
    errorCode: aiResult.errorCode || '',
    latencyMs: Date.now() - startedAt
  });

  res.status(200).json({
    success: true,
    conversationId: conversation ? String(conversation._id) : guestSessionId || null,
    title: conversation?.title || null,
    language: aiResult.language,
    reply: aiResult.text,
    products: aiResult.products || [],
    comparison: aiResult.comparison || null,
    pendingAction: aiResult.pendingAction || null,
    toolsUsed: aiResult.toolsUsed || [],
    fallback: Boolean(aiResult.fallback)
  });
});

export const aiProductSearch = asyncHandler(async (req, res) => {
  const startedAt = Date.now();
  const query = String(req.body.query || '').trim();
  const maxPrice = req.body.maxPrice ?? parseBudgetHint(query);

  const result = await searchProductsTool({
    query,
    category: req.body.category,
    subcategory: req.body.subcategory,
    brand: req.body.brand,
    minPrice: req.body.minPrice,
    maxPrice,
    minRating: req.body.minRating,
    minDiscount: req.body.minDiscount,
    specialOfferOnly: req.body.specialOfferOnly,
    bestSellerOnly: req.body.bestSellerOnly,
    sort: req.body.sort,
    limit: req.body.limit || 8
  });

  await safeLogAnalytics({
    user: req.user?._id || null,
    eventType: 'search',
    queryText: sanitizeUntrustedText(query || req.body.category || '', 400),
    detectedIntent: 'search',
    language: detectLanguageFromText(query, req.body.language || 'en-IN'),
    categorySlugs: [...new Set(result.products.map((p) => p.categorySlug).filter(Boolean))],
    productIds: result.products.map((p) => p._id).filter((id) => mongoose.isValidObjectId(id)),
    toolsUsed: ['searchProducts'],
    unanswered: result.count === 0,
    status: 'success',
    latencyMs: Date.now() - startedAt
  });

  res.status(200).json({
    success: true,
    count: result.count,
    categoryMatched: result.categoryMatched,
    products: result.products
  });
});

export const aiRecommendations = asyncHandler(async (req, res) => {
  const startedAt = Date.now();
  const result = await getRecommendationsTool({
    budget: req.body.budget ?? req.body.maxPrice,
    useCase: req.body.useCase,
    requirements: req.body.requirements,
    category: req.body.category,
    brandPreference: req.body.brandPreference,
    minRating: req.body.minRating,
    limit: req.body.limit || 5
  });

  await safeLogAnalytics({
    user: req.user?._id || null,
    eventType: 'recommend',
    queryText: sanitizeUntrustedText(`${req.body.useCase || ''} ${req.body.requirements || ''}`, 400),
    detectedIntent: 'recommend',
    language: VALID_LANGUAGE_CODES.includes(req.body.language) ? req.body.language : 'en-IN',
    categorySlugs: [...new Set(result.products.map((p) => p.categorySlug).filter(Boolean))],
    productIds: result.products.map((p) => p._id).filter((id) => mongoose.isValidObjectId(id)),
    toolsUsed: ['getRecommendations'],
    unanswered: result.count === 0,
    status: 'success',
    latencyMs: Date.now() - startedAt
  });

  res.status(200).json({
    success: true,
    budget: result.budget,
    count: result.count,
    products: result.products,
    recommendations: result.recommendations
  });
});

export const aiCompareProducts = asyncHandler(async (req, res, next) => {
  const startedAt = Date.now();
  const ids = req.body.productIds || req.body.productIdsOrSlugs || [];
  const result = await compareProductsTool({ productIdsOrSlugs: ids });

  if (!result.valid) {
    return next(new AppError(result.error || 'Unable to compare those products.', 400));
  }

  await safeLogAnalytics({
    user: req.user?._id || null,
    eventType: 'compare',
    queryText: ids.join(', ').slice(0, 400),
    detectedIntent: 'compare',
    language: VALID_LANGUAGE_CODES.includes(req.body.language) ? req.body.language : 'en-IN',
    productIds: result.products.map((p) => p._id).filter((id) => mongoose.isValidObjectId(id)),
    toolsUsed: ['compareProducts'],
    unanswered: false,
    status: 'success',
    latencyMs: Date.now() - startedAt
  });

  res.status(200).json({
    success: true,
    products: result.products,
    comparison: result.comparison
  });
});

export const listAiHistory = asyncHandler(async (req, res) => {
  const conversations = await AiConversation.find({ user: req.user._id })
    .sort({ lastActiveAt: -1 })
    .limit(30)
    .select('title language lastActiveAt createdAt messages')
    .lean();

  res.status(200).json({
    success: true,
    conversations: conversations.map((c) => ({
      _id: String(c._id),
      title: c.title,
      language: c.language,
      messageCount: c.messages?.length || 0,
      lastMessagePreview: c.messages?.[c.messages.length - 1]?.text?.slice(0, 90) || '',
      lastActiveAt: c.lastActiveAt,
      createdAt: c.createdAt
    }))
  });
});

export const getAiHistoryById = asyncHandler(async (req, res, next) => {
  const conversation = await AiConversation.findOne({
    _id: req.params.id,
    user: req.user._id
  }).lean();

  if (!conversation) {
    return next(new AppError('Conversation not found.', 404));
  }

  res.status(200).json({
    success: true,
    conversation
  });
});

export const updateAiHistoryById = asyncHandler(async (req, res, next) => {
  const conversation = await AiConversation.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!conversation) {
    return next(new AppError('Conversation not found.', 404));
  }

  if (req.body.title !== undefined) {
    conversation.title = sanitizeUntrustedText(req.body.title, 120) || conversation.title;
  }
  if (req.body.language !== undefined && VALID_LANGUAGE_CODES.includes(req.body.language)) {
    conversation.language = req.body.language;
  }
  await conversation.save();

  res.status(200).json({
    success: true,
    conversation: {
      _id: String(conversation._id),
      title: conversation.title,
      language: conversation.language,
      lastActiveAt: conversation.lastActiveAt
    }
  });
});

export const deleteAiHistoryById = asyncHandler(async (req, res, next) => {
  const deleted = await AiConversation.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id
  });

  if (!deleted) {
    return next(new AppError('Conversation not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Conversation deleted.'
  });
});

export const submitAiFeedback = asyncHandler(async (req, res) => {
  await safeLogAnalytics({
    user: req.user?._id || null,
    conversation: mongoose.isValidObjectId(req.body.conversationId) ? req.body.conversationId : null,
    eventType: 'feedback',
    queryText: sanitizeUntrustedText(req.body.queryText || '', 400),
    language: VALID_LANGUAGE_CODES.includes(req.body.language) ? req.body.language : 'en-IN',
    status: 'success',
    feedback: {
      rating: req.body.rating,
      comment: sanitizeUntrustedText(req.body.comment || '', 400)
    }
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for your feedback!'
  });
});

export const getAdminAiAnalytics = asyncHandler(async (_req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalConversations,
    dailyConversations,
    popularQuestions,
    topCategories,
    topProductAgg,
    unansweredQuestions,
    feedbackSummary,
    recentFeedback,
    usageSummary
  ] = await Promise.all([
    AiConversation.countDocuments(),
    AiConversation.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]),
    AiAnalyticsLog.aggregate([
      { $match: { eventType: { $in: ['chat', 'search', 'recommend'] }, queryText: { $ne: '' } } },
      { $group: { _id: '$queryText', count: { $sum: 1 }, language: { $first: '$language' } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { _id: 0, question: '$_id', count: 1, language: 1 } }
    ]),
    AiAnalyticsLog.aggregate([
      { $unwind: '$categorySlugs' },
      { $group: { _id: '$categorySlugs', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
      { $project: { _id: 0, categorySlug: '$_id', count: 1 } }
    ]),
    AiAnalyticsLog.aggregate([
      { $unwind: '$productIds' },
      { $group: { _id: '$productIds', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]),
    AiAnalyticsLog.find({ unanswered: true })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('queryText language createdAt')
      .lean(),
    AiAnalyticsLog.aggregate([
      { $match: { eventType: 'feedback', 'feedback.rating': { $in: ['up', 'down'] } } },
      { $group: { _id: '$feedback.rating', count: { $sum: 1 } } }
    ]),
    AiAnalyticsLog.find({ eventType: 'feedback' })
      .sort({ createdAt: -1 })
      .limit(8)
      .select('queryText feedback language createdAt')
      .lean(),
    AiAnalyticsLog.aggregate([
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          avgLatencyMs: { $avg: '$latencyMs' },
          successCount: { $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] } },
          fallbackCount: { $sum: { $cond: [{ $eq: ['$status', 'fallback'] }, 1, 0] } },
          failureCount: { $sum: { $cond: [{ $eq: ['$status', 'error'] }, 1, 0] } }
        }
      }
    ])
  ]);

  const productIdsToHydrate = topProductAgg.map((p) => p._id);
  const hydratedProducts = productIdsToHydrate.length
    ? await Product.find({ _id: { $in: productIdsToHydrate } }).select('title slug brand sellingPrice').lean()
    : [];
  const productMap = new Map(hydratedProducts.map((p) => [String(p._id), p]));

  const mostRequestedProducts = topProductAgg
    .map((entry) => {
      const prod = productMap.get(String(entry._id));
      if (!prod) return null;
      return {
        productId: String(entry._id),
        title: prod.title,
        slug: prod.slug,
        brand: prod.brand,
        sellingPrice: prod.sellingPrice,
        requests: entry.count
      };
    })
    .filter(Boolean);

  const feedbackMap = Object.fromEntries(feedbackSummary.map((f) => [f._id, f.count]));
  const stats = usageSummary[0] || {
    totalRequests: 0,
    avgLatencyMs: 0,
    successCount: 0,
    fallbackCount: 0,
    failureCount: 0
  };

  res.status(200).json({
    success: true,
    analytics: {
      totalConversations,
      dailyConversations: dailyConversations.map((d) => ({ date: d._id, count: d.count })),
      popularQuestions,
      mostSearchedCategories: topCategories,
      mostRequestedProducts,
      unansweredQuestions,
      feedback: {
        thumbsUp: feedbackMap.up || 0,
        thumbsDown: feedbackMap.down || 0,
        recent: recentFeedback
      },
      failures: stats.failureCount,
      apiUsage: {
        totalRequests: stats.totalRequests,
        avgLatencyMs: Math.round(stats.avgLatencyMs || 0),
        geminiSuccessCount: stats.successCount,
        fallbackCount: stats.fallbackCount,
        failureCount: stats.failureCount,
        model: env.geminiModel,
        geminiConfigured: Boolean(env.geminiApiKey)
      }
    }
  });
});
