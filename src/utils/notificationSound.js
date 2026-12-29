const SOUND_PREF_KEY = 'piovera_admin_sound_enabled';
const ALARM_AUDIO_URL = '/sounds/order-alarm.wav';
export const DEFAULT_ORDER_ALARM_DURATION_SEC = 60;

let audioCtx = null;
let alarmAudioEl = null;
let alarmAudioPrimed = false;

let alarmActive = false;
let alarmEndsAt = 0;
let alarmTickTimer = null;
let alarmSynthTimer = null;
let alarmVibrateTimer = null;
let alarmTitleTimer = null;
let originalDocTitle = '';
let wakeLockSentinel = null;
let activeOnEnd = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getAlarmAudioElement() {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!alarmAudioEl) {
    alarmAudioEl = new Audio(ALARM_AUDIO_URL);
    alarmAudioEl.loop = true;
    alarmAudioEl.preload = 'auto';
    alarmAudioEl.volume = 1.0;
  }
  return alarmAudioEl;
}

export function isAlertSoundEnabled() {
  try {
    const val = localStorage.getItem(SOUND_PREF_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setAlertSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_PREF_KEY, String(Boolean(enabled)));
  } catch {
    // Ignore storage errors
  }
}

export function unlockAlertAudio() {
  getAudioContext();

  const el = getAlarmAudioElement();
  if (el && !alarmAudioPrimed && !alarmActive) {
    alarmAudioPrimed = true;
    const prevMuted = el.muted;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (!alarmActive) {
            el.pause();
            el.currentTime = 0;
          }
          el.muted = prevMuted;
        })
        .catch(() => {
          alarmAudioPrimed = false;
          el.muted = prevMuted;
        });
    } else {
      el.muted = prevMuted;
    }
  }
}

function scheduleTone(ctx, { freq, start, duration, gain = 0.24, type = 'sine' }) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function playSynthAlarmBurst() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return false;

  const now = ctx.currentTime + 0.02;
  // Urgent double rising chime burst
  scheduleTone(ctx, { freq: 1318.51, start: now, duration: 0.16, gain: 0.28, type: 'triangle' });
  scheduleTone(ctx, { freq: 1661.22, start: now + 0.16, duration: 0.16, gain: 0.3, type: 'triangle' });
  scheduleTone(ctx, { freq: 1975.53, start: now + 0.32, duration: 0.24, gain: 0.32, type: 'sine' });

  scheduleTone(ctx, { freq: 1318.51, start: now + 0.72, duration: 0.16, gain: 0.28, type: 'triangle' });
  scheduleTone(ctx, { freq: 1661.22, start: now + 0.88, duration: 0.16, gain: 0.3, type: 'triangle' });
  scheduleTone(ctx, { freq: 2093.0, start: now + 1.04, duration: 0.34, gain: 0.34, type: 'sine' });
  return true;
}

function triggerDeviceVibration(pattern) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported vibrate
    }
  }
}

async function acquireScreenWakeLock() {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.wakeLock &&
      typeof navigator.wakeLock.request === 'function' &&
      document.visibilityState === 'visible'
    ) {
      if (wakeLockSentinel) return;
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener?.('release', () => {
        wakeLockSentinel = null;
      });
    }
  } catch {
    // Ignore Wake Lock refusal
  }
}

function releaseScreenWakeLock() {
  try {
    if (wakeLockSentinel) {
      const ref = wakeLockSentinel;
      wakeLockSentinel = null;
      ref.release?.().catch(() => {});
    }
  } catch {
    // Ignore release error
  }
}

function startSynthFallbackLoop(onAudioBlocked) {
  if (alarmSynthTimer) return;
  const ok = playSynthAlarmBurst();
  if (!ok) {
    onAudioBlocked?.(true);
  } else {
    onAudioBlocked?.(false);
  }
  alarmSynthTimer = window.setInterval(() => {
    if (!alarmActive) return;
    const played = playSynthAlarmBurst();
    if (played) {
      onAudioBlocked?.(false);
    }
  }, 2200);
}

function startAlarmAudioPlayback(onAudioBlocked) {
  const el = getAlarmAudioElement();
  if (el) {
    try {
      el.muted = false;
      el.loop = true;
      el.volume = 1.0;
      el.currentTime = 0;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            onAudioBlocked?.(false);
          })
          .catch(() => {
            startSynthFallbackLoop(onAudioBlocked);
          });
      } else {
        onAudioBlocked?.(false);
      }
      return;
    } catch {
      // Fall through to Web Audio synth
    }
  }
  startSynthFallbackLoop(onAudioBlocked);
}

export function isOrderAlarmRinging() {
  return alarmActive;
}

/**
 * Retry/resume audio playback during an active alarm (e.g. after user taps unmute button).
 */
export function retryOrderAlarmAudio(onAudioBlocked) {
  if (!alarmActive) return;
  unlockAlertAudio();
  if (alarmSynthTimer) {
    window.clearInterval(alarmSynthTimer);
    alarmSynthTimer = null;
  }
  startAlarmAudioPlayback(onAudioBlocked);
}

/**
 * Start a persistent, loud order alarm (looping WAV + Web Audio fallback + vibration + Wake Lock + flashing title)
 * that continues for up to `durationSec` (default 60 seconds) until `stopContinuousOrderAlarm()` is called.
 */
export function startContinuousOrderAlarm({
  durationSec = DEFAULT_ORDER_ALARM_DURATION_SEC,
  title = 'طلب جديد — Piovera',
  force = false,
  onTick,
  onEnd,
  onAudioBlocked,
} = {}) {
  // Clean up any existing timers without invoking old onEnd as timeout
  clearAlarmTimers({ preserveOriginalTitle: Boolean(originalDocTitle) });

  const safeDuration = Math.min(120, Math.max(5, Number(durationSec) || DEFAULT_ORDER_ALARM_DURATION_SEC));
  alarmActive = true;
  alarmEndsAt = Date.now() + safeDuration * 1000;
  activeOnEnd = onEnd || null;

  // 1. Audio loop (unless user explicitly muted alert sounds and force is false)
  if (force || isAlertSoundEnabled()) {
    startAlarmAudioPlayback(onAudioBlocked);
  } else {
    onAudioBlocked?.(false);
  }

  // 2. Continuous vibration pattern on mobile devices
  const vibratePattern = [520, 180, 520, 180, 720];
  triggerDeviceVibration(vibratePattern);
  alarmVibrateTimer = window.setInterval(() => {
    if (!alarmActive) return;
    triggerDeviceVibration(vibratePattern);
  }, 2400);

  // 3. Keep phone screen awake while alarm rings
  acquireScreenWakeLock();

  // 4. Flash tab/PWA window title
  if (typeof document !== 'undefined') {
    if (!originalDocTitle) {
      originalDocTitle = document.title;
    }
    let flip = false;
    const alertTitle = title.startsWith('🔔') ? title : `🔔 ${title}`;
    document.title = alertTitle;
    alarmTitleTimer = window.setInterval(() => {
      if (!alarmActive) return;
      flip = !flip;
      document.title = flip ? '⚠️ في انتظار ردك على الطلب — Piovera' : alertTitle;
    }, 950);
  }

  // 5. Accurate 60-second countdown tick
  onTick?.(safeDuration);
  alarmTickTimer = window.setInterval(() => {
    if (!alarmActive) return;
    const remainingMs = Math.max(0, alarmEndsAt - Date.now());
    const remainingSec = Math.ceil(remainingMs / 1000);
    onTick?.(remainingSec);
    if (remainingMs <= 0) {
      stopContinuousOrderAlarm('timeout');
    }
  }, 250);
}

function clearAlarmTimers({ preserveOriginalTitle = false } = {}) {
  if (alarmTickTimer) {
    window.clearInterval(alarmTickTimer);
    alarmTickTimer = null;
  }
  if (alarmSynthTimer) {
    window.clearInterval(alarmSynthTimer);
    alarmSynthTimer = null;
  }
  if (alarmVibrateTimer) {
    window.clearInterval(alarmVibrateTimer);
    alarmVibrateTimer = null;
  }
  if (alarmTitleTimer) {
    window.clearInterval(alarmTitleTimer);
    alarmTitleTimer = null;
  }
  if (alarmAudioEl) {
    try {
      alarmAudioEl.pause();
      alarmAudioEl.currentTime = 0;
    } catch {
      // Ignore pause error
    }
  }
  triggerDeviceVibration(0);
  releaseScreenWakeLock();

  if (!preserveOriginalTitle && originalDocTitle && typeof document !== 'undefined') {
    document.title = originalDocTitle;
    originalDocTitle = '';
  }
}

export function stopContinuousOrderAlarm(reason = 'acknowledged') {
  const wasActive = alarmActive;
  const endCallback = activeOnEnd;
  alarmActive = false;
  alarmEndsAt = 0;
  activeOnEnd = null;
  clearAlarmTimers({ preserveOriginalTitle: false });

  if (wasActive && typeof endCallback === 'function') {
    endCallback(reason);
  }
}

/**
 * Play a crisp, distinct one-shot POS/phone alert ringtone for approvals, rejections, or tests.
 * Also triggers device vibration on supported phones.
 */
export function playOrderAlertSound(kind = 'new_order', { force = false } = {}) {
  if (!force && !isAlertSoundEnabled()) return;

  triggerDeviceVibration(
    kind === 'order_approved' ? [140, 80, 220] : [220, 100, 220, 100, 320]
  );

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.02;

  if (kind === 'order_approved') {
    scheduleTone(ctx, { freq: 1046.5, start: now, duration: 0.22, gain: 0.22, type: 'triangle' });
    scheduleTone(ctx, { freq: 1567.98, start: now + 0.14, duration: 0.42, gain: 0.26, type: 'sine' });
    scheduleTone(ctx, { freq: 3135.96, start: now + 0.14, duration: 0.24, gain: 0.06, type: 'sine' });
    return;
  }

  scheduleTone(ctx, { freq: 1318.51, start: now, duration: 0.2, gain: 0.24, type: 'triangle' });
  scheduleTone(ctx, { freq: 1661.22, start: now + 0.13, duration: 0.22, gain: 0.24, type: 'triangle' });
  scheduleTone(ctx, { freq: 1975.53, start: now + 0.26, duration: 0.48, gain: 0.28, type: 'sine' });
  scheduleTone(ctx, { freq: 3951.07, start: now + 0.26, duration: 0.25, gain: 0.05, type: 'sine' });
}
