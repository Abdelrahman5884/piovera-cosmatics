import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Minus,
  ShoppingBag,
  MapPin,
  User,
  Phone,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Layers,
  Package,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import PaymentMethodBox from './PaymentMethodBox';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { storage } from '../../services/storage';
import { formatCurrency } from '../../utils/formatters';

function getDraftKey(orderCode) {
  return `order_addon_draft_${String(orderCode || '').toUpperCase()}`;
}

export default function AddToOrderModal({ order, onClose, onSuccess }) {
  const { approvedProducts, activeBundles, addItemsToOrder, addToast } = useStore();
  const { lang, dict, localizeProduct, localizeBundle, localizeGovernorate } = useLanguage();
  const tr = dict.track.addModal;

  const [catalogTab, setCatalogTab] = useState('products'); // 'products' | 'bundles'
  const [quantities, setQuantities] = useState({}); // { [key]: qty }
  const [paymentMethod, setPaymentMethod] = useState('instapay');
  const [senderIdentifier, setSenderIdentifier] = useState('');
  const [receiptImage, setReceiptImage] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const itemsSectionRef = useRef(null);
  const senderInputRef = useRef(null);
  const receiptSectionRef = useRef(null);

  // Restore per-order add-on draft (or prefill from existing order's payment method & sender)
  useEffect(() => {
    if (!order) return;
    const saved = storage.get(getDraftKey(order.orderCode), null);
    if (saved && typeof saved === 'object') {
      setQuantities(saved.quantities && typeof saved.quantities === 'object' ? saved.quantities : {});
      setPaymentMethod(
        saved.paymentMethod === 'vodafone_cash'
          ? 'vodafone_cash'
          : saved.paymentMethod === 'instapay'
            ? 'instapay'
            : order.payment?.method === 'vodafone_cash'
              ? 'vodafone_cash'
              : 'instapay'
      );
      setSenderIdentifier(
        typeof saved.senderIdentifier === 'string' && saved.senderIdentifier.trim()
          ? saved.senderIdentifier
          : order.payment?.senderIdentifier || ''
      );
    } else {
      setQuantities({});
      setPaymentMethod(order.payment?.method === 'vodafone_cash' ? 'vodafone_cash' : 'instapay');
      setSenderIdentifier(order.payment?.senderIdentifier || '');
    }
    setReceiptImage('');
    setReceiptName('');
    setErrors({});
    setCatalogTab('products');
  }, [order?.id, order?.orderCode]);

  // Persist add-on draft automatically so switching to InstaPay/Vodafone Cash app never loses selection
  useEffect(() => {
    if (!order?.orderCode) return;
    storage.set(getDraftKey(order.orderCode), {
      quantities,
      paymentMethod,
      senderIdentifier,
    });
  }, [order?.orderCode, quantities, paymentMethod, senderIdentifier]);

  const catalogItems = useMemo(() => {
    const prods = approvedProducts.map((p) => {
      const loc = localizeProduct(p);
      return {
        key: `prod:${p.id}`,
        id: p.id,
        name: loc.name,
        rawName: p.name,
        price: Number(p.price) || 0,
        image: p.image,
        stock: p.stock ?? 99,
        isBundle: false,
        bundleProductIds: [],
      };
    });
    const bunds = activeBundles.map((b) => {
      const loc = localizeBundle(b);
      return {
        key: `bundle:${b.id}`,
        id: b.id,
        name: loc.name,
        rawName: b.name,
        price: Number(b.price) || 0,
        image: b.image,
        stock: 10,
        isBundle: true,
        bundleProductIds: b.productIds || [],
      };
    });
    return { prods, bunds, all: [...prods, ...bunds] };
  }, [approvedProducts, activeBundles, localizeProduct, localizeBundle]);

  const selectedItems = useMemo(() => {
    return catalogItems.all
      .map((item) => {
        const qty = Number(quantities[item.key] || 0);
        if (qty <= 0) return null;
        return {
          id: item.id,
          name: item.rawName,
          displayName: item.name,
          price: item.price,
          quantity: qty,
          image: item.image,
          isBundle: item.isBundle,
          bundleProductIds: item.bundleProductIds,
        };
      })
      .filter(Boolean);
  }, [catalogItems.all, quantities]);

  const selectedCount = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.quantity, 0),
    [selectedItems]
  );

  const addedSubtotal = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [selectedItems]
  );

  if (!order) return null;

  const newCombinedTotal = (Number(order.total) || 0) + addedSubtotal;

  const adjustQty = (item, delta) => {
    setQuantities((prev) => {
      const current = Number(prev[item.key] || 0);
      const next = Math.max(0, Math.min(item.stock ?? 99, current + delta));
      const copy = { ...prev };
      if (next <= 0) {
        delete copy[item.key];
      } else {
        copy[item.key] = next;
      }
      return copy;
    });
    if (errors.items) setErrors((p) => ({ ...p, items: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (selectedItems.length === 0) {
      nextErrors.items = tr.selectItemsError;
    }
    if (senderIdentifier.trim().length < 4) {
      nextErrors.senderIdentifier =
        paymentMethod === 'instapay'
          ? dict.checkout.errors.senderInstapay
          : dict.checkout.errors.senderVodafone;
    }
    if (!receiptImage) {
      nextErrors.receiptImage = dict.checkout.errors.receiptImage;
    }

    setErrors(nextErrors);

    if (nextErrors.items) {
      itemsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (nextErrors.senderIdentifier) {
      senderInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => senderInputRef.current?.focus({ preventScroll: true }), 260);
    } else if (nextErrors.receiptImage) {
      receiptSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      addToast(dict.checkout.reviewFieldsToast, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await addItemsToOrder(order.orderCode, {
        phone: order.customer?.phone || '',
        items: selectedItems.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
          isBundle: i.isBundle,
          bundleProductIds: i.bundleProductIds,
        })),
        payment: {
          method: paymentMethod,
          senderIdentifier: senderIdentifier.trim(),
          receiptImage,
          receiptName,
        },
      });

      storage.remove(getDraftKey(order.orderCode));
      addToast(tr.successToast(order.orderCode));
      onSuccess?.(updated);
      onClose?.();
    } catch (err) {
      addToast(err?.message || tr.errorToast, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const visibleList = catalogTab === 'bundles' ? catalogItems.bunds : catalogItems.prods;

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      maxWidth="max-w-2xl"
      title={tr.title(order.orderCode)}
      subtitle={tr.subtitle}
    >
      <form
        onSubmit={handleSubmit}
        className="p-3.5 sm:p-6 space-y-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 text-start"
        noValidate
      >
        {/* Step 1: Same Existing Customer & Shipping Details */}
        <div className="rounded-2xl bg-[#EEF7FB] border border-[#BDE7F6] p-3.5 sm:p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#007CA3]">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#00B2E3]" />
              <span>{tr.sameDetailsBadge}</span>
            </span>
            <span className="rounded-full bg-white border border-[#B6E6F6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#166534]">
              {tr.noExtraShipping}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#334155]">
            <p className="flex items-center gap-1.5 font-bold text-[#0F172A]">
              <User className="w-3.5 h-3.5 text-[#008BB8] shrink-0" />
              <span className="truncate">{order.customer?.fullName}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#008BB8] shrink-0" />
              <span dir="ltr" className="font-bold text-[#0F172A]">
                {order.customer?.phone}
              </span>
            </p>
            <p className="sm:col-span-2 flex items-start gap-1.5 text-[#475569]">
              <MapPin className="w-3.5 h-3.5 text-[#008BB8] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#0F172A]">
                  {localizeGovernorate(order.customer?.governorate)}
                </strong>
                {order.customer?.city ? ` — ${order.customer.city}` : ''}
                {order.customer?.address ? `، ${order.customer.address}` : ''}
              </span>
            </p>
          </div>
        </div>

        {/* Step 2: Select Additional Products / Bundles */}
        <div
          ref={itemsSectionRef}
          className={`rounded-2xl bg-white border p-3.5 sm:p-4 space-y-3 ${
            errors.items ? 'border-[#C24141]' : 'border-[#DCEBF2]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EEF7FB]">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#E6F7FC] text-[#008BB8] text-xs font-extrabold flex items-center justify-center shrink-0">
                1
              </span>
              <ShoppingBag className="w-4 h-4 text-[#008BB8] shrink-0" />
              <h4 className="text-sm font-extrabold text-[#111111]">
                {tr.selectItemsHeading}
              </h4>
            </div>

            {catalogItems.bunds.length > 0 && (
              <div className="inline-flex rounded-xl bg-[#F4FAFD] border border-[#DCEBF2] p-0.5">
                <button
                  type="button"
                  onClick={() => setCatalogTab('products')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    catalogTab === 'products'
                      ? 'bg-[#00B2E3] text-white'
                      : 'text-[#475569] hover:text-[#111111]'
                  }`}
                >
                  <Package className="w-3 h-3" />
                  <span>{tr.productsTab}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogTab('bundles')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    catalogTab === 'bundles'
                      ? 'bg-[#00B2E3] text-white'
                      : 'text-[#475569] hover:text-[#111111]'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>{tr.bundlesTab}</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2.5 max-h-[260px] overflow-y-auto overscroll-contain pe-0.5">
            {visibleList.map((item) => {
              const qty = Number(quantities[item.key] || 0);
              const outOfStock = item.stock !== undefined && item.stock <= 0;

              return (
                <div
                  key={item.key}
                  className={`flex items-center justify-between gap-2.5 rounded-xl border p-2.5 transition-colors ${
                    qty > 0
                      ? 'border-[#00B2E3] bg-[#F0FAFD]'
                      : 'border-[#E6F2F8] bg-[#FBFDFF]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-[#EEF7FB] border border-[#DCEBF2] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#0F172A] line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs font-extrabold text-[#008BB8] mt-0.5">
                        {formatCurrency(item.price, lang)}
                      </p>
                    </div>
                  </div>

                  {outOfStock ? (
                    <span className="text-[11px] font-bold text-[#A63A3A] shrink-0">
                      {dict.products.outOfStockShort}
                    </span>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => adjustQty(item, 1)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0B1622] hover:bg-[#16283B] text-white px-3 py-2 text-xs font-bold shrink-0 active:scale-95 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#38C6F0]" />
                      <span>{dict.products.addShort}</span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#8ADBF4] px-1.5 py-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustQty(item, -1)}
                        aria-label={dict.products.decreaseQty}
                        className="w-7 h-7 rounded-lg bg-[#F4FAFD] hover:bg-[#E6F7FC] flex items-center justify-center text-[#0F172A]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-[20px] text-center text-xs font-extrabold text-[#0F172A]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQty(item, 1)}
                        aria-label={dict.products.increaseQty}
                        className="w-7 h-7 rounded-lg bg-[#00B2E3] hover:bg-[#0094BF] flex items-center justify-center text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {errors.items && (
            <p className="text-xs text-[#A63A3A] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.items}</span>
            </p>
          )}

          {selectedCount > 0 && (
            <div className="rounded-xl bg-[#EEF7FB] border border-[#CBE8F5] px-3.5 py-2.5 space-y-1 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-2 text-[#475569]">
                <span>{tr.selectedSummary(selectedCount)}</span>
                <span className="font-bold text-[#166534]">{tr.noExtraShipping}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#D4E6F0]">
                <span className="font-extrabold text-[#0F172A]">{tr.extraAmountLabel}</span>
                <span className="text-base sm:text-lg font-extrabold text-[#008BB8]">
                  {formatCurrency(addedSubtotal, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                <span>{tr.newTotalLabel}</span>
                <span className="font-bold text-[#0F172A]">
                  {formatCurrency(newCombinedTotal, lang)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Step 3: Upload New Payment Transfer Screenshot */}
        <div className="rounded-2xl bg-white border border-[#DCEBF2] p-3.5 sm:p-4">
          <PaymentMethodBox
            stepNumber={2}
            method={paymentMethod}
            onMethodChange={(next) => {
              setPaymentMethod(next);
              if (errors.senderIdentifier) setErrors((p) => ({ ...p, senderIdentifier: '' }));
            }}
            senderIdentifier={senderIdentifier}
            onSenderChange={(v) => {
              setSenderIdentifier(v);
              if (errors.senderIdentifier) setErrors((p) => ({ ...p, senderIdentifier: '' }));
            }}
            receiptImage={receiptImage}
            receiptName={receiptName}
            onReceiptChange={(img, name) => {
              setReceiptImage(img);
              setReceiptName(name);
              if (errors.receiptImage) setErrors((p) => ({ ...p, receiptImage: '' }));
            }}
            senderInputRef={(el) => {
              senderInputRef.current = el;
            }}
            receiptSectionRef={(el) => {
              receiptSectionRef.current = el;
            }}
            errors={errors}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="w-full min-h-[50px] text-sm sm:text-base shadow-lg"
        >
          <ShieldCheck className="w-5 h-5 text-[#38C6F0] shrink-0" />
          <span className="truncate">
            {submitting
              ? tr.submittingBtn
              : addedSubtotal > 0
                ? `${tr.submitBtn} (${formatCurrency(addedSubtotal, lang)})`
                : tr.submitBtn}
          </span>
        </Button>
      </form>
    </Modal>
  );
}
