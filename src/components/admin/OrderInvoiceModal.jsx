import { useState } from 'react';
import { Printer, FileText, Receipt, Phone, MapPin, User, CreditCard } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import pioveraLogoLight from '../../assets/piovera-logo-light.png';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/formatters';
import { printOrderInvoice } from '../../utils/invoicePrinter';

export default function OrderInvoiceModal({ order, onClose }) {
  const { settings } = useStore();
  const [paperFormat, setPaperFormat] = useState('a4');

  if (!order) return null;

  const storePhone = settings?.payment?.vodafoneCashNumber || '01028491560';
  const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
  const paymentLabel = order.payment?.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash';
  const items = Array.isArray(order.items) ? order.items : [];
  const invoiceNumber = `INV-${order.orderCode}`;

  const handlePrint = () => {
    printOrderInvoice(order, { storePhone, format: paperFormat });
  };

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title={`فاتورة الطلب ${order.orderCode}`}
      subtitle="جاهزة للطباعة أو الحفظ كـ PDF"
    >
      <div className="p-4 sm:p-6 space-y-4">
        {/* Top Action Bar: Paper Format Toggle + Instant Print */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-3">
          <div className="inline-flex items-center rounded-xl bg-white border border-[#DCEBF2] p-1 gap-1">
            <button
              type="button"
              onClick={() => setPaperFormat('a4')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                paperFormat === 'a4'
                  ? 'bg-[#00B2E3] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0B1622]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>فاتورة A4</span>
            </button>
            <button
              type="button"
              onClick={() => setPaperFormat('thermal')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                paperFormat === 'thermal'
                  ? 'bg-[#00B2E3] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0B1622]'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>إيصال 80mm</span>
            </button>
          </div>

          <Button
            variant="gold"
            size="sm"
            onClick={handlePrint}
            className="min-h-[42px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الفاتورة</span>
          </Button>
        </div>

        {/* Crisp Paper Preview (Always White Paper Regardless of Dark Mode) */}
        <div className="flex justify-center">
          <div
            className={`invoice-paper w-full rounded-2xl border border-[#DCEBF2] shadow-sm transition-all duration-200 ${
              paperFormat === 'thermal' ? 'max-w-[340px] p-4' : 'p-5 sm:p-7'
            }`}
          >
            {/* Header */}
            <div
              className={`flex gap-4 pb-4 border-b-2 border-[#00B2E3] ${
                paperFormat === 'thermal'
                  ? 'flex-col items-center text-center'
                  : 'flex-col sm:flex-row sm:items-center sm:justify-between'
              }`}
            >
              <div className={`flex items-center gap-3 ${paperFormat === 'thermal' ? 'flex-col' : ''}`}>
                <img
                  src={pioveraLogoLight}
                  alt="Piovera"
                  className={paperFormat === 'thermal' ? 'h-12 w-auto object-contain' : 'h-14 sm:h-16 w-auto object-contain'}
                />
                {paperFormat !== 'thermal' && (
                  <div>
                    <p className="text-sm sm:text-base font-extrabold text-[#0B1622]">Piovera Cosmatics</p>
                    <p className="text-[11px] font-semibold text-[#475569]">
                      GO SMOOTH Hair Care •{' '}
                      <span dir="ltr">{storePhone}</span>
                    </p>
                  </div>
                )}
              </div>

              <div className={paperFormat === 'thermal' ? 'text-center' : 'sm:text-left'}>
                <p className="text-base sm:text-lg font-extrabold text-[#0B1622]">فاتورة طلب</p>
                <p className="text-xs font-extrabold text-[#008BB8]" dir="ltr">
                  {invoiceNumber}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{formatDateTime(order.createdAt)}</p>
                <span className="inline-block mt-1.5 rounded-full bg-[#E6F7FC] border border-[#B6E6F6] px-2.5 py-0.5 text-[10.5px] font-bold text-[#007CA3]">
                  {statusMeta.shortLabel}
                </span>
              </div>
            </div>

            {/* Customer & Payment Info */}
            <div
              className={`grid gap-3 my-4 ${
                paperFormat === 'thermal' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-12'
              }`}
            >
              <div
                className={`rounded-xl bg-[#F8FCFE] border border-[#DCEBF2] p-3 space-y-1 text-xs ${
                  paperFormat === 'thermal' ? '' : 'sm:col-span-7'
                }`}
              >
                <p className="font-extrabold text-[#008BB8] mb-1.5">بيانات العميلة والشحن</p>
                <p className="flex items-center gap-1.5 font-bold text-[#0B1622]">
                  <User className="w-3.5 h-3.5 text-[#00B2E3] shrink-0" />
                  <span>{order.customer?.fullName}</span>
                </p>
                <p className="flex items-center gap-1.5 text-[#334155] flex-wrap">
                  <Phone className="w-3.5 h-3.5 text-[#00B2E3] shrink-0" />
                  <span dir="ltr" className="font-bold">
                    {order.customer?.phone}
                  </span>
                  {order.customer?.backupPhone && (
                    <span dir="ltr" className="text-[#64748B]">
                      ({order.customer.backupPhone})
                    </span>
                  )}
                </p>
                <p className="flex items-start gap-1.5 text-[#334155]">
                  <MapPin className="w-3.5 h-3.5 text-[#00B2E3] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0B1622]">{order.customer?.governorate}</strong> —{' '}
                    {order.customer?.city}، {order.customer?.address}
                  </span>
                </p>
              </div>

              <div
                className={`rounded-xl bg-[#F8FCFE] border border-[#DCEBF2] p-3 space-y-1 text-xs ${
                  paperFormat === 'thermal' ? '' : 'sm:col-span-5'
                }`}
              >
                <p className="font-extrabold text-[#008BB8] mb-1.5 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>بيانات الدفع</span>
                </p>
                <p className="text-[#334155]">
                  كود الطلب: <strong className="text-[#0B1622]" dir="ltr">{order.orderCode}</strong>
                </p>
                <p className="text-[#334155]">
                  الطريقة: <strong className="text-[#0B1622]">{paymentLabel}</strong>
                </p>
                <p className="text-[#334155] break-all">
                  التحويل من:{' '}
                  <strong className="text-[#0B1622]" dir="ltr">
                    {order.payment?.senderIdentifier || '—'}
                  </strong>
                </p>
              </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto rounded-xl border border-[#DCEBF2]">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0B1622] text-white">
                    {paperFormat !== 'thermal' && <th className="py-2.5 px-2.5 text-center w-9">#</th>}
                    <th className="py-2.5 px-3">المنتج</th>
                    <th className="py-2.5 px-2.5 text-center">الكمية</th>
                    {paperFormat !== 'thermal' && <th className="py-2.5 px-2.5 text-center">السعر</th>}
                    <th className="py-2.5 px-3 text-center">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2EFF6]">
                  {items.map((item, idx) => {
                    const qty = Number(item.quantity) || 1;
                    const unit = Number(item.price) || 0;
                    return (
                      <tr key={item.id || idx} className={idx % 2 === 1 ? 'bg-[#F8FCFE]' : 'bg-white'}>
                        {paperFormat !== 'thermal' && (
                          <td className="py-2.5 px-2.5 text-center text-[#64748B] font-bold">{idx + 1}</td>
                        )}
                        <td className="py-2.5 px-3 font-bold text-[#0B1622]">{item.name}</td>
                        <td className="py-2.5 px-2.5 text-center font-bold text-[#334155]">{qty}</td>
                        {paperFormat !== 'thermal' && (
                          <td className="py-2.5 px-2.5 text-center text-[#475569] whitespace-nowrap">
                            {formatCurrency(unit)}
                          </td>
                        )}
                        <td className="py-2.5 px-3 text-center font-extrabold text-[#0B1622] whitespace-nowrap">
                          {formatCurrency(unit * qty)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {order.customer?.notes && (
              <div className="mt-3 rounded-xl bg-[#F6FAFD] border border-[#DCEBF2] px-3 py-2 text-xs text-[#334155]">
                <strong className="text-[#0B1622]">ملاحظات العميلة:</strong> {order.customer.notes}
              </div>
            )}

            {/* Totals Summary */}
            <div
              className={`mt-4 rounded-xl border border-[#DCEBF2] overflow-hidden ${
                paperFormat === 'thermal' ? 'w-full' : 'sm:w-72 sm:mr-auto'
              }`}
            >
              <div className="flex items-center justify-between px-3.5 py-2 text-xs text-[#334155] border-b border-[#EEF7FB]">
                <span>المجموع الفرعي</span>
                <strong className="text-[#0B1622]">{formatCurrency(order.subtotal)}</strong>
              </div>
              {Number(order.discount) > 0 && (
                <div className="flex items-center justify-between px-3.5 py-2 text-xs font-bold text-[#166534] bg-[#F0FDF4] border-b border-[#DCFCE7]">
                  <span>الخصم {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <span>- {formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between px-3.5 py-2 text-xs text-[#334155] border-b border-[#EEF7FB]">
                <span>مصاريف الشحن</span>
                <strong className="text-[#0B1622]">
                  {Number(order.shippingFee) === 0 ? 'مجاني' : formatCurrency(order.shippingFee)}
                </strong>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5 text-sm font-extrabold bg-[#0B1622] text-white">
                <span>الإجمالي النهائي</span>
                <span className="text-[#38C6F0]">{formatCurrency(order.total)}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-5 pt-3 border-t border-dashed border-[#CBD5E1] text-center text-[11px] text-[#64748B] space-y-0.5">
              <p>
                شكراً لتسوقك من <strong className="text-[#0B1622]">Piovera</strong> — GO SMOOTH Hair Care
              </p>
              <p>
                خدمة العملاء: <span dir="ltr">{storePhone}</span> • تتبع الطلب:{' '}
                <span dir="ltr">piovera-cosmatics.vercel.app/track</span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Close + Print */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DCEBF2]">
          <Button variant="secondary" size="sm" onClick={onClose} className="min-h-[42px]">
            إغلاق
          </Button>
          <Button
            variant="gold"
            size="sm"
            onClick={handlePrint}
            className="min-h-[42px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الآن</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
