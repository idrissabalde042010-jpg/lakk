#!/usr/bin/env bash
# Build APK Android pour Lakk — approche hybride :
# 1. tauri android build génère l'APK signé + tauri.settings.gradle
# 2. Post-traitement : ajouter les fichiers web (dist/) dans l'APK + resigner
# Produit un APK signé nommé exactement lakk.apk.
set -uo pipefail

echo "=== 1. Initialiser le projet Android (tauri android init --ci) ==="
if [ ! -d "src-tauri/gen/android" ]; then
  CI=1 pnpm tauri android init --ci --skip-targets-install
fi

echo "=== 2. Construire le frontend ==="
pnpm build
test -d dist || { echo "::error::dist/ manquant après pnpm build"; exit 1; }

echo "=== 3. Build APK signé avec tauri android build ==="
CI=1 pnpm tauri android build --ci --target aarch64 armv7 2>&1 || { echo "::error::tauri android build échoué"; exit 1; }

echo "=== 4. Localiser l'APK produit par Tauri ==="
TAURI_APK=$(find src-tauri/gen/android/app/build/outputs/apk -name "*.apk" | head -1)
if [ -z "$TAURI_APK" ]; then
  # Chercher partout dans gen/android
  TAURI_APK=$(find src-tauri/gen/android -name "*.apk" | head -1)
fi
test -n "$TAURI_APK" || { echo "::error::Aucun APK produit par Tauri"; exit 1; }
echo "APK Tauri : $TAURI_APK"

echo "=== 5. Configurer le signing (secrets Android) ==="
test -n "${ANDROID_KEY_BASE64:-}" || { echo "::error::Secret ANDROID_KEY_BASE64 manquant"; exit 1; }
test -n "${ANDROID_KEY_ALIAS:-}" || { echo "::error::Secret ANDROID_KEY_ALIAS manquant"; exit 1; }
test -n "${ANDROID_KEY_PASSWORD:-}" || { echo "::error::Secret ANDROID_KEY_PASSWORD manquant"; exit 1; }

echo "$ANDROID_KEY_BASE64" | base64 -d > "$RUNNER_TEMP/lakk-upload.jks"

echo "=== 6. Extraire l'APK, ajouter les fichiers web, recréer l'APK ==="
WORKDIR="$RUNNER_TEMP/apk-work"
rm -rf "$WORKDIR"
mkdir -p "$WORKDIR"
cd "$WORKDIR"
unzip -o "$TAURI_APK" -d extracted > /dev/null

# Copier les fichiers web dans assets/app/
mkdir -p extracted/assets/app
WS_DIST="${GITHUB_WORKSPACE}/dist"
  if [ -n "$WS_DIST" ] && [ -d "$WS_DIST" ]; then
    cp -r "$WS_DIST"/* extracted/assets/app/
  else
    echo "::error::dist/ introuvable pour injection dans l'APK"; exit 1
  fi
echo "Fichiers web dans assets/app : $(find extracted/assets/app -type f | wc -l)"

# Recréer l'APK
rm -f "$GITHUB_WORKSPACE/lakk.apk"
cd extracted
zip -r -X "$GITHUB_WORKSPACE/lakk.apk" .

echo "=== 7. Resigner l'APK ==="
APKSIGNER=$(find "$ANDROID_SDK_ROOT/build-tools" -type f -name apksigner | sort -V | tail -n1)
test -n "$APKSIGNER" || { echo "::error::apksigner introuvable"; exit 1; }
"$APKSIGNER" sign --ks "$RUNNER_TEMP/lakk-upload.jks" \
  --ks-key-alias "$ANDROID_KEY_ALIAS" \
  --ks-pass "pass:$ANDROID_KEY_PASSWORD" \
  --key-pass "pass:$ANDROID_KEY_PASSWORD" \
  "$GITHUB_WORKSPACE/lakk.apk" || { echo "::error::Resignage échoué"; exit 1; }

echo "=== 8. Vérifier la signature ==="
"$APKSIGNER" verify --print-certs "$GITHUB_WORKSPACE/lakk.apk" || { echo "::error::Signature invalide après resigner"; exit 1; }

echo "=== 9. Vérifier le contenu de l'APK ==="
unzip -l "$GITHUB_WORKSPACE/lakk.apk" | grep -iE "index.html|assets/" | head -10

SIZE=$(stat -c%s "$GITHUB_WORKSPACE/lakk.apk")
echo "Taille de l'APK : $SIZE octets"
