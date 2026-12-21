import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  PackageSearch,
  Phone,
  Mail,
  MapPin,
  Clock,
  Truck,
  CheckCircle2,
  RotateCcw,
  Instagram,
  Facebook,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useStore } from '../../context/StoreContext';

export default function StoreFooter() {
  const { settings } = useStore();
  const supportPhone = settings?.payment?.vodafoneCashNumber || '01028491560';

  return (
    <footer className="bg-[#0D0D0D] text-[#E6E0D6] border-t border-[#B8924A]/30">
      {/* Top Trust & Guarantees Bar */}
      <div className="border-b border-white/10 bg-[#141414]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#B8924A]/15 text-[#DFC07A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-white">منتجات أصلية 100%</p>
              <p className="text-xs text-[#A8A095]">تركيبات GO SMOOTH خالية من السلفات القاسية</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#B8924A]/15 text-[#DFC07A] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-white">توصيل لكل محافظات مصر</p>
              <p className="text-xs text-[#A8A095]">
                شحن مجاني للطلبات فوق{' '}
                {settings.freeShippingThreshold.toLocaleString('ar-EG')} ج.م
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#B8924A]/15 text-[#DFC07A] flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-white">ضمان الاستبدال السريع</p>
              <p className="text-xs text-[#A8A095]">تغليف فاخر محكم واستبدال فوري لأي تلف</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 4-Column Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="light" size="md" animated={false} />
            <p className="text-sm text-[#B8B0A4] leading-relaxed max-w-sm">
              <strong className="text-white">بيوفيرا — Maison de Soin</strong> للعناية الفاخرة
              بالشعر. مجموعة <span className="text-[#DFC07A] font-semibold">GO SMOOTH</span> بعطر
              المسك الأبيض لترطيب عميق وإصلاح مكثف ولمعان يدوم.
            </p>

            {/* Social Media Icons */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={`https://wa.me/2${supportPhone}`}
                target="_blank"
                rel="noreferrer"
                aria-label="واتساب"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#B8924A] border border-white/12 text-white flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="إنستجرام"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#B8924A] border border-white/12 text-white flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="فيسبوك"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#B8924A] border border-white/12 text-white flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-extrabold text-white pb-2 border-b border-white/10">
              أقسام المتجر
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C4BCB0]">
              <li>
                <a href="/#products" className="hover:text-[#DFC07A] transition-colors">
                  منتجات GO SMOOTH
                </a>
              </li>
              <li>
                <a href="/#bundles" className="hover:text-[#DFC07A] transition-colors">
                  الباقات والعروض
                </a>
              </li>
              <li>
                <a href="/#results" className="hover:text-[#DFC07A] transition-colors">
                  النتائج قبل وبعد
                </a>
              </li>
              <li>
                <a href="/#reviews" className="hover:text-[#DFC07A] transition-colors">
                  آراء العميلات
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-[#DFC07A] transition-colors">
                  الأسئلة الشائعة
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-extrabold text-white pb-2 border-b border-white/10">
              خدمة العميلات والسياسات
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#C4BCB0]">
              <li>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 text-white hover:text-[#DFC07A] transition-colors font-bold"
                >
                  <PackageSearch className="w-4 h-4 text-[#DFC07A]" />
                  <span>تتبع الطلبات وتأكيد الاستلام</span>
                </Link>
              </li>
              <li className="text-xs leading-relaxed text-[#A8A095]">
                • مدة التوصيل: 1–2 يوم للقاهرة والجيزة، و2–4 أيام لباقي المحافظات.
              </li>
              <li className="text-xs leading-relaxed text-[#A8A095]">
                • الاستبدال: استبدال مجاني خلال 7 أيام في حالة وجود أي تلف بالشحن.
              </li>
              <li className="pt-1">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#A8A095] hover:text-[#DFC07A] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#DFC07A]" />
                  <span>دخول لوحة تحكم Super Admin</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Payment Methods */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-extrabold text-white pb-2 border-b border-white/10">
              تواصل معنا وطرق الدفع
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C4BCB0]">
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
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#DFC07A] shrink-0" />
                <span className="text-xs">يومياً من 10 صباحاً حتى 10 مساءً</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#DFC07A] shrink-0" />
                <span className="text-xs">القاهرة، جمهورية مصر العربية</span>
              </li>
            </ul>

            <div className="pt-2">
              <p className="text-[11px] font-bold text-[#A8A095] mb-2">طرق الدفع المعتمدة:</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-white/8 border border-[#B8924A]/35 px-3 py-1.5 text-xs font-bold text-[#DFC07A]">
                  InstaPay
                </span>
                <span className="rounded-lg bg-white/8 border border-[#B8924A]/35 px-3 py-1.5 text-xs font-bold text-[#DFC07A]">
                  Vodafone Cash
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8E867B]">
          <p>© {new Date().getFullYear()} PIOVERA — Maison de Soin (بيوفيرا). جميع الحقوق محفوظة.</p>
          <p className="inline-flex items-center gap-1.5 text-[#DFC07A]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>GO SMOOTH • White Musk Fragrance</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
