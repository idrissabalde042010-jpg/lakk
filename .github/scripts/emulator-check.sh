#!/usr/bin/env bash
# Vérifie que l'app Lakk démarre sur l'émulateur Android et reste en vie.
# Sortie 0 si tout va bien, sortie 1 sinon.

set -u

echo "Lancement du package : sn.lakk.app"
adb install -r lakk.apk
adb shell monkey -p sn.lakk.app 1

# Attendre que l'app se lance
sleep 10

# Captures d'écran
adb shell screencap -p /sdcard/s10.png && adb pull /sdcard/s10.png screen-10s.png
sleep 20
adb shell screencap -p /sdcard/s30.png && adb pull /sdcard/s30.png screen-30s.png
sleep 60
adb shell screencap -p /sdcard/s90.png && adb pull /sdcard/s90.png screen-90s.png

# Récupérer le logcat
adb logcat -d > logcat.txt 2>/dev/null || true

# Vérifier que l'app est encore en vie après 30s
# pidof n'existe pas sur le shell Android : on utilise ps + grep
echo "Vérification que l'app est encore en vie..."
if ! adb shell ps -A 2>/dev/null | grep -q "sn.lakk.app"; then
  echo "::error::L'app sn.lakk.app n'est plus en vie (crash ou fermeture prématurée)"
  adb logcat -d 2>/dev/null | tail -30
  exit 1
fi

# Vérifier qu'il n'y a pas de panique Rust dans le logcat
if adb logcat -d 2>/dev/null | grep -qi "panicked"; then
  echo "::error::Panic Rust détecté dans le logcat"
  adb logcat -d 2>/dev/null | grep -i "panicked" | head -5
  exit 1
fi

echo "L'app Lakk est en vie et sans panique après 30s."
exit 0
