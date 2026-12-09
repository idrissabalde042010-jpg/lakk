#!/usr/bin/env bash
# Assemble un bundle iOS Lakk.app + un IPA non signé nommé lakk.ipa.
# Appelé par .github/workflows/ios-build.yml sur macos-latest.
# Aucun compte développeur Apple requis (IPA non signé).
set -euo pipefail

BIN="src-tauri/target/aarch64-apple-ios/release/lakk-app"
test -f "$BIN" || { echo "::error::Binaire Rust introuvable : $BIN"; exit 1; }

VERSION=$(node -e "console.log(require('./src-tauri/tauri.conf.json').version)")
echo "Version: $VERSION"

BUILD_DIR="$RUNNER_TEMP/lakk-build"
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/Payload/Lakk.app"

# Binaire exécutable (compilé pour aarch64-apple-ios)
cp "$BIN" "$BUILD_DIR/Payload/Lakk.app/Lakk"
chmod +x "$BUILD_DIR/Payload/Lakk.app/Lakk"

# Info.plist minimal (bundle iOS valide, non signé)
cat > "$BUILD_DIR/Payload/Lakk.app/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key><string>en</string>
    <key>CFBundleDisplayName</key><string>Lakk</string>
    <key>CFBundleExecutable</key><string>Lakk</string>
    <key>CFBundleIdentifier</key><string>sn.lakk.app</string>
    <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
    <key>CFBundleName</key><string>Lakk</string>
    <key>CFBundlePackageType</key><string>APPL</string>
    <key>CFBundleShortVersionString</key><string>__VERSION__</string>
    <key>CFBundleVersion</key><string>1</string>
    <key>LSRequiresIPhoneOS</key><true/>
    <key>UIRequiredDeviceCapabilities</key><array><string>arm64</string></array>
    <key>UISupportedInterfaceOrientations</key><array><string>UIInterfaceOrientationPortrait</string></array>
</dict>
</plist>
PLIST
sed -i '' "s/__VERSION__/$VERSION/" "$BUILD_DIR/Payload/Lakk.app/Info.plist"

# PkgInfo
printf 'APPL????' > "$BUILD_DIR/Payload/Lakk.app/PkgInfo"

# Ressource : icône si disponible
if [ -f "src-tauri/icons/icon.icns" ]; then
  cp "src-tauri/icons/icon.icns" "$BUILD_DIR/Payload/Lakk.app/icon.icns" || true
fi

# Fabriquer l'IPA : dossier Payload zippé
cd "$BUILD_DIR"
zip -r -X "$RUNNER_TEMP/lakk.ipa" Payload
unzip -t "$RUNNER_TEMP/lakk.ipa" > /dev/null && echo "IPA valide (zip OK)"

# Copier à la racine du workspace pour les étapes suivantes
cp "$RUNNER_TEMP/lakk.ipa" "$GITHUB_WORKSPACE/lakk.ipa"
ls -lh "$GITHUB_WORKSPACE/lakk.ipa"
