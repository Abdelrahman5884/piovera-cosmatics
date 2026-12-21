import { Link } from 'react-router-dom';
import { ShieldCheck, PackageSearch, Sparkles } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function StoreFooter() {
  return (
    <footer className="bg-[#0F172A] text-[#E2E8F0] border-t border-[#3B82F6]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid md:grid-cols-12 gap-8 sm:gap-10">
          <div className="md:col-span-5">
            <BrandLogo variant="light" size="md" />
            <p className="mt-4 text-sm text-[#CBD5E1] leading-relaxed max-w-md">
              علامة عناية فاخرة بالشعر تقدّم تركيبات طبيعية متكاملة خالية من السلفات والبارابين،
              مصممة لإعادة الكثافة واللمعان الحريري لشعركِ بثقة وأمان.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-bold text-[#F5D487]">
                InstaPay
              </span>
              <span className="rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-bold text-[#F5D487]">
                Vodafone Cash
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#E2E8F0]">
                <Sparkles className="w-3.5 h-3.5 text-[#93C5FD]" />
                شحن لجميع محافظات مصر
              </span>
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-sm font-extrabold text-white">روابط سريعة</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <a href="/#products" className="hover:text-[#F5D487] transition-colors">
                  المنتجات الخمسة
                </a>
              </li>
              <li>
                <a href="/#bundles" className="hover:text-[#F5D487] transition-colors">
                  الروتين المتكامل والباقات
                </a>
              </li>
              <li>
                <a href="/#results" className="hover:text-[#F5D487] transition-colors">
                  نتائج قبل وبعد
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-[#F5D487] transition-colors">
                  الأسئلة الشائعة
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-sm font-extrabold text-white">خدمة العميلات والإدارة</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 text-[#E2E8F0] hover:text-[#F5D487] transition-colors"
                >
                  <PackageSearch className="w-4 h-4 text-[#93C5FD]" />
                  <span>تتبع حالة طلبك بكود الطلب أو رقم الموبايل</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 text-[#CBD5E1] hover:text-[#F5D487] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#F5D487]" />
                  <span>دخول لوحة تحكم Super Admin</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} Piovera Cosmatics. جميع الحقوق محفوظة.</p>
          <p>صُمم بعناية لتجربة تسوق فاخرة وسريعة على الموبايل والديسكتوب</p>
        </div>
      </div>
    </footer>
  );
}
