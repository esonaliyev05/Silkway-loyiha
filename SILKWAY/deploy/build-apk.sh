#!/usr/bin/env bash
# Sinov APK'sini yig'adi. Ishlatish: deploy/build-apk.sh http://KOMPYUTER_IP:5000/api
# 32-bitli eski telefonlar uchun ham: ABIS=arm64-v8a,armeabi-v7a deploy/build-apk.sh ...
set -euo pipefail
API="${1:?API manzilini yozing, masalan http://192.168.1.5:5000/api}"
[ -d "$HOME/.local/opt/node/bin" ] && export PATH="$HOME/.local/opt/node/bin:$PATH"
export JAVA_HOME="${JAVA_HOME:-$HOME/.local/opt/jdk17}" ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export NODE_ENV=production EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_PREVIEW=1 EXPO_PUBLIC_API_URL="$API"
cd "$(dirname "$0")/../Silkaway"
[ -d android ] || npx expo prebuild --platform android --no-install
cd android
./gradlew assembleRelease --no-daemon --console=plain --max-workers=6 -x lintVitalRelease \
  -PreactNativeArchitectures="${ABIS:-arm64-v8a}"
ls -la "$PWD/app/build/outputs/apk/release/app-release.apk"
