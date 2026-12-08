// assetManager.js — Centralized Sounds, Images & Animation Manager (Zero-Crash + Auto Fallback)

const MUTE_STORAGE_KEY = 'kb_dream_sfx_muted';

export const ASSET_PATHS = {
    sounds: {
    questionPop: '/assets/sounds/question-pop.wav',
    tick: '/assets/sounds/tick.wav',
    correct: '/assets/sounds/correct.wav',
    wrong: '/assets/sounds/wrong.wav',
    fastest: '/assets/sounds/fastest.wav',
    victory: '/assets/sounds/victory.wav'
  },
  images: {
    medalGold: '/assets/images/medal-gold.webp',
    medalSilver: '/assets/images/medal-silver.webp',
    medalBronze: '/assets/images/medal-bronze.webp',
    verifiedEducator: '/assets/images/verified-educator.svg',
    emptyLibrary: '/assets/images/empty-library.webp'
  },
  animations: {
    confetti: '/assets/animations/confetti.json'
  }
};

// Track missing audio files so we don't repeatedly fetch 404s during a session
const missingAudioCache = new Set();
let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSfxMuted() {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch (_) {
    return false;
  }
}

export function setSfxMuted(muted) {
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch (_) {}
}

export function toggleSfxMute() {
  const next = !isSfxMuted();
  setSfxMuted(next);
  return next;
}

// Lightweight Web Audio API fallback tones (plays cleanly even before MP3s are uploaded)
function playFallbackTone(soundKey) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playBeep = (freq, startOffset, duration, type = 'sine', gainVal = 0.14) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(gainVal, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration);
  };

  switch (soundKey) {
    case 'questionPop':
      playBeep(520, 0, 0.12, 'triangle', 0.14);
      playBeep(740, 0.08, 0.14, 'triangle', 0.12);
      break;
    case 'tick':
      playBeep(880, 0, 0.06, 'sine', 0.08);
      break;
    case 'correct':
      playBeep(587.33, 0, 0.12, 'sine', 0.15);
      playBeep(880, 0.1, 0.22, 'sine', 0.16);
      break;
    case 'wrong':
      playBeep(240, 0, 0.16, 'sawtooth', 0.08);
      playBeep(180, 0.12, 0.2, 'sawtooth', 0.07);
      break;
    case 'fastest':
      playBeep(659.25, 0, 0.09, 'triangle', 0.15);
      playBeep(987.77, 0.08, 0.09, 'triangle', 0.15);
      playBeep(1318.5, 0.16, 0.22, 'triangle', 0.16);
      break;
    case 'victory':
      playBeep(523.25, 0, 0.14, 'triangle', 0.15);
      playBeep(659.25, 0.12, 0.14, 'triangle', 0.15);
      playBeep(783.99, 0.24, 0.14, 'triangle', 0.15);
      playBeep(1046.5, 0.36, 0.35, 'triangle', 0.18);
      break;
    default:
      playBeep(600, 0, 0.1, 'sine', 0.1);
  }
}

export function playSound(soundKey) {
  if (isSfxMuted()) return;
  const url = ASSET_PATHS.sounds[soundKey];

  if (!url || missingAudioCache.has(url)) {
    playFallbackTone(soundKey);
    return;
  }

  try {
    const audio = new Audio(url);
    audio.volume = 0.7;
    audio.play().catch(() => {
      missingAudioCache.add(url);
      playFallbackTone(soundKey);
    });
  } catch (_) {
    missingAudioCache.add(url);
    playFallbackTone(soundKey);
  }
}
