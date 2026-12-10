// Logique pure de génération des questions du duel (multijoueur contre bot).
// Dépendance nulle au store : facile à tester unitairement et réutilisable.
import type { Vocab, UnitData } from './engine';

/** Mélange un tableau sans le modifier (Fisher-Yates). */
export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Constitue le pool de vocabulaire pour le duel selon la langue apprise.
 * Garantit au moins 4 mots distincts pour pouvoir proposer 4 choix. */
export function duelPool(
  learnLang: 'en' | 'es' | 'wo',
  cards: Vocab[],
  units: UnitData[],
): Vocab[] {
  const learned = cards.filter((v) => v.en.trim());
  if (learned.length > 0) {
    // Complète avec le cours cible si trop peu de mots appris pour 4 choix.
    if (learned.length >= 4) return learned;
    const extra =
      learnLang === 'wo' && units.length > 0
        ? units.flatMap((u) =>
            u.lessons.flatMap((l) => l.exercises.filter((e) => e.vocab).map((e) => e.vocab!)),
          )
        : [];
    const seen = new Set(learned.map((v) => v.en));
    const merged = [...learned];
    for (const v of extra) {
      if (!seen.has(v.en) && merged.length < 8) {
        seen.add(v.en);
        merged.push(v);
      }
    }
    if (merged.length > 0) return merged;
  }
  // Wolof sans cartes apprises encore : utiliser tout le vocabulaire du cours wolof
  if (learnLang === 'wo' && units.length > 0) {
    return units.flatMap((u) =>
      u.lessons.flatMap((l) => l.exercises.filter((e) => e.vocab).map((e) => e.vocab!)),
    );
  }
  return [
    { en: 'hello', fr: 'bonjour' },
    { en: 'goodbye', fr: 'au revoir' },
    { en: 'thank you', fr: 'merci' },
    { en: 'yes', fr: 'oui' },
    { en: 'no', fr: 'non' },
  ];
}

/**
 * Génère une question de duel.
 * - Le libellé suit la langue apprise (« en wolof » / « en anglais »).
 * - 4 choix : 1 bonne réponse + 3 mauvaises tirées du même pool.
 * - Tirage sans remise : `asked` liste les mots déjà posés ; on les exclut.
 *   Quand tout le pool a été posé, on réinitialise le tirage.
 *
 * Retourne { question, correctAnswer, options, asked } où `asked` est mis à jour.
 */
export function generateDuelQuestion(
  pool: Vocab[],
  asked: string[],
  learnLang: 'en' | 'es' | 'wo',
): {
  question: string;
  correctAnswer: string;
  options: string[];
  asked: string[];
} {
  const available = pool.filter((v) => !asked.includes(v.en));
  const nextAsked = available.length > 0 ? asked : [];
  const candidates = available.length > 0 ? available : pool;
  const correct = candidates[Math.floor(Math.random() * candidates.length)];
  const updatedAsked = [...nextAsked, correct.en];

  const langLabel = learnLang === 'wo' ? 'en wolof' : 'en anglais';
  const question = `Comment dit-on "${correct.fr}" ${langLabel} ?`;

  const otherWords = pool.filter((v) => v.en !== correct.en);
  const distractors = shuffleArray(otherWords).slice(0, 3).map((v) => v.en);
  const options = shuffleArray([correct.en, ...distractors]);

  return { question, correctAnswer: correct.en, options, asked: updatedAsked };
}
