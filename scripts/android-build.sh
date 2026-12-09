#!/usr/bin/env bash
# Build APK Android pour Lakk — méthode officielle Tauri v2, sans injection manuelle.
# Le frontend est embarqué dans le binaire Rust (frontendDist / tauri-codegen),
# pas dans les assets de l'APK (c'est normal, confirmé : index.html dans lib*.so).
# Produit un APK signé nommé exactement lakk.apk.
set -uo pipefail

echo "=== 1. Initialiser le projet Android (tauri android init --ci) ==="
if [ ! -d "src-tauri/gen/android" ]; then
  CI=1 pnpm tauri android init --ci --skip-targets-install
else
  echo "src-tauri/gen/android existe déjà, init ignoré"
fi

echo "=== 2. Build APK signé avec tauri android build ==="
# beforeBuildCommand (pnpm build) est exécuté automatiquement par tauri android build.
CI=1 pnpm tauri android build --ci --target aarch64 armv7 2>&1 || { echo "::error::tauri android build échoué"; exit 1; }

echo "=== 3. Localiser l'APK produit par Tauri ==="
TAURI_APK=$(find src-tauri/gen/android/app/build/outputs/apk -name "*.apk" | head -1)
if [ -z "$TAURI_APK" ]; then
  TAURI_APK=$(find src-tauri/gen/android -name "*.apk" | head -1)
fi
test -n "$TAURI_APK" || { echo "::error::Aucun APK produit par Tauri"; exit 1; }
echo "APK Tauri : $TAURI_APK"

echo "=== 4. Renommer en lakk.apk ==="
cp "$TAURI_APK" "$GITHUB_WORKSPACE/lakk.apk"

echo "=== 5. Signer l'APK (secrets Android) ==="
test -n "${ANDROID_KEY_BASE64:-}" || { echo "::error::Secret ANDROID_KEY_BASE64 manquant"; exit 1; }
test -n "${ANDROID_KEY_ALIAS:-}" || { echo "::error::Secret ANDROID_KEY_ALIAS manquant"; exit 1; }
test -n "${ANDROID_KEY_PASSWORD:-}" || { echo "::error::Secret ANDROID_KEY_PASSWORD manquant"; exit 1; }
echo "$ANDROID_KEY_BASE64" | base64 -d > "$RUNNER_TEMP/lakk-upload.jks"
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
  "$GITHUB_WORKSPACE/lakk.apk" || { echo "::error::Signature échouée"; exit 1; }

echo "=== 6. Vérifier la signature ==="
"$APKSIGNER" verify --print-certs "$GITHUB_WORKSPACE/lakk.apk" || { echo "::error::Signature invalide après signature"; exit 1; }

echo "=== 6. Vérifier l'embarquement du frontend (dans le .so, pas dans assets/) ==="
TMPDIR="$RUNNER_TEMP/apk-verify"
rm -rf "$TMPDIR"
mkdir -p "$TMPDIR"
unzip -o -q "$GITHUB_WORKSPACE/lakk.apk" -d "$TMPDIR"
SO_COUNT=0
HTML_COUNT=0
for so in $(find "$TMPDIR" -name "*.so" -type f); do
  SO_COUNT=$((SO_COUNT + 1))
  n=$(strings "$so" | grep -c "index.html" 2>/dev/null || echo 0)
  HTML_COUNT=$((HTML_COUNT + n))
  echo "  $so : $n occurrence(s) de index.html"
done
if [ "$HTML_COUNT" -gt 0 ]; then
  echo "OK : frontend embarqué dans le(s) .so ($HTML_COUNT occurrence(s) de index.html au total)"
else
  echo "::warning::Aucune occurrence de index.html dans les .so"
fi

SIZE=$(stat -c%s "$GITHUB_WORKSPACE/lakk.apk")
echo "Taille de l'APK : $SIZE octets"
