import { apiClient } from './client.js';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => apiClient.patch('/auth/profile', payload).then((r) => r.data),
  changePassword: (payload) => apiClient.patch('/auth/password', payload).then((r) => r.data),
  forgotPassword: (payload) => apiClient.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) => apiClient.post('/auth/reset-password', payload).then((r) => r.data)
};

export const categoryApi = {
  list: (params = {}) => apiClient.get('/categories', { params }).then((r) => r.data),
  getBySlug: (slug) => apiClient.get(`/categories/${slug}`).then((r) => r.data)
};

export const productApi = {
  list: (params = {}) => apiClient.get('/products', { params }).then((r) => r.data),
  homeFeed: () => apiClient.get('/products/home').then((r) => r.data),
  popularBrands: () => apiClient.get('/products/brands/popular').then((r) => r.data),
  suggestions: (params = {}) => apiClient.get('/products/suggestions', { params }).then((r) => r.data),
  recentlyViewed: () => apiClient.get('/products/recently-viewed').then((r) => r.data),
  detail: (slugOrId) => apiClient.get(`/products/${slugOrId}`).then((r) => r.data),
  getReviews: (productId) => apiClient.get(`/products/${productId}/reviews`).then((r) => r.data),
  upsertReview: (productId, payload) =>
    apiClient.post(`/products/${productId}/reviews`, payload).then((r) => r.data),
  deleteReview: (reviewId) => apiClient.delete(`/reviews/${reviewId}`).then((r) => r.data)
};

export const cartApi = {
  get: () => apiClient.get('/cart').then((r) => r.data),
  addItem: (productId, quantity = 1) =>
    apiClient.post('/cart/items', { productId, quantity }).then((r) => r.data),
  updateItem: (productId, quantity) =>
    apiClient.patch(`/cart/items/${productId}`, { quantity }).then((r) => r.data),
  removeItem: (productId) => apiClient.delete(`/cart/items/${productId}`).then((r) => r.data),
  clear: () => apiClient.delete('/cart').then((r) => r.data)
};

export const wishlistApi = {
  get: () => apiClient.get('/wishlist').then((r) => r.data),
  add: (productId) => apiClient.post(`/wishlist/${productId}`).then((r) => r.data),
  remove: (productId) => apiClient.delete(`/wishlist/${productId}`).then((r) => r.data),
  moveToCart: (productId) => apiClient.post(`/wishlist/${productId}/move-to-cart`).then((r) => r.data)
};

export const addressApi = {
  list: () => apiClient.get('/addresses').then((r) => r.data),
  create: (payload) => apiClient.post('/addresses', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/addresses/${id}`, payload).then((r) => r.data),
  setDefault: (id) => apiClient.patch(`/addresses/${id}/default`).then((r) => r.data),
  remove: (id) => apiClient.delete(`/addresses/${id}`).then((r) => r.data)
};

export const orderApi = {
  createCod: (payload) => apiClient.post('/orders/cod', payload).then((r) => r.data),
  listMine: () => apiClient.get('/orders/my').then((r) => r.data),
  getById: (id) => apiClient.get(`/orders/${id}`).then((r) => r.data),
  cancel: (id, reason) => apiClient.patch(`/orders/${id}/cancel`, { reason }).then((r) => r.data)
};

export const paymentApi = {
  createRazorpayOrder: (addressId) =>
    apiClient.post('/payments/razorpay/order', { addressId }).then((r) => r.data),
  verifyRazorpay: (payload) => apiClient.post('/payments/razorpay/verify', payload).then((r) => r.data)
};

export const adminApi = {
  analytics: () => apiClient.get('/admin/analytics').then((r) => r.data),
  aiAnalytics: () => apiClient.get('/admin/ai-analytics').then((r) => r.data),
  listProducts: (params = {}) => apiClient.get('/admin/products', { params }).then((r) => r.data),
  createProduct: (payload) => apiClient.post('/admin/products', payload).then((r) => r.data),
  updateProduct: (id, payload) => apiClient.patch(`/admin/products/${id}`, payload).then((r) => r.data),
  deleteProduct: (id) => apiClient.delete(`/admin/products/${id}`).then((r) => r.data),
  listCategories: () => apiClient.get('/admin/categories').then((r) => r.data),
  createCategory: (payload) => apiClient.post('/admin/categories', payload).then((r) => r.data),
  updateCategory: (id, payload) => apiClient.patch(`/admin/categories/${id}`, payload).then((r) => r.data),
  reorderCategories: (orders) => apiClient.patch('/admin/categories/reorder', { orders }).then((r) => r.data),
  addSubcategory: (categoryId, payload) =>
    apiClient.post(`/admin/categories/${categoryId}/subcategories`, payload).then((r) => r.data),
  updateSubcategory: (categoryId, subId, payload) =>
    apiClient.patch(`/admin/categories/${categoryId}/subcategories/${subId}`, payload).then((r) => r.data),
  deleteSubcategory: (categoryId, subId) =>
    apiClient.delete(`/admin/categories/${categoryId}/subcategories/${subId}`).then((r) => r.data),
  deleteCategory: (id) => apiClient.delete(`/admin/categories/${id}`).then((r) => r.data),
  listOrders: (params = {}) => apiClient.get('/admin/orders', { params }).then((r) => r.data),
  updateOrderStatus: (id, payload) =>
    apiClient.patch(`/admin/orders/${id}/status`, payload).then((r) => r.data),
  listCustomers: (params = {}) => apiClient.get('/admin/customers', { params }).then((r) => r.data),
  toggleCustomerStatus: (id, isActive) =>
    apiClient.patch(`/admin/customers/${id}/status`, { isActive }).then((r) => r.data)
};

export const aiApi = {
  status: (language = 'en-IN') => apiClient.get('/ai/status', { params: { language } }).then((r) => r.data),
  chat: (payload) => apiClient.post('/ai/chat', payload, { timeout: 45000 }).then((r) => r.data),
  productSearch: (payload) => apiClient.post('/ai/product-search', payload).then((r) => r.data),
  recommendations: (payload) => apiClient.post('/ai/recommendations', payload).then((r) => r.data),
  compare: (payload) => apiClient.post('/ai/compare', payload).then((r) => r.data),
  history: () => apiClient.get('/ai/history').then((r) => r.data),
  historyDetail: (id) => apiClient.get(`/ai/history/${id}`).then((r) => r.data),
  updateHistory: (id, payload) => apiClient.patch(`/ai/history/${id}`, payload).then((r) => r.data),
  deleteHistory: (id) => apiClient.delete(`/ai/history/${id}`).then((r) => r.data),
  feedback: (payload) => apiClient.post('/ai/feedback', payload).then((r) => r.data)
};
