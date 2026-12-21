import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import AdminLayout from '../components/admin/AdminLayout';
import StatsOverview from '../components/admin/StatsOverview';
import OrdersTable from '../components/admin/OrdersTable';
import OrderReviewModal from '../components/admin/OrderReviewModal';
import ProductsManager from '../components/admin/ProductsManager';
import CategoriesManager from '../components/admin/CategoriesManager';
import ShippingAndCoupons from '../components/admin/ShippingAndCoupons';
import PaymentSettings from '../components/admin/PaymentSettings';
import ActivityLog from '../components/admin/ActivityLog';
import { useStore } from '../context/StoreContext';

export default function AdminDashboardPage() {
  const {
    isAdmin,
    logoutAdmin,
    orders,
    approveOrder,
    markOrderShipped,
    confirmOrderDelivery,
    rejectOrder,
    addToast,
  } = useStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [reviewingOrderId, setReviewingOrderId] = useState(null);

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'pending').length,
    [orders]
  );

  const reviewingOrder = useMemo(
    () => orders.find((o) => o.id === reviewingOrderId) || null,
    [orders, reviewingOrderId]
  );

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    logoutAdmin();
    addToast('تم تسجيل الخروج بنجاح', 'info');
    navigate('/admin/login');
  };

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      pendingOrdersCount={pendingOrdersCount}
      onLogout={handleLogout}
    >
      {activeTab === 'overview' && (
        <StatsOverview
          onGoToOrders={() => setActiveTab('orders')}
          onReviewOrder={(order) => setReviewingOrderId(order.id)}
        />
      )}

      {activeTab === 'orders' && (
        <OrdersTable onReviewOrder={(order) => setReviewingOrderId(order.id)} />
      )}

      {activeTab === 'products' && <ProductsManager />}
      {activeTab === 'categories' && <CategoriesManager />}
      {activeTab === 'shipping' && <ShippingAndCoupons />}
      {activeTab === 'payments' && <PaymentSettings />}
      {activeTab === 'activity' && <ActivityLog />}

      <OrderReviewModal
        order={reviewingOrder}
        onClose={() => setReviewingOrderId(null)}
        onApprove={(id) => {
          approveOrder(id);
          addToast('تم تأكيد الطلب وخصم المخزون تلقائياً');
        }}
        onMarkShipped={(id) => {
          markOrderShipped(id);
          addToast('تم تحديث حالة الطلب إلى تم الشحن');
        }}
        onConfirmDelivery={(id) => {
          confirmOrderDelivery(id, { actor: 'Super Admin' });
          addToast('تم تأكيد استلام الطلب بنجاح');
        }}
        onReject={(id, reason) => {
          rejectOrder(id, reason);
          addToast('تم رفض الطلب وحفظ السبب للعميلة', 'info');
        }}
      />
    </AdminLayout>
  );
}
