// backend/src/services/aiService.js
const axios = require('axios');
const itemRepository = require('../repositories/itemRepository');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Актуальні моделі Groq (осінь 2026)
const MODELS_TO_TRY = [
  'openai/gpt-oss-120b', // Рекомендована потужна заміна для Llama 70B
  'qwen/qwen3.6-27b',    // Відмінна альтернатива для складних завдань
  'openai/gpt-oss-20b'   // Супер-швидка заміна для Llama 8B
];

async function generateChatResponse(userId, { prompt = '', mode = 'games', lang = 'uk', history = [] }) {
  const cleanPrompt = String(prompt || '').slice(0, 500).trim();
  if (!cleanPrompt) {
    const err = new Error('Запит не може бути порожнім');
    err.statusCode = 400;
    throw err;
  }

  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('API ключ не налаштовано');
    err.statusCode = 500;
    throw err;
  }

  const selectedMode = mode === 'movies' ? 'movies' : 'games';
  const selectedLang = ['uk', 'en', 'ru'].includes(lang) ? lang : 'uk';
  const isCinema = selectedMode === 'movies';

  const lowerPrompt = cleanPrompt.toLowerCase();
  const asksAboutMovie = /(фільм|кіно|серіал|аніме|дивитис|подивитис|movie|series|anime|film)/i.test(lowerPrompt);
  const asksAboutGame = /(гра|гру|ігри|ігор|пограти|пройти|геймплей|game|play|gameplay)/i.test(lowerPrompt);

  if (isCinema && asksAboutGame && !asksAboutMovie) {
    const msgs = {
      uk: 'Я розбираюся тільки в кіно, серіалах та аніме! Щодо відеоігор переходь у вкладку **ШІ-Порадник Ігор**.',
      en: 'I specialize only in movies, series, and anime! For video games, please switch to the **AI Game Advisor** tab.',
      ru: 'Я разбираюсь только в кино, сериалах и аниме! По поводу видеоигр переходи во вкладку **ИИ-Советник Игр**.'
    };
    return { reply: msgs[selectedLang] };
  }

  if (!isCinema && asksAboutMovie && !asksAboutGame) {
    const msgs = {
      uk: 'Я спеціалізуюся тільки на відеоіграх! Щодо фільмів та серіалів переходь у вкладку **ШІ-Кінопорадник**.',
      en: 'I specialize only in video games! For movies and series, please switch to the **AI Cinema Advisor** tab.',
      ru: 'Я специализируюсь только на видеоиграх! По поводу фильмов и сериалов переходи во вкладку **ИИ-Киносоветник**.'
    };
    return { reply: msgs[selectedLang] };
  }

  const allUserItems = await itemRepository.findByUser(userId, { sort: { playtime: -1 } });
  const items = allUserItems.filter((i) => {
    const type = i.mediaType || 'game';
    const isMedia = type === 'movie' || type === 'series' || type === 'anime';
    return isCinema ? isMedia : !isMedia;
  });

  const genreCounts = {};
  items.forEach((i) => {
    const weight = Number(i.personalRating) >= 8 ? 3 : Number(i.personalRating) && Number(i.personalRating) <= 5 ? 0 : 1;
    (i.genres || []).forEach((g) => {
      if (g && g !== 'Steam') genreCounts[g] = (genreCounts[g] || 0) + weight;
    });
  });
  const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([g]) => g);
  const totalHours = Math.round(items.reduce((acc, i) => acc + (Number(i.playtime) || 0), 0) * 10) / 10;

  const langDirective = selectedLang === 'en'
    ? 'Відповідай ТІЛЬКИ англійською мовою (English).'
    : selectedLang === 'ru'
    ? 'Відповідай ТІЛЬКИ російською мовою (Русский).'
    : 'Відповідай ТІЛЬКИ українською мовою.';

  const systemInstructionText = isCinema
    ? `Ти — харизматичний, ерудований кінокритик на платформі Backlogger. ${langDirective} Спілкуйся живо, дружньо і по суті. Назви завжди виділяй жирним (**Назва**).
Ти консультуєш виключно про кіно, серіали та аніме.
Використовуй свої величезні внутрішні знання, щоб вільно розповідати про сюжети, акторів, режисерів та давати влучні рекомендації на основі смаків користувача.
Дані про кіноколекцію користувача: ${items.length} тайтлів, ${totalHours} год. Улюблені жанри: ${topGenres.join(', ') || 'ще формуються'}.`
    : `Ти — досвідчений геймер та ігровий експерт на платформі Backlogger. ${langDirective} Спілкуйся живо, конкретно і як свій друг. Назви ігор завжди виділяй жирним (**Назва**).
Ти консультуєш виключно про відеоігри.
Використовуй свої глибокі знання ігрової індустрії, щоб цікаво розповідати про сюжети, геймплей, середній час проходження (HowLongToBeat) та рекомендувати у що пограти.
Статистика гравця: ${items.length} ігор, ${totalHours} год. Улюблені жанри: ${topGenres.join(', ') || 'ще формуються'}.`;

  const messagesArray = [{ role: 'system', content: systemInstructionText }];
  const recentHistory = Array.isArray(history) ? history.slice(-8) : [];
  
  for (const msg of recentHistory) {
    if (!msg || typeof msg.text !== 'string') continue;
    const cleanText = msg.text.slice(0, 1000).trim();
    if (!cleanText) continue;
    messagesArray.push({
      role: msg.role === 'ai' ? 'assistant' : 'user',
      content: cleanText
    });
  }

  if (messagesArray.length === 1 || messagesArray[messagesArray.length - 1].role !== 'user') {
    messagesArray.push({ role: 'user', content: cleanPrompt });
  }

  for (const modelName of MODELS_TO_TRY) {
    try {
      const response = await axios.post(
        GROQ_API_URL,
        {
          model: modelName,
          messages: messagesArray,
          temperature: 0.7,
          max_tokens: 1200
        },
        { headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, timeout: 15000 }
      );

      const msg = response.data?.choices?.[0]?.message;
      if (msg && msg.content) {
        const reply = msg.content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (reply) return { reply };
      }
    } catch (apiErr) {
      const errorMessage = apiErr.response?.data?.error?.message || apiErr.message;
      console.error(`Модель ${modelName} повернула помилку:`, errorMessage);
      
      const err = new Error(`Помилка від Groq API: ${errorMessage}`);
      err.statusCode = 502;
      throw err;
    }
  }

  const err = new Error('ШІ-помічник зараз перевантажений. Спробуй ще раз за кілька секунд.');
  err.statusCode = 502;
  throw err;
}

module.exports = {
  generateChatResponse,
};