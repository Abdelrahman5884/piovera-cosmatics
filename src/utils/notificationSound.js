const SOUND_PREF_KEY = 'piovera_admin_sound_enabled';

let audioCtx = null;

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
}

function scheduleTone(ctx, { freq, start, duration, gain = 0.24, type = 'sine' }) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.018);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/**
 * Play a crisp, distinct POS/phone alert ringtone for orders and approvals.
 * Also triggers device vibration on supported phones.
 */
export function playOrderAlertSound(kind = 'new_order', { force = false } = {}) {
  if (!force && !isAlertSoundEnabled()) return;

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(kind === 'order_approved' ? [140, 80, 220] : [220, 100, 220, 100, 320]);
    } catch {
      // Ignore unsupported vibrate
    }
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.02;

  if (kind === 'order_approved') {
    // Clean rising confirmation double-chime (C6 -> G6)
    scheduleTone(ctx, { freq: 1046.5, start: now, duration: 0.22, gain: 0.22, type: 'triangle' });
    scheduleTone(ctx, { freq: 1567.98, start: now + 0.14, duration: 0.42, gain: 0.26, type: 'sine' });
    scheduleTone(ctx, { freq: 3135.96, start: now + 0.14, duration: 0.24, gain: 0.06, type: 'sine' });
    return;
  }

  // Distinct audible 3-chime order alert ring (E6 -> G#6 -> B6)
  scheduleTone(ctx, { freq: 1318.51, start: now, duration: 0.2, gain: 0.24, type: 'triangle' });
  scheduleTone(ctx, { freq: 1661.22, start: now + 0.13, duration: 0.22, gain: 0.24, type: 'triangle' });
  scheduleTone(ctx, { freq: 1975.53, start: now + 0.26, duration: 0.48, gain: 0.28, type: 'sine' });
  scheduleTone(ctx, { freq: 3951.07, start: now + 0.26, duration: 0.25, gain: 0.05, type: 'sine' });
}
