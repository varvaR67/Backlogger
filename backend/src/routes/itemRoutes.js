// backend/src/routes/itemRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const validateObjectId = require('../middlewares/validateObjectId');
const itemController = require('../controllers/itemController');

router.use(auth);

router.get('/', itemController.getAll);
router.post('/', itemController.addItem);

router.get('/feed', itemController.getFeed);

router.patch('/:id', validateObjectId, itemController.updateItem);
router.put('/:id', validateObjectId, itemController.updateItem);
router.delete('/:id', validateObjectId, itemController.deleteItem);

router.post('/:id/likes', validateObjectId, itemController.toggleLike);
router.post('/:id/like', validateObjectId, itemController.toggleLike);

module.exports = router;
