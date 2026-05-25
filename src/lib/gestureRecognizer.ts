/**
 * Локальный распознаватель жестов — РЖЯ
 * 10 жестов-слов + 28 букв русского алфавита
 * MediaPipe Hand Landmarks (21 точка)
 */

interface LM { x: number; y: number; z: number; }

/* ── Определение пальцев ── */

function getFingers(lm: LM[]): boolean[] {
  const tTip = Math.hypot(lm[4].x - lm[0].x, lm[4].y - lm[0].y);
  const tIP = Math.hypot(lm[3].x - lm[0].x, lm[3].y - lm[0].y);
  return [
    tTip > tIP * 1.2,       // большой (увеличен порог)
    lm[8].y < lm[6].y,      // указательный
    lm[12].y < lm[10].y,    // средний
    lm[16].y < lm[14].y,    // безымянный
    lm[20].y < lm[18].y,    // мизинец
  ];
}

function palmFront(lm: LM[]): boolean {
  return lm[5].x > lm[17].x;
}

function fk(f: boolean[]): string {
  return f.map(v => v ? '1' : '0').join('');
}

/** Проверка что рука достаточно крупная и стабильная в кадре */
function handConfidence(lm: LM[]): boolean {
  // Размер руки: расстояние от запястья (0) до среднего пальца (12)
  const handSize = Math.hypot(lm[12].x - lm[0].x, lm[12].y - lm[0].y);
  // Если рука слишком мелкая — игнорируем (рука далеко или шум)
  return handSize > 0.15;
}

/* ── База жестов ── */

export interface GestureEntry {
  value: string;
  type: 'word' | 'letter';
  desc: string;
  fingerKey: string;
  palmNote?: string;
}

type GDef = { fk: string; palm?: boolean; value: string; desc: string };

// 10 Слов
const WORDS: GDef[] = [
  { fk: '11111', palm: true,  value: 'ПРИВЕТ',     desc: 'Все пальцы вверх, ладонь к камере' },
  { fk: '10000',              value: 'КЛАСС',      desc: 'Только большой палец вверх' },
  { fk: '01100', palm: true,  value: 'МИР',        desc: 'Указательный + средний, ладонь к камере' },
  { fk: '10001',              value: 'ПОЗВОНИ',     desc: 'Большой + мизинец' },
  { fk: '00000',              value: 'СТОП',       desc: 'Кулак — все пальцы сжаты' },
  { fk: '11111', palm: false, value: 'СПАСИБО',    desc: 'Все пальцы вверх, ладонь ОТ камеры' },
  { fk: '00010', palm: true,  value: 'ДА',         desc: 'Только безымянный, ладонь к камере' },
  { fk: '01011',              value: 'НЕТ',        desc: 'Указ + безымянный + мизинец' },
  { fk: '11010',              value: 'ПОМОЩЬ',     desc: 'Большой + указ + безымянный' },
  { fk: '10011',              value: 'ПОКА',       desc: 'Большой + безымянный + мизинец' },
];

// 28 Букв (убраны Ъ, Ё, Щ, Й, Ц — заняты словами)
const LETTERS: Array<{ fk: string; letter: string; desc: string; palm?: boolean }> = [
  { fk: '01000', palm: true,  letter: 'А', desc: 'Указательный вверх, ладонь к камере' },
  { fk: '01110',              letter: 'Б', desc: 'Указ + средний + безымянный' },
  { fk: '11000',              letter: 'В', desc: 'Большой + указательный' },
  { fk: '01111',              letter: 'Г', desc: 'Все кроме большого' },
  { fk: '01100', palm: true,  letter: 'Д', desc: 'Указ + средний, ладонь к камере' },
  { fk: '11100',              letter: 'Е', desc: 'Большой + указ + средний' },
  { fk: '01010',              letter: 'Ж', desc: 'Указательный + безымянный' },
  { fk: '00001', palm: true,  letter: 'З', desc: 'Мизинец вверх, ладонь к камере' },
  { fk: '00011',              letter: 'И', desc: 'Безымянный + мизинец' },
  { fk: '00011',              letter: 'Й', desc: 'Движение жеста И' },
  { fk: '11001',              letter: 'К', desc: 'Большой + указательный + мизинец' },
  { fk: '00110',              letter: 'Л', desc: 'Средний + безымянный' },
  { fk: '00101',              letter: 'М', desc: 'Средний + мизинец' },
  { fk: '11100',              letter: 'Н', desc: 'Большой + указ + средний' },
  { fk: '10010',              letter: 'О', desc: 'Большой + безымянный' },
  { fk: '10110',              letter: 'П', desc: 'Большой + средний + безымянный' },
  { fk: '01001',              letter: 'Р', desc: 'Указательный + мизинец' },
  { fk: '01101',              letter: 'С', desc: 'Указ + средний + мизинец' },
  { fk: '11110',              letter: 'Т', desc: 'Все кроме мизинца' },
  { fk: '11101',              letter: 'У', desc: 'Все кроме безымянного' },
  { fk: '00111',              letter: 'Ф', desc: 'Средний + безымянный + мизинец' },
  { fk: '10101',              letter: 'Х', desc: 'Большой + средний + мизинец' },
  { fk: '10111',              letter: 'Ч', desc: 'Большой + сред + безым + мизинец' },
  { fk: '11011',              letter: 'Ш', desc: 'Большой + указ + безым + мизинец' },
  { fk: '01100', palm: false, letter: 'Ы', desc: 'Указ + средний, ладонь ОТ камеры' },
  { fk: '01000', palm: false, letter: 'Ь', desc: 'Указательный вверх, ладонь ОТ камеры' },
  { fk: '01100', palm: false, letter: 'Э', desc: 'Указ + средний, ладонь ОТ камеры' },
  { fk: '00001', palm: false, letter: 'Ю', desc: 'Мизинец вверх, ладонь ОТ камеры' },
  { fk: '00010', palm: false, letter: 'Я', desc: 'Безымянный вверх, ладонь ОТ камеры' },
];

/* ── Распознавание ── */

export function recognizeGesture(lm: LM[]): { type: 'word' | 'letter'; value: string } | null {
  // Проверка уверенности — рука должна быть достаточно крупной
  if (!handConfidence(lm)) return null;

  const fingers = getFingers(lm);
  const k = fk(fingers);
  const pf = palmFront(lm);

  for (const w of WORDS) {
    if (w.fk !== k) continue;
    if (w.palm !== undefined && w.palm !== pf) continue;
    return { type: 'word', value: w.value };
  }

  for (const l of LETTERS) {
    if (l.fk !== k) continue;
    if (l.palm !== undefined && l.palm !== pf) continue;
    return { type: 'letter', value: l.letter };
  }

  return null;
}

/* ── Стабилизатор (5 кадров подряд) ── */

export class GestureStabilizer {
  private history: string[] = [];
  private readonly req: number;
  private last = '';

  constructor(frames = 5) { this.req = frames; }

  push(g: string | null): string | null {
    if (!g) { this.history = []; return null; }
    this.history.push(g);
    if (this.history.length > this.req) this.history.shift();
    if (this.history.length === this.req && this.history.every(x => x === g) && g !== this.last) {
      this.last = g;
      return g;
    }
    return null;
  }

  reset() { this.history = []; this.last = ''; }
}

/* ── Данные для справочника ── */

export function getAllGestures() {
  const words: GestureEntry[] = WORDS.map(w => ({
    value: w.value, type: 'word', desc: w.desc, fingerKey: w.fk,
    palmNote: w.palm === true ? 'к камере' : w.palm === false ? 'от камеры' : undefined,
  }));
  const letters: GestureEntry[] = LETTERS.map(l => ({
    value: l.letter, type: 'letter', desc: l.desc, fingerKey: l.fk,
    palmNote: l.palm === true ? 'к камере' : l.palm === false ? 'от камеры' : undefined,
  }));
  return { words, letters };
}

/** Reverse lookup: text → gesture instructions per character */
export function textToGestures(text: string): Array<{ char: string; desc: string; found: boolean; fingerKey?: string; palm?: boolean }> {
  const upper = text.toUpperCase();
  const result: Array<{ char: string; desc: string; found: boolean; fingerKey?: string; palm?: boolean }> = [];

  // Build lookup map
  const letterMap = new Map<string, typeof LETTERS[0]>();
  for (const l of LETTERS) letterMap.set(l.letter, l);
  const wordMap = new Map<string, typeof WORDS[0]>();
  for (const w of WORDS) wordMap.set(w.value, w);

  let i = 0;
  while (i < upper.length) {
    // Try matching longest word first
    let matched = false;
    for (const w of WORDS) {
      if (upper.startsWith(w.value, i)) {
        result.push({ char: w.value, desc: w.desc, found: true, fingerKey: w.fk, palm: w.palm });
        i += w.value.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    const ch = upper[i];
    if (ch === ' ') {
      result.push({ char: ' ', desc: 'Пробел', found: true });
    } else if (letterMap.has(ch)) {
      const l = letterMap.get(ch)!;
      result.push({ char: ch, desc: l.desc, found: true, fingerKey: l.fk, palm: l.palm });
    } else {
      result.push({ char: ch, desc: 'Нет жеста', found: false });
    }
    i++;
  }
  return result;
}

export const DEMO_SENTENCES = [
  {
    title: 'ПРИВЕТ МИР',
    subtitle: 'Два жеста-слова',
    steps: [
      { gesture: 'ПРИВЕТ', hint: 'Раскройте все 5 пальцев, ладонь к камере' },
      { gesture: 'МИР', hint: 'Указ + средний, ладонь к камере' },
    ],
  },
  {
    title: 'ДА',
    subtitle: 'Жест-слово',
    steps: [
      { gesture: 'ДА', hint: 'Безымянный палец вверх, ладонь к камере' },
    ],
  },
];
