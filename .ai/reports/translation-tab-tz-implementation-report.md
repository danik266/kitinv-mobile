# Translation Tab TZ Implementation Report

Date: 2026-05-25

## Scope

Implemented the ТЗ flow inside the existing Expo Router `Перевод` tab without changing the app navigation structure or creating a new app.

## Updated Flow

1. User opens `Перевод`.
2. User selects RU or KZ.
3. User presses microphone for demo speech mode or selects an offline quick phrase.
4. The selected/recognized text appears in a large high-contrast panel.
5. Visual translation resolves to video, avatar/3D placeholder, or fallback text/pictogram.
6. User can replay, clear, and use web copy when available.
7. Quick phrases, search, categories, and fallback visuals work offline.

## Files Changed

- `src/app/(tabs)/translator.tsx`
  - Replaced the idle tab content with the ТЗ assistant screen.
  - Preserved existing gesture camera, text-to-gesture, and reference modes as secondary tools.
- `src/components/translation/TranslationAssistant.tsx`
  - Main RU/KZ assistant UI, state handling, search, categories, controls, and offline phrase selection.
- `src/components/translation/VisualTranslationCard.tsx`
  - Visual output component with support for video assets, local animated hand gestures, and pictogram fallback.
- `src/data/translationPhrases.ts`
  - Local RU/KZ phrase library, categories, and gesture key metadata.
- `src/lib/translationResolver.ts`
  - Phrase filtering, search, exact text matching, language labels/locales, and visual output resolution.
- `src/lib/speechInputService.ts`
  - Microphone permission checks and privacy-preserving demo speech mode.
- `README.md`
  - Developer notes for how the translation tab works and how to add phrases/video assets.

## Speech Recognition

No production offline speech-to-text package is currently installed. The previous screen had a Groq Whisper network transcription path, but the ТЗ requires offline quick-phrase behavior and no personal spoken conversation persistence by default.

Current implementation uses mock/demo speech mode:

- requests microphone permission where available;
- shows listening, unavailable, and error states;
- returns a local demo phrase for the selected language;
- does not store audio;
- does not send audio to a backend.

## Visual Translation

The resolver returns:

- `video` when a phrase has `videoAsset`;
- `avatar` when a phrase has `gestureKey`;
- `fallback` when no visual asset exists.

No local sign-language video assets were found in the project, so current required phrases resolve to a local dactyl/fingerspelling animation. The animation uses the existing local `textToGestures` dactyl table, shows the current character and progress, and works without CDN/network access.

Important product note: this is a readable fallback for users who understand dactyl/fingerspelling. It is not a certified phrase-level sign-language translation. Real phrase-level gestures should be added as local videos or expert-verified rigged animations through the existing `videoAsset` / resolver path.

## Phrase Library

Implemented all required Russian and Kazakh phrases, grouped into:

- Приветствие
- Документы
- Голосование
- Правила
- Доступность
- Навигация

Russian and Kazakh equivalents share the same `gestureKey` where appropriate.

## Validation

Ran:

```bash
npx tsc --noEmit
```

Result: the project currently has pre-existing TypeScript errors in unrelated files such as `chats.tsx`, `discounts.tsx`, `index.tsx`, `_layout.tsx`, `app-tabs.tsx`, `VideoCallView.tsx`, and `AccessibilityContext.tsx`. The new translation files and `translator.tsx` did not appear in the TypeScript error output.

No test framework/script is configured in `package.json`, so no new executable test suite was added.

## Known Limitations

- Real speech-to-text is not connected yet.
- Video playback support is implemented at the component/resolver level, but actual local gesture video assets still need to be added.
- The avatar mode is a local stylized hand dactyl animation. A full rigged 3D animation library or certified video gesture library can replace it behind the same resolver contract.
