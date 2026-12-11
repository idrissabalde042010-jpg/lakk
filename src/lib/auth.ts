// Authentification Lakk avec Supabase (email + mot de passe).
// Google est préparé en option, sans bloquer le flux email/mot de passe.

import { getSupabase, isSupabaseAvailable } from './supabase';

export type LearnLangCode = 'en' | 'es' | 'wo';

export interface AuthUser {
  id: string;
  email: string | null;
  first_name: string | null;
  age: number | null;
  /** Langue d'apprentissage choisie à la création du compte (sync Supabase). */
  learnLang: LearnLangCode | null;
}

/** Mode test développement uniquement : saute Supabase et utilise un faux utilisateur local.
 * Ne JAMAIS activer en production :
 * - `import.meta.env.DEV` est faux en build de production (Vite),
 * - `VITE_DEV_FAKE_AUTH` n'est défini que dans `.env.local`, qui est gitignorée. */
export function isDevFakeAuth(): boolean {
  return (
    typeof import.meta !== 'undefined' &&
    import.meta.env.DEV === true &&
    import.meta.env.VITE_DEV_FAKE_AUTH === '1'
  );
}

/** Faux utilisateur local pour le test en développement. */
export const FAKE_AUTH_USER: AuthUser = {
  id: 'dev-fake-user',
  email: 'dev@lakk.local',
  first_name: 'Idrissa',
  age: 16,
  learnLang: 'en',
};

export interface ProfileUpdates {
  first_name?: string;
  age?: number;
}

/** Résultat de l'inscription : indique si une confirmation email est requise. */
export interface SignUpResult {
  user: AuthUser;
  emailConfirmationRequired: boolean;
}

/*────────────────────────── Messages d’erreur (fr) ────────────────────────*/

/**
 * Traduit une erreur Supabase (ou JS) en message lisible en français.
 * Fonction pure, exportée pour pouvoir être testée.
 */
export function mapAuthError(err: unknown): string {
  if (err === null || err === undefined) {
    return 'Erreur inconnue.';
  }
  const message = (err as Error).message?.toLowerCase() ?? '';
  const code = (err as { code?: string }).code;
  const status = (err as { status?: number }).status;

  // Réseau indisponible
  if (
    message.includes('failed to fetch') ||
    message.includes('network') ||
    message.includes('fetch') ||
    message.includes('network error') ||
    status === 0
  ) {
    return 'Réseau indisponible. Vérifie ta connexion.';
  }

  // Limite d'envoi d'emails atteinte (rate limit)
  if (
    message.includes('rate limit') ||
    message.includes('too many requests') ||
    message.includes('email rate limit') ||
    message.includes('send email rate') ||
    code === 'rate_limit'
  ) {
    return 'Limite d’envoi d’emails atteinte. Réessaie plus tard.';
  }

  // Email déjà utilisé
  if (
    code === 'user_already_exists' ||
    message.includes('user already exists') ||
    message.includes('email already exists') ||
    message.includes('utilisateur existe déjà')
  ) {
    return 'Cet email est déjà utilisé. Essaie de te connecter.';
  }

  // Mot de passe trop court / trop faible
  if (
    code === 'weak_password' ||
    message.includes('password should be at least') ||
    message.includes('weak password') ||
    message.includes('mot de passe trop court') ||
    message.includes('mot de passe trop faible')
  ) {
    return 'Mot de passe trop court. Utilise au moins 6 caractères.';
  }

  // Mauvais identifiants
  if (
    code === 'invalid_credentials' ||
    code === 'Invalid login' ||
    message.includes('invalid login') ||
    message.includes('incorrect email or password') ||
    message.includes('email ou mot de passe incorrect') ||
    message.includes('invalid credentials')
  ) {
    return 'Mauvais identifiants. Vérifie ton email et ton mot de passe.';
  }

  // Erreur base de données lors de l'enregistrement du nouvel utilisateur
  if (
    message.includes('database error') ||
    message.includes('error saving new user') ||
    message.includes('database error saving') ||
    code === 'database_error'
  ) {
    return 'Database error saving new user. Réessaie ou contacte le support.';
  }

  // Email non confirmé (désactivé pour les tests, mais au cas où)
  if (message.includes('email not confirmed')) {
    return 'Email non confirmé. Vérifie ta boîte de réception.';
  }

  return message || 'Erreur d’authentification.';
}

/*───────────────────────────────── Client ─────────────────────────────────*/

function client() {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('Supabase non configuré. Réseau indisponible.');
  }
  return supabase;
}

/*───────────────────────────────── signUp ─────────────────────────────────*/

export async function signUp(params: {
  email: string;
  password: string;
  firstName: string;
  age: number;
  learnLang?: LearnLangCode | null;
}): Promise<SignUpResult> {
  const supabase = client();
  const { data, error } = await supabase.auth.signUp({
    email: params.email.trim().toLowerCase(),
    password: params.password,
    options: {
      data: {
        first_name: params.firstName.trim(),
        age: params.age,
        ...(params.learnLang ? { learn_lang: params.learnLang } : {}),
      },
    },
  });
  if (error) throw mapAuthError(error);
  if (!data.user) throw mapAuthError(new Error('Aucun utilisateur créé.'));

  // Si pas de session, la confirmation d'email est requise (email confirmations activé côté Supabase).
  const emailConfirmationRequired = !data.session;

  const meta = (data.user.user_metadata ?? {}) as {
    first_name?: string;
    age?: number;
    learn_lang?: LearnLangCode;
  };

  const user: AuthUser = {
    id: data.user.id,
    email: data.user.email ?? null,
    first_name: meta.first_name ?? null,
    age: meta.age ?? null,
    learnLang: meta.learn_lang ?? null,
  };

  return { user, emailConfirmationRequired };
}

/*───────────────────────────────── signIn ─────────────────────────────────*/

export async function signIn(params: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const supabase = client();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: params.email.trim().toLowerCase(),
    password: params.password,
  });
  if (error) throw mapAuthError(error);
  if (!data.user) throw mapAuthError(new Error('Aucun utilisateur connecté.'));

  const meta = (data.user.user_metadata ?? {}) as {
    first_name?: string;
    age?: number;
    learn_lang?: LearnLangCode;
  };
  return {
    id: data.user.id,
    email: data.user.email ?? null,
    first_name: meta.first_name ?? null,
    age: meta.age ?? null,
    learnLang: meta.learn_lang ?? null,
  };
}

/*───────────────────────────────── signOut ────────────────────────────────*/

export async function signOut(): Promise<void> {
  const supabase = client();
  const { error } = await supabase.auth.signOut();
  if (error) throw mapAuthError(error);
}

/*─────────────────────────── resetPassword ────────────────────────────────*/

export async function resetPassword(email: string): Promise<void> {
  const supabase = client();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/auth/callback`,
  });
  if (error) throw mapAuthError(error);
}

/*──────────────────────────────── getSession ──────────────────────────────*/

export async function getSession(): Promise<AuthUser | null> {
  if (isDevFakeAuth()) return { ...FAKE_AUTH_USER };
  if (!isSupabaseAvailable()) return null;
  const supabase = client();
  const { data } = await supabase.auth.getSession();
  const session = data.session;
  if (!session?.user) return null;

  const meta = (session.user.user_metadata ?? {}) as {
    first_name?: string;
    age?: number;
    learn_lang?: LearnLangCode;
  };
  return {
    id: session.user.id,
    email: session.user.email ?? null,
    first_name: meta.first_name ?? null,
    age: meta.age ?? null,
    learnLang: meta.learn_lang ?? null,
  };
}

/*──────────────────────── onAuthStateChange ───────────────────────────────*/

export function onAuthStateChange(callback: (user: AuthUser | null) => void) {
  if (isDevFakeAuth()) {
    callback({ ...FAKE_AUTH_USER });
    return { data: { subscription: { unsubscribe: () => {} } } };
  }
  if (!isSupabaseAvailable()) {
    callback(null);
    return { data: { subscription: { unsubscribe: () => {} } } };
  }
  const supabase = client();
  return supabase.auth.onAuthStateChange(async (_event, session) => {
    if (!session?.user) {
      callback(null);
      return;
    }
    const meta = (session.user.user_metadata ?? {}) as {
      first_name?: string;
      age?: number;
      learn_lang?: LearnLangCode;
    };
    callback({
      id: session.user.id,
      email: session.user.email ?? null,
      first_name: meta.first_name ?? null,
      age: meta.age ?? null,
      learnLang: meta.learn_lang ?? null,
    });
  });
}

/*──────────────────────────── updateLearnLang ──────────────────────────────*/

/**
 * Enregistre la langue d'apprentissage dans les métadonnées Supabase.
 * Best-effort : une erreur réseau ne doit pas bloquer l'application.
 */
export async function updateLearnLang(lang: LearnLangCode): Promise<void> {
  if (!isSupabaseAvailable()) return;
  try {
    const supabase = client();
    await supabase.auth.updateUser({ data: { learn_lang: lang } });
  } catch {
    // La progression locale reste utilisable hors ligne.
  }
}

/*──────────────────────────────── getProfile ──────────────────────────────*/

export async function getProfile(userId: string): Promise<{ first_name: string; age: number } | null> {
  if (!isSupabaseAvailable()) return null;
  const supabase = client();
  const { data, error } = await supabase
    .from('profiles')
    .select('first_name, age')
    .eq('id', userId)
    .single();
  if (error || !data) return null;
  return { first_name: data.first_name, age: data.age };
}

/*─────────────────────────── updateProfile ────────────────────────────────*/

export async function updateProfile(
  userId: string,
  updates: ProfileUpdates
): Promise<void> {
  if (!isSupabaseAvailable()) throw new Error('Réseau indisponible.');
  const supabase = client();
  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);
  if (error) throw mapAuthError(error);
}
