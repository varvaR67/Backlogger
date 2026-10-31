import client from './client.js';

export const chat = ({ prompt, mode = 'games', lang = 'uk', history = [] }) =>
  client.post('/api/ai/chat', { prompt, mode, lang, history }).then((res) => res.data);

export const aiApi = {
  chat,
};

export default aiApi;

