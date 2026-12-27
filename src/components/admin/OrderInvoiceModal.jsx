import { useState } from 'react';
import { Printer, FileText, Receipt } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import pioveraLogoLight from '../../assets/piovera-logo-light.png';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/formatters';
import { printOrderInvoice } from '../../utils/invoicePrinter';

function getStatusPillStyle(status) {
  switch (status) {
    case 'approved':
    case 'delivered':
      return { backgroundColor: '#ECFDF5', color: '#0F766E', borderColor: '#A7F3D0' };
    case 'shipped':
      return { backgroundColor: '#E6F7FC', color: '#007CA3', borderColor: '#B6E6F6' };
    case 'rejected':
      return { backgroundColor: '#FFF1F2', color: '#BE123C', borderColor: '#FECDD3' };
    default:
      return { backgroundColor: '#FFFBEB', color: '#B45309', borderColor: '#FDE68A' };
  }
}

export default function OrderInvoiceModal({ order, onClose }) {
  const { settings } = useStore();
  const [paperFormat, setPaperFormat] = useState('a4');

  if (!order) return null;

  const storePhone = settings?.payment?.vodafoneCashNumber || '01028491560';
  const statusMeta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
  const statusStyle = getStatusPillStyle(order.status);
  const paymentLabel = order.payment?.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash';
  const isPaid = ['approved', 'shipped', 'delivered'].includes(order.status);
  const items = Array.isArray(order.items) ? order.items : [];
  const totalPieces = items.reduce((acc, it) => acc + (Number(it.quantity) || 1), 0);
  const invoiceNumber = `INV-${order.orderCode}`;

  const handlePrint = () => {
    printOrderInvoice(order, { storePhone, format: paperFormat });
  };

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      maxWidth="max-w-4xl"
      title={`فاتورة الطلب ${order.orderCode}`}
      subtitle="معاينة مطابقة للطباعة وحفظ PDF"
    >
      <div className="p-4 sm:p-6 space-y-4">
        {/* Clean Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-3">
          <div className="inline-flex items-center rounded-xl bg-white border border-[#DCEBF2] p-1 gap-1">
            <button
              type="button"
              onClick={() => setPaperFormat('a4')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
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
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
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

        {/* Crisp Luxury Paper Preview */}
        <div className="flex justify-center">
          {paperFormat === 'thermal' ? (
            <div className="invoice-paper w-full max-w-[330px] rounded-2xl border border-[#DCEBF2] shadow-md px-5 py-5 text-xs space-y-3">
              <div className="text-center space-y-1">
                <img src={pioveraLogoLight} alt="Piovera" className="h-11 w-auto mx-auto object-contain" />
                <p className="text-[10px] font-bold tracking-[0.14em] text-[#475569]">GO SMOOTH HAIR CARE</p>
                <p className="text-[11px] text-[#64748B]" dir="ltr">{storePhone}</p>
              </div>

              <div className="border-t-2 border-[#0B1622] pt-2.5 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">رقم الفاتورة</span>
                  <strong className="text-[#0B1622]" dir="ltr">{invoiceNumber}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">التاريخ</span>
                  <span className="text-[#0B1622]">{formatDateTime(order.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">الدفع</span>
                  <strong className="text-[#0B1622]">{paymentLabel} ({isPaid ? 'مدفوع' : 'قيد المراجعة'})</strong>
                </div>
              </div>

              <div className="border-t border-dashed border-[#94A3B8] pt-2.5 space-y-1 text-[11px]">
                <p className="font-extrabold text-[#007CA3] text-[10.5px]">بيانات العميلة والتوصيل</p>
                <p className="font-extrabold text-[#0B1622]">{order.customer?.fullName}</p>
                <p className="text-[#334155]" dir="ltr" style={{ textAlign: 'right' }}>
                  {order.customer?.phone}
                  {order.customer?.backupPhone ? ` • ${order.customer.backupPhone}` : ''}
                </p>
                <p className="text-[#334155] leading-relaxed">
                  {order.customer?.governorate} — {order.customer?.city}، {order.customer?.address}
                </p>
                {order.customer?.notes && (
                  <p className="rounded-lg bg-[#F8FCFE] border border-dashed border-[#94A3B8] px-2.5 py-1.5 text-[10.5px] text-[#334155]">
                    <strong>ملاحظة:</strong> {order.customer.notes}
                  </p>
                )}
              </div>

              <div className="border-t border-dashed border-[#94A3B8] pt-2.5">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b border-[#0B1622] text-[#0B1622]">
                      <th className="py-1.5 text-right font-extrabold">المنتج</th>
                      <th className="py-1.5 text-center font-extrabold">ك</th>
                      <th className="py-1.5 text-left font-extrabold">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => (
                      <tr key={item.id || idx} className="border-b border-dotted border-[#CBD5E1]">
                        <td className="py-1.5 pl-2 font-bold text-[#0B1622]">{item.name}</td>
                        <td className="py-1.5 text-center text-[#334155]">{Number(item.quantity) || 1}</td>
                        <td className="py-1.5 text-left font-extrabold text-[#0B1622] whitespace-nowrap">
                          {formatCurrency((Number(item.price) || 0) * (Number(item.quantity) || 1))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-1 text-[11.5px] pt-1">
                <div className="flex justify-between text-[#475569]">
                  <span>المجموع الفرعي ({totalPieces} قطعة)</span>
                  <span className="text-[#0B1622] font-bold">{formatCurrency(order.subtotal)}</span>
                </div>
                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-[#0F766E] font-bold">
                    <span>الخصم {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span>- {formatCurrency(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#475569]">
                  <span>الشحن</span>
                  <span className="text-[#0B1622] font-bold">
                    {Number(order.shippingFee) === 0 ? 'مجاني' : formatCurrency(order.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t-2 border-[#0B1622] pt-2 mt-1.5 text-sm font-extrabold text-[#0B1622]">
                  <span>الإجمالي</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-[#94A3B8] pt-2.5 text-center text-[10px] text-[#64748B] space-y-0.5">
                <p>شكراً لاختيارك <strong className="text-[#0B1622]">Piovera</strong></p>
                <p dir="ltr">piovera-cosmatics.vercel.app/track</p>
              </div>
            </div>
          ) : (
            <div className="invoice-paper w-full rounded-2xl border border-[#E2EFF6] shadow-md overflow-hidden">
              {/* Signature Piovera Cyan Accent Top Hairline */}
              <div
                style={{
                  height: '5px',
                  background: 'linear-gradient(90deg, #008BB8 0%, #00B2E3 55%, #38C6F0 100%)',
                }}
              />

              <div className="p-5 sm:p-8 space-y-6">
                {/* Editorial Brand & Invoice Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-[#E5F0F6]">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={pioveraLogoLight}
                      alt="Piovera"
                      className="h-14 sm:h-16 w-auto object-contain shrink-0"
                    />
                    <div>
                      <p className="text-base sm:text-lg font-extrabold text-[#0B1622] leading-tight">
                        Piovera Cosmatics
                      </p>
                      <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#008BB8] uppercase mt-0.5">
                        GO SMOOTH • HAIR CARE
                      </p>
                      <p className="text-[11.5px] text-[#64748B] mt-1">
                        خدمة العملاء: <span dir="ltr">{storePhone}</span>
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-left">
                    <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#00B2E3] uppercase">
                      SALES INVOICE
                    </p>
                    <h4 className="text-xl sm:text-2xl font-extrabold text-[#0B1622] leading-tight">
                      فاتورة مبيعات
                    </h4>
                    <p className="text-xs font-extrabold text-[#007CA3] mt-0.5" dir="ltr">
                      {invoiceNumber}
                    </p>
                    <p className="text-[11.5px] text-[#64748B] mt-0.5">{formatDateTime(order.createdAt)}</p>
                    <span
                      style={statusStyle}
                      className="inline-block mt-2 rounded-full border px-3 py-0.5 text-[11px] font-extrabold"
                    >
                      {statusMeta.shortLabel}
                    </span>
                  </div>
                </div>

                {/* Clean Unified Metadata Strip */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 rounded-2xl bg-[#F8FCFE] border border-[#E5F0F6] p-4 sm:p-5">
                  <div className="md:col-span-7 space-y-1.5">
                    <p className="text-[11px] font-extrabold text-[#008BB8]">بيانات العميلة والتوصيل</p>
                    <p className="text-sm sm:text-[15px] font-extrabold text-[#0B1622]">
                      {order.customer?.fullName}
                    </p>
                    <p className="text-xs text-[#334155]">
                      الموبايل:{' '}
                      <strong className="text-[#0B1622]" dir="ltr">
                        {order.customer?.phone}
                      </strong>
                      {order.customer?.backupPhone && (
                        <span className="text-[#64748B]" dir="ltr">
                          {' '}• {order.customer.backupPhone}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#334155] leading-relaxed">
                      العنوان:{' '}
                      <strong className="text-[#0B1622]">{order.customer?.governorate}</strong> —{' '}
                      {order.customer?.city}، {order.customer?.address}
                    </p>
                  </div>

                  <div className="md:col-span-5 md:border-r md:border-[#DCEBF2] md:pr-5 space-y-1.5 text-xs">
                    <p className="text-[11px] font-extrabold text-[#008BB8] mb-2">ملخص الدفع والطلب</p>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>رقم الطلب</span>
                      <strong className="text-[#0B1622]" dir="ltr">{order.orderCode}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>طريقة الدفع</span>
                      <strong className="text-[#0B1622]">{paymentLabel}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>حالة الدفع</span>
                      <strong className="text-[#0B1622]">{isPaid ? 'تم التحقق' : 'قيد المراجعة'}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>حساب التحويل</span>
                      <strong className="text-[#0B1622] truncate max-w-[160px]" dir="ltr">
                        {order.payment?.senderIdentifier || '—'}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>عدد القطع</span>
                      <strong className="text-[#0B1622]">{totalPieces}</strong>
                    </div>
                  </div>
                </div>

                {/* Airy Luxury Line-Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr
                        style={{
                          backgroundColor: '#F1F8FC',
                          borderTop: '1px solid #DCEBF2',
                          borderBottom: '2px solid #00B2E3',
                        }}
                      >
                        <th className="py-3 px-3 text-center w-10 text-[11px] font-extrabold text-[#0F3D5E]">#</th>
                        <th className="py-3 px-3 text-[11px] font-extrabold text-[#0F3D5E]">المنتج / الباقة</th>
                        <th className="py-3 px-3 text-center text-[11px] font-extrabold text-[#0F3D5E]">الكمية</th>
                        <th className="py-3 px-3 text-center text-[11px] font-extrabold text-[#0F3D5E]">سعر الوحدة</th>
                        <th className="py-3 px-3 text-center text-[11px] font-extrabold text-[#0F3D5E]">الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, idx) => {
                        const qty = Number(item.quantity) || 1;
                        const unit = Number(item.price) || 0;
                        return (
                          <tr key={item.id || idx} className="border-b border-[#EDF5F9]">
                            <td className="py-3 px-3 text-center text-[11px] font-bold text-[#94A3B8]">
                              {String(idx + 1).padStart(2, '0')}
                            </td>
                            <td className="py-3 px-3 font-bold text-[#0B1622]">{item.name}</td>
                            <td className="py-3 px-3 text-center font-bold text-[#334155]">{qty}</td>
                            <td className="py-3 px-3 text-center text-[#475569] whitespace-nowrap">
                              {formatCurrency(unit)}
                            </td>
                            <td className="py-3 px-3 text-center font-extrabold text-[#0B1622] whitespace-nowrap">
                              {formatCurrency(unit * qty)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Notes + Financial Summary */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start pt-1">
                  <div className="md:col-span-7">
                    <div className="rounded-xl bg-[#FAFDFE] border border-[#E5F0F6] p-4 text-xs text-[#475569] space-y-2">
                      {order.customer?.notes ? (
                        <>
                          <p className="font-extrabold text-[#0B1622]">ملاحظات الشحن والتوصيل</p>
                          <p className="leading-relaxed">{order.customer.notes}</p>
                        </>
                      ) : (
                        <>
                          <p className="font-extrabold text-[#0B1622]">شكراً لاختيارك Piovera</p>
                          <p className="leading-relaxed">
                            نضمن جودة جميع منتجات GO SMOOTH وتغليفها بعناية قبل الشحن.
                          </p>
                        </>
                      )}
                      <div
                        style={{ backgroundColor: '#F1F8FC', borderColor: '#94D6EC', color: '#0F3D5E' }}
                        className="inline-flex items-center gap-2 rounded-lg border border-dashed px-3 py-1.5 text-[11px] font-bold"
                      >
                        <span>كود التتبع:</span>
                        <span dir="ltr">{order.orderCode}</span>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-1.5">
                    <div className="flex items-center justify-between py-2 px-1 text-xs text-[#475569] border-b border-[#F1F7FA]">
                      <span>المجموع الفرعي</span>
                      <strong className="text-[#0B1622]">{formatCurrency(order.subtotal)}</strong>
                    </div>
                    {Number(order.discount) > 0 && (
                      <div className="flex items-center justify-between py-2 px-1 text-xs font-bold text-[#0F766E] border-b border-[#F1F7FA]">
                        <span>الخصم {order.couponCode ? `(${order.couponCode})` : ''}</span>
                        <span>- {formatCurrency(order.discount)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-2 px-1 text-xs text-[#475569] border-b border-[#F1F7FA]">
                      <span>مصاريف الشحن</span>
                      <strong className="text-[#0B1622]">
                        {Number(order.shippingFee) === 0 ? 'مجاني' : formatCurrency(order.shippingFee)}
                      </strong>
                    </div>

                    <div
                      style={{
                        backgroundColor: '#EBF8FD',
                        borderColor: '#9ADDF2',
                      }}
                      className="flex items-center justify-between rounded-xl border-[1.5px] px-4 py-3 mt-2"
                    >
                      <span className="text-xs sm:text-sm font-extrabold text-[#0B1622]">الإجمالي النهائي</span>
                      <span className="text-base sm:text-lg font-extrabold text-[#007CA3]">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Editorial Footer */}
                <div className="pt-4 border-t border-[#E5F0F6] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <span>
                    <strong className="text-[#0B1622]">Piovera Cosmatics</strong> — GO SMOOTH Hair Care
                  </span>
                  <span>
                    تتبع الطلب: <span dir="ltr">piovera-cosmatics.vercel.app/track</span>
                  </span>
                </div>
              </div>
            </div>
          )}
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
