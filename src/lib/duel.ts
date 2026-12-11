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

/** Normalise un texte pour la comparaison : minuscules, ponctuation retirée,
 * espaces réduits. Permet de détecter les doublons comme « jërëjëf » /
 * « jërëjëf. ». */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;:()'"\u2018\u2019\u201c\u201d-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Constitue le pool de vocabulaire pour le duel selon la langue apprise.
 * Déduplique par texte normalisé et garantit au moins 4 mots distincts
 * pour pouvoir proposer 4 choix. */
export function duelPool(
  learnLang: 'en' | 'es' | 'wo',
  cards: Vocab[],
  units: UnitData[],
): Vocab[] {
  const learned = cards.filter((v) => v.en.trim());
  if (learned.length > 0) {
    const pool = deduplicate(learned);
    if (pool.length >= 4) return pool;
    // Complète avec le cours cible si trop peu de mots appris pour 4 choix.
    const extra =
      learnLang === 'wo' && units.length > 0
        ? units.flatMap((u) =>
            u.lessons.flatMap((l) => l.exercises.filter((e) => e.vocab).map((e) => e.vocab!)),
          )
        : [];
    return deduplicate([...pool, ...extra]);
  }
  // Wolof sans cartes apprises encore : utiliser tout le vocabulaire du cours wolof
  if (learnLang === 'wo' && units.length > 0) {
    const pool = deduplicate(
      units.flatMap((u) =>
        u.lessons.flatMap((l) => l.exercises.filter((e) => e.vocab).map((e) => e.vocab!)),
      ),
    );
    if (pool.length > 0) return pool;
  }
  return [
    { en: 'hello', fr: 'bonjour' },
    { en: 'goodbye', fr: 'au revoir' },
    { en: 'thank you', fr: 'merci' },
    { en: 'yes', fr: 'oui' },
    { en: 'no', fr: 'non' },
  ];
}

/** Déduplique un tableau de Vocab par texte normalisé. */
function deduplicate(vocabs: Vocab[]): Vocab[] {
  const seen = new Set<string>();
  const result: Vocab[] = [];
  for (const v of vocabs) {
    const key = normalizeText(v.en);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(v);
    }
  }
  return result;
}

/**
 * Génère une question de duel.
 * - Le libellé suit la langue apprise (« en wolof » / « en anglais »).
 * - 4 choix : 1 bonne réponse + 3 mauvaises tirées du même pool.
 * - Pas de doublon (comparaison normalisée).
 * - La bonne réponse est toujours incluse.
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

  const correctNormalized = normalizeText(correct.en);
  const otherDistinct = pool.filter(
    (v) => v.en !== correct.en && normalizeText(v.en) !== correctNormalized,
  );
  const distractors: string[] = [];
  const seenDistractors = new Set<string>();
  for (const v of otherDistinct) {
    const key = normalizeText(v.en);
    if (!seenDistractors.has(key)) {
      seenDistractors.add(key);
      distractors.push(v.en);
    }
    if (distractors.length >= 3) break;
  }

  const options = shuffleArray([correct.en, ...distractors]);
  // S'assurer d'avoir exactement 4 options (au pire on répète la bonne réponse,
  // ce qui ne devrait pas arriver avec un pool >= 4 mots distincts).
  while (options.length < 4) options.push(correct.en);

  return { question, correctAnswer: correct.en, options: options.slice(0, 4), asked: updatedAsked };
}
