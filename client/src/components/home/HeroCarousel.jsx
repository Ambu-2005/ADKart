import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const SLIDES = [
  {
    id: 'mega-electronics',
    badge: 'ADKart Mega Tech Week',
    title: 'Upgrade Your Everyday Tech',
    subtitle: 'Up to 40% off ANC headphones, ultrabooks, smartwatches & cameras.',
    cta: 'Shop Electronics',
    href: '/products?category=electronics',
    gradient: 'from-adkart-navy via-[#172B52] to-[#0D1A33]',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: 'home-kitchen',
    badge: 'Home & Kitchen Spotlight',
    title: 'Smart Kitchen, Effortless Cooking',
    subtitle: 'Tri-ply cookware, digital air fryers & barista-grade coffee makers.',
    cta: 'Explore Home & Kitchen',
    href: '/products?category=home-and-kitchen',
    gradient: 'from-[#1B315E] via-adkart-navy to-[#253D6E]',
    image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: 'special-deals',
    badge: 'Limited-Time Savings',
    title: 'Everything You Need, One Kart Away.',
    subtitle: 'Free delivery on orders ₹499+ across groceries, fashion, books & sports.',
    cta: 'Browse Special Offers',
    href: '/products?specialOffer=true',
    gradient: 'from-[#101F3D] via-[#1E345D] to-[#7C2D12]',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80'
  }
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[index];

  return (
    <section aria-label="Promotional banners" className="relative overflow-hidden">
      <div className={`bg-gradient-to-r ${current.gradient} text-white transition-all duration-500`}>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
          <div className="lg:col-span-7 space-y-4 z-10">
            <span className="inline-block bg-adkart-orange text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
              {current.badge}
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              {current.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-xl">{current.subtitle}</p>
            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                to={current.href}
                className="inline-flex items-center justify-center bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-6 py-3 rounded-xl text-sm shadow-lg transition"
              >
                {current.cta}
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold px-5 py-3 rounded-xl text-sm transition"
              >
                Explore All Products
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 hidden sm:flex justify-center">
            <div className="w-full max-w-md aspect-[16/10] rounded-2xl overflow-hidden shadow-2xl border border-white/15">
              <img
                src={current.image}
                alt={current.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <button
        type="button"
        onClick={() => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
        aria-label="Previous banner"
        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white items-center justify-center transition"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
        aria-label="Next banner"
        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white items-center justify-center transition"
      >
        <ChevronRight size={22} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${
              idx === index ? 'w-7 bg-adkart-orange' : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
