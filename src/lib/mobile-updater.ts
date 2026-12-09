// Contrôle de version pour mobile (Android / iOS).
//
// Le plugin `@tauri-apps/plugin-updater` ne fonctionne que sur desktop
// (Linux, Windows, macOS). Sur Android et iOS il n'est pas disponible et ne
// doit jamais être appelé, sous peine de faire planter l'app.
//
// Ce module vérifie, au démarrage sur mobile uniquement, si une version plus
// récente est publiée sur GitHub (`releases/latest`) et expose un store
// réactif pour afficher un bandeau discret avec un lien de téléchargement.
// Toute erreur réseau est ignorée silencieusement : pas de bannière, pas de
// blocage, l'app reste 100 % utilisable hors ligne.

import { getVersion } from '@tauri-apps/api/app';
import { isTauri } from '@tauri-apps/api/core';
import { writable, get } from 'svelte/store';

export type MobileOS = 'android' | 'ios' | null;

/** Plateforme mobile détectée, ou null si ce n'est pas une app mobile Tauri. */
export function detectMobileOS(): MobileOS {
  if (typeof navigator === 'undefined') return null;
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  return null;
}

export interface MobileUpdateState {
  /** Une mise à jour est-elle disponible ? */
  available: boolean;
  /** Tag de la version disponible (ex. "v1.1.1"). */
  version: string | null;
  /** URL de téléchargement (lakk.apk ou lakk.ipa). */
  url: string | null;
  /** Plateforme concernée. */
  os: MobileOS;
}

export const mobileUpdateState = writable<MobileUpdateState>({
  available: false,
  version: null,
  url: null,
  os: null,
});

function parseVersion(v: string): number[] {
  return v.replace(/^v/i, '').split('.').map((n) => Number.parseInt(n, 10) || 0);
}

/** Retourne true si `a` est strictement plus récent que `b`. */
function isNewer(a: number[], b: number[]): boolean {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x > y) return true;
    if (x < y) return false;
  }
  return false;
}

const API_LATEST =
  'https://api.github.com/repos/idrissabalde042010-jpg/lakk/releases/latest';

/**
 * Vérifie l'existence d'une mise à jour mobile.
 *
 * À appeler uniquement sur Android ou iOS. En cas d'erreur (pas d'internet,
 * API indisponible), le store reste inchangé et aucune erreur n'est affichée.
 */
export async function checkMobileUpdate(): Promise<void> {
  if (!isTauri()) return;

  const os = detectMobileOS();
  if (!os) return;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    const res = await fetch(API_LATEST, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return;

    const data = await res.json();
    const latest: string = data.tag_name ?? '';
    if (!latest) return;

    const current = (await getVersion().catch(() => '0.0.0')).replace(/^v/i, '');

    if (isNewer(parseVersion(latest), parseVersion(current))) {
      const url =
        os === 'android'
          ? 'https://github.com/idrissabalde042010-jpg/lakk/releases/latest/download/lakk.apk'
          : 'https://github.com/idrissabalde042010-jpg/lakk/releases/latest/download/lakk.ipa';

      mobileUpdateState.set({ available: true, version: latest, url, os });
    } else {
      mobileUpdateState.set({ available: false, version: null, url: null, os });
    }
  } catch {
    // Pas d'internet ou erreur API : on ne signale rien, l'app reste utilisable.
    mobileUpdateState.set({ available: false, version: null, url: null, os });
  }
}

/** Ouvre le lien de téléchargement de la mise à jour dans le navigateur. */
export function openMobileUpdate(url: string | null): void {
  if (!url) return;
  if (typeof window !== 'undefined') {
    window.location.href = url;
  }
}
