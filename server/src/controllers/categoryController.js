import { Category, Product } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getOrRefreshCache } from '../utils/cache.js';

export async function fetchCategoriesList({ includeCounts = true, featured = '', trending = '' } = {}) {
  const cacheKey = `categories:${includeCounts}:${featured}:${trending}`;
  return getOrRefreshCache(cacheKey, async () => {
    const filter = { isActive: true };
    if (featured === 'true') filter.isFeatured = true;
    if (trending === 'true') filter.isTrending = true;

    const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 }).lean();
    if (!includeCounts) {
      return categories;
    }

    const [catCounts, subCounts] = await Promise.all([
      Product.aggregate([
        { $match: { isActive: true, category: { $ne: null } } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Product.aggregate([
        { $match: { isActive: true, category: { $ne: null }, subcategory: { $ne: '' } } },
        { $group: { _id: { category: '$category', subcategory: '$subcategory' }, count: { $sum: 1 } } }
      ])
    ]);

    const countMap = new Map(catCounts.filter((c) => c?._id).map((c) => [c._id.toString(), c.count]));
    const subCountMap = new Map(
      subCounts
        .filter((s) => s?._id?.category)
        .map((s) => [`${s._id.category.toString()}:${s._id.subcategory}`, s.count])
    );

    return categories.map((cat) => {
      const activeSubs = (cat.subcategories || [])
        .filter((s) => s.isActive !== false)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
        .map((s) => ({
          ...s,
          productCount: subCountMap.get(`${cat._id.toString()}:${s.slug}`) || 0
        }));

      return {
        ...cat,
        subcategories: activeSubs,
        productCount: countMap.get(cat._id.toString()) || 0
      };
    });
  });
}

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await fetchCategoriesList({
    includeCounts: req.query.includeProductCounts !== 'false',
    featured: req.query.featured || '',
    trending: req.query.trending || ''
  });
  res.status(200).json({ success: true, categories });
});

export const getCategoryBySlug = asyncHandler(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug.toLowerCase(), isActive: true }).lean();
  if (!category) {
    return next(new AppError('Category not found.', 404));
  }

  const [totalProducts, subCounts, brands, featuredProducts] = await Promise.all([
    Product.countDocuments({ category: category._id, isActive: true }),
    Product.aggregate([
      { $match: { category: category._id, isActive: true, subcategory: { $ne: '' } } },
      { $group: { _id: '$subcategory', count: { $sum: 1 } } }
    ]),
    Product.distinct('brand', { category: category._id, isActive: true }),
    Product.find({ category: category._id, isActive: true })
      .sort({ isFeatured: -1, soldCount: -1 })
      .limit(8)
      .lean()
  ]);

  const subCountMap = new Map(subCounts.map((s) => [s._id, s.count]));
  const activeSubcategories = (category.subcategories || [])
    .filter((s) => s.isActive !== false)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
    .map((s) => ({
      ...s,
      productCount: subCountMap.get(s.slug) || 0
    }));

  res.status(200).json({
    success: true,
    category: {
      ...category,
      subcategories: activeSubcategories,
      productCount: totalProducts
    },
    brands: brands.sort(),
    featuredProducts
  });
});
