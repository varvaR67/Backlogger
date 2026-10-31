import client from './client.js';

// Playlists
export const getPlaylists = () =>
  client.get('/api/playlists').then((res) => res.data);

export const createPlaylist = (data) =>
  client.post('/api/playlists', data).then((res) => res.data);

export const deletePlaylist = (id) =>
  client.delete(`/api/playlists/${id}`).then((res) => res.data);

export const likePlaylist = (id) =>
  client.post(`/api/playlists/${id}/likes`).then((res) => res.data);

// Discussions
export const getDiscussions = () =>
  client.get('/api/discussions').then((res) => res.data);

export const createDiscussion = (data) =>
  client.post('/api/discussions', data).then((res) => res.data);

export const replyDiscussion = (id, text) =>
  client.post(`/api/discussions/${id}/replies`, { text }).then((res) => res.data);

export const likeDiscussion = (id) =>
  client.post(`/api/discussions/${id}/likes`).then((res) => res.data);

export const communityApi = {
  getPlaylists,
  createPlaylist,
  deletePlaylist,
  likePlaylist,
  getDiscussions,
  createDiscussion,
  replyDiscussion,
  likeDiscussion,
};

export default communityApi;

