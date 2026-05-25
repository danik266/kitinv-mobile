# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Перевод

The existing `Перевод` tab is the main screen for the virtual sign-language assistant. It works without a backend for quick phrase translation:

- RU/KZ switcher changes the local phrase library and demo speech locale.
- Quick phrases are stored locally in `src/data/translationPhrases.ts`.
- Phrase filtering, search, and phrase-to-visual resolution live in `src/lib/translationResolver.ts`.
- The visual block supports three output types: local video asset, 3D/avatar gesture placeholder by `gestureKey`, and text/pictogram fallback.
- Microphone input currently uses demo speech mode in `src/lib/speechInputService.ts`. It requests microphone permission when available, does not persist spoken text, and does not send audio to a backend.

### Add a new phrase

Add an item to `translationPhrases`:

```ts
{
  id: 'ru-example',
  language: 'ru',
  text: 'Новая фраза.',
  category: 'Голосование',
  gestureKey: 'mark_ballot',
}
```

Use the same `gestureKey` for Russian and Kazakh equivalents when they should resolve to the same visual gesture.

### Add a video gesture asset

1. Place the video file in the app assets folder.
2. Import it with `require(...)` or assign the numeric asset module to `videoAsset`.
3. Keep `gestureKey` if the same phrase should also be searchable by gesture metadata.

Current limitation: no production speech-to-text engine is connected. Real STT should be added as an explicit service implementation before enabling network transcription, so the app keeps privacy and offline behavior clear.
