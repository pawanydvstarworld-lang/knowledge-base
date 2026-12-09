// assetManager.js — Mobile-Safe Web Audio Buffer Engine + Full 3D Visual Asset Registry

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
    emptyLibrary: '/assets/images/empty-library.webp',
    fastestBolt: '/assets/images/fastest-bolt.webp',
    liveWaiting: '/assets/images/live-waiting.webp',
    trophyPodium: '/assets/images/trophy-podium.webp',
    starFull: '/assets/images/star-full.webp',
    starHalf: '/assets/images/star-half.webp',
    starEmpty: '/assets/images/star-empty.webp',
    studyDashboard: '/assets/images/study-dashboard.webp'
  },
  animations: {
    confetti: '/assets/animations/confetti.json'
  }
};

let audioCtx = null;
let audioUnlocked = false;
let preloadStarted = false;
const decodedBuffers = {};
const failedUrls = new Set();

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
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
  if (!next) unlockAudio();
  return next;
}

export function isAudioUnlocked() {
  const ctx = getAudioContext();
  return Boolean(audioUnlocked && ctx && ctx.state === 'running');
}

// Preload all studio .wav files into memory so mobile plays them with 0ms delay
export function preloadAllSounds() {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;
  const ctx = getAudioContext();
  if (!ctx) return;

  Object.entries(ASSET_PATHS.sounds).forEach(([key, url]) => {
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then((arrBuf) => ctx.decodeAudioData(arrBuf))
      .then((decoded) => {
        decodedBuffers[key] = decoded;
      })
      .catch(() => {
        failedUrls.add(url);
      });
  });
}

// Must be called inside any user tap/click to unlock Android Chrome & iOS audio
export function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx) return false;

  preloadAllSounds();

  if (ctx.state === 'suspended') {
    ctx.resume().then(() => {
      audioUnlocked = true;
    }).catch(() => {});
  } else {
    audioUnlocked = true;
  }

  // Play a 1-sample silent buffer to permanently unlock iOS/Android audio pipeline
  try {
    const silent = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
    audioUnlocked = true;
  } catch (_) {}

  return true;
}

// Automatically unlock audio on the student's very first tap anywhere on the page
if (typeof window !== 'undefined') {
  const handleFirstGesture = () => {
    unlockAudio();
  };
  window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
  window.addEventListener('touchstart', handleFirstGesture, { passive: true });
  window.addEventListener('click', handleFirstGesture, { passive: true });
}

function playFallbackTone(soundKey) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const playBeep = (freq, startOffset, duration, type = 'sine', gainVal = 0.16) => {
    try {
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
    } catch (_) {}
  };

  switch (soundKey) {
    case 'questionPop':
      playBeep(520, 0, 0.12, 'triangle', 0.16);
      playBeep(740, 0.08, 0.14, 'triangle', 0.14);
      break;
    case 'tick':
      playBeep(880, 0, 0.06, 'sine', 0.1);
      break;
    case 'correct':
      playBeep(587.33, 0, 0.12, 'sine', 0.18);
      playBeep(880, 0.1, 0.22, 'sine', 0.18);
      break;
    case 'wrong':
      playBeep(240, 0, 0.16, 'sawtooth', 0.1);
      playBeep(180, 0.12, 0.2, 'sawtooth', 0.09);
      break;
    case 'fastest':
      playBeep(659.25, 0, 0.09, 'triangle', 0.16);
      playBeep(987.77, 0.08, 0.09, 'triangle', 0.16);
      playBeep(1318.5, 0.16, 0.22, 'triangle', 0.18);
      break;
    case 'victory':
      playBeep(523.25, 0, 0.14, 'triangle', 0.16);
      playBeep(659.25, 0.12, 0.14, 'triangle', 0.16);
      playBeep(783.99, 0.24, 0.14, 'triangle', 0.16);
      playBeep(1046.5, 0.36, 0.35, 'triangle', 0.2);
      break;
    default:
      playBeep(600, 0, 0.1, 'sine', 0.12);
  }
}

export function playSound(soundKey) {
  if (isSfxMuted()) return;
  const ctx = getAudioContext();
  const url = ASSET_PATHS.sounds[soundKey];

  // 1. Best path: Play pre-decoded studio .wav buffer via unlocked Web Audio
  if (ctx && decodedBuffers[soundKey]) {
    const startBuffer = () => {
      try {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = decodedBuffers[soundKey];
        gain.gain.value = 0.85;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
      } catch (_) {
        playFallbackTone(soundKey);
      }
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(startBuffer).catch(() => {});
    } else {
      startBuffer();
    }
    return;
  }

  // 2. If buffer is still loading, try HTMLAudio (do NOT cache NotAllowedError as missing)
  if (url && !failedUrls.has(url)) {
    preloadAllSounds();
    try {
      const audio = new Audio(url);
      audio.volume = 0.85;
      audio.play().catch((err) => {
        if (err?.name !== 'NotAllowedError' && err?.name !== 'AbortError') {
          playFallbackTone(soundKey);
        }
      });
      return;
    } catch (_) {}
  }

  // 3. Fallback tone if file truly failed to load
  playFallbackTone(soundKey);
}
