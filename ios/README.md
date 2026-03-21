# Kindeks iOS (Stage 1 MVP)

This folder contains an iPhone-first SwiftUI client for the existing Firebase backend.

## Scope

- Login via Firebase Auth Email Link
- Home status from `userState/{uid}`
- Receive: start/stop receiver session (callable functions)
- Send: send thanks by short code (callable function)
- History: read recent `thanksEvents`
- Settings: toggle `silenceMode`

## Generate Xcode project

1. Install [XcodeGen](https://github.com/yonaskolb/XcodeGen)
2. From `ios/Kindeks` run:

```bash
./generate_project.sh
```

3. Open `Kindeks.xcodeproj`

## Firebase setup

1. In Firebase Console, create iOS app with bundle id `com.mmtegxx.kindeks` (or change in `project.yml`)
2. Download `GoogleService-Info.plist`
3. Place it at: `ios/Kindeks/Resources/GoogleService-Info.plist`
4. Enable Email Link auth in Firebase Auth
5. Configure Associated Domains / dynamic links for magic link callback

## Emulator mode (optional)

Run app with environment variable in Xcode scheme:

- `K_USE_EMULATORS=1`

It will connect to:
- Auth: `127.0.0.1:9099`
- Firestore: `127.0.0.1:8080`
- Functions: `127.0.0.1:5001`

