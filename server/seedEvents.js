require('dotenv').config();
const mysql = require('mysql2/promise');

const seedEvents = async () => {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'college_events'
  });

  const events = [
    {
      title: 'Tech Symposium 2026',
      description: 'Annual college tech symposium featuring latest in AI, robotics, and cybersecurity.',
      category: 'fest',
      date: '2026-05-15',
      time: '09:00:00',
      venue: 'Main Auditorium',
      capacity: 500,
      banner_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'
    },
    {
      title: 'Web Dev Workshop',
      description: 'Learn modern web development using React, Node.js and AI tools.',
      category: 'workshop',
      date: '2026-04-20',
      time: '14:00:00',
      venue: 'Lab 4, CS Block',
      capacity: 50,
      banner_url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'
    },
    {
      title: 'Hackathon: Code for Good',
      description: '24-hour hackathon to build solutions for social causes.',
      category: 'competition',
      date: '2026-04-25',
      time: '10:00:00',
      venue: 'Innovation Center',
      capacity: 150,
      banner_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'
    }
  ];

  try {
    for (const ev of events) {
      await pool.query(
        'INSERT INTO events (title, description, category, date, time, venue, capacity, status, banner_url, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [ev.title, ev.description, ev.category, ev.date, ev.time, ev.venue, ev.capacity, 'open', ev.banner_url, 1] // Assuming admin user ID is 1
      );
    }
    console.log("Sample events inserted successfully!");
  } catch (error) {
    console.error("Error inserting events:", error.message);
  }
  process.exit();
};

seedEvents();
