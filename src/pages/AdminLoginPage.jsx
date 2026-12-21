import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight, AlertCircle, KeyRound } from 'lucide-react';
import pioveraLogoNew from '../assets/piovera-logo-new.jpg';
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
    addToast('مرحباً بك في لوحة تحكم PIOVERA');
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: LUXURY_EASE }}
        className="w-full max-w-md rounded-3xl bg-[#FAF8F5] border border-[#B8924A]/35 overflow-hidden shadow-2xl"
      >
        {/* Obsidian Brand Banner */}
        <div className="bg-[#0A0A0A] px-6 py-7 text-center border-b border-[#B8924A]/30">
          <img
            src={pioveraLogoNew}
            alt="PIOVERA — Maison de Soin"
            className="w-36 h-36 mx-auto object-contain rounded-2xl"
          />
          <p className="mt-1 text-xs font-bold text-[#DFC07A] tracking-wide">
            بوابة إدارة Super Admin
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C8479] absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD4C6] bg-white pr-10 pl-3.5 py-3 text-sm text-right text-[#121212] focus:outline-none focus:ring-2 focus:ring-[#B8924A]/45"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#121212] mb-1.5">كلمة المرور</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C8479] absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD4C6] bg-white pr-10 pl-3.5 py-3 text-sm text-right text-[#121212] focus:outline-none focus:ring-2 focus:ring-[#B8924A]/45"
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
              تسجيل الدخول
            </Button>
          </form>

          <div className="mt-5 rounded-2xl bg-[#FBF6EC] border border-[#E7D5AE] p-3.5 text-xs text-[#4A4640] space-y-1">
            <p className="font-extrabold text-[#9A7432] flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              <span>بيانات الدخول التجريبية</span>
            </p>
            <p>
              البريد:{' '}
              <code dir="ltr" className="font-extrabold text-[#121212]">
                {DEMO_ADMIN_CREDENTIALS.email}
              </code>
            </p>
            <p>
              كلمة المرور:{' '}
              <code dir="ltr" className="font-extrabold text-[#121212]">
                {DEMO_ADMIN_CREDENTIALS.password}
              </code>
            </p>
          </div>

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6E675E] hover:text-[#121212]"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة للمتجر</span>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
