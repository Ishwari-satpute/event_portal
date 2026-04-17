const express = require('express');
const router = express.Router();
const eventController = require('../controllers/events');
const { verifyToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getEventById);
router.post('/', verifyToken, checkRole('organizer', 'admin'), eventController.createEvent);
router.put('/:id', verifyToken, checkRole('organizer', 'admin'), eventController.updateEvent);
router.delete('/:id', verifyToken, checkRole('admin'), eventController.deleteEvent);
router.get('/:id/registrations', verifyToken, checkRole('organizer', 'admin'), eventController.getEventRegistrations);
router.get('/:id/attendance-report', verifyToken, checkRole('organizer', 'admin'), eventController.generateAttendanceReport);

module.exports = router;
