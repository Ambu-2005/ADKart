import mongoose from 'mongoose';
import { Category, Product, Review, User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getOrRefreshCache } from '../utils/cache.js';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const listProducts = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    subcategory,
    brand,
    minPrice,
    maxPrice,
    weight,
    minWeight,
    maxWeight,
    minRating,
    minDiscount,
    specKey,
    specValue,
    featured,
    trending,
    bestSeller,
    specialOffer,
    inStock,
    sort = 'bestselling',
    page = 1,
    limit = 16
  } = req.query;

  const filter = { isActive: true };

  if (q && q.trim()) {
    const safeRegex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [
      { title: safeRegex },
      { brand: safeRegex },
      { description: safeRegex },
      { subcategoryName: safeRegex },
      { tags: safeRegex }
    ];
  }

  let matchedCategoryId = null;
  if (category && category !== 'all') {
    if (mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
      matchedCategoryId = category;
    } else {
      const catDoc = await Category.findOne({ slug: category.toLowerCase(), isActive: true }).select('_id');
      if (catDoc) {
        filter.category = catDoc._id;
        matchedCategoryId = catDoc._id;
      } else {
        return res.status(200).json({
          success: true,
          products: [],
          brands: [],
          availableSpecs: [],
          pagination: { page: 1, limit: Number(limit), total: 0, pages: 0 }
        });
      }
    }
  }

  if (subcategory && subcategory.trim() && subcategory !== 'all') {
    const safeSub = new RegExp(`^${escapeRegex(subcategory.trim())}$`, 'i');
    filter.$and = [...(filter.$and || []), { $or: [{ subcategory: safeSub }, { subcategoryName: safeSub }] }];
  }

  if (brand && brand.trim()) {
    filter.brand = new RegExp(`^${escapeRegex(brand.trim())}$`, 'i');
  }

  if ((minPrice !== undefined && minPrice !== '') || (maxPrice !== undefined && maxPrice !== '')) {
    filter.sellingPrice = {};
    if (minPrice !== undefined && minPrice !== '') filter.sellingPrice.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.sellingPrice.$lte = Number(maxPrice);
  }

  if (weight !== undefined && weight !== '') {
    filter.weightGrams = Number(weight);
  } else if ((minWeight !== undefined && minWeight !== '') || (maxWeight !== undefined && maxWeight !== '')) {
    filter.weightGrams = {};
    if (minWeight !== undefined && minWeight !== '') filter.weightGrams.$gte = Number(minWeight);
    if (maxWeight !== undefined && maxWeight !== '') filter.weightGrams.$lte = Number(maxWeight);
  }

  if (minRating !== undefined && minRating !== '') {
    filter.ratingAverage = { $gte: Number(minRating) };
  }

  if (minDiscount !== undefined && minDiscount !== '') {
    filter.discountPercent = { $gte: Number(minDiscount) };
  }

  if (specKey && specValue) {
    filter[`specifications.${specKey.trim()}`] = new RegExp(escapeRegex(specValue.trim()), 'i');
  }

  if (featured === 'true') filter.isFeatured = true;
  if (trending === 'true') filter.isTrending = true;
  if (bestSeller === 'true') {
    filter.$and = [...(filter.$and || []), { $or: [{ isBestSeller: true }, { soldCount: { $gte: 250 } }] }];
  }
  if (specialOffer === 'true') filter.isSpecialOffer = true;
  if (inStock === 'true') filter.stock = { $gt: 0 };

  const sortOptions = {
    relevance: { isFeatured: -1, soldCount: -1, ratingAverage: -1 },
    popularity: { soldCount: -1, reviewCount: -1 },
    bestselling: { isBestSeller: -1, soldCount: -1, ratingAverage: -1 },
    price_asc: { sellingPrice: 1 },
    price_desc: { sellingPrice: -1 },
    rating: { ratingAverage: -1, reviewCount: -1 },
    discount: { discountPercent: -1 },
    newest: { createdAt: -1 }
  };
  const sortBy = sortOptions[sort] || sortOptions.bestselling;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(48, Math.max(1, Number(limit) || 16));
  const skip = (pageNum - 1) * limitNum;

  const facetScope = { isActive: true, ...(matchedCategoryId ? { category: matchedCategoryId } : {}) };

  const [products, total, brands, availableWeights, specDocs] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortBy)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
    Product.distinct('brand', facetScope),
    Product.distinct('weightGrams', { ...facetScope, weightGrams: { $ne: null } }),
    Product.find(facetScope).select('specifications').limit(40).lean()
  ]);

  // Extract top specification facets cleanly
  const specMap = new Map();
  for (const doc of specDocs) {
    const entries = doc.specifications instanceof Map
      ? Array.from(doc.specifications.entries())
      : Object.entries(doc.specifications || {});
    for (const [k, v] of entries) {
      if (!k || !v) continue;
      if (!specMap.has(k)) specMap.set(k, new Set());
      if (specMap.get(k).size < 8) specMap.get(k).add(String(v));
    }
  }
  const availableSpecs = Array.from(specMap.entries())
    .slice(0, 6)
    .map(([key, vals]) => ({ key, values: Array.from(vals) }));

  res.status(200).json({
    success: true,
    products,
    brands: brands.sort(),
    availableWeights: availableWeights.filter((w) => typeof w === 'number').sort((a, b) => a - b),
    availableSpecs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum)
    }
  });
});

export const getPopularBrands = asyncHandler(async (_req, res) => {
  const brands = await getOrRefreshCache('brands:popular', () =>
    Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$brand',
          productCount: { $sum: 1 },
          totalSold: { $sum: '$soldCount' },
          avgRating: { $avg: '$ratingAverage' },
          sampleImage: { $first: { $arrayElemAt: ['$images.url', 0] } }
        }
      },
      { $sort: { totalSold: -1, productCount: -1 } },
      { $limit: 16 },
      {
        $project: {
          _id: 0,
          name: '$_id',
          productCount: 1,
          totalSold: 1,
          avgRating: { $round: ['$avgRating', 1] },
          sampleImage: 1
        }
      }
    ])
  );

  res.status(200).json({ success: true, brands });
});

export async function fetchHomeFeedPayload() {
  const [categoriesRaw, catCounts, bestSellers, todaysDeals, newArrivals, recommended, popularBrands] =
    await Promise.all([
      Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean(),
      Product.aggregate([
        { $match: { isActive: true, category: { $ne: null } } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Product.find({ isActive: true, $or: [{ isBestSeller: true }, { soldCount: { $gte: 250 } }] })
        .populate('category', 'name slug')
        .sort({ isBestSeller: -1, soldCount: -1 })
        .limit(5)
        .lean(),
      Product.find({ isActive: true, isSpecialOffer: true })
        .populate('category', 'name slug')
        .sort({ discountPercent: -1 })
        .limit(5)
        .lean(),
      Product.find({ isActive: true })
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Product.find({ isActive: true, isFeatured: true })
        .populate('category', 'name slug')
        .sort({ ratingAverage: -1, soldCount: -1 })
        .limit(5)
        .lean(),
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: '$brand',
            productCount: { $sum: 1 },
            totalSold: { $sum: '$soldCount' },
            avgRating: { $avg: '$ratingAverage' }
          }
        },
        { $sort: { totalSold: -1, productCount: -1 } },
        { $limit: 16 },
        {
          $project: {
            _id: 0,
            name: '$_id',
            productCount: 1,
            totalSold: 1,
            avgRating: { $round: ['$avgRating', 1] }
          }
        }
      ])
    ]);

  const countMap = new Map(catCounts.filter((c) => c?._id).map((c) => [c._id.toString(), c.count]));
  const categories = categoriesRaw.map((cat) => ({
    ...cat,
    productCount: countMap.get(cat._id.toString()) || 0
  }));

  return {
    categories,
    bestSellers,
    todaysDeals,
    newArrivals,
    recommended,
    popularBrands
  };
}

export async function warmHomeFeedCache() {
  return getOrRefreshCache('home:feed', fetchHomeFeedPayload);
}

export const getHomeFeed = asyncHandler(async (_req, res) => {
  const payload = await warmHomeFeedCache();
  res.status(200).json({ success: true, ...payload });
});

export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const categorySlug = (req.query.category || '').trim();

  if (!q || q.length < 1) {
    return res.status(200).json({ success: true, suggestions: [] });
  }

  const filter = {
    isActive: true,
    $or: [
      { title: new RegExp(escapeRegex(q), 'i') },
      { brand: new RegExp(escapeRegex(q), 'i') },
      { subcategoryName: new RegExp(escapeRegex(q), 'i') }
    ]
  };

  if (categorySlug && categorySlug !== 'all') {
    const catDoc = await Category.findOne({ slug: categorySlug.toLowerCase(), isActive: true }).select('_id');
    if (catDoc) filter.category = catDoc._id;
  }

  const suggestions = await Product.find(filter)
    .select('title slug brand sellingPrice images category subcategoryName')
    .populate('category', 'name slug')
    .sort({ soldCount: -1 })
    .limit(8)
    .lean();

  res.status(200).json({ success: true, suggestions });
});

export const getProductDetail = asyncHandler(async (req, res, next) => {
  const { slugOrId } = req.params;
  const query = mongoose.Types.ObjectId.isValid(slugOrId)
    ? { _id: slugOrId, isActive: true }
    : { slug: slugOrId.toLowerCase(), isActive: true };

  const product = await Product.findOne(query).populate('category', 'name slug subcategories').lean();
  if (!product) {
    return next(new AppError('Product not found.', 404));
  }

  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { recentlyViewed: { product: product._id } }
    });
    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        recentlyViewed: {
          $each: [{ product: product._id, viewedAt: new Date() }],
          $position: 0,
          $slice: 12
        }
      }
    });
  }

  const [reviews, relatedProducts] = await Promise.all([
    Review.find({ product: product._id })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
    Product.find({
      category: product.category?._id || product.category,
      _id: { $ne: product._id },
      isActive: true
    })
      .select('title slug brand price discountPercent sellingPrice images ratingAverage reviewCount stock subcategoryName')
      .sort({ soldCount: -1 })
      .limit(6)
      .lean()
  ]);

  res.status(200).json({
    success: true,
    product,
    reviews,
    relatedProducts
  });
});

export const getRecentlyViewed = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate({
      path: 'recentlyViewed.product',
      match: { isActive: true },
      select: 'title slug brand price discountPercent sellingPrice images ratingAverage reviewCount stock category subcategoryName',
      populate: { path: 'category', select: 'name slug' }
    })
    .lean();

  const products = (user?.recentlyViewed || [])
    .map((entry) => entry.product)
    .filter(Boolean);

  res.status(200).json({ success: true, products });
});
