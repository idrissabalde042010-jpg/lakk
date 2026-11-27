import { describe, it, expect } from 'vitest';
import { goBack } from './navigation';
import type { Screen } from './store.svelte';

describe('goBack — destination du bouton Retour', () => {
  const cases: Array<[Screen, Screen]> = [
    ['lesson', 'home'],
    ['express', 'games'],
    ['review', 'home'],
    ['story', 'games'],
    ['music', 'games'],
    ['multiplayer', 'games'],
    ['minigames', 'games'],
    ['profile', 'home'],
    ['home', 'home'],
    ['games', 'games'],
  ];

  it.each(cases)('retourne %s depuis %s', (screen, expected) => {
    expect(goBack(screen)).toBe(expected);
  });
});
