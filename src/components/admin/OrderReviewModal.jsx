import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Truck,
  XCircle,
  ZoomIn,
  X,
  User,
  Phone,
  MapPin,
  CreditCard,
  AlertCircle,
} from 'lucide-react';
import Modal from '../common/Modal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import {
  formatCurrency,
  formatDateTime,
  LUXURY_EASE,
  ORDER_STATUS_META,
} from '../../utils/formatters';

export default function OrderReviewModal({
  order,
  onClose,
  onApprove,
  onMarkShipped,
  onReject,
}) {
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!order) return null;

  const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;

  const handleConfirmReject = () => {
    if (rejectionReason.trim().length < 6) {
      setRejectError('يرجى كتابة سبب واضح للرفض (يظهر للعميلة في صفحة التتبع)');
      return;
    }
    onReject(order.id, rejectionReason.trim());
    setRejectMode(false);
    setRejectionReason('');
    setRejectError('');
    onClose();
  };

  return (
    <>
      <Modal
        isOpen={Boolean(order)}
        onClose={onClose}
        maxWidth="max-w-4xl"
        title={`مراجعة الطلب ${order.orderCode}`}
        subtitle={`تاريخ الإنشاء: ${formatDateTime(order.createdAt)}`}
      >
        <div className="p-5 sm:p-7 space-y-6">
          {/* Status Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F4EFE6] border border-[#E5DACB] p-4">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-bold text-[#7C6A5F]">الحالة الحالية:</span>
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
              <Badge tone="sand">
                {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
              </Badge>
            </div>
            <div className="text-left">
              <span className="text-xs text-[#7C6A5F] ml-2">الإجمالي:</span>
              <span className="text-xl font-extrabold text-[#93703D]">
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-6">
            {/* Left/Main: Customer + Items */}
            <div className="md:col-span-7 space-y-5">
              {/* Customer Details */}
              <div className="rounded-2xl bg-white border border-[#EAE0D2] p-4 space-y-2.5 text-sm">
                <h4 className="text-xs font-extrabold text-[#93703D] uppercase tracking-wider">
                  بيانات العميلة والشحن
                </h4>
                <p className="flex items-center gap-2 font-bold text-[#2A1F1A]">
                  <User className="w-4 h-4 text-[#93703D]" />
                  <span>{order.customer.fullName}</span>
                </p>
                <p className="flex items-center gap-2 text-[#4A3931]">
                  <Phone className="w-4 h-4 text-[#93703D]" />
                  <span dir="ltr">{order.customer.phone}</span>
                  {order.customer.backupPhone && (
                    <span className="text-xs text-[#7C6A5F]" dir="ltr">
                      (احتياطي: {order.customer.backupPhone})
                    </span>
                  )}
                </p>
                <p className="flex items-start gap-2 text-[#4A3931]">
                  <MapPin className="w-4 h-4 text-[#93703D] shrink-0 mt-0.5" />
                  <span>
                    <strong>{order.customer.governorate}</strong> — {order.customer.city}،{' '}
                    {order.customer.address}
                  </span>
                </p>
                {order.customer.notes && (
                  <p className="rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs text-[#6E5C52] border border-[#EFE6DA]">
                    <strong>ملاحظة:</strong> {order.customer.notes}
                  </p>
                )}
              </div>

              {/* Ordered Items */}
              <div className="rounded-2xl bg-white border border-[#EAE0D2] p-4 space-y-3">
                <h4 className="text-xs font-extrabold text-[#93703D]">المنتجات المطلوبة</h4>
                <div className="space-y-2.5">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 text-sm pb-2.5 border-b border-[#F2EAE0] last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-11 h-11 rounded-xl object-cover bg-[#F4EFE6] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#2A1F1A] truncate">{item.name}</p>
                          <p className="text-xs text-[#7C6A5F]">
                            {formatCurrency(item.price)} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-extrabold text-[#2A1F1A] shrink-0">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="pt-3 border-t border-[#EAE0D2] space-y-1.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-[#6E5C52]">
                    <span>المجموع الفرعي</span>
                    <span>{formatCurrency(order.subtotal)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-[#3B593B]">
                      <span>الخصم ({order.couponCode || 'كوبون'})</span>
                      <span>- {formatCurrency(order.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6E5C52]">
                    <span>مصاريف الشحن</span>
                    <span>
                      {order.shippingFee === 0 ? 'مجاني' : formatCurrency(order.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-extrabold text-[#2A1F1A] text-base pt-1.5 border-t border-[#F2EAE0]">
                    <span>الإجمالي النهائي</span>
                    <span className="text-[#93703D]">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Payment Receipt with Click-to-Zoom */}
            <div className="md:col-span-5 space-y-3">
              <div className="rounded-2xl bg-white border border-[#EAE0D2] p-4 space-y-3">
                <h4 className="text-xs font-extrabold text-[#93703D] flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  <span>إيصال التحويل البنكي / المحفظة</span>
                </h4>

                <div className="text-xs bg-[#FAF7F2] rounded-xl p-3 border border-[#EAE0D2] space-y-1">
                  <p className="text-[#7C6A5F]">الطريقة: <strong className="text-[#2A1F1A]">{order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}</strong></p>
                  <p className="text-[#7C6A5F]">
                    مرسل التحويل:{' '}
                    <strong className="text-[#2A1F1A]" dir="ltr">
                      {order.payment.senderIdentifier}
                    </strong>
                  </p>
                </div>

                {order.payment.receiptImage ? (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="group relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-[#DDD0BC] bg-[#F4EFE6] block focus:outline-none"
                  >
                    <img
                      src={order.payment.receiptImage}
                      alt="إيصال الدفع"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-103"
                    />
                    <div className="absolute inset-0 bg-[#2A1F1A]/0 group-hover:bg-[#2A1F1A]/30 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 rounded-full bg-white/95 text-[#2A1F1A] px-3.5 py-2 text-xs font-bold shadow-lg">
                        <ZoomIn className="w-4 h-4 text-[#93703D]" />
                        <span>اضغطي للتكبير</span>
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#DDD0BC] p-8 text-center text-xs text-[#8C7A6E]">
                    لا توجد صورة إيصال مرفقة
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Existing Rejection Reason if rejected */}
          {order.status === 'rejected' && order.rejectionReason && (
            <div className="rounded-2xl bg-[#FCEAEA] border border-[#F2C4C4] p-4 text-sm text-[#7A2A2A]">
              <strong>سبب الرفض المسجّل:</strong> {order.rejectionReason}
            </div>
          )}

          {/* Rejection Form */}
          <AnimatePresence>
            {rejectMode && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl bg-[#FCEAEA]/70 border border-[#F2C4C4] p-4 space-y-3">
                  <label className="block text-xs font-extrabold text-[#8E2F2F]">
                    اكتبي سبب الرفض (سيظهر للعميلة عند تتبع الطلب) *
                  </label>
                  <textarea
                    rows={2}
                    value={rejectionReason}
                    onChange={(e) => {
                      setRejectionReason(e.target.value);
                      setRejectError('');
                    }}
                    placeholder="مثال: الإيصال غير واضح أو المبلغ المحوّل لا يطابق إجمالي الطلب..."
                    className="w-full rounded-xl border border-[#E5B4B4] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A63A3A]/35"
                  />
                  {rejectError && (
                    <p className="text-xs text-[#A63A3A] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {rejectError}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <Button variant="danger" size="sm" onClick={handleConfirmReject}>
                      تأكيد الرفض
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setRejectMode(false);
                        setRejectError('');
                      }}
                    >
                      إلغاء
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-[#EAE0D2] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {order.status !== 'approved' && order.status !== 'shipped' && (
                <Button
                  variant="sage"
                  onClick={() => {
                    onApprove(order.id);
                    onClose();
                  }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>موافقة وتأكيد الطلب (وخصم المخزون)</span>
                </Button>
              )}

              {order.status !== 'shipped' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    onMarkShipped(order.id);
                    onClose();
                  }}
                >
                  <Truck className="w-4 h-4 text-[#D4B483]" />
                  <span>تحديد كـ تم الشحن</span>
                </Button>
              )}

              {order.status !== 'rejected' && !rejectMode && (
                <Button variant="danger" onClick={() => setRejectMode(true)}>
                  <XCircle className="w-4 h-4" />
                  <span>رفض الطلب</span>
                </Button>
              )}
            </div>

            <Button variant="secondary" onClick={onClose}>
              إغلاق
            </Button>
          </div>
        </div>
      </Modal>

      {/* Smooth Receipt Image Lightbox */}
      <AnimatePresence>
        {lightboxOpen && order.payment.receiptImage && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/82 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.28, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 max-w-2xl max-h-[90vh] w-full flex flex-col items-center"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="self-end mb-2 rounded-full bg-white/15 hover:bg-white/25 text-white p-2 transition-colors"
                aria-label="إغلاق المعاينة"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={order.payment.receiptImage}
                alt="معاينة مكبرة لإيصال التحويل"
                className="max-h-[82vh] w-auto rounded-2xl shadow-2xl border border-white/15 bg-white"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
