// backend/src/routes/discussionRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const validateObjectId = require('../middlewares/validateObjectId');
const discussionController = require('../controllers/discussionController');

router.use(auth);

router.get('/', discussionController.getAll);
router.post('/', discussionController.create);

router.post('/:id/replies', validateObjectId, discussionController.addReply);
router.post('/:id/reply', validateObjectId, discussionController.addReply);

router.post('/:id/likes', validateObjectId, discussionController.toggleLike);
router.post('/:id/like', validateObjectId, discussionController.toggleLike);

module.exports = router;
