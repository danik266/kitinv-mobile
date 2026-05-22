/**
 * Groq API service for sign language interpretation
 * Uses Llama 3.3 70B to interpret 21 hand landmarks
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

const SYSTEM_PROMPT = `Ты — переводчик жестов для ДЕМО-ВЕРСИИ. 
Тебе прилетает состояние пальцев (UP - поднят, DOWN - сжат).

ТВОЯ БАЗА ЖЕСТОВ:
1. Все пальцы UP ➔ Привет
2. Большой UP, остальные DOWN ➔ Классно
3. Указательный и Средний UP, остальные DOWN ➔ Мир
4. Большой и Мизинец UP, остальные DOWN ➔ Позвони мне
5. Все пальцы DOWN ➔ Спасибо

ПРАВИЛА:
- Если видишь один из этих наборов — пиши ТОЛЬКО соответствующее слово.
- Если видишь что-то другое или буквы — старайся подобрать ближайшую букву или пиши ...
- Никаких лишних слов, только результат.`;

export async function interpretLandmarksWithGroq(landmarks: any[]): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GROQ_API_KEY_HERE') {
    return '⚠️ API';
  }

  try {
    // 1. Calculate finger states (semantic analysis)
    const fingers = {
      thumb: landmarks[4].x < landmarks[3].x ? 'UP' : 'DOWN',
      index: landmarks[8].y < landmarks[6].y ? 'UP' : 'DOWN',
      middle: landmarks[12].y < landmarks[10].y ? 'UP' : 'DOWN',
      ring: landmarks[16].y < landmarks[14].y ? 'UP' : 'DOWN',
      pinky: landmarks[20].y < landmarks[18].y ? 'UP' : 'DOWN'
    };

    const statusText = `Большой:${fingers.thumb}, Указ:${fingers.index}, Сред:${fingers.middle}, Без:${fingers.ring}, Миз:${fingers.pinky}`;

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: statusText },
        ],
        temperature: 0.1,
        max_tokens: 10,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Groq Error:', response.status, err);
      return '⚠️';
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || '...';
  } catch (error) {
    console.error('Groq request failed:', error);
    return '⚠️';
  }
}
