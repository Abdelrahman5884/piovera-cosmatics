import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { StoreProvider } from './context/StoreContext';
import { CartProvider } from './context/CartContext';
import ToastContainer from './components/common/Toast';

const HomePage =
  import.meta.env.VITE_APP_MODE === 'admin'
    ? null
    : lazy(() => import('./pages/HomePage'));
const TrackOrderPage =
  import.meta.env.VITE_APP_MODE === 'admin'
    ? null
    : lazy(() => import('./pages/TrackOrderPage'));
const AdminLoginPage =
  import.meta.env.VITE_APP_MODE === 'admin' || import.meta.env.VITE_APP_MODE === 'all'
    ? lazy(() => import('./pages/AdminLoginPage'))
    : null;
const AdminDashboardPage =
  import.meta.env.VITE_APP_MODE === 'admin' || import.meta.env.VITE_APP_MODE === 'all'
    ? lazy(() => import('./pages/AdminDashboardPage'))
    : null;

function PageLoader() {
  const { dict } = useLanguage();
  return (
    <div className="min-h-screen bg-[#F6FAFD] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-[#C6DFEC] border-t-[#00B2E3] animate-spin" />
        <span className="text-xs font-semibold text-[#64748B]">{dict.meta.loading}</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <StoreProvider>
          <CartProvider>
            <BrowserRouter>
              <Suspense fallback={<PageLoader />}>
                {import.meta.env.VITE_APP_MODE === 'admin' ? (
                  <Routes>
                    <Route path="/login" element={<AdminLoginPage />} />
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="/" element={<AdminDashboardPage />} />
                    <Route path="/admin" element={<AdminDashboardPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                ) : import.meta.env.VITE_APP_MODE === 'all' ? (
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/track" element={<TrackOrderPage />} />
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="/admin" element={<AdminDashboardPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                ) : (
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/track" element={<TrackOrderPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                )}
              </Suspense>
              <ToastContainer />
            </BrowserRouter>
          </CartProvider>
        </StoreProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
