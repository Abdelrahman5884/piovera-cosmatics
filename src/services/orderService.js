import { SEED_ORDERS } from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { storage, generateId } from './storage';
import { productService } from './productService';
import { couponService } from './couponService';
import { activityLogService } from './activityLogService';

const KEY = 'orders';
const MY_ORDERS_KEY = 'my_order_ids';

const ORDER_STATUS_AR = {
  pending: 'قيد المراجعة',
  approved: 'تم التأكيد',
  shipped: 'تم الشحن',
  delivered: 'تم الاستلام',
  rejected: 'مرفوض',
};

function nextOrderCode(orders) {
  const nums = orders
    .map((o) => {
      const m = /^PV-(\d+)$/i.exec(o.orderCode || '');
      return m ? parseInt(m[1], 10) : 1000;
    })
    .filter((n) => !Number.isNaN(n));
  const maxNum = nums.length ? Math.max(...nums) : 1000;
  return `PV-${maxNum + 1}`;
}

function rememberMyOrder(order) {
  const myIds = storage.get(MY_ORDERS_KEY, []);
  const keys = [order.id, order.orderCode].filter(Boolean);
  const merged = [...new Set([...keys, ...myIds])].slice(0, 80);
  storage.set(MY_ORDERS_KEY, merged);
}

export const orderService = {
  getAll() {
    const list = storage.get(KEY, SEED_ORDERS);
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getMyOrderIds() {
    return storage.get(MY_ORDERS_KEY, []);
  },

  async fetchAdmin(filters = {}) {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/orders', { auth: true, query: filters });
      return res.data || [];
    }
    return this.getAll();
  },

  async track(query = '', status = 'all') {
    if (isApiEnabled()) {
      const res = await apiClient.get('/store/orders/track', {
        query: { q: query, status },
      });
      return res.data || [];
    }

    const clean = String(query || '').trim().toLowerCase();
    const digitsOnly = clean.replace(/\D/g, '');
    return this.getAll().filter((o) => {
      if (status !== 'all' && o.status !== status) return false;
      if (!clean) return true;
      const codeMatch = o.orderCode.toLowerCase().includes(clean);
      const nameMatch = (o.customer.fullName || '').toLowerCase().includes(clean);
      const govMatch = (o.customer.governorate || '').toLowerCase().includes(clean);
      const phoneMatch =
        digitsOnly.length >= 3 &&
        (o.customer.phone.replace(/\D/g, '').includes(digitsOnly) ||
          (o.customer.backupPhone || '').replace(/\D/g, '').includes(digitsOnly));
      return codeMatch || nameMatch || govMatch || phoneMatch;
    });
  },

  async create(payload) {
    if (isApiEnabled()) {
      const res = await apiClient.post('/store/orders', payload);
      const created = res.data;
      rememberMyOrder(created);
      return created;
    }

    const list = this.getAll();
    const order = {
      id: generateId('ord'),
      orderCode: nextOrderCode(list),
      createdAt: new Date().toISOString(),
      status: 'pending',
      rejectionReason: '',
      deliveredAt: '',
      deliveryNote: '',
      deliveryRating: 0,
      ...payload,
    };
    const updated = [order, ...list];
    storage.set(KEY, updated);
    rememberMyOrder(order);

    if (order.couponCode) {
      couponService.incrementUsage(order.couponCode);
    }
    return order;
  },

  async approve(id) {
    if (isApiEnabled()) {
      const res = await apiClient.patch(`/admin/orders/${encodeURIComponent(id)}/approve`, {}, { auth: true });
      return res.data;
    }

    const list = this.getAll();
    const target = list.find((o) => o.id === id);
    if (!target) return null;

    const shouldDeduct =
      target.status !== 'approved' &&
      target.status !== 'shipped' &&
      target.status !== 'delivered';
    const updated = list.map((o) =>
      o.id === id ? { ...o, status: 'approved', rejectionReason: '' } : o
    );
    storage.set(KEY, updated);

    if (shouldDeduct) {
      productService.deductStock(target.items);
    }

    activityLogService.log({
      entity: 'order',
      action: 'تأكيد طلب',
      summary: `تمت الموافقة على الطلب ${target.orderCode} (${target.customer.fullName}) وخصم المخزون`,
      oldValue: ORDER_STATUS_AR[target.status] || target.status,
      newValue: ORDER_STATUS_AR.approved,
    });

    return updated.find((o) => o.id === id);
  },

  async markShipped(id) {
    if (isApiEnabled()) {
      const res = await apiClient.patch(`/admin/orders/${encodeURIComponent(id)}/ship`, {}, { auth: true });
      return res.data;
    }

    const list = this.getAll();
    const target = list.find((o) => o.id === id);
    if (!target) return null;

    const shouldDeduct = target.status === 'pending' || target.status === 'rejected';
    const updated = list.map((o) =>
      o.id === id ? { ...o, status: 'shipped', rejectionReason: '' } : o
    );
    storage.set(KEY, updated);

    if (shouldDeduct) {
      productService.deductStock(target.items);
    }

    activityLogService.log({
      entity: 'order',
      action: 'شحن طلب',
      summary: `تم تحديث حالة الطلب ${target.orderCode} إلى تم الشحن`,
      oldValue: ORDER_STATUS_AR[target.status] || target.status,
      newValue: ORDER_STATUS_AR.shipped,
    });

    return updated.find((o) => o.id === id);
  },

  async confirmDelivery(id, { rating = 5, note = '', actor = 'العميلة', isAdmin = false } = {}) {
    if (isApiEnabled()) {
      if (isAdmin) {
        const res = await apiClient.patch(
          `/admin/orders/${encodeURIComponent(id)}/deliver`,
          { rating, note, actor },
          { auth: true }
        );
        return res.data;
      }

      const res = await apiClient.post(
        `/store/orders/${encodeURIComponent(id)}/confirm-delivery`,
        { rating, note, actor }
      );
      return res.data;
    }

    const list = this.getAll();
    const target = list.find((o) => o.id === id);
    if (!target) return null;

    const shouldDeduct = target.status === 'pending' || target.status === 'rejected';
    const now = new Date().toISOString();
    const cleanNote = String(note || '').trim();

    const updated = list.map((o) =>
      o.id === id
        ? {
            ...o,
            status: 'delivered',
            rejectionReason: '',
            deliveredAt: now,
            deliveryRating: rating || 5,
            deliveryNote: cleanNote,
          }
        : o
    );
    storage.set(KEY, updated);

    if (shouldDeduct) {
      productService.deductStock(target.items);
    }

    activityLogService.log({
      entity: 'order',
      actor,
      action: 'تأكيد استلام الطلب',
      summary: `تم تأكيد استلام الطلب ${target.orderCode} (${target.customer.fullName})${
        cleanNote ? ` — "${cleanNote}"` : ''
      }`,
      oldValue: ORDER_STATUS_AR[target.status] || target.status,
      newValue: ORDER_STATUS_AR.delivered,
    });

    return updated.find((o) => o.id === id);
  },

  async refuseDelivery(id, { reason, phone = '', actor = 'العميلة (رفض عند الاستلام)' } = {}) {
    const cleanReason = String(reason || '').trim();
    if (isApiEnabled()) {
      const res = await apiClient.post(
        `/store/orders/${encodeURIComponent(id)}/refuse-delivery`,
        {
          reason: cleanReason,
          ...(phone ? { phone } : {}),
          actor,
        }
      );
      return res.data;
    }

    const list = this.getAll();
    const target = list.find((o) => o.id === id);
    if (!target) return null;

    const formattedReason = cleanReason.startsWith('رفض عند الاستلام:')
      ? cleanReason
      : `رفض عند الاستلام: ${cleanReason}`;

    const updated = list.map((o) =>
      o.id === id ? { ...o, status: 'rejected', rejectionReason: formattedReason } : o
    );
    storage.set(KEY, updated);

    activityLogService.log({
      entity: 'order',
      actor,
      action: 'رفض الاستلام من العميلة',
      summary: `رفضت العميلة استلام الطلب ${target.orderCode} (${target.customer.fullName}): ${cleanReason}`,
      oldValue: ORDER_STATUS_AR[target.status] || target.status,
      newValue: ORDER_STATUS_AR.rejected,
    });

    return updated.find((o) => o.id === id);
  },

  async reject(id, reason) {
    if (isApiEnabled()) {
      const res = await apiClient.patch(
        `/admin/orders/${encodeURIComponent(id)}/reject`,
        { reason },
        { auth: true }
      );
      return res.data;
    }

    const list = this.getAll();
    const target = list.find((o) => o.id === id);
    if (!target) return null;

    const cleanReason = String(reason || '').trim();
    const updated = list.map((o) =>
      o.id === id ? { ...o, status: 'rejected', rejectionReason: cleanReason } : o
    );
    storage.set(KEY, updated);

    activityLogService.log({
      entity: 'order',
      action: 'رفض طلب',
      summary: `تم رفض الطلب ${target.orderCode}: ${cleanReason}`,
      oldValue: ORDER_STATUS_AR[target.status] || target.status,
      newValue: ORDER_STATUS_AR.rejected,
    });

    return updated.find((o) => o.id === id);
  },

  async exportApprovedCSV(orders = []) {
    if (isApiEnabled()) {
      const result = await apiClient.downloadFile('/admin/orders/export', {
        auth: true,
        fallbackFilename: `piovera-approved-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      });
      return result.count;
    }

    const exportList = orders.filter(
      (o) => o.status === 'approved' || o.status === 'shipped' || o.status === 'delivered'
    );
    const headers = [
      'كود الطلب',
      'التاريخ',
      'الحالة',
      'اسم العميلة',
      'رقم الهاتف',
      'هاتف احتياطي',
      'المحافظة',
      'المدينة / المنطقة',
      'العنوان التفصيلي',
      'المنتجات',
      'طريقة الدفع',
      'مرسل التحويل',
      'المجموع الفرعي',
      'الخصم',
      'الشحن',
      'الإجمالي (ج.م)',
      'ملاحظات',
    ];

    const statusAr = {
      approved: 'تم التأكيد',
      shipped: 'تم الشحن',
      delivered: 'تم الاستلام',
    };

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = exportList.map((o) => [
      o.orderCode,
      new Date(o.createdAt).toLocaleString('ar-EG'),
      statusAr[o.status] || o.status,
      o.customer.fullName,
      o.customer.phone,
      o.customer.backupPhone || '-',
      o.customer.governorate,
      o.customer.city,
      o.customer.address,
      o.items.map((i) => `${i.name} × ${i.quantity}`).join(' | '),
      o.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash',
      o.payment.senderIdentifier,
      o.subtotal,
      o.discount,
      o.shippingFee,
      o.total,
      o.customer.notes || '-',
    ]);

    const csvContent =
      '\uFEFF' + [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `piovera-approved-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return exportList.length;
  },
};
