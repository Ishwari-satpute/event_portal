const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrations');
const { verifyToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

router.post('/', verifyToken, checkRole('student'), registrationController.registerForEvent);
router.get('/my-registrations', verifyToken, checkRole('student'), registrationController.getMyRegistrations);
router.put('/:id/attendance', verifyToken, checkRole('organizer', 'admin'), registrationController.markAttendance);
router.delete('/:id', verifyToken, checkRole('student', 'admin'), registrationController.cancelRegistration);

module.exports = router;
