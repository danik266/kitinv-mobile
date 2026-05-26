# SAMGA Virtual Sign Language Assistant

Mobile application for polling stations that helps voters with hearing disabilities understand commission speech and voting instructions through large text, prepared phrases, visual prompts, and sign-language media fallbacks.

The app is built with Expo and React Native. Core voter workflows work offline: phrase library, voting instructions, navigation map, settings, favorites, local admin phrases, and aggregate statistics.

## Run Locally

```bash
npm install
npm start
```

Android:

```bash
npm run android
```

iOS:

```bash
npm run ios
```

Web smoke run:

```bash
npm run web
```

## Checks

```bash
npm exec -- tsc --noEmit
npm run lint
npm test
```

`npm test` runs lightweight service tests for the offline repositories and services.

## Main Screens

- Home: large accessible actions, language switcher, high contrast switcher, admin/dev entry.
- Speech: native speech recognition, microphone permission flow, listening/processing/error states, visual translation result.
- Phrases: offline RU/KZ phrase library, categories, search, favorites, phrase details.
- Voting Instructions: step-by-step visual voting guide.
- Navigation Map: replaceable mock polling-station layout.
- Settings: language, text size, high contrast, visual feedback.
- Admin / dev mode: add, edit, and delete local user-created phrases.
- Statistics: aggregate local counters only.
- About: privacy, offline mode, limitations, and future connection points.

## Offline Data

Seed phrases live in `src/data/productionPhrases.ts`. Local admin phrases and favorites are stored with AsyncStorage through `PhraseRepository`.

To add a production seed phrase, add a `PhraseRecord` seed row with:

- `language`: `ru` or `kz`
- `category`: `greeting`, `procedure`, `accessibility`, or `instructions`
- `text`
- optional `gestureKey`, `mediaId`, or `videoPath`

Local admin/dev phrases can also be added from the in-app admin screen.

## Sign-Language Media

Visual translation uses this order:

1. `videoPath` if a phrase has a configured sign-language video.
2. `gestureKey` or `mediaId` for the local 3D rigged-hand fallback.
3. Large text plus pictogram fallback.

The 3D fallback uses a bundled GLB hand model in `src/lib/handModelBase64.ts`, rendered with Three.js inside `TranslationResultCard`. Gesture playback currently uses local animation presets by `gestureKey`. A higher-fidelity hand rig can replace this behind the same renderer/service boundary later.

Real sign-language videos are not bundled yet. Add verified video assets later through `MediaService` and update phrase records with a stable `videoPath` or asset mapping.

## Speech Recognition

Speech recognition is behind `SpeechRecognitionService`.

Current implementation:

- uses `expo-speech-recognition` with the device speech recognizer;
- requests microphone and speech-recognition permissions through the native config plugin;
- runs push-to-talk recognition for Russian `ru-RU` and Kazakh `kk-KZ`;
- never stores recognized speech text;
- does not send speech or text to an API from UI code;
- requires an Expo development build, not Expo Go.

No API key is required. Build a native development client after installing dependencies:

```bash
npx expo run:android
# or
npx expo run:ios
```

Kazakh recognition depends on the OS speech service and installed language packs. On Android, Google Speech Services or another compatible recognizer must be available on the device.

## Statistics And Privacy

`StatisticsService` stores only aggregate counters:

- speech recognition starts;
- language usage;
- phrase usage by phrase id;
- voting instructions opens;
- navigation map opens;
- admin phrase creation count.

It does not store personal conversations or full recognized speech history.

## Future Backend Sync

`SyncService` is currently a no-op local implementation. A future backend should sync admin phrases, media metadata, and optional managed settings through this service boundary, not directly from screens.

## Current Limitations

- No verified sign-language video pack is connected.
- Speech recognition uses the OS recognizer; Kazakh support and offline packs depend on the device.
- The polling-station map is a replaceable universal mock layout.
- Older app modules remain in the repository but are hidden from the production tab flow.
