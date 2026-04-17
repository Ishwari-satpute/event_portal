const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedback');
const { verifyToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

router.post('/', verifyToken, checkRole('student'), feedbackController.submitFeedback);
router.get('/event/:id', verifyToken, checkRole('organizer', 'admin'), feedbackController.getEventFeedback);
router.get('/event/:id/summary', verifyToken, checkRole('organizer', 'admin'), feedbackController.getFeedbackSummary);

module.exports = router;
