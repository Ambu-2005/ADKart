import { Search, SlidersHorizontal, X } from 'lucide-react';

const PRICE_PRESETS = [
  { id: 'all', label: 'All Prices', min: '', max: '' },
  { id: 'under50', label: 'Under ₹50', min: '', max: '50' },
  { id: '50to200', label: '₹50 – ₹200', min: '50', max: '200' },
  { id: 'above200', label: 'Above ₹200', min: '200', max: '' }
];

export function ChocolateFilters({
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  brands = [],
  selectedBrand,
  onSelectBrand,
  subcategories = [],
  selectedSubcategory,
  onSelectSubcategory,
  selectedPriceBand,
  onSelectPriceBand,
  sort,
  onSortChange,
  hasActiveFilters,
  onClearAll
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#E7D8C9] shadow-sm p-4 sm:p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Search Chocolates */}
        <form onSubmit={onSearchSubmit} className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C5E3C]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="Search Ferrero, Dark Chocolate, KitKat, Silk..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E7D8C9] bg-[#FFFDF9] text-xs sm:text-sm text-[#2C150C] focus:outline-none focus:border-[#B45309]"
          />
        </form>

        {/* Sort + Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Sort chocolates"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-xl border border-[#E7D8C9] bg-[#FFFDF9] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#2C150C] focus:outline-none focus:border-[#B45309]"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Customer Ratings</option>
            <option value="discount">Highest Discount</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-xs font-bold text-[#78350F] hover:bg-amber-100"
            >
              <X size={13} /> Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Subcategories & Brands & Price Row */}
      <div className="space-y-3 pt-3 border-t border-[#F3E8D9] text-xs">
        {subcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-extrabold text-[#3B190C] mr-1">Collection:</span>
            <button
              type="button"
              onClick={() => onSelectSubcategory('')}
              className={`px-3 py-1 rounded-full font-bold border transition ${
                !selectedSubcategory
                  ? 'bg-[#3B190C] text-[#FDE68A] border-[#3B190C]'
                  : 'bg-[#FFFBF5] text-[#5C3A21] border-[#E7D8C9] hover:border-[#B45309]'
              }`}
            >
              All Chocolates
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub.slug}
                type="button"
                onClick={() => onSelectSubcategory(sub.slug)}
                className={`px-3 py-1 rounded-full font-bold border transition ${
                  selectedSubcategory === sub.slug
                    ? 'bg-[#3B190C] text-[#FDE68A] border-[#3B190C]'
                    : 'bg-[#FFFBF5] text-[#5C3A21] border-[#E7D8C9] hover:border-[#B45309]'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brands */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-extrabold text-[#3B190C] mr-1">
              <SlidersHorizontal size={13} /> Brand:
            </span>
            <button
              type="button"
              onClick={() => onSelectBrand('')}
              className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                !selectedBrand
                  ? 'bg-[#B45309] text-white border-[#B45309]'
                  : 'bg-white text-[#5C3A21] border-[#E7D8C9] hover:border-[#B45309]'
              }`}
            >
              All Brands
            </button>
            {brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => onSelectBrand(brand)}
                className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                  selectedBrand === brand
                    ? 'bg-[#B45309] text-white border-[#B45309]'
                    : 'bg-white text-[#5C3A21] border-[#E7D8C9] hover:border-[#B45309]'
                }`}
              >
                {brand}
              </button>
            ))}
          </div>

          {/* Price Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-extrabold text-[#3B190C] mr-1">Price:</span>
            {PRICE_PRESETS.map((band) => (
              <button
                key={band.id}
                type="button"
                onClick={() => onSelectPriceBand(band)}
                className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                  selectedPriceBand === band.id
                    ? 'bg-adkart-orange text-white border-adkart-orange'
                    : 'bg-white text-[#5C3A21] border-[#E7D8C9] hover:border-adkart-orange'
                }`}
              >
                {band.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
