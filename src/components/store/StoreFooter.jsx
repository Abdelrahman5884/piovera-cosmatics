import { Link } from 'react-router-dom';
import {
  Phone,
  PackageSearch,
  Facebook,
  Instagram,
  MessageCircle,
  Truck,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useLanguage } from '../../context/LanguageContext';

const CONTACT_PHONE = '01020255375';
const WHATSAPP_URL = 'https://wa.me/201020255375';
const FACEBOOK_URL = 'https://www.facebook.com/share/1HCgLu9FEh/';
const INSTAGRAM_URL = 'https://www.instagram.com/pioverapharma.eg?bqrl=ODNnZHloOWw3ZjI5';

export default function StoreFooter() {
  const { dict } = useLanguage();

  return (
    <footer className="relative bg-[#0B1622] text-[#DCEAF2]">
      {/* Subtle Signature Cyan Top Accent */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-l from-transparent via-[#00B2E3]/70 to-transparent"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <BrandLogo variant="light" size="md" animated={false} />
            <p className="text-sm text-[#9FB4C7] leading-relaxed max-w-sm">
              {dict.footer.brandDescBefore}{' '}
              <span className="text-[#38C6F0] font-semibold">GO SMOOTH</span>{' '}
              {dict.footer.brandDescAfter}
            </p>
            <p className="inline-flex items-center gap-2 text-xs text-[#9FB4C7]">
              <Truck className="w-3.5 h-3.5 text-[#38C6F0] shrink-0" />
              <span>{dict.footer.deliveryNote}</span>
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-extrabold tracking-wider text-[#38C6F0] mb-4">
              {dict.footer.storeHeading}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C4D6E5]">
              <li>
                <a href="/#products" className="hover:text-white transition-colors">
                  {dict.footer.productsLink}
                </a>
              </li>
              <li>
                <a href="/#bundles" className="hover:text-white transition-colors">
                  {dict.footer.bundlesLink}
                </a>
              </li>
              <li>
                <a href="/#reviews" className="hover:text-white transition-colors">
                  {dict.footer.reviewsLink}
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-white transition-colors">
                  {dict.footer.faqLink}
                </a>
              </li>
              <li>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-1.5 text-white hover:text-[#38C6F0] transition-colors font-bold pt-0.5"
                >
                  <PackageSearch className="w-3.5 h-3.5 text-[#38C6F0]" />
                  <span>{dict.footer.trackLink}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Clean Contact & Socials */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-extrabold tracking-wider text-[#38C6F0]">
              {dict.footer.contactHeading}
            </h4>

            <a
              href={`tel:${CONTACT_PHONE}`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#38C6F0]/50 px-4 py-3 transition-all group"
            >
              <span className="inline-flex items-center gap-2.5 text-xs font-bold text-[#9FB4C7] group-hover:text-white">
                <span className="w-8 h-8 rounded-xl bg-[#00B2E3]/15 text-[#38C6F0] flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </span>
                <span>{dict.footer.supportPhoneLabel}</span>
              </span>
              <span dir="ltr" className="text-sm font-extrabold text-white tracking-wide">
                {CONTACT_PHONE}
              </span>
            </a>

            <div className="grid grid-cols-3 gap-2">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.footer.whatsapp}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-[#00B2E3]/15 border border-white/10 hover:border-[#38C6F0]/60 py-2.5 px-2.5 text-xs font-bold text-[#DCEAF2] hover:text-[#38C6F0] transition-all"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">{dict.footer.whatsapp}</span>
              </a>

              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.footer.facebook}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-[#00B2E3]/15 border border-white/10 hover:border-[#38C6F0]/60 py-2.5 px-2.5 text-xs font-bold text-[#DCEAF2] hover:text-[#38C6F0] transition-all"
              >
                <Facebook className="w-4 h-4 shrink-0" />
                <span className="truncate">{dict.footer.facebook}</span>
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.footer.instagram}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-[#00B2E3]/15 border border-white/10 hover:border-[#38C6F0]/60 py-2.5 px-2.5 text-xs font-bold text-[#DCEAF2] hover:text-[#38C6F0] transition-all"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span className="truncate">{dict.footer.instagram}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Minimal Bottom Strip */}
        <div className="mt-9 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8097AD]">
          <span dir="ltr">© {new Date().getFullYear()} Piovera — GO SMOOTH Hair Care</span>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#00B2E3]/35 bg-[#00B2E3]/8 px-3 py-1 text-[11px] font-bold text-[#38C6F0]">
              InstaPay
            </span>
            <span className="rounded-full border border-[#00B2E3]/35 bg-[#00B2E3]/8 px-3 py-1 text-[11px] font-bold text-[#38C6F0]">
              Vodafone Cash
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
