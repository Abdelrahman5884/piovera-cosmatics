import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Copy,
  Check,
  Upload,
  Image as ImageIcon,
  RefreshCw,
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
  method,
  onMethodChange,
  senderIdentifier,
  onSenderChange,
  receiptImage,
  receiptName,
  onReceiptChange,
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
  };

  const inputAlignClass = isRtl ? 'text-right' : 'text-left';

  return (
    <div className="space-y-4 text-start">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-extrabold text-[#111111]">{dict.payment.heading}</h4>
        <span className="text-[11px] font-semibold text-[#008BB8]">
          {dict.payment.fastVerification}
        </span>
      </div>

      {/* Method Selector Cards */}
      <div className="grid grid-cols-2 gap-3">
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
              className={`relative rounded-2xl border p-3.5 text-start transition-all ${
                active
                  ? 'border-[#00B2E3] bg-[#E6F7FC] ring-2 ring-[#00B2E3]/20'
                  : 'border-[#D4E6F0] bg-white hover:border-[#00B2E3]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-8 h-8 rounded-xl bg-[#F6FAFD] border border-[#D8EAF3] flex items-center justify-center ${opt.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    active ? 'border-[#00B2E3]' : 'border-[#B8D7E8]'
                  }`}
                >
                  {active && <span className="w-2 h-2 rounded-full bg-[#00B2E3]" />}
                </span>
              </div>
              <p className="mt-2.5 text-sm font-bold text-[#111111]">{opt.title}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">{opt.subtitle}</p>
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
          transition={{ duration: 0.3, ease: LUXURY_EASE }}
          className="overflow-hidden"
        >
          <div className="rounded-2xl bg-[#111111] text-white p-4 border border-[#00B2E3]/35">
            {method === 'vodafone_cash' ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#B8D4E6]">
                    {dict.payment.vodafoneWalletLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7CD8F5]">
                    {vodafoneDisplayName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/8 px-3.5 py-2.5 border border-white/10">
                  <span
                    className="text-base sm:text-lg font-extrabold tracking-wider text-[#F6FAFD]"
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#00B2E3] hover:bg-[#0094BF] px-3 py-1.5 text-xs font-bold text-white transition-colors shrink-0"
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
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#B8D4E6]">
                    {dict.payment.instapayAccountLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7CD8F5]">
                    {payment.instaPayName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/8 px-3.5 py-2.5 border border-white/10">
                  <div className="min-w-0">
                    <p
                      className="text-sm sm:text-base font-extrabold text-[#F6FAFD] truncate"
                      dir="ltr"
                    >
                      {payment.instaPayHandle}
                    </p>
                    {payment.instaPayNumber && (
                      <p className="text-xs text-[#B8D4E6] mt-0.5" dir="ltr">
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#00B2E3] hover:bg-[#0094BF] px-3 py-1.5 text-xs font-bold text-white transition-colors shrink-0"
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
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7CD8F5] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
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
        <label className="block text-xs font-bold text-[#111111] mb-1.5">
          {method === 'instapay'
            ? dict.payment.senderLabelInstapay
            : dict.payment.senderLabelVodafone}
        </label>
        <input
          type="text"
          dir="ltr"
          value={senderIdentifier}
          onChange={(e) => onSenderChange(e.target.value)}
          placeholder={
            method === 'instapay' ? dict.payment.senderPlaceholderInstapay : '010xxxxxxxx'
          }
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm ${inputAlignClass} focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40 ${
            errors.senderIdentifier ? 'border-[#C24141]' : 'border-[#C6DFEC]'
          }`}
        />
        {errors.senderIdentifier && (
          <p className="mt-1 text-xs text-[#A63A3A] flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {errors.senderIdentifier}
          </p>
        )}
      </div>

      {/* Payment Receipt Upload + Instant Preview */}
      <div>
        <label className="block text-xs font-bold text-[#111111] mb-1.5">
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
            className={`w-full rounded-2xl border-2 border-dashed p-5 text-center transition-colors bg-white hover:bg-[#F6FAFD] ${
              errors.receiptImage || uploadError
                ? 'border-[#C24141]'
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
          <div className="rounded-2xl border border-[#38C6F0] bg-white p-3 flex items-center gap-3.5">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#EEF7FB] border border-[#D8EAF3] shrink-0">
              <img
                src={receiptImage}
                alt={dict.payment.receiptAlt}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#3B593B]">
                <ImageIcon className="w-4 h-4 shrink-0" />
                <span>{dict.payment.receiptAttached}</span>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B] truncate">
                {receiptName || 'receipt.png'}
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#008BB8] hover:text-[#111111]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{dict.payment.replaceImage}</span>
              </button>
            </div>
          </div>
        )}

        {(uploadError || errors.receiptImage) && (
          <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {uploadError || errors.receiptImage}
          </p>
        )}
      </div>
    </div>
  );
}
