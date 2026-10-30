// backend/src/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const userController = require('../controllers/userController');
const steamController = require('../controllers/steamController');

router.use(auth);

router.get('/me', userController.getProfile);
router.patch('/me', userController.updateProfile);
router.get('/leaderboard', userController.getLeaderboard);

router.post('/me/steam', steamController.syncSteam);
router.delete('/me/steam', steamController.unlinkSteam);
router.get('/me/steam-status', steamController.getLiveStatus);

module.exports = router;
