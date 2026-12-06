import { Category, Order, Product, User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { invalidateCachePrefix } from '../utils/cache.js';

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const getDashboardAnalytics = asyncHandler(async (_req, res) => {
  const [
    totalCustomers,
    totalProducts,
    lowStockProducts,
    totalOrders,
    revenueStats,
    statusBreakdown,
    recentOrders
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Product.find({ stock: { $lte: 10 }, isActive: true })
      .select('title sku stock sellingPrice')
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          paidRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0]
            }
          },
          activeOrdersCount: { $sum: 1 }
        }
      }
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean()
  ]);

  const rev = revenueStats[0] || { totalRevenue: 0, paidRevenue: 0, activeOrdersCount: 0 };

  res.status(200).json({
    success: true,
    analytics: {
      totalCustomers,
      totalProducts,
      totalOrders,
      totalRevenue: rev.totalRevenue,
      paidRevenue: rev.paidRevenue,
      averageOrderValue:
        rev.activeOrdersCount > 0 ? Math.round(rev.totalRevenue / rev.activeOrdersCount) : 0,
      statusBreakdown,
      lowStockProducts,
      recentOrders
    }
  });
});

// Products & Inventory
export const adminListProducts = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const filter = {};
  if (q) {
    filter.$or = [
      { title: new RegExp(q, 'i') },
      { brand: new RegExp(q, 'i') },
      { sku: new RegExp(q, 'i') }
    ];
  }
  if (req.query.lowStock === 'true') {
    filter.stock = { $lte: 10 };
  }

  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({ success: true, products });
});

export const adminCreateProduct = asyncHandler(async (req, res, next) => {
  const { category } = req.body;
  const catDoc = await Category.findById(category);
  if (!catDoc) {
    return next(new AppError('Selected category does not exist.', 400));
  }

  const slug = req.body.slug ? toSlug(req.body.slug) : `${toSlug(req.body.title)}-${Date.now().toString().slice(-4)}`;
  const product = await Product.create({
    ...req.body,
    slug
  });

  await product.populate('category', 'name slug');
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('brands:');
  invalidateCachePrefix('home:');
  res.status(201).json({
    success: true,
    message: 'Product created.',
    product
  });
});

export const adminUpdateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found.', 404));
  }

  const updatable = [
    'title',
    'description',
    'brand',
    'category',
    'subcategory',
    'subcategoryName',
    'images',
    'price',
    'discountPercent',
    'stock',
    'sku',
    'highlights',
    'specifications',
    'weightGrams',
    'weightVariants',
    'ingredients',
    'allergens',
    'tags',
    'isFeatured',
    'isTrending',
    'isBestSeller',
    'isSpecialOffer',
    'isActive'
  ];

  updatable.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  });

  await product.save();
  await product.populate('category', 'name slug');
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('brands:');
  invalidateCachePrefix('home:');

  res.status(200).json({
    success: true,
    message: 'Product updated.',
    product
  });
});

export const adminDeleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return next(new AppError('Product not found.', 404));
  }
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('brands:');
  invalidateCachePrefix('home:');
  res.status(200).json({
    success: true,
    message: 'Product deleted.'
  });
});

// Categories
export const adminListCategories = asyncHandler(async (_req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ displayOrder: 1, name: 1 }).lean(),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }])
  ]);
  const countMap = new Map(counts.filter((c) => c?._id).map((c) => [c._id.toString(), c.count]));
  const enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(cat._id.toString()) || 0
  }));
  res.status(200).json({ success: true, categories: enriched });
});

export const adminCreateCategory = asyncHandler(async (req, res) => {
  const slug = req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.name);
  const category = await Category.create({ ...req.body, slug });
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('home:');
  res.status(201).json({
    success: true,
    message: 'Category created.',
    category
  });
});

export const adminUpdateCategory = asyncHandler(async (req, res, next) => {
  const updates = { ...req.body };
  if (updates.name && !updates.slug) {
    updates.slug = toSlug(updates.name);
  }
  const category = await Category.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  });
  if (!category) {
    return next(new AppError('Category not found.', 404));
  }
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('home:');
  res.status(200).json({
    success: true,
    message: 'Category updated.',
    category
  });
});

export const adminReorderCategories = asyncHandler(async (req, res) => {
  const { orders } = req.body;
  await Promise.all(
    orders.map((item) =>
      Category.findByIdAndUpdate(item.id, { displayOrder: Number(item.displayOrder) })
    )
  );
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('home:');
  const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
  res.status(200).json({
    success: true,
    message: 'Category display order updated.',
    categories
  });
});

export const adminAddSubcategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new AppError('Category not found.', 404));
  }

  const name = req.body.name.trim();
  const slug = req.body.slug ? toSlug(req.body.slug) : toSlug(name);
  const duplicate = category.subcategories.find(
    (s) => s.slug === slug || s.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    return next(new AppError('Subcategory with this name or slug already exists in this category.', 409));
  }

  category.subcategories.push({
    name,
    slug,
    description: req.body.description || '',
    image: req.body.image || category.image || '',
    displayOrder: Number(req.body.displayOrder || category.subcategories.length + 1),
    isActive: req.body.isActive !== false
  });
  await category.save();
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('home:');

  res.status(201).json({
    success: true,
    message: 'Subcategory added.',
    category
  });
});

export const adminUpdateSubcategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new AppError('Category not found.', 404));
  }
  const sub = category.subcategories.id(req.params.subId);
  if (!sub) {
    return next(new AppError('Subcategory not found.', 404));
  }

  if (req.body.name !== undefined) sub.name = req.body.name.trim();
  if (req.body.slug !== undefined) sub.slug = toSlug(req.body.slug);
  if (req.body.description !== undefined) sub.description = req.body.description;
  if (req.body.image !== undefined) sub.image = req.body.image;
  if (req.body.displayOrder !== undefined) sub.displayOrder = Number(req.body.displayOrder);
  if (req.body.isActive !== undefined) sub.isActive = Boolean(req.body.isActive);

  await category.save();
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('home:');
  res.status(200).json({
    success: true,
    message: 'Subcategory updated.',
    category
  });
});

export const adminDeleteSubcategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new AppError('Category not found.', 404));
  }
  const sub = category.subcategories.id(req.params.subId);
  if (!sub) {
    return next(new AppError('Subcategory not found.', 404));
  }

  const linkedProducts = await Product.countDocuments({
    category: category._id,
    subcategory: sub.slug
  });
  if (linkedProducts > 0) {
    return next(
      new AppError(
        `Cannot delete subcategory "${sub.name}" while ${linkedProducts} product(s) use it.`,
        400
      )
    );
  }

  sub.deleteOne();
  await category.save();
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('home:');
  res.status(200).json({
    success: true,
    message: 'Subcategory deleted.',
    category
  });
});

export const adminDeleteCategory = asyncHandler(async (req, res, next) => {
  const linkedProducts = await Product.countDocuments({ category: req.params.id });
  if (linkedProducts > 0) {
    return next(
      new AppError(
        `Cannot delete category while ${linkedProducts} product(s) belong to it. Reassign them or deactivate the category instead.`,
        400
      )
    );
  }
  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return next(new AppError('Category not found.', 404));
  }
  invalidateCachePrefix('categories:');
  invalidateCachePrefix('home:');
  res.status(200).json({
    success: true,
    message: 'Category deleted.'
  });
});

// Orders
export const adminListOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'all') {
    filter.orderStatus = req.query.status;
  }

  const orders = await Order.find(filter)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({ success: true, orders });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res, next) => {
  const { orderStatus, note } = req.body;
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    return next(new AppError('Order not found.', 404));
  }

  const previousStatus = order.orderStatus;
  if (previousStatus === 'Cancelled' && orderStatus !== 'Cancelled') {
    return next(new AppError('Cancelled orders cannot be reopened.', 400));
  }

  if (orderStatus === 'Cancelled' && previousStatus !== 'Cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity }
      });
    }
    if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
  }

  if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
    order.paymentStatus = 'paid';
  }

  order.orderStatus = orderStatus;
  order.statusHistory.push({
    status: orderStatus,
    note: note || `Status updated to ${orderStatus} by admin.`,
    updatedAt: new Date(),
    updatedBy: req.user._id
  });

  await order.save();
  res.status(200).json({
    success: true,
    message: `Order updated to ${orderStatus}.`,
    order
  });
});

// Customers
export const adminListCustomers = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const filter = { role: 'customer' };
  if (q) {
    filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }];
  }

  const [customers, orderStats] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).lean(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' }
        }
      }
    ])
  ]);

  const statMap = new Map(orderStats.map((s) => [s._id.toString(), s]));
  const enriched = customers.map((c) => {
    const stats = statMap.get(c._id.toString()) || { orderCount: 0, totalSpent: 0 };
    return { ...c, ...stats };
  });

  res.status(200).json({ success: true, customers: enriched });
});

export const adminToggleCustomerStatus = asyncHandler(async (req, res, next) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) {
    return next(new AppError('Customer not found.', 404));
  }
  customer.isActive = Boolean(req.body.isActive);
  await customer.save();
  res.status(200).json({
    success: true,
    message: `Customer ${customer.isActive ? 'activated' : 'deactivated'}.`,
    customer
  });
});
