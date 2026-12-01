# RefLog — common commands

Cheat sheet for day-to-day Flutter, device, and store builds.  
Package: `com.jxhale.reflog` · Version lives in `pubspec.yaml` (`x.y.z+build`).

---

## Everyday

```bash
flutter pub get
flutter analyze
flutter test
flutter run
```

```bash
# Specific device
flutter devices
flutter run -d <deviceId>
```

---

## Version bump (before store / internal testing)

Edit `pubspec.yaml`:

```yaml
version: 3.1.0+33   # name+build — Play requires a higher build each upload
```

Then rebuild (commands below).

---

## Android — Play Console (Internal / production)

Play wants an `.aab`, not an APK.

```bash
flutter build appbundle --release
```

Upload:

`build/app/outputs/bundle/release/app-release.aab`

---



## Android — local install (sideload)

**Never use** `flutter install` **to update** — it uninstalls first and wipes SharedPreferences (all matches). Prefer Backup from the drawer first; see [BACKUP_AND_IMPORT.md](BACKUP_AND_IMPORT.md).

```bash
# Debug overwrite without wipe
flutter build apk --debug
adb -s <deviceId> install -r build/app/outputs/flutter-apk/app-debug.apk

# Release APK
flutter build apk --release
adb devices
adb -s <deviceId> install -r build/app/outputs/flutter-apk/app-release.apk
```

Open the app:

```bash
adb -s <deviceId> shell monkey -p com.jxhale.reflog -c android.intent.category.LAUNCHER 1
```

**Notes**

- If you see `more than one device/emulator`, always pass `-s <deviceId>`.
- If you see `INSTALL_FAILED_UPDATE_INCOMPATIBLE`, the phone has the **Play-signed** build. Sideload won’t overwrite it without uninstall (that **wipes data**). Use Play Internal testing instead.

---



## iOS — App Store / TestFlight

```bash
flutter build ipa --release
```

IPA (when produced):

`build/ios/ipa/ref_log.ipa`

Or open Xcode and archive from there:

```bash
open ios/Runner.xcworkspace
```

---



## Emulator / quick checks

```bash
adb -s emulator-5554 install -r build/app/outputs/flutter-apk/app-release.apk
```

(Replace `emulator-5554` with whatever `adb devices` shows.)

---



## Screenshots (Fastlane)

See `docs/FASTLANE_SCREENSHOTS.md`.

```bash
cd ios && fastlane screenshots && fastlane organize_screenshots
cd android && fastlane screenshots && fastlane organize_screenshots
```

---



## Useful Cursor / agent asks

Copy-paste style prompts you often need:

- **Rebuild Play bundle after version bump**  
`Bump build number if needed and run flutter build appbundle --release. Tell me the AAB path when done.`
- **Safe Android test without losing matches**  
`I need to test this release on my phone without losing SharedPreferences data. Don’t uninstall. Guide me through Play Internal testing or explain why adb install fails.`
- **Ship What’s New**  
`Draft Play / App Store release notes from the recent changelog / What’s New copy for version X.Y.Z.`
- **Analyze + tests before release**  
`Run flutter analyze and the relevant tests. Fix anything that blocks a release build.`
- **Export / Sheets check**  
`Verify Excel export still opens cleanly in Google Sheets (especially Coding video / hyperlink cells).`

---



## Output paths (quick reference)


| Artifact    | Path                                               |
| ----------- | -------------------------------------------------- |
| Play AAB    | `build/app/outputs/bundle/release/app-release.aab` |
| Release APK | `build/app/outputs/flutter-apk/app-release.apk`    |
| iOS IPA     | `build/ios/ipa/ref_log.ipa`                        |


---



## Both builds same time

```bash
./scripts/run_with_release_env.sh flutter build appbundle --release && \
./scripts/run_with_release_env.sh flutter build ipa --release
```

---



## Add debug token

adb -s R5CX71MHNTX logcat -d | grep -i "debug secret"



### helpful when deploying on physical device

Build → App Check → Apps

```
adb -s R5CX71MHNTX logcat -d | grep -iE 'debug secret|DebugAppCheck|AppCheck'
```

```
xcrun simctl list devices booted
```

```
plutil -p "$(xcrun simctl get_app_container 4E662FC8-A378-4A72-85C5-C0AFED3F2812 com.refopenmicapp.refOpenMic data)/Library/Preferences/com.refopenmicapp.refOpenMic.plist" | grep GACAppCheckDebugToken
```

# Android Emulator Steps

## Start the emulator

flutter emulators --launch Pixel_7_API_34
flutter devices
flutter run -d 

# GitHub Commands

```
git add .
git commit -m " "
git tag -a v1.0.0 -m " "
git push origin HEAD v1.0.0
```

