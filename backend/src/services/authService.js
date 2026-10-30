// backend/src/services/authService.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { userRepository } = require('../repositories');

function generateToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '30d' }
  );
}

async function register(username, password) {
  const cleanUsername = typeof username === 'string' ? username.trim() : '';
  const cleanPassword = typeof password === 'string' ? password : '';

  if (cleanUsername.length < 2 || cleanUsername.length > 32) {
    const err = new Error('Нікнейм має містити від 2 до 32 символів');
    err.statusCode = 400;
    throw err;
  }

  if (cleanPassword.length < 6 || cleanPassword.length > 72) {
    const err = new Error('Пароль має містити від 6 до 72 символів');
    err.statusCode = 400;
    throw err;
  }

  const existing = await userRepository.findByUsername(cleanUsername);
  if (existing) {
    const err = new Error('Цей нікнейм вже зайнятий');
    err.statusCode = 400;
    throw err;
  }

  const user = await userRepository.create({
    username: cleanUsername,
    password: cleanPassword,
  });

  const token = generateToken(user);
  return { token, username: user.username };
}

async function login(username, password) {
  const cleanUsername = typeof username === 'string' ? username.trim() : '';
  const cleanPassword = typeof password === 'string' ? password : '';

  if (!cleanUsername || !cleanPassword || cleanPassword.length > 72) {
    const err = new Error('Неправильний нікнейм або пароль');
    err.statusCode = 401;
    throw err;
  }

  const user = await userRepository.findByUsernameWithPassword(cleanUsername);
  if (!user) {
    const err = new Error('Неправильний нікнейм або пароль');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(cleanPassword, user.password);
  if (!isMatch) {
    const err = new Error('Неправильний нікнейм або пароль');
    err.statusCode = 401;
    throw err;
  }

  const token = generateToken(user);
  return { token, username: user.username };
}

module.exports = { register, login, generateToken };
