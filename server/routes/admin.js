const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');
const { verifyToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

router.get('/dashboard', verifyToken, checkRole('admin'), adminController.getDashboardStats);
router.get('/users', verifyToken, checkRole('admin'), adminController.getAllUsers);
router.put('/users/:id/role', verifyToken, checkRole('admin'), adminController.changeUserRole);
router.get('/reports/events', verifyToken, checkRole('admin'), adminController.getAllEventsReport);

module.exports = router;
