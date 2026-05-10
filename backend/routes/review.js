const express = require('express');
const router = express.Router();
const { verifyToken, requireManager } = require('../middleware/auth');
const reviewController = require('../controllers/reviewController');

router.put('/approve/:id', verifyToken, requireManager, reviewController.approveRequest);
router.put('/reject/:id', verifyToken, requireManager, reviewController.rejectRequest);

module.exports = router;
