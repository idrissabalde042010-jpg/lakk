// Musique d'ambiance : un seul lecteur partagé par toute l'application.
// - démarrage uniquement après un geste utilisateur (règle d'autoplay)
// - fondu d'entrée de 2 s jusqu'à 30 % du volume
// - coupure / reprise depuis le profil, état conservé entre les lancements
//
// Source de vérité unique : `enabled` (true = la musique doit jouer).
// Toute modification passe par `setBgmEnabled()` qui pilote le singleton Audio.

const TRACK = '/audio/bgm.mp3';
const VOLUME = 0.3;
const FADE_IN_MS = 2000;
const FADE_OUT_MS = 350;
const ENABLED_KEY = 'lakk.bgm.enabled';
const FADE_STEP_MS = 40;

function readEnabled(): boolean {
  try {
    return localStorage.getItem(ENABLED_KEY) !== '0'; // défaut : activé
  } catch {
    return true;
  }
}

let enabled = $state(readEnabled());
let audio: HTMLAudioElement | null = null;
let fadeTimer: ReturnType<typeof setInterval> | null = null;

export function isBgmEnabled(): boolean {
  return enabled;
}

function stopFade(): void {
  if (fadeTimer !== null) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

/** Libère l'instance Audio existante (pause + currentTime = 0). */
function releaseAudio(): void {
  if (audio) {
    try {
      audio.pause();
    } catch {
      /* ignore */
    }
    audio.currentTime = 0;
    audio.src = '';
    audio = null;
  }
}

function element(): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  if (!audio) {
    audio = new Audio(TRACK);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
  }
  return audio;
}

/** Ramène progressivement le volume vers `target`. */
function fadeTo(target: number, durationMs: number, done?: () => void): void {
  const a = element();
  if (!a) return;
  stopFade();

  const from = a.volume;
  const steps = Math.max(1, Math.round(durationMs / FADE_STEP_MS));
  let i = 0;

  fadeTimer = setInterval(() => {
    i += 1;
    const ratio = Math.min(1, i / steps);
    a.volume = Math.max(0, Math.min(1, from + (target - from) * ratio));
    if (ratio >= 1) {
      stopFade();
      done?.();
    }
  }, FADE_STEP_MS);
}

function playSafely(a: HTMLAudioElement): void {
  const result = a.play();
  if (result && typeof result.catch === 'function') {
    void result.catch(() => {
      /* lecture refusée par le navigateur : on réessaiera au prochain geste */
    });
  }
}

/** Démarre (ou reprend) la musique avec un fondu d'entrée. À appeler depuis un clic. */
export function startBgm(): void {
  const a = element();
  if (!a) return;
  enabled = true;
  try {
    localStorage.setItem(ENABLED_KEY, '1');
  } catch {
    /* ignore */
  }
  if (a.paused) {
    playSafely(a);
  }
  a.volume = 0;
  fadeTo(VOLUME, FADE_IN_MS);
}

/** Active ou désactive la musique. Une seule instance Audio est jamais créée en double. */
export function setBgmEnabled(next: boolean): void {
  if (next === enabled) return;
  enabled = next;
  try {
    localStorage.setItem(ENABLED_KEY, next ? '1' : '0');
  } catch {
    /* ignore */
  }

  const a = element();
  if (!a) return;

  if (next) {
    // Relancer la musique après une coupure.
    if (a.paused) playSafely(a);
    fadeTo(VOLUME, 800);
  } else {
    // Couper : fondu court puis pause. On garde l'instance pour une reprise rapide.
    fadeTo(0, FADE_OUT_MS, () => a.pause());
  }
}

/** Bascule l'état de la musique. */
export function toggleBgmEnabled(): void {
  setBgmEnabled(!enabled);
}

/** Arrête totalement la musique et libère l'instance Audio (fermeture de l'écran, etc.). */
export function stopBgm(): void {
  enabled = false;
  try {
    localStorage.setItem(ENABLED_KEY, '0');
  } catch {
    /* ignore */
  }
  stopFade();
  releaseAudio();
}

/** Réinitialise l'état à la valeur par défaut (uniquement pour les tests). */
export function __resetBgmForTest(): void {
  enabled = true;
  try {
    localStorage.setItem(ENABLED_KEY, '1');
  } catch {
    /* ignore */
  }
  stopFade();
  releaseAudio();
}
