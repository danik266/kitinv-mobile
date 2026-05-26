import { LocalizedText } from '@/types/production';

export interface VisualStep {
  id: string;
  icon: string;
  title: LocalizedText;
  description: LocalizedText;
}

export const votingInstructionSteps: VisualStep[] = [
  {
    id: 'enter',
    icon: 'door.left.hand.open',
    title: { ru: 'Войдите на участок', kz: 'Учаскеге кіріңіз' },
    description: { ru: 'Следуйте указателям ко входу.', kz: 'Кіру белгісіне қарай жүріңіз.' },
  },
  {
    id: 'document',
    icon: 'person.text.rectangle',
    title: { ru: 'Покажите документ', kz: 'Құжатты көрсетіңіз' },
    description: { ru: 'Предъявите удостоверение личности члену комиссии.', kz: 'Комиссия мүшесіне жеке куәлігіңізді көрсетіңіз.' },
  },
  {
    id: 'sign',
    icon: 'pencil.and.list.clipboard',
    title: { ru: 'Подпишите список', kz: 'Тізімге қол қойыңыз' },
    description: { ru: 'Распишитесь в списке избирателей.', kz: 'Сайлаушылар тізіміне қол қойыңыз.' },
  },
  {
    id: 'ballot',
    icon: 'doc.text.fill',
    title: { ru: 'Получите бюллетень', kz: 'Бюллетень алыңыз' },
    description: { ru: 'Возьмите бюллетень у комиссии.', kz: 'Комиссиядан бюллетень алыңыз.' },
  },
  {
    id: 'booth',
    icon: 'lock.fill',
    title: { ru: 'Пройдите в кабину', kz: 'Кабинаға барыңыз' },
    description: { ru: 'Заполните бюллетень самостоятельно и тайно.', kz: 'Бюллетеньді өзіңіз және құпия түрде толтырыңыз.' },
  },
  {
    id: 'mark',
    icon: 'checkmark.seal.fill',
    title: { ru: 'Сделайте отметку', kz: 'Белгі қойыңыз' },
    description: { ru: 'Поставьте любую отметку напротив выбранного варианта.', kz: 'Таңдаған нұсқаңыздың қарсысына белгі қойыңыз.' },
  },
  {
    id: 'box',
    icon: 'archivebox.fill',
    title: { ru: 'Опустите бюллетень', kz: 'Бюллетеньді салыңыз' },
    description: { ru: 'Положите заполненный бюллетень в урну.', kz: 'Толтырылған бюллетеньді жәшікке салыңыз.' },
  },
  {
    id: 'exit',
    icon: 'arrow.right.square.fill',
    title: { ru: 'Выйдите с участка', kz: 'Учаскеден шығыңыз' },
    description: { ru: 'При необходимости обратитесь в пункт помощи.', kz: 'Қажет болса, көмек пунктіне хабарласыңыз.' },
  },
];

export const navigationZones: VisualStep[] = [
  {
    id: 'entrance',
    icon: 'door.left.hand.open',
    title: { ru: 'Вход', kz: 'Кіру' },
    description: { ru: 'Начните здесь. Рядом размещены указатели.', kz: 'Осы жерден бастаңыз. Жанында бағыт белгілері бар.' },
  },
  {
    id: 'registration',
    icon: 'person.2.badge.gearshape.fill',
    title: { ru: 'Стол регистрации', kz: 'Тіркеу үстелі' },
    description: { ru: 'Покажите документ и подпишите список.', kz: 'Құжатты көрсетіп, тізімге қол қойыңыз.' },
  },
  {
    id: 'booth',
    icon: 'lock.rectangle.fill',
    title: { ru: 'Кабина', kz: 'Кабина' },
    description: { ru: 'Заполните бюллетень без посторонних.', kz: 'Бюллетеньді жеке толтырыңыз.' },
  },
  {
    id: 'box',
    icon: 'archivebox.fill',
    title: { ru: 'Урна', kz: 'Жәшік' },
    description: { ru: 'Опустите заполненный бюллетень.', kz: 'Толтырылған бюллетеньді салыңыз.' },
  },
  {
    id: 'help',
    icon: 'figure.roll',
    title: { ru: 'Пункт помощи', kz: 'Көмек пункті' },
    description: { ru: 'Здесь можно получить помощь и информацию.', kz: 'Мұнда көмек пен ақпарат алуға болады.' },
  },
  {
    id: 'exit',
    icon: 'arrow.right.square.fill',
    title: { ru: 'Выход', kz: 'Шығу' },
    description: { ru: 'Завершите маршрут после голосования.', kz: 'Дауыс бергеннен кейін осы жерден шығыңыз.' },
  },
];
