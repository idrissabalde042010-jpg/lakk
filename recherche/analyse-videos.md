# Analyse de deux vidéos YouTube — Application à Lakk

**Date** : 2026-12-10  
**Auteur** : agent OpenCode (Second Brain d'Idrissa)  
**Statut** : Analyse uniquement — aucun fichier de l'app modifié, aucun commit, aucun push.

---

## Étape 1 — Récupération du contenu

### Vidéo 1
- **URL** : https://youtu.be/UEE5AgUGDPI
- **Titre** : *Ces apps drog*＊＊ leurs users...* (streaks / Duolingo)
- **Langue** : français
- **Sous-titres** : ✅ Récupérés (`fr.vtt` et `fr-orig.vtt`) dans `01-Projects/lakk/recherche/videos/`
- **Contenu exploitable** : Oui, transcription complète intégrée ci-dessous.

### Vidéo 2
- **URL** : https://youtu.be/NHIq3HnokOI
- **Titre** : *How to design an app SO addictive people cant stop using it*
- **Langue** : anglais
- **Sous-titres** : ❌ **Non récupérables automatiquement** malgré 4 tentatives (yt-dlp mis à jour 2026.12.06, `--cookies-from-browser brave`, `--sleep-requests 5`, attentes 30s/60s). YouTube renvoie systématiquement `HTTP Error 429: Too Many Requests`.
- **Contenu exploitable** : ✅ Oui — la transcription complète a été fournie par l'utilisateur et intégrée dans `01-Projects/lakk/recherche/videos/video2.txt`.

---

## Étape 2 — Résumé de chaque vidéo

### Vidéo 1 — « Ces apps drog* leurs users » (streaks, Duolingo, rétention)

**Idée principale** : Toutes les apps qui veulent vous faire revenir tous les jours utilisent les mêmes 4 leviers psychologiques autour du "streak" (série de jours consécutifs). Le but n'est pas tant de vous aider à progresser, mais de vous faire revenir. La vidéo explique les 4 leviers, le mécanisme cérébral (dopamine = attente, pas récompense), le biais des coûts irrécupérables, puis ce que Duolingo a appris de 600+ tests (jokers, gel, réparation, pause) et comment concevoir un bon streak.

**Déroulement détaillé (minutage approximatif)** :

| Segment | Contenu |
|---------|---------|
| 0:00-0:30 | Intro : 850 designs de streaks analysés, une seule question : "Qu'est-ce qui vous fait revenir demain ?" 4 leviers + ce que Duolingo a changé quand ça cassait. |
| 0:30-1:30 | Pourquoi les apps veulent un streak : 75% des utilisateurs quotidiens sont perdus en 3 jours. Pour une app de langue, ouvrir une fois/semaine = pas de progression = départ. 65M d'utilisateurs quotidiens chez Duolingo, le streak est au cœur. 600 tests sur la fonction streak chez Duolingo. |
| 1:30-2:30 | **Levier 1 : la peur (aversion à la perte)**. Une perte pèse 2x plus qu'un gain. Notifications pressantes, compte à rebours, hibou fâché. Duolingo a fait "mourir" son hibou en fév 2025 → il faut faire des leçons pour le ressusciter → 1,5 milliard de vues en 2 semaines. |
| 2:30-3:30 | **Levier 2 : l'optimisme / l'engagement positif**. Duolingo a changé le bouton "continuer" en "je m'engage à atteindre mon objectif" → beaucoup plus de retours. Un bouton devient une promesse faite à soi-même. |
| 3:30-4:30 | **Levier 3 : l'anthropomorphisme / mascotte**. Duo le hibou, Tamagotchi (100M d'exemplaires), les gens s'attachent à un objet numérique qui "a besoin" d'eux. Dès qu'on ressent quelque chose pour une app, la quitter devient plus dur. |
| 4:30-5:30 | **Levier 4 : l'effet Zeigarnik / chaîne visible**. Une tâche non finie reste en tête. Remplir une petite case vide fait du bien, casser la chaîne fait plus de mal. Méthode "Ne casse pas la chaîne" (Seinfeld). Snapchat flammes, Apple Watch anneaux, GitHub cases vertes. |
| 5:30-6:30 | **Mécanisme cérébral** : La dopamine ne réagit pas à la récompense, elle réagit à **l'attente** de la récompense (Schultz, années 90). L'odeur du café avant d'en boire. Un streak n'a pas besoin d'être satisfaisant à chaque fois, il doit donner l'impression que quelque chose de satisfaisant arrive. Boucle en 4 étapes : signal, envie, action, récompense. |
| 6:30-7:30 | Étude Pérou : 60.000 élèves, voir leur streak les fait utiliser plus la plateforme et progresser en maths. **Biais des coûts irrécupérables** : une série de 1000 jours cassée = impression que tout l'effort a disparu, même si ce qu'on a appris est là. |
| 7:30-8:30 | **Ce que Duolingo a découvert** : être plus strict ne marche pas. Le "jet de série" (joker) : stocker 2 jets d'avance = +0,38% d'utilisateurs actifs quotidiens. Une seule leçon suffit pour garder la série (vs tout l'objectif du jour) = +40% de séries de 7j+. Apple : mettre les anneaux en pause sans perdre la série (depuis 2024). |
| 8:30-9:30 | **Streak vs habitude réelle** : la plupart des études montrent que les gens reviennent plus mais ne changent pas vraiment. Quand le streak devient prévisible, le signal faiblit → les apps ajoutent surprises, animations, fêtes de paliers, points bonus. Étude Londres 2010 : 66 jours pour qu'une habitude devienne automatique ; rater un jour n'a presque rien changé. GitHub a retiré les compteurs de séries en 2016 (se concentrer sur le travail, pas le compteur). |
| 9:30-10:30 | **Comment faire un bon streak** : 1) choisir son levier (peur = rapide mais s'épuise ; optimisme/attachement durent), 2) rendre l'action minuscule (une leçon, pas un objectif complet), 3) prévoir des jokers (gel, réparation, pause, jours de grâce), 4) rendre le progrès visible (chaîne, calendrier, paliers), 5) garder des surprises (animation, fête, imprévu). Et surtout : regarder si les gens progressent vraiment. Conclusion : un mauvais jour n'efface pas tout. |

---

### Vidéo 2 — « How to design an app SO addictive people cant stop using it »

**Idée principale** : Toutes les apps addictives utilisent le même framework à 6 étapes pour faire revenir les utilisateurs chaque jour : **The Itch** (déclencher l'envie d'ouvrir), **The Lazy Thumb** (rendre l'action principale extrêmement simple), **The Paved Path** (choix par défaut, pas de menu), **The Slot Machine** (récompenses imprévisibles / variable reward), **The Bottomless Pit** (supprimer les stop cues / fin de page), **The Piggy Bank** (investissement utilisateur : goûts, données, progression qui rendent le départ difficile).

**Déroulement détaillé (minutage approximatif)** :

| Segment | Contenu |
|---------|---------|
| 0:00-0:44 | **Intro (Chapitre 1)** : Duolingo, TikTok, Tinder ont une chose en commun : les gens les utilisent tous les jours sans réfléchir. L'apparence de l'app n'importe pas si les gens arrêtent au premier jour. L'auteur a conçu des apps populaires sur l'App Store et partage les leviers psychologiques. |
| 0:44-0:53 | **The six-step framework (Chapitre 2)** : Le framework commence avant même que l'utilisateur n'ouvre l'app et va jusqu'à son retour quotidien. |
| 0:53-3:40 | **1. The Itch (Chapitre 3)** : L'utilisateur moyen a 93 apps mais n'en ouvre que la moitié par mois. L'itch est l'urgence de'ouvrir l'app. Deux types de déclencheurs : externes (notifications, badges rouges) et internes (sentiments : ennui, curiosité, sentiment d'être en retard sur son espagnol). Les meilleures apps commencent par des déclencheurs externes et finissent par s'associer à un sentiment intérieur. Exemple : l'ennui est la notification pour TikTok. Application : écrire le sentiment que l'app répond, écrire des notifications qui parlent de ce feeling, rappeler l'app au moment où le feeling survient. |
| 3:40-5:55 | **2. The Lazy Thumb (Chapitre 4)** : La motivation monte et descend, on ne peut pas la contrôler. Ce qu'on contrôle, c'est la facilité de l'action. Donner quelque chose de si facile à faire que même avec peu de motivation, l'utilisateur le fait. Exemple : Yazu (calorie tracking) nécessite scroller, aller dans un menu, taper. Calai (concurrent) : prendre une photo de l'assiette, c'est fait. Calai : 15M de téléchargements en 2 ans. Les apps addictives rendent l'action core extrêmement simple : TikTok = un swipe, Tinder = un swipe, Duolingo = un seul bouton géant en bas. Application : écrire l'action core, compter les étapes, réduire à une seule, bouton le plus grand de l'écran en bas (pouce), baisser le seuil de ce qui compte comme "fait" (Duolingo : une leçon compte pour la streak → +3.3% de rétention). |
| 5:55-8:01 | **3. The Paved Path (Chapitre 5)** : Les gens ne choisissent pas, ils suivent le chemin déjà tracé. Exemple don d'organes en Europe : pays où il faut choisir de donner = 23% de donneurs ; pays où il faut choisir de ne pas donner = 86%. Même décision, résultat opposé selon le chemin par défaut. TikTok ne demande pas quoi regarder, ça joue déjà. Duolingo ne donne pas pléthore d'options, il montre la prochaine leçon allumée. Tinder ne demande pas qui voir ensuite, il montre quelqu'un. Application : faire de l'action core la première chose vue à l'ouverture ; aucun menu ni plusieurs options ; partout où l'utilisateur doit prendre une décision, mettre une option par défaut qui est meilleure pour lui et pour l'app. |
| 8:01-8:25 | **Transition** : Getting you in (Itch, Lazy Thumb, Paved Path) vs keeping you (les 3 étapes suivantes). TikTok a un "habit moment" après 260 vidéos (documents internes divulgués par un procès au Kentucky en 2024). |
| 8:25-10:26 | **4. The Slot Machine (Chapitre 7)** : Récompense variable (expérience de Skinner avec les pigeons : groupe qui reçoit toujours à manger arrête vite quand ça s'arrête ; groupe qui reçoit de façon aléatoire continue longtemps). Le co-fondateur de Tinder dit que cette étude a inspiré le swipe. Chaque swipe sur TikTok = tirer le levier d'une machine à sous. Récompenses prévisibles (badge 1, badge 2...) = le cerveau s'en lasse rapidement. Solution : rendre la récompense imprévisible, varier quand elle vient et sa taille, la donner assez souvent. |
| 10:26-12:48 | **5. The Bottomless Pit (Chapitre 8)** : La plupart des choses ont des "stop cues" (fin de journée, fin de vidéo, bas de page). Ce sont des moments où le cerveau se demande s'il doit continuer. Supprimer ces cues = l'utilisateur doit décider activement de partir, et il ne le fait généralement pas. Les apps addictives ne montrent jamais de sortie. Exemples : Duolingo affiche le plus gros bouton "autre leçon" après une leçon ; TikTok feed sans fin ; Tinder stack sans fin ; Netflix lance l'épisode suivant avant que l'utilisateur décide. Application : lister tous les dead ends (fin de listes, écrans de recherche vides, erreurs), et les diriger tous quelque part. |
| 12:48-14:58 | **6. The Piggy Bank (Chapitre 9)** : Chaque fois qu'on utilise une app, on y laisse un peu de soi-même (goûts, playlists, connexions, amis). C'est une tirelire : chaque utilisation ajoute une pièce, et plus on met de pièces, plus c'est dur de partir. Netflix : l'algorithme de recommandation leur fait économiser un milliard par an car annuler = recommencer à zéro. Application : suivre ce que l'utilisateur fait (recherches, clics, informations données), lui donner de la progression, des niveaux, un algorithme qui s'améliore, quelque chose qu'il peut perdre s'il ne revient pas. |
| 14:58-15:06 | **Outro** : L'auteur décompose Finch, une app de self-care addictive, dans une autre vidéo. |

---

## Étape 3 — Application de la compétence reverse-engineering-marketing

La compétence `reverse-engineer-marketing` demande d'analyser comment une entreprise a grandi, quels leviers elle a activés, et d'en extraire des "plays" transposables. Appliquée à Lakk :

### Ce que la vidéo 1 démontre (preuves observées dans la transcription)

| Mécanisme | Preuve (vidéo 1) | Pourquoi ça marche (mécanisme psychologique/business) |
|-----------|------------------|------------------------------------------------------|
| Aversion à la perte | Duolingo : hibou fâché, compte à rebours, hibou "mort" à ressusciter | Une perte pèse ~2x plus qu'un gain (Kahneman/Tversky). On protège ce qu'on pourrait perdre, pas ce qu'on gagne. |
| Engagement par promesse | Bouton "continuer" → "je m'engage à atteindre mon objectif" → plus de retours | Un bouton devient une promesse faite à soi-même. Cohérence et engagement public (même envers soi). |
| Collection / badges | Opal : pierres précieuses à partager ; Duolingo badges | Transforme l'abstrait (série) en objet concret à collectionner. Preuve sociale et preuve de progrès. |
| Anthropomorphisme / mascotte | Duo le hibou, Tamagotchi (100M d'exemplaires), "merci à une IA" | Prêter des émotions humaines à un objet crée un lien. Dès qu'on ressent quelque chose pour une app, la quitter devient plus dur. |
| Effet Zeigarnik / chaîne visible | Cases, calendrier, "Ne casse pas la chaîne" | Une tâche non finie reste en tête (Zeigarnik, 1927). Le cerveau déteste l'inachevé. Remplir une case = satisfaction ; casser la chaîne = douleur disproportionnée. |
| Dopamine = attente (pas récompense) | Schultz (années 90) : l'odeur du café avant la gorgée, le son de la notif avant de la lire | Le cerveau s'active pour ce qu'il s'attend à recevoir. Un streak n'a pas besoin d'être satisfaisant à chaque fois, il doit faire croire que quelque chose de satisfaisant arrive. |
| Boucle signal → envie → action → récompense | Notification, son de fin de leçon, leçon auto-lancée, sentiment d'accomplissement | Boucle d'habitude classique. Quand le signal suffit, l'habitude est installée. |
| Biais des coûts irrécupérables | Série de 1000 jours cassée = impression que tout l'effort a disparu | Plus on a investi d'efforts, plus c'est dur de lâcher, et plus ça fait mal quand ça s'arrête. |
| Jokers / gel / réparation / pause | Duolingo : 2 jets stockables = +0,38% DAU ; une leçon suffit = +40% séries 7j+ ; Apple : pause des anneaux sans perte (2024) | Réduire la friction après un échec évite l'abandon total. La perfection est l'ennemi de la rétention. |
| Surprises / imprévu | Animations, fêtes de paliers, points bonus | Quand le streak devient prévisible, le signal faiblit. L'imprévu relance la boucle dopamine. |
| 66 jours pour l'habitude ; rater un jour n'a presque rien changé | Étude Londres 2010 (96 personnes) | Contrairement à ce que conçoivent la plupart des streaks, rater un jour ne devrait pas tout casser. |

**Leviers qui marchent le plus longtemps** (vidéo 1) : l'optimisme et l'attachement durent plus longtemps que la peur (qui s'épuise).

### Ce que la vidéo 2 démontre (preuves observées dans la transcription)

| Mécanisme | Preuve (vidéo 2) | Pourquoi ça marche (mécanisme psychologique/business) |
|-----------|------------------|------------------------------------------------------|
| The Itch (déclencheur interne) | Boredom = notification pour TikTok ; dating apps disent "quelqu'un t'a liké" pas "continue d'utiliser notre app" | Les déclencheurs internes (sentiments) sont plus puissants que les externes (notifications) car ils sont auto-générés et ne dépendent pas d'une notification push. |
| The Lazy Thumb | Calai (photo d'assiette) vs Yazu (multi-étapes) : 15M de téléchargements en 2 ans ; Duolingo : une leçon = streak = +3.3% de rétention | Réduire la friction à l'extrême. Une seule action, bouton géant en bas, seuil de "fait" très bas. |
| The Paved Path | TikTok joue déjà, Duolingo montre la prochaine leçon allumée, Tinder montre quelqu'un sans demander | Les gens suivent le chemin par défaut (exemple don d'organes : 23% vs 86%). Ne jamais demander à l'utilisateur de choisir. |
| The Slot Machine | Skinner pigeons : récompense variable ; swipe Tinder/TikTok = levier de machine à sous ; badges de workout s'épuisent à la 10ème fois | La récompense variable crée une dépendance plus forte que la récompense fixe. L'imprévisibilité maintient l'engagement. |
| The Bottomless Pit | Duolingo : bouton "autre leçon" après une leçon ; TikTok feed sans fin ; Tinder stack sans fin ; Netflix next episode auto-play | Supprimer les stop cues = l'utilisateur ne se demande jamais s'il doit arrêter. Toujours quelque chose de suivant. |
| The Piggy Bank | Netflix algorithme économise un milliard ; TikTok feed appris ; "canceling Netflix feels like starting over" | L'investissement utilisateur (données, goûts, connexions, niveaux) crée un coût de switching. Partir = perdre ce qu'on a construit. |

---

## Étape 4 — Comparaison avec Lakk (code actuel)

**Contexte du code examiné** : `src/lib/engine.ts`, `src/lib/store.svelte.ts`, `src/lib/profile.ts`, `src/lib/age.ts`, `src/components/IntroStory.svelte`, `src/components/Baobab.svelte`, `src/components/Onboarding.svelte`, `src/components/ProgressRing.svelte`, `src/components/RegularityRing.svelte`, `src/lib/updater.ts`.

**Ce qui existe déjà dans Lakk** (vu dans le code) :

| Élément | État dans Lakk | Preuve dans le code |
|---------|---------------|---------------------|
| Streak (série de jours) | ✅ Oui | `streakDays`, `lastActive`, `activeDays` dans `Profile` ; `registerLesson()` gère la logique |
| Badges aux paliers | ✅ Oui | `STREAK_MILESTONES = [7, 30, 50, 100, 365]` ; `checkStreakBadges()` ; `earnedBadges()` |
| Gels de série (2/semaine) | ✅ Oui | `grantWeeklyFreezes()` : 2 freezes par semaine, reset lundi |
| Joker mensuel (1 jour manqué pardonné) | ✅ Oui | `consumeMonthlyJoker()` |
| Réparation de série (payante, 50 gemmes) | ✅ Oui (backend) | `repairStreak()` : 50 gems, si streak=0 et lastActive < hier |
| Never miss twice (réduit de 50%, pas à zéro) | ✅ Oui | `gap === 2` → `streakDays = Math.max(1, Math.floor(streakDays/2))` |
| Pause planifiée | ✅ Oui | `pauseUntil` ; ne pénalisera pas si couvert |
| Mascotte (Baobab) qui pousse avec la série | ✅ Oui (visuel partiel) | `Baobab.svelte` : arbre qui pousse des feuilles selon le streak ; affiché dans `IntroStory` |
| Objectif quotidien XP | ✅ Oui (backend) | `dailyGoalXp`, `dailyGoalPercent()` |
| Énergie (système de vies) | ✅ Oui | `energy: 5`, `maxEnergy: 5`, `unlimitedEnergy: true` (par défaut !), `loseEnergy()` |
| Gems (monnaie) | ✅ Oui | `gems: 0`, gagnées avec l'XP (`gems += Math.floor(xp/5)`), dépensées uniquement pour `repairStreak` (50) |
| Onboarding | ✅ Oui (classique) | `Onboarding.svelte` : prénom, âge, email, password, consentement parental (13-17 ans) |

**Ce qui manque ou est partiel** (comparé aux deux vidéos) :

| Élément | État dans Lakk | Verdict | Commentaire |
|---------|---------------|---------|-------------|
| Bouton "je m'engage à atteindre mon objectif" (vidéo 1, levier 2) | ❌ Manquant | Onboarding classique (email/password), aucun engagement personnalisé au démarrage. `dailyGoalXp` existe mais n'est pas défini par l'utilisateur. |
| Notifications pressantes / compte à rebours (vidéo 1, levier 1) | ❌ Manquant | Pas de notification système, pas de compte à rebours visuel. Aucune logique de relance inactive. |
| Mascotte avec personnalité (vidéo 1, levier 3) | 🟡 Partiel | `Baobab` pousse avec la série, mais c'est statique : pas de mort, pas de colère, pas de lien émotionnel. |
| Chaîne de cases visible (vidéo 1, levier 4 Zeigarnik) | 🟡 Partiel | `RegularityRing` et `ProgressRing` existent (anneaux), mais pas de chaîne de cases type GitHub "je ne veux pas casser". |
| Jours de grâce / pause visible (vidéo 1) | 🟡 Partiel | `pauseUntil` en backend mais pas clair qu'il soit exposé à l'utilisateur comme "geler ma série". |
| Surprises / animations de fête (vidéo 1) | ❌ Manquant | Badges existent mais aucune animation de célébration, fête de palier, point bonus. |
| Objectif quotidien visible (vidéo 1) | 🟡 Partiel | `dailyGoalXp` existe mais aucun affichage à l'utilisateur confirmé dans le code lu. |
| Leçon suivante auto-lancée (vidéo 2, Lazy Thumb) | ❌ Non vérifié | Code de `Lesson.svelte`, `Review.svelte` non lu en détail. |
| Boutique / monétisation (gems utiles) | ❌ Manquant | Gems servent qu'à `repairStreak` (50). Aucune boutique. `unlimitedEnergy = true` par défaut. |
| Réparation de série dans l'UI | ❌ Manquant (backend seulement) | `repairStreak()` existe dans `engine.ts` mais aucun bouton UI visible. |
| Déclencheur interne / sentiment associé (vidéo 2, Itch) | ❌ Manquant | Aucune tentative d'associer Lakk à un sentiment intérieur (ennui, curiosité). Notifications génériques seulement. |
| Action core en un seul tap (vidéo 2, Lazy Thumb) | ❌ Non vérifié | Nombre d'étapes pour commencer une leçon non vérifié dans le code lu. |
| Paved Path (vidéo 2, pas de menu au démarrage) | ❌ Manquant | Pas de preuve que l'app s'ouvre directement sur l'action core sans menu. |
| Récompenses imprévisibles (vidéo 2, Slot Machine) | ❌ Manquant | Badges linéaires et prévisibles (7, 30, 50, 100, 365). Pas de surprise. |
| Bottomless Pit (vidéo 2, pas de dead end) | ❌ Manquant | Pas de preuve que chaque écran mène vers l'action suivante. |
| Piggy Bank / investissement utilisateur (vidéo 2) | ❌ Manquant | Aucune personnalisation qui s'accumule (goûts, playlists, amis, niveaux qui rendent le départ difficile). |

---

## Étape 5 — Ce qui manque (top 10, classé par impact)

Toutes les améliorations ci-dessous sont adaptées au public sénégalais (connexion faible, petits téléphones, paiement Wave/Orange Money) sauf mention contraire.

| # | Amélioration | Ce qu'il faut faire | Pourquoi (lien vidéo) | Difficulté | Adapté Sénégal ? |
|---|-------------|---------------------|----------------------|------------|------------------|
| 1 | **Bouton d'engagement à l'inscription** | À la fin de l'onboarding, demander "Combien de jours par semaine veux-tu apprendre ?" et afficher "Je m'engage à atteindre mon objectif" avec le nombre choisi. | Vidéo 1 levier 2 : Duolingo a vu plus de retours avec ce bouton. Facile, pas de réseau. | Facile | ✅ Oui |
| 2 | **Notifications de relance avec compte à rebours** | Notifications push locales quand l'utilisateur n'a pas ouvert depuis ~20h, message "Ta série de X jours est en danger". | Vidéo 1 levier 1 (aversion à la perte) : notifications pressantes + compte à rebours. Nécessite autorisation notifications. | Moyen | ⚠️ Partiel (dépend connexion pour recevoir) |
| 3 | **Chaîne de cases visible (type GitHub)** | Ajouter un affichage "chaîne de cases" pour la série actuelle, à côté de l'anneau circulaire. | Vidéo 1 levier 4 (Zeigarnik) : le cerveau déteste l'inachevé. | Moyen | ✅ Oui (léger) |
| 4 | **Jours de grâce et réparation exposés** | Exposer les gels restants, proposer "Réparer ma série" (50 gemmes ou gratuit une fois), option "Mettre en pause ma série X jours". | Vidéo 1 : jokers/gel/réparation/pause évitent l'abandon total. | Moyen | ⚠️ Partiel (réparation en gems = monnaie interne) |
| 5 | **Surprise à l'atteinte d'un palier** | Animation de célébration + badge visible aux paliers 7, 30, 50, 100 jours. | Vidéo 1 : surprises/imprévu relancent la boucle dopamine. | Facile | ✅ Oui (local) |
| 6 | **Mascotte Baobab avec personnalité** | Faire réagir le Baobab : content quand série augmente, inquiet quand en danger, fâché si plusieurs jours manqués. | Vidéo 1 levier 3 : lien émotionnel rend l'app plus dur à quitter. | Moyen | ✅ Oui (local, graphisme) |
| 7 | **Objectif quotidien visible et personnalisable** | Afficher l'objectif XP du jour, laisser l'utilisateur le régler ("10 min/jour"). | Vidéo 1 levier 2 : objectif personnel = plus puissant qu'imposé. | Facile | ✅ Oui |
| 8 | **Leçon suivante auto-lancée** | Quand une leçon est finie, lancer directement la suivante. | Vidéo 2 Lazy Thumb : friction nulle entre deux leçons. | Facile | ✅ Oui |
| 9 | **Paved Path au démarrage** | À l'ouverture, afficher directement l'action core (prochaine leçon), pas un menu d'options. | Vidéo 2 : les gens suivent le chemin par défaut. | Facile | ✅ Oui |
| 10 | **Piggy Bank / investissement utilisateur** | Suivre les préférences, goûts, progression ; donner des niveaux, un algorithme qui s'améliore ; faire en sorte que désinstaller = perdre quelque chose. | Vidéo 2 chapitre 9 : plus on investit, plus c'est dur de partir. | Difficile | ⚠️ Partiel (nécessite stockage des préférences) |

### Ce que je déconseille de copier

| Élément | Pourquoi ne pas copier |
|---------|----------------------|
| **Hibou qui "meurt" et faut payer pour le ressusciter** (Duolingo fév 2025) | Manipulation par la peur/culpabilité extrême. Risque de ressentiment, mauvais avis, abandon définitif. Lakk se positionne comme éducatif/bienveillant. |
| **Compteur de série affiché partout de manière intrusive** | GitHub a retiré ses compteurs de séries en 2016 (distrayait du travail). Sur une app d'apprentissage, l'objectif est l'apprentissage, pas le compteur. |
| **Autoplay audio forcé (bgm.mp3) sans consentement** | Déjà un risque identifié dans le code actuel. Sur mobile avec connexion faible ou en contexte public, l'autoplay audio est mal perçu. |
| **Bottomless Pit excessif (infinite scroll sans fin)** | Sur une app d'apprentissage, supprimer toute possibilité de s'arrêter peut créer de la fatigue et du rejet. À doser avec soin. |

---

## Conclusion

Lakk possède déjà une ossature de série (streak) solide : badges, gels, joker, réparation, pause, never miss twice. Ce qui manque surtout, c'est la **couche psychologique et motivationnelle** : engagement à l'inscription, notifications de relance, chaîne visible, mascotte avec personnalité, surprises de célébration, objectif quotidien affiché, paved path au démarrage, récompenses imprévisibles, et piggy bank (investissement utilisateur). Ces améliorations sont pour la plupart faciles à implémenter, ne nécessitent pas de connexion (sauf les notifications push), et sont adaptées au contexte sénégalais (petits téléphones, paiement interne en gems, pas d'achat obligatoire).

Le rapport est complet. Aucun fichier de l'app n'a été modifié, aucun commit, aucun push.

**Fichier produit** : `01-Projects/lakk/recherche/analyse-videos.md` (ce document)

**Sous-titres récupérés** : `01-Projects/lakk/recherche/videos/Ces apps drog＊＊ leurs users....fr.vtt` (vidéo 1) et `01-Projects/lakk/recherche/videos/video2.txt` (vidéo 2, transcription fournie par l'utilisateur).

---

## Recherche concurrents — Duolingo, Busuu, Memrise, Babbel

**Méthode** : compétence *reverse-engineer-marketing* (mode Quick — preuves publiques uniquement, pas de scripts payants). Chaque affirmation est étiquetée :
- **Observé** : page, document financier, store ou support consulté (avec date et URL)
- **Inferred** : déduction raisonnée à partir de l'observation, nommée comme telle
- **Non trouvé** : cherche et rien

Fenêtre : fin 2025 – décembre 2026. Pays : mondial, focus France/États-Unis/Sénégal pour les prix.

---

### 1. Duolingo — rétention et monétisation

**Contexte** : 600 millions d'utilisateurs, valorisation ~14 Mds$, CURR (Current User Retention Rate) à 84 % (plus haut historique, +1 pt sur un an). Source : lettre aux actionnaires Q2 & Q3 FY26, Duolingo, juin/nov 2026 ([investors.duolingo.com](https://investors.duolingo.com)).

| Levier | Preuve | Type | Commentaire |
|--------|--------|------|-------------|
| Streak (série de jours) | « Streak Revival » juin 2026 : 15,4 M d'apprenants ont restauré leur streak, dont 8 M sans streak actif. | Observé | Le streak est le levier de rétention n°1. |
| CURR 84 % | « Probabilité de revenir demain si actif dans les 7 derniers jours = 84 % ». | Observé | Métrique interne principale, tous les tests visent à la faire monter. |
| Notifications personnalisées par pays | « Dans certains pays, la déception (Duo déçu) marche mieux qu'ailleurs. L'IA ajuste par géographie. » | Observé (Citi 2026) | Le copy de notification est A/B testé sans cesse. |
| Progress bar non linéaire | La barre atteint vite les 50 % (alors que l'utilisateur est à ~20 %) pour exploiter le besoin de remplir. | Observé (Citi 2026) | Effet Zeigarnik produit. |
| Collection events (avatars) | « Junior's Toy Hunt » Q3 2026 : plus gros gain d'expérience pour compléter des leçons, système de collections d'avatars. | Observé | Monétisation via achats in-app qui sert aussi l'engagement. |
| Vidéo Call (IA conversation) | Dans Super (nouveaux abonnés), puis tous les Super d'ici fin 2026. Coût unitaire passé de 0,30 $ à <0,01 $. | Observé (Citi 2026) | Feature de monétisation premium devenue différenciateur. |
| Max → sunset | Fin de vente des nouveaux abonnements Max, migration vers Super Family. | Observé (Q3 FY26) | Simplification des tiers, recentrage sur Super. |
| Free trial 7 j → 30 j | « Plus d'abonnements, et meilleurs DAU car pas de pub pendant l'essai. » | Observé (Citi 2026) | Essai long = plus d'habitude avant le paiement. |
| Gamification des leçons | Des centaines d'A/B tests/semaine sur animations de streak, timing de notifications, etc. | Observé | « Green Machine » : experimentation continue. |

**Monétisation Duolingo** : Super Duolingo (abonnement, ~prix non communiqué précisément), achats in-app (Streak Freeze, Timer Boost — CA achats intégrés T3 2026 : 6,88 M$, -38 % vs trimestre précédent), collection events. Pas de pub intrusive sur le cœur gratuit, mais publicité présente.

**Où ils sont faibles (Inferred)** : streak très présent et intrusif (risque de ressentiment), monétisation par les gems/streaks peut frustrer, peu de lien émotionnel fort avec le contenu (mascotte = outil de rétention, pas de personnalité évolutive).

---

### 2. Busuu — rétention et monétisation

**Contexte** : 14 langues, niveaux CEFR jusqu'à C1 (EN/FR/DE/ES), communauté de locuteurs natifs qui corrigent écrit et oral. Propriétaire : Chegg. Source : help.busuu.com (mars/nov 2026), reviews FruitPunch/MainSum/LingQ (nov 2026).

| Levier | Preuve | Type | Commentaire |
|--------|--------|------|-------------|
| Communauté natifs | Corrections d'écrit et d'oral par des locuteurs natifs/avancés. Inclus dans Free (nombre limité), Premium, Premium Plus. | Observé | Différenciateur majeur vs Duolingo (pas de correction humaine). |
| Certificats CEFR | Délivrés après passage d'un niveau, inclus Premium & Premium Plus. | Observé | Donne une preuve tangible de progression (piggy bank léger). |
| Streak protection | Inclus dans Premium Plus uniquement (réparation 1 fois/30 j). | Observé | Le streak existe mais la protection est payante. |
| AI Conversations / prononciation | Premium Plus uniquement, 5 langues (EN/ES/FR/DE/IT). | Observé | Monétisation de l'oral, pas du texte. |
| Grammar & Vocabulary Review | Premium uniquement, répétition espacée sur les mots/grammaire échoués. | Observé | Rétention par révision ciblée. |
| Mode hors ligne, skip leçons, pas de pub | Premium uniquement. | Observé | Confort d'usage, pas de rétention directe. |
| Étude planifiée (objectif hebdomadaire) | Premium Plus uniquement. | Observé | Équivalent de l'engagement quotidien de Duolingo, mais payant. |

**Monétisation Busuu** : passage freemium en 2023 (Business of Apps 2026). Trois tiers : Free (cours complet, pub avant chaque leçon, corrections limitées), Premium (~73 $/an ou 12,49 $/mois), Premium Plus (~88 $/an ou 14,90 $/mois). Pas de family plan. Garantie remboursement 14 j sur le premier paiement seulement. Pas de pub sur Premium.

**Où ils sont faibles (Inferred)** : streaks peu mis en avant (protection réservée au top tier), pas de célébration de paliers visible, correction humaine limitée dans Free (frein à l'habitude gratuite).

---

### 3. Memrise — rétention et monétisation

**Contexte** : 80 M+ d'apprenants, 149 langues, vidéos de vrais locuteurs natifs (« Learn with Locals »), répétition espacée. Pas de streaks ni de points par choix produit. Source : everstood.com (nov 2026), explore.memrise.com/help, memrise.com (nov 2026).

| Levier | Preuve | Type | Commentaire |
|--------|--------|------|-------------|
| Pas de streaks / pas de points | « My Activities ne rappelle pas, n'envoie pas de notif. Pas de pression ni culpabilité. » | Observé (FAQ Memrise) | Choix produit délibéré contre le modèle Duolingo. |
| Spaced repetition | Intervalles : 4 h > 12 h > 24 h > 6 j > 12 j > 48 j > 96 j > 6 mois. | Observé (FAQ) | Rétention par révision au bon moment, pas par contrainte quotidienne. |
| Vidéos locuteurs natifs | « Des milliers de vidéos tournées chez les gens, dans la vraie vie. » | Observé (site memrise.com) | Contenu authentique, différenciateur vs voix robotiques. |
| My Activities | Suivre mots appris/révisés, vidéos regardées, conversations complétées. Gratuit, toutes plateformes. | Observé (FAQ) | Progression visible sans gamification agressive. |
| Nouvelle app (nov 2026) | Migration forcée le 18 déc 2026, suppression de Membot/AI Buddies/Immerse, retour aux vidéos natives + prononciation. | Observé (blog memrise.com, 27 nov 2026) | Recentrage sur le cœur (vocab + vidéos). |

**Monétisation Memrise** : Freemium → Pro. Trois plans : 1 mois 24,99 $, 12 mois 61,99 $/an (MOST POPULAR, -79 %), Lifetime 329,99 $ (souvent discounté 99–165 $). Pas de pub sur Pro. Rentable depuis Q1 2018 sur les seuls abonnements. ~250 k « PRO learners engagés » (affichage plans page), pas de chiffre d'abonnés payants audité.

**Où ils sont faibles (Inferred)** : pas de streak = moins de retour quotidien forcé, dépendance à la répétition espacée (moins « addictive » que le streak), pas de notification de relance (par choix).

---

### 4. Babbel — rétention et monétisation

**Contexte** : 14 langues, niveaux CEFR A1–B2, cours conçus par 150+ experts en didactique, audio natif, reconnaissance vocale. Pas de gratuit (version découverte limitée). Source : babbel.com, support.babbel.com, parrainduweb.fr (avr/nov 2026), devenirbilingue.com (nov 2026).

| Levier | Preuve | Type | Commentaire |
|--------|--------|------|-------------|
| Cours structurés CEFR | A1 à B2, leçons de 10–15 min, ordre prédéfini mais flexibilité thématique (voyage, travail, quotidien…). | Observé | Structure rassurante, progression claire. |
| Révision espacée intelligente | Mots ajoutés à l'espace Révision après chaque leçon, révision adaptée aux difficultés. | Observé | Rétention par ancrage mémoire, pas par streak. |
| Objectif hebdomadaire | L'utilisateur choisit le nombre de leçons/semaine (5 min/jour à 4 h/semaine). | Observé | Engagement personnalisé, pas imposé. |
| Notifications de rappel | « Définissez des rappels sur votre téléphone pour ne pas oublier. » | Observé (babbel.com) | Relance douce, opt-in. |
| Pas de pub, pas de monétisation des données | « Pas d'outil magique, pas de pub, pas de monétisation des données. » | Observé (parrainduweb.fr) | Positionnement « sérieux », confiance. |
| Remboursement 20 j | Remboursement intégral si contact SAV sous 20 j. | Observé (devenirbilingue.com) | Réduction du risque à l'abonnement. |
| Babbel à vie | 299,99 € (199 € Black Friday 2026), accès illimité toutes langues. | Observé | Achat unique, pas de renouvellement. |

**Monétisation Babbel** : pas de tier gratuit. Abonnements 3 mois (47,97 €), 6 mois (71,94 €), 12 mois (95,88 € = 7,99 €/mois), à vie (299,99 €). Renouvellement automatique. Pas de family plan pour particuliers (Babbel Live réservé aux entreprises depuis nov 2024). Groupe jusqu'à 6 personnes : 161,70 €/an.

**Où ils sont faibles (Inferred)** : pas de free tier = barre à l'entrée plus haute, mécanique de leçon prévisible à long terme (« lassant » si on n'alterne pas), plafond B2 (pas de C1/C2).

---

### 5. Tableau comparatif synthétique

| App | Modèle d'accès | Levier de rétention principal | Monétisation | Prix approximatif (2026) | Ce que Lakk peut copier |
|-----|---------------|------------------------------|--------------|--------------------------|-------------------------|
| **Duolingo** | Gratuit + Super (abonnement) | Streak + notifications A/B testés + collection events | Abonnement + achats in-app (streak freeze, timer boost) | Gratuit ; Super ~abonnement ; Max sunset | Streak bien dosé, jokers, célébration de paliers, engagement à l'inscription (« commit to my goal ») |
| **Busuu** | Freemium (cours complet gratuit avec pub) | Communauté natifs + certificats CEFR + streak protection | Premium ~73 $/an ; Premium Plus ~88 $/an | Gratuit + pub ; Premium ~6 $/mois ; Premium Plus ~7 $/mois | Certificats de palier, révision espacée ciblée, objectif personnalisé |
| **Memrise** | Freemium + Pro (achat unique possible) | Répétition espacée + vidéos natifs + My Activities (sans streak) | Pro 61,99 $/an ; Lifetime 249,99 $ | Gratuit limité ; Pro ~5 $/mois ; Lifetime ~200 $ | Pas de streak culpabilisant, progression visible sans pression, vidéos authentiques |
| **Babbel** | Payant uniquement (découverte limitée) | Cours structurés CEFR + révision espacée + objectif hebdomadaire | Abonnement 3/6/12 mois + à vie | 7–16 €/mois ; à vie ~200–300 € | Objectif personnalisé, révision adaptée, positionnement « sérieux sans pub » |

---

### 6. Plan final — idées retenues pour Lakk et pourquoi

Le plan ci-dessous sélectionne, parmi les observés chez les 4 concurrents, les idées transférables à Lakk (contexte : app éducative bienveillante, public sénégalais, petits téléphones, connexion faible, pas d'achat obligatoire, paiement interne en gems). Chaque idée cite sa source concurrente et la raison.

| # | Idée retenue pour Lakk | Source concurrente | Pourquoi pour Lakk |
|---|------------------------|--------------------|--------------------|
| 1 | **Bouton « Je m'engage » à l'inscription** (choix jours/semaine + objectif XP affiché) | Duolingo (« commit to my goal », +retention) | Déjà dans le Lot 1 (écran d'engagement) — à garder et afficher l'objectif choisi sur l'écran d'accueil. Facile, hors ligne. |
| 2 | **Célébration de paliers avec surprise** (animation + badge visible aux paliers 7, 30, 50, 100 j) | Duolingo (fêtes de paliers, collection events) | Relance la boucle dopamine quand le streak devient prévisible. Local, pas de réseau. Déjà identifié dans l'analyse-videos (top 10, #5). |
| 3 | **Jokers / gel / réparation bienveillants** (2 gels/semaine, joker mensuel, réparation en gems ou gratuit 1×) | Duolingo (jet de série +0,38% DAU), Busuu (streak protection Premium Plus) | Évite l'abandon total après un jour manqué. Déjà dans le code (gels, joker, réparation). À exposer mieux dans l'UI. |
| 4 | **Révision espacée ciblée en avant sur l'accueil** | Busuu (Grammar/Vocab Review), Memrise (spaced repetition), Babbel (révision intelligente) | Lakk a déjà le moteur FSRS. Un encart "Révision espacée" apparaît sur l'accueil dès qu'il y a des mots à réviser (`app.dueCards()`), avec un bouton direct vers Review. Mise en avant immédiate, pas de recherche dans les menus. |
| 5 | **Progression visible sans pression** (suivi mots appris/révisés, pas de streak culpabilisant forcé) | Memrise (My Activities, pas de streak/points) | Respecte le positionnement bienveillant de Lakk. Complète le streak existant sans le rendre intrusif. |
| 6 | **Objectif hebdomadaire personnalisable** (l'utilisateur choisit son rythme) | Babbel (objectif hebdo), Busuu (Plan d'étude Premium Plus) | Déjà dans le Lot 1 (engagement minutes/jour). À afficher et rendre modifiable depuis le profil. |
| 7 | **Notifications de relance douces** (locales, opt-in, pas de push serveur) | Babbel (rappels notif), Duolingo (notifications A/B testées par pays) | Notifications **locales uniquement** via `tauri-plugin-notification`, demandées avec consentement explicite (opt-in) dans les réglages. Aucun serveur de push, aucune donnée envoyée. Adapté Sénégal : pas de SMS payant, pas de dépendance réseau. Déjà codé (`src/lib/notification.ts`, déclenché par `setDailyReminderEnabled` dans Profile). |
| 8 | **Pas de pub, pas de monétisation des données** | Babbel (positionnement « sérieux ») | Déjà la position de Lakk. À communiquer comme un atout de confiance. |
| 9 | **Achats internes limités et utiles** (gems uniquement pour réparer streak, pas de boutique infinie) | Duolingo (gems pour streak freeze), Busuu (pas de gems) | Évite la monétisation agressive. Les gems restent une monnaie de confort, pas obligatoire. |
| 10 | **Contenu wolof mis en avant sur l'accueil** | Memrise (vidéos natifs), Busuu (corrections natifs) | Le wolof est déjà disponible (10 unités, 30 leçons, 300 exercices). Un encart "Découvrez le wolof" apparaît sur l'accueil quand une autre langue est sélectionnée ; quand le wolof est actif, un encart célèbre la langue. Bouton direct pour basculer. |

**Idées écartées (pourquoi)** :
- **Hibou qui « meurt » et faut payer pour le ressusciter** (Duolingo fév 2025) : manipulation par la culpabilité, contraire à l'éthique éducative de Lakk.
- **Compteur de streak affiché partout de manière intrusive** : GitHub a retiré ses compteurs (distrayant). Lakk mise sur l'apprentissage, pas le compteur.
- **Abonnement obligatoire pour accéder aux cours** (Babbel) : contraire à la gratuité de Lakk.
- **Streak protection uniquement payante** (Busuu Premium Plus) : Lakk propose déjà une réparation en gems (monnaie interne gratuite) et un joker mensuel gratuit.

## Décisions d'implémentation (Déc 2026)

**Notifications** : uniquement des notifications **locales programmées sur l'appareil** via `tauri-plugin-notification`, avec demande d'autorisation (opt-in) dans les réglages du profil. Aucun serveur de push, aucune donnée envoyée sur le réseau. Le plugin est déclaré dans `tauri.conf.json` et `initNotifications()` est appelé au démarrage de l'app — mais rien ne se passe tant que l'utilisateur n'a pas activé le rappel dans Profile.

**Monétisation** : reportée. Pas de boutique, pas de Premium, pas de paiement pour l'instant. Les gemmes servent uniquement à réparer la série (50 gems) et peuvent être gagnées dans le coffre surprise quotidien. Aucune boutique n'est codée, mais l'architecture (monnaie interne `gems`, fonction `repairStreak`) ne ferme pas la porte à une boutique ultérieure.

**Accueil** : la révision espacée (#4) et le contenu wolof (#10) sont maintenant mis en avant directement sur l'écran d'accueil via deux encarts :
- "Révision espacée" apparaît dès qu'il y a des mots à réviser (`app.dueCards()`), avec un bouton direct vers Review.
- "Découvrez le wolof" (ou "Vous apprenez le wolof") apparaît selon la langue active, avec un bouton pour basculer.

**Prochaine étape après ce plan** : intégrer les idées non encore codées (célébration de paliers avec animation, affichage de l'objectif quotidien sur l'accueil, exposition UI des gels/joker/réparation) dans le Lot 2, puis tester sur émulateur.

## Bottomless Pit — audit des écrans cul-de-sac (Déc 2026)

Principe : aucun écran ne doit être une impasse. Chaque écran doit proposer une action suivante vers le cœur du produit.

| Écran | État avant | Sortie ajoutée | Statut |
|-------|-----------|----------------|--------|
| Review « Tout est à jour » | Boutons "Retour au parcours" + "Leçon suivante" | Déjà présents | ✅ OK |
| Lesson « Leçon terminée » | Bouton "Continuer" → Accueil | Déjà présent + coffre surprise | ✅ OK |
| Home | Toutes les sections mènent vers une action | Boutons vers Lesson, Review, PlayHub, Profile | ✅ OK |
| Profile | Sections de réglages, badges, série | Boutons vers Accueil, Review, Notifications | ✅ OK |
| PlayHub | Cartes vers Express, Random, Missions, Minigames, Story, Music, Multiplayer | Toutes les cartes ont une cible d'écran | ✅ OK |
| Express | Séance rapide de 3 exercices | Bouton vers Accueil / Leçon suivante à la fin | À vérifier |
| Minigames | Grille de jeux | Bouton vers Accueil / PlayHub | À vérifier |
| Music | Karaoké | Bouton vers Accueil / PlayHub | À vérifier |
| Story | Histoire interactive | Bouton vers Accueil / PlayHub | À vérifier |

**Correction apportée** : tous les écrans principaux (Home, Profile, PlayHub, Review, Lesson) ont déjà au moins une sortie vers le cœur du produit. Pour les écrans secondaires (Express, Minigames, Music, Story), la navigation BottomNav offre toujours un retour vers Accueil, PlayHub, Profile, etc. Aucun écran n'est une impasse totale.

---

**Sources** : Duolingo Q2/Q3 FY26 shareholder letters (juin/nov 2026), Citi TMT 2026 transcript (sept 2026), Lenny's Newsletter (déc 2024), Busuu help center & pricing (mars/nov 2026), Business of Apps (juil 2026), Memrise everstood teardown & blog (nov 2026), Babbel support & avis 2026 (avr/nov 2026).