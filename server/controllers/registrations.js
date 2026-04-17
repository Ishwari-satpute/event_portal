const pool = require('../config/db');
const { sendConfirmationEmail } = require('../utils/emailService');

exports.registerForEvent = async (req, res) => {
  try {
    const { event_id } = req.body;
    const user_id = req.user.id;

    // The BEFORE INSERT trigger will throw an error if the event is full
    const [result] = await pool.query(
      'INSERT INTO registrations (event_id, user_id) VALUES (?, ?)',
      [event_id, user_id]
    );

    // Fetch user and event details for the email
    const [users] = await pool.query('SELECT name, email FROM users WHERE id = ?', [user_id]);
    const [events] = await pool.query('SELECT title, date, time, venue FROM events WHERE id = ?', [event_id]);
    
    if (users.length > 0 && events.length > 0) {
      await sendConfirmationEmail(users[0], events[0], result.insertId);
      await pool.query('UPDATE registrations SET confirmation_sent = TRUE WHERE id = ?', [result.insertId]);
    }

    res.status(201).json({ message: 'Successfully registered for event', registrationId: result.insertId });
  } catch (error) {
    if (error.sqlState === '45000') {
      return res.status(400).json({ message: 'Event registration is full' });
    }
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }
    res.status(500).json({ message: error.message });
  }
};

exports.getMyRegistrations = async (req, res) => {
  try {
    const [registrations] = await pool.query(
      `SELECT r.id as registration_id, r.registration_date, r.attendance_status, 
              e.id as event_id, e.title, e.date, e.time, e.venue, e.status, e.banner_url 
       FROM registrations r 
       JOIN events e ON r.event_id = e.id 
       WHERE r.user_id = ? ORDER BY e.date ASC`,
      [req.user.id]
    );
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.markAttendance = async (req, res) => {
  try {
    const { status } = req.body; // 'attended' or 'absent'
    await pool.query('UPDATE registrations SET attendance_status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Attendance marked successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.cancelRegistration = async (req, res) => {
  try {
    const regId = req.params.id;
    if (req.user.role !== 'admin') {
       const [reg] = await pool.query('SELECT user_id FROM registrations WHERE id = ?', [regId]);
       if (reg.length === 0 || reg[0].user_id !== req.user.id) {
           return res.status(403).json({ message: 'Unauthorized to cancel this registration' });
       }
    }
    await pool.query('DELETE FROM registrations WHERE id = ?', [regId]);
    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
