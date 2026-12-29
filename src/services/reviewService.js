import { SEED_REVIEWS } from '../data/seedData';
import { apiClient, isApiEnabled } from './apiClient';
import { storage, generateId } from './storage';
import { activityLogService } from './activityLogService';

const KEY = 'reviews';
const TOKENS_KEY = 'my_review_tokens';

function normalizePhoneDigits(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('20') && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  return digits.length >= 10 ? digits : '';
}

function readTokenMap() {
  const map = storage.get(TOKENS_KEY, {});
  return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
}

function formatLocation(governorate, city) {
  const gov = String(governorate || '').trim();
  const area = String(city || '').trim();
  if (gov && area && gov.toLowerCase() !== area.toLowerCase()) {
    return `${gov} — ${area}`;
  }
  return gov || area;
}

export const reviewService = {
  getAllLocal() {
    const list = storage.get(KEY, SEED_REVIEWS);
    return Array.isArray(list) ? list : SEED_REVIEWS;
  },

  rememberReviewToken(review) {
    if (!review || !review.id || !review.editToken) return;
    const map = readTokenMap();
    map[String(review.id)] = {
      editToken: String(review.editToken),
      orderCode: String(review.orderCode || ''),
    };
    storage.set(TOKENS_KEY, map);
  },

  forgetReviewToken(reviewId) {
    if (!reviewId) return;
    const map = readTokenMap();
    if (map[String(reviewId)]) {
      delete map[String(reviewId)];
      storage.set(TOKENS_KEY, map);
    }
  },

  getTokenForReview(reviewId) {
    if (!reviewId) return '';
    const map = readTokenMap();
    return map[String(reviewId)]?.editToken || '';
  },

  getTokenForOrderCode(orderCode) {
    const upper = String(orderCode || '').trim().toUpperCase();
    if (!upper) return null;
    const map = readTokenMap();
    for (const [id, entry] of Object.entries(map)) {
      if (String(entry?.orderCode || '').trim().toUpperCase() === upper) {
        return { reviewId: id, editToken: entry.editToken };
      }
    }
    return null;
  },

  canEditLocally(review) {
    if (!review || !review.id) return false;
    return Boolean(this.getTokenForReview(review.id));
  },

  async fetchPublic() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/store/reviews');
      return res.data || [];
    }
    return this.getAllLocal().filter((r) => r.isApproved !== false);
  },

  async fetchAdmin() {
    if (isApiEnabled()) {
      const res = await apiClient.get('/admin/reviews', { auth: true });
      return res.data || [];
    }
    return this.getAllLocal();
  },

  createFromLocalOrder(order, text, rating = 5) {
    const cleanText = String(text || '').trim();
    if (cleanText.length < 2 || !order) return null;

    const list = this.getAllLocal();
    const editToken = generateId('revtok') + Math.random().toString(36).slice(2, 10);
    const firstItem = order.items?.[0];
    const now = new Date().toISOString();

    const review = {
      id: generateId('rev'),
      productId: firstItem?.id || null,
      orderId: order.id,
      orderCode: order.orderCode,
      isOrderReview: true,
      name: order.customer?.fullName || 'عميلة PIOVERA',
      customerPhone: normalizePhoneDigits(order.customer?.phone),
      city: formatLocation(order.customer?.governorate, order.customer?.city),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      product: firstItem?.name || 'مجموعة GO SMOOTH',
      text: cleanText,
      verified: true,
      isApproved: true,
      date: 'الآن',
      createdAt: now,
      updatedAt: now,
      editToken,
    };

    const updated = [review, ...list.filter((r) => r.orderCode !== order.orderCode)];
    storage.set(KEY, updated);
    this.rememberReviewToken(review);

    activityLogService.log({
      entity: 'review',
      actor: review.name,
      action: 'تقييم من طلب مدفوع',
      summary: `نشرت "${review.name}" تعليقاً للطلب ${order.orderCode}`,
    });

    return review;
  },

  async upsertOrderReview(
    orderIdentifier,
    { text, rating = 5, phone = '', editToken = '', order = null } = {}
  ) {
    const cleanText = String(text || '').trim();
    const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));

    if (isApiEnabled()) {
      const savedEntry = this.getTokenForOrderCode(orderIdentifier);
      const resolvedToken = editToken || savedEntry?.editToken || '';
      const res = await apiClient.post(
        `/store/orders/${encodeURIComponent(orderIdentifier)}/review`,
        {
          text: cleanText,
          rating: safeRating,
          ...(resolvedToken ? { editToken: resolvedToken } : {}),
          ...(phone ? { phone: String(phone).trim() } : {}),
        }
      );
      const saved = res.data;
      this.rememberReviewToken(saved);
      return saved;
    }

    const list = this.getAllLocal();
    const upperCode = String(order?.orderCode || orderIdentifier || '').trim().toUpperCase();
    const existing = list.find(
      (r) =>
        String(r.orderCode || '').toUpperCase() === upperCode ||
        (order?.id && String(r.orderId || '') === String(order.id))
    );

    if (existing) {
      const nextToken = existing.editToken || generateId('revtok');
      const updatedReview = {
        ...existing,
        text: cleanText,
        rating: safeRating,
        isApproved: true,
        updatedAt: new Date().toISOString(),
        editToken: nextToken,
      };
      const nextList = list.map((r) => (r.id === existing.id ? updatedReview : r));
      storage.set(KEY, nextList);
      this.rememberReviewToken(updatedReview);
      return updatedReview;
    }

    const targetOrder = order || {
      id: orderIdentifier,
      orderCode: upperCode,
      customer: { fullName: 'عميلة PIOVERA', phone, governorate: '', city: '' },
      items: [],
    };
    return this.createFromLocalOrder(targetOrder, cleanText, safeRating);
  },

  async updateCustomerReview(
    reviewId,
    { text, rating = 5, editToken = '', orderCode = '', phone = '' } = {}
  ) {
    const cleanText = String(text || '').trim();
    const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
    const resolvedToken = editToken || this.getTokenForReview(reviewId);

    if (isApiEnabled()) {
      const res = await apiClient.put(`/store/reviews/${encodeURIComponent(reviewId)}`, {
        text: cleanText,
        rating: safeRating,
        ...(resolvedToken ? { editToken: resolvedToken } : {}),
        ...(orderCode ? { orderCode: String(orderCode).trim().toUpperCase() } : {}),
        ...(phone ? { phone: String(phone).trim() } : {}),
      });
      const updated = res.data;
      this.rememberReviewToken(updated);
      return updated;
    }

    const list = this.getAllLocal();
    const target = list.find((r) => String(r.id) === String(reviewId));
    if (!target) {
      throw new Error('التعليق المطلوب غير موجود أو تم حذفه');
    }

    const tokenMatches = resolvedToken && target.editToken && resolvedToken === target.editToken;
    const phoneMatches =
      phone &&
      normalizePhoneDigits(phone) !== '' &&
      normalizePhoneDigits(phone) === normalizePhoneDigits(target.customerPhone);

    if (!tokenMatches && !phoneMatches) {
      throw new Error('غير مصرح بتعديل هذا التعليق');
    }

    const updatedReview = {
      ...target,
      text: cleanText,
      rating: safeRating,
      updatedAt: new Date().toISOString(),
    };
    storage.set(
      KEY,
      list.map((r) => (String(r.id) === String(reviewId) ? updatedReview : r))
    );
    this.rememberReviewToken(updatedReview);
    return updatedReview;
  },

  async lookupOrderReview(orderCode, phone) {
    const cleanCode = String(orderCode || '').trim().toUpperCase();
    const cleanPhone = String(phone || '').trim();

    if (isApiEnabled()) {
      const res = await apiClient.post('/store/reviews/lookup', {
        orderCode: cleanCode,
        phone: cleanPhone,
      });
      const data = res.data;
      if (data?.review) {
        this.rememberReviewToken(data.review);
      }
      return data;
    }

    const orders = storage.get('orders', []);
    const targetOrder = orders.find(
      (o) => String(o.orderCode || '').trim().toUpperCase() === cleanCode
    );
    if (!targetOrder) {
      throw new Error('لم يتم العثور على طلب بهذا الكود');
    }

    const normInput = normalizePhoneDigits(cleanPhone);
    const normPrimary = normalizePhoneDigits(targetOrder.customer?.phone);
    const normBackup = normalizePhoneDigits(targetOrder.customer?.backupPhone);
    if (!normInput || (normInput !== normPrimary && normInput !== normBackup)) {
      throw new Error('رقم الموبايل لا يطابق بيانات هذا الطلب');
    }
    if (targetOrder.status === 'rejected') {
      throw new Error('هذا الطلب مرفوض ولا يمكن إضافة تقييم له');
    }

    const list = this.getAllLocal();
    const existing = list.find(
      (r) => String(r.orderCode || '').trim().toUpperCase() === cleanCode
    );
    if (existing) {
      this.rememberReviewToken(existing);
    }

    return {
      order: {
        id: targetOrder.id,
        orderCode: targetOrder.orderCode,
        customerName: targetOrder.customer?.fullName || '',
        city: targetOrder.customer?.city || '',
        governorate: targetOrder.customer?.governorate || '',
      },
      review: existing || null,
    };
  },

  async updateAdmin(id, patch) {
    if (isApiEnabled()) {
      const res = await apiClient.put(`/admin/reviews/${encodeURIComponent(id)}`, patch, {
        auth: true,
      });
      return res.data;
    }

    const list = this.getAllLocal();
    const target = list.find((r) => String(r.id) === String(id));
    if (!target) return null;

    const updated = {
      ...target,
      ...(patch.text !== undefined ? { text: patch.text } : {}),
      ...(patch.rating !== undefined ? { rating: patch.rating } : {}),
      ...(patch.is_approved !== undefined ? { isApproved: Boolean(patch.is_approved) } : {}),
      ...(patch.isApproved !== undefined ? { isApproved: Boolean(patch.isApproved) } : {}),
      updatedAt: new Date().toISOString(),
    };
    storage.set(
      KEY,
      list.map((r) => (String(r.id) === String(id) ? updated : r))
    );
    activityLogService.log({
      entity: 'review',
      action: 'تحديث تقييم',
      summary: `تم تعديل تقييم "${target.name}"`,
    });
    return updated;
  },

  async deleteAdmin(id) {
    if (isApiEnabled()) {
      await apiClient.delete(`/admin/reviews/${encodeURIComponent(id)}`, { auth: true });
      this.forgetReviewToken(id);
      return;
    }

    const list = this.getAllLocal();
    const target = list.find((r) => String(r.id) === String(id));
    storage.set(
      KEY,
      list.filter((r) => String(r.id) !== String(id))
    );
    this.forgetReviewToken(id);

    if (target) {
      activityLogService.log({
        entity: 'review',
        action: 'حذف تقييم',
        summary: `تم حذف تقييم "${target.name}"`,
      });
    }
  },
};
