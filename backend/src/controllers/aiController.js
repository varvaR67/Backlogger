// backend/src/controllers/aiController.js
const aiService = require('../services/aiService');

const getUserId = (req) => req.user?.id || req.user?._id || req.user?.userId;

async function chat(req, res, next) {
  try {
    const userId = getUserId(req);
    const { prompt, mode, lang, history } = req.body || {};
    const result = await aiService.generateChatResponse(userId, { prompt, mode, lang, history });
    return res.status(200).json(result);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ message: err.message });
    }
    next(err);
  }
}

module.exports = {
  chat,
};

