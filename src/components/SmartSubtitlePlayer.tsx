import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Animated } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { SymbolView } from '@/components/ui/SymbolView';
import { Brand, Colors } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

interface Subtitle {
  time: number;
  text: string;
  explanation?: string;
}

interface SmartSubtitlePlayerProps {
  youtubeId: string;
  subtitles: Subtitle[];
  onExplain?: (text: string) => void;
}

export default function SmartSubtitlePlayer({ youtubeId, subtitles }: SmartSubtitlePlayerProps) {
  const { fontSizeMultiplier, getFontFamily } = useAccessibility();
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSubtitle, setActiveSubtitle] = useState<Subtitle | null>(null);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [wordExplanation, setWordExplanation] = useState<string>('');
  const [isLoadingWord, setIsLoadingWord] = useState(false);

  const playerRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(async () => {
      if (playerRef.current) {
        const time = await playerRef.current.getCurrentTime();
        setCurrentTime(time);
        const sub = [...subtitles].reverse().find(s => time >= s.time);
        if (sub && sub !== activeSubtitle) {
          setActiveSubtitle(sub);
        }
      }
    }, 100);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const onStateChange = (state: string) => {
    if (state === 'playing') {
      setIsPlaying(true);
      startTimer();
    } else {
      setIsPlaying(false);
      stopTimer();
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
    setSelectedWord(null);
  };

  const seekTo = (time: number) => {
    if (playerRef.current) {
      playerRef.current.seekTo(time, true);
      setIsPlaying(true);
      setSelectedWord(null);
    }
  };

  const handleWordClick = (word: string) => {
    const clean = word.replace(/[.,!?;:'"()]/g, '');
    if (clean.length < 2) return;

    setIsPlaying(false); // pause
    setSelectedWord(clean);
    setIsLoadingWord(true);
    setWordExplanation('');

    setTimeout(() => {
      const explanations: Record<string, string> = {
        'переменная': 'Именованная область в памяти компьютера для хранения данных. Как коробка с подписью.',
        'переменную': 'Именованная область в памяти компьютера для хранения данных. Как коробка с подписью.',
        'переменной': 'Именованная область в памяти компьютера для хранения данных. Как коробка с подписью.',
        'переменные': 'Несколько именованных областей памяти для хранения различных значений.',
        'контейнер': 'Образное сравнение переменной — ёмкость, куда можно положить данные.',
        'контейнера': 'Образное сравнение переменной — ёмкость, куда можно положить данные.',
        'присваивания': 'Операция записи значения в переменную. Знак "=" в Python.',
        'присваивание': 'Операция записи значения в переменную. Знак "=" в Python.',
        'оператор': 'Специальный символ или слово, выполняющее действие над данными.',
        'значение': 'Конкретные данные, которые хранятся в переменной (число, текст и т.д.).',
        'значения': 'Конкретные данные, которые хранятся в переменной (число, текст и т.д.).',
        'ошибку': 'Сообщение Python о том, что что-то пошло не так в коде.',
        'ошибка': 'Сообщение Python о том, что что-то пошло не так в коде.',
        'идентификатор': 'Уникальное имя, которое вы даёте переменной, функции или классу.',
        'тип': 'Категория данных: целое число (int), дробное (float), строка (str) и др.',
        'типа': 'Категория данных: целое число (int), дробное (float), строка (str) и др.',
        'float': 'Тип данных для дробных чисел с точкой. Например: 3.14, 1.5, 0.001.',
        'int': 'Тип данных для целых чисел без точки. Например: 1, 42, -7.',
        'type': 'Встроенная функция Python, показывающая тип данных переменной.',
        'функцией': 'Блок кода с именем, который выполняет определённую задачу.',
        'функции': 'Блок кода с именем, который выполняет определённую задачу.',
        'функцию': 'Блок кода с именем, который выполняет определённую задачу.',
        'ссылку': 'Адрес в памяти, где хранится объект. Переменная хранит именно ссылку.',
        'ссылка': 'Адрес в памяти, где хранится объект. Переменная хранит именно ссылку.',
        'объект': 'Любая единица данных в Python: число, строка, список — всё является объектом.',
        'объекты': 'Любая единица данных в Python: число, строка, список — всё является объектом.',
        'объекте': 'Любая единица данных в Python: число, строка, список — всё является объектом.',
        'объектом': 'Любая единица данных в Python: число, строка, список — всё является объектом.',
        'типизацией': 'Система правил, определяющая, какие типы данных можно хранить в переменных.',
        'типизация': 'Система правил, определяющая, какие типы данных можно хранить в переменных.',
        'динамической': 'В Python тип переменной определяется автоматически и может меняться.',
        'строгой': 'В языках со строгой типизацией (Pascal, Java) тип задаётся заранее и не меняется.',
        'Pascal': 'Язык программирования со строгой типизацией, созданный Никлаусом Виртом.',
        'Python': 'Популярный язык программирования с динамической типизацией. Простой и мощный.',
        'IDLE': 'Стандартная среда разработки, которая идёт вместе с Python.',
        'ключевыми': 'Зарезервированные слова языка (if, else, True), которые нельзя использовать как имена.',
        'max': 'Встроенная функция Python, возвращающая максимальное значение из аргументов.',
        'программирования': 'Процесс написания инструкций (кода) для компьютера на специальном языке.',
        'математические': 'Операции с числами: сложение (+), вычитание (-), умножение (*), деление (/).',
        'операции': 'Действия, которые выполняются над данными: сложение, сравнение и др.',
        'памяти': 'Место в компьютере (RAM), где временно хранятся данные при работе программы.',
        'память': 'Место в компьютере (RAM), где временно хранятся данные при работе программы.',
        'регистру': 'Различие между заглавными (A) и строчными (a) буквами.',
        'подчеркивания': 'Символ "_", используемый в именах переменных вместо пробела.',
        'стакана': 'Аналогия для объяснения обмена значений переменных через третью переменную.',
        'стаканов': 'Аналогия для объяснения обмена значений переменных через третью переменную.',
      };

      const lower = clean.toLowerCase();
      const found = explanations[lower] || explanations[clean];
      if (found) {
        setWordExplanation(found);
      } else {
        setWordExplanation(`"${clean}" — слово из контекста урока.`);
      }
      setIsLoadingWord(false);
    }, 400);
  };

  const renderWords = (text: string) => {
    return text.split(' ').map((word, i) => (
      <Pressable key={i} onPress={() => handleWordClick(word)} style={{ marginRight: 4, marginVertical: 2, paddingHorizontal: 2, borderRadius: 4 }}>
        {({ pressed }) => (
          <Text style={{ 
            fontSize: 18 * fontSizeMultiplier, 
            fontFamily: getFontFamily('sansMedium'), 
            color: pressed ? Brand.primary : Colors.light.text, 
            backgroundColor: pressed ? 'rgba(0,122,255,0.15)' : 'transparent' 
          }}>
            {word}
          </Text>
        )}
      </Pressable>
    ));
  };

  return (
    <View style={{ width: '100%' }}>
      <View style={{ borderRadius: 16, overflow: 'hidden', backgroundColor: '#000', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
        <YoutubePlayer
          ref={playerRef}
          height={220}
          play={isPlaying}
          videoId={youtubeId}
          onChangeState={onStateChange}
          initialPlayerParams={{ controls: false, rel: false, modestbranding: true }}
        />
        {/* Controls Overlay */}
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12, backgroundColor: 'rgba(0,0,0,0.6)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          <Pressable onPress={() => seekTo(Math.max(0, currentTime - 10))}>
            <SymbolView name="gobackward.10" size={24} tintColor="white" />
          </Pressable>
          <Pressable onPress={togglePlay} style={{ backgroundColor: 'white', width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
            <SymbolView name={isPlaying ? "pause.fill" : "play.fill"} size={24} tintColor="black" />
          </Pressable>
          <Pressable onPress={() => seekTo(currentTime + 10)}>
            <SymbolView name="goforward.10" size={24} tintColor="white" />
          </Pressable>
        </View>
      </View>

      <View style={{ marginTop: 16, backgroundColor: Colors.light.card, borderRadius: 16, borderWidth: 1, borderColor: Colors.light.cardBorder, overflow: 'hidden' }}>
        <View style={{ padding: 12, backgroundColor: 'rgba(0,122,255,0.05)', borderBottomWidth: 1, borderBottomColor: Colors.light.cardBorder, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: isPlaying ? '#34C759' : '#FF9500' }} />
            <Text style={{ fontSize: 12 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold'), color: Brand.primary, textTransform: 'uppercase' }}>Smart Subtitles</Text>
          </View>
          <Text style={{ fontSize: 11 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium'), color: Colors.light.textSecondary }}>Нажми на слово</Text>
        </View>
        <View style={{ padding: 20, minHeight: 100, flexDirection: 'row', flexWrap: 'wrap' }}>
          {activeSubtitle ? renderWords(activeSubtitle.text) : (
            <Text style={{ color: Colors.light.textSecondary, fontFamily: getFontFamily('sansMedium'), fontSize: 16 * fontSizeMultiplier, fontStyle: 'italic' }}>
              Нажмите Play, чтобы начать...
            </Text>
          )}
        </View>
      </View>

      {/* Word Explanation Modal */}
      {selectedWord && (
        <View style={{ position: 'absolute', bottom: -10, left: 0, right: 0, backgroundColor: 'white', borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <SymbolView name="brain.head.profile" size={20} tintColor={Brand.primary} />
              <Text style={{ fontSize: 18 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: Brand.primary }}>«{selectedWord}»</Text>
            </View>
            <Pressable onPress={() => { setSelectedWord(null); setIsPlaying(true); }} style={{ padding: 4 }}>
              <SymbolView name="xmark.circle.fill" size={24} tintColor={Colors.light.textSecondary} />
            </Pressable>
          </View>
          {isLoadingWord ? (
            <Text style={{ color: Colors.light.textSecondary, fontFamily: getFontFamily('sansMedium'), fontSize: 14 * fontSizeMultiplier }}>Анализирую...</Text>
          ) : (
            <Text style={{ fontSize: 15 * fontSizeMultiplier, color: Colors.light.text, fontFamily: getFontFamily('sansMedium'), lineHeight: 22 }}>{wordExplanation}</Text>
          )}
        </View>
      )}
    </View>
  );
}
