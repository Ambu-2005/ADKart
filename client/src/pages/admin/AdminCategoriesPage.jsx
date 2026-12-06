import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { adminApi } from '../../api/services.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AdminLayout } from '../../components/admin/AdminLayout.jsx';
import { CategoryIcon } from '../../components/common/CategoryIcon.jsx';
import { ConfirmModal } from '../../components/common/ConfirmModal.jsx';
import { Loader } from '../../components/common/Loader.jsx';

const EMPTY_CATEGORY = {
  name: '',
  description: '',
  image: '',
  bannerImage: '',
  icon: 'Package',
  displayOrder: 31,
  isFeatured: false,
  isTrending: false
};

export function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [editingCat, setEditingCat] = useState(null);
  const [subInputs, setSubInputs] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await adminApi.listCategories();
      setCategories(res.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleBannerUpload = (file, setter) => {
    if (!file) return;
    if (file.size > 512 * 1024) {
      showToast('Banner image file must be under 512 KB, or paste an image URL.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setter((prev) => ({ ...prev, bannerImage: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        displayOrder: Number(form.displayOrder || 0)
      };
      if (editingCat) {
        await adminApi.updateCategory(editingCat._id, payload);
        showToast('Category updated.');
        setEditingCat(null);
      } else {
        await adminApi.createCategory(payload);
        showToast('Category created.');
      }
      setForm({ ...EMPTY_CATEGORY, displayOrder: categories.length + 1 });
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save category.', 'error');
    }
  };

  const handleMove = async (index, direction) => {
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= categories.length) return;
    const copy = [...categories];
    [copy[index], copy[swapIdx]] = [copy[swapIdx], copy[index]];
    const orders = copy.map((cat, idx) => ({ id: cat._id, displayOrder: idx + 1 }));
    try {
      await adminApi.reorderCategories(orders);
      showToast('Category order saved.');
      loadCategories();
    } catch {
      showToast('Reorder failed.', 'error');
    }
  };

  const handleAddSubcategory = async (categoryId) => {
    const name = (subInputs[categoryId] || '').trim();
    if (!name) return;
    try {
      await adminApi.addSubcategory(categoryId, { name });
      setSubInputs((prev) => ({ ...prev, [categoryId]: '' }));
      showToast(`Added subcategory "${name}"`);
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add subcategory.', 'error');
    }
  };

  const handleDeleteSubcategory = async (categoryId, subId) => {
    try {
      await adminApi.deleteSubcategory(categoryId, subId);
      showToast('Subcategory removed.', 'info');
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete subcategory.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteCategory(deleteTarget._id);
      showToast('Category deleted.', 'info');
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
      setDeleteTarget(null);
    }
  };

  return (
    <AdminLayout
      title={`Manage Categories (${categories.length})`}
      subtitle="Add/edit departments, manage subcategories, upload banners, reorder, or toggle visibility"
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveCategory}
          className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-sm xl:sticky xl:top-28"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-adkart-navy text-base flex items-center gap-1.5">
              <Plus size={17} className="text-adkart-orange" />
              {editingCat ? `Edit: ${editingCat.name}` : 'New Category'}
            </h2>
            {editingCat && (
              <button
                type="button"
                onClick={() => {
                  setEditingCat(null);
                  setForm(EMPTY_CATEGORY);
                }}
                className="text-xs text-adkart-muted hover:text-adkart-navy"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <input
            required
            placeholder="Category Name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Lucide Icon (e.g. Laptop)"
              value={form.icon}
              onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              type="number"
              placeholder="Display Order"
              value={form.displayOrder}
              onChange={(e) => setForm((p) => ({ ...p, displayOrder: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <input
            placeholder="Thumbnail Image URL"
            value={form.image}
            onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <div className="space-y-1.5">
            <input
              placeholder="Banner Image URL (or upload below)"
              value={form.bannerImage}
              onChange={(e) => setForm((p) => ({ ...p, bannerImage: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-adkart-navy cursor-pointer hover:text-adkart-orange">
              <Upload size={14} />
              <span>Upload Banner File (max 512KB)</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleBannerUpload(e.target.files?.[0], setForm)}
              />
            </label>
          </div>

          <textarea
            rows={2}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />

          <div className="flex gap-4 text-xs font-semibold">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
              />
              Featured
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.isTrending}
                onChange={(e) => setForm((p) => ({ ...p, isTrending: e.target.checked }))}
              />
              Trending
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold py-2.5 rounded-xl text-xs"
          >
            {editingCat ? 'Update Category' : 'Add Category'}
          </button>
        </form>

        <section className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 p-5">
          {loading ? (
            <Loader label="Loading all categories..." />
          ) : (
            <div className="divide-y divide-slate-100 space-y-3">
              {categories.map((cat, idx) => (
                <div key={cat._id} className="pt-3 first:pt-0 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-bold text-adkart-muted w-6 text-center">
                        #{cat.displayOrder ?? idx + 1}
                      </span>
                      {cat.image && (
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="w-11 h-11 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <CategoryIcon name={cat.icon} size={15} className="text-adkart-orange shrink-0" />
                          <p className="font-bold text-adkart-navy text-sm truncate">{cat.name}</p>
                          <span className="text-[11px] bg-slate-100 text-adkart-muted px-2 py-0.5 rounded-full">
                            {cat.productCount || 0} products
                          </span>
                        </div>
                        <p className="text-xs text-adkart-muted">/{cat.slug}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label={`Move ${cat.name} up`}
                        className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-30"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === categories.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label={`Move ${cat.name} down`}
                        className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-30"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCat(cat);
                          setForm({
                            name: cat.name,
                            description: cat.description || '',
                            image: cat.image || '',
                            bannerImage: cat.bannerImage || '',
                            icon: cat.icon || 'Package',
                            displayOrder: cat.displayOrder || idx + 1,
                            isFeatured: Boolean(cat.isFeatured),
                            isTrending: Boolean(cat.isTrending)
                          });
                        }}
                        className="p-1.5 rounded border border-slate-200 text-adkart-navy hover:text-adkart-orange"
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.updateCategory(cat._id, { isActive: !cat.isActive });
                          loadCategories();
                        }}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          cat.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {cat.isActive ? 'Active' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="text-red-600 hover:text-red-700 p-1"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Subcategories inline manager */}
                  <div className="pl-9 flex flex-wrap items-center gap-1.5">
                    {(cat.subcategories || []).map((sub) => (
                      <span
                        key={sub._id || sub.slug}
                        className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-adkart-navy px-2.5 py-1 rounded-full"
                      >
                        {sub.name}
                        <button
                          type="button"
                          onClick={() => handleDeleteSubcategory(cat._id, sub._id)}
                          aria-label={`Remove ${sub.name}`}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="text"
                        value={subInputs[cat._id] || ''}
                        onChange={(e) =>
                          setSubInputs((prev) => ({ ...prev, [cat._id]: e.target.value }))
                        }
                        placeholder="+ Add subcategory"
                        className="text-[11px] border border-slate-200 rounded-full px-2.5 py-1 w-32 focus:outline-none focus:border-adkart-orange"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSubcategory(cat._id)}
                        className="text-[11px] font-bold text-adkart-orange hover:underline px-1"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete category "${deleteTarget?.name}"? Deletion is blocked if products still reference this category.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}
