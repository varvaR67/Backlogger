// backend/src/services/aiService.js
const axios = require('axios');
const itemRepository = require('../repositories/itemRepository');
const { fetchExternalCatalogInfo } = require('./catalogService');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODELS_TO_TRY = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'llama-3.3-70b-versatile'];

const TOOLS_DECLARATION = [{
  type: 'function',
  function: {
    name: 'searchCatalogInfo',
    description: 'Шукає сюжет, тривалість та рейтинг у базах RAWG та TMDB.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Назва АНГЛІЙСЬКОЮ мовою (English title)' },
        category: { type: 'string', enum: ['game', 'movie'] }
      },
      required: ['query', 'category']
    }
  }
}];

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
    ? `Ти — харизматичний, розумний кінокритик на платформі Backlogger. ${langDirective} Спілкуйся живо, дружньо і по суті. Назви завжди виділяй жирним (**Назва**).
Ти консультуєш виключно про кіно, серіали та аніме.
ВАЖЛИВО: Якщо питають про сюжет, акторів чи деталі конкретного фільму/серіалу, ОБОВ'ЯЗКОВО виклич інструмент searchCatalogInfo. АЛЕ ПЕРЕД ЦИМ переклади назву фільму англійською мовою (наприклад, "Початок" -> "Inception"). Якщо в отриманих даних немає потрібної інформації, так і скажи, нічого не вигадуй.
Дані про кіноколекцію користувача: ${items.length} тайтлів, ${totalHours} год. Улюблені жанри: ${topGenres.join(', ') || 'ще формуються'}.`
    : `Ти — досвідчений геймер та ігровий оглядач на платформі Backlogger. ${langDirective} Спілкуйся живо, конкретно і як свій друг. Назви ігор завжди виділяй жирним (**Назва**).
Ти консультуєш виключно про відеоігри.
ВАЖЛИВО: Якщо питають про сюжет гри, геймплей або скільки годин займає проходження (наприклад, Відьмак 3, Far Cry 5), ОБОВ'ЯЗКОВО виклич інструмент searchCatalogInfo. АЛЕ ПЕРЕД ЦИМ переклади назву гри англійською мовою (наприклад, "Відьмак 3" -> "The Witcher 3"). Якщо в отриманих даних немає потрібної інформації, так і скажи, нічого не вигадуй.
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
      const currentMessages = [...messagesArray];
      const response = await axios.post(
        GROQ_API_URL,
        {
          model: modelName,
          messages: currentMessages,
          tools: TOOLS_DECLARATION,
          temperature: 0.7,
          max_tokens: 1200
        },
        { headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, timeout: 30000 }
      );

      const msg = response.data?.choices?.[0]?.message;
      if (!msg) continue;

      if (msg.tool_calls && msg.tool_calls.length > 0) {
        const toolCall = msg.tool_calls[0];
        const args = JSON.parse(toolCall.function?.arguments || '{}');
        const catalogData = await fetchExternalCatalogInfo(
          args.query || cleanPrompt,
          args.category || (isCinema ? 'movie' : 'game')
        );

        currentMessages.push({ role: 'assistant', content: msg.content || '', tool_calls: msg.tool_calls });
        currentMessages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          name: toolCall.function.name,
          content: catalogData || 'Інформацію не знайдено.'
        });

        const secondRes = await axios.post(
          GROQ_API_URL,
          {
            model: modelName,
            messages: currentMessages,
            tools: TOOLS_DECLARATION,
            temperature: 0.7,
            max_tokens: 1200
          },
          { headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, timeout: 30000 }
        );

        const reply = (secondRes.data?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (reply) return { reply };
      } else {
        const reply = (msg.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (reply) return { reply };
      }
    } catch (apiErr) {
      console.error(`Модель ${modelName} повернула помилку:`, apiErr.response?.data?.error?.message || apiErr.message);
    }
  }

  const err = new Error('ШІ-помічник зараз недоступний. Спробуйте пізніше.');
  err.statusCode = 502;
  throw err;
}

module.exports = {
  generateChatResponse,
};
