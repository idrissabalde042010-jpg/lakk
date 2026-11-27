import { describe, it, expect } from 'vitest';
import { HUB_CARDS, assertNoCardTargetsHub } from './hubCards';
import type { Screen } from './store.svelte';

describe('HUB_CARDS — cibles de navigation des cartes du hub « Jouer »', () => {
  it('chaque carte a une cible d\'écran définie', () => {
    for (const card of HUB_CARDS) {
      expect(card.target).toBeDefined();
      expect(card.target).not.toBe('');
    }
  });

  it('aucune carte ne cible l\'écran du hub (games) lui-même', () => {
    const targets = HUB_CARDS.map((c) => c.target);
    expect(targets).not.toContain('games' as Screen);
  });

  it('chaque carte cible un écran différent du hub', () => {
    for (const card of HUB_CARDS) {
      expect(card.target).not.toBe('games');
    }
  });

  it('assertNoCardTargetsHub ne lève pas d\'erreur', () => {
    expect(() => assertNoCardTargetsHub()).not.toThrow();
  });

  it('liste les cibles attendues', () => {
    const expected: Array<[string, Screen]> = [
      ['express', 'express'],
      ['random', 'lesson'],
      ['minigames', 'minigames'],
      ['story', 'story'],
      ['music', 'music'],
      ['multiplayer', 'multiplayer'],
    ];
    for (const [id, target] of expected) {
      const card = HUB_CARDS.find((c) => c.id === id);
      expect(card).toBeDefined();
      expect(card!.target).toBe(target);
    }
  });
});
