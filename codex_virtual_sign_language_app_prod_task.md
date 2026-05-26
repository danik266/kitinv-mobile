# Production Task: Virtual Sign Language Interpreter Mobile App

## Context

Project: **mobile application “Virtual Sign Language Interpreter for voters with hearing disabilities”**.

The application is already partially implemented in **React Native**.  
Your task is to analyze the current codebase and complete the app into a production-ready version according to this specification.

Do not rewrite the entire project unless it is necessary.  
Preserve useful existing functionality, improve architecture, fix bugs, and complete missing features.

---

## Main Goal

Build a mobile application that helps voters with hearing disabilities understand speech and instructions at a polling station through:

- text;
- visual prompts;
- prepared phrase library;
- sign language videos;
- animated/3D sign language avatar if already available or architecturally possible;
- offline access to core phrases and instructions.

The application must support **Russian** and **Kazakh**.

---

## Core User Scenarios

### Scenario 1: Election commission member speaks

1. User opens speech recognition.
2. App listens through the microphone.
3. App displays recognized text in real time.
4. App suggests visual/sign translation.
5. If the phrase matches a prepared phrase, app opens the prepared translation.
6. If no match is found, app shows the recognized text and fallback visual prompt.

### Scenario 2: Quick phrase translation

1. Commission member opens the phrase library.
2. Selects a common phrase.
3. App shows the phrase in large readable text.
4. App opens video/sign/visual translation.
5. User can quickly return to the phrase list.

### Scenario 3: Voter needs instructions

1. User opens voting instructions.
2. App shows step-by-step visual instructions.
3. User can switch between Russian and Kazakh.
4. User can use large text and high contrast mode.

---

## Required Screens

Implement or complete the following screens:

- `HomeScreen`
- `SpeechScreen`
- `PhrasesScreen`
- `PhraseDetailsScreen`
- `VotingInstructionsScreen`
- `NavigationMapScreen`
- `SettingsScreen`
- `AdminPhrasesScreen`
- `StatisticsScreen`
- `AboutScreen`

---

## Home Screen Requirements

The home screen must contain large accessible buttons:

- Recognize speech
- Prepared phrases
- Voting instructions
- Polling station navigation
- Settings
- Admin/dev mode

Also include:

- language switcher: Russian / Kazakh;
- high contrast mode switcher;
- clear visual layout;
- large readable UI.

---

## Speech Recognition

Implement or complete a speech recognition module.

Requirements:

- microphone permission request on iOS and Android;
- start listening;
- stop listening;
- real-time recognized text display;
- Russian language support;
- Kazakh language support;
- states:
  - `idle`
  - `listening`
  - `processing`
  - `error`
- visual recording indicator;
- error message if microphone permission is denied;
- fallback message if speech recognition is unavailable;
- no saving of personal conversations;
- no logging of sensitive recognized text.

If full offline speech recognition is not currently realistic, create a proper service architecture:

- `SpeechRecognitionService`
- adapter/interface for real implementation;
- mock/fallback implementation;
- clear TODO comments only where an external model/API is required.

---

## Text to Sign Language / Visual Translation

Implement or complete a translation module.

Requirements:

- if phrase has video, show sign language video;
- if phrase has animated/3D avatar data, render avatar;
- if neither exists, show large text and visual prompt fallback;
- show currently translated phrase clearly;
- handle loading state;
- handle error state;
- handle missing media state.

Suggested architecture:

- `TranslationService`
- `AvatarRenderer`
- `VideoSignRenderer`
- `VisualFallbackRenderer`
- `MediaService`

---

## Prepared Phrase Library

The app must include a local phrase library.

Requirements:

- Russian phrases;
- Kazakh phrases;
- categories;
- search;
- quick translate button;
- phrase details screen;
- favorites;
- local favorite storage;
- ability to open phrase and start video/sign/visual translation.

### Categories

- Greeting voters
- Voting procedure explanation
- Working with people with disabilities
- Instructions and prompts

---

## Seed Phrase Database

Use these phrases as the base local seed data.

### Russian: Greeting voters

- Добро пожаловать на избирательный участок.
- Здравствуйте.
- Предъявите, пожалуйста, документ, удостоверяющий личность.
- Благодарим за участие в голосовании.
- Ваша фамилия, имя, отчество?
- Пожалуйста, распишитесь в списке избирателей.
- Получите ваш избирательный бюллетень.
- Кабина для голосования находится справа.
- Кабина для голосования находится слева.
- После заполнения бюллетеня опустите его в урну для голосования.
- Просим соблюдать установленный порядок на участке.

### Russian: Voting procedure explanation

- Голосование является тайным.
- В бюллетене необходимо поставить любую отметку напротив выбранного кандидата или партии.
- Заполнять бюллетень следует самостоятельно.
- Если вы допустили ошибку при заполнении бюллетеня, обратитесь к председателю комиссии.
- Фото- и видеосъемка заполненного бюллетеня не допускается.
- Агитация в помещении для голосования запрещена.

### Russian: Working with people with disabilities

- Нужна ли вам помощь при передвижении или получении информации?
- Для вашего удобства участок оборудован средствами доступности.
- При необходимости вам может помочь сопровождающее лицо.
- Мы можем предоставить информацию в удобном для вас формате.
- Пожалуйста, сообщите, если вам требуется помощь.

### Kazakh: Greeting voters

- Сайлау учаскесіне қош келдіңіз.
- Сәлеметсіз бе.
- Жеке басын куәландыратын құжатты көрсетіңіз.
- Дауыс беруге қатысқаныңыз үшін алғыс айтамыз.
- Сіздің тегіңіз, атыңыз, әкеңіздің аты?
- Сайлаушылар тізіміне қол қойыңыз.
- Бюллетеньді алыңыз.
- Дауыс беру кабинасы оң жақта орналасқан.
- Дауыс беру кабинасы сол жақта орналасқан.
- Бюллетеньді толтырғаннан кейін оны дауыс беру жәшігіне салыңыз.
- Учаскеде белгіленген тәртіпті сақтауды сұраймыз.

### Kazakh: Voting procedure explanation

- Дауыс беру құпия болып табылады.
- Бюллетеньде таңдалған кандидатқа немесе партияға қарсы кез келген белгі қою керек.
- Бюллетеньді өзіңіз толтырыңыз.
- Егер сіз бюллетеньді толтыру кезінде қате жіберген болсаңыз, комиссия төрағасына хабарласыңыз.
- Толтырылған бюллетеньді фото және бейнетүсіруге жол берілмейді.
- Дауыс беру бөлмесінде үгіт жүргізуге тыйым салынады.

### Kazakh: Working with people with disabilities

- Сізге қозғалу немесе ақпарат алу кезінде көмек қажет пе?
- Сізге ыңғайлы болу үшін учаске қолжетімділік құралдарымен жабдықталған.
- Қажет болса, еріп жүретін адам сізге көмектесе алады.
- Біз сізге ыңғайлы форматта ақпарат бере аламыз.
- Сізге көмек қажет болса, хабарлаңыз.

---

## Offline Mode

The application must work without internet for core functionality.

Requirements:

- local phrase database;
- local phrase categories;
- local settings storage;
- local favorites storage;
- local admin-added phrases;
- local statistics;
- fallback when video/sign media is unavailable;
- architecture for future sync when internet connection appears.

Suggested architecture:

- `PhraseRepository`
- `LocalStorageService`
- `SyncService`
- `MediaService`
- `SettingsRepository`
- `StatisticsService`

---

## Interface Languages

Implement app localization.

Languages:

- Russian
- Kazakh

Requirements:

- all main buttons must be translated;
- all errors must be translated;
- all empty states must be translated;
- all settings labels must be translated;
- selected language must persist locally.

Suggested structure:

```text
src/i18n/ru.ts
src/i18n/kk.ts
src/i18n/index.ts
src/hooks/useTranslation.ts
src/features/settings/languageStore.ts
```

---

## Accessibility Requirements

The app is for users with hearing disabilities, so UI must be visual and accessible.

Requirements:

- large buttons;
- large readable text;
- high contrast mode;
- clear icons;
- visual notifications instead of sound-only notifications;
- minimal complex text;
- clear screen states;
- safe area support;
- readable spacing;
- no critical action should rely only on sound;
- support dynamic text size if possible;
- all important actions should have visual feedback.

---

## Polling Station Visual Navigation

Implement a visual navigation screen.

Requirements:

- universal polling station map/mock layout;
- visual zones/cards:
  - entrance;
  - registration desk;
  - voting booth;
  - ballot box;
  - help point;
  - exit;
- step-by-step visual instruction;
- language switching;
- understandable even without long text.

If no real polling station scheme is available, create a replaceable mock scheme.

---

## Voting Instructions

Implement a voting instruction screen.

Requirements:

- step-by-step voting process;
- visual cards;
- Russian and Kazakh text;
- large readable text;
- simple wording;
- high contrast support.

Suggested steps:

1. Enter the polling station.
2. Show identity document.
3. Sign the voter list.
4. Receive ballot.
5. Go to voting booth.
6. Fill ballot privately.
7. Put ballot into ballot box.
8. Exit polling station.

---

## Admin / Dev Mode

If backend/admin panel is not available yet, implement local admin/dev mode inside the app.

Requirements:

- list all phrases;
- add new phrase;
- edit phrase;
- delete user-created phrase;
- select language;
- select category;
- set `mediaId` or `videoPath`;
- save locally;
- architecture must allow future backend API integration.

Suggested structure:

- `AdminPhrasesScreen`
- `PhraseEditorForm`
- `AdminPhraseRepository`
- `SyncService`

---

## Local Statistics

Add local usage statistics.

Track:

- how many times speech recognition was started;
- most used phrases;
- selected language usage;
- how many times voting instructions were opened;
- how many times navigation map was opened.

Important:

- do not save personal conversations;
- do not save full recognized speech history;
- statistics must not include sensitive personal data.

---

## Privacy and Security

Requirements:

- do not save personal conversations;
- do not log sensitive recognized speech;
- do not send speech/text to server directly from UI;
- all potential API calls must go through service layer;
- handle microphone permissions safely;
- protect local data where possible;
- keep architecture ready for secure sync later.

---

## UI / UX Quality

Make the app feel production-ready, not like a demo.

Requirements:

- consistent design system;
- reusable components;
- clean typography;
- good spacing;
- adaptive layout;
- support small and large screens;
- loading states;
- empty states;
- error states;
- safe area support;
- polished cards and buttons;
- clear icons;
- no broken screens;
- no placeholder garbage text;
- no unfinished visible UI.

---

## Suggested Folder Structure

Refactor toward this structure if compatible with the existing project:

```text
src/
  app/
  screens/
  components/
  features/
    speech/
    phrases/
    translation/
    navigation-map/
    settings/
    admin/
    statistics/
  services/
    speech/
    storage/
    sync/
    media/
  repositories/
  data/
  i18n/
  theme/
  hooks/
  utils/
  types/
```

---

## Production Cleanup

Before finishing:

- remove dead code;
- remove unnecessary `console.log`;
- keep only dev-safe logs if needed;
- fix TypeScript errors;
- fix lint errors;
- check imports;
- check navigation types;
- check Android permissions;
- check iOS permissions;
- check assets;
- check package dependencies;
- check build scripts;
- make sure app starts successfully.

---

## Testing

Add basic tests if the project already supports testing.

Minimum logic to test:

- phrase repository;
- phrase search;
- language switching;
- favorites persistence;
- statistics service;
- admin phrase creation.

If no test infrastructure exists, add a simple structure for future tests and document how to run them.

---

## Documentation

Add or update `README.md`.

README must explain:

- what the app is;
- how to install dependencies;
- how to run the app;
- how to run Android;
- how to run iOS;
- how to add a new phrase;
- how to add sign language video;
- how speech recognition is structured;
- how offline mode works;
- how future backend sync can be connected;
- current limitations.

---

## Final Codex Behavior

Do not ask unnecessary questions.

First analyze the existing project, then make changes.

If some feature is impossible without real media, external model, backend, or API:

- implement the architecture;
- add a clean fallback;
- document what must be connected later.

Do not delete useful existing functionality.

Do not break the current app.

After implementation, run available checks:

- TypeScript check;
- lint;
- tests, if available;
- app start/build check if possible.

At the end, provide a short report:

- what was added;
- what was changed;
- what files were modified;
- what still needs real external assets/API;
- how to run the project.
