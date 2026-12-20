/**
 * ============================================================================
 * PIOVERA COSMATICS — ISOLATED BRAND LOGO COMPONENT
 * ============================================================================
 * HOW TO SWAP IN THE FINAL LOGO LATER (ONE EDIT):
 * 1. Drop your final logo file into: `src/assets/logo.svg` or `src/assets/logo.png`
 * 2. Import it at the top of this file:
 *      import brandLogoImg from '../../assets/logo.png';
 * 3. Replace the temporary geometric mark + wordmark JSX below with:
 *      <img src={brandLogoImg} alt="Piovera Cosmatics" className="h-10 w-auto object-contain" />
 *
 * This component is used across Navbar, Footer, Checkout Confirmation, and Admin Sidebar.
 * ============================================================================
 */

export default function BrandLogo({ variant = 'dark', size = 'md', showSubtitle = true, className = '' }) {
  const isLight = variant === 'light';
  const sizeClasses = {
    sm: { mark: 'w-8 h-8', title: 'text-lg', sub: 'text-[9px]' },
    md: { mark: 'w-10 h-10', title: 'text-xl sm:text-2xl', sub: 'text-[10px]' },
    lg: { mark: 'w-12 h-12', title: 'text-2xl sm:text-3xl', sub: 'text-[11px]' },
  }[size] || { mark: 'w-10 h-10', title: 'text-xl', sub: 'text-[10px]' };

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`} dir="ltr">
      {/* Temporary geometric luxury botanical droplet mark */}
      <div
        className={`${sizeClasses.mark} relative flex items-center justify-center rounded-full border transition-colors ${
          isLight
            ? 'border-[#D4B483]/50 bg-[#D4B483]/10 text-[#E6C896]'
            : 'border-[#B9935A]/40 bg-gradient-to-br from-[#FAF7F2] to-[#EAE0D2] text-[#93703D]'
        }`}
      >
        <svg viewBox="0 0 36 36" fill="none" className="w-6 h-6" aria-hidden="true">
          <path
            d="M18 5C18 5 9.5 14.5 9.5 21.5C9.5 26.2 13.3 30 18 30C22.7 30 26.5 26.2 26.5 21.5C26.5 14.5 18 5 18 5Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M18 11.5V26.5M18 19.5C15.5 18.2 14 16.5 13.5 14.5M18 22.5C20.5 21.2 22 19.5 22.5 17.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="18" cy="8.5" r="1.1" fill="currentColor" />
        </svg>
      </div>

      {/* Minimal typographic wordmark */}
      <div className="flex flex-col leading-none text-left">
        <span
          className={`${sizeClasses.title} font-semibold tracking-[0.16em] uppercase ${
            isLight ? 'text-[#FAF7F2]' : 'text-[#2A1F1A]'
          }`}
          style={{ fontFamily: 'var(--font-serif-en)' }}
        >
          Piovera
        </span>
        {showSubtitle && (
          <span
            className={`${sizeClasses.sub} mt-1 tracking-[0.28em] uppercase font-medium ${
              isLight ? 'text-[#D4B483]' : 'text-[#93703D]'
            }`}
          >
            Cosmatics
          </span>
        )}
      </div>
    </div>
  );
}
