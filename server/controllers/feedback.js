const pool = require('../config/db');

exports.submitFeedback = async (req, res) => {
  try {
    const { event_id, rating, comments, suggestions, overall_experience } = req.body;
    const user_id = req.user.id;

    const [registrations] = await pool.query(
      'SELECT attendance_status FROM registrations WHERE event_id = ? AND user_id = ? AND attendance_status IN ("registered", "attended")',
      [event_id, user_id]
    );

    if (registrations.length === 0) {
      return res.status(403).json({ message: 'Only registered users can submit feedback' });
    }

    await pool.query(
      'INSERT INTO feedback (event_id, user_id, rating, comments, suggestions, overall_experience) VALUES (?, ?, ?, ?, ?, ?)',
      [event_id, user_id, rating, comments, suggestions, overall_experience]
    );

    res.status(201).json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'You have already submitted feedback for this event' });
    }
    res.status(500).json({ message: error.message });
  }
};

exports.getEventFeedback = async (req, res) => {
  try {
    const [feedbacks] = await pool.query(
      `SELECT f.*, u.name, u.department 
       FROM feedback f JOIN users u ON f.user_id = u.id 
       WHERE f.event_id = ? ORDER BY f.submitted_at DESC`,
      [req.params.id]
    );
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFeedbackSummary = async (req, res) => {
  try {
    const [result] = await pool.query(
      `SELECT 
        AVG(rating) as average_rating, 
        COUNT(*) as total_responses,
        SUM(CASE WHEN overall_experience = 'excellent' THEN 1 ELSE 0 END) as excellent_count,
        SUM(CASE WHEN overall_experience = 'good' THEN 1 ELSE 0 END) as good_count,
        SUM(CASE WHEN overall_experience = 'average' THEN 1 ELSE 0 END) as average_count,
        SUM(CASE WHEN overall_experience = 'poor' THEN 1 ELSE 0 END) as poor_count
       FROM feedback WHERE event_id = ?`,
      [req.params.id]
    );
    res.json(result[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
