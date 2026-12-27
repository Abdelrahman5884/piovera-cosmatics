import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  PackageSearch,
  ShieldCheck,
  Instagram,
  Facebook,
  MessageCircle,
  Truck,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useStore } from '../../context/StoreContext';

export default function StoreFooter() {
  const { settings } = useStore();
  const supportPhone = settings?.payment?.vodafoneCashNumber || '01028491560';

  return (
    <footer className="bg-[#0B1622] text-[#DCEAF2] border-t-2 border-[#00B2E3]/45">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-16 sm:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 sm:gap-10 lg:gap-12">
          {/* Column 1: Prominent Brand Logo & Socials */}
          <div className="md:col-span-5 space-y-5">
            <BrandLogo variant="light" size="lg" animated={false} />
            <p className="text-sm text-[#9FB4C7] leading-relaxed max-w-sm">
              دار العناية الفاخرة بالشعر. مجموعة{' '}
              <span className="text-[#38C6F0] font-semibold">GO SMOOTH</span> بعطر المسك الأبيض
              للترطيب العميق والإصلاح واللمعان الطبيعي.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={`https://wa.me/2${supportPhone}`}
                target="_blank"
                rel="noreferrer"
                aria-label="واتساب"
                className="w-10 h-10 rounded-full border border-white/15 hover:border-[#38C6F0] text-[#DCEAF2] hover:text-[#38C6F0] flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="إنستجرام"
                className="w-10 h-10 rounded-full border border-white/15 hover:border-[#38C6F0] text-[#DCEAF2] hover:text-[#38C6F0] flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="فيسبوك"
                className="w-10 h-10 rounded-full border border-white/15 hover:border-[#38C6F0] text-[#DCEAF2] hover:text-[#38C6F0] flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Clean Store Navigation */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-extrabold tracking-wider text-[#38C6F0] mb-4">
              المتجر
            </h4>
            <ul className="space-y-3 text-sm text-[#C4D6E5]">
              <li>
                <a href="/#products" className="hover:text-white transition-colors">
                  منتجات GO SMOOTH
                </a>
              </li>
              <li>
                <a href="/#bundles" className="hover:text-white transition-colors">
                  الباقات والعروض
                </a>
              </li>
              <li>
                <a href="/#results" className="hover:text-white transition-colors">
                  النتائج قبل وبعد
                </a>
              </li>
              <li>
                <a href="/#reviews" className="hover:text-white transition-colors">
                  آراء العميلات
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-white transition-colors">
                  الأسئلة الشائعة
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Service & Contact */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-extrabold tracking-wider text-[#38C6F0] mb-4">
              خدمة العميلات والتواصل
            </h4>
            <ul className="space-y-3.5 text-sm text-[#C4D6E5]">
              <li>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2.5 text-white hover:text-[#38C6F0] transition-colors font-bold"
                >
                  <PackageSearch className="w-4 h-4 text-[#38C6F0] shrink-0" />
                  <span>تتبع الطلبات وتأكيد الاستلام</span>
                </Link>
              </li>
              <li className="flex items-center gap-2.5 text-[#9FB4C7]">
                <Truck className="w-4 h-4 text-[#38C6F0] shrink-0" />
                <span>توصيل لجميع محافظات مصر (1 – 4 أيام)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#38C6F0] shrink-0" />
                <a href={`tel:${supportPhone}`} dir="ltr" className="hover:text-white font-semibold">
                  {supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#38C6F0] shrink-0" />
                <a href="mailto:care@piovera.eg" dir="ltr" className="hover:text-white">
                  care@piovera.eg
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Payment Strip */}
        <div className="mt-8 sm:mt-12 pt-5 sm:pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-[#8097AD]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2">
            <span dir="ltr">© {new Date().getFullYear()} Piovera — GO SMOOTH Hair Care</span>
            <span className="hidden sm:inline text-white/20">|</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-[#9FB4C7] hover:text-[#38C6F0] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>لوحة الإدارة</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#00B2E3]/40 px-3 py-1 text-[11px] font-bold text-[#38C6F0]">
              InstaPay
            </span>
            <span className="rounded-full border border-[#00B2E3]/40 px-3 py-1 text-[11px] font-bold text-[#38C6F0]">
              Vodafone Cash
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
