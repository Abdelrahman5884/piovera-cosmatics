import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  ExternalLink,
  ShoppingBag,
  Smartphone,
  Trash2,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  isIosDevice,
  isStandalonePwa,
  notificationService,
} from '../../services/notificationService';
import {
  isAlertSoundEnabled,
  playOrderAlertSound,
  setAlertSoundEnabled,
  unlockAlertAudio,
} from '../../utils/notificationSound';
import { formatDateTime } from '../../utils/formatters';

const PAGE_SIZE = 15;

function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return 'الآن';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `منذ ${mins} د`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `منذ ${hrs} س`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'أمس';
  if (days < 7) return `منذ ${days} أيام`;
  try {
    return new Date(isoString).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

function getDateGroupLabel(isoString) {
  if (!isoString) return 'سابقاً';
  const d = new Date(isoString);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYesterday = startToday - 86400000;
  const ts = d.getTime();
  if (ts >= startToday) return 'اليوم';
  if (ts >= startYesterday) return 'أمس';
  return 'سابقاً';
}

export default function NotificationsPage({ onOpenOrder }) {
  const {
    notifications,
    unreadNotificationsCount,
    subscribedPushDevices,
    devicePushStatus,
    refreshDevicePushStatus,
    enableDevicePushNotifications,
    disableDevicePushNotifications,
    triggerTestOrderAlarm,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    refreshNotifications,
    addToast,
  } = useStore();

  const [tab, setTab] = useState('all'); // 'all' | 'unread'
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [soundOn, setSoundOn] = useState(() => isAlertSoundEnabled());
  const [pushBusy, setPushBusy] = useState(false);
  const [testingPush, setTestingPush] = useState(false);
  const [testingAlarm, setTestingAlarm] = useState(false);

  const needsIosInstall = isIosDevice() && !isStandalonePwa();

  useEffect(() => {
    refreshNotifications({ ringOnNew: false }).catch(() => {});
    refreshDevicePushStatus().catch(() => {});
  }, [refreshNotifications, refreshDevicePushStatus]);

  const filtered = useMemo(() => {
    if (tab === 'unread') {
      return notifications.filter((n) => !n.isRead);
    }
    return notifications;
  }, [notifications, tab]);

  const visibleItems = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const grouped = useMemo(() => {
    const groups = { اليوم: [], أمس: [], سابقاً: [] };
    visibleItems.forEach((item) => {
      const key = getDateGroupLabel(item.createdAt);
      groups[key].push(item);
    });
    return Object.entries(groups).filter(([, list]) => list.length > 0);
  }, [visibleItems]);

  const hasMore = filtered.length > visibleCount;

  const handleToggleSound = () => {
    unlockAlertAudio();
    const next = !soundOn;
    setSoundOn(next);
    setAlertSoundEnabled(next);
    if (next) {
      playOrderAlertSound('order_approved', { force: true });
    }
  };

  const handleEnablePush = async () => {
    unlockAlertAudio();
    setPushBusy(true);
    try {
      await enableDevicePushNotifications();
      playOrderAlertSound('order_approved', { force: true });
      addToast('تم تفعيل إشعارات الجهاز وإنذار الطلبات بنجاح');
    } catch (err) {
      addToast(err?.message || 'تعذر تفعيل إشعارات الجهاز', 'error');
    } finally {
      setPushBusy(false);
    }
  };

  const handleDisablePush = async () => {
    setPushBusy(true);
    try {
      await disableDevicePushNotifications();
      addToast('تم إيقاف إشعارات هذا الجهاز', 'info');
    } finally {
      setPushBusy(false);
    }
  };

  const handleTestPush = async () => {
    unlockAlertAudio();
    setTestingPush(true);
    try {
      playOrderAlertSound('order_approved', { force: true });
      await notificationService.sendTestAlert({ mode: 'normal' });
      addToast('تم إرسال إشعار تجريبي إلى إشعارات الجهاز');
    } catch (err) {
      addToast(err?.message || 'تعذر إرسال الإشعار التجريبي', 'error');
    } finally {
      setTestingPush(false);
    }
  };

  const handleTestAlarm = async () => {
    unlockAlertAudio();
    setTestingAlarm(true);
    try {
      await triggerTestOrderAlarm();
    } catch (err) {
      addToast(err?.message || 'تعذر تشغيل الإنذار التجريبي', 'error');
    } finally {
      setTestingAlarm(false);
    }
  };

  const handleOpenItem = (item) => {
    if (!item.isRead) {
      markNotificationRead(item.id).catch(() => {});
    }
    if (item.orderCode) {
      onOpenOrder?.(item.orderCode);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Controls Header */}
      <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] p-3.5 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Simple 2-option pill switch */}
          <div className="inline-flex items-center rounded-xl bg-[#F6FAFD] border border-[#DCEBF2] p-1 gap-1 self-start">
            <button
              type="button"
              onClick={() => {
                setTab('all');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                tab === 'all'
                  ? 'bg-[#00B2E3] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0B1622]'
              }`}
            >
              الكل ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('unread');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                tab === 'unread'
                  ? 'bg-[#00B2E3] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0B1622]'
              }`}
            >
              غير مقروء ({unreadNotificationsCount})
            </button>
          </div>

          {/* Sound + Mark All Read */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F6FAFD] hover:bg-[#E6F7FC] border border-[#DCEBF2] px-3 py-2 text-xs font-bold text-[#334155] transition-colors"
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 text-[#00B2E3]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#94A3B8]" />
              )}
              <span>{soundOn ? 'الصوت مفعّل' : 'الصوت مكتوم'}</span>
            </button>

            {unreadNotificationsCount > 0 && (
              <button
                type="button"
                onClick={() => markAllNotificationsRead()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E6F7FC] hover:bg-[#D4F1FA] border border-[#B6E6F6] px-3.5 py-2 text-xs font-extrabold text-[#007CA3] transition-colors"
              >
                <CheckCheck className="w-4 h-4" />
                <span>قراءة الكل</span>
              </button>
            )}
          </div>
        </div>

        {/* Phone Background Push Bar */}
        <div className="rounded-xl bg-[#F6FAFD] border border-[#DCEBF2] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                devicePushStatus.subscribed ? 'bg-[#00B2E3]' : 'bg-[#94A3B8]'
              }`}
            />
            <span className="text-xs font-bold text-[#334155]">
              {devicePushStatus.subscribed
                ? `إشعارات الجهاز مفعّلة${subscribedPushDevices > 0 ? ` (${subscribedPushDevices} جهاز)` : ''} — تظهر خارج التطبيق مع إنذار طلبات مستمر لمدة دقيقة حتى ترد`
                : 'تفعيل إشعارات الجهاز وإنذار الطلبات (لمدة دقيقة) حتى عند إغلاق التطبيق'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {devicePushStatus.subscribed ? (
              <>
                <button
                  type="button"
                  disabled={testingPush}
                  onClick={handleTestPush}
                  className="rounded-lg bg-white border border-[#CBE8F5] px-3 py-1.5 text-xs font-bold text-[#008BB8] hover:bg-[#E6F7FC] transition-colors disabled:opacity-50"
                >
                  {testingPush ? 'جاري الإرسال...' : 'إشعار تجريبي'}
                </button>
                <button
                  type="button"
                  disabled={testingAlarm}
                  onClick={handleTestAlarm}
                  className="rounded-lg bg-[#E6F7FC] border border-[#9ADDF2] px-3 py-1.5 text-xs font-extrabold text-[#007CA3] hover:bg-[#D4F1FA] transition-colors disabled:opacity-50"
                >
                  {testingAlarm ? 'جاري التشغيل...' : 'تجربة إنذار الطلب (دقيقة)'}
                </button>
                <button
                  type="button"
                  disabled={pushBusy}
                  onClick={handleDisablePush}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#64748B] hover:text-[#BE123C] transition-colors"
                >
                  إيقاف
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={pushBusy || !devicePushStatus.supported}
                onClick={handleEnablePush}
                className="rounded-lg bg-[#00B2E3] hover:bg-[#008BB8] text-white px-3.5 py-1.5 text-xs font-extrabold transition-colors disabled:opacity-50"
              >
                {pushBusy ? 'جاري التفعيل...' : 'تفعيل على هذا الجهاز'}
              </button>
            )}
          </div>
        </div>

        {needsIosInstall && !devicePushStatus.subscribed && (
          <p className="text-xs text-[#64748B] flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-[#00B2E3] shrink-0" />
            <span>على iPhone: أضف لوحة التحكم للشاشة الرئيسية (Add to Home Screen) لتفعيل إشعارات الخلفية.</span>
          </p>
        )}

        {devicePushStatus.permission === 'denied' && (
          <p className="text-xs font-semibold text-[#BE123C]">
            الإشعارات محظورة من الجهاز — يرجى السماح بها من إعدادات التطبيق أو المتصفح.
          </p>
        )}
      </div>

      {/* Grouped Notifications List */}
      {grouped.length === 0 ? (
        <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] py-16 px-4 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-[#F6FAFD] border border-[#DCEBF2] mx-auto flex items-center justify-center">
            <Bell className="w-6 h-6 text-[#94A3B8]" />
          </div>
          <p className="text-sm font-extrabold text-[#0B1622]">
            {tab === 'unread' ? 'لا توجد إشعارات غير مقروءة' : 'لا توجد إشعارات حالياً'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([groupLabel, list]) => (
            <section
              key={groupLabel}
              className="rounded-2xl sm:rounded-3xl bg-white border border-[#DCEBF2] overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-2.5 bg-[#F6FAFD] border-b border-[#DCEBF2] flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#64748B]">{groupLabel}</span>
                <span className="text-[11px] font-bold text-[#64748B]">{list.length}</span>
              </div>

              <div className="divide-y divide-[#EEF7FB]">
                {list.map((item) => {
                  const isApproved = item.type === 'order_approved';
                  const isRejected = item.type === 'order_rejected';
                  const Icon = isRejected ? XCircle : isApproved ? CheckCircle2 : ShoppingBag;

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleOpenItem(item)}
                      className={`px-4 sm:px-5 py-3.5 sm:py-4 flex items-start gap-3 sm:gap-4 transition-colors cursor-pointer ${
                        item.isRead ? 'hover:bg-[#F8FCFE]' : 'bg-[#F4FAFD]/80 hover:bg-[#EAF6FC]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          isRejected
                            ? 'bg-[#FFF1F2] text-[#BE123C]'
                            : isApproved
                              ? 'bg-[#ECFDF5] text-[#0D9488]'
                              : 'bg-[#E6F7FC] text-[#008BB8]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {!item.isRead && (
                              <span className="w-2 h-2 rounded-full bg-[#00B2E3] shrink-0" />
                            )}
                            <p className="text-sm font-extrabold text-[#0B1622] truncate">
                              {item.title}
                            </p>
                          </div>
                          <span className="text-[11px] font-semibold text-[#64748B] shrink-0 whitespace-nowrap">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>

                        <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                          {item.body}
                        </p>

                        <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] text-[#64748B]">
                            {formatDateTime(item.createdAt)}
                          </span>

                          <div
                            className="flex items-center gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {item.orderCode && (
                              <button
                                type="button"
                                onClick={() => handleOpenItem(item)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#E6F7FC] hover:bg-[#D4F1FA] px-2.5 py-1 text-[11px] font-extrabold text-[#007CA3] transition-colors"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>عرض الطلب</span>
                              </button>
                            )}

                            {!item.isRead && (
                              <button
                                type="button"
                                onClick={() => markNotificationRead(item.id).catch(() => {})}
                                title="تحديد كمقروء"
                                className="inline-flex items-center gap-1 rounded-lg bg-[#F6FAFD] hover:bg-[#E6F7FC] border border-[#DCEBF2] px-2 py-1 text-[11px] font-bold text-[#475569] transition-colors"
                              >
                                <Check className="w-3.5 h-3.5 text-[#00B2E3]" />
                                <span className="hidden sm:inline">مقروء</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteNotification(item.id).catch(() => {})}
                              title="حذف"
                              aria-label="حذف الإشعار"
                              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#BE123C] hover:bg-[#FFF1F2] transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {hasMore && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-xl bg-white hover:bg-[#E6F7FC] border border-[#DCEBF2] px-6 py-2.5 text-xs font-extrabold text-[#008BB8] transition-colors"
              >
                عرض المزيد ({filtered.length - visibleCount} متبقي)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
