// backend/src/middlewares/auth.js
const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Немає токена авторизації' });
  }

  const rawToken = authHeader.split(' ')[1]?.replace(/^["']|["']$/g, '').trim();
  if (!rawToken || rawToken === 'null' || rawToken === 'undefined') {
    return res.status(401).json({ message: 'Немає токена авторизації' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'secret_key';
    const decoded = jwt.verify(rawToken, secret, { ignoreExpiration: true });
    req.user = decoded;
    req.userId = decoded.id || decoded.userId || decoded._id;
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Недійсний або прострочений токен' });
  }
}

auth.auth = auth;
auth.authMiddleware = auth;
module.exports = auth;