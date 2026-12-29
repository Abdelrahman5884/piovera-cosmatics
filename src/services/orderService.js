import { SEED_ORDERS } from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { storage, generateId } from './storage';
import { productService } from './productService';
import { couponService } from './couponService';
import { activityLogService } from './activityLogService';
import { reviewService } from './reviewService';
import { getCurrentLang } from '../i18n/langState';
import {
  generateRandomConfirmationCode,
  getOrderConfirmationCode,
  parseOrderBarcodePayload,
} from '../utils/barcodeGenerator';

const KEY = 'orders';
const MY_ORDERS_KEY = 'my_order_ids';
const MY_PHONES_KEY = 'my_customer_phones';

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

function normalizePhoneDigits(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('20') && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  return digits.length >= 10 ? digits : '';
}

function rememberMyOrder(order) {
  if (!order) return;
  const myIds = storage.get(MY_ORDERS_KEY, []);
  const orderCode = String(order.orderCode || '').trim().toUpperCase();
  const keys = [orderCode, order.id].filter(Boolean);
  const merged = [...new Set([...keys, ...myIds])].slice(0, 100);
  storage.set(MY_ORDERS_KEY, merged);

  const phone = normalizePhoneDigits(order.customer?.phone);
  if (phone) {
    const myPhones = storage.get(MY_PHONES_KEY, []);
    const mergedPhones = [...new Set([phone, ...myPhones])].slice(0, 10);
    storage.set(MY_PHONES_KEY, mergedPhones);
  }
}

function rememberMyOrders(list = []) {
  if (!Array.isArray(list) || list.length === 0) return;
  list.forEach(rememberMyOrder);
}

function getSavedOrderCodes() {
  const raw = storage.get(MY_ORDERS_KEY, []);
  return [...new Set(
    raw
      .map((item) => String(item || '').trim().toUpperCase())
      .filter((code) => /^PV-\d+$/i.test(code))
  )].slice(0, 50);
}

function getSavedPhones() {
  const raw = storage.get(MY_PHONES_KEY, []);
  return [...new Set(raw.map(normalizePhoneDigits).filter(Boolean))].slice(0, 10);
}

export const orderService = {
  getAll() {
    const list = storage.get(KEY, SEED_ORDERS);
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getMyOrderIds() {
    return storage.get(MY_ORDERS_KEY, []);
  },

  getMyOrderCodes() {
    return getSavedOrderCodes();
  },

  getMyPhones() {
    return getSavedPhones();
  },

  async fetchAdmin(filters = {}) {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/orders', { auth: true, query: filters });
      return res.data || [];
    }
    return this.getAll();
  },

  async track(query = '', status = 'all') {
    const clean = String(query || '').trim();

    if (isApiEnabled()) {
      if (clean) {
        const res = await apiClient.get('/store/orders/track', {
          query: { q: clean, status },
        });
        const list = res.data || [];
        rememberMyOrders(list);
        return list;
      }

      const savedCodes = getSavedOrderCodes();
      const savedPhones = getSavedPhones();
      if (savedCodes.length === 0 && savedPhones.length === 0) {
        return [];
      }

      const res = await apiClient.get('/store/orders/track', {
        query: {
          ...(savedCodes.length > 0 ? { codes: savedCodes.join(',') } : {}),
          ...(savedPhones.length > 0 ? { phones: savedPhones.join(',') } : {}),
          status,
        },
      });
      const list = res.data || [];
      rememberMyOrders(list);
      return list;
    }

    const savedCodes = new Set(getSavedOrderCodes());
    const savedPhones = new Set(getSavedPhones());
    const parsedQuery = parseOrderBarcodePayload(clean);
    const upperClean = (parsedQuery.orderCode || clean).toUpperCase();
    const cleanPhone = normalizePhoneDigits(clean);

    return this.getAll().filter((o) => {
      if (status !== 'all' && o.status !== status) return false;
      const codeUpper = String(o.orderCode || '').toUpperCase();
      const p1 = normalizePhoneDigits(o.customer?.phone);
      const p2 = normalizePhoneDigits(o.customer?.backupPhone);

      if (clean) {
        return (
          codeUpper === upperClean ||
          (cleanPhone !== '' && (p1 === cleanPhone || p2 === cleanPhone))
        );
      }

      if (savedCodes.size === 0 && savedPhones.size === 0) return false;
      return (
        savedCodes.has(codeUpper) ||
        (p1 !== '' && savedPhones.has(p1)) ||
        (p2 !== '' && savedPhones.has(p2))
      );
    });
  },

  async create(payload) {
    if (isApiEnabled()) {
      const res = await apiClient.post('/store/orders', payload);
      const created = res.data;
      rememberMyOrder(created);
      if (created?.customerReview) {
        reviewService.rememberReviewToken(created.customerReview);
      }
      return created;
    }

    const list = this.getAll();
    const { review: reviewPayload, ...restPayload } = payload || {};
    const order = {
      id: generateId('ord'),
      orderCode: nextOrderCode(list),
      deliveryConfirmationCode: generateRandomConfirmationCode(),
      createdAt: new Date().toISOString(),
      status: 'pending',
      rejectionReason: '',
      deliveredAt: '',
      deliveryNote: '',
      deliveryRating: 0,
      ...restPayload,
    };
    const updated = [order, ...list];
    storage.set(KEY, updated);
    rememberMyOrder(order);

    if (reviewPayload?.text && String(reviewPayload.text).trim().length >= 2) {
      const createdReview = reviewService.createFromLocalOrder(
        order,
        reviewPayload.text,
        reviewPayload.rating ?? 5
      );
      if (createdReview) {
        order.customerReview = createdReview;
      }
    }

    if (order.couponCode) {
      couponService.incrementUsage(order.couponCode);
    }
    return order;
  },

  async addItems(id, payload) {
    if (isApiEnabled()) {
      const res = await apiClient.post(
        `/store/orders/${encodeURIComponent(id)}/add-items`,
        payload
      );
      const updated = res.data;
      rememberMyOrder(updated);
      return updated;
    }

    const list = this.getAll();
    const target = list.find((o) => o.id === id || o.orderCode === id);
    if (!target) {
      throw new Error('الطلب المطلوب غير موجود');
    }

    if (target.status !== 'pending' && target.status !== 'approved') {
      throw new Error(
        'يمكن إضافة منتجات فقط للطلبات التي ما زالت قيد المراجعة أو تم تأكيدها قبل الشحن'
      );
    }

    const incomingItems = Array.isArray(payload?.items) ? payload.items : [];
    if (incomingItems.length === 0) {
      throw new Error('يرجى اختيار منتج واحد على الأقل لإضافته للطلب');
    }

    const mergedItems = (target.items || []).map((i) => ({ ...i }));
    let addedSubtotal = 0;

    for (const newItem of incomingItems) {
      const qty = Math.max(1, Number(newItem.quantity) || 1);
      const price = Number(newItem.price) || 0;
      addedSubtotal += price * qty;

      const existing = mergedItems.find(
        (i) => String(i.id) === String(newItem.id) && Boolean(i.isBundle) === Boolean(newItem.isBundle)
      );
      if (existing) {
        existing.quantity = (Number(existing.quantity) || 0) + qty;
      } else {
        mergedItems.push({
          id: newItem.id,
          name: newItem.name,
          price,
          quantity: qty,
          image: newItem.image,
          isBundle: Boolean(newItem.isBundle),
          bundleProductIds: newItem.bundleProductIds || [],
        });
      }
    }

    const paymentMethod = payload?.payment?.method === 'vodafone_cash' ? 'vodafone_cash' : 'instapay';
    const itemsSummary = incomingItems.map((i) => `${i.name} × ${i.quantity}`).join('، ');
    const newAddonPayment = {
      id: generateId('pay'),
      method: paymentMethod,
      methodLabel: paymentMethod === 'instapay' ? 'InstaPay' : 'Vodafone Cash',
      senderIdentifier: String(payload?.payment?.senderIdentifier || '').trim(),
      receiptImage: String(payload?.payment?.receiptImage || ''),
      receiptName: String(payload?.payment?.receiptName || 'receipt.png'),
      addedAmount: Math.round(addedSubtotal * 100) / 100,
      itemsSummary,
      addedAt: new Date().toISOString(),
    };

    const existingAdditional = Array.isArray(target.payment?.additionalPayments)
      ? target.payment.additionalPayments
      : [];
    const newSubtotal = Math.round(((Number(target.subtotal) || 0) + addedSubtotal) * 100) / 100;
    const newTotal = Math.max(
      0,
      Math.round((newSubtotal - (Number(target.discount) || 0) + (Number(target.shippingFee) || 0)) * 100) / 100
    );

    const updatedOrder = {
      ...target,
      items: mergedItems,
      subtotal: newSubtotal,
      total: newTotal,
      status: 'pending',
      rejectionReason: '',
      payment: {
        ...target.payment,
        additionalPayments: [...existingAdditional, newAddonPayment],
      },
    };

    storage.set(
      KEY,
      list.map((o) => (o.id === target.id ? updatedOrder : o))
    );

    activityLogService.log({
      entity: 'order',
      actor: target.customer?.fullName || 'العميلة',
      action: 'إضافة منتجات على الطلب',
      summary: `أضافت ${target.customer?.fullName || ''} (${itemsSummary}) على الطلب ${target.orderCode} بقيمة +${addedSubtotal.toLocaleString('ar-EG')} ج.م مع إيصال تحويل جديد`,
      oldValue: ORDER_STATUS_AR[target.status] || target.status,
      newValue: ORDER_STATUS_AR.pending,
    });

    return updatedOrder;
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

  async confirmDelivery(
    id,
    {
      rating = 5,
      note = '',
      actor = 'العميلة',
      isAdmin = false,
      confirmationCode = '',
      scannedCode = '',
      verificationMethod = '',
      phone = '',
    } = {}
  ) {
    if (isApiEnabled()) {
      if (isAdmin) {
        const res = await apiClient.patch(
          `/admin/orders/${encodeURIComponent(id)}/deliver`,
          { rating, note, actor },
          { auth: true }
        );
        return res.data;
      }

      const body = { rating, note, actor };
      if (confirmationCode) body.confirmationCode = String(confirmationCode).trim();
      if (scannedCode) body.scannedCode = String(scannedCode).trim();
      if (verificationMethod) body.verificationMethod = verificationMethod;
      if (phone) body.phone = String(phone).trim();

      const res = await apiClient.post(
        `/store/orders/${encodeURIComponent(id)}/confirm-delivery`,
        body
      );
      return res.data;
    }

    const list = this.getAll();
    const target = list.find((o) => o.id === id || o.orderCode === id);
    if (!target) return null;

    if (!isAdmin) {
      const isEn = getCurrentLang() === 'en';
      const rawInput = String(scannedCode || confirmationCode || '').trim();
      if (!rawInput) {
        throw new Error(
          isEn
            ? 'Please scan the invoice barcode or enter the delivery confirmation code'
            : 'يرجى مسح باركود الفاتورة أو إدخال كود تأكيد الاستلام'
        );
      }

      const parsed = parseOrderBarcodePayload(rawInput);
      const expectedOrderCode = String(target.orderCode || '').trim().toUpperCase();
      const expectedConfirmCode = getOrderConfirmationCode(target).toUpperCase();

      if (parsed.orderCode && parsed.orderCode !== expectedOrderCode) {
        throw new Error(
          isEn
            ? `This barcode belongs to order ${parsed.orderCode}, not ${expectedOrderCode}`
            : `هذا الباركود يخص الطلب ${parsed.orderCode} وليس هذا الطلب`
        );
      }

      const providedCode = String(parsed.confirmationCode || '').trim().toUpperCase();
      if (!providedCode || providedCode !== expectedConfirmCode) {
        throw new Error(
          isEn
            ? 'Invalid delivery confirmation code or barcode. Please check the invoice.'
            : 'كود تأكيد الاستلام أو الباركود غير صحيح، يرجى التأكد من الفاتورة'
        );
      }
    }

    const shouldDeduct = target.status === 'pending' || target.status === 'rejected';
    const now = new Date().toISOString();
    const cleanNote = String(note || '').trim();
    const resolvedConfirmCode = getOrderConfirmationCode(target);

    const updated = list.map((o) =>
      o.id === target.id
        ? {
            ...o,
            deliveryConfirmationCode: resolvedConfirmCode,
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

    const methodTag =
      verificationMethod === 'barcode_scan'
        ? ' [مسح الباركود]'
        : verificationMethod === 'manual_code'
          ? ' [كود التأكيد]'
          : '';

    activityLogService.log({
      entity: 'order',
      actor,
      action: 'تأكيد استلام الطلب',
      summary: `تم تأكيد استلام الطلب ${target.orderCode} (${target.customer.fullName})${methodTag}${
        cleanNote ? ` — "${cleanNote}"` : ''
      }`,
      oldValue: ORDER_STATUS_AR[target.status] || target.status,
      newValue: ORDER_STATUS_AR.delivered,
    });

    return updated.find((o) => o.id === target.id);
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
