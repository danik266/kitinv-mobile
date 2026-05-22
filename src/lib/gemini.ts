/**
 * Gemini Vision API service for sign language recognition
 * Sends camera snapshots → Gemini interprets the gesture → returns text
 */

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent';

const SYSTEM_PROMPT = `Ты — переводчик жестового языка. Тебе приходит фото руки человека, который показывает жест на жестовом языке (дактилология, русский жестовый язык РЖЯ).

Твоя задача — определить что показывает человек: букву русского дактильного алфавита или жест/слово.

Если видишь руку с жестом — определи букву или слово.
Если не видишь руку или жест неразборчив — ответь "..."

ПРАВИЛА:
1. Отвечай ТОЛЬКО одной буквой или одним коротким словом (макс 2 слова)
2. Без пояснений, без кавычек, без точек
3. Если это универсальный жест (палец вверх, мир, ок и т.д.) — напиши что он значит по-русски
4. Если не можешь определить — ответь ...`;

export async function recognizeGesture(base64Image: string): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    return '⚠️ API';
  }

  try {
    const url = `${GEMINI_API_URL}?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: 'Что показывает рука на этом фото? Определи жест или букву дактильного алфавита.' },
            {
              inline_data: {
                mime_type: 'image/jpeg',
                data: base64Image,
              },
            },
          ],
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 30,
        },
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Gemini API error:', response.status, err);
      return '⚠️';
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '...';
    // Take only first line, strip quotes
    return text.split('\n')[0].replace(/["""'']/g, '').trim() || '...';
  } catch (error) {
    console.error('Gemini request failed:', error);
    return '⚠️';
  }
}
