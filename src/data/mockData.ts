export const PLACES = [

  { id: '1', city: 'Алматы', name: 'SAMGA — Главный корпус', address: 'ул. Сатпаева, 86', lat: 43.2337333, lng: 76.8827229, feat: 'Пандус, Лифт, Широкие двери' },
  { id: '2', city: 'Алматы', name: 'Общежитие SAMGA', address: 'ул. Тургута Озала, 260', lat: 43.2330500, lng: 76.8832800, feat: 'Пандус, Адаптированные комнаты' },
  { id: '3', city: 'Алматы', name: 'Метро «Сайран»', address: 'пр. Абая / ул. Тургута Озала', lat: 43.2367500, lng: 76.8774500, feat: 'Лифт, Пандус, Тактильная плитка' },
  { id: '4', city: 'Алматы', name: 'Библиотека колледжа', address: 'ул. Сатпаева, 86, 2 этаж', lat: 43.2338000, lng: 76.8828600, feat: 'Лифт, Кнопка вызова' },
  { id: '5', city: 'Алматы', name: 'Столовая SAMGA', address: 'ул. Сатпаева, 86, 1 этаж', lat: 43.2336200, lng: 76.8826100, feat: 'Пандус, Пониженные стойки' },
  { id: '6', city: 'Алматы', name: 'Поликлиника №7', address: 'ул. Бухар Жырау, 14', lat: 43.2333180, lng: 76.9251723, feat: 'Пандус, Лифт, Кнопка вызова' },
  { id: '7', city: 'Алматы', name: 'ТРЦ «ADK»', address: 'ул. Сатпаева, 90', lat: 43.2328035, lng: 76.8790273, feat: 'Пандус, Широкие двери, Лифт' },
  { id: '8', city: 'Алматы', name: 'Парк им. Ганди', address: 'парк им. Махатмы Ганди', lat: 43.2437532, lng: 76.8964258, feat: 'Ровные дорожки, Скамейки' },
  
  // Астана
  { id: '9', city: 'Астана', name: 'Политехнический колледж г. Астана', address: 'ул. Бейбитшилик, 39', lat: 51.1777488, lng: 71.4175010, feat: 'Пандус, Лифт, Широкие двери' },
  { id: '10', city: 'Астана', name: 'Общежитие колледжа', address: 'ул. Бейбитшилик, 41', lat: 51.1783135, lng: 71.4175896, feat: 'Пандус, Адаптированные комнаты' },
  { id: '11', city: 'Астана', name: 'ТРЦ «Keruen»', address: 'ул. Достык, 9', lat: 51.1277750, lng: 71.4253034, feat: 'Лифт, Пандус, Тактильная плитка' },
  { id: '12', city: 'Астана', name: 'Поликлиника №4', address: 'пр. Республики, 50', lat: 51.1805586, lng: 71.4236614, feat: 'Пандус, Лифт, Кнопка вызова' },
  
  // Павлодар
  { id: '13', city: 'Павлодар', name: 'Колледж Инноваций Пвл', address: 'ул. Ломова, 38', lat: 52.2642090, lng: 76.9508111, feat: 'Пандус, Лифт' },
  { id: '14', city: 'Павлодар', name: 'ТРЦ «Batyr Mall»', address: 'ул. Камзина, 67/1', lat: 52.2750475, lng: 76.9902949, feat: 'Широкие двери, Лифт, Пандус' },

  // Семей
  { id: '15', city: 'Семей', name: 'Колледж Бизнеса Семей', address: 'ул. Абая, 94', lat: 50.4066854, lng: 80.2445064, feat: 'Пандус, Широкие двери' },
  { id: '16', city: 'Семей', name: 'Центральная поликлиника', address: 'ул. Кабанбай батыра, 40', lat: 50.4177057, lng: 80.2558122, feat: 'Лифт, Кнопка вызова' },

];

export const DISCOUNTS = [
  { 
    id: '1', 
    city: 'Алматы',
    title: 'Социальная скидка 10%', 
    company: 'Аптека «Биосфера»', 
    percent: 10, 
    category: 'health', 
    address: 'ул. Тургута Озала, 200', 
    hours: '08:00 - 22:00',
    who: 'Инвалиды 1, 2 группы',
    icon: 'pills', 
    lat: 43.2340, 
    lng: 76.9440,
    description: 'Скидка предоставляется на все лекарственные препараты при предъявлении удостоверения.'
  },
  { 
    id: '2', 
    city: 'Алматы',
    title: 'Льготные лекарства 15%', 
    company: 'Еврофарма', 
    percent: 15, 
    category: 'health', 
    address: 'пр. Абая, 120', 
    hours: '09:00 - 21:00',
    who: 'Инвалиды всех групп',
    icon: 'cross', 
    lat: 43.2390, 
    lng: 76.9470,
    description: 'Специальная цена на жизненно важные медикаменты для жителей Казахстана.'
  },
  { 
    id: '3', 
    city: 'Алматы',
    title: 'Продуктовая корзина -5%', 
    company: 'Супермаркет Small', 
    percent: 5, 
    category: 'food', 
    address: 'ул. Жандосова, 55', 
    hours: '08:00 - 23:00',
    who: 'Инвалиды 1 группы и дети-инвалиды',
    icon: 'cart', 
    lat: 43.2320, 
    lng: 76.9500,
    description: 'Скидка действует на социально значимые товары (хлеб, молоко, крупы).'
  },
  { 
    id: '4', 
    city: 'Алматы',
    title: 'Скидка на диагностику 20%', 
    company: 'Медицинский центр «Мир»', 
    percent: 20, 
    category: 'health', 
    address: 'ул. Сатпаева, 86', 
    hours: '08:00 - 18:00',
    who: 'Инвалиды 1, 2, 3 группы',
    icon: 'heart', 
    lat: 43.2350, 
    lng: 76.9450,
    description: 'Скидка на МРТ, КТ и анализы. Требуется предварительная запись.'
  },
  { 
    id: '5', 
    city: 'Астана',
    title: 'Социальная аптека -12%', 
    company: 'Аптека «Цветная»', 
    percent: 12, 
    category: 'health', 
    address: 'пр. Республики, 24', 
    hours: '08:00 - 22:00',
    who: 'Инвалиды 1, 2 группы',
    icon: 'pills', 
    lat: 51.1660, 
    lng: 71.4250,
    description: 'Скидка предоставляется на все лекарственные препараты при предъявлении удостоверения.'
  },
  { 
    id: '6', 
    city: 'Астана',
    title: 'Продукты для всех -7%', 
    company: 'Магнум', 
    percent: 7, 
    category: 'food', 
    address: 'ул. Валиханова, 20', 
    hours: 'Круглосуточно',
    who: 'Инвалиды всех групп',
    icon: 'cart', 
    lat: 51.1600, 
    lng: 71.4300,
    description: 'Скидка действует на социально значимые товары.'
  },
  { 
    id: '7', 
    city: 'Павлодар',
    title: 'Льготные лекарства -10%', 
    company: 'Биосфера Павлодар', 
    percent: 10, 
    category: 'health', 
    address: 'ул. Кутузова, 12', 
    hours: '08:00 - 20:00',
    who: 'Инвалиды 1, 2 группы',
    icon: 'pills', 
    lat: 52.2800, 
    lng: 76.9600,
    description: 'Скидка на медикаменты по рецепту.'
  },
  { 
    id: '8', 
    city: 'Семей',
    title: 'Продукты со скидкой -5%', 
    company: 'Светофор', 
    percent: 5, 
    category: 'food', 
    address: 'ул. Би Боранбая, 80', 
    hours: '09:00 - 21:00',
    who: 'Инвалиды всех групп',
    icon: 'cart', 
    lat: 50.4100, 
    lng: 80.2500,
    description: 'Скидка на товары первой необходимости.'
  },
];

export const ADVANCED_COURSES = [
  { 
    id: '1', category: 'it', title: 'Python Basics', desc: 'variables, loops, functions, OOP, mini projects', duration: '3 мес', badge: 'popular' as const, adaptations: ["vision","hearing","motor"], cover: '/images/courses/course_1.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Основы',
    lessons: [
      {
        id: 'l1',
        title: 'Variables'
      },
      {
        id: 'l2',
        title: 'Data Types'
      },
      {
        id: 'l3',
        title: 'Operators'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Управляющие конструкции',
    lessons: [
      {
        id: 'l4',
        title: 'If/Else'
      },
      {
        id: 'l5',
        title: 'For Loops'
      },
      {
        id: 'l6',
        title: 'While Loops'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Функции и структуры',
    lessons: [
      {
        id: 'l7',
        title: 'Functions'
      },
      {
        id: 'l8',
        title: 'Lists & Tuples'
      },
      {
        id: 'l9',
        title: 'Dictionaries'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Продвинутые темы',
    lessons: [
      {
        id: 'l10',
        title: 'OOP Basics'
      },
      {
        id: 'l11',
        title: 'Classes'
      },
      {
        id: 'l12',
        title: 'Inheritance'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Финальный проект',
    lessons: [
      {
        id: 'l13',
        title: 'File Handling'
      },
      {
        id: 'l14',
        title: 'API Requests'
      },
      {
        id: 'l15',
        title: 'Mini Project'
      }
    ]
  }
]
  },
  { 
    id: '2', category: 'it', title: 'Web Development', desc: 'HTML, CSS, JS, React basics', duration: '4 мес', badge: 'new' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_2.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Вёрстка (HTML)',
    lessons: [
      {
        id: 'l1',
        title: 'HTML Basics'
      },
      {
        id: 'l2',
        title: 'Forms & Inputs'
      },
      {
        id: 'l3',
        title: 'Semantic Tags'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Стилизация (CSS)',
    lessons: [
      {
        id: 'l4',
        title: 'CSS Basics'
      },
      {
        id: 'l5',
        title: 'Flexbox'
      },
      {
        id: 'l6',
        title: 'Grid Layout'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Основы JS',
    lessons: [
      {
        id: 'l7',
        title: 'JS Variables'
      },
      {
        id: 'l8',
        title: 'DOM Manipulation'
      },
      {
        id: 'l9',
        title: 'Events'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Продвинутый JS',
    lessons: [
      {
        id: 'l10',
        title: 'Promises'
      },
      {
        id: 'l11',
        title: 'Async/Await'
      },
      {
        id: 'l12',
        title: 'Fetch API'
      }
    ]
  },
  {
    id: 'm5',
    title: 'React Basics',
    lessons: [
      {
        id: 'l13',
        title: 'Components'
      },
      {
        id: 'l14',
        title: 'State & Props'
      },
      {
        id: 'l15',
        title: 'Hooks'
      }
    ]
  }
]
  },
  { 
    id: '3', category: 'it', title: 'Database & SQL', desc: 'SELECT, JOIN, SQLite, PostgreSQL', duration: '2 мес', badge: 'free' as const, adaptations: ["vision","cognitive"], cover: '/images/courses/course_3.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'SQL Основы',
    lessons: [
      {
        id: 'l1',
        title: 'SELECT'
      },
      {
        id: 'l2',
        title: 'WHERE Clause'
      },
      {
        id: 'l3',
        title: 'ORDER BY'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Агрегация данных',
    lessons: [
      {
        id: 'l4',
        title: 'GROUP BY'
      },
      {
        id: 'l5',
        title: 'HAVING'
      },
      {
        id: 'l6',
        title: 'COUNT & SUM'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Связи таблиц',
    lessons: [
      {
        id: 'l7',
        title: 'INNER JOIN'
      },
      {
        id: 'l8',
        title: 'LEFT/RIGHT JOIN'
      },
      {
        id: 'l9',
        title: 'Subqueries'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Проектирование БД',
    lessons: [
      {
        id: 'l10',
        title: 'Normalization'
      },
      {
        id: 'l11',
        title: 'Primary/Foreign Keys'
      },
      {
        id: 'l12',
        title: 'Indexes'
      }
    ]
  },
  {
    id: 'm5',
    title: 'СУБД',
    lessons: [
      {
        id: 'l13',
        title: 'SQLite Basics'
      },
      {
        id: 'l14',
        title: 'PostgreSQL Features'
      },
      {
        id: 'l15',
        title: 'Transactions'
      }
    ]
  }
]
  },
  { 
    id: '4', category: 'it', title: 'AI Fundamentals', desc: 'что такое ML, classification, neural networks, AI ethics, TensorFlow basics', duration: '6 мес', badge: 'popular' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_4.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Основы ИИ',
    lessons: [
      {
        id: 'l1',
        title: 'Что такое ML'
      },
      {
        id: 'l2',
        title: 'Supervised Learning'
      },
      {
        id: 'l3',
        title: 'Unsupervised Learning'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Классические алгоритмы',
    lessons: [
      {
        id: 'l4',
        title: 'Linear Regression'
      },
      {
        id: 'l5',
        title: 'Logistic Regression'
      },
      {
        id: 'l6',
        title: 'Decision Trees'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Глубокое обучение',
    lessons: [
      {
        id: 'l7',
        title: 'Neural Networks'
      },
      {
        id: 'l8',
        title: 'Activation Functions'
      },
      {
        id: 'l9',
        title: 'Backpropagation'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Компьютерное зрение',
    lessons: [
      {
        id: 'l10',
        title: 'CNN Basics'
      },
      {
        id: 'l11',
        title: 'Image Classification'
      },
      {
        id: 'l12',
        title: 'Object Detection'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Практика и Этика',
    lessons: [
      {
        id: 'l13',
        title: 'TensorFlow Intro'
      },
      {
        id: 'l14',
        title: 'Keras Models'
      },
      {
        id: 'l15',
        title: 'AI Ethics & Bias'
      }
    ]
  }
]
  },
  { 
    id: '5', category: 'tourism', title: 'Tourism Management', desc: 'виды туризма, клиентский сервис, travel planning', duration: '3 мес', badge: 'new' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_5.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Введение в туризм',
    lessons: [
      {
        id: 'l1',
        title: 'Виды туризма'
      },
      {
        id: 'l2',
        title: 'Туристический рынок'
      },
      {
        id: 'l3',
        title: 'Правовые основы'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Организация туров',
    lessons: [
      {
        id: 'l4',
        title: 'Travel planning'
      },
      {
        id: 'l5',
        title: 'Бронирование билетов'
      },
      {
        id: 'l6',
        title: 'Визовые вопросы'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Работа с отелями',
    lessons: [
      {
        id: 'l7',
        title: 'Типы размещения'
      },
      {
        id: 'l8',
        title: 'Системы питания'
      },
      {
        id: 'l9',
        title: 'Трансферы'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Менеджмент',
    lessons: [
      {
        id: 'l10',
        title: 'Клиентский сервис'
      },
      {
        id: 'l11',
        title: 'Разрешение конфликтов'
      },
      {
        id: 'l12',
        title: 'Продажи в туризме'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Маркетинг',
    lessons: [
      {
        id: 'l13',
        title: 'Продвижение туров'
      },
      {
        id: 'l14',
        title: 'Соцсети'
      },
      {
        id: 'l15',
        title: 'Лояльность клиентов'
      }
    ]
  }
]
  },
  { 
    id: '6', category: 'tourism', title: 'AI Travel Assistant', desc: 'создают туры, AI предлагает маршруты, AI считает бюджет, AI строит itinerary', duration: '4 мес', badge: 'popular' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_6.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Основы AI в туризме',
    lessons: [
      {
        id: 'l1',
        title: 'Создание туров с AI'
      },
      {
        id: 'l2',
        title: 'Что такое Travel Tech'
      },
      {
        id: 'l3',
        title: 'Тренды рынка'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Инструменты',
    lessons: [
      {
        id: 'l4',
        title: 'AI маршруты'
      },
      {
        id: 'l5',
        title: 'Генерация идей'
      },
      {
        id: 'l6',
        title: 'ChatGPT для гидов'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Финансы и логистика',
    lessons: [
      {
        id: 'l7',
        title: 'AI считает бюджет'
      },
      {
        id: 'l8',
        title: 'Оптимизация затрат'
      },
      {
        id: 'l9',
        title: 'Динамическое ценообразование'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Планирование',
    lessons: [
      {
        id: 'l10',
        title: 'AI строит itinerary'
      },
      {
        id: 'l11',
        title: 'Учет погоды'
      },
      {
        id: 'l12',
        title: 'Логистика перемещений'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Будущее туризма',
    lessons: [
      {
        id: 'l13',
        title: 'AR экскурсии'
      },
      {
        id: 'l14',
        title: 'Виртуальная реальность'
      },
      {
        id: 'l15',
        title: 'Умные отели'
      }
    ]
  }
]
  },
  { 
    id: '7', category: 'hotel', title: 'Hotel Service Standards', desc: 'check-in/check-out, customer handling, конфликтные ситуации', duration: '2 мес', badge: 'free' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_7.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Основы сервиса',
    lessons: [
      {
        id: 'l1',
        title: 'Check-in/check-out'
      },
      {
        id: 'l2',
        title: 'Стандарты внешнего вида'
      },
      {
        id: 'l3',
        title: 'Приветствие гостей'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Служба приема (Front Office)',
    lessons: [
      {
        id: 'l4',
        title: 'Бронирование'
      },
      {
        id: 'l5',
        title: 'Работа с кассой'
      },
      {
        id: 'l6',
        title: 'Ночные аудиты'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Работа с клиентами',
    lessons: [
      {
        id: 'l7',
        title: 'Customer handling'
      },
      {
        id: 'l8',
        title: 'VIP гости'
      },
      {
        id: 'l9',
        title: 'Особые запросы'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Сложные ситуации',
    lessons: [
      {
        id: 'l10',
        title: 'Конфликтные ситуации'
      },
      {
        id: 'l11',
        title: 'Жалобы (Complaints)'
      },
      {
        id: 'l12',
        title: 'Чрезвычайные ситуации'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Качество услуг',
    lessons: [
      {
        id: 'l13',
        title: 'Сбор отзывов'
      },
      {
        id: 'l14',
        title: 'Контроль качества'
      },
      {
        id: 'l15',
        title: 'Программы лояльности'
      }
    ]
  }
]
  },
  { 
    id: '8', category: 'hotel', title: 'Smart Hotel Systems', desc: 'AI booking, smart rooms, chatbot support, hotel CRM', duration: '3 мес', badge: 'new' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_8.jpg?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Инновации в отелях',
    lessons: [
      {
        id: 'l1',
        title: 'AI booking'
      },
      {
        id: 'l2',
        title: 'Автоматизация процессов'
      },
      {
        id: 'l3',
        title: 'Self check-in kiosks'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Умные технологии',
    lessons: [
      {
        id: 'l4',
        title: 'Smart rooms'
      },
      {
        id: 'l5',
        title: 'IoT в номерах'
      },
      {
        id: 'l6',
        title: 'Энергосбережение'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Управление фондом',
    lessons: [
      {
        id: 'l7',
        title: 'Housekeeping IT'
      },
      {
        id: 'l8',
        title: 'Статусы номеров'
      },
      {
        id: 'l9',
        title: 'Распределение задач'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Обслуживание (Support)',
    lessons: [
      {
        id: 'l10',
        title: 'Chatbot support'
      },
      {
        id: 'l11',
        title: 'Голосовые ассистенты'
      },
      {
        id: 'l12',
        title: 'Роботы-доставщики'
      }
    ]
  },
  {
    id: 'm5',
    title: 'IT системы',
    lessons: [
      {
        id: 'l13',
        title: 'Hotel CRM'
      },
      {
        id: 'l14',
        title: 'PMS (Property Management)'
      },
      {
        id: 'l15',
        title: 'Защита данных гостей'
      }
    ]
  }
]
  },
  { 
    id: '9', category: 'hair', title: 'Hair Styling Basics', desc: 'типы волос, стрижки, уход', duration: '3 мес', badge: 'popular' as const, adaptations: ["hearing"], cover: '/images/courses/course_9.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Основы профессии',
    lessons: [
      {
        id: 'l1',
        title: 'Типы волос'
      },
      {
        id: 'l2',
        title: 'Инструменты'
      },
      {
        id: 'l3',
        title: 'Санитария и гигиена'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Базовые стрижки',
    lessons: [
      {
        id: 'l4',
        title: 'Твердая форма'
      },
      {
        id: 'l5',
        title: 'Градуировка'
      },
      {
        id: 'l6',
        title: 'Мужские стрижки'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Окрашивание',
    lessons: [
      {
        id: 'l7',
        title: 'Колористика'
      },
      {
        id: 'l8',
        title: 'Мелирование'
      },
      {
        id: 'l9',
        title: 'Сложные техники'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Укладка',
    lessons: [
      {
        id: 'l10',
        title: 'Фен и брашинг'
      },
      {
        id: 'l11',
        title: 'Локоны'
      },
      {
        id: 'l12',
        title: 'Вечерние прически'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Уход',
    lessons: [
      {
        id: 'l13',
        title: 'Восстановление'
      },
      {
        id: 'l14',
        title: 'Кератин и ботокс'
      },
      {
        id: 'l15',
        title: 'Домашний уход'
      }
    ]
  }
]
  },
  { 
    id: '10', category: 'hair', title: 'AI Hairstyle Simulator', desc: 'подобрать причёску, анализ формы лица, цвет волос, рекомендации', duration: '4 мес', badge: 'new' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_10.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Технологии в beauty',
    lessons: [
      {
        id: 'l1',
        title: 'Виртуальная примерка'
      },
      {
        id: 'l2',
        title: 'AR зеркала'
      },
      {
        id: 'l3',
        title: 'Тренды AI'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Анализ клиента',
    lessons: [
      {
        id: 'l4',
        title: 'Анализ формы лица'
      },
      {
        id: 'l5',
        title: 'Цветотип кожи'
      },
      {
        id: 'l6',
        title: 'Структура волоса'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Нейросети',
    lessons: [
      {
        id: 'l7',
        title: 'Генерация причесок'
      },
      {
        id: 'l8',
        title: 'Подбор цвета (AI)'
      },
      {
        id: 'l9',
        title: 'GAN сети'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Рекомендации',
    lessons: [
      {
        id: 'l10',
        title: 'Персонализация'
      },
      {
        id: 'l11',
        title: 'AI диагностика'
      },
      {
        id: 'l12',
        title: 'Продажа ухода'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Внедрение',
    lessons: [
      {
        id: 'l13',
        title: 'Приложения для салона'
      },
      {
        id: 'l14',
        title: 'Обучение персонала'
      },
      {
        id: 'l15',
        title: 'Будущее индустрии'
      }
    ]
  }
]
  },
  { 
    id: '11', category: 'fashion', title: 'Fashion Design Basics', desc: 'ткани, эскизы, color theory, fashion trends', duration: '3 мес', badge: 'popular' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_11.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Материалы',
    lessons: [
      {
        id: 'l1',
        title: 'Типы тканей'
      },
      {
        id: 'l2',
        title: 'Фурнитура'
      },
      {
        id: 'l3',
        title: 'Свойства материалов'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Основы дизайна',
    lessons: [
      {
        id: 'l4',
        title: 'Color theory'
      },
      {
        id: 'l5',
        title: 'Пропорции тела'
      },
      {
        id: 'l6',
        title: 'Силуэты'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Эскизы',
    lessons: [
      {
        id: 'l7',
        title: 'Fashion sketching'
      },
      {
        id: 'l8',
        title: 'Технический рисунок'
      },
      {
        id: 'l9',
        title: 'Moodboards'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Конструирование',
    lessons: [
      {
        id: 'l10',
        title: 'Снятие мерок'
      },
      {
        id: 'l11',
        title: 'Базовые лекала'
      },
      {
        id: 'l12',
        title: 'Моделирование'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Индустрия',
    lessons: [
      {
        id: 'l13',
        title: 'Fashion trends'
      },
      {
        id: 'l14',
        title: 'Коллекции одежды'
      },
      {
        id: 'l15',
        title: 'Устойчивая мода'
      }
    ]
  }
]
  },
  { 
    id: '12', category: 'fashion', title: 'Digital Clothing Design', desc: '3D clothing, digital sketching, AI fashion generation', duration: '4 мес', badge: 'new' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_12.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Цифровая мода',
    lessons: [
      {
        id: 'l1',
        title: '3D clothing'
      },
      {
        id: 'l2',
        title: 'Что такое CLO3D'
      },
      {
        id: 'l3',
        title: 'Интерфейс программ'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Создание лекал (Digital)',
    lessons: [
      {
        id: 'l4',
        title: 'Digital sketching'
      },
      {
        id: 'l5',
        title: 'Сшивание в 3D'
      },
      {
        id: 'l6',
        title: 'Симуляция ткани'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Текстуры и рендер',
    lessons: [
      {
        id: 'l7',
        title: 'Настройка материалов'
      },
      {
        id: 'l8',
        title: 'Свет и камера'
      },
      {
        id: 'l9',
        title: 'Анимация проходки'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Нейросети в 3D',
    lessons: [
      {
        id: 'l10',
        title: 'AI fashion generation'
      },
      {
        id: 'l11',
        title: 'Генерация текстур'
      },
      {
        id: 'l12',
        title: 'Концепт-арт'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Метавселенная',
    lessons: [
      {
        id: 'l13',
        title: 'Одежда для аватаров'
      },
      {
        id: 'l14',
        title: 'NFT fashion'
      },
      {
        id: 'l15',
        title: 'Портфолио 3D дизайнера'
      }
    ]
  }
]
  },
  { 
    id: '13', category: 'fashion', title: 'AI Fashion Assistant', desc: 'ML рекомендует: цвета, стиль, комбинации одежды', duration: '2 мес', badge: 'free' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_13.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Генеративный дизайн',
    lessons: [
      {
        id: 'l1',
        title: 'Генерация идей (Midjourney)'
      },
      {
        id: 'l2',
        title: 'Промпты для моды'
      },
      {
        id: 'l3',
        title: 'Цветовые палитры'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Аналитика',
    lessons: [
      {
        id: 'l4',
        title: 'Прогнозирование трендов'
      },
      {
        id: 'l5',
        title: 'Анализ соцсетей'
      },
      {
        id: 'l6',
        title: 'Спрос и предложение'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Рекомендации',
    lessons: [
      {
        id: 'l7',
        title: 'Стиль'
      },
      {
        id: 'l8',
        title: 'Цвета'
      },
      {
        id: 'l9',
        title: 'Комбинации одежды'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Виртуальные стилисты',
    lessons: [
      {
        id: 'l10',
        title: 'AI помощники'
      },
      {
        id: 'l11',
        title: 'Умные гардеробы'
      },
      {
        id: 'l12',
        title: 'Персонализация'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Производство',
    lessons: [
      {
        id: 'l13',
        title: 'Оптимизация лекал (AI)'
      },
      {
        id: 'l14',
        title: 'Расход ткани'
      },
      {
        id: 'l15',
        title: 'Эко-инновации'
      }
    ]
  }
]
  },
  { 
    id: '14', category: 'cleaning', title: 'Fabric Care Technology', desc: 'типы тканей, химия материалов, cleaning methods', duration: '3 мес', badge: 'popular' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_14.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Материаловедение',
    lessons: [
      {
        id: 'l1',
        title: 'Типы тканей'
      },
      {
        id: 'l2',
        title: 'Структура волокон'
      },
      {
        id: 'l3',
        title: 'Синтетика vs Натур.'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Химия',
    lessons: [
      {
        id: 'l4',
        title: 'Химия материалов'
      },
      {
        id: 'l5',
        title: 'Растворители'
      },
      {
        id: 'l6',
        title: 'Пятновыводители'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Методы',
    lessons: [
      {
        id: 'l7',
        title: 'Cleaning methods'
      },
      {
        id: 'l8',
        title: 'Сухая чистка (Dry)'
      },
      {
        id: 'l9',
        title: 'Аквачистка (Wet)'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Оборудование',
    lessons: [
      {
        id: 'l10',
        title: 'Машины химчистки'
      },
      {
        id: 'l11',
        title: 'Гладильные столы'
      },
      {
        id: 'l12',
        title: 'Пароманекены'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Технологии',
    lessons: [
      {
        id: 'l13',
        title: 'Сортировка'
      },
      {
        id: 'l14',
        title: 'Выведение пятен (практика)'
      },
      {
        id: 'l15',
        title: 'Контроль качества'
      }
    ]
  }
]
  },
  { 
    id: '15', category: 'cleaning', title: 'Smart Fabric Analyzer', desc: 'AI определяет: тип ткани, способ очистки, риск повреждения', duration: '4 мес', badge: 'new' as const, adaptations: ["hearing","motor"], cover: '/images/courses/course_15.png?v=2',
    modules:     [
  {
    id: 'm1',
    title: 'Инновации в химчистке',
    lessons: [
      {
        id: 'l1',
        title: 'AI в индустрии чистоты'
      },
      {
        id: 'l2',
        title: 'Датчики оборудования'
      },
      {
        id: 'l3',
        title: 'IoT стиральные машины'
      }
    ]
  },
  {
    id: 'm2',
    title: 'Анализ',
    lessons: [
      {
        id: 'l4',
        title: 'Тип ткани (Комп. зрение)'
      },
      {
        id: 'l5',
        title: 'Распознавание пятен'
      },
      {
        id: 'l6',
        title: 'Оценка износа'
      }
    ]
  },
  {
    id: 'm3',
    title: 'Принятие решений',
    lessons: [
      {
        id: 'l7',
        title: 'Способ очистки (AI выбор)'
      },
      {
        id: 'l8',
        title: 'Подбор химии'
      },
      {
        id: 'l9',
        title: 'Дозировка средств'
      }
    ]
  },
  {
    id: 'm4',
    title: 'Безопасность',
    lessons: [
      {
        id: 'l10',
        title: 'Риск повреждения'
      },
      {
        id: 'l11',
        title: 'Прогнозирование усадки'
      },
      {
        id: 'l12',
        title: 'Защита фурнитуры'
      }
    ]
  },
  {
    id: 'm5',
    title: 'Бизнес',
    lessons: [
      {
        id: 'l13',
        title: 'Автоматизация приема'
      },
      {
        id: 'l14',
        title: 'AI ценообразование'
      },
      {
        id: 'l15',
        title: 'Умный склад'
      }
    ]
  }
]
  }
];

export const ONBOARDING_QUESTIONS = [
  {
    id: 'disability_type',
    title: 'К какой категории пользователей вы относитесь?',
    desc: 'Это поможет нам адаптировать материалы специально для вас.',
    options: [
      { id: 'vision', label: 'Нарушение зрения' },
      { id: 'hearing', label: 'Нарушение слуха' },
      { id: 'motor', label: 'Нарушение опорно-двигательного аппарата' },
      { id: 'cognitive', label: 'Ментальные особенности (дислексия и др.)' },
      { id: 'none', label: 'Нет ограничений (студент, гость)' }
    ]
  },
  {
    id: 'interface_need',
    title: 'Какая адаптация интерфейса вам нужна?',
    desc: 'Мы настроим платформу для вашего комфорта прямо сейчас.',
    options: [
      { id: 'voice', label: 'Полная озвучка экрана (Screen Reader)' },
      { id: 'visual', label: 'Крупный текст и высокая контрастность' },
      { id: 'cursor', label: 'Увеличенный курсор для мыши' },
      { id: 'none', label: 'Оставить стандартный интерфейс' }
    ]
  },
  {
    id: 'interests',
    title: 'Какие направления для обучения вам интересны?',
    desc: 'Мы подберем подходящие курсы и материалы.',
    options: [
      { id: 'it', label: 'IT и программирование' },
      { id: 'design', label: 'Дизайн и моделирование одежды' },
      { id: 'service', label: 'Сервис и обслуживание' },
      { id: 'business', label: 'Бухучёт и экономика' },
      { id: 'tourism', label: 'Туризм и гостиничный бизнес' }
    ]
  },
  {
    id: 'learning_format',
    title: 'Какой формат материалов вам наиболее удобен?',
    desc: 'Это повлияет на то, как будут отображаться уроки.',
    options: [
      { id: 'video', label: 'Видео с конспектом' },
      { id: 'audio', label: 'Аудиолекции и голосовые статьи' },
      { id: 'text', label: 'Текст (адаптированный для чтения)' }
    ]
  }
];
