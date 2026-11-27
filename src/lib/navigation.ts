import type { Screen } from './store.svelte';

/**
 * Destination logique du bouton « Retour » pour chaque écran secondaire.
 * Retourne l'écran vers lequel l'utilisateur doit être renvoyé.
 * Pure : aucun effet de bord, facile à tester unitairement.
 */
export function goBack(screen: Screen): Screen {
  switch (screen) {
    case 'lesson':
      return 'home';
    case 'express':
      return 'games';
    case 'review':
      return 'home';
    case 'story':
      return 'games';
    case 'music':
      return 'games';
    case 'multiplayer':
      return 'games';
    case 'minigames':
      return 'games';
    case 'profile':
      return 'home';
    case 'home':
    case 'games':
    default:
      return screen;
  }
}
