// backend/src/routes/playlistRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const validateObjectId = require('../middlewares/validateObjectId');
const playlistController = require('../controllers/playlistController');

router.use(auth);

router.get('/', playlistController.getAll);
router.post('/', playlistController.create);
router.delete('/:id', validateObjectId, playlistController.deletePlaylist);

router.post('/:id/likes', validateObjectId, playlistController.toggleLike);
router.post('/:id/like', validateObjectId, playlistController.toggleLike);

module.exports = router;
