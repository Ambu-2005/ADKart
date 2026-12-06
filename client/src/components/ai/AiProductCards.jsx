import { Link } from 'react-router-dom';
import { Check, ExternalLink, Scale, ShoppingCart, Star, X } from 'lucide-react';
import { formatINR } from '../../utils/formatters.js';

export function AiProductCards({
  products = [],
  selectedCompareIds = [],
  onToggleCompare,
  onRequestAddToCart,
  onNavigate
}) {
  if (!products.length) return null;

  return (
    <div className="mt-2.5 grid grid-cols-1 gap-2.5">
      {products.map((product) => {
        const checked = selectedCompareIds.includes(product._id);
        const inStock = product.inStock !== false && (product.stock ?? 0) > 0;

        return (
          <div
            key={product._id}
            className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm flex gap-2.5 hover:border-adkart-orange/50 transition"
          >
            <Link
              to={`/product/${product.slug}`}
              onClick={onNavigate}
              className="w-16 h-16 shrink-0 rounded-lg bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center"
            >
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="text-[10px] text-adkart-muted">No image</span>
              )}
            </Link>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide font-semibold text-adkart-orange truncate">
                    {product.brand}
                  </p>
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={onNavigate}
                    className="text-xs font-bold text-adkart-navy hover:text-adkart-orange line-clamp-2 leading-snug"
                  >
                    {product.title}
                  </Link>
                </div>

                {onToggleCompare && (
                  <button
                    type="button"
                    onClick={() => onToggleCompare(product._id)}
                    title="Select to compare"
                    className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border transition ${
                      checked
                        ? 'bg-adkart-navy text-white border-adkart-navy'
                        : 'bg-slate-50 text-adkart-muted border-slate-200 hover:border-adkart-navy'
                    }`}
                  >
                    <Scale size={11} />
                    {checked ? 'Selected' : 'Compare'}
                  </button>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-sm font-extrabold text-adkart-navy">
                  {formatINR(product.sellingPrice)}
                </span>
                {product.price > product.sellingPrice && (
                  <span className="text-[11px] text-adkart-muted line-through">
                    {formatINR(product.price)}
                  </span>
                )}
                {product.discountPercent > 0 && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                    {product.discountPercent}% off
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-adkart-muted">
                <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                  <Star size={11} className="fill-amber-400 text-amber-400" />
                  {Number(product.ratingAverage || 0).toFixed(1)}
                </span>
                <span>({product.reviewCount || 0})</span>
                <span className={inStock ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                  {inStock ? `In Stock (${product.stock})` : 'Out of Stock'}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Link
                  to={`/product/${product.slug}`}
                  onClick={onNavigate}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-adkart-navy hover:bg-slate-50"
                >
                  <ExternalLink size={11} />
                  View Details
                </Link>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => onRequestAddToCart?.(product)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-adkart-orange hover:bg-adkart-orange-hover disabled:opacity-40 text-white text-[11px] font-semibold transition"
                >
                  <ShoppingCart size={11} />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AiComparisonTable({ comparison }) {
  if (!comparison?.products?.length || !comparison?.rows?.length) return null;

  return (
    <div className="mt-2.5 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className="bg-adkart-navy text-white px-3 py-2 text-[11px] font-bold flex items-center gap-1.5">
        <Scale size={13} className="text-adkart-orange" />
        Live Database Specification Comparison
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[11px] text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-2 font-bold text-adkart-navy sticky left-0 bg-slate-50">Attribute</th>
              {comparison.products.map((prod) => (
                <th key={prod._id} className="p-2 font-bold text-adkart-navy min-w-[120px]">
                  <Link to={`/product/${prod.slug}`} className="hover:text-adkart-orange line-clamp-2">
                    {prod.title}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row) => (
              <tr key={row.label} className="border-b border-slate-100 last:border-b-0">
                <td className="p-2 font-semibold text-adkart-muted sticky left-0 bg-white whitespace-nowrap">
                  {row.label}
                </td>
                {row.values.map((val, idx) => (
                  <td key={`${row.label}-${idx}`} className="p-2 text-adkart-ink">
                    {val || '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PendingCartConfirmationCard({ pendingAction, onConfirm, onCancel }) {
  if (!pendingAction) return null;

  const isDone = pendingAction.status === 'confirmed';
  const isCancelled = pendingAction.status === 'cancelled';

  return (
    <div className="mt-2.5 rounded-xl border border-orange-200 bg-orange-50/70 p-3 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-adkart-navy">
            {isDone
              ? 'Cart Updated Successfully'
              : isCancelled
              ? 'Cart Action Cancelled'
              : 'Confirm Cart Update'}
          </p>
          <p className="text-adkart-ink mt-0.5">
            {pendingAction.type === 'REMOVE_FROM_CART' ? 'Remove ' : 'Add '}
            <span className="font-semibold">{pendingAction.title}</span>
            {pendingAction.quantity > 1 ? ` (Qty: ${pendingAction.quantity})` : ''}
            {pendingAction.sellingPrice ? ` — ${formatINR(pendingAction.sellingPrice)}` : ''}
          </p>
        </div>
      </div>

      {!isDone && !isCancelled && (
        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onConfirm(pendingAction)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-adkart-navy hover:bg-adkart-navy-light text-white font-semibold"
          >
            <Check size={13} />
            Confirm
          </button>
          <button
            type="button"
            onClick={() => onCancel(pendingAction)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-adkart-ink font-semibold"
          >
            <X size={13} />
            Cancel
          </button>
        </div>
      )}

      {isDone && (
        <div className="mt-2 flex items-center gap-2">
          <Link
            to="/cart"
            className="text-[11px] font-bold text-adkart-orange hover:underline"
          >
            View Kart →
          </Link>
          <Link
            to="/checkout"
            className="text-[11px] font-bold text-adkart-navy hover:underline"
          >
            Proceed to Checkout →
          </Link>
        </div>
      )}
    </div>
  );
}
