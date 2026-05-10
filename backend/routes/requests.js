const express = require('express');
const router = express.Router();
const { verifyToken, requireManager } = require('../middleware/auth');
const requestController = require('../controllers/requestController');

// Get all requests (authenticated users based on role)
router.get('/', verifyToken, requestController.getRequests);

// Get requests for the current user
router.get('/my', verifyToken, requestController.getMyRequests);

// Get request by ID
router.get('/:id', verifyToken, requestController.getRequestById);

// Create request
router.post('/', verifyToken, requestController.createRequest);

// Update request
router.put('/:id', verifyToken, requestController.updateRequest);

// Delete request
router.delete('/:id', verifyToken, requestController.deleteRequest);

// Withdraw request
router.put('/:id/withdraw', verifyToken, requestController.withdrawRequest);

module.exports = router;