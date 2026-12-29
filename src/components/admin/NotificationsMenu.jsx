import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
  XCircle,
  Smartphone,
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

export default function NotificationsMenu({ onOpenOrder, onOpenAllNotifications }) {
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
    addToast,
  } = useStore();

  const [open, setOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isAlertSoundEnabled());
  const [pushBusy, setPushBusy] = useState(false);
  const [testingPush, setTestingPush] = useState(false);
  const [testingAlarm, setTestingAlarm] = useState(false);

  const containerRef = useRef(null);
  const needsIosInstall = isIosDevice() && !isStandalonePwa();

  useEffect(() => {
    refreshDevicePushStatus().catch(() => {});
  }, [open, refreshDevicePushStatus]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const previewNotifications = useMemo(
    () => notifications.slice(0, 5),
    [notifications]
  );

  const groupedNotifications = useMemo(() => {
    const groups = { اليوم: [], أمس: [], سابقاً: [] };
    previewNotifications.forEach((item) => {
      const key = getDateGroupLabel(item.createdAt);
      groups[key].push(item);
    });
    return Object.entries(groups).filter(([, list]) => list.length > 0);
  }, [previewNotifications]);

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
    setOpen(false);
    try {
      await triggerTestOrderAlarm();
    } catch (err) {
      addToast(err?.message || 'تعذر تشغيل الإنذار التجريبي', 'error');
    } finally {
      setTestingAlarm(false);
    }
  };

  const handleSelectItem = async (item) => {
    if (!item.isRead) {
      markNotificationRead(item.id).catch(() => {});
    }
    setOpen(false);
    if (item.orderCode) {
      onOpenOrder?.(item.orderCode);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Clean Bell Trigger */}
      <button
        type="button"
        onClick={() => {
          unlockAlertAudio();
          setOpen((v) => !v);
        }}
        title="الإشعارات"
        aria-label="الإشعارات"
        aria-expanded={open}
        className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition-all active:scale-95 ${
          open
            ? 'bg-[#E6F7FC] dark:bg-[#00B2E3]/20 border-[#00B2E3] text-[#008BB8] dark:text-[#38C6F0]'
            : 'bg-[#F4FAFD] dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1B354F] border-[#DCEBF2] dark:border-[#213E59] text-[#008BB8] dark:text-[#38C6F0]'
        }`}
      >
        {unreadNotificationsCount > 0 ? (
          <BellRing className="w-4 h-4" />
        ) : (
          <Bell className="w-4 h-4" />
        )}

        {unreadNotificationsCount > 0 && (
          <span className="absolute -top-1.5 -left-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00B2E3] text-white text-[10px] font-extrabold inline-flex items-center justify-center ring-2 ring-white dark:ring-[#0B1622]">
            {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
          </span>
        )}
      </button>

      {/* Organized Notifications Panel */}
      {open && (
        <div className="fixed sm:absolute left-3 right-3 sm:right-auto sm:left-0 top-[74px] sm:top-[calc(100%+10px)] sm:w-[370px] z-50 rounded-2xl bg-white dark:bg-[#0D1C2B] border border-[#DCEBF2] dark:border-[#1E3852] shadow-[0_24px_60px_-20px_rgba(11,22,34,0.28)] overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[#DCEBF2] dark:border-[#1E3852] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-[#0B1622] dark:text-[#F2F9FD]">
                الإشعارات
              </h3>
              {unreadNotificationsCount > 0 && (
                <span className="rounded-full bg-[#E6F7FC] dark:bg-[#00B2E3]/20 text-[#007CA3] dark:text-[#38C6F0] px-2 py-0.5 text-[11px] font-extrabold">
                  {unreadNotificationsCount}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleToggleSound}
                title={soundOn ? 'كتم صوت التنبيه' : 'تشغيل صوت التنبيه'}
                className="w-8 h-8 rounded-lg text-[#64748B] dark:text-[#8BA6BF] hover:bg-[#F4FAFD] dark:hover:bg-[#152B40] hover:text-[#008BB8] dark:hover:text-[#38C6F0] flex items-center justify-center transition-colors"
              >
                {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {unreadNotificationsCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead()}
                  title="تحديد الكل كمقروء"
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold text-[#008BB8] dark:text-[#38C6F0] hover:bg-[#E6F7FC] dark:hover:bg-[#152B40] transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>قراءة الكل</span>
                </button>
              )}
            </div>
          </div>

          {/* Phone Background Push Bar */}
          <div className="px-4 py-2.5 bg-[#F6FAFD] dark:bg-[#112336] border-b border-[#DCEBF2] dark:border-[#1E3852] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    devicePushStatus.subscribed ? 'bg-[#00B2E3]' : 'bg-[#94A3B8]'
                  }`}
                />
                <span className="text-xs font-bold text-[#334155] dark:text-[#C5D8E8] truncate">
                  {devicePushStatus.subscribed
                    ? `إشعارات الجهاز مفعّلة${subscribedPushDevices > 0 ? ` (${subscribedPushDevices})` : ''}`
                    : 'تفعيل إشعارات الجهاز وإنذار الطلبات'}
                </span>
              </div>

              {devicePushStatus.subscribed ? (
                <button
                  type="button"
                  disabled={pushBusy}
                  onClick={handleDisablePush}
                  className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-bold text-[#64748B] dark:text-[#8BA6BF] hover:text-[#BE123C] dark:hover:text-[#FDA4AF] transition-colors"
                >
                  إيقاف
                </button>
              ) : (
                <button
                  type="button"
                  disabled={pushBusy || !devicePushStatus.supported}
                  onClick={handleEnablePush}
                  className="shrink-0 rounded-lg bg-[#00B2E3] hover:bg-[#008BB8] text-white px-3 py-1 text-[11px] font-extrabold transition-colors disabled:opacity-50"
                >
                  {pushBusy ? '...' : 'تفعيل'}
                </button>
              )}
            </div>

            {devicePushStatus.subscribed && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={testingPush}
                  onClick={handleTestPush}
                  className="flex-1 rounded-lg bg-white dark:bg-[#162C42] border border-[#CBE8F5] dark:border-[#23415D] px-2.5 py-1.5 text-[11px] font-bold text-[#008BB8] dark:text-[#38C6F0] hover:bg-[#E6F7FC] dark:hover:bg-[#1C3854] transition-colors disabled:opacity-50"
                >
                  {testingPush ? '...' : 'تجربة إشعار'}
                </button>
                <button
                  type="button"
                  disabled={testingAlarm}
                  onClick={handleTestAlarm}
                  className="flex-1 rounded-lg bg-[#E6F7FC] dark:bg-[#00B2E3]/20 border border-[#9ADDF2] dark:border-[#00B2E3]/40 px-2.5 py-1.5 text-[11px] font-extrabold text-[#007CA3] dark:text-[#38C6F0] hover:bg-[#D4F1FA] dark:hover:bg-[#00B2E3]/30 transition-colors disabled:opacity-50"
                >
                  {testingAlarm ? '...' : 'تجربة الإنذار (دقيقة)'}
                </button>
              </div>
            )}

            {needsIosInstall && !devicePushStatus.subscribed && (
              <p className="text-[11px] text-[#64748B] dark:text-[#8BA6BF] flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#00B2E3] shrink-0" />
                <span>على iPhone: افتح التطبيق من الشاشة الرئيسية لتفعيل إشعارات الخلفية</span>
              </p>
            )}

            {devicePushStatus.permission === 'denied' && (
              <p className="text-[11px] text-[#BE123C] dark:text-[#FDA4AF]">
                الإشعارات محظورة من الجهاز — اسمح بها من إعدادات التطبيق أو المتصفح.
              </p>
            )}
          </div>

          {/* Notifications Feed */}
          <div className="max-h-[60vh] sm:max-h-[380px] overflow-y-auto divide-y divide-[#EEF7FB] dark:divide-[#1A3147]">
            {groupedNotifications.length === 0 ? (
              <div className="py-12 px-4 text-center space-y-2">
                <Bell className="w-7 h-7 mx-auto text-[#94A3B8] dark:text-[#4E6B85]" />
                <p className="text-xs font-bold text-[#64748B] dark:text-[#8BA6BF]">
                  لا توجد إشعارات حالياً
                </p>
              </div>
            ) : (
              groupedNotifications.map(([groupLabel, list]) => (
                <div key={groupLabel}>
                  <div className="px-4 py-1.5 bg-[#F8FCFE] dark:bg-[#0B1724] text-[10.5px] font-extrabold text-[#64748B] dark:text-[#7896B0]">
                    {groupLabel}
                  </div>
                  <div className="divide-y divide-[#EEF7FB] dark:divide-[#1A3147]">
                    {list.map((item) => {
                      const isApproved = item.type === 'order_approved';
                      const isRejected = item.type === 'order_rejected';
                      const Icon = isRejected ? XCircle : isApproved ? CheckCircle2 : ShoppingBag;

                      return (
                        <div
                          key={item.id}
                          className={`group relative px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                            item.isRead
                              ? 'hover:bg-[#F8FCFE] dark:hover:bg-[#122436]'
                              : 'bg-[#F4FAFD]/90 dark:bg-[#112438] hover:bg-[#EAF6FC] dark:hover:bg-[#162D44]'
                          }`}
                          onClick={() => handleSelectItem(item)}
                        >
                          <span
                            className={`mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              isRejected
                                ? 'bg-[#FFF1F2] dark:bg-[#BE123C]/18 text-[#BE123C] dark:text-[#FDA4AF]'
                                : isApproved
                                  ? 'bg-[#ECFDF5] dark:bg-[#10B981]/18 text-[#0D9488] dark:text-[#34D399]'
                                  : 'bg-[#E6F7FC] dark:bg-[#00B2E3]/18 text-[#008BB8] dark:text-[#38C6F0]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>

                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-extrabold text-[#0B1622] dark:text-[#F2F9FD] truncate">
                                {item.title}
                              </p>
                              <span className="text-[10.5px] font-semibold text-[#64748B] dark:text-[#86A3BC] shrink-0 whitespace-nowrap">
                                {formatRelativeTime(item.createdAt)}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-[#475569] dark:text-[#B5CBE0] leading-snug line-clamp-2">
                              {item.body}
                            </p>
                          </div>

                          <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
                            {!item.isRead && (
                              <span className="w-2 h-2 rounded-full bg-[#00B2E3]" />
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(item.id).catch(() => {});
                              }}
                              aria-label="حذف الإشعار"
                              className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 p-1 rounded-md text-[#94A3B8] hover:text-[#BE123C] dark:hover:text-[#FDA4AF] transition-opacity"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* View More Footer -> Dedicated Notifications Page */}
          <div className="p-2.5 border-t border-[#DCEBF2] dark:border-[#1E3852] bg-[#F8FCFE] dark:bg-[#0B1724]">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenAllNotifications?.();
              }}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-white dark:bg-[#132538] hover:bg-[#E6F7FC] dark:hover:bg-[#1B354F] border border-[#DCEBF2] dark:border-[#213E59] py-2 px-3 text-xs font-extrabold text-[#008BB8] dark:text-[#38C6F0] transition-colors"
            >
              <span>عرض المزيد</span>
              {notifications.length > previewNotifications.length && (
                <span className="rounded-full bg-[#E6F7FC] dark:bg-[#00B2E3]/20 px-1.5 py-0.5 text-[10px]">
                  {notifications.length}
                </span>
              )}
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
