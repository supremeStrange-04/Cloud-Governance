const express = require('express');
const router = express.Router();
const { verifyToken, requireManager } = require('../middleware/auth');
const reportController = require('../controllers/reportController');

router.get('/summary', verifyToken, requireManager, reportController.getSummary);
router.get('/high-cost', verifyToken, requireManager, reportController.getHighCost);

module.exports = router;
