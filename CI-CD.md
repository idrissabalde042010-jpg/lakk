---
date: 2026-12-09
tags: [lakk, ci-cd, github-actions, tauri]
statut: actif
---

# Lakk — CI/CD et automatismes

Lien : [[01-Projects/Lakk]]

## Ce qui est automatisé

| Automatisme | Fichier | Déclencheur | Résultat |
|---|---|---|---|
| Site vitrine | `.github/workflows/deploy-site.yml` | `push` sur `main` (ou manuel) | `landing.html` → `index.html` + `app.js`, `styles.css`, `assets/`, favicons publiés sur la branche `gh-pages` |
| Release app | `.github/workflows/release-app.yml` | `push` d'un tag `v*` | Compile Tauri Linux, publie AppImage + `.deb`, `latest.json` et les `.sig` |
| APK Android | `.github/workflows/android-build.yml` | `workflow_dispatch` (test) ou tag `v*` | Manuel : APK signé en artifact 14 jours, sans Release. Tag : `lakk.apk` attaché à la Release |
| IPA iOS (non signé) | `.github/workflows/ios-build.yml` | `workflow_dispatch` (test) ou tag `v*` | Manuel : IPA non signé `lakk.ipa` en artifact 14 jours, sans Release. Tag : `lakk.ipa` attaché à la Release |
| Auto-update | `src-tauri/tauri.conf.json` → `plugins.updater` | Au démarrage de l'app | Lit `https://github.com/idrissabalde042010-jpg/lakk/releases/latest/download/latest.json` |

## Mettre à jour le site

```bash
git add .
git commit -m "site: ..."
git push origin main
```

Le workflow se lance seul. Pour le relancer sans nouveau commit : GitHub → **Actions** → *Deploy site* → **Run workflow**.

> Le fichier `CNAME` de `gh-pages` est conservé automatiquement : quand `lakk.is-a.dev` sera accepté, le domaine réglé dans **Settings → Pages** ne sera pas effacé par un déploiement.

## Sortir une nouvelle version de l'app

1. Monter la version **au même endroit** :
   - `src-tauri/tauri.conf.json` → `version`
   - `package.json` → `version`
2. Commit, puis tag et push :

```bash
git add .
git commit -m "release: v1.1.1"
git tag v1.1.1
git push origin main
git push origin v1.1.1
```

Le tag déclenche `release-app.yml`. Si le tag ne correspond pas à la version de `tauri.conf.json`, le workflow continue mais affiche un avertissement : l'auto-update annoncera la version du JSON.

## Secrets GitHub obligatoires

Dans **Settings → Secrets and variables → Actions** :

- `TAURI_SIGNING_PRIVATE_KEY` — contenu de la clé privée générée par `pnpm tauri signer generate -w ~/.tauri/lakk.key`
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — son mot de passe (peut être vide)
- `ANDROID_KEY_BASE64` — keystore Android (`.jks`) encodée en base64
- `ANDROID_KEY_ALIAS` — alias de la clé (ex. `lakk`)
- `ANDROID_KEY_PASSWORD` — mot de passe du keystore et de la clé

La **pubkey** de `tauri.conf.json` doit correspondre à cette clé, sinon les mises à jour sont rejetées. Ne jamais committer la clé privée ni le keystore.

## Android (APK)

1. Tester sans publier : GitHub → **Actions** → *Android build* → **Run workflow**. L'APK signé est téléchargeable dans les **artifacts** du run (`lakk-apk`, 14 jours). Aucune Release n'est créée.
2. Publier : pousser un tag `v*`. Le workflow compile et attache `lakk.apk` à la Release, ce qui active le lien du site (`releases/latest/download/lakk.apk`).
3. Le projet Android n'est pas dans git (`src-tauri/gen/` ignoré) : la CI le régénère avec `tauri android init`, puis aligne `compileSdk`/`targetSdk` sur la plateforme disponible du runner.
4. Signature : keystore recréée à chaque run depuis les secrets (jamais stockée dans le dépôt).

Générer une keystore (une seule fois) :

```bash
keytool -genkeypair -v -keystore ~/lakk-secrets/lakk-upload.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias lakk
base64 -w0 ~/lakk-secrets/lakk-upload.jks > ~/lakk-secrets/lakk-upload.jks.b64
gh secret set ANDROID_KEY_BASE64 < ~/lakk-secrets/lakk-upload.jks.b64
gh secret set ANDROID_KEY_ALIAS --body lakk
```

⚠️ Sauvegarder le `.jks` + son mot de passe hors du dépôt : sans lui, plus de mise à jour possible pour le même `applicationId` (`sn.lakk.app`).

## iOS (IPA non signé)

1. Tester sans publier : GitHub → **Actions** → *iOS build* → **Run workflow**. L'IPA non signé est téléchargeable dans les **artifacts** du run (`lakk-ipa`, 14 jours). Aucune Release n'est créée.
2. Publier : pousser un tag `v*`. Le workflow compile et attache `lakk.ipa` à la Release, ce qui active le lien du site (`releases/latest/download/lakk.ipa`).
3. Aucun compte développeur Apple requis : l'IPA est non signé. Le binaire Rust est compilé pour `aarch64-apple-ios` (`cargo build --target aarch64-apple-ios --release`), puis le bundle `Lakk.app` est assemblé à la main (`scripts/ios-build.sh` : Info.plist, PkgInfo, binaire, icône) et zippé en `.ipa` (dossier `Payload`).
4. Sur macOS runner, `sed -i ''` (BSD sed) est utilisé pour injecter la version dans l'Info.plist.

## Bon à savoir

- L'AppImage se met à jour toute seule ; le `.deb` doit être réinstallé à la main.
- Ne pas supprimer `latest.json`, les `.sig` ni l'AppImage d'une Release : l'updater en dépend.
- `deploy-site.yml` ne lance pas de build Vite : il publie les fichiers statiques déjà présents dans `main`. Le site et l'app sont indépendants.
- Vérifier après chaque release : `https://github.com/idrissabalde042010-jpg/lakk/releases/latest/download/latest.json` doit répondre.
