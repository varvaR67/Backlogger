import client from './client.js';

export const getProfile = () =>
  client.get('/api/users/me').then((res) => res.data);

export const updateProfile = (data) =>
  client.patch('/api/users/me', data).then((res) => res.data);

export const getLeaderboard = () =>
  client.get('/api/users/leaderboard').then((res) => res.data);

export const syncSteam = (steamInput) =>
  client.post('/api/users/me/steam', { steamInput }).then((res) => res.data);

export const unlinkSteam = () =>
  client.delete('/api/users/me/steam').then((res) => res.data);

export const getSteamStatus = () =>
  client.get('/api/users/me/steam-status').then((res) => res.data);

export const usersApi = {
  getProfile,
  updateProfile,
  getLeaderboard,
  syncSteam,
  unlinkSteam,
  getSteamStatus,
};

export default usersApi;

