-- Campus Life Database Schema
-- Run this file in MySQL Workbench after connecting with root / novissql

CREATE DATABASE IF NOT EXISTS `student-campus-life`;
USE `student-campus-life`;

-- ─── Parent Table 1: users ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  name             VARCHAR(100)  NOT NULL,
  email            VARCHAR(150)  NOT NULL UNIQUE,
  password_hash    VARCHAR(255)  NOT NULL,
  university_year  VARCHAR(20)   DEFAULT 'Year 1',
  role             ENUM('student','admin') DEFAULT 'student',
  created_at       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ─── Parent Table 2: events ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200)  NOT NULL,
  category    ENUM('Lecture','Club','Exam Prep') NOT NULL,
  description TEXT,
  date        DATETIME      NOT NULL,
  location    VARCHAR(200),
  created_by  INT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ─── Child Table 1: rsvps ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS rsvps (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  event_id   INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_rsvp (user_id, event_id),
  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- ─── Child Table 2: comments ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  event_id   INT NOT NULL,
  text       TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- ─── Child Table 3: saved_events ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS saved_events (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  event_id   INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_saved (user_id, event_id),
  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- ─── Child Table 4: notifications ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  title      VARCHAR(200) NOT NULL,
  body       TEXT,
  is_read    BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── Seed Data ───────────────────────────────────────────────────────────────
-- Demo user: password is "password123" bcrypt-hashed with 10 salt rounds
INSERT INTO users (name, email, password_hash, university_year, role) VALUES
(
  'Alex Chen',
  'alex@uni.edu',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'Year 3',
  'student'
);

-- Seed events (created_by NULL = Campus Life system events)
INSERT INTO events (title, category, description, date, location, created_by) VALUES
(
  'AI in Medicine Guest Lecture',
  'Lecture',
  'Join us for an inspiring talk by Dr. Sarah Lin on how artificial intelligence is transforming modern medicine — from diagnostics to drug discovery. Open to all students.',
  DATE_ADD(NOW(), INTERVAL 7 DAY),
  'Hall B, Engineering Building',
  NULL
),
(
  'Chess Club Open Tournament',
  'Club',
  'All skill levels welcome! Come compete in our semester-opening chess tournament. Prizes for top three finishers. Boards and clocks provided.',
  DATE_ADD(NOW(), INTERVAL 10 DAY),
  'Student Union',
  NULL
),
(
  'Final Exam Study Session',
  'Exam Prep',
  'Collaborative study session for all faculties. Bring your notes, textbooks, and questions. Senior tutors will be on hand to assist with difficult topics.',
  DATE_ADD(NOW(), INTERVAL 14 DAY),
  'Library Level 2',
  NULL
),
(
  'Orientation Week Campus Tour',
  'Lecture',
  'A guided walking tour of the main campus for new and returning students. Learn about key facilities, services, and hidden gems on campus.',
  DATE_ADD(NOW(), INTERVAL 3 DAY),
  'Main Campus Grounds',
  NULL
),
(
  'Coding Hackathon',
  'Club',
  '24-hour hackathon open to all students. Form teams of up to 4 and build something amazing. Mentors available throughout. Prizes and certificates for top teams.',
  DATE_ADD(NOW(), INTERVAL 21 DAY),
  'Computer Lab 3',
  NULL
),
(
  'Mental Health Awareness Talk',
  'Lecture',
  'A candid conversation about student mental health, stress management, and available university support services. Hosted by the Wellness Centre counselling team.',
  DATE_ADD(NOW(), INTERVAL 5 DAY),
  'Wellness Centre',
  NULL
);
