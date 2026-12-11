# Log — Historique des sessions Lakk

## [2026-12-11] fix | Mission du jour — bouton « Voir la réponse »

- src/lib/missions.ts : ajout du champ `answer` ; hint wolof ne révèle plus la réponse.
- src/routes/Home.svelte : bouton « Voir la réponse » (accueil).
- src/routes/PlayHub.svelte : bouton « Voir la réponse » (Jouer).
- pnpm check 0 erreur ; build OK ; vitest 266/266 ; cargo test OK.
- Branche fix-mission fusionnée dans main (fast-forward), pas de tag.
- Version bumpée 1.2.0 → 1.2.1 (package.json, tauri.conf.json, Cargo.toml).
