const pool = require('../config/db');
const { generateReport } = require('../utils/reportGenerator');

exports.getAllEvents = async (req, res) => {
  try {
    const { category, date, status } = req.query;
    let query = 'SELECT * FROM events WHERE 1=1';
    let queryParams = [];

    if (category) { query += ' AND category = ?'; queryParams.push(category); }
    if (date) { query += ' AND date = ?'; queryParams.push(date); }
    if (status) { query += ' AND status = ?'; queryParams.push(status); }
    
    query += ' ORDER BY date ASC, time ASC';

    const [events] = await pool.query(query, queryParams);
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (events.length === 0) return res.status(404).json({ message: 'Event not found' });
    res.json(events[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const { title, description, category, date, time, venue, capacity, banner_url } = req.body;
    const [result] = await pool.query(
      'INSERT INTO events (title, description, category, date, time, venue, capacity, banner_url, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, category, date, time, venue, capacity, banner_url, req.user.id]
    );
    res.status(201).json({ message: 'Event created successfully', eventId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const { title, description, category, date, time, venue, capacity, banner_url, status } = req.body;
    const eventId = req.params.id;
    
    const [events] = await pool.query('SELECT created_by FROM events WHERE id = ?', [eventId]);
    if (events.length === 0) return res.status(404).json({ message: 'Event not found' });
    
    if (req.user.role !== 'admin' && events[0].created_by !== req.user.id) {
       return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    await pool.query(
      'UPDATE events SET title=?, description=?, category=?, date=?, time=?, venue=?, capacity=?, banner_url=?, status=? WHERE id=?',
      [title, description, category, date, time, venue, capacity, banner_url, status || 'open', eventId]
    );
    res.json({ message: 'Event updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getEventRegistrations = async (req, res) => {
  try {
    const [registrations] = await pool.query(
      `SELECT r.id, r.registration_date, r.attendance_status, u.name, u.email, u.college, u.department, u.year 
       FROM registrations r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.event_id = ?`,
      [req.params.id]
    );
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.generateAttendanceReport = async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (events.length === 0) return res.status(404).json({ message: 'Event not found' });

    const [registrations] = await pool.query(
      `SELECT u.name, u.email, u.department, u.year, r.registration_date, r.attendance_status 
       FROM registrations r JOIN users u ON r.user_id = u.id WHERE r.event_id = ?`,
      [req.params.id]
    );

    const reportBuffer = await generateReport(events[0], registrations);
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=attendance_${req.params.id}.xlsx`);
    res.send(reportBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
