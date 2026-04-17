const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, college, department, year } = req.body;
    const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) return res.status(400).json({ message: 'Email already exists. Please login.' });

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    
    const userRole = role && ['student', 'organizer', 'admin'].includes(role) ? role : 'student';

    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role, college, department, year) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, email, password_hash, userRole, college || null, department || null, year || null]
    );

    const token = generateToken(result.insertId, userRole);
    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { id: result.insertId, name, email, role: userRole }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) return res.status(400).json({ message: 'Invalid credentials' });

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = generateToken(user.id, user.role);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    const [admins] = await pool.query('SELECT * FROM admins WHERE username = ?', [username]);
    if (admins.length === 0) return res.status(400).json({ message: 'Invalid admin credentials' });

    const admin = admins[0];
    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) return res.status(400).json({ message: 'Invalid admin credentials' });

    const token = generateToken(admin.id, 'admin'); 
    res.json({
      token,
      user: { id: admin.id, username: admin.username, role: 'admin' }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    if (req.user.role === 'admin') {
       const [admins] = await pool.query('SELECT id, username, email FROM admins WHERE id = ?', [req.user.id]);
       return res.json({ ...admins[0], role: 'admin' });
    }
    const [users] = await pool.query(
      'SELECT id, name, email, role, college, department, year FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// In-memory store for reset tokens (simplified for local development)
const resetTokens = new Map();

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      // Return 200 even if not found to prevent email enumeration
      return res.json({ message: 'If an account exists, a reset link was sent.' });
    }

    const token = Math.random().toString(36).slice(-8); // Generate 8 char random token
    resetTokens.set(token, { email, expiry: Date.now() + 3600000 }); // 1 hour expiry

    const { sendPasswordResetEmail } = require('../utils/emailService');
    await sendPasswordResetEmail(users[0], token);

    res.json({ message: 'If an account exists, a reset link was sent.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const resetData = resetTokens.get(token);

    if (!resetData || resetData.expiry < Date.now()) {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);

    await pool.query('UPDATE users SET password_hash = ? WHERE email = ?', [password_hash, resetData.email]);
    resetTokens.delete(token); // clear token

    res.json({ message: 'Password has been reset successfully. You can now login.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
