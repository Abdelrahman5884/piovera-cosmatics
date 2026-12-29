import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import AdminLayout from '../components/admin/AdminLayout';
import StatsOverview from '../components/admin/StatsOverview';
import OrdersTable from '../components/admin/OrdersTable';
import OrderReviewModal from '../components/admin/OrderReviewModal';
import OrderInvoiceModal from '../components/admin/OrderInvoiceModal';
import ProductsManager from '../components/admin/ProductsManager';
import BundlesManager from '../components/admin/BundlesManager';
import CategoriesManager from '../components/admin/CategoriesManager';
import ReviewsManager from '../components/admin/ReviewsManager';
import ShippingAndCoupons from '../components/admin/ShippingAndCoupons';
import SettingsPage from '../components/admin/SettingsPage';
import ActivityLog from '../components/admin/ActivityLog';
import NotificationsPage from '../components/admin/NotificationsPage';
import OrderAlarmOverlay from '../components/admin/OrderAlarmOverlay';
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
    activeOrderAlarm,
    stopOrderAlarm,
    unmuteOrderAlarm,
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
    const orderParam = searchParams.get('order') || '';
    const ackParam = searchParams.get('ack');
    if (ackParam === '1') {
      stopOrderAlarm({ markRead: true, orderCode: orderParam });
      searchParams.delete('ack');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, stopOrderAlarm]);

  useEffect(() => {
    if (!pendingOpenOrderCode || orders.length === 0) return;
    const match = orders.find(
      (o) => String(o.orderCode).toLowerCase() === String(pendingOpenOrderCode).toLowerCase()
    );
    if (match) {
      setActiveTab('orders');
      setReviewingOrderId(match.id);
      stopOrderAlarm({ markRead: true, orderCode: match.orderCode });
      setPendingOpenOrderCode('');
      if (searchParams.has('order')) {
        searchParams.delete('order');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [pendingOpenOrderCode, orders, searchParams, setSearchParams, stopOrderAlarm]);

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
      onLogout={handleLogout}
    >
      {activeTab === 'overview' && (
        <StatsOverview onGoToOrders={() => setActiveTab('orders')} />
      )}

      {activeTab === 'orders' && (
        <OrdersTable
          onReviewOrder={(order) => {
            if (order?.orderCode) {
              stopOrderAlarm({ markRead: true, orderCode: order.orderCode });
            }
            setReviewingOrderId(order.id);
          }}
          onOpenInvoice={(order) => setInvoiceOrderId(order.id)}
        />
      )}

      {activeTab === 'products' && <ProductsManager />}
      {activeTab === 'bundles' && <BundlesManager />}
      {activeTab === 'categories' && <CategoriesManager />}
      {activeTab === 'reviews' && <ReviewsManager onOpenOrder={openOrderByCode} />}
      {activeTab === 'shipping' && <ShippingAndCoupons />}
      {activeTab === 'settings' && <SettingsPage />}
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
      <OrderAlarmOverlay
        alarm={activeOrderAlarm}
        onRespondOrder={(item) => {
          stopOrderAlarm({
            markRead: true,
            orderCode: item?.orderCode || '',
            id: item?.id || '',
          });
          if (item?.orderCode) {
            openOrderByCode(item.orderCode);
          }
        }}
        onSilence={() => {
          stopOrderAlarm({ markRead: true });
        }}
        onUnmuteAudio={unmuteOrderAlarm}
      />
    </AdminLayout>
  );
}
