// backend/src/services/userService.js
const userRepository = require('../repositories/userRepository');
const itemRepository = require('../repositories/itemRepository');
const { calculateUserXpFromItems, calculateXpFromStats } = require('../utils/xp');

const ALLOWED_AVATAR_PRESETS = new Set(['cyber', 'ghost', 'rocket', 'crown', 'sword', 'shield']);
const ALLOWED_AVATAR_DOMAINS = [
  'steamstatic.com', 'akamaihd.net', 'gravatar.com', 'githubusercontent.com',
  'imgur.com', 'discordapp.com', 'googleusercontent.com', 'tmdb.org', 'rawg.io'
];

function isValidAvatarValue(val) {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (ALLOWED_AVATAR_PRESETS.has(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_AVATAR_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

async function getProfile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) {
    const err = new Error('Користувача не знайдено');
    err.statusCode = 404;
    throw err;
  }

  const items = await itemRepository.findForXp(userId);
  const xpStats = calculateUserXpFromItems(items);

  return { ...(user.toObject ? user.toObject() : user), ...xpStats };
}

async function updateProfile(userId, { avatar, customTitle, accentColor, favoriteGameId }) {
  const updateData = {};

  if (avatar !== undefined) {
    const trimmedAvatar = String(avatar).trim();
    if (!isValidAvatarValue(trimmedAvatar)) {
      const err = new Error('Дозволені лише стандартні аватарки або безпечні HTTPS-посилання (Steam, Gravatar, Imgur, GitHub)');
      err.statusCode = 400;
      throw err;
    }
    updateData.avatar = trimmedAvatar;
  }

  if (typeof customTitle === 'string') {
    updateData.customTitle = customTitle.trim().slice(0, 32);
  }

  if (typeof accentColor === 'string') {
    updateData.accentColor = accentColor.trim().slice(0, 20);
  }

  if (typeof favoriteGameId === 'string') {
    updateData.favoriteGameId = favoriteGameId.trim();
  }

  const updatedUser = await userRepository.updateById(userId, updateData);
  if (!updatedUser) {
    const err = new Error('Користувача не знайдено');
    err.statusCode = 404;
    throw err;
  }

  const items = await itemRepository.findForXp(userId);
  const xpStats = calculateUserXpFromItems(items);

  return { ...(updatedUser.toObject ? updatedUser.toObject() : updatedUser), ...xpStats };
}

async function getLeaderboard() {
  const stats = await itemRepository.getLeaderboardStats();
  const users = await userRepository.findAll();

  const statsMap = new Map(stats.map((s) => [String(s._id), s]));

  const leaderboard = users.map((user) => {
    const userId = String(user._id || user.id);
    const s = statsMap.get(userId) || {
      totalGames: 0, completedGames: 0, ratedCount: 0, commentedCount: 0, totalLikesReceived: 0, totalHours: 0
    };
    const xpData = calculateXpFromStats(s);

    return {
      _id: userId,
      username: user.username,
      avatar: isValidAvatarValue(user.avatar) ? user.avatar : 'cyber',
      customTitle: user.customTitle || 'Дослідник всесвітів',
      accentColor: user.accentColor || 'indigo',
      steamSynced: Boolean(user.steamSynced),
      totalGames: xpData.totalGames,
      completedGames: xpData.completedGames,
      totalHours: xpData.totalHours,
      xp: xpData.xp,
      level: xpData.level
    };
  });

  leaderboard.sort((a, b) => (b.xp || 0) - (a.xp || 0));
  return leaderboard.slice(0, 50);
}

module.exports = {
  getProfile,
  updateProfile,
  getLeaderboard,
  isValidAvatarValue,
};
