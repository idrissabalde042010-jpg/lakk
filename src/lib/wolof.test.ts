import { describe, it, expect } from 'vitest';
import { loadCourse } from './content';
import type { CourseData } from './engine';

function normalize(s: string): string {
  return s
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

describe('Cours de wolof A1', () => {
  let course: CourseData;

  it('se charge pour la paire fr-wo', async () => {
    course = await loadCourse('fr', 'wo');
    expect(course.course.target).toBe('wo');
    expect(course.course.title).toContain('Wolof');
    expect(course.units.length).toBe(10);
  });

  it('contient 30 leçons et 300 exercices', () => {
    const lessons = course.units.reduce((n, u) => n + u.lessons.length, 0);
    const exercises = course.units.reduce(
      (n, u) => n + u.lessons.reduce((m, l) => m + l.exercises.length, 0),
      0,
    );
    expect(lessons).toBe(30);
    expect(exercises).toBe(300);
  });

  it('conserve les caractères spéciaux du wolof (ë, ñ, ó)', () => {
    const raw = JSON.stringify(course);
    expect(raw).toContain('ë');
    expect(raw).toContain('ñ');
    expect(raw).toContain('ó');
    expect(raw).toContain('Jërëjëf');
  });

  it('a des exercices cohérents (réponse dans les choix / la banque)', () => {
    for (const unit of course.units) {
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          expect(ex.answer.trim().length).toBeGreaterThan(0);
          if (ex.kind === 'multiple_choice') {
            expect(ex.choices).toContain(ex.answer);
            expect(new Set(ex.choices).size).toBe(ex.choices?.length);
          }
          if (ex.kind === 'translate') {
            const bank = new Set((ex.word_bank ?? []).map(normalize));
            for (const word of normalize(ex.answer).split(' ')) {
              expect(bank.has(word)).toBe(true);
            }
          }
          if (ex.kind === 'fill_blank') {
            expect(ex.prompt).toContain('___');
            expect((ex.word_bank ?? []).map(normalize)).toContain(normalize(ex.answer));
          }
        }
      }
    }
  });

  it('retombe sur le wolof depuis une interface anglaise', async () => {
    const fromEnglishUi = await loadCourse('en', 'wo');
    expect(fromEnglishUi.course.target).toBe('wo');
  });

  it('ne contient plus les formes fautives corrigées', () => {
    const raw = JSON.stringify(course);
    for (const bad of [
      'neye',
      'ekool',
      'lalukaay',
      'Mizik',
      'Attaya bi',
      'degg naa',
      'degguma',
      'mi ngi',
      'dafa metti',
    ]) {
      expect(raw).not.toContain(bad);
    }
  });

  it('utilise les formes vérifiées (dictionnaires et manuels)', () => {
    const raw = JSON.stringify(course);
    for (const good of [
      'nelaw',
      'daara',
      'saxaar',
      'lal',
      'ttaya ji',
      'dégg naa',
      'dégguma',
      'mu ngi',
      'dafay metti',
      'waxaale',
      'Woy wi',
    ]) {
      expect(raw).toContain(good);
    }
  });
});
