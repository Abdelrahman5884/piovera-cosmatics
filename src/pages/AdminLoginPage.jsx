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
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8F5] via-[#EEF3FA] to-[#E6DDD0] flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: LUXURY_EASE }}
        className="w-full max-w-md rounded-[1.85rem] bg-white border border-[#E2D9CC] p-6 sm:p-9 luxury-shadow"
      >
        <div className="text-center">
          <div className="flex justify-center">
            <BrandLogo size="md" />
          </div>
          <h1 className="mt-5 text-xl sm:text-2xl font-extrabold text-[#0F172A]">
            دخول لوحة Super Admin
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#475569]">
            إدارة الطلبات، مراجعة إيصالات الدفع، المنتجات، والأسعار
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#D8CEC0] bg-[#FAF8F5] pr-10 pl-3.5 py-3 text-sm text-right text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/35"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">كلمة المرور</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                dir="ltr"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#D8CEC0] bg-[#FAF8F5] pr-10 pl-3.5 py-3 text-sm text-right text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/35"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] p-3 text-xs font-bold text-[#991B1B] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full min-h-[48px]">
            تسجيل الدخول للوحة التحكم
          </Button>
        </form>

        <div className="mt-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 text-xs text-[#1E293B] space-y-1">
          <p className="font-extrabold text-[#1D4E9E] flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 shrink-0" />
            <span>بيانات الدخول التجريبية (Mock Auth)</span>
          </p>
          <p>
            البريد:{' '}
            <code dir="ltr" className="font-extrabold text-[#0F172A]">
              {DEMO_ADMIN_CREDENTIALS.email}
            </code>
          </p>
          <p>
            كلمة المرور:{' '}
            <code dir="ltr" className="font-extrabold text-[#0F172A]">
              {DEMO_ADMIN_CREDENTIALS.password}
            </code>
          </p>
        </div>

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#475569] hover:text-[#0F172A]"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة لمتجر Piovera Cosmatics</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
