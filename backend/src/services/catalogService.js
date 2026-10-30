// backend/src/services/catalogService.js
const axios = require('axios');
const itemRepository = require('../repositories/itemRepository');
const { ALLOWED_YEARS, GENRE_DICT, NEW_RELEASES } = require('../utils/catalogConstants');
const { fetchExternalCatalogInfo } = require('../utils/catalogInfo');

let cachedTop100Movies = null;
let cachedTop100Time = 0;

function filterByYear(year, itemYear) {
  if (!itemYear) return false;
  if (year === '2015-2019') return itemYear >= 2015 && itemYear <= 2019;
  if (year === '2010-2014') return itemYear >= 2010 && itemYear <= 2014;
  if (year === '2000s') return itemYear >= 2000 && itemYear <= 2009;
  if (year === 'classic') return itemYear < 2000;
  return String(itemYear) === String(year);
}

async function searchGames({ q = '', genre = '', category = '', year = '', sort = 'popular' }) {
  const query = String(q || '').trim();
  const cleanGenre = String(genre || '').trim();
  const cleanCategory = String(category || '').trim();
  const cleanYear = String(year || '').trim();
  const cleanSort = String(sort || 'popular').trim();

  if (cleanYear && !ALLOWED_YEARS.test(cleanYear)) {
    const err = new Error('Некоректний параметр року');
    err.statusCode = 400;
    throw err;
  }
  if (!query && !cleanGenre && !cleanCategory && !cleanYear) return [];
  if (!process.env.RAWG_API_KEY) {
    const err = new Error('Ключ RAWG не знайдено');
    err.statusCode = 500;
    throw err;
  }

  let url = `https://api.rawg.io/api/games?key=${process.env.RAWG_API_KEY}&page_size=12`;
  if (query) url += `&search=${encodeURIComponent(query)}`;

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

  const response = await axios.get(url, { timeout: 7000 });
  let results = (response.data?.results || []).map((game) => ({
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
  return results.slice(0, 10);
}

async function searchMedia({ q = '', genre = '', category = '', year = '', sort = 'popular' }) {
  const query = String(q || '').trim();
  const cleanGenre = String(genre || '').trim();
  const cleanCategory = String(category || '').trim();
  const cleanYear = String(year || '').trim();
  const cleanSort = String(sort || 'popular').trim();

  if (cleanYear && !ALLOWED_YEARS.test(cleanYear)) {
    const err = new Error('Некоректний параметр року');
    err.statusCode = 400;
    throw err;
  }
  if (!query && !cleanGenre && !cleanCategory && !cleanYear) return [];
  if (!process.env.TMDB_API_KEY) return [];

  const apiKey = process.env.TMDB_API_KEY.trim();
  let rawItems = [];

  if (query) {
    const tmdbRes = await axios.get(
      `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=uk-UA&page=1`,
      { timeout: 6000 }
    );
    rawItems = (tmdbRes.data?.results || []).filter(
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
    const sortParam = cleanSort === 'rating' ? 'vote_average.desc&vote_count.gte=200' : cleanSort === 'newest' ? (isTvSearch ? 'first_air_date.desc' : 'primary_release_date.desc') : 'popularity.desc';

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

    const discoverRes = await axios.get(discoverUrl, { timeout: 6000 });
    rawItems = (discoverRes.data?.results || [])
      .filter((item) => item.poster_path || item.backdrop_path)
      .map((item) => ({ ...item, media_type: typeEndpoint }));
  }

  const detailedItems = await Promise.all(
    rawItems.slice(0, 8).map(async (item) => {
      const isTv = item.media_type === 'tv';
      const dateStr = item.release_date || item.first_air_date || '';
      const isAnime = cleanCategory === 'anime' || ((item.genre_ids || []).includes(16) && (item.original_language === 'ja' || (item.origin_country || []).includes('JP')));
      let runtimeMinutes = isTv ? (isAnime ? 24 : 45) : 125;
      let totalEpisodes = null;
      let genres = [isAnime ? 'Аніме' : isTv ? 'Серіал' : 'Фільм'];

      try {
        const detailRes = await axios.get(`https://api.themoviedb.org/3/${isTv ? 'tv' : 'movie'}/${item.id}?api_key=${apiKey}&language=uk-UA`, { timeout: 3500 });
        const d = detailRes.data;
        if (d) {
          if (!isTv && d.runtime > 0) runtimeMinutes = d.runtime;
          if (isTv && Array.isArray(d.episode_run_time) && d.episode_run_time[0] > 0) runtimeMinutes = d.episode_run_time[0];
          if (isTv && d.number_of_episodes > 0) totalEpisodes = d.number_of_episodes;
          if (Array.isArray(d.genres) && d.genres.length > 0) genres = d.genres.slice(0, 2).map((g) => g.name);
        }
      } catch {}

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

  return cleanCategory && cleanCategory !== 'all'
    ? detailedItems.filter((i) => i.mediaType === cleanCategory)
    : detailedItems;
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
      axios.get(`https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}&language=uk-UA&page=${p}`, { timeout: 6000 })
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
  fetchExternalCatalogInfo,
};
