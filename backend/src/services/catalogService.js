// backend/src/services/catalogService.js
const axios = require('axios');
const https = require('https');
const dns = require('dns');
const itemRepository = require('../repositories/itemRepository');
const { ALLOWED_YEARS, GENRE_DICT, NEW_RELEASES } = require('../utils/catalogConstants');
const { fetchExternalCatalogInfo } = require('../utils/catalogInfo');

if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

const ipv4Agent = new https.Agent({ family: 4, keepAlive: true });

let cachedTop100Movies = null;
let cachedTop100Time = 0;
let rawgDirectBlockedUntil = 0;
const steamDetailsCache = new Map();

const STEAM_GENRE_RULES = {
  'action': { ids: ['1'], words: ['action', 'бойовик', 'екшн'] },
  'role-playing-games-rpg': { ids: ['3'], words: ['rpg', 'рольов', 'ролев'] },
  'strategy': { ids: ['2'], words: ['strategy', 'стратег'] },
  'adventure': { ids: ['25'], words: ['adventure', 'пригод'] },
  'indie': { ids: ['23'], words: ['indie', 'інді'] },
  'racing': { ids: ['9'], words: ['racing', 'перегон', 'гонк'] },
  'sports': { ids: ['18'], words: ['sport', 'спорт'] },
  'simulation': { ids: ['28'], words: ['simulat', 'симулятор'] },
  'puzzle': { ids: ['4'], words: ['puzzle', 'головоломк', 'пазл', 'логіч'] },
  'shooter': { ids: [], words: ['shooter', 'шутер', 'fps', 'стрілянк', 'стрелялк', 'снайпер'] },
  'tag:horror': { ids: [], words: ['horror', 'горор', 'хоррор', 'жах', 'страшн', 'scary', ' кошмар'] },
  'fighting': { ids: [], words: ['fighting', 'файтинг', 'бійк', 'бойов', 'martial', 'brawler'] }
};

const STEAM_CATEGORY_RULES = {
  'survival': { catIds: [], words: ['survival', 'виживан', 'выживан', 'выжить', 'вижити'] },
  'open-world': { catIds: [], words: ['open world', 'open-world', 'відкритий світ', 'відкритим світом', 'відкритому світі', 'открытый мир'] },
  'co-op': { catIds: [9, 38], words: ['co-op', 'coop', 'кооператив', 'спільн'] },
  'story-rich': { catIds: [], words: ['story', 'сюжет', 'історі', 'оповід', 'narrative', 'пригод'] },
  'cyberpunk': { catIds: [], words: ['cyberpunk', 'кіберпанк', 'киберпанк', 'кібер', 'імплант', 'неон'] },
  'dark-fantasy': { catIds: [], words: ['dark fantasy', 'темне фентезі', 'фентезі', 'fantasy', 'souls', 'середньовіч', 'магі'] },
  'post-apocalyptic': { catIds: [], words: ['post-apocalyp', 'apocalyp', 'постапокаліп', 'апокаліп', 'пустк', 'wasteland', 'ядерн', 'радіац'] },
  'zombies': { catIds: [], words: ['zombie', 'zombies', 'зомбі', 'зомби', 'мерц', 'undead', 'infected', 'заражен'] }
};

const FILTER_SEARCH_KEYWORDS = {
  'action': 'action',
  'role-playing-games-rpg': 'rpg',
  'shooter': 'shooter',
  'adventure': 'adventure',
  'tag:horror': 'horror',
  'strategy': 'strategy',
  'indie': 'indie',
  'puzzle': 'puzzle',
  'racing': 'racing',
  'sports': 'sports',
  'simulation': 'simulation',
  'fighting': 'fighting',
  'survival': 'survival',
  'open-world': 'open world',
  'co-op': 'co-op',
  'story-rich': 'story rich',
  'cyberpunk': 'cyberpunk',
  'dark-fantasy': 'dark fantasy',
  'post-apocalyptic': 'post-apocalyptic',
  'zombies': 'zombies'
};

function filterByYear(year, itemYear) {
  if (!itemYear) return false;
  if (year === '2015-2019') return itemYear >= 2015 && itemYear <= 2019;
  if (year === '2010-2014') return itemYear >= 2010 && itemYear <= 2014;
  if (year === '2000s') return itemYear >= 2000 && itemYear <= 2009;
  if (year === 'classic') return itemYear < 2000;
  return String(itemYear) === String(year);
}

function extractYearFromDateStr(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = dateStr.match(/\b(19\d{2}|20\d{2})\b/);
  return match ? parseInt(match[1], 10) : null;
}

async function getSteamAppDetails(appId) {
  const key = String(appId);
  if (steamDetailsCache.has(key)) {
    return steamDetailsCache.get(key);
  }

  try {
    const res = await axios.get('https://store.steampowered.com/api/appdetails', {
      params: { appids: key, cc: 'UA', l: 'ukrainian' },
      timeout: 2500,
      httpsAgent: ipv4Agent
    });

    const data = res.data?.[key]?.data;
    if (data) {
      const genreObjs = Array.isArray(data.genres) ? data.genres : [];
      const categoryObjs = Array.isArray(data.categories) ? data.categories : [];
      const searchableText = [
        data.name || '',
        data.short_description || '',
        genreObjs.map((g) => g.description).join(' '),
        categoryObjs.map((c) => c.description).join(' ')
      ]
        .join(' ')
        .toLowerCase();

      const info = {
        releaseYear: extractYearFromDateStr(data.release_date?.date),
        genres: genreObjs.length > 0 ? genreObjs.slice(0, 2).map((g) => g.description) : ['Гра'],
        genreIds: genreObjs.map((g) => String(g.id)),
        categoryIds: categoryObjs.map((c) => Number(c.id)),
        searchableText,
        headerImage: data.header_image || null
      };
      steamDetailsCache.set(key, info);
      return info;
    }
  } catch (e) {
    // Ігноруємо помилку окремого тайтлу
  }

  return {
    releaseYear: null,
    genres: ['Гра'],
    genreIds: [],
    categoryIds: [],
    searchableText: '',
    headerImage: null
  };
}

function matchesSteamFilters(gameTitle, details, cleanGenre, cleanCategory) {
  const fullText = `${String(gameTitle || '').toLowerCase()} ${details.searchableText || ''}`;

  if (cleanGenre && STEAM_GENRE_RULES[cleanGenre]) {
    const rule = STEAM_GENRE_RULES[cleanGenre];
    const hasId = rule.ids.some((id) => details.genreIds.includes(id));
    const hasWord = rule.words.some((w) => fullText.includes(w));
    if (!hasId && !hasWord) return false;
  }

  if (cleanCategory && STEAM_CATEGORY_RULES[cleanCategory]) {
    const rule = STEAM_CATEGORY_RULES[cleanCategory];
    const hasCatId = rule.catIds.some((id) => details.categoryIds.includes(id));
    const hasWord = rule.words.some((w) => fullText.includes(w));
    if (!hasCatId && !hasWord) return false;
  }

  return true;
}

function sortGameResults(list, cleanSort) {
  if (cleanSort === 'rating') {
    return [...list].sort((a, b) => (Number(b.metacritic) || 0) - (Number(a.metacritic) || 0));
  }
  if (cleanSort === 'newest') {
    return [...list].sort((a, b) => (Number(b.releaseYear) || 0) - (Number(a.releaseYear) || 0));
  }
  return list;
}

async function fallbackSteamSearch(query, cleanGenre, cleanCategory, cleanYear, cleanSort) {
  const searchParts = [];
  if (query) searchParts.push(query);
  if (!query && cleanCategory && FILTER_SEARCH_KEYWORDS[cleanCategory]) {
    searchParts.push(FILTER_SEARCH_KEYWORDS[cleanCategory]);
  }
  if (!query && cleanGenre && FILTER_SEARCH_KEYWORDS[cleanGenre]) {
    searchParts.push(FILTER_SEARCH_KEYWORDS[cleanGenre]);
  }
  const searchTerm = searchParts.join(' ').trim() || 'action';

  try {
    const steamRes = await axios.get('https://store.steampowered.com/api/storesearch/', {
      params: {
        term: searchTerm,
        l: 'ukrainian',
        cc: 'UA'
      },
      timeout: 3500,
      httpsAgent: ipv4Agent
    });

    const items = (steamRes.data?.items || []).slice(0, 12);
    if (items.length > 0) {
      const enriched = await Promise.all(
        items.map(async (g) => {
          const details = await getSteamAppDetails(g.id);
          return {
            rawgId: `steam_${g.id}`,
            steamAppId: String(g.id),
            title: g.name,
            mediaType: 'game',
            imageUrl: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${g.id}/library_600x900.jpg`,
            fallbackImage: details.headerImage || g.tiny_image || '',
            releaseYear: details.releaseYear,
            metacritic: g.metascore ? parseInt(g.metascore, 10) : null,
            genres: details.genres,
            _details: details
          };
        })
      );

      let filtered = enriched.filter((item) => {
        if (query && !item.title.toLowerCase().includes(query.toLowerCase())) {
          // Залишаємо, якщо Steam знайшов за альтернативною назвою, але перевіряємо фільтри
        }
        if ((cleanGenre || cleanCategory) && !matchesSteamFilters(item.title, item._details, cleanGenre, cleanCategory)) {
          return false;
        }
        if (cleanYear && !filterByYear(cleanYear, item.releaseYear)) {
          return false;
        }
        return true;
      });

      filtered = sortGameResults(filtered, cleanSort);
      return filtered.slice(0, 10).map(({ _details, ...rest }) => rest);
    }
  } catch (steamErr) {
    console.warn('Резервний пошук Steam не відповів:', steamErr.message);
  }

  return [];
}

async function fetchRawgWithProxyFallback(rawgUrl) {
  if (Date.now() >= rawgDirectBlockedUntil) {
    try {
      const directRes = await axios.get(rawgUrl, {
        timeout: 2200,
        httpsAgent: ipv4Agent,
        headers: { 'User-Agent': 'BackloggerApp/1.0' }
      });
      if (directRes.data?.results) return directRes.data;
    } catch (directErr) {
      rawgDirectBlockedUntil = Date.now() + 30 * 60 * 1000;
    }
  }

  const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(rawgUrl)}`;
  const proxyRes = await axios.get(proxyUrl, {
    timeout: 4500,
    httpsAgent: ipv4Agent
  });
  return typeof proxyRes.data === 'string' ? JSON.parse(proxyRes.data) : proxyRes.data;
}

async function searchGames({ q = '', genre = '', category = '', year = '', sort = 'popular' }) {
  const query = String(q || '').trim();
  const cleanGenre = String(genre || '').trim();
  const cleanCategory = String(category || '').trim();
  const cleanYear = String(year || '').trim();
  const cleanSort = String(sort || 'popular').trim();

  if (cleanYear && ALLOWED_YEARS && !ALLOWED_YEARS.test(cleanYear)) {
    const err = new Error('Некоректний параметр року');
    err.statusCode = 400;
    throw err;
  }

  if (!process.env.RAWG_API_KEY) {
    return fallbackSteamSearch(query, cleanGenre, cleanCategory, cleanYear, cleanSort);
  }

  let url = `https://api.rawg.io/api/games?key=${process.env.RAWG_API_KEY.trim()}&page_size=15`;
  if (query) {
    url += `&search=${encodeURIComponent(query)}&search_precise=true`;
  }

  const tagsList = [];
  if (cleanGenre) {
    if (cleanGenre.startsWith('tag:')) tagsList.push(cleanGenre.replace('tag:', ''));
    else url += `&genres=${encodeURIComponent(cleanGenre)}`;
  }
  if (cleanCategory) tagsList.push(cleanCategory);
  if (tagsList.length > 0) url += `&tags=${encodeURIComponent(tagsList.join(','))}`;

  if (cleanYear) {
    if (cleanYear === '2015-2019') url += '&dates=2015-01-01,2019-12-31';
    else if (cleanYear === '2010-2014') url += '&dates=2010-01-01,2014-12-31';
    else if (cleanYear === '2000s') url += '&dates=2000-01-01,2009-12-31';
    else if (cleanYear === 'classic') url += '&dates=1980-01-01,1999-12-31';
    else url += `&dates=${encodeURIComponent(cleanYear)}-01-01,${encodeURIComponent(cleanYear)}-12-31`;
  }

  if (!query) {
    if (cleanSort === 'rating') url += '&ordering=-metacritic';
    else if (cleanSort === 'newest') url += '&ordering=-released';
    else url += '&ordering=-added';
  }

  try {
    const data = await fetchRawgWithProxyFallback(url);
    let results = (data?.results || []).map((game) => ({
      rawgId: game.id,
      title: game.name,
      mediaType: 'game',
      imageUrl: game.background_image || '',
      releaseYear: game.released ? parseInt(game.released.substring(0, 4), 10) : null,
      metacritic: game.metacritic || null,
      genres: game.genres ? game.genres.map((g) => g.name) : []
    }));

    if (cleanYear) {
      results = results.filter((item) => filterByYear(cleanYear, item.releaseYear));
    }
    if (query && cleanSort !== 'popular') {
      results = sortGameResults(results, cleanSort);
    }

    return results.slice(0, 10);
  } catch (err) {
    console.warn('RAWG та проксі не відповіли, використовуємо розумний пошук Steam...');
    return fallbackSteamSearch(query, cleanGenre, cleanCategory, cleanYear, cleanSort);
  }
}

async function searchMedia({ q = '', genre = '', category = '', year = '', sort = 'popular' }) {
  const query = String(q || '').trim();
  const cleanGenre = String(genre || '').trim();
  const cleanCategory = String(category || '').trim();
  const cleanYear = String(year || '').trim();
  const cleanSort = String(sort || 'popular').trim();

  if (cleanYear && ALLOWED_YEARS && !ALLOWED_YEARS.test(cleanYear)) {
    const err = new Error('Некоректний параметр року');
    err.statusCode = 400;
    throw err;
  }

  if (!process.env.TMDB_API_KEY) return [];

  const apiKey = process.env.TMDB_API_KEY.trim();
  let rawItems = [];

  try {
    if (query) {
      const searchEndpoint =
        cleanCategory === 'series' || cleanCategory === 'anime'
          ? 'tv'
          : cleanCategory === 'movie'
          ? 'movie'
          : 'multi';

      const tmdbRes = await axios.get(
        `https://api.themoviedb.org/3/search/${searchEndpoint}?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=uk-UA&page=1`,
        { timeout: 6000, httpsAgent: ipv4Agent }
      );

      rawItems = (tmdbRes.data?.results || [])
        .map((item) => ({
          ...item,
          media_type: searchEndpoint === 'multi' ? item.media_type : searchEndpoint
        }))
        .filter(
          (item) => (item.media_type === 'movie' || item.media_type === 'tv') && (item.poster_path || item.backdrop_path)
        );

      if (cleanGenre) {
        const genreId = Number(cleanGenre);
        rawItems = rawItems.filter((item) => Array.isArray(item.genre_ids) && item.genre_ids.includes(genreId));
      }
      if (cleanYear) {
        rawItems = rawItems.filter((item) => {
          const itemYear = parseInt((item.release_date || item.first_air_date || '').substring(0, 4), 10);
          return filterByYear(cleanYear, itemYear);
        });
      }
    } else {
      const isTvSearch = cleanCategory === 'series' || cleanCategory === 'anime';
      const typeEndpoint = isTvSearch ? 'tv' : 'movie';
      const sortParam =
        cleanSort === 'rating'
          ? 'vote_average.desc&vote_count.gte=200'
          : cleanSort === 'newest'
          ? isTvSearch
            ? 'first_air_date.desc'
            : 'primary_release_date.desc'
          : 'popularity.desc';

      let discoverUrl = `https://api.themoviedb.org/3/discover/${typeEndpoint}?api_key=${apiKey}&language=uk-UA&sort_by=${sortParam}&page=1`;
      const genresToPass = [];
      if (cleanGenre) genresToPass.push(cleanGenre);
      if (cleanCategory === 'anime' && !genresToPass.includes('16')) genresToPass.push('16');
      if (genresToPass.length > 0) discoverUrl += `&with_genres=${encodeURIComponent(genresToPass.join(','))}`;
      if (cleanCategory === 'anime') discoverUrl += '&with_original_language=ja';

      const dateField = isTvSearch ? 'first_air_date' : 'primary_release_date';
      if (cleanYear) {
        if (cleanYear === '2015-2019') discoverUrl += `&${dateField}.gte=2015-01-01&${dateField}.lte=2019-12-31`;
        else if (cleanYear === '2010-2014') discoverUrl += `&${dateField}.gte=2010-01-01&${dateField}.lte=2014-12-31`;
        else if (cleanYear === '2000s') discoverUrl += `&${dateField}.gte=2000-01-01&${dateField}.lte=2009-12-31`;
        else if (cleanYear === 'classic') discoverUrl += `&${dateField}.lte=1999-12-31`;
        else discoverUrl += `&${isTvSearch ? 'first_air_date_year' : 'primary_release_year'}=${encodeURIComponent(cleanYear)}`;
      }

      const discoverRes = await axios.get(discoverUrl, { timeout: 6000, httpsAgent: ipv4Agent });
      rawItems = (discoverRes.data?.results || [])
        .filter((item) => item.poster_path || item.backdrop_path)
        .map((item) => ({ ...item, media_type: typeEndpoint }));
    }
  } catch (err) {
    console.warn('Помилка запиту до TMDB:', err.message);
    return [];
  }

  const detailedItems = await Promise.all(
    rawItems.slice(0, 8).map(async (item) => {
      const isTv = item.media_type === 'tv';
      const dateStr = item.release_date || item.first_air_date || '';
      const isAnime =
        cleanCategory === 'anime' ||
        ((item.genre_ids || []).includes(16) && (item.original_language === 'ja' || (item.origin_country || []).includes('JP')));
      let runtimeMinutes = isTv ? (isAnime ? 24 : 45) : 125;
      let totalEpisodes = null;
      let genres = [isAnime ? 'Аніме' : isTv ? 'Серіал' : 'Фільм'];

      try {
        const detailRes = await axios.get(
          `https://api.themoviedb.org/3/${isTv ? 'tv' : 'movie'}/${item.id}?api_key=${apiKey}&language=uk-UA`,
          { timeout: 3500, httpsAgent: ipv4Agent }
        );
        const d = detailRes.data;
        if (d) {
          if (!isTv && d.runtime > 0) runtimeMinutes = d.runtime;
          if (isTv && Array.isArray(d.episode_run_time) && d.episode_run_time[0] > 0) runtimeMinutes = d.episode_run_time[0];
          if (isTv && d.number_of_episodes > 0) totalEpisodes = d.number_of_episodes;
          if (Array.isArray(d.genres) && d.genres.length > 0) genres = d.genres.slice(0, 2).map((g) => g.name);
        }
      } catch (detailErr) {
        // Ігноруємо помилку деталей окремого тайтлу
      }

      return {
        rawgId: `tmdb_${item.media_type}_${item.id}`,
        title: item.title || item.name,
        mediaType: isAnime ? 'anime' : isTv ? 'series' : 'movie',
        imageUrl: `https://image.tmdb.org/t/p/w500${item.poster_path || item.backdrop_path}`,
        releaseYear: dateStr ? parseInt(dateStr.substring(0, 4), 10) : null,
        metacritic: item.vote_average ? Math.round(item.vote_average * 10) : null,
        genres,
        runtimeMinutes,
        totalEpisodes
      };
    })
  );

  let finalMedia = cleanCategory && cleanCategory !== 'all'
    ? detailedItems.filter((i) => i.mediaType === cleanCategory)
    : detailedItems;

  if (query && cleanSort !== 'popular') {
    finalMedia = sortGameResults(finalMedia, cleanSort);
  }

  return finalMedia;
}

async function getTopMovies() {
  if (cachedTop100Movies && Date.now() - cachedTop100Time < 3600000) {
    return cachedTop100Movies;
  }
  if (!process.env.TMDB_API_KEY) return [];

  const apiKey = process.env.TMDB_API_KEY.trim();
  const pages = [1, 2, 3, 4, 5];
  const responses = await Promise.allSettled(
    pages.map((p) =>
      axios.get(`https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}&language=uk-UA&page=${p}`, {
        timeout: 6000,
        httpsAgent: ipv4Agent
      })
    )
  );

  const list = [];
  const seen = new Set();
  for (const r of responses) {
    if (r.status === 'fulfilled' && Array.isArray(r.value.data?.results)) {
      for (const m of r.value.data.results) {
        if (!m.poster_path || seen.has(m.id)) continue;
        seen.add(m.id);
        list.push({
          rawgId: `tmdb_movie_${m.id}`,
          title: m.title || m.original_title,
          mediaType: 'movie',
          imageUrl: `https://image.tmdb.org/t/p/w500${m.poster_path}`,
          releaseYear: m.release_date ? parseInt(m.release_date.substring(0, 4), 10) : 2020,
          metacritic: m.vote_average ? Math.round(m.vote_average * 10) : 85,
          genres: (m.genre_ids || []).slice(0, 2).map((id) => GENRE_DICT[id] || 'Кіно'),
          runtimeMinutes: 130
        });
      }
    }
  }

  if (list.length > 0) {
    cachedTop100Movies = list.slice(0, 100);
    cachedTop100Time = Date.now();
    return cachedTop100Movies;
  }
  return [];
}

async function getTrending() {
  const [communityHits, cinemaHits] = await Promise.all([
    itemRepository.getTrending(false),
    itemRepository.getTrending(true)
  ]);
  return { communityHits, cinemaHits, newReleases: NEW_RELEASES };
}

module.exports = {
  searchGames,
  searchMedia,
  getTopMovies,
  getTrending,
  fetchExternalCatalogInfo
};