// Contenu pédagogique.
// - `defaultCourse` : copie locale embarquée dans le bundle web (fr-en par défaut).
// - `loadCourse(sourceLang, targetLang)` : charge dynamiquement le JSON pour la paire de langues.
// - En application Tauri, le contenu vient de `lakk-core` (Rust) via
//   `nativeCourse()` : le Rust reste la source de vérité pour l'anglais.
import defaultRaw from '../../content/fr-en-a1.json';
import type { CourseData, LessonData, Phrase } from './engine';

export const defaultCourse = defaultRaw as unknown as CourseData;

/**
 * Chargeurs statiques : Vite voit chaque `import()` et crée un chunk pour
 * chaque cours. Un import dynamique construit à partir d'une variable
 * (`import(basePath + lang)`) n'est pas embarqué dans le build : c'est ce qui
 * empêchait le wolof et l'espagnol de se charger en production.
 */
const courseLoaders: Record<string, () => Promise<{ default: unknown }>> = {
  'fr-en': () => import('../../content/fr-en-a1.json'),
  'fr-es': () => import('../../content/fr-es-a1.json'),
  'fr-wo': () => import('../../content/fr-wo-a1.json'),
};

export interface LessonRef {
  u: number;
  l: number;
  data: LessonData;
  unitTitle: string;
  unitColor?: string;
}

/** Toutes les leçons à plat, dans l'ordre du parcours. */
export function lessonRefs(course: CourseData): LessonRef[] {
  return course.units.flatMap((unit, u) =>
    unit.lessons.map((data, l) => ({
      u,
      l,
      data,
      unitTitle: unit.title,
      unitColor: unit.color,
    })),
  );
}

/** Phrases de repli (utilisées si le cours n'en fournit pas). */
export const fallbackPhrases: Phrase[] = [
  {
    en: 'How are you today?',
    fr: 'Comment vas-tu aujourd’hui ?',
    tip: 'Réponds : “I’m fine, thank you!”',
  },
];

/** Construit la clé de contenu « source-target ». */
function pairKey(sourceLang: string, targetLang: string): string {
  return `${sourceLang.toLowerCase()}-${targetLang.toLowerCase()}`;
}

/**
 * Charge le cours pour une paire de langues donnée.
 * Ordre de repli : paire exacte → contenu français de la langue cible →
 * anglais/français → cours embarqué par défaut.
 */
export async function loadCourse(sourceLang: string, targetLang: string): Promise<CourseData> {
  const src = sourceLang.toLowerCase();
  const tgt = targetLang.toLowerCase();

  // La source est la langue d'interface ; le contenu pédagogique n'existe
  // pour l'instant qu'en français. On essaie donc la paire exacte, puis
  // `fr-<cible>`, puis `fr-en` (cours embarqué).
  const candidates = [pairKey(src, tgt), pairKey('fr', tgt), pairKey(src, 'en'), 'fr-en'];

  for (const key of candidates) {
    const loader = courseLoaders[key];
    if (!loader) continue;
    try {
      const module = await loader();
      const course = (module.default ?? module) as unknown as CourseData;
      if (course?.units?.length) {
        if (key !== pairKey(src, tgt)) {
          console.info(`[content] ${pairKey(src, tgt)} absent, utilisation de ${key}.`);
        }
        return course;
      }
    } catch (err) {
      console.warn(`[content] Impossible de charger ${key}, essai suivant :`, err);
    }
  }

  console.warn(`[content] Aucun cours pour ${src}-${tgt}, utilisation de fr-en par défaut.`);
  return defaultCourse;
}
