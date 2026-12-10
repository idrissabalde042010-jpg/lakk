// État global de l'application (Svelte 5 runes) + persistance locale.
import { defaultCourse, fallbackPhrases, lessonRefs, loadCourse, type LessonRef } from './content';
import type { Card, CourseData, Exercise, Grade, LessonData, Phrase, Profile, Vocab } from './engine';
import type { ErrorEntry, ErrorPattern } from './errors';
import { recordError as recordErrorFromLib } from './errors';
import {
  answersMatch,
  cancelPause as engineCancelPause,
  dailyGoalPercent,
  dayKey,
  grantWeeklyFreezes,
  isDue,
  isJokerAvailable,
  isPaused,
  isStreakBroken,
  newCard,
  newProfile,
  registerLesson,
  regularityRing as computeRegularityRing,
  repairStreak as engineRepairStreak,
  reviewCard,
  startPause as engineStartPause,
  type RegularityRingData,
  consumeMonthlyJoker as engineConsumeJoker,
  yesterdayKey,
  addActiveDay,
  shiftDayKey,
} from './engine';
import { shuffle } from './shuffle';
import { isTauri, nativeCourse, nativeReview, nativeStats, nativeOpenChest, nativeProfileStats, type NativeStats, type ChestReward, type ProfileStats } from './native';
import { DEFAULT_AVATAR, isValidAvatar, sanitizeName } from './profile';
import { introSeen } from './intro';

export interface MiniGameBadge {
  id: string;
  earnedAt: number;
}
export interface MiniGameStat {
  gameType: string;
  bestScore: number;
  gamesPlayed: number;
}
export interface Persist {
  profile: Profile;
  cards: Record<string, Card>;
  completed: Record<string, boolean>;
  history: Record<string, number>; // YYYY-MM-DD -> graines
  errors: ErrorEntry[]; // Journal des erreurs (Carnet de Traces)
  // Stats des mini-jeux (Piggy Bank / rétention)
  miniGameStats: Record<string, MiniGameStat>;
  miniGameBadges: MiniGameBadge[];
  miniGameStreakDays: number;
  miniGameLastPlayed: string | null; // YYYY-MM-DD
}

const KEY = 'lakk.v1';
const DAY = 86_400_000;

function defaultState(): Persist {
  return {
    profile: newProfile('Idrissa'),
    cards: {},
    completed: {},
    history: {},
    errors: [],
    miniGameStats: {},
    miniGameBadges: [],
    miniGameStreakDays: 0,
    miniGameLastPlayed: null,
  };
}

function loadState(): Persist {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<Persist>;
    const base = defaultState();
    const profile = { ...base.profile, ...(parsed.profile ?? {}) };
    if (!isValidAvatar(profile.avatar)) profile.avatar = DEFAULT_AVATAR;

    // Migration douce : les profils créés avant la Série Vivante n'ont pas
    // encore de journal de jours actifs. On le reconstruit depuis l'historique.
    if (!Array.isArray(profile.activeDays)) profile.activeDays = [];
    if (profile.activeDays.length === 0) {
      const fromHistory = Object.keys(parsed.history ?? {})
        .filter((k) => (parsed.history?.[k] ?? 0) > 0)
        .slice(-60);
      profile.activeDays = fromHistory;
      if (profile.lastActive && !profile.activeDays.includes(profile.lastActive)) {
        profile.activeDays.push(profile.lastActive);
        profile.activeDays.sort();
      }
    }

    // Migration : les progrès étaient enregistrés par `u-l` sans langue.
    // On les rattache à l'anglais pour ne pas les mélanger avec le wolof.
    const completed: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed.completed ?? {})) {
      completed[k.includes(':') ? k : `en:${k}`] = v;
    }

    return {
      profile,
      cards: parsed.cards ?? {},
      completed,
      history: parsed.history ?? {},
      errors: Array.isArray(parsed.errors) ? parsed.errors : [],
      miniGameStats: parsed.miniGameStats ?? {},
      miniGameBadges: Array.isArray(parsed.miniGameBadges) ? parsed.miniGameBadges : [],
      miniGameStreakDays: typeof parsed.miniGameStreakDays === 'number' ? parsed.miniGameStreakDays : 0,
      miniGameLastPlayed: parsed.miniGameLastPlayed ?? null,
    };
  } catch {
    return defaultState();
  }
}

export type Screen = 'home' | 'lesson' | 'review' | 'games' | 'minigames' | 'music' | 'profile' | 'multiplayer' | 'story' | 'express';

/** Moteur qui fait autorité pour le contenu et la planification. */
export type Engine = 'rust' | 'typescript';

class AppState {
  screen = $state<Screen>('home');
  data = $state<Persist>(loadState());
  active = $state<{ u: number; l: number } | null>(null);
  toast = $state<string | null>(null);
  /** Histoire d'introduction ouverte (premier lancement ou relecture). */
  introOpen = $state(!introSeen());

  /** Contenu actif : Rust en application native, copie locale sur le web. */
  course = $state<CourseData>(defaultCourse);
  engine = $state<Engine>(isTauri ? 'rust' : 'typescript');
  stats = $state<NativeStats | null>(null);

  /** L'utilisateur vient de créer un compte : on lui demande sa langue. */
  languageChoicePending = $state(false);

  /** Ouvre l'écran de choix de langue (après une inscription). */
  requestLanguageChoice(): void {
    this.languageChoicePending = true;
  }

  /** L'utilisateur a choisi sa langue : on ferme la demande. */
  clearLanguageChoice(): void {
    this.languageChoicePending = false;
  }

  save(): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch {
      // stockage indisponible : on continue en mémoire
    }
  }

  get profile(): Profile {
    return this.data.profile;
  }

  setScreen(s: Screen): void {
    this.screen = s;
  }

  /** Rouvre l'histoire (depuis le profil). */
  openIntro(): void {
    this.introOpen = true;
  }

  /** Ferme l'histoire une fois terminée. */
  closeIntro(): void {
    this.introOpen = false;
  }

  /** Charge le contenu pour les langues du profil. */
  async loadContent(): Promise<void> {
    const { uiLang, learnLang } = this.data.profile;

    // Le cœur Rust n'embarque que le cours d'anglais (`fr-en`). Pour le wolof
    // (ou toute autre langue), on charge le JSON via le bundle TypeScript,
    // y compris dans l'application Tauri.
    if (isTauri && learnLang === 'en') {
      const [course, stats] = await Promise.all([nativeCourse(), nativeStats()]);
      if (course && course.units?.length) {
        this.course = course;
        this.engine = 'rust';
        if (stats) this.stats = stats;
        return;
      }
    }

    this.engine = 'typescript';
    this.course = await loadCourse(uiLang, learnLang);
    this.stats = this.computeStats(this.course);
  }

  /** Statistiques locales d'un cours (remplace `course_stats` de Rust hors Tauri). */
  private computeStats(course: CourseData): NativeStats {
    let lessons = 0;
    let exercises = 0;
    const words = new Set<string>();
    for (const unit of course.units) {
      lessons += unit.lessons.length;
      for (const lesson of unit.lessons) {
        exercises += lesson.exercises.length;
        for (const ex of lesson.exercises) {
          if (ex.vocab?.en) words.add(ex.vocab.en.toLowerCase());
        }
      }
    }
    return { units: course.units.length, lessons, exercises, words: words.size };
  }

  /** Charge le contenu et les statistiques depuis `lakk-core` (Rust). */
  async init(): Promise<void> {
    await this.loadContent();
  }

  // ------------------------------ Parcours ------------------------------

  get lessons(): LessonRef[] {
    return lessonRefs(this.course);
  }

  /** Phrase du jour : elle change chaque jour, pas à chaque lancement. */
  get dailyPhrase(): Phrase {
    const list = this.course.phrases?.length ? this.course.phrases : fallbackPhrases;
    const index = Math.floor(Date.now() / DAY) % list.length;
    return list[index];
  }

  lessonData(u: number, l: number): LessonData {
    return this.course.units[u].lessons[l];
  }

  key(u: number, l: number): string {
    // La progression est séparée par langue : une leçon terminée en anglais
    // ne doit pas débloquer la même leçon en wolof.
    return `${this.data.profile.learnLang}:${u}-${l}`;
  }

  isCompleted(u: number, l: number): boolean {
    return !!this.data.completed[this.key(u, l)];
  }

  isUnlocked(u: number, l: number): boolean {
    if (u === 0 && l === 0) return true;
    const flat = this.lessons.map((x) => ({ u: x.u, l: x.l }));
    const i = flat.findIndex((x) => x.u === u && x.l === l);
    if (i <= 0) return true;
    const prev = flat[i - 1];
    return this.isCompleted(prev.u, prev.l);
  }

  startLesson(u: number, l: number): void {
    this.active = { u, l };
    this.screen = 'lesson';
  }

  // ------------------------------ Séance Express ------------------------------

  expressExercises = $state<{ u: number; l: number; exercise: Exercise }[]>([]);
  expressIndex = $state(0);
  expressCorrect = $state(0);
  expressDone = $state(false);

  /** Lance une séance express de 3 exercices tirés au hasard parmi les leçons débloquées. */
  startExpress(): void {
    const available = this.lessons.filter((r) => this.isUnlocked(r.u, r.l));
    if (available.length === 0) return;
    const picked = shuffle([...available]).slice(0, 3);
    this.expressExercises = picked.map((r) => ({
      u: r.u,
      l: r.l,
      exercise: r.data.exercises[Math.floor(Math.random() * r.data.exercises.length)],
    }));
    this.expressIndex = 0;
    this.expressCorrect = 0;
    this.expressDone = false;
    this.screen = 'express';
  }

  /** Vérifie la réponse de l'exercice express courant. */
  checkExpress(given: string): boolean {
    const current = this.expressExercises[this.expressIndex];
    if (!current) return false;
    const ok = answersMatch(current.exercise.answer, given, current.exercise.accepted);
    if (ok) this.expressCorrect += 1;
    return ok;
  }

  /** Passe à l'exercice suivant ou termine la séance. */
  nextExpress(): void {
    if (this.expressIndex + 1 < this.expressExercises.length) {
      this.expressIndex += 1;
    } else {
      this.expressDone = true;
    }
  }

  /** Termine la séance express et retourne à l'accueil. */
  finishExpress(xp: number): void {
    const today = dayKey();
    this.data.history[today] = (this.data.history[today] ?? 0) + xp;
    registerLesson(this.data.profile, Date.now(), xp);
    this.save();
    this.screen = 'home';
    this.expressDone = false;
  }

  completeLesson(u: number, l: number, xp: number, _accuracy: number): void {
    this.data.completed[this.key(u, l)] = true;
    registerLesson(this.data.profile, Date.now(), xp);
    const today = dayKey();
    this.data.history[today] = (this.data.history[today] ?? 0) + xp;
    this.save();
  }

  // ------------------------------ Révision ------------------------------

  /**
   * Applique une note à un mot. Si le pont Rust est disponible
   * (`lakk-core`), c'est le planificateur FSRS de Rust qui replanifie ;
   * sinon on utilise le miroir TypeScript (même algorithme).
   */
  async review(vocab: Vocab, grade: Grade): Promise<void> {
    const k = vocab.en.toLowerCase();
    let card = this.data.cards[k];
    if (!card) {
      card = newCard(vocab);
      this.data.cards[k] = card;
    }

    const native = this.engine === 'rust' ? await nativeReview(card, grade) : null;
    if (native) {
      this.data.cards[k] = native;
    } else {
      reviewCard(card, grade, Date.now());
    }
    this.save();
  }

  dueCards(): Card[] {
    const now = Date.now();
    return Object.values(this.data.cards).filter((c) => isDue(c, now));
  }

  cardCount(): number {
    return Object.keys(this.data.cards).length;
  }

  // ------------------------------ Carnet de Traces (Erreurs) ------------------------------

  /** Enregistre une erreur suite à une mauvaise réponse. */
  recordError(entry: Omit<ErrorEntry, 'id'>): void {
    const full = recordErrorFromLib(entry);
    this.data.errors.unshift(full);
    if (this.data.errors.length > 500) this.data.errors.length = 500;
    this.save();
  }

  /** Toutes les erreurs, du plus récent au plus ancien. */
  get errors(): ErrorEntry[] {
    return [...this.data.errors];
  }

  /** Nombre d'erreurs par pattern. */
  errorsByPattern(): Record<ErrorPattern, number> {
    const counts: Record<ErrorPattern, number> = {
      article: 0,
      ordre: 0,
      orthographe: 0,
      conjugaison: 0,
      sens: 0,
    };
    for (const e of this.data.errors) {
      counts[e.pattern] = (counts[e.pattern] ?? 0) + 1;
    }
    return counts;
  }

  /** Top N des patterns les plus fréquents. */
  topPatterns(limit = 3): Array<{ pattern: ErrorPattern; count: number }> {
    return Object.entries(this.errorsByPattern())
      .map(([pattern, count]) => ({ pattern: pattern as ErrorPattern, count }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  // ------------------------------ Divers ------------------------------

  goalPercent(): number {
    return dailyGoalPercent(this.data.profile);
  }

  // ------------------------------ Série Vivante ------------------------------

  /** Anneau de régularité : X/7 jours actifs sur une semaine glissante. */
  regularityRing(): RegularityRingData {
    return computeRegularityRing(this.data.profile.activeDays, Date.now());
  }

  /** Un joker automatique est disponible ce mois-ci. */
  jokerAvailable(): boolean {
    return isJokerAvailable(this.data.profile, Date.now());
  }

  /** Une pause planifiée couvre-t-elle aujourd'hui ? */
  paused(): boolean {
    return isPaused(this.data.profile, Date.now());
  }

  pauseUntil(): string | null {
    return this.data.profile.pauseUntil;
  }

  /** Un jour a été manqué : proposer « Reprendre en 2 min ». */
  streakBroken(): boolean {
    return isStreakBroken(this.data.profile, Date.now());
  }

  startPause(days = 7): void {
    engineStartPause(this.data.profile, Date.now(), days);
    this.save();
  }

  cancelPause(): void {
    engineCancelPause(this.data.profile);
    this.save();
  }

  /** Utilise un gel hebdomadaire pour protéger la série aujourd'hui. */
  useFreeze(): boolean {
    const p = this.data.profile;
    if (p.freezeCount <= 0) return false;
    grantWeeklyFreezes(p, Date.now()); // s'assure que les gels sont à jour
    if (p.freezeCount <= 0) return false;
    p.freezeCount -= 1;
    addActiveDay(p, dayKey());
    this.save();
    return true;
  }

  /** Consomme le joker mensuel pour protéger la série aujourd'hui. */
  useJoker(): boolean {
    const p = this.data.profile;
    if (!engineConsumeJoker(p, Date.now())) return false;
    addActiveDay(p, dayKey());
    this.save();
    return true;
  }

  /** Répare la série perdue. Gratuit une fois, puis 50 gemmes. */
  repairStreak(): { ok: boolean; msg: string } {
    const p = this.data.profile;
    const today = dayKey();
    const yesterday = yesterdayKey();
    const canRepair =
      p.streakDays === 0 && p.lastActive != null && p.lastActive < yesterday;
    if (!canRepair) {
      return { ok: false, msg: 'Rien à réparer pour l\'instant.' };
    }
    const freeKey = 'lakk.freeRepairUsed';
    const freeUsed = localStorage.getItem(freeKey) === 'true';
    if (!freeUsed) {
      // Réparation gratuite une fois
      p.streakDays = 1;
      p.lastActive = today;
      p.xpToday = 0;
      addActiveDay(p, today);
      localStorage.setItem(freeKey, 'true');
      this.save();
      return { ok: true, msg: 'Série réparée (offert une fois).' };
    }
    // Sinon : 50 gemmes via le moteur
    const ok = engineRepairStreak(p, Date.now());
    if (ok) {
      this.save();
      return { ok: true, msg: 'Série réparée pour 50 gemmes.' };
    }
    return { ok: false, msg: 'Pas assez de gemmes.' };
  }

  /** Tire le coffre surprise (Rust) et applique la récompense au profil. */
  async openChest(): Promise<ChestReward | null> {
    const reward = await nativeOpenChest();
    if (!reward) return null;
    const p = this.data.profile;
    const now = Date.now();
    const today = dayKey(now);
    switch (reward.type) {
      case 'gems':
        p.gems += reward.amount;
        break;
      case 'xp':
        p.xpTotal += reward.amount;
        p.xpToday += reward.amount;
        addActiveDay(p, today);
        break;
      case 'freeze':
        p.freezeCount += reward.amount;
        break;
    }
    this.save();
    return reward;
  }

  // ------------------------------ Mini-jeux (rétention) ------------------------------

  /** Vérifie si un badge de mini-jeu est déjà déverrouillé. */
  miniGameBadgeEarned(id: string): boolean {
    return this.data.miniGameBadges.some((b) => b.id === id);
  }

  /** Déverrouille un badge de mini-jeu. Retourne true si c'est nouveau. */
  awardMiniGameBadge(id: string): boolean {
    if (this.miniGameBadgeEarned(id)) return false;
    this.data.miniGameBadges.push({ id, earnedAt: Date.now() });
    this.save();
    return true;
  }

  /**
   * Termine une session de mini-jeu : met à jour les stats, le streak de jours,
   * déverrouille les badges et retourne une récompense variable (coffre surprise ~30%).
   * Retourne { newBadge, chestReward, streakDays }.
   */
  completeMiniGameSession(gameType: string, score: number, xp: number): {
    newBadge: MiniGameBadge | null;
    chestReward: ChestReward | null;
    streakDays: number;
  } {
    const now = Date.now();
    const today = dayKey(now);
    const p = this.data.profile;

    // Stats par jeu
    const stat = this.data.miniGameStats[gameType] ?? {
      gameType,
      bestScore: 0,
      gamesPlayed: 0,
    };
    stat.gamesPlayed += 1;
    if (score > stat.bestScore) stat.bestScore = score;
    this.data.miniGameStats[gameType] = stat;

    // Streak de jours de jeux
    if (this.data.miniGameLastPlayed === today) {
      // déjà joué aujourd'hui : streak inchangé
    } else if (this.data.miniGameLastPlayed === shiftDayKey(today, -1)) {
      this.data.miniGameStreakDays += 1;
    } else {
      this.data.miniGameStreakDays = 1;
    }
    this.data.miniGameLastPlayed = today;

    // Badges
    let newBadge: MiniGameBadge | null = null;
    if (stat.gamesPlayed === 1 && this.awardMiniGameBadge('first_game')) {
      newBadge = { id: 'first_game', earnedAt: now };
    } else if (stat.gamesPlayed === 5 && this.awardMiniGameBadge('five_games')) {
      newBadge = { id: 'five_games', earnedAt: now };
    } else if (score === 100 && this.awardMiniGameBadge('perfect_score')) {
      newBadge = { id: 'perfect_score', earnedAt: now };
    } else if (
      this.data.miniGameStreakDays === 3 &&
      this.awardMiniGameBadge('streak_3')
    ) {
      newBadge = { id: 'streak_3', earnedAt: now };
    } else if (
      this.data.miniGameStreakDays === 7 &&
      this.awardMiniGameBadge('streak_7')
    ) {
      newBadge = { id: 'streak_7', earnedAt: now };
    }

    // Récompense variable (coffre surprise ~30%) via le pont Rust / repli TS
    let chestReward: ChestReward | null = null;
    void nativeOpenChest().then((r) => {
      if (r) {
        chestReward = r;
        switch (r.type) {
          case 'gems':
            p.gems += r.amount;
            break;
          case 'xp':
            p.xpTotal += r.amount;
            p.xpToday += r.amount;
            addActiveDay(p, today);
            break;
          case 'freeze':
            p.freezeCount += r.amount;
            break;
        }
        this.save();
      }
    });

    this.save();
    return { newBadge, chestReward: null, streakDays: this.data.miniGameStreakDays };
  }

  /** Statistiques personnelles (Piggy Bank) : niveau, mots, XP, meilleure série. */
  async getProfileStats(): Promise<ProfileStats | null> {
    const p = this.data.profile;
    const native = await nativeProfileStats(p.xpTotal, this.cardCount(), p.streakDays);
    if (native) return native;
    // Fallback TypeScript hors Tauri
    return {
      level: Math.floor(p.xpTotal / 500) + 1,
      words_learned: this.cardCount(),
      total_xp: p.xpTotal,
      best_streak: p.streakDays,
    };
  }

  /** Démarre la leçon de reprise (2 minutes suffisent). */
  startRecoveryLesson(): void {
    const next =
      this.lessons.find((r) => !this.isCompleted(r.u, r.l) && this.isUnlocked(r.u, r.l)) ??
      this.lessons[0];
    if (next) this.startLesson(next.u, next.l);
  }

  setGoal(xp: number): void {
    this.data.profile.dailyGoalXp = xp;
    this.save();
  }

  /** Change le nom affiché (nettoyé, non vide). */
  setName(name: string): void {
    const clean = sanitizeName(name);
    if (!clean) return;
    this.data.profile.name = clean;
    this.save();
  }

  /** Change l'avatar parmi les 5 emojis autorisés. */
  setAvatar(avatar: string): void {
    this.data.profile.avatar = isValidAvatar(avatar) ? avatar : DEFAULT_AVATAR;
    this.save();
  }

  /** Change la langue de l'interface. */
  setUILang(lang: 'fr' | 'en'): void {
    this.data.profile.uiLang = lang;
    this.save();
    // Recharge le contenu avec la nouvelle langue
    this.loadContent();
  }

  /** Change la langue d'apprentissage. */
  setLearnLang(lang: 'en' | 'es' | 'wo'): void {
    this.data.profile.learnLang = lang;
    this.save();
    // Recharge le contenu avec la nouvelle langue
    this.loadContent();
  }

  toggleEnergy(): void {
    this.data.profile.unlimitedEnergy = !this.data.profile.unlimitedEnergy;
    this.save();
  }

  setDailyGoal(xp: number): void {
    this.data.profile.dailyGoalXp = xp;
    this.save();
  }

  setEngagementCompleted(done: boolean): void {
    this.data.profile.engagementCompleted = done;
    this.save();
  }

  reset(): void {
    this.data = defaultState();
    this.save();
  }

  notify(msg: string): void {
    this.toast = msg;
    setTimeout(() => (this.toast = null), 2200);
  }
}

export const app = new AppState();
