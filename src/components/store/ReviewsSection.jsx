import { useMemo, useState } from 'react';
import {
  Star,
  ChevronDown,
  ChevronUp,
  Pencil,
  Check,
  X,
  MessageSquareHeart,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import ScrollReveal from '../common/ScrollReveal';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';

const MOBILE_INITIAL_COUNT = 2;

export default function ReviewsSection() {
  const {
    reviews,
    canEditReview,
    updateCustomerReview,
    lookupCustomerReview,
    saveOrderReview,
    addToast,
  } = useStore();
  const { dict, isRtl, localizeReview } = useLanguage();

  const visibleReviews = useMemo(
    () => reviews.filter((r) => r.isApproved !== false),
    [reviews]
  );

  const [showAllMobile, setShowAllMobile] = useState(false);
  const remainingCount = Math.max(0, visibleReviews.length - MOBILE_INITIAL_COUNT);

  // Inline edit state for customer's own reviews on this device
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editRating, setEditRating] = useState(5);
  const [savingInline, setSavingInline] = useState(false);

  // Lookup modal state (edit/add review from any device via Order Code + Phone)
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupOrderCode, setLookupOrderCode] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [verifiedTarget, setVerifiedTarget] = useState(null); // { order, review, phone }
  const [modalText, setModalText] = useState('');
  const [modalRating, setModalRating] = useState(5);
  const [modalSaving, setModalSaving] = useState(false);

  const startInlineEdit = (rawReview) => {
    setEditingId(rawReview.id);
    setEditText(rawReview.text || '');
    setEditRating(rawReview.rating || 5);
  };

  const cancelInlineEdit = () => {
    setEditingId(null);
    setEditText('');
    setEditRating(5);
  };

  const handleSaveInline = async (rawReview) => {
    if (editText.trim().length < 2) {
      addToast(dict.reviews.minCommentError, 'error');
      return;
    }
    setSavingInline(true);
    try {
      await updateCustomerReview(rawReview.id, {
        text: editText.trim(),
        rating: editRating,
      });
      addToast(dict.reviews.updatedToast);
      cancelInlineEdit();
    } catch (err) {
      addToast(err?.message || dict.checkout.orderFailedToast, 'error');
    } finally {
      setSavingInline(false);
    }
  };

  const openLookupModal = () => {
    setLookupOpen(true);
    setLookupError('');
    setVerifiedTarget(null);
    setModalText('');
    setModalRating(5);
  };

  const closeLookupModal = () => {
    setLookupOpen(false);
    setLookupError('');
    setVerifiedTarget(null);
  };

  const handleLookupSubmit = async (e) => {
    e.preventDefault();
    setLookupError('');
    if (!lookupOrderCode.trim() || !lookupPhone.trim()) {
      setLookupError(dict.reviews.lookupModalSubtitle);
      return;
    }

    setLookupBusy(true);
    try {
      const result = await lookupCustomerReview(lookupOrderCode.trim(), lookupPhone.trim());
      setVerifiedTarget({
        order: result.order,
        review: result.review,
        phone: lookupPhone.trim(),
      });
      setModalText(result.review?.text || '');
      setModalRating(result.review?.rating || 5);
    } catch (err) {
      setLookupError(err?.message || dict.checkout.orderFailedToast);
    } finally {
      setLookupBusy(false);
    }
  };

  const handleSaveVerifiedReview = async (e) => {
    e.preventDefault();
    if (!verifiedTarget) return;
    setLookupError('');

    if (modalText.trim().length < 2) {
      setLookupError(dict.reviews.minCommentError);
      return;
    }

    setModalSaving(true);
    try {
      if (verifiedTarget.review?.id) {
        await updateCustomerReview(verifiedTarget.review.id, {
          text: modalText.trim(),
          rating: modalRating,
          editToken: verifiedTarget.review.editToken || '',
          orderCode: verifiedTarget.order.orderCode,
          phone: verifiedTarget.phone,
        });
        addToast(dict.reviews.updatedToast);
      } else {
        await saveOrderReview(verifiedTarget.order.orderCode, {
          text: modalText.trim(),
          rating: modalRating,
          phone: verifiedTarget.phone,
        });
        addToast(dict.reviews.publishedToast);
      }
      closeLookupModal();
    } catch (err) {
      setLookupError(err?.message || dict.checkout.orderFailedToast);
    } finally {
      setModalSaving(false);
    }
  };

  const phoneAlignClass = isRtl ? 'text-right' : 'text-left';

  return (
    <section id="reviews" className="py-8 sm:py-20 bg-white border-y border-[#DCEBF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A]">
              {dict.reviews.sectionTitle}
            </h2>
            <span className="text-xs font-bold text-[#008BB8] bg-[#E6F7FC] px-3 py-1 rounded-full">
              {visibleReviews.length} {dict.reviews.verifiedCount}
            </span>
          </div>

          <button
            type="button"
            onClick={openLookupModal}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F6FAFD] hover:bg-[#E6F7FC] border border-[#CBE8F5] hover:border-[#00B2E3] px-3.5 py-2 text-xs font-bold text-[#008BB8] transition-all active:scale-95"
          >
            <Pencil className="w-3.5 h-3.5 shrink-0" />
            <span>{dict.reviews.editByOrderBtn}</span>
          </button>
        </ScrollReveal>

        <div className="mt-5 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {visibleReviews.map((rawReview, idx) => {
            const review = localizeReview(rawReview);
            const isOwn = canEditReview(rawReview);
            const isEditing = editingId === rawReview.id;
            const hiddenOnMobile = !showAllMobile && !isOwn && idx >= MOBILE_INITIAL_COUNT;

            return (
              <ScrollReveal
                key={rawReview.id}
                delay={Math.min(idx * 0.05, 0.25)}
                className={hiddenOnMobile ? 'hidden sm:block' : 'block'}
              >
                <article
                  className={`h-full flex flex-col justify-between rounded-2xl p-4 sm:p-5 text-start transition-colors ${
                    isOwn
                      ? 'bg-[#F0FAFD] border border-[#8ADBF4] shadow-[0_8px_24px_-16px_rgba(0,178,227,0.45)]'
                      : 'bg-[#F6FAFD] border border-[#DCEBF2]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      {isEditing ? (
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setEditRating(star)}
                              aria-label={`${star} / 5`}
                              className="p-0.5"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  star <= editRating
                                    ? 'text-[#00B2E3] fill-[#00B2E3]'
                                    : 'text-[#CBD5E1]'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center gap-0.5 text-[#00B2E3]">
                          {Array.from({ length: review.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        {isOwn && !isEditing && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#B6E6F6] px-2 py-0.5 text-[10px] font-extrabold text-[#008BB8]">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>{dict.reviews.yourReviewBadge}</span>
                          </span>
                        )}
                        {!isEditing && review.date && (
                          <span className="text-[11px] text-[#64748B]">{review.date}</span>
                        )}
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-3 space-y-2.5">
                        <textarea
                          rows={3}
                          maxLength={1000}
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          placeholder={dict.reviews.commentPlaceholder}
                          className="w-full rounded-xl border border-[#8ADBF4] bg-white px-3 py-2 text-base sm:text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 resize-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingInline}
                            onClick={() => handleSaveInline(rawReview)}
                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#00B2E3] hover:bg-[#0094BF] text-white py-2 px-3 text-xs font-bold disabled:opacity-60 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {savingInline ? dict.reviews.savingBtn : dict.reviews.saveBtn}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={cancelInlineEdit}
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-white border border-[#D4E6F0] text-[#475569] hover:text-[#111111] py-2 px-3 text-xs font-bold transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>{dict.reviews.cancelBtn}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                        "{review.text}"
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#DCEBF2] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
                        {review.name}
                      </p>
                      {review.city && (
                        <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5 truncate">
                          {review.city}
                        </p>
                      )}
                    </div>

                    {isOwn && !isEditing && (
                      <button
                        type="button"
                        onClick={() => startInlineEdit(rawReview)}
                        className="inline-flex items-center gap-1 rounded-xl bg-white hover:bg-[#E6F7FC] border border-[#BDE7F6] px-2.5 py-1.5 text-[11px] font-bold text-[#008BB8] shrink-0 active:scale-95 transition-all"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>{dict.reviews.editBtn}</span>
                      </button>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {remainingCount > 0 && (
          <div className="mt-4 sm:hidden flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllMobile((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F6FAFD] hover:bg-[#E6F7FC] border border-[#BDE7F6] px-5 py-2.5 text-xs font-extrabold text-[#008BB8] transition-colors active:scale-95"
            >
              {showAllMobile ? (
                <>
                  <span>{dict.reviews.showLess}</span>
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>
                    {dict.reviews.showMore} ({remainingCount})
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Customer Lookup & Edit Modal (Works from any device with Order Code + Phone) */}
      <Modal
        isOpen={lookupOpen}
        onClose={closeLookupModal}
        title={dict.reviews.lookupModalTitle}
        subtitle={dict.reviews.lookupModalSubtitle}
        maxWidth="max-w-md"
      >
        <div className="p-4 sm:p-6 text-start">
          {!verifiedTarget ? (
            <form onSubmit={handleLookupSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                  {dict.reviews.orderCodeLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={lookupOrderCode}
                  onChange={(e) => setLookupOrderCode(e.target.value.toUpperCase())}
                  placeholder={dict.reviews.orderCodePlaceholder}
                  className={`w-full min-h-[46px] rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-base sm:text-sm uppercase tracking-wider ${phoneAlignClass} focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3]`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                  {dict.reviews.phoneLabel}
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  maxLength={11}
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="01xxxxxxxxx"
                  className={`w-full min-h-[46px] rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-base sm:text-sm ${phoneAlignClass} focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3]`}
                />
              </div>

              {lookupError && (
                <p className="text-xs text-[#A63A3A] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{lookupError}</span>
                </p>
              )}

              <Button type="submit" variant="primary" size="lg" disabled={lookupBusy} className="w-full">
                <MessageSquareHeart className="w-4 h-4 text-[#38C6F0]" />
                <span>{lookupBusy ? dict.reviews.verifyingBtn : dict.reviews.verifyBtn}</span>
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSaveVerifiedReview} className="space-y-4">
              <div className="rounded-2xl bg-[#EEF7FB] border border-[#CBE8F5] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0F172A] truncate">
                  {verifiedTarget.order.customerName}
                </span>
                <span className="font-extrabold text-[#008BB8] shrink-0" dir="ltr">
                  {verifiedTarget.order.orderCode}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E293B]">
                  {dict.reviews.ratingLabel}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setModalRating(star)}
                      className="p-0.5 active:scale-90 transition-transform"
                      aria-label={`${star} / 5`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= modalRating
                            ? 'text-[#00B2E3] fill-[#00B2E3]'
                            : 'text-[#CBD5E1]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1.5">
                  {dict.reviews.commentLabel}
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={modalText}
                  onChange={(e) => setModalText(e.target.value)}
                  placeholder={dict.reviews.commentPlaceholder}
                  className="w-full rounded-xl border border-[#C6DFEC] bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/35 focus:border-[#00B2E3] resize-none"
                />
              </div>

              {lookupError && (
                <p className="text-xs text-[#A63A3A] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{lookupError}</span>
                </p>
              )}

              <div className="flex items-center gap-2">
                <Button type="submit" variant="primary" size="md" disabled={modalSaving} className="flex-1">
                  <span>
                    {modalSaving
                      ? dict.reviews.savingBtn
                      : verifiedTarget.review
                        ? dict.reviews.saveBtn
                        : dict.reviews.publishBtn}
                  </span>
                </Button>
                <Button type="button" variant="secondary" size="md" onClick={closeLookupModal}>
                  {dict.reviews.cancelBtn}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>
    </section>
  );
}
