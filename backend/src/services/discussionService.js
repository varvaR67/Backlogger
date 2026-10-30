// backend/src/services/discussionService.js
const discussionRepository = require('../repositories/discussionRepository');
const userRepository = require('../repositories/userRepository');

async function getAll() {
  return discussionRepository.findAll({}, 30);
}

async function create(userId, { title, body, tag, category }) {
  if (typeof title !== 'string' || typeof body !== 'string' || !title.trim() || !body.trim()) {
    const err = new Error('Заповни тему та текст');
    err.statusCode = 400;
    throw err;
  }

  const discussionData = {
    title: title.trim().slice(0, 150),
    body: body.trim().slice(0, 2000),
    tag: typeof tag === 'string' ? tag.trim().slice(0, 40) : 'Обговорення',
    category: category === 'games' ? 'games' : 'movies',
    user: userId,
  };

  return discussionRepository.create(discussionData);
}

async function addReply(discussionId, userId, text) {
  if (typeof text !== 'string' || !text.trim()) {
    const err = new Error('Введи відповідь');
    err.statusCode = 400;
    throw err;
  }

  const user = await userRepository.findById(userId);
  const reply = {
    username: user?.username || 'Геймер',
    avatar: user?.avatar || 'cyber',
    text: text.trim().slice(0, 1000),
  };

  const updated = await discussionRepository.addReply(discussionId, reply);
  if (!updated) {
    const err = new Error('Запис не знайдено');
    err.statusCode = 404;
    throw err;
  }
  return updated;
}

async function toggleLike(discussionId, userId) {
  const updated = await discussionRepository.toggleLike(discussionId, String(userId));
  if (!updated) {
    const err = new Error('Запис не знайдено');
    err.statusCode = 404;
    throw err;
  }
  return updated;
}

module.exports = {
  getAll,
  create,
  addReply,
  toggleLike,
};

