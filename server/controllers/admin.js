const pool = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    const [eventsCount] = await pool.query('SELECT COUNT(*) as count FROM events');
    const [registrationsCount] = await pool.query('SELECT COUNT(*) as count FROM registrations');
    const [usersCount] = await pool.query('SELECT COUNT(*) as count FROM users');

    res.json({
      totalEvents: eventsCount[0].count,
      totalRegistrations: registrationsCount[0].count,
      totalUsers: usersCount[0].count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, role, college, department, year, created_at FROM users ORDER BY created_at DESC');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'organizer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllEventsReport = async (req, res) => {
  try {
    const [events] = await pool.query(`
      SELECT e.id, e.title, e.category, e.date, e.status, e.capacity, e.registered_count,
             (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.attendance_status = 'attended') as attended_count
      FROM events e ORDER BY e.date DESC
    `);
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
