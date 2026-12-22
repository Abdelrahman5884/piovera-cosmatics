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
    <footer className="bg-[#0B0B0B] text-[#E6DFD3] border-t border-[#B8924A]/35">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 sm:pt-16 sm:pb-12">
        {/* Clean Symmetrical 3-Column Architectural Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Column 1: Maison Identity & Socials */}
          <div className="md:col-span-5 space-y-5">
            <BrandLogo variant="light" size="md" animated={false} />
            <p className="text-sm text-[#AFA79B] leading-relaxed max-w-sm">
              دار العناية الفاخرة بالشعر. مجموعة{' '}
              <span className="text-[#DFC07A] font-semibold">GO SMOOTH</span> بعطر المسك الأبيض
              للترطيب العميق والإصلاح واللمعان الطبيعي.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={`https://wa.me/2${supportPhone}`}
                target="_blank"
                rel="noreferrer"
                aria-label="واتساب"
                className="w-10 h-10 rounded-full border border-white/15 hover:border-[#DFC07A] text-[#E6DFD3] hover:text-[#DFC07A] flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="إنستجرام"
                className="w-10 h-10 rounded-full border border-white/15 hover:border-[#DFC07A] text-[#E6DFD3] hover:text-[#DFC07A] flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="فيسبوك"
                className="w-10 h-10 rounded-full border border-white/15 hover:border-[#DFC07A] text-[#E6DFD3] hover:text-[#DFC07A] flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Clean Store Navigation */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-extrabold tracking-wider text-[#DFC07A] mb-4">
              المتجر
            </h4>
            <ul className="space-y-3 text-sm text-[#CFC8BD]">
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
            <h4 className="text-xs font-extrabold tracking-wider text-[#DFC07A] mb-4">
              خدمة العميلات والتواصل
            </h4>
            <ul className="space-y-3.5 text-sm text-[#CFC8BD]">
              <li>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2.5 text-white hover:text-[#DFC07A] transition-colors font-bold"
                >
                  <PackageSearch className="w-4 h-4 text-[#DFC07A] shrink-0" />
                  <span>تتبع الطلبات وتأكيد الاستلام</span>
                </Link>
              </li>
              <li className="flex items-center gap-2.5 text-[#AFA79B]">
                <Truck className="w-4 h-4 text-[#DFC07A] shrink-0" />
                <span>توصيل لجميع محافظات مصر (1 – 4 أيام)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#DFC07A] shrink-0" />
                <a href={`tel:${supportPhone}`} dir="ltr" className="hover:text-white font-semibold">
                  {supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#DFC07A] shrink-0" />
                <a href="mailto:care@piovera.eg" dir="ltr" className="hover:text-white">
                  care@piovera.eg
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Minimalist Bottom Legal & Payment Strip */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E867B]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2">
            <span>© {new Date().getFullYear()} PIOVERA — Maison de Soin</span>
            <span className="hidden sm:inline text-white/20">|</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-[#AFA79B] hover:text-[#DFC07A] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>لوحة الإدارة</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#B8924A]/35 px-3 py-1 text-[11px] font-bold text-[#DFC07A]">
              InstaPay
            </span>
            <span className="rounded-full border border-[#B8924A]/35 px-3 py-1 text-[11px] font-bold text-[#DFC07A]">
              Vodafone Cash
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
