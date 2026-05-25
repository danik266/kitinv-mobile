export type TranslationLanguage = 'ru' | 'kz';

export type PhraseCategory =
  | 'Приветствие'
  | 'Документы'
  | 'Голосование'
  | 'Правила'
  | 'Доступность'
  | 'Навигация';

export type GestureKey =
  | 'greeting_hello'
  | 'welcome_polling_station'
  | 'show_id_document'
  | 'ask_full_name'
  | 'sign_voter_list'
  | 'receive_ballot'
  | 'voting_booth_right'
  | 'voting_booth_left'
  | 'put_ballot_in_box'
  | 'voting_is_secret'
  | 'mark_ballot'
  | 'fill_ballot_independently'
  | 'ballot_mistake_contact_chair'
  | 'no_photo_video'
  | 'no_campaigning'
  | 'need_help'
  | 'accessibility_available'
  | 'companion_can_help'
  | 'convenient_format'
  | 'thank_you';

export interface TranslationPhrase {
  id: string;
  language: TranslationLanguage;
  text: string;
  category: PhraseCategory;
  gestureKey?: GestureKey;
  videoAsset?: number;
}

export const phraseCategories: PhraseCategory[] = [
  'Приветствие',
  'Документы',
  'Голосование',
  'Правила',
  'Доступность',
  'Навигация',
];

export const translationPhrases: TranslationPhrase[] = [
  {
    id: 'ru-welcome-polling-station',
    language: 'ru',
    text: 'Добро пожаловать на избирательный участок.',
    category: 'Приветствие',
    gestureKey: 'welcome_polling_station',
  },
  {
    id: 'ru-hello',
    language: 'ru',
    text: 'Здравствуйте.',
    category: 'Приветствие',
    gestureKey: 'greeting_hello',
  },
  {
    id: 'ru-show-id-document',
    language: 'ru',
    text: 'Предъявите, пожалуйста, документ, удостоверяющий личность.',
    category: 'Документы',
    gestureKey: 'show_id_document',
  },
  {
    id: 'ru-thank-you',
    language: 'ru',
    text: 'Благодарим за участие в голосовании.',
    category: 'Приветствие',
    gestureKey: 'thank_you',
  },
  {
    id: 'ru-ask-full-name',
    language: 'ru',
    text: 'Ваша фамилия, имя, отчество?',
    category: 'Документы',
    gestureKey: 'ask_full_name',
  },
  {
    id: 'ru-sign-voter-list',
    language: 'ru',
    text: 'Пожалуйста, распишитесь в списке избирателей.',
    category: 'Документы',
    gestureKey: 'sign_voter_list',
  },
  {
    id: 'ru-receive-ballot',
    language: 'ru',
    text: 'Получите ваш избирательный бюллетень.',
    category: 'Голосование',
    gestureKey: 'receive_ballot',
  },
  {
    id: 'ru-voting-booth-right',
    language: 'ru',
    text: 'Кабина для голосования находится справа.',
    category: 'Навигация',
    gestureKey: 'voting_booth_right',
  },
  {
    id: 'ru-voting-booth-left',
    language: 'ru',
    text: 'Кабина для голосования находится слева.',
    category: 'Навигация',
    gestureKey: 'voting_booth_left',
  },
  {
    id: 'ru-put-ballot-in-box',
    language: 'ru',
    text: 'После заполнения бюллетеня опустите его в урну для голосования.',
    category: 'Голосование',
    gestureKey: 'put_ballot_in_box',
  },
  {
    id: 'ru-follow-rules',
    language: 'ru',
    text: 'Просим соблюдать установленный порядок на участке.',
    category: 'Правила',
  },
  {
    id: 'ru-voting-is-secret',
    language: 'ru',
    text: 'Голосование является тайным.',
    category: 'Правила',
    gestureKey: 'voting_is_secret',
  },
  {
    id: 'ru-mark-ballot',
    language: 'ru',
    text: 'В бюллетене необходимо поставить любую отметку напротив выбранного кандидата или партии.',
    category: 'Голосование',
    gestureKey: 'mark_ballot',
  },
  {
    id: 'ru-fill-ballot-independently',
    language: 'ru',
    text: 'Заполнять бюллетень следует самостоятельно.',
    category: 'Правила',
    gestureKey: 'fill_ballot_independently',
  },
  {
    id: 'ru-ballot-mistake-contact-chair',
    language: 'ru',
    text: 'Если вы допустили ошибку при заполнении бюллетеня, обратитесь к председателю комиссии.',
    category: 'Голосование',
    gestureKey: 'ballot_mistake_contact_chair',
  },
  {
    id: 'ru-no-photo-video',
    language: 'ru',
    text: 'Фото- и видеосъемка заполненного бюллетеня не допускается.',
    category: 'Правила',
    gestureKey: 'no_photo_video',
  },
  {
    id: 'ru-no-campaigning',
    language: 'ru',
    text: 'Агитация в помещении для голосования запрещена.',
    category: 'Правила',
    gestureKey: 'no_campaigning',
  },
  {
    id: 'ru-need-help',
    language: 'ru',
    text: 'Нужна ли вам помощь при передвижении или получении информации?',
    category: 'Доступность',
    gestureKey: 'need_help',
  },
  {
    id: 'ru-accessibility-available',
    language: 'ru',
    text: 'Для вашего удобства участок оборудован средствами доступности.',
    category: 'Доступность',
    gestureKey: 'accessibility_available',
  },
  {
    id: 'ru-companion-can-help',
    language: 'ru',
    text: 'При необходимости вам может помочь сопровождающее лицо.',
    category: 'Доступность',
    gestureKey: 'companion_can_help',
  },
  {
    id: 'ru-convenient-format',
    language: 'ru',
    text: 'Мы можем предоставить информацию в удобном для вас формате.',
    category: 'Доступность',
    gestureKey: 'convenient_format',
  },
  {
    id: 'ru-help-required',
    language: 'ru',
    text: 'Пожалуйста, сообщите, если вам требуется помощь.',
    category: 'Доступность',
    gestureKey: 'need_help',
  },
  {
    id: 'kz-welcome-polling-station',
    language: 'kz',
    text: 'Сайлау учаскесіне қош келдіңіз.',
    category: 'Приветствие',
    gestureKey: 'welcome_polling_station',
  },
  {
    id: 'kz-hello',
    language: 'kz',
    text: 'Сәлеметсіз бе.',
    category: 'Приветствие',
    gestureKey: 'greeting_hello',
  },
  {
    id: 'kz-show-id-document',
    language: 'kz',
    text: 'Жеке басын куәландыратын құжатты көрсетіңіз.',
    category: 'Документы',
    gestureKey: 'show_id_document',
  },
  {
    id: 'kz-thank-you',
    language: 'kz',
    text: 'Дауыс беруге қатысқаныңыз үшін алғыс айтамыз.',
    category: 'Приветствие',
    gestureKey: 'thank_you',
  },
  {
    id: 'kz-ask-full-name',
    language: 'kz',
    text: 'Сіздің тегіңіз, атыңыз, әкеңіздің аты?',
    category: 'Документы',
    gestureKey: 'ask_full_name',
  },
  {
    id: 'kz-sign-voter-list',
    language: 'kz',
    text: 'Сайлаушылар тізіміне қол қойыңыз.',
    category: 'Документы',
    gestureKey: 'sign_voter_list',
  },
  {
    id: 'kz-receive-ballot',
    language: 'kz',
    text: 'Бюллетеньді алыңыз.',
    category: 'Голосование',
    gestureKey: 'receive_ballot',
  },
  {
    id: 'kz-voting-booth-right',
    language: 'kz',
    text: 'Дауыс беру кабинасы оң жақта орналасқан.',
    category: 'Навигация',
    gestureKey: 'voting_booth_right',
  },
  {
    id: 'kz-voting-booth-left',
    language: 'kz',
    text: 'Дауыс беру кабинасы сол жақта орналасқан.',
    category: 'Навигация',
    gestureKey: 'voting_booth_left',
  },
  {
    id: 'kz-put-ballot-in-box',
    language: 'kz',
    text: 'Бюллетеньді толтырғаннан кейін оны дауыс беру жәшігіне салыңыз.',
    category: 'Голосование',
    gestureKey: 'put_ballot_in_box',
  },
  {
    id: 'kz-follow-rules',
    language: 'kz',
    text: 'Учаскеде белгіленген тәртіпті сақтауды сұраймыз.',
    category: 'Правила',
  },
  {
    id: 'kz-voting-is-secret',
    language: 'kz',
    text: 'Дауыс беру құпия болып табылады.',
    category: 'Правила',
    gestureKey: 'voting_is_secret',
  },
  {
    id: 'kz-mark-ballot',
    language: 'kz',
    text: 'Бюллетеньде таңдалған кандидатқа немесе партияға қарсы кез келген белгі қою керек.',
    category: 'Голосование',
    gestureKey: 'mark_ballot',
  },
  {
    id: 'kz-fill-ballot-independently',
    language: 'kz',
    text: 'Бюллетеньді өзіңіз толтырыңыз.',
    category: 'Правила',
    gestureKey: 'fill_ballot_independently',
  },
  {
    id: 'kz-ballot-mistake-contact-chair',
    language: 'kz',
    text: 'Егер сіз бюллетеньді толтыру кезінде қате жіберген болсаңыз, комиссия төрағасына хабарласыңыз.',
    category: 'Голосование',
    gestureKey: 'ballot_mistake_contact_chair',
  },
  {
    id: 'kz-no-photo-video',
    language: 'kz',
    text: 'Толтырылған бюллетеньді фото және бейнетүсіруге жол берілмейді.',
    category: 'Правила',
    gestureKey: 'no_photo_video',
  },
  {
    id: 'kz-no-campaigning',
    language: 'kz',
    text: 'Дауыс беру бөлмесінде үгіт жүргізуге тыйым салынады.',
    category: 'Правила',
    gestureKey: 'no_campaigning',
  },
  {
    id: 'kz-need-help',
    language: 'kz',
    text: 'Сізге қозғалу немесе ақпарат алу кезінде көмек қажет пе?',
    category: 'Доступность',
    gestureKey: 'need_help',
  },
  {
    id: 'kz-accessibility-available',
    language: 'kz',
    text: 'Сізге ыңғайлы болу үшін учаске қолжетімділік құралдарымен жабдықталған.',
    category: 'Доступность',
    gestureKey: 'accessibility_available',
  },
  {
    id: 'kz-companion-can-help',
    language: 'kz',
    text: 'Қажет болса, еріп жүретін адам сізге көмектесе алады.',
    category: 'Доступность',
    gestureKey: 'companion_can_help',
  },
  {
    id: 'kz-convenient-format',
    language: 'kz',
    text: 'Біз сізге ыңғайлы форматта ақпарат бере аламыз.',
    category: 'Доступность',
    gestureKey: 'convenient_format',
  },
  {
    id: 'kz-help-required',
    language: 'kz',
    text: 'Сізге көмек қажет болса, хабарлаңыз.',
    category: 'Доступность',
    gestureKey: 'need_help',
  },
];
