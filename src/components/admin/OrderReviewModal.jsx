import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Truck,
  PackageCheck,
  XCircle,
  ZoomIn,
  X,
  User,
  Phone,
  MapPin,
  CreditCard,
  AlertCircle,
  Printer,
  ScanBarcode,
  Copy,
  Check,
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
import { getOrderConfirmationCode } from '../../utils/barcodeGenerator';

export default function OrderReviewModal({
  order,
  onClose,
  onOpenInvoice,
  onApprove,
  onMarkShipped,
  onConfirmDelivery,
  onReject,
}) {
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [lightboxImage, setLightboxImage] = useState('');
  const [busy, setBusy] = useState(false);
  const [copiedConfirmCode, setCopiedConfirmCode] = useState(false);

  if (!order) return null;

  const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
  const deliveryConfirmCode = getOrderConfirmationCode(order);
  const additionalPayments = Array.isArray(order.payment?.additionalPayments)
    ? order.payment.additionalPayments
    : [];

  const handleCopyConfirmCode = async () => {
    if (!deliveryConfirmCode) return;
    try {
      await navigator.clipboard.writeText(deliveryConfirmCode);
    } catch {
      // Ignore fallback
    }
    setCopiedConfirmCode(true);
    setTimeout(() => setCopiedConfirmCode(false), 1800);
  };

  const handleConfirmReject = async () => {
    if (rejectionReason.trim().length < 6) {
      setRejectError('يرجى كتابة سبب واضح للرفض (يظهر للعميلة في صفحة التتبع)');
      return;
    }
    setBusy(true);
    try {
      await onReject(order.id, rejectionReason.trim());
      setRejectMode(false);
      setRejectionReason('');
      setRejectError('');
      onClose();
    } finally {
      setBusy(false);
    }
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
        <div className="p-4 sm:p-7 space-y-5">
          {/* Status Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-3.5 sm:p-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#64748B]">الحالة:</span>
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
              <Badge tone="gold">
                {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
              </Badge>
              {additionalPayments.length > 0 && (
                <Badge tone="info">
                  +{additionalPayments.length} إيصال إضافة
                </Badge>
              )}
              {deliveryConfirmCode && (
                <button
                  type="button"
                  onClick={handleCopyConfirmCode}
                  title="نسخ كود تأكيد الاستلام"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1622] text-[#7DE8FF] border border-[#00B2E3]/40 px-3 py-1 text-xs font-extrabold hover:bg-[#13263A] transition-colors"
                >
                  <ScanBarcode className="w-3.5 h-3.5" />
                  <span>كود الاستلام:</span>
                  <span dir="ltr" className="font-mono tracking-widest text-white">
                    {deliveryConfirmCode}
                  </span>
                  {copiedConfirmCode ? (
                    <Check className="w-3.5 h-3.5 text-[#34D399]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-80" />
                  )}
                </button>
              )}
            </div>
            <div>
              <span className="text-xs text-[#64748B] ml-1.5">الإجمالي:</span>
              <span className="text-lg sm:text-xl font-extrabold text-[#008BB8]">
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-5">
            <div className="md:col-span-7 space-y-4">
              <div className="rounded-2xl bg-white border border-[#DCEBF2] p-4 space-y-2.5 text-sm">
                <h4 className="text-xs font-extrabold text-[#008BB8]">بيانات العميلة والشحن</h4>
                <p className="flex items-center gap-2 font-bold text-[#0B1622]">
                  <User className="w-4 h-4 text-[#00B2E3] shrink-0" />
                  <span>{order.customer.fullName}</span>
                </p>
                <p className="flex items-center gap-2 flex-wrap text-[#475569]">
                  <Phone className="w-4 h-4 text-[#00B2E3] shrink-0" />
                  <span dir="ltr" className="font-bold">{order.customer.phone}</span>
                  {order.customer.backupPhone && (
                    <span className="text-xs text-[#64748B]" dir="ltr">
                      (احتياطي: {order.customer.backupPhone})
                    </span>
                  )}
                </p>
                <p className="flex items-start gap-2 text-[#475569]">
                  <MapPin className="w-4 h-4 text-[#00B2E3] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0B1622]">{order.customer.governorate}</strong> —{' '}
                    {order.customer.city}، {order.customer.address}
                  </span>
                </p>
                {order.customer.notes && (
                  <p className="rounded-xl bg-[#F6FAFD] px-3 py-2 text-xs text-[#475569] border border-[#E6F4FA]">
                    <strong>ملاحظة:</strong> {order.customer.notes}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-white border border-[#DCEBF2] p-4 space-y-3">
                <h4 className="text-xs font-extrabold text-[#008BB8]">المنتجات المطلوبة</h4>
                <div className="space-y-2.5">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2.5 text-xs sm:text-sm pb-2.5 border-b border-[#E8F3F8] last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-xl object-cover bg-[#F6FAFD] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#0B1622] truncate">{item.name}</p>
                          <p className="text-xs text-[#64748B]">
                            {formatCurrency(item.price)} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-extrabold text-[#0B1622] shrink-0">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#DCEBF2] space-y-1.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-[#64748B]">
                    <span>المجموع الفرعي</span>
                    <span>{formatCurrency(order.subtotal)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-[#166534] font-bold">
                      <span>الخصم ({order.couponCode || 'كوبون'})</span>
                      <span>- {formatCurrency(order.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#64748B]">
                    <span>مصاريف الشحن</span>
                    <span>
                      {order.shippingFee === 0 ? 'مجاني' : formatCurrency(order.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-extrabold text-[#0B1622] text-base pt-1.5 border-t border-[#E8F3F8]">
                    <span>الإجمالي النهائي</span>
                    <span className="text-[#008BB8]">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="rounded-2xl bg-white border border-[#DCEBF2] p-4 space-y-3">
                <h4 className="text-xs font-extrabold text-[#008BB8] flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  <span>إيصال التحويل</span>
                </h4>

                <div className="text-xs bg-[#F6FAFD] rounded-xl p-3 border border-[#DCEBF2] space-y-1">
                  <p className="text-[#64748B]">
                    الطريقة:{' '}
                    <strong className="text-[#0B1622]">
                      {order.payment.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}
                    </strong>
                  </p>
                  <p className="text-[#64748B] break-all">
                    مرسل التحويل:{' '}
                    <strong className="text-[#0B1622]" dir="ltr">
                      {order.payment.senderIdentifier}
                    </strong>
                  </p>
                </div>

                {order.payment.receiptImage ? (
                  <button
                    type="button"
                    onClick={() => setLightboxImage(order.payment.receiptImage)}
                    className="group relative w-full aspect-[3/4] max-h-72 sm:max-h-none rounded-2xl overflow-hidden border border-[#CEE3EE] bg-[#F6FAFD] block focus:outline-none"
                  >
                    <img
                      src={order.payment.receiptImage}
                      alt="إيصال الدفع"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-103"
                    />
                    <div className="absolute bottom-2.5 inset-x-2.5 flex justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1622]/90 text-white px-3 py-1.5 text-xs font-bold shadow-md">
                        <ZoomIn className="w-3.5 h-3.5 text-[#38C6F0]" />
                        <span>تكبير الإيصال الأساسي</span>
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#CEE3EE] p-8 text-center text-xs text-[#64748B]">
                    لا توجد صورة إيصال مرفقة
                  </div>
                )}

                {additionalPayments.length > 0 && (
                  <div className="pt-3 border-t border-[#DCEBF2] space-y-3">
                    <h5 className="text-xs font-extrabold text-[#008BB8]">
                      إيصالات الإضافات على الطلب ({additionalPayments.length})
                    </h5>
                    {additionalPayments.map((addon, idx) => (
                      <div
                        key={addon.id || idx}
                        className="rounded-2xl bg-[#F0FAFD] border border-[#9ADDF2] p-3 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[#0B1622]">
                            إضافة #{idx + 1} •{' '}
                            {addon.method === 'vodafone_cash' ? 'Vodafone Cash' : 'InstaPay'}
                          </span>
                          <span className="font-extrabold text-[#008BB8]">
                            + {formatCurrency(addon.addedAmount)}
                          </span>
                        </div>
                        {addon.itemsSummary && (
                          <p className="text-[#334155] font-semibold">{addon.itemsSummary}</p>
                        )}
                        <p className="text-[#64748B] break-all">
                          مرسل التحويل:{' '}
                          <strong className="text-[#0B1622]" dir="ltr">
                            {addon.senderIdentifier}
                          </strong>
                        </p>
                        {addon.addedAt && (
                          <p className="text-[11px] text-[#64748B]">
                            {formatDateTime(addon.addedAt)}
                          </p>
                        )}
                        {addon.receiptImage && (
                          <button
                            type="button"
                            onClick={() => setLightboxImage(addon.receiptImage)}
                            className="group relative w-full h-44 rounded-xl overflow-hidden border border-[#B6E6F6] bg-white block focus:outline-none"
                          >
                            <img
                              src={addon.receiptImage}
                              alt={`إيصال الإضافة ${idx + 1}`}
                              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-103"
                            />
                            <div className="absolute bottom-2 inset-x-2 flex justify-center">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#0B1622]/90 text-white px-2.5 py-1 text-[11px] font-bold shadow">
                                <ZoomIn className="w-3 h-3 text-[#38C6F0]" />
                                <span>تكبير إيصال الإضافة</span>
                              </span>
                            </div>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {order.status === 'rejected' && order.rejectionReason && (
            <div className="rounded-2xl bg-[#FEE2E2] border border-[#FECACA] p-4 text-sm text-[#7F1D1D]">
              <strong>سبب الرفض:</strong> {order.rejectionReason}
            </div>
          )}

          {order.status === 'delivered' && (
            <div className="rounded-2xl bg-[#ECFDF5] border border-[#86EFAC] p-4 text-sm text-[#14532D]">
              <strong>تم الاستلام بنجاح</strong>
              {order.deliveredAt && ` — ${formatDateTime(order.deliveredAt)}`}
              {order.deliveryNote && <p className="mt-1 text-xs">ملاحظة العميلة: "{order.deliveryNote}"</p>}
            </div>
          )}

          <AnimatePresence>
            {rejectMode && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl bg-[#FEE2E2]/70 border border-[#FECACA] p-4 space-y-3">
                  <label className="block text-xs font-extrabold text-[#991B1B]">
                    اكتبي سبب الرفض (يظهر للعميلة في صفحة التتبع) *
                  </label>
                  <textarea
                    rows={2}
                    value={rejectionReason}
                    onChange={(e) => {
                      setRejectionReason(e.target.value);
                      setRejectError('');
                    }}
                    placeholder="مثال: الإيصال غير واضح أو المبلغ المحوّل أقل من إجمالي الطلب..."
                    className="w-full rounded-xl border border-[#FCA5A5] bg-white px-3.5 py-2.5 text-sm text-[#0B1622]"
                  />
                  {rejectError && (
                    <p className="text-xs text-[#991B1B] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {rejectError}
                    </p>
                  )}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button variant="danger" size="sm" onClick={handleConfirmReject} className="min-h-[42px]">
                      تأكيد الرفض
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setRejectMode(false);
                        setRejectError('');
                      }}
                      className="min-h-[42px]"
                    >
                      إلغاء
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-4 border-t border-[#DCEBF2] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
              {order.status !== 'approved' &&
                order.status !== 'shipped' &&
                order.status !== 'delivered' && (
                  <Button
                    variant="sage"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await onApprove(order.id);
                        onClose();
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="min-h-[44px]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>موافقة وتأكيد</span>
                  </Button>
                )}

              {order.status !== 'shipped' && order.status !== 'delivered' && (
                <Button
                  variant="primary"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await onMarkShipped(order.id);
                      onClose();
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="min-h-[44px]"
                >
                  <Truck className="w-4 h-4 text-[#38C6F0]" />
                  <span>تم الشحن</span>
                </Button>
              )}

              {order.status !== 'delivered' && order.status !== 'rejected' && (
                <Button
                  variant="gold"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await onConfirmDelivery?.(order.id);
                      onClose();
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="min-h-[44px]"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>تم الاستلام</span>
                </Button>
              )}

              {order.status !== 'rejected' && !rejectMode && (
                <Button
                  variant="danger"
                  onClick={() => setRejectMode(true)}
                  className="min-h-[44px]"
                >
                  <XCircle className="w-4 h-4" />
                  <span>رفض الطلب</span>
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {onOpenInvoice && (
                <Button
                  variant="secondary"
                  onClick={() => onOpenInvoice(order)}
                  className="min-h-[44px] flex-1 sm:flex-initial"
                >
                  <Printer className="w-4 h-4 text-[#00B2E3]" />
                  <span>فاتورة / طباعة</span>
                </Button>
              )}
              <Button variant="secondary" onClick={onClose} className="min-h-[44px] flex-1 sm:flex-initial">
                إغلاق
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      <AnimatePresence>
        {lightboxImage && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-4"
            onClick={() => setLightboxImage('')}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/85 backdrop-blur-sm"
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
                onClick={() => setLightboxImage('')}
                className="self-end mb-2 rounded-full bg-white/15 hover:bg-white/25 text-white p-2"
                aria-label="إغلاق المعاينة"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={lightboxImage}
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
