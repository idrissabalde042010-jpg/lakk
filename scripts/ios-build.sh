#!/usr/bin/env bash
# Build iOS pour Lakk — méthode officielle Tauri v2 avec fallback xcodebuild.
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

echo "=== 2. Ajouter la cible Rust aarch64-apple-ios ==="
rustup target add aarch64-apple-ios 2>/dev/null || true

echo "=== 3. Build iOS avec le CLI Tauri (tauri ios build) ==="
if CI=1 pnpm tauri ios build --ci --export-method debugging 2>&1; then
  echo ">> Build officiel Tauri réussi"
else
  echo "!! Build officiel Tauri échoué (probablement code signing requis sans compte Apple)"
  echo "!! Fallback : xcodebuild archive avec CODE_SIGNING_ALLOWED=NO"

  # Trouver le projet Xcode généré par tauri ios init
  XCODE_PROJ=$(find src-tauri/gen/apple -maxdepth 2 -name "*.xcodeproj" | head -1)
  if [ -z "$XCODE_PROJ" ]; then
    echo "::error::Aucun projet Xcode trouvé dans src-tauri/gen/apple"
    exit 1
  fi
  echo "Projet Xcode : $XCODE_PROJ"

  # Déduire le scheme : utiliser "Lakk" (productName) par défaut
  SCHEME="Lakk"

  echo "=== 4. xcodebuild archive (sans signing) ==="
  xcodebuild -scheme "$SCHEME" -configuration Release -sdk iphoneos \
    -archivePath "$RUNNER_TEMP/Lakk.xcarchive" \
    archive \
    CODE_SIGNING_ALLOWED=NO \
    DEVELOPMENT_TEAM= \
    CODE_SIGN_IDENTITY="" \
    2>&1 || { echo "::error::xcodebuild archive échoué"; exit 1; }

  # Localiser le .app dans l'xcarchive
  APP="$RUNNER_TEMP/Lakk.xcarchive/Products/Applications/Lakk.app"
  if [ ! -d "$APP" ]; then
    APP=$(find "$RUNNER_TEMP/Lakk.xcarchive" -name "Lakk.app" -maxdepth 5 | head -1)
  fi
  test -d "$APP" || { echo "::error::Lakk.app introuvable dans l'archive"; exit 1; }
  echo "Application trouvée : $APP"

  echo "=== 5. Fabriquer l'IPA (Payload zippé) ==="
  BUILD_DIR="$RUNNER_TEMP/lakk-build"
  rm -rf "$BUILD_DIR"
  mkdir -p "$BUILD_DIR/Payload"
  cp -R "$APP" "$BUILD_DIR/Payload/Lakk.app"

  cd "$BUILD_DIR"
  zip -r -X "$GITHUB_WORKSPACE/lakk.ipa" Payload
fi

echo "=== 6. Vérifier lakk.ipa ==="
IPA="$GITHUB_WORKSPACE/lakk.ipa"
test -f "$IPA" || { echo "::error::lakk.ipa manquant"; exit 1; }
echo "Contenu de l'IPA :"
unzip -l "$IPA" | head -40

# Vérifier que le binaire ET les fichiers web sont présents
if unzip -l "$IPA" | grep -q "Lakk.app/Lakk$"; then
  echo "OK : binaire Lakk présent"
else
  echo "::warning::Binaire Lakk non trouvé à la racine de l'app"
fi
if unzip -l "$IPA" | grep -q "dist/"; then
  echo "OK : fichiers web (dist/) présents"
else
  echo "::warning::Aucun fichier dist/ trouvé — vérifier la taille de l'IPA"
fi

SIZE=$(stat -f%z "$IPA" 2>/dev/null || stat -c%s "$IPA" 2>/dev/null)
echo "Taille de l'IPA : $SIZE octets"
