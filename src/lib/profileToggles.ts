// Logique pure des interrupteurs de réglages du profil.
// Aucun effet de bord : seule la transition d'état est calculée, ce qui rend
// le code facile à tester unitairement et à rendre réactif dans le composant.

export type ToggleAction = 'enable' | 'disable' | 'mute' | 'unmute';

export interface ToggleResult<Action extends ToggleAction> {
  next: boolean;
  action: Action;
}

/** Bascule l'état musique d'ambiance. Pure. */
export function toggleBgm(currentEnabled: boolean): ToggleResult<'enable' | 'disable'> {
  const next = !currentEnabled;
  return {
    next,
    action: next ? 'enable' : 'disable',
  };
}

/** Bascule l'état rappel quotidien. Pure. */
export function toggleDailyReminder(currentEnabled: boolean): ToggleResult<'enable' | 'disable'> {
  const next = !currentEnabled;
  return {
    next,
    action: next ? 'enable' : 'disable',
  };
}

/** Messages d'erreur lisibles pour chaque échec. */
export function toggleErrorMessage(
  kind: 'bgm' | 'reminder',
  error: unknown,
): string {
  if (kind === 'bgm') {
    console.warn('[bgm] Échec musique d\'ambiance:', error);
    return "La musique n'a pas pu démarrer.";
  }
  console.warn('[reminder] Échec rappel quotidien:', error);
  return 'Autorise les notifications dans les réglages du système.';
}
