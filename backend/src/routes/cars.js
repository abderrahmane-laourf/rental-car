const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');
const { authMiddleware, isAdmin } = require('../middleware/auth');

// Public routes
router.get('/', carController.getAllCars);
router.get('/:id', carController.getCarById);

// Admin only routes
router.post('/', authMiddleware, isAdmin, carController.uploadImage, carController.addCar);
router.put('/:id', authMiddleware, isAdmin, carController.uploadImage, carController.updateCar);
router.delete('/:id', authMiddleware, isAdmin, carController.deleteCar);
router.patch('/:id/toggle-availability', authMiddleware, isAdmin, carController.toggleAvailability);

module.exports = router;
