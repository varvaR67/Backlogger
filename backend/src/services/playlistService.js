// backend/src/services/playlistService.js
const playlistRepository = require('../repositories/playlistRepository');

async function getAll() {
  return playlistRepository.findAll();
}

async function create(userId, { title, desc, theme, category, games }) {
  if (typeof title !== 'string' || !title.trim() || !Array.isArray(games) || games.length === 0) {
    const err = new Error('Додай назву та тайтли');
    err.statusCode = 400;
    throw err;
  }

  const playlistData = {
    title: title.trim().slice(0, 120),
    desc: typeof desc === 'string' ? desc.trim().slice(0, 500) : '',
    theme: typeof theme === 'string' ? theme : 'indigo',
    category: category === 'movies' ? 'movies' : 'games',
    games: games.slice(0, 12),
    user: userId,
  };

  return playlistRepository.create(playlistData);
}

async function toggleLike(playlistId, userId) {
  const updated = await playlistRepository.toggleLike(playlistId, String(userId));
  if (!updated) {
    const err = new Error('Запис не знайдено');
    err.statusCode = 404;
    throw err;
  }
  return updated;
}

async function deletePlaylist(playlistId, userId) {
  const deleted = await playlistRepository.deleteUserPlaylist(playlistId, userId);
  if (!deleted) {
    const err = new Error('Запис не знайдено');
    err.statusCode = 404;
    throw err;
  }
  return { message: 'Видалено' };
}

module.exports = {
  getAll,
  create,
  toggleLike,
  deletePlaylist,
};

