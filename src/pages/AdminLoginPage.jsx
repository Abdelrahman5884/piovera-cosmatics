import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight, AlertCircle, KeyRound } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Button from '../components/common/Button';
import { DEMO_ADMIN_CREDENTIALS, useStore } from '../context/StoreContext';
import { LUXURY_EASE } from '../utils/formatters';

export default function AdminLoginPage() {
  const { isAdmin, loginAdmin, addToast } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState(DEMO_ADMIN_CREDENTIALS.email);
  const [password, setPassword] = useState(DEMO_ADMIN_CREDENTIALS.password);
  const [error, setError] = useState('');

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const ok = loginAdmin(email, password);
    if (!ok) {
      setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      return;
    }
    addToast('أهلاً بكِ في لوحة تحكم Piovera Cosmatics');
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF7F2] via-[#F2E9DD] to-[#EAE0D2] flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: LUXURY_EASE }}
        className="w-full max-w-md rounded-[2rem] bg-white border border-[#E5DACB] p-7 sm:p-9 luxury-shadow"
      >
        <div className="text-center">
          <div className="flex justify-center">
            <BrandLogo size="md" />
          </div>
          <h1 className="mt-5 text-xl sm:text-2xl font-extrabold text-[#2A1F1A]">
            دخول لوحة Super Admin
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#7C6A5F]">
            إدارة الطلبات، مراجعة إيصالات الدفع، المنتجات، والأسعار
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#2A1F1A] mb-1.5">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9E8D7F] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DDD0BC] bg-[#FAF7F2] pr-10 pl-3.5 py-3 text-sm text-right focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B9935A]/45"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2A1F1A] mb-1.5">كلمة المرور</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9E8D7F] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                dir="ltr"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#DDD0BC] bg-[#FAF7F2] pr-10 pl-3.5 py-3 text-sm text-right focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B9935A]/45"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[#FCEAEA] border border-[#F2C4C4] p-3 text-xs font-semibold text-[#8E2F2F] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full">
            تسجيل الدخول للوحة التحكم
          </Button>
        </form>

        {/* Demo Credentials Box */}
        <div className="mt-6 rounded-2xl bg-[#FAF4E8] border border-[#EADBC1] p-4 text-xs text-[#5E4D44] space-y-1">
          <p className="font-extrabold text-[#8A6633] flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" />
            <span>بيانات الدخول التجريبية (Mock Auth جاهزة للربط بـ JWT لاحقاً)</span>
          </p>
          <p>
            البريد: <code dir="ltr" className="font-bold text-[#2A1F1A]">{DEMO_ADMIN_CREDENTIALS.email}</code>
          </p>
          <p>
            كلمة المرور: <code dir="ltr" className="font-bold text-[#2A1F1A]">{DEMO_ADMIN_CREDENTIALS.password}</code>
          </p>
        </div>

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C6A5F] hover:text-[#2A1F1A]"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة لمتجر Piovera Cosmatics</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
