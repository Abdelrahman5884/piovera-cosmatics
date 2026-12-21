import { Link } from 'react-router-dom';
import { ShieldCheck, PackageSearch } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function StoreFooter() {
  return (
    <footer className="bg-[#0F172A] text-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-5">
            <BrandLogo variant="light" size="md" animated={false} />
            <p className="mt-4 text-sm text-[#94A3B8] leading-relaxed max-w-sm">
              تركيبات عناية طبيعية بالشعر خالية من السلفات والبارابين — توصيل لجميع محافظات مصر.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-white/8 border border-white/10 px-3 py-1 text-xs font-bold text-white">
                InstaPay
              </span>
              <span className="rounded-lg bg-white/8 border border-white/10 px-3 py-1 text-xs font-bold text-white">
                Vodafone Cash
              </span>
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-sm font-extrabold text-white">الأقسام</h4>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <a href="/#products" className="hover:text-white transition-colors">
                  المنتجات
                </a>
              </li>
              <li>
                <a href="/#bundles" className="hover:text-white transition-colors">
                  الباقات والعروض
                </a>
              </li>
              <li>
                <a href="/#results" className="hover:text-white transition-colors">
                  النتائج
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-white transition-colors">
                  الأسئلة الشائعة
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-sm font-extrabold text-white">الطلبات والإدارة</h4>
            <ul className="mt-3.5 space-y-3 text-sm">
              <li>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors"
                >
                  <PackageSearch className="w-4 h-4 text-[#60A5FA]" />
                  <span>تتبع الطلبات وتأكيد الاستلام</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 text-[#94A3B8] hover:text-white transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
                  <span>لوحة تحكم الإدارة</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-white/10 text-center sm:text-right text-xs text-[#64748B]">
          © {new Date().getFullYear()} Piovera Cosmatics. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}
