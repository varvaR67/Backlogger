// backend/src/services/itemService.js
const itemRepository = require('../repositories/itemRepository');
const { normalizeTitle } = require('../utils/helpers');

const ALLOWED_ITEM_FIELDS = [
  'title', 'mediaType', 'imageUrl', 'releaseYear', 'metacritic', 'genres',
  'status', 'personalRating', 'playtime', 'runtimeMinutes',
  'currentSeason', 'currentEpisode', 'totalEpisodes', 'comment', 'steamAppId', 'rawgId'
];

const VALID_MEDIA_TYPES = ['game', 'movie', 'series', 'anime'];
const VALID_STATUSES = ['wishlist', 'backlog', 'playing', 'paused', 'completed', 'dropped'];
const MAX_COLLECTION_SIZE = 3000;

function sanitize(body = {}) {
  const clean = {};
  for (const key of ALLOWED_ITEM_FIELDS) {
    if (body[key] !== undefined) {
      clean[key] = body[key];
    }
  }
  return clean;
}

async function getAll(userId) {
  return itemRepository.findByUser(userId, {
    sort: { playtime: -1, createdAt: -1 },
  });
}

async function addItem(userId, body) {
  const data = sanitize(body);

  const titleStr = typeof data.title === 'string' ? data.title.trim() : '';
  if (!titleStr) {
    const err = new Error('Назва тайтла обовʼязкова');
    err.statusCode = 400;
    throw err;
  }
  data.title = titleStr;

  if (!VALID_MEDIA_TYPES.includes(data.mediaType)) {
    data.mediaType = 'game';
  }

  if (data.status !== undefined && !VALID_STATUSES.includes(data.status)) {
    const err = new Error('Невалідний статус тайтла');
    err.statusCode = 400;
    throw err;
  }

  const count = await itemRepository.countByUser(userId);
  if (count >= MAX_COLLECTION_SIZE) {
    const err = new Error(`Досягнуто ліміт колекції (максимум ${MAX_COLLECTION_SIZE} тайтлів)`);
    err.statusCode = 400;
    throw err;
  }

  const existingTitles = await itemRepository.findTitlesByUserAndMediaType(
    userId,
    data.mediaType
  );
  const normalizedNew = normalizeTitle(titleStr);
  const duplicate = existingTitles.some((item) => {
    const normExisting = normalizeTitle(item?.title);
    if (normalizedNew.length > 0 && normExisting.length > 0) {
      return normExisting === normalizedNew;
    }
    return (item?.title || '').trim().toLowerCase() === titleStr.toLowerCase();
  });

  if (duplicate) {
    const err = new Error('Цей тайтл вже є у твоєму списку!');
    err.statusCode = 400;
    throw err;
  }

  return itemRepository.create({ ...data, user: userId });
}

async function updateItem(itemId, userId, body) {
  const data = sanitize(body);

  if (data.status !== undefined && !VALID_STATUSES.includes(data.status)) {
    const err = new Error('Невалідний статус тайтла');
    err.statusCode = 400;
    throw err;
  }

  const updated = await itemRepository.updateUserItem(itemId, userId, data);
  if (!updated) {
    const err = new Error('Запис не знайдено');
    err.statusCode = 404;
    throw err;
  }
  return updated;
}

async function deleteItem(itemId, userId) {
  const deleted = await itemRepository.deleteUserItem(itemId, userId);
  if (!deleted) {
    const err = new Error('Запис не знайдено');
    err.statusCode = 404;
    throw err;
  }
  return { message: 'Видалено' };
}

async function toggleLike(itemId, userId) {
  const result = await itemRepository.toggleLike(itemId, userId);
  if (!result) {
    const err = new Error('Запис не знайдено');
    err.statusCode = 404;
    throw err;
  }
  return result;
}

async function getFeed() {
  return itemRepository.getFeed(40);
}

module.exports = {
  getAll,
  addItem,
  updateItem,
  deleteItem,
  toggleLike,
  getFeed,
};
