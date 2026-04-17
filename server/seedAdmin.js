require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const seed = async () => {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'college_events'
  });

  const password_hash = await bcrypt.hash('admin123', 10);
  
  try {
    await pool.query(
      "INSERT INTO admins (username, email, password_hash, permissions) VALUES ('admin', 'admin@college.edu', ?, '{}')",
      [password_hash]
    );
    console.log("Admin account created successfully! Username: admin | Password: admin123");
  } catch(e) {
    if (e.code === 'ER_DUP_ENTRY') console.log("Admin account already exists. Username: admin | Password: admin123");
    else console.error(e);
  }
  process.exit();
};
seed();
