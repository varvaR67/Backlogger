// backend/src/services/steamService.js
const axios = require('axios');
const { userRepository, itemRepository } = require('../repositories');

const STEAM_API = 'https://api.steampowered.com';

const isGameItem = (item) => !item.mediaType || item.mediaType === 'game';

const normalizeTitle = (str) => {
  if (typeof str !== 'string') return '';
  const cleaned = str.toLowerCase().replace(/[^a-z0-9а-яіїєґ]/gi, '');
  return cleaned.length > 0 ? cleaned : str.toLowerCase().trim();
};

/**
 * Extract a 64-bit Steam ID from various input formats.
 */
async function resolveSteamId(steamInput) {
  const input = String(steamInput || '').trim();

  if (/^\d{17}$/.test(input)) return input;

  const vanityMatch = input.match(/steamcommunity\.com\/id\/([^/]+)/i);
  const profileMatch = input.match(/steamcommunity\.com\/profiles\/(\d{17})/i);

  if (profileMatch) return profileMatch[1];

  const vanityName = vanityMatch ? vanityMatch[1] : input;
  const key = process.env.STEAM_API_KEY;

  if (!key) {
    const err = new Error('Steam API key not configured');
    err.statusCode = 500;
    throw err;
  }

  try {
    const { data } = await axios.get(
      `${STEAM_API}/ISteamUser/ResolveVanityURL/v1`,
      { params: { key, vanityurl: vanityName } }
    );

    if (data?.response?.success === 1 && data.response.steamid) {
      return data.response.steamid;
    }
  } catch (err) {
    console.warn('Не вдалося отримати SteamID через ResolveVanityURL:', err.message);
  }

  const err = new Error('Не вдалося знайти Steam профіль');
  err.statusCode = 400;
  throw err;
}

/**
 * Sync a user's Steam library into the backlog with Auto-Cleanup (games only).
 */
async function syncLibrary(userId, steamInput) {
  const steamId = await resolveSteamId(steamInput);
  const key = process.env.STEAM_API_KEY;

  const { data: gamesData } = await axios.get(
    `${STEAM_API}/IPlayerService/GetOwnedGames/v1`,
    {
      params: {
        key,
        steamid: steamId,
        include_appinfo: true,
        include_played_free_games: true,
      },
    }
  );

  const games = gamesData?.response?.games;
  if (!games || games.length === 0) {
    const err = new Error('Профіль приватний або бібліотека порожня. Відкрийте налаштування приватності Steam.');
    err.statusCode = 400;
    throw err;
  }

  let userProfile = null;
  try {
    const { data: profileData } = await axios.get(
      `${STEAM_API}/ISteamUser/GetPlayerSummaries/v2`,
      { params: { key, steamids: steamId } }
    );
    userProfile = profileData?.response?.players?.[0] || null;
  } catch (err) {
    console.warn('Не вдалося завантажити профіль Steam:', err.message);
  }

  const existingItems = await itemRepository.findByUser(userId);
  // Працюємо виключно з іграми, щоб ніколи не зачепити фільми, серіали чи аніме
  const existingGames = existingItems.filter(isGameItem);

  // --- СМАРТ-ОЧИСТКА ДУБЛІКАТІВ (ТІЛЬКИ ІГРИ) ---
  const uniqueGamesMap = new Map();
  const duplicatesToRemove = [];

  for (const item of existingGames) {
    const normTitle = normalizeTitle(item.title);
    if (!normTitle) continue;

    if (uniqueGamesMap.has(normTitle)) {
      const existingBest = uniqueGamesMap.get(normTitle);

      // Оцінюємо, яка картка "цінніша" (має Steam ID або більше годин)
      const currentScore = (item.steamAppId ? 1000 : 0) + (item.playtime || 0);
      const bestScore = (existingBest.steamAppId ? 1000 : 0) + (existingBest.playtime || 0);

      if (currentScore > bestScore) {
        duplicatesToRemove.push(existingBest._id);
        uniqueGamesMap.set(normTitle, item);
      } else {
        duplicatesToRemove.push(item._id);
      }
    } else {
      uniqueGamesMap.set(normTitle, item);
    }
  }

  if (duplicatesToRemove.length > 0) {
    await itemRepository.bulkWrite(
      duplicatesToRemove.map((id) => ({ deleteOne: { filter: { _id: id } } }))
    );
  }

  const cleanExistingGames = Array.from(uniqueGamesMap.values());
  // ----------------------------------------------

  const bulkOps = [];
  let syncedCount = 0;
  let importedCount = 0;

  for (const game of games) {
    const appId = String(game.appid);
    const steamPlaytime = Math.round(((game.playtime_forever || 0) / 60) * 10) / 10;
    const normalizedSteamTitle = normalizeTitle(game.name);

    const existing = cleanExistingGames.find(
      (item) =>
        item.steamAppId === appId ||
        (Boolean(normalizedSteamTitle) &&
          Boolean(normalizeTitle(item.title)) &&
          normalizeTitle(item.title) === normalizedSteamTitle)
    );

    if (existing) {
      const updates = {};
      if (!existing.steamAppId) updates.steamAppId = appId;
      if (steamPlaytime > (existing.playtime || 0)) updates.playtime = steamPlaytime;
      if (steamPlaytime > 0 && existing.status === 'backlog') updates.status = 'playing';
      if (!existing.mediaType) updates.mediaType = 'game';

      if (Object.keys(updates).length > 0) {
        bulkOps.push({
          updateOne: {
            filter: { _id: existing._id },
            update: { $set: updates },
          },
        });
      }
      syncedCount++;
    } else {
      const imageUrl = `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${appId}/library_600x900.jpg`;

      bulkOps.push({
        insertOne: {
          document: {
            user: userId,
            title: game.name,
            mediaType: 'game',
            status: steamPlaytime > 0 ? 'playing' : 'backlog',
            playtime: steamPlaytime,
            steamAppId: appId,
            imageUrl,
          },
        },
      });
      importedCount++;
    }
  }

  if (bulkOps.length > 0) {
    await itemRepository.bulkWrite(bulkOps);
  }

  await userRepository.updateSteamSync(userId, true, steamId);

  const items = await itemRepository.findByUser(userId);

  return { items, syncedCount, importedCount, userProfile };
}

/**
 * Unlink Steam from a user account.
 */
async function unlinkSteam(userId) {
  return await userRepository.updateSteamSync(userId, false, '');
}

/**
 * Read-only live status: check if the user is currently in a Steam game.
 */
async function getLiveStatus(userId) {
  const fallback = { synced: false, inGame: false };

  try {
    const user = await userRepository.findById(userId);
    if (!user || !user.steamSynced || !user.steamId || !process.env.STEAM_API_KEY) {
      return fallback;
    }

    const key = process.env.STEAM_API_KEY;
    const { data } = await axios.get(
      `${STEAM_API}/ISteamUser/GetPlayerSummaries/v2`,
      { params: { key, steamids: user.steamId } }
    );

    const player = data?.response?.players?.[0];
    const inGame = !!(player && player.gameextrainfo);
    const gameTitle = player?.gameextrainfo || null;

    const items = await itemRepository.findByUser(userId);
    let matchedItemId = null;

    if (inGame && gameTitle) {
      const normalizedGame = normalizeTitle(gameTitle);
      const match = items.find(
        (item) =>
          isGameItem(item) &&
          Boolean(normalizedGame) &&
          Boolean(normalizeTitle(item.title)) &&
          normalizeTitle(item.title) === normalizedGame
      );
      if (match) matchedItemId = match._id;
    }

    return { synced: true, inGame, gameTitle, matchedItemId };
  } catch (err) {
    console.warn('Помилка перевірки live-статусу Steam:', err.message);
    return fallback;
  }
}

module.exports = { resolveSteamId, syncLibrary, unlinkSteam, getLiveStatus };