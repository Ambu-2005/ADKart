/**
 * Responsive ADKart brand mark for header, footer, login, and compact surfaces.
 */
export function Logo({ variant = 'header', showTagline = false, className = '' }) {
  const isDarkSurface = variant === 'header' || variant === 'footer';
  const primaryText = isDarkSurface ? 'text-white' : 'text-adkart-navy';
  const iconBg = isDarkSurface ? '#1B315E' : '#101F3D';

  const sizes = {
    compact: { svg: 'w-8 h-8', text: 'text-lg' },
    header: { svg: 'w-9 h-9 sm:w-10 sm:h-10', text: 'text-xl sm:text-2xl' },
    footer: { svg: 'w-10 h-10', text: 'text-2xl' },
    login: { svg: 'w-12 h-12', text: 'text-3xl' }
  };
  const current = sizes[variant] || sizes.header;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        className={`${current.svg} shrink-0`}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill={iconBg} />
        <path
          d="M14 19H21L26.5 41.5C27 43.5 28.8 45 30.9 45H46.5C48.5 45 50.2 43.7 50.8 41.8L54 27H23"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M27 33H52" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="29" cy="52" r="4" fill="#F97316" />
        <circle cx="46" cy="52" r="4" fill="#F97316" />
        <path d="M36 14L41 22H31L36 14Z" fill="#F97316" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-extrabold tracking-tight ${current.text} ${primaryText}`}>
          AD<span className="text-adkart-orange">Kart</span>
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium mt-0.5 ${
              isDarkSurface ? 'text-slate-300' : 'text-adkart-muted'
            }`}
          >
            Everything You Need, One Kart Away.
          </span>
        )}
      </div>
    </div>
  );
}
