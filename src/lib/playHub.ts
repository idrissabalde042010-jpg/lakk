import { weakCards, type Card } from './engine';

/**
 * Résultat de la recommandation du hub « Jouer ».
 * - 'mission'      : la mission du jour n'est pas encore faite (priorité)
 * - 'express'      : il existe des mots faibles → séance ciblée
 * - 'randomLesson' : des leçons sont complétées → leçon aléatoire
 * - 'games'        : sinon → mini-jeux
 */
export type HubPick = 'mission' | 'express' | 'randomLesson' | 'games';

export interface PickRecommendedInput {
  /** Mots faibles (maîtrise < 70 %), déjà filtrés par weakCards(). */
  weak: Card[];
  /** Au moins une leçon a été complétée. */
  hasCompletedLessons: boolean;
  /** La mission du jour est déjà accomplie. */
  missionDone: boolean;
}

/**
 * Fonction pure : choisit l'activité recommandée pour l'apprenant.
 * Aucune dépendance au DOM, facile à tester unitairement.
 */
export function pickRecommended(input: PickRecommendedInput): HubPick {
  if (!input.missionDone) return 'mission';
  if (input.weak.length > 0) return 'express';
  if (input.hasCompletedLessons) return 'randomLesson';
  return 'games';
}
