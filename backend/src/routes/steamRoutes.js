// backend/src/routes/steamRoutes.js
const express = require('express');
const router = express.Router();
const steamController = require('../controllers/steamController');

// Правильний імпорт, як у itemRoutes.js
const auth = require('../middlewares/auth'); 

router.post('/sync', auth, steamController.syncSteam);
router.post('/unlink', auth, steamController.unlinkSteam);
router.get('/status', auth, steamController.getLiveStatus);

module.exports = router;