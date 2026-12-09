#!/usr/bin/env bash
# Build APK Android pour Lakk — approche hybride, dernière version.
# 1. tauri android build génère l'APK signé (sans fichiers web)
# 2. zip -r ajoute les fichiers web (dist/) dans assets/app/ de l'APK existant
# 3. apksigner --min-sdk-version 24 resigne l'APK modifié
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
  TAURI_APK=$(find src-tauri/gen/android -name "*.apk" | head -1)
fi
test -n "$TAURI_APK" || { echo "::error::Aucun APK produit par Tauri"; exit 1; }
echo "APK Tauri : $TAURI_APK"

echo "=== 5. Configurer le signing ==="
test -n "${ANDROID_KEY_BASE64:-}" || { echo "::error::Secret ANDROID_KEY_BASE64 manquant"; exit 1; }
test -n "${ANDROID_KEY_ALIAS:-}" || { echo "::error::Secret ANDROID_KEY_ALIAS manquant"; exit 1; }
test -n "${ANDROID_KEY_PASSWORD:-}" || { echo "::error::Secret ANDROID_KEY_PASSWORD manquant"; exit 1; }

echo "$ANDROID_KEY_BASE64" | base64 -d > "$RUNNER_TEMP/lakk-upload.jks"

echo "=== 6. Copier l'APK Tauri vers lakk.apk ==="
cp "$TAURI_APK" "$GITHUB_WORKSPACE/lakk.apk"

echo "=== 7. Injecter les fichiers web dans assets/app/ ==="
WORKDIR="$RUNNER_TEMP/apk-work"
rm -rf "$WORKDIR"
mkdir -p "$WORKDIR/assets/app"
cp -r "$GITHUB_WORKSPACE/dist"/* "$WORKDIR/assets/app/"
echo "Fichiers web à injecter : $(find "$WORKDIR/assets/app" -type f | wc -l)"

cd "$WORKDIR"
zip -r -X "$GITHUB_WORKSPACE/lakk.apk" assets/app/ || { echo "::error::zip injection échoué"; exit 1; }

echo "=== 8. Resigner l'APK ==="
APKSIGNER=$(find "$ANDROID_SDK_ROOT/build-tools" -type f -name apksigner | sort -V | tail -n1)
test -n "$APKSIGNER" || { echo "::error::apksigner introuvable"; exit 1; }
"$APKSIGNER" sign \
  --ks "$RUNNER_TEMP/lakk-upload.jks" \
  --ks-key-alias "$ANDROID_KEY_ALIAS" \
  --ks-pass "pass:$ANDROID_KEY_PASSWORD" \
  --key-pass "pass:$ANDROID_KEY_PASSWORD" \
  --min-sdk-version 24 \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  "$GITHUB_WORKSPACE/lakk.apk" || { echo "::error::Resignage échoué"; exit 1; }

echo "=== 9. Vérifier la signature ==="
"$APKSIGNER" verify --print-certs "$GITHUB_WORKSPACE/lakk.apk" || { echo "::error::Signature invalide après resigner"; exit 1; }

echo "=== 10. Vérifier le contenu de l'APK ==="
unzip -l "$GITHUB_WORKSPACE/lakk.apk" | grep -iE "index.html|assets/" | head -10

SIZE=$(stat -c%s "$GITHUB_WORKSPACE/lakk.apk")
echo "Taille de l'APK : $SIZE octets"
