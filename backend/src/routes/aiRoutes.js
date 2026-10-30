// backend/src/routes/aiRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { createRateLimiter } = require('../middlewares/rateLimit');
const aiController = require('../controllers/aiController');

const getUserId = (req) => req.user?.id || req.user?._id || req.user?.userId;

const aiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Забагато запитів до ШІ-помічника (максимум 10 на хвилину). Зачекай трохи!',
  getKey: (req) => String(getUserId(req) || req.ip)
});

router.use(auth);

router.post('/chat', aiRateLimiter, aiController.chat);

module.exports = router;

