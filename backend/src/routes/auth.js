const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');

// Public routes
router.post('/register-user', authController.registerUser);
router.post('/register-admin', authController.registerAdmin);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Protected routes
router.get('/profile', authMiddleware, authController.getProfile);
router.post('/logout', authMiddleware, authController.logout);

// Test route
router.get('/test', authMiddleware, (req, res) => {
  res.json({
    message: 'Auth is working!',
    user: req.user
  });
});

module.exports = router;
