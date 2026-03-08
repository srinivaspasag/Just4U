#!/bin/bash

# Script to install APK using ADB
# Make sure ADB is installed and device is connected

APK_PATH="/Users/nagavenkatasatyas/dev/personal_projects/OLU/build-1769238730949.apk"

# Check if ADB is available
if ! command -v adb &> /dev/null; then
    echo "❌ ADB not found. Please install Android SDK Platform Tools:"
    echo ""
    echo "Option 1: Install via Homebrew:"
    echo "  brew install --cask android-platform-tools"
    echo ""
    echo "Option 2: Download from:"
    echo "  https://developer.android.com/studio/releases/platform-tools"
    echo ""
    echo "After installing, add to PATH or use full path to adb"
    exit 1
fi

# Check if device is connected
echo "Checking for connected devices..."
DEVICES=$(adb devices | grep -v "List" | grep "device$" | wc -l | tr -d ' ')

if [ "$DEVICES" -eq 0 ]; then
    echo "❌ No Android device found!"
    echo ""
    echo "Please:"
    echo "1. Connect your Android device via USB"
    echo "2. Enable USB Debugging in Developer Options"
    echo "3. Accept the USB debugging prompt on your device"
    exit 1
fi

echo "✅ Device found! Installing APK..."
adb install -r "$APK_PATH"

if [ $? -eq 0 ]; then
    echo "✅ APK installed successfully!"
else
    echo "❌ Installation failed. Try:"
    echo "  - Uninstalling existing app first"
    echo "  - Checking if device has enough storage"
    echo "  - Enabling 'Install via USB' in Developer Options"
fi
