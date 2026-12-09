#!/usr/bin/env bash
# Build APK Android pour Lakk — contrôle total sur les assets web.
# Produit un APK signé nommé exactement lakk.apk.
set -uo pipefail

echo "=== 1. Initialiser le projet Android (tauri android init --ci) ==="
if [ ! -d "src-tauri/gen/android" ]; then
  CI=1 pnpm tauri android init --ci --skip-targets-install
fi

echo "=== 2. Construire le frontend ==="
pnpm build
test -d dist || { echo "::error::dist/ manquant après pnpm build"; exit 1; }

echo "=== 3. Copier les fichiers web dans les assets Android ==="
ASSETS_DIR="src-tauri/gen/android/app/src/main/assets/app"
rm -rf "$ASSETS_DIR"
mkdir -p "$ASSETS_DIR"
cp -r dist/* "$ASSETS_DIR/"
echo "Fichiers web copiés : $(find "$ASSETS_DIR" -type f | wc -l)"

echo "=== 4. Configurer le signing Android ==="
test -n "${ANDROID_KEY_BASE64:-}" || { echo "::error::Secret ANDROID_KEY_BASE64 manquant"; exit 1; }
test -n "${ANDROID_KEY_ALIAS:-}" || { echo "::error::Secret ANDROID_KEY_ALIAS manquant"; exit 1; }
test -n "${ANDROID_KEY_PASSWORD:-}" || { echo "::error::Secret ANDROID_KEY_PASSWORD manquant"; exit 1; }

echo "$ANDROID_KEY_BASE64" | base64 -d > "$RUNNER_TEMP/lakk-upload.jks"
{
  echo "keyAlias=$ANDROID_KEY_ALIAS"
  echo "password=$ANDROID_KEY_PASSWORD"
  echo "storeFile=$RUNNER_TEMP/lakk-upload.jks"
} > src-tauri/gen/android/keystore.properties

PBXPROJ="src-tauri/gen/android/app/build.gradle.kts"
python3 - <<'PY'
from pathlib import Path
p = Path("src-tauri/gen/android/app/build.gradle.kts")
s = p.read_text()
if "signingConfigs" not in s:
    signing = '''    signingConfigs {
        create("release") {
            val keystorePropertiesFile = rootProject.file("keystore.properties")
            val keystoreProperties = Properties()
            if (keystorePropertiesFile.exists()) {
                keystoreProperties.load(FileInputStream(keystorePropertiesFile))
            }
            keyAlias = keystoreProperties["keyAlias"] as String
            keyPassword = keystoreProperties["password"] as String
            storeFile = file(keystoreProperties["storeFile"] as String)
            storePassword = keystoreProperties["password"] as String
        }
    }
'''
    s = s.replace("android {", "android {\n" + signing, 1)
    s = s.replace('getByName("release") {', 'getByName("release") {\n            signingConfig = signingConfigs.getByName("release")', 1)
    if "import java.io.FileInputStream" not in s:
        s = "import java.io.FileInputStream\n" + s
    p.write_text(s)
PY
grep -q "signingConfigs" src-tauri/gen/android/app/build.gradle.kts || { echo "::error::Patch Gradle échoué"; exit 1; }

echo "=== 5. Compiler l'APK avec Gradle (release) ==="
cd src-tauri/gen/android
./gradlew assembleRelease --no-daemon 2>&1 || { echo "::error::Gradle assembleRelease échoué"; exit 1; }

echo "=== 6. Localiser l'APK signé ==="
APK=$(find app/build/outputs/apk -name "*.apk" | head -1)
test -n "$APK" || { echo "::error::Aucun APK trouvé"; exit 1; }
echo "APK trouvé : $APK"

echo "=== 7. Renommer en lakk.apk ==="
cp "$APK" "$GITHUB_WORKSPACE/lakk.apk"

echo "=== 8. Vérifier la signature ==="
APKSIGNER=$(find "$ANDROID_SDK_ROOT/build-tools" -type f -name apksigner | sort -V | tail -n1)
test -n "$APKSIGNER" || { echo "::error::apksigner introuvable"; exit 1; }
"$APKSIGNER" verify --print-certs "$GITHUB_WORKSPACE/lakk.apk" || { echo "::error::Signature invalide"; exit 1; }

echo "=== 9. Vérifier le contenu de l'APK ==="
unzip -l "$GITHUB_WORKSPACE/lakk.apk" | grep -iE "index.html|assets/" | head -10 || echo "::warning::Aucun fichier web trouvé"

SIZE=$(stat -c%s "$GITHUB_WORKSPACE/lakk.apk")
echo "Taille de l'APK : $SIZE octets"
