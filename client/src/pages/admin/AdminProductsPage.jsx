import { useEffect, useState } from 'react';
import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { adminApi } from '../../api/services.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatINR, getProductImage } from '../../utils/formatters.js';
import { AdminLayout } from '../../components/admin/AdminLayout.jsx';
import { ConfirmModal } from '../../components/common/ConfirmModal.jsx';
import { Loader } from '../../components/common/Loader.jsx';

const EMPTY_FORM = {
  title: '',
  brand: '',
  sku: '',
  category: '',
  subcategory: '',
  price: '',
  discountPercent: 0,
  weightGrams: '',
  stock: 10,
  description: '',
  ingredients: '',
  allergens: '',
  tagsText: '',
  imageUrlsText: '',
  highlightsText: '',
  isFeatured: false,
  isTrending: false,
  isBestSeller: false,
  isSpecialOffer: false,
  isActive: true
};

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async (q = '') => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        adminApi.listProducts({ q }),
        adminApi.listCategories()
      ]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
    } catch {
      showToast('Failed to load catalog.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedCatObj = categories.find((c) => c._id === form.category);
  const availableSubs = selectedCatObj?.subcategories || [];

  const openCreateModal = () => {
    const firstCat = categories[0];
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: firstCat?._id || '',
      subcategory: firstCat?.subcategories?.[0]?.slug || ''
    });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      title: product.title,
      brand: product.brand,
      sku: product.sku,
      category: product.category?._id || product.category || '',
      subcategory: product.subcategory || '',
      price: product.price,
      discountPercent: product.discountPercent || 0,
      weightGrams: product.weightGrams || '',
      stock: product.stock,
      description: product.description,
      ingredients: product.ingredients || '',
      allergens: product.allergens || '',
      tagsText: (product.tags || []).join(', '),
      imageUrlsText: (product.images || []).map((i) => i.url).join('\n'),
      highlightsText: (product.highlights || []).join('\n'),
      isFeatured: Boolean(product.isFeatured),
      isTrending: Boolean(product.isTrending),
      isBestSeller: Boolean(product.isBestSeller),
      isSpecialOffer: Boolean(product.isSpecialOffer),
      isActive: product.isActive !== false
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const imageList = form.imageUrlsText
      .split('\n')
      .map((u) => u.trim())
      .filter(Boolean)
      .map((url, idx) => ({ url, alt: `${form.title} image ${idx + 1}` }));

    if (!imageList.length) {
      showToast('Please provide at least one valid product image URL.', 'error');
      return;
    }

    const subObj = availableSubs.find((s) => s.slug === form.subcategory);
    setSaving(true);
    const payload = {
      title: form.title,
      brand: form.brand,
      sku: form.sku,
      category: form.category,
      subcategory: form.subcategory || '',
      subcategoryName: subObj?.name || '',
      price: Number(form.price),
      discountPercent: Number(form.discountPercent || 0),
      weightGrams: form.weightGrams ? Number(form.weightGrams) : null,
      stock: Number(form.stock),
      description: form.description,
      ingredients: form.ingredients || '',
      allergens: form.allergens || '',
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      images: imageList,
      highlights: form.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      isFeatured: form.isFeatured,
      isTrending: form.isTrending,
      isBestSeller: form.isBestSeller,
      isSpecialOffer: form.isSpecialOffer,
      isActive: Boolean(form.isActive)
    };

    try {
      if (editingId) {
        await adminApi.updateProduct(editingId, payload);
        showToast('Product updated.');
      } else {
        await adminApi.createProduct(payload);
        showToast('Product created.');
      }
      setModalOpen(false);
      loadData(search);
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStockUpdate = async (product, nextStock) => {
    try {
      await adminApi.updateProduct(product._id, { stock: Math.max(0, Number(nextStock)) });
      showToast(`Stock updated for ${product.sku}`);
      loadData(search);
    } catch {
      showToast('Stock update failed.', 'error');
    }
  };

  const handleToggleActive = async (product) => {
    try {
      const nextActive = product.isActive === false;
      await adminApi.updateProduct(product._id, { isActive: nextActive });
      showToast(`${product.title} ${nextActive ? 'enabled' : 'disabled'}.`);
      loadData(search);
    } catch {
      showToast('Could not update product status.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteProduct(deleteTarget._id);
      showToast('Product deleted.', 'info');
      setDeleteTarget(null);
      loadData(search);
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <AdminLayout
      title={`Products & Inventory (${products.length})`}
      subtitle="Add, edit, assign categories & subcategories, manage multi-images and stock"
      actions={
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-4 py-2 rounded-xl text-xs sm:text-sm"
        >
          <Plus size={16} /> Add Product
        </button>
      }
    >
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData(search);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, brand, or SKU..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-adkart-orange"
            />
          </div>
          <button
            type="submit"
            className="bg-adkart-navy text-white px-4 py-2 rounded-lg text-xs font-semibold"
          >
            Search
          </button>
        </form>

        {loading ? (
          <Loader label="Loading inventory..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="text-xs uppercase text-adkart-muted border-b border-slate-200">
                <tr>
                  <th className="py-2.5 pr-3">Product</th>
                  <th className="py-2.5 pr-3">Category / Subcategory</th>
                  <th className="py-2.5 pr-3">Price</th>
                  <th className="py-2.5 pr-3">Stock</th>
                  <th className="py-2.5 pr-3">Sales / Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={getProductImage(p)}
                          alt={p.title}
                          className="w-11 h-11 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-adkart-navy line-clamp-1">{p.title}</p>
                          <p className="text-xs text-adkart-muted">
                            {p.brand} • {p.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-adkart-navy">{p.category?.name || '-'}</p>
                      {p.subcategoryName && (
                        <p className="text-[11px] text-adkart-muted">{p.subcategoryName}</p>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="font-bold text-adkart-navy">{formatINR(p.sellingPrice)}</span>
                      {p.discountPercent > 0 && (
                        <span className="block text-[11px] text-adkart-orange">
                          -{p.discountPercent}% off {formatINR(p.price)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickStockUpdate(p, p.stock - 1)}
                          className="w-6 h-6 rounded border border-slate-300 hover:bg-slate-100 font-bold"
                        >
                          -
                        </button>
                        <span
                          className={`min-w-[28px] text-center font-bold ${
                            p.stock <= 10 ? 'text-red-600' : 'text-emerald-700'
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickStockUpdate(p, p.stock + 5)}
                          className="w-6 h-6 rounded border border-slate-300 hover:bg-slate-100 font-bold"
                        >
                          +5
                        </button>
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="text-xs font-bold text-adkart-navy">{p.soldCount ?? 0} sold</p>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p)}
                        className={`mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          p.isActive !== false
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-300'
                        }`}
                      >
                        {p.isActive !== false ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-adkart-navy hover:text-adkart-orange"
                      >
                        <Edit2 size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="font-extrabold text-adkart-navy text-lg">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Title</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Brand</label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => {
                      const nextCat = categories.find((c) => c._id === e.target.value);
                      setForm((p) => ({
                        ...p,
                        category: e.target.value,
                        subcategory: nextCat?.subcategories?.[0]?.slug || ''
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Subcategory</label>
                  <select
                    value={form.subcategory}
                    onChange={(e) => setForm((p) => ({ ...p, subcategory: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
                  >
                    <option value="">None</option>
                    {availableSubs.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SKU</label>
                  <input
                    required
                    value={form.sku}
                    onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold mb-1">MRP (₹)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.price}
                      onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Discount %</label>
                    <input
                      type="number"
                      min={0}
                      max={95}
                      value={form.discountPercent}
                      onChange={(e) => setForm((p) => ({ ...p, discountPercent: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Stock</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.stock}
                      onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Product Image URLs (one URL per line for multi-image gallery)
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.imageUrlsText}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrlsText: e.target.value }))}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Highlights (one per line)</label>
                <textarea
                  rows={2}
                  value={form.highlightsText}
                  onChange={(e) => setForm((p) => ({ ...p, highlightsText: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Net Weight (grams)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.weightGrams}
                    onChange={(e) => setForm((p) => ({ ...p, weightGrams: e.target.value }))}
                    placeholder="e.g. 50"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tags (comma-separated)</label>
                  <input
                    value={form.tagsText}
                    onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                    placeholder="cadbury, dairy-milk, chocolates"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Ingredients</label>
                  <textarea
                    rows={2}
                    value={form.ingredients}
                    onChange={(e) => setForm((p) => ({ ...p, ingredients: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Allergens</label>
                  <textarea
                    rows={2}
                    value={form.allergens}
                    onChange={(e) => setForm((p) => ({ ...p, allergens: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-semibold">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  />
                  Active in Store
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm((p) => ({ ...p, isBestSeller: e.target.checked }))}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isTrending}
                    onChange={(e) => setForm((p) => ({ ...p, isTrending: e.target.checked }))}
                  />
                  Trending
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isSpecialOffer}
                    onChange={(e) => setForm((p) => ({ ...p, isSpecialOffer: e.target.checked }))}
                  />
                  Special Offer
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-5 py-2 rounded-lg text-xs"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Permanently delete "${deleteTarget?.title}" (${deleteTarget?.sku})? This action cannot be undone.`}
        confirmLabel="Delete Product"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}
