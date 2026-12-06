import { Star } from 'lucide-react';

export function RatingStars({ rating = 0, reviewCount, size = 14, showNumber = true }) {
  const rounded = Math.round(Number(rating || 0) * 2) / 2;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center text-amber-500" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rounded >= star;
          const half = !filled && rounded >= star - 0.5;
          return (
            <Star
              key={star}
              size={size}
              className={
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : half
                  ? 'fill-amber-200 text-amber-400'
                  : 'text-slate-300'
              }
            />
          );
        })}
      </div>
      {showNumber && (
        <span className="text-xs font-medium text-adkart-ink">{Number(rating || 0).toFixed(1)}</span>
      )}
      {typeof reviewCount === 'number' && (
        <span className="text-xs text-adkart-muted">({reviewCount.toLocaleString('en-IN')})</span>
      )}
    </div>
  );
}
