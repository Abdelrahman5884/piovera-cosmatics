import { useEffect, useMemo, useState } from 'react';
import { Printer, FileText, Receipt, Globe, ScanBarcode, Copy, Check } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import pioveraLogoLight from '../../assets/piovera-logo-light.png';
import { useLanguage } from '../../context/LanguageContext';
import { TRANSLATIONS } from '../../i18n/translations';
import { localizeGovernorateName, localizeItemName } from '../../i18n/catalogTranslations';
import { formatCurrency, formatDateTime, getOrderStatusMeta } from '../../utils/formatters';
import { printOrderInvoice } from '../../utils/invoicePrinter';
import {
  generateCode128SvgString,
  generateQrSvgString,
  getOrderBarcodeValue,
  getOrderConfirmationCode,
  getOrderVerifyUrl,
} from '../../utils/barcodeGenerator';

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
  const { lang: appLang } = useLanguage();
  const [paperFormat, setPaperFormat] = useState('a4');
  const [invoiceLang, setInvoiceLang] = useState(() => appLang);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    setInvoiceLang(appLang);
  }, [appLang, order?.id]);

  const confirmCode = useMemo(() => (order ? getOrderConfirmationCode(order) : ''), [order]);
  const barcodeValue = useMemo(() => (order ? getOrderBarcodeValue(order) : ''), [order]);
  const verifyUrl = useMemo(() => (order ? getOrderVerifyUrl(order) : ''), [order]);

  const barcodeSvgA4 = useMemo(
    () =>
      barcodeValue
        ? generateCode128SvgString(barcodeValue, { height: 50, width: 1.55, fontSize: 11, margin: 6 })
        : '',
    [barcodeValue]
  );

  const barcodeSvgThermal = useMemo(
    () =>
      barcodeValue
        ? generateCode128SvgString(barcodeValue, { height: 42, width: 1.2, fontSize: 10, margin: 4 })
        : '',
    [barcodeValue]
  );

  const qrSvg = useMemo(
    () => (verifyUrl ? generateQrSvgString(verifyUrl, { size: 84, margin: 2 }) : ''),
    [verifyUrl]
  );

  if (!order) return null;

  const isRtl = invoiceLang === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';
  const t = TRANSLATIONS[invoiceLang].invoice;
  const storePhone = '01020255375';
  const statusMeta = getOrderStatusMeta(order.status, invoiceLang);
  const statusStyle = getStatusPillStyle(order.status);
  const paymentLabel = order.payment?.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash';
  const isPaid = ['approved', 'shipped', 'delivered'].includes(order.status);
  const items = Array.isArray(order.items) ? order.items : [];
  const totalPieces = items.reduce((acc, it) => acc + (Number(it.quantity) || 1), 0);
  const invoiceNumber = `INV-${order.orderCode}`;
  const governorateLabel = localizeGovernorateName(order.customer?.governorate || '', invoiceLang);
  const commaSep = isRtl ? '، ' : ', ';

  const handlePrint = () => {
    printOrderInvoice(order, { storePhone, format: paperFormat, lang: invoiceLang });
  };

  const handleCopyCode = async () => {
    if (!confirmCode) return;
    try {
      await navigator.clipboard.writeText(confirmCode);
    } catch {
      // Ignore clipboard fallback
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      maxWidth="max-w-4xl"
      title={t.modalTitle(order.orderCode)}
      subtitle={t.modalSubtitle}
    >
      <div className="p-4 sm:p-6 space-y-4">
        {/* Clean Toolbar: Format Toggle + Invoice Language Toggle + Print */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl bg-white border border-[#DCEBF2] p-1 gap-1 flex-1 sm:flex-initial">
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
                <span>{t.formatA4}</span>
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
                <span>{t.formatThermal}</span>
              </button>
            </div>

            <div className="inline-flex items-center rounded-xl bg-white border border-[#DCEBF2] p-1 gap-1">
              <button
                type="button"
                onClick={() => setInvoiceLang('ar')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${
                  invoiceLang === 'ar'
                    ? 'bg-[#0B1622] text-[#38C6F0]'
                    : 'text-[#475569] hover:text-[#0B1622]'
                }`}
              >
                <Globe className="w-3 h-3" />
                <span>عربي</span>
              </button>
              <button
                type="button"
                onClick={() => setInvoiceLang('en')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${
                  invoiceLang === 'en'
                    ? 'bg-[#0B1622] text-[#38C6F0]'
                    : 'text-[#475569] hover:text-[#0B1622]'
                }`}
              >
                <span>EN</span>
              </button>
            </div>
          </div>

          <Button
            variant="gold"
            size="sm"
            onClick={handlePrint}
            className="min-h-[42px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
          >
            <Printer className="w-4 h-4" />
            <span>{t.printBtn}</span>
          </Button>
        </div>

        {/* Crisp Luxury Paper Preview */}
        <div className="flex justify-center" dir={dir}>
          {paperFormat === 'thermal' ? (
            <div className="invoice-paper w-full max-w-[330px] rounded-2xl border border-[#DCEBF2] shadow-md px-5 py-5 text-xs space-y-3 text-start">
              <div className="text-center space-y-1">
                <img src={pioveraLogoLight} alt="Piovera" className="h-11 w-auto mx-auto object-contain" />
                <p className="text-[10px] font-bold tracking-[0.14em] text-[#475569]">GO SMOOTH HAIR CARE</p>
                <p className="text-[11px] text-[#64748B]" dir="ltr">{storePhone}</p>
              </div>

              <div className="border-t-2 border-[#0B1622] pt-2.5 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">{t.invoiceNumber}</span>
                  <strong className="text-[#0B1622]" dir="ltr">{invoiceNumber}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">{t.date}</span>
                  <span className="text-[#0B1622]">{formatDateTime(order.createdAt, invoiceLang)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">{t.payment}</span>
                  <strong className="text-[#0B1622]">
                    {paymentLabel} ({isPaid ? t.paid : t.underReview})
                  </strong>
                </div>
              </div>

              <div className="border-t border-dashed border-[#94A3B8] pt-2.5 space-y-1 text-[11px]">
                <p className="font-extrabold text-[#007CA3] text-[10.5px]">{t.customerDeliveryTitle}</p>
                <p className="font-extrabold text-[#0B1622]">{order.customer?.fullName}</p>
                <p className="text-[#334155]" dir="ltr" style={{ textAlign: isRtl ? 'right' : 'left' }}>
                  {order.customer?.phone}
                  {order.customer?.backupPhone ? ` • ${order.customer.backupPhone}` : ''}
                </p>
                <p className="text-[#334155] leading-relaxed">
                  {governorateLabel} — {order.customer?.city}
                  {commaSep}
                  {order.customer?.address}
                </p>
                {order.customer?.notes && (
                  <p className="rounded-lg bg-[#F8FCFE] border border-dashed border-[#94A3B8] px-2.5 py-1.5 text-[10.5px] text-[#334155]">
                    <strong>{t.noteLabel}</strong> {order.customer.notes}
                  </p>
                )}
              </div>

              <div className="border-t border-dashed border-[#94A3B8] pt-2.5">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b border-[#0B1622] text-[#0B1622]">
                      <th className="py-1.5 text-start font-extrabold">{t.colProductShort}</th>
                      <th className="py-1.5 text-center font-extrabold">{t.colQtyShort}</th>
                      <th className="py-1.5 text-end font-extrabold">{t.colTotal}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => (
                      <tr key={item.id || idx} className="border-b border-dotted border-[#CBD5E1]">
                        <td className="py-1.5 pe-2 font-bold text-[#0B1622]">
                          {localizeItemName(item.name, invoiceLang, item.id)}
                        </td>
                        <td className="py-1.5 text-center text-[#334155]">{Number(item.quantity) || 1}</td>
                        <td className="py-1.5 text-end font-extrabold text-[#0B1622] whitespace-nowrap">
                          {formatCurrency((Number(item.price) || 0) * (Number(item.quantity) || 1), invoiceLang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-1 text-[11.5px] pt-1">
                <div className="flex justify-between text-[#475569]">
                  <span>
                    {t.subtotal} ({totalPieces} {t.pieceUnit})
                  </span>
                  <span className="text-[#0B1622] font-bold">
                    {formatCurrency(order.subtotal, invoiceLang)}
                  </span>
                </div>
                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-[#0F766E] font-bold">
                    <span>
                      {t.discount} {order.couponCode ? `(${order.couponCode})` : ''}
                    </span>
                    <span>- {formatCurrency(order.discount, invoiceLang)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#475569]">
                  <span>{t.shippingShort}</span>
                  <span className="text-[#0B1622] font-bold">
                    {Number(order.shippingFee) === 0
                      ? t.free
                      : formatCurrency(order.shippingFee, invoiceLang)}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t-2 border-[#0B1622] pt-2 mt-1.5 text-sm font-extrabold text-[#0B1622]">
                  <span>{t.totalShort}</span>
                  <span>{formatCurrency(order.total, invoiceLang)}</span>
                </div>
              </div>

              {/* Thermal Barcode + Confirmation Code + QR Block */}
              <div className="rounded-xl border border-dashed border-[#94A3B8] bg-[#FAFDFE] p-2.5 text-center space-y-2">
                <p className="text-[10px] font-extrabold text-[#007CA3]">{t.barcodeSectionTitle}</p>
                {barcodeSvgThermal && (
                  <div
                    className="flex justify-center overflow-hidden"
                    dangerouslySetInnerHTML={{ __html: barcodeSvgThermal }}
                  />
                )}
                {confirmCode && (
                  <div>
                    <p className="text-[9.5px] font-bold text-[#475569]">{t.deliveryCodeLabel}</p>
                    <span
                      dir="ltr"
                      style={{ backgroundColor: '#0B1622', color: '#FFFFFF' }}
                      className="inline-block mt-0.5 rounded-lg px-3 py-1 font-mono text-sm font-extrabold tracking-[0.2em]"
                    >
                      {confirmCode}
                    </span>
                  </div>
                )}
                {qrSvg && (
                  <div className="flex flex-col items-center pt-1">
                    <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
                    <span className="text-[9px] font-bold text-[#475569] mt-1">{t.qrLabel}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-dashed border-[#94A3B8] pt-2.5 text-center text-[10px] text-[#64748B] space-y-0.5">
                <p>{t.thankYouTitle}</p>
                <p dir="ltr">piovera-cosmatics.vercel.app/track</p>
              </div>
            </div>
          ) : (
            <div className="invoice-paper w-full rounded-2xl border border-[#E2EFF6] shadow-md overflow-hidden text-start">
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
                        {t.customerService} <span dir="ltr">{storePhone}</span>
                      </p>
                    </div>
                  </div>

                  <div className={isRtl ? 'sm:text-left' : 'sm:text-right'}>
                    <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#00B2E3] uppercase">
                      {t.salesInvoiceKicker}
                    </p>
                    <h4 className="text-xl sm:text-2xl font-extrabold text-[#0B1622] leading-tight">
                      {t.salesInvoiceTitle}
                    </h4>
                    <p className="text-xs font-extrabold text-[#007CA3] mt-0.5" dir="ltr">
                      {invoiceNumber}
                    </p>
                    <p className="text-[11.5px] text-[#64748B] mt-0.5">
                      {formatDateTime(order.createdAt, invoiceLang)}
                    </p>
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
                    <p className="text-[11px] font-extrabold text-[#008BB8]">{t.customerDeliveryTitle}</p>
                    <p className="text-sm sm:text-[15px] font-extrabold text-[#0B1622]">
                      {order.customer?.fullName}
                    </p>
                    <p className="text-xs text-[#334155]">
                      {t.phoneLabel}{' '}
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
                      {t.addressLabel}{' '}
                      <strong className="text-[#0B1622]">{governorateLabel}</strong> —{' '}
                      {order.customer?.city}
                      {commaSep}
                      {order.customer?.address}
                    </p>
                  </div>

                  <div className="md:col-span-5 md:border-s md:border-[#DCEBF2] md:ps-5 space-y-1.5 text-xs">
                    <p className="text-[11px] font-extrabold text-[#008BB8] mb-2">{t.orderSummaryTitle}</p>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>{t.orderNumber}</span>
                      <strong className="text-[#0B1622]" dir="ltr">{order.orderCode}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>{t.paymentMethod}</span>
                      <strong className="text-[#0B1622]">{paymentLabel}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>{t.paymentStatus}</span>
                      <strong className="text-[#0B1622]">{isPaid ? t.verified : t.underReview}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>{t.senderAccount}</span>
                      <strong className="text-[#0B1622] truncate max-w-[160px]" dir="ltr">
                        {order.payment?.senderIdentifier || '—'}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span>{t.piecesCount}</span>
                      <strong className="text-[#0B1622]">{totalPieces}</strong>
                    </div>
                  </div>
                </div>

                {/* Airy Luxury Line-Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-start border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr
                        style={{
                          backgroundColor: '#F1F8FC',
                          borderTop: '1px solid #DCEBF2',
                          borderBottom: '2px solid #00B2E3',
                        }}
                      >
                        <th className="py-3 px-3 text-center w-10 text-[11px] font-extrabold text-[#0F3D5E]">#</th>
                        <th className="py-3 px-3 text-start text-[11px] font-extrabold text-[#0F3D5E]">
                          {t.colProduct}
                        </th>
                        <th className="py-3 px-3 text-center text-[11px] font-extrabold text-[#0F3D5E]">
                          {t.colQty}
                        </th>
                        <th className="py-3 px-3 text-center text-[11px] font-extrabold text-[#0F3D5E]">
                          {t.colUnitPrice}
                        </th>
                        <th className="py-3 px-3 text-center text-[11px] font-extrabold text-[#0F3D5E]">
                          {t.colTotal}
                        </th>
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
                            <td className="py-3 px-3 font-bold text-[#0B1622]">
                              {localizeItemName(item.name, invoiceLang, item.id)}
                            </td>
                            <td className="py-3 px-3 text-center font-bold text-[#334155]">{qty}</td>
                            <td className="py-3 px-3 text-center text-[#475569] whitespace-nowrap">
                              {formatCurrency(unit, invoiceLang)}
                            </td>
                            <td className="py-3 px-3 text-center font-extrabold text-[#0B1622] whitespace-nowrap">
                              {formatCurrency(unit * qty, invoiceLang)}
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
                          <p className="font-extrabold text-[#0B1622]">{t.shippingNotesTitle}</p>
                          <p className="leading-relaxed">{order.customer.notes}</p>
                        </>
                      ) : (
                        <>
                          <p className="font-extrabold text-[#0B1622]">{t.thankYouTitle}</p>
                          <p className="leading-relaxed">{t.thankYouBody}</p>
                        </>
                      )}
                      <div
                        style={{ backgroundColor: '#F1F8FC', borderColor: '#94D6EC', color: '#0F3D5E' }}
                        className="inline-flex items-center gap-2 rounded-lg border border-dashed px-3 py-1.5 text-[11px] font-bold"
                      >
                        <span>{t.trackingCodeLabel}</span>
                        <span dir="ltr">{order.orderCode}</span>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-1.5">
                    <div className="flex items-center justify-between py-2 px-1 text-xs text-[#475569] border-b border-[#F1F7FA]">
                      <span>{t.subtotal}</span>
                      <strong className="text-[#0B1622]">{formatCurrency(order.subtotal, invoiceLang)}</strong>
                    </div>
                    {Number(order.discount) > 0 && (
                      <div className="flex items-center justify-between py-2 px-1 text-xs font-bold text-[#0F766E] border-b border-[#F1F7FA]">
                        <span>
                          {t.discount} {order.couponCode ? `(${order.couponCode})` : ''}
                        </span>
                        <span>- {formatCurrency(order.discount, invoiceLang)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-2 px-1 text-xs text-[#475569] border-b border-[#F1F7FA]">
                      <span>{t.shippingFees}</span>
                      <strong className="text-[#0B1622]">
                        {Number(order.shippingFee) === 0
                          ? t.free
                          : formatCurrency(order.shippingFee, invoiceLang)}
                      </strong>
                    </div>

                    <div
                      style={{
                        backgroundColor: '#EBF8FD',
                        borderColor: '#9ADDF2',
                      }}
                      className="flex items-center justify-between rounded-xl border-[1.5px] px-4 py-3 mt-2"
                    >
                      <span className="text-xs sm:text-sm font-extrabold text-[#0B1622]">
                        {t.grandTotal}
                      </span>
                      <span className="text-base sm:text-lg font-extrabold text-[#007CA3]">
                        {formatCurrency(order.total, invoiceLang)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Barcode + Delivery Confirmation Code + Quick-Scan QR Banner */}
                <div
                  style={{ borderColor: '#94D6EC', backgroundColor: '#F8FCFE' }}
                  className="rounded-2xl border-[1.5px] border-dashed p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="flex-1 min-w-0 space-y-2 w-full">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#007CA3]">
                      <ScanBarcode className="w-4 h-4 shrink-0" />
                      <span>{t.barcodeSectionTitle}</span>
                    </div>
                    <p className="text-[11px] text-[#475569] leading-relaxed">
                      {t.barcodeScanHint}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {barcodeSvgA4 && (
                        <div className="rounded-xl bg-white border border-[#DCEBF2] px-3 py-1.5 max-w-full overflow-x-auto">
                          <div dangerouslySetInnerHTML={{ __html: barcodeSvgA4 }} />
                        </div>
                      )}

                      {confirmCode && (
                        <div
                          style={{ backgroundColor: '#0B1622', color: '#FFFFFF' }}
                          className="rounded-xl px-4 py-2.5 text-center min-w-[140px]"
                        >
                          <span
                            style={{ color: '#7DE8FF' }}
                            className="block text-[9.5px] font-bold"
                          >
                            {t.deliveryCodeLabel}
                          </span>
                          <div className="mt-0.5 flex items-center justify-center gap-2">
                            <span
                              dir="ltr"
                              className="font-mono text-lg font-extrabold tracking-[0.22em]"
                            >
                              {confirmCode}
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyCode}
                              title="Copy code"
                              style={{ color: '#7DE8FF' }}
                              className="p-1 rounded-md hover:bg-white/10 transition-colors"
                            >
                              {copiedCode ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {qrSvg && (
                    <div className="rounded-xl bg-white border border-[#DCEBF2] p-2.5 text-center shrink-0">
                      <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
                      <p className="text-[9.5px] font-extrabold text-[#0F3D5E] mt-1">
                        {t.qrLabel}
                      </p>
                    </div>
                  )}
                </div>

                {/* Editorial Footer */}
                <div className="pt-4 border-t border-[#E5F0F6] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <span>
                    <strong className="text-[#0B1622]">Piovera Cosmatics</strong> — GO SMOOTH Hair Care
                  </span>
                  <span>
                    {t.trackOrderFooter} <span dir="ltr">piovera-cosmatics.vercel.app/track</span>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Close + Print */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DCEBF2]">
          <Button variant="secondary" size="sm" onClick={onClose} className="min-h-[42px]">
            {t.closeBtn}
          </Button>
          <Button
            variant="gold"
            size="sm"
            onClick={handlePrint}
            className="min-h-[42px] bg-gradient-to-l from-[#00B2E3] to-[#008BB8]"
          >
            <Printer className="w-4 h-4" />
            <span>{t.printNowBtn}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
