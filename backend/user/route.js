const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { userValidation } = require('../util/validation');
const userController = require('./controller');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Get logged-in user details
router.get('/me', userController.getLoggedInUserData);

// Update user details
router.put('/me', userValidation.updateUser, userController.updateUserDetails);

module.exports = router;
