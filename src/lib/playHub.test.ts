import { describe, it, expect } from 'vitest';
import { pickRecommended, type PickRecommendedInput } from './playHub';
import { type Card } from './engine';

function input(overrides: Partial<PickRecommendedInput> = {}): PickRecommendedInput {
  return {
    weak: [],
    hasCompletedLessons: false,
    missionDone: true,
    ...overrides,
  };
}

// pickRecommended ne lit que .length ; une carte factice suffit.
const weakCard: Card = {} as unknown as Card;

describe('pickRecommended — Hub « Jouer »', () => {
  it('propose la mission du jour quand elle n\'est pas faite (priorité)', () => {
    expect(pickRecommended(input({ missionDone: false }))).toBe('mission');
    expect(pickRecommended(input({ missionDone: false, weak: [weakCard] }))).toBe('mission');
    expect(pickRecommended(input({ missionDone: false, hasCompletedLessons: true }))).toBe('mission');
  });

  it('propose la Séance Express quand des mots faibles existent', () => {
    expect(pickRecommended(input({ weak: [weakCard] }))).toBe('express');
  });

  it('propose la leçon aléatoire quand des leçons sont complétées et aucun mot faible', () => {
    expect(pickRecommended(input({ hasCompletedLessons: true }))).toBe('randomLesson');
  });

  it('propose les mini-jeux par défaut', () => {
    expect(pickRecommended(input())).toBe('games');
    expect(pickRecommended(input({ hasCompletedLessons: false, weak: [] }))).toBe('games');
  });
});
