import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Copy,
  Check,
  Upload,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
  Smartphone,
  Landmark,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { LUXURY_EASE } from '../../utils/formatters';

const MAX_RECEIPT_SIZE_MB = 5;

export default function PaymentMethodBox({
  stepNumber,
  method,
  onMethodChange,
  senderIdentifier,
  onSenderChange,
  receiptImage,
  receiptName,
  onReceiptChange,
  senderInputRef,
  receiptSectionRef,
  errors = {},
}) {
  const { settings, addToast } = useStore();
  const { lang, isRtl, dict } = useLanguage();
  const [copiedField, setCopiedField] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  const payment = settings.payment;
  const vodafoneDisplayName =
    lang === 'en' && /محفظة\s*بيوفيرا/.test(payment.vodafoneCashName || '')
      ? 'PIOVERA — Official Wallet'
      : payment.vodafoneCashName;

  const handleCopy = async (value, key, label) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedField(key);
    addToast(dict.payment.copiedToast(label));
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError(dict.payment.invalidFileType);
      return;
    }

    if (file.size > MAX_RECEIPT_SIZE_MB * 1024 * 1024) {
      setUploadError(dict.payment.fileTooLarge(MAX_RECEIPT_SIZE_MB));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onReceiptChange(String(reader.result || ''), file.name);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const inputAlignClass = isRtl ? 'text-right' : 'text-left';

  return (
    <div className="space-y-4 text-start">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EEF7FB]">
        <div className="flex items-center gap-2 min-w-0">
          {stepNumber && (
            <span className="w-6 h-6 rounded-lg bg-[#E6F7FC] text-[#008BB8] text-xs font-extrabold flex items-center justify-center shrink-0">
              {stepNumber}
            </span>
          )}
          <h4 className="text-sm font-extrabold text-[#111111]">{dict.payment.heading}</h4>
        </div>
        <span className="rounded-full bg-[#E6F7FC] px-2.5 py-0.5 text-[11px] font-bold text-[#008BB8] shrink-0">
          {dict.payment.fastVerification}
        </span>
      </div>

      {/* Method Selector Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {[
          {
            id: 'instapay',
            title: 'InstaPay',
            subtitle: dict.payment.instapaySubtitle,
            icon: Landmark,
            accent: 'text-[#5E3B8C]',
          },
          {
            id: 'vodafone_cash',
            title: 'Vodafone Cash',
            subtitle: dict.payment.vodafoneSubtitle,
            icon: Smartphone,
            accent: 'text-[#C81E1E]',
          },
        ].map((opt) => {
          const Icon = opt.icon;
          const active = method === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onMethodChange(opt.id)}
              className={`relative rounded-2xl border p-3 sm:p-3.5 text-start transition-all active:scale-[0.98] ${
                active
                  ? 'border-[#00B2E3] bg-[#E6F7FC] ring-2 ring-[#00B2E3]/20'
                  : 'border-[#D4E6F0] bg-[#FBFDFF] hover:border-[#00B2E3]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`w-8 h-8 rounded-xl bg-white border border-[#D8EAF3] flex items-center justify-center shrink-0 ${opt.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    active ? 'border-[#00B2E3]' : 'border-[#B8D7E8]'
                  }`}
                >
                  {active && <span className="w-2 h-2 rounded-full bg-[#00B2E3]" />}
                </span>
              </div>
              <p className="mt-2.5 text-[13px] sm:text-sm font-extrabold text-[#111111] leading-tight">
                {opt.title}
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{opt.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Dynamic Transfer Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={method}
          initial={{ opacity: 0, height: 0, y: 6 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -6 }}
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
          className="overflow-hidden"
        >
          <div className="rounded-2xl bg-[#111111] text-white p-3.5 sm:p-4 border border-[#00B2E3]/35">
            {method === 'vodafone_cash' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs text-[#B8D4E6]">
                    {dict.payment.vodafoneWalletLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7CD8F5]">
                    {vodafoneDisplayName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white/8 px-3 py-2.5 border border-white/10">
                  <span
                    className="text-base sm:text-lg font-extrabold tracking-wider text-[#F6FAFD] break-all"
                    dir="ltr"
                  >
                    {payment.vodafoneCashNumber}
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() =>
                      handleCopy(
                        payment.vodafoneCashNumber,
                        'vodafone',
                        dict.payment.vodafoneCopyLabel
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#00B2E3] hover:bg-[#0094BF] px-3 py-2 text-xs font-bold text-white transition-colors shrink-0"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copiedField === 'vodafone' ? (
                        <motion.span
                          key="copied"
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                          className="inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{dict.payment.copied}</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          className="inline-flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{dict.payment.copyNumber}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs text-[#B8D4E6]">
                    {dict.payment.instapayAccountLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7CD8F5]">
                    {payment.instaPayName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-white/8 px-3 py-2.5 border border-white/10">
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-sm sm:text-base font-extrabold text-[#F6FAFD] break-all leading-snug"
                      dir="ltr"
                    >
                      {payment.instaPayHandle}
                    </p>
                    {payment.instaPayNumber && (
                      <p className="text-xs text-[#B8D4E6] mt-0.5 break-all" dir="ltr">
                        {payment.instaPayNumber}
                      </p>
                    )}
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() =>
                      handleCopy(
                        payment.instaPayHandle,
                        'instapay',
                        dict.payment.instapayCopyLabel
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#00B2E3] hover:bg-[#0094BF] px-3 py-2 text-xs font-bold text-white transition-colors shrink-0"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copiedField === 'instapay' ? (
                        <motion.span
                          key="copied"
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                          className="inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{dict.payment.copied}</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          className="inline-flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{dict.payment.copyNumber}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>

                {payment.instaPayLink && (
                  <a
                    href={payment.instaPayLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-[#38C6F0]/35 px-3.5 py-2.5 text-xs font-bold text-[#7CD8F5] active:scale-[0.99] transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>{dict.payment.openInstapayLink}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Sender Identifier */}
      <div>
        <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
          {method === 'instapay'
            ? dict.payment.senderLabelInstapay
            : dict.payment.senderLabelVodafone}
        </label>
        <input
          ref={senderInputRef}
          type={method === 'vodafone_cash' ? 'tel' : 'text'}
          inputMode={method === 'vodafone_cash' ? 'tel' : 'text'}
          dir="ltr"
          value={senderIdentifier}
          onChange={(e) => onSenderChange(e.target.value)}
          placeholder={
            method === 'instapay' ? dict.payment.senderPlaceholderInstapay : '010xxxxxxxx'
          }
          className={`w-full min-h-[46px] sm:min-h-[42px] rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] ${inputAlignClass} transition-colors focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3] ${
            errors.senderIdentifier ? 'border-[#C24141] bg-[#FFF9F9]' : 'border-[#C6DFEC]'
          }`}
        />
        {errors.senderIdentifier && (
          <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errors.senderIdentifier}</span>
          </p>
        )}
      </div>

      {/* Payment Receipt Upload + Instant Preview */}
      <div ref={receiptSectionRef}>
        <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
          {dict.payment.receiptLabel}
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {!receiptImage ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`w-full rounded-2xl border-2 border-dashed p-4 sm:p-5 text-center transition-colors bg-[#FBFDFF] hover:bg-[#F2FAFD] active:scale-[0.99] ${
              errors.receiptImage || uploadError
                ? 'border-[#C24141] bg-[#FFF9F9]'
                : 'border-[#B8D7E8] hover:border-[#00B2E3]'
            }`}
          >
            <div className="w-11 h-11 rounded-2xl bg-[#EEF7FB] text-[#008BB8] mx-auto flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <p className="mt-2.5 text-sm font-bold text-[#111111]">
              {dict.payment.uploadPrompt}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {dict.payment.uploadHint(MAX_RECEIPT_SIZE_MB)}
            </p>
          </button>
        ) : (
          <div className="rounded-2xl border border-[#38C6F0] bg-[#F8FCFE] p-3 flex items-center gap-3">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#EEF7FB] border border-[#D8EAF3] shrink-0">
              <img
                src={receiptImage}
                alt={dict.payment.receiptAlt}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#3B593B]">
                <ImageIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">{dict.payment.receiptAttached}</span>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B] truncate">
                {receiptName || 'receipt.png'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#CBE8F5] px-2.5 py-1.5 text-xs font-bold text-[#008BB8] hover:border-[#00B2E3] active:scale-95 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span>{dict.payment.replaceImage}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onReceiptChange('', '')}
                  className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#F2D0D0] px-2.5 py-1.5 text-xs font-bold text-[#A63A3A] hover:bg-[#FFF5F5] active:scale-95 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{dict.payment.removeImage}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {(uploadError || errors.receiptImage) && (
          <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{uploadError || errors.receiptImage}</span>
          </p>
        )}
      </div>
    </div>
  );
}
