#!/usr/bin/env bash
# Build iOS pour Lakk — méthode officielle Tauri v2 (tauri ios init) +
# fallback xcodebuild sans code signing.
# Produit un IPA NON SIGNÉ nommé exactement lakk.ipa.
# Exécuté uniquement sur le runner macOS de GitHub Actions.
# Aucun compte développeur Apple requis.
set -uo pipefail

echo "=== 1. Initialiser le projet iOS (tauri ios init --ci) ==="
if [ ! -d "src-tauri/gen/apple" ]; then
  CI=1 pnpm tauri ios init --ci
else
  echo "src-tauri/gen/apple existe déjà, init ignoré"
fi

echo "=== 2. Désactiver le code signing dans le projet Xcode ==="
PBXPROJ=$(find src-tauri/gen/apple -name "project.pbxproj" | head -1)
if [ -z "$PBXPROJ" ]; then
  echo "::error::project.pbxproj introuvable après tauri ios init"
  exit 1
fi
echo "Pbxproj : $PBXPROJ"
sed -i '' 's/CODE_SIGNING_ALLOWED = YES;/CODE_SIGNING_ALLOWED = NO;/g' "$PBXPROJ"
sed -i '' 's/DEVELOPMENT_TEAM = [A-Z0-9][A-Z0-9]*/DEVELOPMENT_TEAM = /g' "$PBXPROJ"
grep -n "CODE_SIGNING_ALLOWED\|DEVELOPMENT_TEAM" "$PBXPROJ" | head -5

echo "=== 3. Ajouter la cible Rust aarch64-apple-ios ==="
rustup target add aarch64-apple-ios 2>/dev/null || true

echo "=== 4. xcodebuild archive (sans signing) ==="
XCODE_PROJ=$(find src-tauri/gen/apple -maxdepth 2 -name "*.xcodeproj" | head -1)
SCHEME="lakk-app_iOS"
echo "Projet : $XCODE_PROJ | Scheme : $SCHEME"

xcodebuild -project "$XCODE_PROJ" -scheme "$SCHEME" -configuration Release -sdk iphoneos \
  -archivePath "$RUNNER_TEMP/Lakk.xcarchive" \
  archive \
  CODE_SIGNING_ALLOWED=NO \
  DEVELOPMENT_TEAM= \
  CODE_SIGN_IDENTITY="" \
  2>&1 || { echo "::error::xcodebuild archive échoué"; exit 1; }

echo "=== 5. Localiser le .app dans l'xcarchive ==="
APP="$RUNNER_TEMP/Lakk.xcarchive/Products/Applications/Lakk.app"
if [ ! -d "$APP" ]; then
  APP=$(find "$RUNNER_TEMP/Lakk.xcarchive" -name "*.app" -maxdepth 5 | head -1)
fi
test -d "$APP" || { echo "::error::Lakk.app introuvable dans l'archive"; exit 1; }
echo "Application : $APP"

echo "=== 6. Fabriquer l'IPA (Payload zippé) ==="
BUILD_DIR="$RUNNER_TEMP/lakk-build"
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/Payload"
cp -R "$APP" "$BUILD_DIR/Payload/Lakk.app"
cd "$BUILD_DIR"
zip -r -X "$GITHUB_WORKSPACE/lakk.ipa" Payload

echo "=== 7. Vérifier lakk.ipa ==="
IPA="$GITHUB_WORKSPACE/lakk.ipa"
test -f "$IPA" || { echo "::error::lakk.ipa manquant"; exit 1; }
echo "Contenu de l'IPA :"
unzip -l "$IPA" | head -40

if unzip -l "$IPA" | grep -qE "Lakk\.app/Lakk$|Payload/Lakk\.app/Lakk$"; then
  echo "OK : binaire Lakk présent"
else
  echo "::warning::Binaire Lakk non trouvé"
fi
if unzip -l "$IPA" | grep -q "dist/"; then
  echo "OK : fichiers web (dist/) présents"
else
  echo "::warning::Aucun fichier dist/ trouvé"
fi

SIZE=$(stat -f%z "$IPA" 2>/dev/null || stat -c%s "$IPA" 2>/dev/null)
echo "Taille de l'IPA : $SIZE octets"
