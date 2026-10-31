import client from './client.js';

export const getAll = () =>
  client.get('/api/items').then((res) => res.data);

export const create = (data) =>
  client.post('/api/items', data).then((res) => res.data);

export const update = (id, data) =>
  client.patch(`/api/items/${id}`, data).then((res) => res.data);

export const remove = (id) =>
  client.delete(`/api/items/${id}`).then((res) => res.data);

export const toggleLike = (id) =>
  client.post(`/api/items/${id}/likes`).then((res) => res.data);

export const getFeed = () =>
  client.get('/api/items/feed').then((res) => res.data);

export const itemsApi = {
  getAll,
  create,
  update,
  remove,
  toggleLike,
  getFeed,
};

export default itemsApi;

