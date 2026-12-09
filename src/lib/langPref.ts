// Mémorise si l'utilisateur a déjà choisi sa langue d'apprentissage.
// Permet de ne montrer l'écran de choix qu'une seule fois par appareil
// (notamment quand la confirmation d'email retarde la première session).

const KEY = 'lakk.langChosen';

/** L'utilisateur a-t-il déjà validé un choix de langue sur cet appareil ? */
export function hasChosenLanguage(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Marque le choix de langue comme fait (appelé par LanguageSelect). */
export function markLanguageChosen(): void {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // stockage indisponible : on ne bloque pas l'application
  }
}
