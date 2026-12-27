import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import AdminLayout from '../components/admin/AdminLayout';
import StatsOverview from '../components/admin/StatsOverview';
import OrdersTable from '../components/admin/OrdersTable';
import OrderReviewModal from '../components/admin/OrderReviewModal';
import OrderInvoiceModal from '../components/admin/OrderInvoiceModal';
import ProductsManager from '../components/admin/ProductsManager';
import CategoriesManager from '../components/admin/CategoriesManager';
import ShippingAndCoupons from '../components/admin/ShippingAndCoupons';
import PaymentSettings from '../components/admin/PaymentSettings';
import ActivityLog from '../components/admin/ActivityLog';
import NotificationsPage from '../components/admin/NotificationsPage';
import ChangePasswordModal from '../components/admin/ChangePasswordModal';
import { useStore } from '../context/StoreContext';
import { IS_ADMIN_ONLY } from '../utils/appMode';

export default function AdminDashboardPage() {
  const {
    isAdmin,
    adminUser,
    logoutAdmin,
    refreshAdminData,
    orders,
    unreadNotificationsCount,
    approveOrder,
    markOrderShipped,
    confirmOrderDelivery,
    rejectOrder,
    addToast,
  } = useStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState('overview');
  const [reviewingOrderId, setReviewingOrderId] = useState(null);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [pendingOpenOrderCode, setPendingOpenOrderCode] = useState(() => searchParams.get('order') || '');

  useEffect(() => {
    if (isAdmin) {
      refreshAdminData().catch(() => {});
    }
  }, [isAdmin, refreshAdminData]);

  const openOrderByCode = useCallback(
    (orderCode) => {
      if (!orderCode) return;
      const match = orders.find(
        (o) => String(o.orderCode).toLowerCase() === String(orderCode).toLowerCase()
      );
      setActiveTab('orders');
      if (match) {
        setReviewingOrderId(match.id);
        setPendingOpenOrderCode('');
      } else {
        setPendingOpenOrderCode(orderCode);
      }
    },
    [orders]
  );

  useEffect(() => {
    if (!pendingOpenOrderCode || orders.length === 0) return;
    const match = orders.find(
      (o) => String(o.orderCode).toLowerCase() === String(pendingOpenOrderCode).toLowerCase()
    );
    if (match) {
      setActiveTab('orders');
      setReviewingOrderId(match.id);
      setPendingOpenOrderCode('');
      if (searchParams.has('order')) {
        searchParams.delete('order');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [pendingOpenOrderCode, orders, searchParams, setSearchParams]);

  useEffect(() => {
    const onOpenOrderEvent = (e) => {
      const code = e?.detail?.orderCode;
      if (code) openOrderByCode(code);
    };
    window.addEventListener('piovera:open-order', onOpenOrderEvent);
    return () => window.removeEventListener('piovera:open-order', onOpenOrderEvent);
  }, [openOrderByCode]);

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'pending').length,
    [orders]
  );

  const reviewingOrder = useMemo(
    () => orders.find((o) => o.id === reviewingOrderId) || null,
    [orders, reviewingOrderId]
  );

  const invoiceOrder = useMemo(
    () => orders.find((o) => o.id === invoiceOrderId) || null,
    [orders, invoiceOrderId]
  );

  const loginPath = IS_ADMIN_ONLY ? '/login' : '/admin/login';

  if (!isAdmin) {
    return <Navigate to={loginPath} replace />;
  }

  const handleLogout = async () => {
    await logoutAdmin();
    addToast('تم تسجيل الخروج بنجاح', 'info');
    navigate(loginPath);
  };

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      pendingOrdersCount={pendingOrdersCount}
      unreadNotificationsCount={unreadNotificationsCount}
      adminUser={adminUser}
      onOpenOrder={openOrderByCode}
      onOpenChangePassword={() => setChangePasswordOpen(true)}
      onLogout={handleLogout}
    >
      {activeTab === 'overview' && (
        <StatsOverview onGoToOrders={() => setActiveTab('orders')} />
      )}

      {activeTab === 'orders' && (
        <OrdersTable
          onReviewOrder={(order) => setReviewingOrderId(order.id)}
          onOpenInvoice={(order) => setInvoiceOrderId(order.id)}
        />
      )}

      {activeTab === 'products' && <ProductsManager />}
      {activeTab === 'categories' && <CategoriesManager />}
      {activeTab === 'shipping' && <ShippingAndCoupons />}
      {activeTab === 'payments' && <PaymentSettings />}
      {activeTab === 'notifications' && <NotificationsPage onOpenOrder={openOrderByCode} />}
      {activeTab === 'activity' && <ActivityLog />}

      <OrderReviewModal
        order={reviewingOrder}
        onClose={() => setReviewingOrderId(null)}
        onOpenInvoice={(order) => {
          setReviewingOrderId(null);
          setInvoiceOrderId(order.id);
        }}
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
      <OrderInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrderId(null)}
      />
      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />
    </AdminLayout>
  );
}
