import { describe, it, expect } from 'vitest';
import {
  duelPool,
  generateDuelQuestion,
  normalizeText,
  shuffleArray,
} from './duel';
import type { Vocab, UnitData } from './engine';

const makeVocab = (en: string, fr: string): Vocab => ({ en, fr });

const poolEn: Vocab[] = [
  makeVocab('hello', 'bonjour'),
  makeVocab('goodbye', 'au revoir'),
  makeVocab('thank you', 'merci'),
  makeVocab('yes', 'oui'),
  makeVocab('no', 'non'),
  makeVocab('water', 'eau'),
  makeVocab('food', 'nourriture'),
  makeVocab('friend', 'ami'),
];

const unitsEn: UnitData[] = [
  {
    title: 'Unit 1',
    lessons: [
      {
        title: 'Lesson 1',
        exercises: [
          { kind: 'multiple_choice', prompt: 'p', answer: 'a', vocab: makeVocab('a', 'aa') },
        ],
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────────────
// shuffleArray
// ──────────────────────────────────────────────────────────────────────
describe('shuffleArray', () => {
  it('returns same elements and same length', () => {
    const arr = [1, 2, 3, 4, 5];
    const s = shuffleArray(arr);
    expect(s.sort()).toEqual([1, 2, 3, 4, 5]);
    expect(s).toHaveLength(5);
  });

  it('does not mutate the input', () => {
    const arr = [1, 2, 3];
    shuffleArray(arr);
    expect(arr).toEqual([1, 2, 3]);
  });
});

// ──────────────────────────────────────────────────────────────────────
// duelPool
// ──────────────────────────────────────────────────────────────────────
describe('duelPool', () => {
  it('uses learned cards when available', () => {
    expect(duelPool('en', poolEn, unitsEn)).toEqual(poolEn);
  });

  it('falls back to wolof course when learnLang is wo and no cards', () => {
    const pool = duelPool('wo', [], unitsEn);
    expect(pool.length).toBeGreaterThan(0);
    expect(pool[0]).toHaveProperty('en');
    expect(pool[0]).toHaveProperty('fr');
  });
});

// ──────────────────────────────────────────────────────────────────────
// generateDuelQuestion
// ──────────────────────────────────────────────────────────────────────
describe('generateDuelQuestion', () => {
  it('question uses the learned language label', () => {
    const qWo = generateDuelQuestion(poolEn, [], 'wo');
    expect(qWo.question).toContain('en wolof');

    const qEn = generateDuelQuestion(poolEn, [], 'en');
    expect(qEn.question).toContain('en anglais');
  });

  it('returns exactly 4 choices', () => {
    const q = generateDuelQuestion(poolEn, [], 'en');
    expect(q.options).toHaveLength(4);
  });

  it('includes the correct answer among the choices', () => {
    const q = generateDuelQuestion(poolEn, [], 'en');
    expect(q.options).toContain(q.correctAnswer);
  });

  it('distractors come from the same pool and differ from the answer', () => {
    const q = generateDuelQuestion(poolEn, [], 'en');
    const distractors = q.options.filter((o) => o !== q.correctAnswer);
    expect(distractors.length).toBe(3);
    distractors.forEach((d) => {
      expect(poolEn.map((v) => v.en)).toContain(d);
      expect(d).not.toBe(q.correctAnswer);
    });
  });

  it('does not repeat a question within the same game (no replacement)', () => {
    const asked: string[] = [];
    const seen = new Set<string>();
    const rounds = poolEn.length + 2; // force un reset de tirage
    for (let i = 0; i < rounds; i++) {
      const q = generateDuelQuestion(poolEn, asked, 'en');
      asked.push(...q.asked.filter((a) => !asked.includes(a)));
      seen.add(q.correctAnswer);
    }
    // Tant que le pool n'est pas épuisé, pas de répétition.
    const firstCycle = generateDuelQuestion(poolEn, [], 'en');
    const second = generateDuelQuestion(poolEn, [firstCycle.correctAnswer], 'en');
    expect(second.correctAnswer).not.toBe(firstCycle.correctAnswer);
  });

  it('varies from one game to another (randomized order)', () => {
    const results = new Set<string>();
    for (let i = 0; i < 20; i++) {
      const q = generateDuelQuestion(poolEn, [], 'en');
      results.add(q.options.join('|'));
    }
    // Avec 8 mots et un mélange aléatoire, il est quasi certain d'avoir
    // plusieurs ordres différents sur 20 tirages.
    expect(results.size).toBeGreaterThan(1);
  });

  describe('generateDuelQuestion — exactement 4 choix, pas de doublon', () => {
    const poolWithDuplicates: Vocab[] = [
      makeVocab('jërëjëf', 'merci'),
      makeVocab('jërëjëf.', 'merci'), // doublon avec ponctuation
      makeVocab('salam aleekum', 'bonjour'),
      makeVocab('naka nga def', 'comment vas-tu'),
      makeVocab('waaw', 'oui'),
      makeVocab('déedéet', 'non'),
    ];

    it('returns exactly 4 options', () => {
      const q = generateDuelQuestion(poolWithDuplicates, [], 'wo');
      expect(q.options).toHaveLength(4);
    });

    it('has no duplicate options (normalized)', () => {
      const q = generateDuelQuestion(poolWithDuplicates, [], 'wo');
      const normalized = q.options.map((o) => normalizeText(o));
      expect(new Set(normalized).size).toBe(4);
    });

    it('always includes the correct answer', () => {
      const q = generateDuelQuestion(poolWithDuplicates, [], 'wo');
      expect(q.options).toContain(q.correctAnswer);
    });

    it('distractors are never the correct answer (normalized)', () => {
      const q = generateDuelQuestion(poolWithDuplicates, [], 'wo');
      const correctNorm = normalizeText(q.correctAnswer);
      q.options
        .filter((o) => o !== q.correctAnswer)
        .forEach((o) => {
          expect(normalizeText(o)).not.toBe(correctNorm);
        });
    });
  });
});
