import { describe, it, expect } from 'vitest';
import { toggleBgm, toggleDailyReminder, toggleErrorMessage } from './profileToggles';

describe('toggleBgm — bascule musique d\'ambiance (pure)', () => {
  it('passe de active à coupé (disable)', () => {
    const result = toggleBgm(true);
    expect(result.next).toBe(false);
    expect(result.action).toBe('disable');
  });

  it('passe de coupé à active (enable)', () => {
    const result = toggleBgm(false);
    expect(result.next).toBe(true);
    expect(result.action).toBe('enable');
  });
});

describe('toggleDailyReminder — bascule rappel quotidien (pure)', () => {
  it('passe de désactivé à activé (enable)', () => {
    const result = toggleDailyReminder(false);
    expect(result.next).toBe(true);
    expect(result.action).toBe('enable');
  });

  it('passe de activé à désactivé (disable)', () => {
    const result = toggleDailyReminder(true);
    expect(result.next).toBe(false);
    expect(result.action).toBe('disable');
  });
});

describe('toggleErrorMessage — messages d\'erreur lisibles', () => {
  it('retourne un message pour une erreur BGM', () => {
    const msg = toggleErrorMessage('bgm', new Error('audio bloqué'));
    expect(msg).toContain('musique');
    expect(msg).not.toContain('audio bloqué'); // pas de donnée technique brute
  });

  it('retourne un message pour une erreur de rappel', () => {
    const msg = toggleErrorMessage('reminder', new Error('permission refusée'));
    expect(msg).toContain('notifications');
    expect(msg).not.toContain('permission refusée');
  });

  it('ne logue pas de donnée personnelle', () => {
    // Le message ne doit pas contenir l'erreur brute ni d'identifiant.
    const msg = toggleErrorMessage('bgm', new Error('utilisateur_id=123 audio bloqué'));
    expect(msg).not.toContain('123');
    expect(msg).not.toContain('audio bloqué');
  });
});
