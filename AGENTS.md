# AGENTS.md — Règles propres au projet Lakk

Ces règles s'appliquent à tout travail sur le dépôt Lakk (application d'apprentissage de langues Rust + Svelte + Tauri). Elles sont prioritaires sur les règles globales.

## Règles permanentes
- Jamais de tag poussé sans mon accord ; jamais de force push.
- Ne pas toucher à iOS ni à `wip-multijoueur`.
- Toujours travailler sur une branche (jamais sur `main` directement pour le travail).
- Design inchangé : couleurs, polices et variables CSS de `src/app.css` inchangés.
- Tout hors ligne : aucune requête externe en dehors des appels Supabase configurés.
- Un commit par amélioration.
- Tests réels avec `VITE_DEV_FAKE_AUTH` (jamais en production, `.env`/`.env.local` gitignorés).
- Workflow émulateur vert avant toute publication.
- Tout texte wolof signalé pour relecture humaine avant publication.
- Noter le travail dans `log.md` (entrée `## [AAAA-MM-JJ] type | titre`).

## Délégation à jcode (sous-agent)
Lakk utilise jcode comme sous-agent avec les mêmes règles globales (RAM : 4 Go, mode une tâche puis arrêt, worktree séparé, mode LOCAL).
- À déléguer à jcode : écriture de tests, recherches et rapports, relecture (deuxième avis), brouillons de contenu wolof.
- Jamais à jcode : fusions dans `main`, tags, publication, workflows GitHub, `src-tauri/tauri.conf.json`.
- jcode ne lance pas de build. C'est moi qui relis son `git diff`, puis je lance `pnpm check`, `pnpm build` et les tests une seule fois, dans le dossier principal, après avoir récupéré son travail.
- Après la tâche, je supprime le worktree (`git worktree remove ../lakk-jcode`) s'il ne sert plus.

---
*Commit sur une branche `outils-agents`, push normal, sans fusion dans `main`, sans poussée de tag.*
