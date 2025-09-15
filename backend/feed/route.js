const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const feedController = require('./controller');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Feed CRUD operations
router.post('/', feedController.createFeed);
router.get('/', feedController.getAllFeeds);
router.get('/my', feedController.getMyFeeds);
router.get('/:id', feedController.getFeedById);
router.put('/:id', feedController.updateFeed);
router.delete('/:id', feedController.deleteFeed);

// Feed interactions
router.post('/:id/like', feedController.likeFeed);
router.post('/:id/comment', feedController.addComment);
router.post('/:id/pin', feedController.togglePinFeed);

module.exports = router;
