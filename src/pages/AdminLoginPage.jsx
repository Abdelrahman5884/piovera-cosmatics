import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight, AlertCircle, KeyRound } from 'lucide-react';
import pioveraLogoLight from '../assets/piovera-logo-light.png';
import Button from '../components/common/Button';
import { DEMO_ADMIN_CREDENTIALS, useStore } from '../context/StoreContext';
import { LUXURY_EASE } from '../utils/formatters';

export default function AdminLoginPage() {
  const { isAdmin, loginAdmin, addToast } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState(DEMO_ADMIN_CREDENTIALS.email);
  const [password, setPassword] = useState(DEMO_ADMIN_CREDENTIALS.password);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await loginAdmin(email, password);
      if (!result?.ok) {
        setError(result?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
        return;
      }
      addToast('مرحباً بك في لوحة تحكم Piovera');
      navigate('/admin', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B1622] via-[#102031] to-[#0B1622] flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: LUXURY_EASE }}
        className="w-full max-w-md rounded-3xl bg-[#F6FAFD] border border-[#00B2E3]/35 overflow-hidden shadow-2xl"
      >
        {/* Crisp White Brand Banner Matching Bottle Identity */}
        <div className="bg-gradient-to-b from-white to-[#EEF7FB] px-6 py-7 text-center border-b border-[#CBE8F5]">
          <img
            src={pioveraLogoLight}
            alt="Piovera"
            className="h-32 w-auto mx-auto object-contain drop-shadow-[0_6px_18px_rgba(0,178,227,0.16)]"
          />
          <p className="mt-3 text-xs font-extrabold text-[#008BB8] tracking-wide">
            بوابة إدارة Super Admin
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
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
                  className="w-full rounded-xl border border-[#D4E6F0] bg-white pr-10 pl-3.5 py-3 text-sm text-right text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">كلمة المرور</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#D4E6F0] bg-white pr-10 pl-3.5 py-3 text-sm text-right text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] p-3 text-xs font-bold text-[#991B1B] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" variant="gold" size="lg" disabled={submitting} className="w-full min-h-[48px]">
              {submitting ? 'جاري التحقق...' : 'تسجيل الدخول'}
            </Button>
          </form>

          <div className="mt-5 rounded-2xl bg-[#E6F7FC] border border-[#B6E6F6] p-3.5 text-xs text-[#334155] space-y-1">
            <p className="font-extrabold text-[#007CA3] flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              <span>بيانات الدخول التجريبية</span>
            </p>
            <p>
              البريد:{' '}
              <code dir="ltr" className="font-extrabold text-[#111111]">
                {DEMO_ADMIN_CREDENTIALS.email}
              </code>
            </p>
            <p>
              كلمة المرور:{' '}
              <code dir="ltr" className="font-extrabold text-[#111111]">
                {DEMO_ADMIN_CREDENTIALS.password}
              </code>
            </p>
          </div>

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] hover:text-[#008BB8]"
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
