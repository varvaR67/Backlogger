import client from './client.js';

export const searchGames = (params = {}) =>
  client.get('/api/catalog/games', { params }).then((res) => res.data);

export const searchMedia = (params = {}) =>
  client.get('/api/catalog/media', { params }).then((res) => res.data);

export const getTopMovies = () =>
  client.get('/api/catalog/top-movies').then((res) => res.data);

export const getTrending = () =>
  client.get('/api/catalog/trending').then((res) => res.data);

export const catalogApi = {
  searchGames,
  searchMedia,
  getTopMovies,
  getTrending,
};

export default catalogApi;

