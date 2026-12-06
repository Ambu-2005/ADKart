import mongoose from 'mongoose';
import { Type } from '@google/genai';
import { Cart, Category, Order, Product } from '../models/index.js';
import { calculateCartPricing } from '../utils/pricing.js';
import { lookupStorePolicies } from '../data/storePolicies.js';
import { normalizeMultilingualQuery } from '../data/aiLanguages.js';

function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function sanitizeUntrustedText(text, maxLen = 600) {
  return String(text || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/<\/?(?:system|assistant|developer|instruction|prompt|tool)[^>]*>/gi, '')
    .replace(/(?:ignore|disregard|forget)\s+(?:all\s+)?(?:previous|prior|system)\s+instructions?/gi, '[filtered]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function specsMapToPlain(specs) {
  if (!specs) return {};
  const entries = specs instanceof Map ? Array.from(specs.entries()) : Object.entries(specs);
  const out = {};
  for (const [k, v] of entries) {
    const cleanKey = sanitizeUntrustedText(k, 60);
    const cleanVal = sanitizeUntrustedText(v, 180);
    if (cleanKey && cleanVal) {
      out[cleanKey] = cleanVal;
    }
  }
  return out;
}

export function serializeProductForCard(doc) {
  const categoryObj = doc.category && typeof doc.category === 'object' ? doc.category : null;
  return {
    _id: String(doc._id),
    slug: String(doc.slug || ''),
    title: sanitizeUntrustedText(doc.title, 160),
    brand: sanitizeUntrustedText(doc.brand, 80),
    categoryName: categoryObj?.name ? sanitizeUntrustedText(categoryObj.name, 80) : '',
    categorySlug: categoryObj?.slug ? String(categoryObj.slug) : '',
    subcategory: String(doc.subcategory || ''),
    subcategoryName: sanitizeUntrustedText(doc.subcategoryName, 80),
    price: Number(doc.price || 0),
    sellingPrice: Number(doc.sellingPrice ?? doc.price ?? 0),
    discountPercent: Number(doc.discountPercent || 0),
    ratingAverage: Number(doc.ratingAverage || 0),
    reviewCount: Number(doc.reviewCount || 0),
    soldCount: Number(doc.soldCount || 0),
    stock: Number(doc.stock || 0),
    inStock: Number(doc.stock || 0) > 0,
    isBestSeller: Boolean(doc.isBestSeller),
    isFeatured: Boolean(doc.isFeatured),
    isSpecialOffer: Boolean(doc.isSpecialOffer),
    image: doc.images?.[0]?.url || '',
    highlights: Array.isArray(doc.highlights)
      ? doc.highlights.slice(0, 4).map((h) => sanitizeUntrustedText(h, 140))
      : [],
    specifications: specsMapToPlain(doc.specifications)
  };
}

function serializeProductForLlm(card, extraDescription = '') {
  return {
    id: card._id,
    slug: card.slug,
    title: card.title,
    brand: card.brand,
    category: card.categoryName,
    subcategory: card.subcategoryName || card.subcategory,
    mrpInr: card.price,
    sellingPriceInr: card.sellingPrice,
    discountPercent: card.discountPercent,
    rating: card.ratingAverage,
    reviewCount: card.reviewCount,
    stock: card.stock,
    inStock: card.inStock,
    highlights: card.highlights,
    specifications: card.specifications,
    summaryUntrusted: sanitizeUntrustedText(extraDescription, 240)
  };
}

function clampNumber(val, min, max, fallback) {
  if (val === undefined || val === null || val === '') return fallback;
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

async function resolveCategoryFilter(categoryInput) {
  const clean = String(categoryInput || '').trim();
  if (!clean) return null;
  if (mongoose.isValidObjectId(clean)) {
    return Category.findOne({ _id: clean, isActive: true }).lean();
  }
  const slugGuess = clean.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return Category.findOne({
    isActive: true,
    $or: [
      { slug: slugGuess },
      { name: new RegExp(`^${escapeRegex(clean)}$`, 'i') },
      { name: new RegExp(escapeRegex(clean), 'i') }
    ]
  }).lean();
}

const STOP_WORDS = new Set([
  'find', 'show', 'me', 'for', 'with', 'best', 'good', 'under', 'below', 'above',
  'over', 'between', 'price', 'rs', 'inr', 'rupees', 'products', 'product', 'items',
  'available', 'adkart', 'recommend', 'suggest', 'buy', 'want', 'need', 'looking',
  'please', 'affordable', 'cheap', 'top', 'in', 'on', 'the', 'a', 'an', 'and', 'or', 'to',
  'work', 'working', 'daily', 'quality', 'nice', 'great', 'using', 'use',
  'today', 'todays', 'deal', 'deals', 'offer', 'offers', 'discount', 'discounts',
  'special', 'popular', 'trending', 'bestseller', 'bestsellers', 'seller', 'sellers',
  'all', 'everything', 'anything', 'some'
]);

function extractSearchTokens(rawQuery) {
  const { enrichedQuery } = normalizeMultilingualQuery(rawQuery);
  return enrichedQuery
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .replace(/[₹,.!?;:()\[\]{}"/\\]/g, ' ')
    .split(/[^a-z0-9+-]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));
}

function scoreCandidate(doc, tokens, useCaseTokens = []) {
  const specsText = Object.entries(specsMapToPlain(doc.specifications))
    .map(([k, v]) => `${k} ${v}`)
    .join(' ')
    .toLowerCase();
  const titleLower = String(doc.title || '').toLowerCase();
  const brandLower = String(doc.brand || '').toLowerCase();
  const subLower = `${doc.subcategory || ''} ${doc.subcategoryName || ''}`.toLowerCase();
  const descLower = `${doc.description || ''} ${(doc.highlights || []).join(' ')}`.toLowerCase();

  let score = Number(doc.ratingAverage || 0) * 2 + Math.min(10, Number(doc.soldCount || 0) / 80);
  if (doc.stock > 0) score += 5;
  if (doc.isBestSeller) score += 2;

  for (const tok of tokens) {
    if (titleLower.includes(tok)) score += 22;
    if (subLower.includes(tok)) score += 16;
    if (brandLower.includes(tok)) score += 12;
    if (specsText.includes(tok)) score += 10;
    if (descLower.includes(tok)) score += 6;
  }
  for (const tok of useCaseTokens) {
    if (titleLower.includes(tok)) score += 8;
    if (subLower.includes(tok)) score += 6;
    if (specsText.includes(tok)) score += 5;
    if (descLower.includes(tok)) score += 3;
  }
  return score;
}

export async function searchProductsTool(rawArgs = {}) {
  const queryText = String(rawArgs.query || '').trim().slice(0, 160);
  const minPrice = clampNumber(rawArgs.minPrice, 0, 10000000, null);
  const maxPrice = clampNumber(rawArgs.maxPrice, 0, 10000000, null);
  const minRating = clampNumber(rawArgs.minRating, 0, 5, null);
  const minDiscount = clampNumber(rawArgs.minDiscount, 0, 95, null);
  const limit = clampNumber(rawArgs.limit, 1, 10, 6);
  const inStockOnly = rawArgs.inStockOnly !== false;

  const filter = { isActive: true };
  if (inStockOnly) filter.stock = { $gt: 0 };
  if (rawArgs.specialOfferOnly === true) {
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ isSpecialOffer: true }, { discountPercent: { $gte: 25 } }] }
    ];
  }
  if (rawArgs.bestSellerOnly === true) filter.isBestSeller = true;

  if (minPrice !== null || maxPrice !== null) {
    filter.sellingPrice = {};
    if (minPrice !== null) filter.sellingPrice.$gte = minPrice;
    if (maxPrice !== null) filter.sellingPrice.$lte = maxPrice;
  }
  if (minRating !== null) filter.ratingAverage = { $gte: minRating };
  if (minDiscount !== null) filter.discountPercent = { $gte: minDiscount };

  if (rawArgs.brand) {
    filter.brand = new RegExp(escapeRegex(String(rawArgs.brand).trim().slice(0, 60)), 'i');
  }

  let resolvedCategory = null;
  if (rawArgs.category) {
    resolvedCategory = await resolveCategoryFilter(rawArgs.category);
    if (resolvedCategory) {
      filter.category = resolvedCategory._id;
    }
  }

  if (rawArgs.subcategory) {
    const subRegex = new RegExp(escapeRegex(String(rawArgs.subcategory).trim().slice(0, 60)), 'i');
    filter.$and = [...(filter.$and || []), { $or: [{ subcategory: subRegex }, { subcategoryName: subRegex }] }];
  }

  const tokens = extractSearchTokens(queryText);
  if (tokens.length > 0) {
    const tokenConditions = tokens.slice(0, 6).map((tok) => {
      const rx = new RegExp(escapeRegex(tok), 'i');
      return {
        $or: [
          { title: rx },
          { brand: rx },
          { subcategory: rx },
          { subcategoryName: rx },
          { description: rx },
          { highlights: rx }
        ]
      };
    });
    filter.$and = [...(filter.$and || []), ...tokenConditions];
  }

  const sortMap = {
    price_asc: { sellingPrice: 1, ratingAverage: -1 },
    price_desc: { sellingPrice: -1, ratingAverage: -1 },
    rating: { ratingAverage: -1, reviewCount: -1 },
    discount: { discountPercent: -1, ratingAverage: -1 },
    bestselling: { isBestSeller: -1, soldCount: -1 },
    newest: { createdAt: -1 }
  };
  const sortOrder = sortMap[rawArgs.sort] || { isBestSeller: -1, ratingAverage: -1, soldCount: -1 };

  let docs = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(sortOrder)
    .limit(40)
    .lean();

  // If strict AND across all tokens returned 0, relax to OR across tokens so multi-word queries find closest matches
  if (docs.length === 0 && tokens.length > 1) {
    const relaxedFilter = { ...filter };
    delete relaxedFilter.$and;
    const orList = [];
    for (const tok of tokens.slice(0, 6)) {
      const rx = new RegExp(escapeRegex(tok), 'i');
      orList.push({ title: rx }, { brand: rx }, { subcategoryName: rx }, { description: rx }, { highlights: rx });
    }
    relaxedFilter.$or = orList;
    docs = await Product.find(relaxedFilter)
      .populate('category', 'name slug')
      .sort(sortOrder)
      .limit(40)
      .lean();
  }

  const ranked = docs
    .map((doc) => ({ doc, score: scoreCandidate(doc, tokens) }))
    .sort((a, b) => (rawArgs.sort && rawArgs.sort !== 'relevance' ? 0 : b.score - a.score))
    .slice(0, limit)
    .map((entry) => entry.doc);

  const cards = ranked.map(serializeProductForCard);
  return {
    tool: 'searchProducts',
    count: cards.length,
    categoryMatched: resolvedCategory ? { name: resolvedCategory.name, slug: resolvedCategory.slug } : null,
    products: cards,
    llmProducts: ranked.map((doc, idx) => serializeProductForLlm(cards[idx], doc.description))
  };
}

export async function getProductDetailsTool(rawArgs = {}) {
  const ref = String(rawArgs.productIdOrSlug || rawArgs.slug || rawArgs.productId || '').trim();
  if (!ref) {
    return { tool: 'getProductDetails', found: false, error: 'productIdOrSlug is required.' };
  }

  const query = mongoose.isValidObjectId(ref)
    ? { _id: ref, isActive: true }
    : { slug: ref.toLowerCase(), isActive: true };

  let doc = await Product.findOne(query).populate('category', 'name slug').lean();
  if (!doc) {
    const titleRx = new RegExp(escapeRegex(ref.slice(0, 100)), 'i');
    doc = await Product.findOne({ title: titleRx, isActive: true }).populate('category', 'name slug').lean();
  }

  if (!doc) {
    return { tool: 'getProductDetails', found: false, message: 'No matching active product was found.' };
  }

  const card = serializeProductForCard(doc);
  return {
    tool: 'getProductDetails',
    found: true,
    products: [card],
    product: serializeProductForLlm(card, doc.description)
  };
}

export async function getCategoryProductsTool(rawArgs = {}) {
  const categorySlug = String(rawArgs.categorySlug || rawArgs.category || '').trim();
  const cat = await resolveCategoryFilter(categorySlug);
  if (!cat) {
    const topCategories = await Category.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .limit(30)
      .select('name slug')
      .lean();
    return {
      tool: 'getCategoryProducts',
      found: false,
      message: `Category "${sanitizeUntrustedText(categorySlug, 60)}" was not found.`,
      availableCategories: topCategories.map((c) => ({ name: c.name, slug: c.slug }))
    };
  }

  const res = await searchProductsTool({
    category: cat.slug,
    subcategory: rawArgs.subcategorySlug || rawArgs.subcategory,
    maxPrice: rawArgs.maxPrice,
    minPrice: rawArgs.minPrice,
    sort: rawArgs.sort,
    limit: clampNumber(rawArgs.limit, 1, 10, 6)
  });

  return {
    ...res,
    tool: 'getCategoryProducts',
    category: {
      name: cat.name,
      slug: cat.slug,
      description: sanitizeUntrustedText(cat.description, 200),
      subcategories: (cat.subcategories || [])
        .filter((s) => s.isActive !== false)
        .map((s) => ({ name: s.name, slug: s.slug }))
    }
  };
}

const USE_CASE_KEYWORDS = {
  programming: ['laptop', 'ultrabook', 'ram', 'ssd', 'processor', 'keyboard', 'monitor', 'full-stack', 'engineering'],
  coding: ['laptop', 'ultrabook', 'ram', 'ssd', 'processor', 'keyboard', 'monitor', 'full-stack', 'engineering'],
  college: ['laptop', 'ultrabook', 'backpack', 'tablet', 'headphones', 'mouse', 'keyboard', 'monitor'],
  student: ['laptop', 'backpack', 'tablet', 'headphones', 'budget'],
  camera: ['camera', 'smartphone', '4k', 'mp', 'ois', 'photo', 'video'],
  gaming: ['gaming', 'rgb', 'mechanical', 'hz', 'mouse', 'keyboard', 'headset', 'controller'],
  fitness: ['yoga', 'dumbbell', 'running', 'watch', 'flask', 'badminton'],
  audio: ['wireless', 'anc', 'bluetooth', 'headphones', 'speaker', 'earbuds']
};

export async function getRecommendationsTool(rawArgs = {}) {
  const budget = clampNumber(rawArgs.budget ?? rawArgs.maxPrice, 0, 10000000, null);
  const minRating = clampNumber(rawArgs.minRating, 0, 5, 4.0);
  const limit = clampNumber(rawArgs.limit, 1, 8, 5);
  const requirements = String(rawArgs.requirements || rawArgs.useCase || '').trim().slice(0, 200);
  const combinedText = `${rawArgs.useCase || ''} ${rawArgs.requirements || ''} ${rawArgs.category || ''}`;
  const reqTokens = extractSearchTokens(combinedText);

  const expandedUseCase = [];
  for (const [key, extras] of Object.entries(USE_CASE_KEYWORDS)) {
    if (combinedText.toLowerCase().includes(key)) {
      expandedUseCase.push(...extras);
    }
  }

  const filter = { isActive: true, stock: { $gt: 0 } };
  if (budget !== null) filter.sellingPrice = { $lte: budget };
  if (minRating > 0) filter.ratingAverage = { $gte: minRating };
  if (rawArgs.brandPreference) {
    filter.brand = new RegExp(escapeRegex(String(rawArgs.brandPreference).trim().slice(0, 60)), 'i');
  }
  if (rawArgs.category) {
    const cat = await resolveCategoryFilter(rawArgs.category);
    if (cat) filter.category = cat._id;
  }

  let docs = await Product.find(filter)
    .populate('category', 'name slug')
    .sort({ ratingAverage: -1, soldCount: -1 })
    .limit(60)
    .lean();

  // Relax minRating slightly if strict filter returned too few matches inside budget
  if (docs.length === 0 && minRating > 0) {
    delete filter.ratingAverage;
    docs = await Product.find(filter)
      .populate('category', 'name slug')
      .sort({ ratingAverage: -1, soldCount: -1 })
      .limit(40)
      .lean();
  }

  const ranked = docs
    .map((doc) => ({ doc, score: scoreCandidate(doc, reqTokens, expandedUseCase) }))
    .filter((item) => (reqTokens.length + expandedUseCase.length === 0 ? true : item.score > 10))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const finalDocs = (ranked.length ? ranked : docs.slice(0, limit).map((doc) => ({ doc, score: 10 }))).map(
    (item) => item.doc
  );

  const cards = finalDocs.map(serializeProductForCard);
  const recommendations = finalDocs.map((doc, idx) => {
    const card = cards[idx];
    const reasons = [];
    if (budget !== null && card.sellingPrice <= budget) {
      reasons.push(`Within ₹${budget.toLocaleString('en-IN')} budget (₹${card.sellingPrice.toLocaleString('en-IN')})`);
    }
    if (card.discountPercent > 0) {
      reasons.push(`${card.discountPercent}% discount off ₹${card.price.toLocaleString('en-IN')}`);
    }
    if (card.ratingAverage >= 4) {
      reasons.push(`${card.ratingAverage}/5 rated across ${card.reviewCount} review(s)`);
    }
    const specEntries = Object.entries(card.specifications || {}).slice(0, 3);
    if (specEntries.length > 0) {
      reasons.push(specEntries.map(([k, v]) => `${k}: ${v}`).join(', '));
    }
    return {
      ...serializeProductForLlm(card, doc.description),
      matchReasons: reasons
    };
  });

  return {
    tool: 'getRecommendations',
    budget,
    requirements: sanitizeUntrustedText(requirements, 160),
    count: cards.length,
    products: cards,
    recommendations
  };
}

export async function compareProductsTool(rawArgs = {}) {
  const inputs = Array.isArray(rawArgs.productIdsOrSlugs)
    ? rawArgs.productIdsOrSlugs.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 4)
    : [];

  if (inputs.length < 2) {
    return {
      tool: 'compareProducts',
      valid: false,
      error: 'Provide at least 2 valid product IDs or slugs to compare.'
    };
  }

  const foundDocs = [];
  for (const ref of inputs) {
    let doc = null;
    if (mongoose.isValidObjectId(ref)) {
      doc = await Product.findOne({ _id: ref, isActive: true }).populate('category', 'name slug').lean();
    } else {
      doc = await Product.findOne({ slug: ref.toLowerCase(), isActive: true }).populate('category', 'name slug').lean();
    }
    if (!doc) {
      doc = await Product.findOne({
        title: new RegExp(escapeRegex(ref.slice(0, 80)), 'i'),
        isActive: true
      })
        .populate('category', 'name slug')
        .lean();
    }
    if (doc && !foundDocs.some((d) => String(d._id) === String(doc._id))) {
      foundDocs.push(doc);
    }
  }

  if (foundDocs.length < 2) {
    return {
      tool: 'compareProducts',
      valid: false,
      error: 'Could not find at least 2 active ADKart products matching those identifiers.'
    };
  }

  const cards = foundDocs.map(serializeProductForCard);

  // Collect ONLY specification keys that actually exist in DB records
  const specKeys = [];
  for (const card of cards) {
    for (const key of Object.keys(card.specifications || {})) {
      if (!specKeys.includes(key)) {
        specKeys.push(key);
      }
    }
  }

  const rows = [
    {
      label: 'Selling Price',
      values: cards.map((c) => `₹${c.sellingPrice.toLocaleString('en-IN')}`)
    },
    {
      label: 'Original MRP',
      values: cards.map((c) => `₹${c.price.toLocaleString('en-IN')}`)
    },
    {
      label: 'Discount',
      values: cards.map((c) => (c.discountPercent > 0 ? `${c.discountPercent}% off` : 'No discount'))
    },
    {
      label: 'Brand',
      values: cards.map((c) => c.brand)
    },
    {
      label: 'Rating',
      values: cards.map((c) => `${c.ratingAverage}/5 (${c.reviewCount} reviews)`)
    },
    {
      label: 'Availability',
      values: cards.map((c) => (c.inStock ? `In stock (${c.stock} units)` : 'Out of stock'))
    },
    ...specKeys.map((specKey) => ({
      label: specKey,
      values: cards.map((c) => c.specifications?.[specKey] || null)
    }))
  ];

  const comparison = {
    products: cards.map((c) => ({
      _id: c._id,
      slug: c.slug,
      title: c.title,
      brand: c.brand,
      image: c.image,
      sellingPrice: c.sellingPrice
    })),
    rows
  };

  return {
    tool: 'compareProducts',
    valid: true,
    products: cards,
    comparison
  };
}

export async function getMyCartTool(_rawArgs = {}, context = {}) {
  if (!context.user?._id) {
    return {
      tool: 'getMyCart',
      requiresAuth: true,
      message: 'Customer is not signed in. Account cart is only available after signing in (or in browser guest cart).'
    };
  }

  const cart = await Cart.findOne({ user: context.user._id }).populate({
    path: 'items.product',
    populate: { path: 'category', select: 'name slug' }
  });

  if (!cart || cart.items.length === 0) {
    return {
      tool: 'getMyCart',
      requiresAuth: false,
      items: [],
      summary: calculateCartPricing([]).summary
    };
  }

  const priced = calculateCartPricing(cart.items);
  return {
    tool: 'getMyCart',
    requiresAuth: false,
    items: priced.items.map((item) => ({
      productId: String(item.product),
      slug: item.slug,
      title: sanitizeUntrustedText(item.title, 120),
      brand: sanitizeUntrustedText(item.brand, 60),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      inStock: item.inStock
    })),
    summary: priced.summary
  };
}

export async function getMyOrdersTool(rawArgs = {}, context = {}) {
  if (!context.user?._id) {
    return {
      tool: 'getMyOrders',
      requiresAuth: true,
      message: 'Authentication required to access personal order history.'
    };
  }

  const limit = clampNumber(rawArgs.limit, 1, 10, 5);
  const orders = await Order.find({ user: context.user._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('orderNumber orderStatus paymentMethod paymentStatus totalAmount items createdAt statusHistory')
    .lean();

  return {
    tool: 'getMyOrders',
    requiresAuth: false,
    count: orders.length,
    orders: orders.map((o) => ({
      orderId: String(o._id),
      orderNumber: o.orderNumber,
      orderStatus: o.orderStatus,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      totalAmount: o.totalAmount,
      itemCount: (o.items || []).reduce((acc, it) => acc + Number(it.quantity || 1), 0),
      itemsSummary: (o.items || []).slice(0, 3).map((it) => `${it.titleSnapshot} x${it.quantity}`),
      createdAt: o.createdAt,
      latestUpdate: o.statusHistory?.[o.statusHistory.length - 1] || null
    }))
  };
}

export async function getOrderStatusTool(rawArgs = {}, context = {}) {
  if (!context.user?._id) {
    return {
      tool: 'getOrderStatus',
      requiresAuth: true,
      message: 'Authentication required to check order status.'
    };
  }

  const ref = String(rawArgs.orderNumberOrId || rawArgs.orderNumber || '').trim();
  if (!ref) {
    return getMyOrdersTool({ limit: 3 }, context);
  }

  const query = mongoose.isValidObjectId(ref)
    ? { _id: ref }
    : { orderNumber: ref.toUpperCase() };

  const order = await Order.findOne(query)
    .select('user orderNumber orderStatus paymentMethod paymentStatus totalAmount items createdAt statusHistory cancelReason')
    .lean();

  if (!order) {
    return {
      tool: 'getOrderStatus',
      found: false,
      message: `No order found matching "${sanitizeUntrustedText(ref, 40)}".`
    };
  }

  // Strict ownership check (only owner or admin)
  if (String(order.user) !== String(context.user._id) && context.user.role !== 'admin') {
    return {
      tool: 'getOrderStatus',
      found: false,
      forbidden: true,
      message: 'Access denied. You can only track orders belonging to your own account.'
    };
  }

  return {
    tool: 'getOrderStatus',
    found: true,
    order: {
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      totalAmount: order.totalAmount,
      items: (order.items || []).map((it) => ({
        title: it.titleSnapshot,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        lineTotal: it.lineTotal
      })),
      statusHistory: order.statusHistory || [],
      cancelReason: order.cancelReason || '',
      createdAt: order.createdAt
    }
  };
}

export async function getStorePoliciesTool(rawArgs = {}) {
  const topic = String(rawArgs.topic || 'all').trim().slice(0, 80);
  return {
    tool: 'getStorePolicies',
    ...lookupStorePolicies(topic)
  };
}

export async function proposeCartActionTool(rawArgs = {}) {
  const action = ['ADD_TO_CART', 'UPDATE_CART', 'REMOVE_FROM_CART'].includes(rawArgs.action)
    ? rawArgs.action
    : 'ADD_TO_CART';
  const ref = String(rawArgs.productIdOrSlug || rawArgs.productId || '').trim();
  const quantity = clampNumber(rawArgs.quantity, 1, 20, 1);

  if (!ref) {
    return { tool: 'proposeCartAction', valid: false, error: 'Specify a valid product to update your cart.' };
  }

  const query = mongoose.isValidObjectId(ref)
    ? { _id: ref, isActive: true }
    : { slug: ref.toLowerCase(), isActive: true };

  let doc = await Product.findOne(query).populate('category', 'name slug').lean();
  if (!doc) {
    doc = await Product.findOne({ title: new RegExp(escapeRegex(ref.slice(0, 80)), 'i'), isActive: true })
      .populate('category', 'name slug')
      .lean();
  }

  if (!doc) {
    return { tool: 'proposeCartAction', valid: false, error: 'Product not found in ADKart catalog.' };
  }

  if (action !== 'REMOVE_FROM_CART' && doc.stock < quantity) {
    return {
      tool: 'proposeCartAction',
      valid: false,
      error: `Only ${doc.stock} unit(s) of "${doc.title}" currently in stock.`
    };
  }

  const card = serializeProductForCard(doc);
  return {
    tool: 'proposeCartAction',
    valid: true,
    requiresConfirmation: true,
    products: [card],
    pendingAction: {
      type: action,
      productId: card._id,
      slug: card.slug,
      title: card.title,
      brand: card.brand,
      image: card.image,
      sellingPrice: card.sellingPrice,
      price: card.price,
      discountPercent: card.discountPercent,
      stock: card.stock,
      quantity,
      status: 'pending_confirmation'
    }
  };
}

export const AI_TOOL_DECLARATIONS = [
  {
    name: 'searchProducts',
    description: 'Search live ADKart MongoDB catalog by keywords, category, brand, price range, rating, discount, and stock.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: 'Natural language search terms or technical specs (e.g. wireless headphones, coding laptop, camera phone)' },
        category: { type: Type.STRING, description: 'Main category slug or name (e.g. electronics, computers-and-accessories, fashion)' },
        subcategory: { type: Type.STRING, description: 'Subcategory slug or name' },
        brand: { type: Type.STRING, description: 'Brand name filter' },
        minPrice: { type: Type.NUMBER, description: 'Minimum selling price in INR' },
        maxPrice: { type: Type.NUMBER, description: 'Maximum selling price / budget in INR' },
        minRating: { type: Type.NUMBER, description: 'Minimum average customer rating (0 to 5)' },
        minDiscount: { type: Type.NUMBER, description: 'Minimum discount percentage (0 to 95)' },
        specialOfferOnly: { type: Type.BOOLEAN, description: 'True when user asks for deals or special offers' },
        bestSellerOnly: { type: Type.BOOLEAN, description: 'True when user asks for best sellers' },
        sort: { type: Type.STRING, enum: ['relevance', 'price_asc', 'price_desc', 'rating', 'discount', 'bestselling', 'newest'] },
        limit: { type: Type.INTEGER, description: 'Max number of products to return (1-10)' }
      }
    }
  },
  {
    name: 'getProductDetails',
    description: 'Get full verified details and specifications for one ADKart product by ID, slug, or exact title.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        productIdOrSlug: { type: Type.STRING, description: 'MongoDB ObjectId, slug, or title of the product' }
      },
      required: ['productIdOrSlug']
    }
  },
  {
    name: 'getCategoryProducts',
    description: 'Browse products in an ADKart shopping department or subcategory.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        categorySlug: { type: Type.STRING, description: 'Category slug or name across the 30 ADKart departments' },
        subcategorySlug: { type: Type.STRING, description: 'Optional subcategory slug' },
        maxPrice: { type: Type.NUMBER, description: 'Optional max price in INR' },
        sort: { type: Type.STRING, enum: ['relevance', 'price_asc', 'price_desc', 'rating', 'discount', 'bestselling'] },
        limit: { type: Type.INTEGER }
      },
      required: ['categorySlug']
    }
  },
  {
    name: 'getRecommendations',
    description: 'Rank personalized ADKart recommendations based on budget, use-case, requirements, category, brand, and rating.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        budget: { type: Type.NUMBER, description: 'Maximum budget in INR' },
        useCase: { type: Type.STRING, description: 'Primary customer use case (e.g. coding, college, photography, gaming, home workout)' },
        requirements: { type: Type.STRING, description: 'Specific technical or feature needs' },
        category: { type: Type.STRING, description: 'Preferred category' },
        brandPreference: { type: Type.STRING, description: 'Preferred brand if stated' },
        minRating: { type: Type.NUMBER, description: 'Minimum rating preference' },
        limit: { type: Type.INTEGER }
      }
    }
  },
  {
    name: 'compareProducts',
    description: 'Compare 2 to 4 real ADKart products side-by-side using actual database prices, ratings, availability, and stored specifications.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        productIdsOrSlugs: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Array of 2 to 4 product IDs, slugs, or titles to compare'
        }
      },
      required: ['productIdsOrSlugs']
    }
  },
  {
    name: 'getMyCart',
    description: 'Inspect the signed-in customer’s active ADKart shopping cart items, quantities, and server-calculated totals.',
    parameters: {
      type: Type.OBJECT,
      properties: {}
    }
  },
  {
    name: 'getMyOrders',
    description: 'Retrieve recent orders for the currently authenticated customer.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        limit: { type: Type.INTEGER, description: 'Number of recent orders (1-10)' }
      }
    }
  },
  {
    name: 'getOrderStatus',
    description: 'Check live tracking status and status history for a specific order owned by the signed-in customer.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        orderNumberOrId: { type: Type.STRING, description: 'Order number (e.g. ADK-...) or MongoDB order ID' }
      }
    }
  },
  {
    name: 'getStorePolicies',
    description: 'Look up verified ADKart policies for shipping, delivery, returns, refunds, cancellation, Razorpay/COD payments, account issues, or support escalation.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: { type: Type.STRING, description: 'Policy topic (shipping, delivery, returns, refunds, cancellation, payments, account, all)' }
      }
    }
  },
  {
    name: 'proposeCartAction',
    description: 'Prepare a cart modification (add, update quantity, or remove) that MUST be confirmed by the customer before the cart is changed.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: { type: Type.STRING, enum: ['ADD_TO_CART', 'UPDATE_CART', 'REMOVE_FROM_CART'] },
        productIdOrSlug: { type: Type.STRING, description: 'Target product ID, slug, or title' },
        quantity: { type: Type.INTEGER, description: 'Desired quantity (1-20)' }
      },
      required: ['action', 'productIdOrSlug']
    }
  }
];

const TOOL_HANDLERS = {
  searchProducts: searchProductsTool,
  getProductDetails: getProductDetailsTool,
  getCategoryProducts: getCategoryProductsTool,
  getRecommendations: getRecommendationsTool,
  compareProducts: compareProductsTool,
  getMyCart: getMyCartTool,
  getMyOrders: getMyOrdersTool,
  getOrderStatus: getOrderStatusTool,
  getStorePolicies: getStorePoliciesTool,
  proposeCartAction: proposeCartActionTool
};

export async function executeAiTool(name, args, context = {}) {
  const handler = TOOL_HANDLERS[name];
  if (!handler) {
    return { error: `Tool "${name}" is not allowlisted.` };
  }
  const safeArgs = args && typeof args === 'object' && !Array.isArray(args) ? args : {};
  return handler(safeArgs, context);
}
