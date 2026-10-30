// backend/src/utils/catalogInfo.js
const axios = require('axios');

async function fetchExternalCatalogInfo(query, category = 'game') {
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) return 'Назву для пошуку не вказано.';

  try {
    if (category === 'movie' && process.env.TMDB_API_KEY) {
      const tmdbKey = process.env.TMDB_API_KEY.trim();
      const searchRes = await axios.get(
        `https://api.themoviedb.org/3/search/multi?api_key=${tmdbKey}&query=${encodeURIComponent(cleanQuery)}&language=uk-UA&page=1`,
        { timeout: 5000 }
      );
      const top = (searchRes.data?.results || []).find((i) => i.media_type === 'movie' || i.media_type === 'tv');
      if (top) {
        const title = top.title || top.name;
        const year = (top.release_date || top.first_air_date || '').substring(0, 4);
        const score = top.vote_average ? `${top.vote_average.toFixed(1)}/10` : 'немає';
        const overview = top.overview || 'Опис українською відсутній.';
        return `Знайдено в базі TMDB: «${title}» (${year || 'рік невідомий'}, тип: ${top.media_type === 'tv' ? 'серіал' : 'фільм'}, рейтинг TMDB: ${score}). Сюжет: ${overview}`;
      }
    }

    if (process.env.RAWG_API_KEY) {
      const rawgKey = process.env.RAWG_API_KEY.trim();
      const searchRes = await axios.get(
        `https://api.rawg.io/api/games?key=${rawgKey}&search=${encodeURIComponent(cleanQuery)}&page_size=1`,
        { timeout: 5000 }
      );
      const topGame = searchRes.data?.results?.[0];
      if (topGame) {
        let description = '';
        let avgPlaytime = 0;
        try {
          const detailRes = await axios.get(`https://api.rawg.io/api/games/${topGame.id}?key=${rawgKey}`, { timeout: 4000 });
          description = (detailRes.data?.description_raw || '').slice(0, 600);
          avgPlaytime = Number(detailRes.data?.playtime) || 0;
        } catch {}
        const year = topGame.released ? topGame.released.substring(0, 4) : 'невідомий';
        const genres = (topGame.genres || []).map((g) => g.name).join(', ');
        const playtimeStr = avgPlaytime > 0 ? `${avgPlaytime} год` : 'невідомо';
        return `Знайдено в базі RAWG: гра «${topGame.name}» (${year} рік, жанри: ${genres}, Metacritic: ${topGame.metacritic || 'немає'}, Середня тривалість за RAWG: ${playtimeStr}). Опис: ${description || 'детальний текстовий опис відсутній'}`;
      }
    }
  } catch {
    return 'Не вдалося отримати дані із зовнішнього каталогу.';
  }
  return 'У каталозі нічого не знайдено за цим запитом.';
}

module.exports = { fetchExternalCatalogInfo };

