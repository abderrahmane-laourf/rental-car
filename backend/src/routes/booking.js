const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authMiddleware, isAdmin, isUser, isOwnerOrAdmin } = require('../middleware/auth');

// User routes
router.post('/', authMiddleware, isUser, bookingController.createBooking);
router.get('/my-bookings', authMiddleware, isUser, bookingController.getUserBookings);

// Flexible routes: owner or admin
router.get('/:id', authMiddleware, isOwnerOrAdmin(), bookingController.getBookingById);
router.patch('/:id/cancel', authMiddleware, isOwnerOrAdmin(), bookingController.cancelBooking);

// Admin only
router.get('/', authMiddleware, isAdmin, bookingController.getAllBookings);
router.patch('/:id/status', authMiddleware, isAdmin, bookingController.updateBookingStatus);

module.exports = router;
