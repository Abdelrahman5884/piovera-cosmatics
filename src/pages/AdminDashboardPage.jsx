import { useEffect, useMemo, useState } from 'react';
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
    refreshAdminData,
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

  useEffect(() => {
    if (isAdmin) {
      refreshAdminData().catch(() => {});
    }
  }, [isAdmin, refreshAdminData]);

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

  const handleLogout = async () => {
    await logoutAdmin();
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
        onApprove={async (id) => {
          try {
            await approveOrder(id);
            addToast('تم تأكيد الطلب وخصم المخزون تلقائياً');
          } catch (err) {
            addToast(err?.message || 'تعذر تأكيد الطلب', 'error');
          }
        }}
        onMarkShipped={async (id) => {
          try {
            await markOrderShipped(id);
            addToast('تم تحديث حالة الطلب إلى تم الشحن');
          } catch (err) {
            addToast(err?.message || 'تعذر تحديث حالة الشحن', 'error');
          }
        }}
        onConfirmDelivery={async (id) => {
          try {
            await confirmOrderDelivery(id, { actor: 'Super Admin', isAdmin: true });
            addToast('تم تأكيد استلام الطلب بنجاح');
          } catch (err) {
            addToast(err?.message || 'تعذر تأكيد الاستلام', 'error');
          }
        }}
        onReject={async (id, reason) => {
          try {
            await rejectOrder(id, reason);
            addToast('تم رفض الطلب وحفظ السبب للعميلة', 'info');
          } catch (err) {
            addToast(err?.message || 'تعذر رفض الطلب', 'error');
          }
        }}
      />
    </AdminLayout>
  );
}
