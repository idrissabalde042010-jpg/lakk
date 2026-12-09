#!/usr/bin/env bash
# Build iOS pour Lakk — méthode officielle Tauri v2.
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
sed -i '' 's/CODE_SIGNING_ALLOWED = YES;/CODE_SIGNING_ALLOWED = NO;/g' "$PBXPROJ"
sed -i '' 's/DEVELOPMENT_TEAM = [A-Z0-9][A-Z0-9]*/DEVELOPMENT_TEAM = /g' "$PBXPROJ"
echo "Signing désactivé dans $PBXPROJ"

echo "=== 3. Ajouter la cible Rust aarch64-apple-ios ==="
rustup target add aarch64-apple-ios 2>/dev/null || true

echo "=== 4. Build iOS avec le CLI Tauri (tauri ios build) ==="
IPA_FOUND=""
if CI=1 pnpm tauri ios build --ci --export-method debugging 2>&1; then
  echo ">> Build officiel Tauri réussi"
  # L'IPA est produite par Tauri dans src-tauri/gen/apple/build/arm64/
  IPA_FOUND=$(find src-tauri/gen/apple/build -name "*.ipa" -newer src-tauri/gen/apple 2>/dev/null | head -1)
  if [ -n "$IPA_FOUND" ]; then
    echo "IPA trouvée par Tauri : $IPA_FOUND"
    cp "$IPA_FOUND" "$GITHUB_WORKSPACE/lakk.ipa"
  fi
else
  echo "!! Build officiel Tauri échoué (peut-être à l'export de l'IPA)"
  echo "!! Recherche d'un .xcarchive ou .app récent pour fallback manuel"
fi

if [ ! -f "$GITHUB_WORKSPACE/lakk.ipa" ]; then
  echo "=== 5. Fallback : chercher un .app dans les archives récentes ==="
  # Chercher les xcarchive créés dans les 10 dernières minutes
  XCARCHIVE=$(find /Users/runner -name "*.xcarchive" -mmin -10 2>/dev/null | head -1)
  if [ -z "$XCARCHIVE" ]; then
    # Chercher dans le workspace
    XCARCHIVE=$(find . -name "*.xcarchive" -mmin -10 2>/dev/null | head -1)
  fi
  
  if [ -n "$XCARCHIVE" ] && [ -d "$XCARCHIVE" ]; then
    echo "Archive trouvée : $XCARCHIVE"
    APP=$(find "$XCARCHIVE" -name "*.app" -maxdepth 5 | head -1)
  else
    APP=$(find /Users/runner -name "Lakk.app" -mmin -10 2>/dev/null | head -1)
  fi
  
  if [ -z "$APP" ] || [ ! -d "$APP" ]; then
    echo "::error::Aucun Lakk.app trouvé pour fabriquer l'IPA"
    exit 1
  fi
  echo "Application : $APP"
  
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
