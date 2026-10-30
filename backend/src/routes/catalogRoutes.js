// backend/src/routes/catalogRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const catalogController = require('../controllers/catalogController');

router.use(auth);

router.get('/games', catalogController.searchGames);
router.get('/media', catalogController.searchMedia);
router.get('/top-movies', catalogController.getTopMovies);
router.get('/trending', catalogController.getTrending);

module.exports = router;

