CREATE DATABASE IF NOT EXISTS college_events;
USE college_events;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'organizer', 'admin') DEFAULT 'student',
  college VARCHAR(255),
  department VARCHAR(255),
  year INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category ENUM('fest', 'seminar', 'competition', 'workshop') NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  venue VARCHAR(255) NOT NULL,
  capacity INT NOT NULL,
  registered_count INT DEFAULT 0,
  status ENUM('open', 'closed', 'cancelled') DEFAULT 'open',
  banner_url VARCHAR(255),
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  user_id INT NOT NULL,
  registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  attendance_status ENUM('registered', 'attended', 'absent') DEFAULT 'registered',
  confirmation_sent BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_registration (event_id, user_id)
);

CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  comments TEXT,
  suggestions TEXT,
  overall_experience ENUM('excellent', 'good', 'average', 'poor'),
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_feedback (event_id, user_id)
);

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  permissions JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Triggers
DELIMITER //

DROP TRIGGER IF EXISTS check_capacity_before_register //
CREATE TRIGGER check_capacity_before_register
BEFORE INSERT ON registrations
FOR EACH ROW
BEGIN
  DECLARE current_count INT;
  DECLARE max_capacity INT;
  SELECT registered_count, capacity INTO current_count, max_capacity
  FROM events WHERE id = NEW.event_id;
  IF current_count >= max_capacity THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Event registration is full';
  END IF;
END //

DROP TRIGGER IF EXISTS update_count_after_register //
CREATE TRIGGER update_count_after_register
AFTER INSERT ON registrations
FOR EACH ROW
BEGIN
  UPDATE events SET registered_count = registered_count + 1 WHERE id = NEW.event_id;
  UPDATE events SET status = 'closed' WHERE id = NEW.event_id AND registered_count >= capacity;
END //

DROP TRIGGER IF EXISTS update_count_after_unregister //
CREATE TRIGGER update_count_after_unregister
AFTER DELETE ON registrations
FOR EACH ROW
BEGIN
  UPDATE events SET registered_count = registered_count - 1 WHERE id = OLD.event_id;
  UPDATE events SET status = 'open' WHERE id = OLD.event_id AND registered_count < capacity;
END //

DELIMITER ;
