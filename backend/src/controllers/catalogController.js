// backend/src/controllers/catalogController.js
const catalogService = require('../services/catalogService');

async function searchGames(req, res, next) {
  try {
    const { q, genre, category, year, sort } = req.query;
    const results = await catalogService.searchGames({ q, genre, category, year, sort });
    return res.status(200).json(results);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function searchMedia(req, res, next) {
  try {
    const { q, genre, category, year, sort } = req.query;
    const results = await catalogService.searchMedia({ q, genre, category, year, sort });
    return res.status(200).json(results);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function getTopMovies(req, res, next) {
  try {
    const results = await catalogService.getTopMovies();
    return res.status(200).json(results);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function getTrending(req, res, next) {
  try {
    const results = await catalogService.getTrending();
    return res.status(200).json(results);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

module.exports = {
  searchGames,
  searchMedia,
  getTopMovies,
  getTrending,
};

