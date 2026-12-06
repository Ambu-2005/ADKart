/**
 * Responsive ADKart brand mark rendered from the official uploaded logo asset.
 */
export function Logo({ variant = 'header', showTagline = false, className = '' }) {
  const isDarkSurface = variant === 'header' || variant === 'footer';

  const sizeClasses = {
    compact: 'h-8 w-auto',
    header: 'h-9 sm:h-10 w-auto',
    footer: 'h-11 w-auto',
    login: 'h-14 sm:h-16 w-auto'
  };

  const imgClass = sizeClasses[variant] || sizeClasses.header;

  if (isDarkSurface) {
    return (
      <div
        className={`inline-flex items-center rounded-xl bg-white px-2.5 py-1 shadow-sm select-none ${className}`}
      >
        <img
          src="/adkart-logo.png"
          alt="ADKart — Everything You Need, Online"
          className={`${imgClass} object-contain`}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <img
        src="/adkart-logo.png"
        alt="ADKart — Everything You Need, Online"
        className={`${imgClass} object-contain rounded-lg`}
      />
      {showTagline && (
        <span className="sr-only">Everything You Need, Online</span>
      )}
    </div>
  );
}
