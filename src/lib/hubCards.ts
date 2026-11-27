import type { Screen } from './store.svelte';

/**
 * Description d'une carte d'activité du hub « Jouer ».
 * `target` est l'écran Screen vers lequel la carte navigue.
 */
export interface HubCard {
  id: string;
  target: Screen;
  titleKey: string;
  descKey: string;
  badgeKey: string;
  emoji: string;
}

/** Toutes les cartes d'activité du hub, avec leur cible de navigation. */
export const HUB_CARDS: HubCard[] = [
  {
    id: 'express',
    target: 'express',
    titleKey: 'playhub.express',
    descKey: 'playhub.express_desc',
    badgeKey: 'playhub.badge_express',
    emoji: '⚡',
  },
  {
    id: 'random',
    target: 'lesson',
    titleKey: 'playhub.random',
    descKey: 'playhub.random_desc',
    badgeKey: 'playhub.badge_random',
    emoji: '🎲',
  },
  {
    id: 'minigames',
    target: 'minigames',
    titleKey: 'playhub.minigames',
    descKey: 'playhub.minigames_desc',
    badgeKey: 'playhub.badge_minigames',
    emoji: '🎮',
  },
  {
    id: 'story',
    target: 'story',
    titleKey: 'playhub.story',
    descKey: 'playhub.story_desc',
    badgeKey: 'playhub.badge_story',
    emoji: '📖',
  },
  {
    id: 'music',
    target: 'music',
    titleKey: 'playhub.music',
    descKey: 'playhub.music_desc',
    badgeKey: 'playhub.badge_music',
    emoji: '🎵',
  },
  {
    id: 'multiplayer',
    target: 'multiplayer',
    titleKey: 'playhub.multiplayer',
    descKey: 'playhub.multiplayer_desc',
    badgeKey: 'playhub.badge_multiplayer',
    emoji: '👥',
  },
];

/** Vérifie qu'aucune carte ne pointe vers l'écran du hub lui-même. */
export function assertNoCardTargetsHub(): void {
  for (const card of HUB_CARDS) {
    if (card.target === 'games') {
      throw new Error(
        `La carte "${card.id}" cible l'écran 'games' (le hub), ce qui crée une boucle de navigation.`,
      );
    }
  }
}
