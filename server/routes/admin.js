const express = require('express');
const db = require('../db/connection');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();
router.use(authMiddleware);
router.use(adminMiddleware);

const VALID_CATEGORIES = ['Lecture', 'Club', 'Exam Prep'];

// GET /api/admin/events
router.get('/events', async (req, res, next) => {
  try {
    const { category } = req.query;
    let query = `
      SELECT e.*, COUNT(r.id) AS attendee_count
      FROM events e
      LEFT JOIN rsvps r ON r.event_id = e.id
    `;
    const params = [];
    if (category && category !== 'All') {
      query += ' WHERE e.category = ?';
      params.push(category);
    }
    query += ' GROUP BY e.id ORDER BY e.date ASC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM events');
    const [byCategory] = await db.query(
      'SELECT category, COUNT(*) AS count FROM events GROUP BY category'
    );
    const [[{ users }]] = await db.query('SELECT COUNT(*) AS users FROM users');
    const [[{ rsvps }]] = await db.query('SELECT COUNT(*) AS rsvps FROM rsvps');
    res.json({ total, byCategory, users, rsvps });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/events — create
router.post('/events', async (req, res, next) => {
  try {
    const { title, category, description, date, location } = req.body;
    if (!title || !category || !date) {
      return res.status(400).json({ message: 'Title, category, and date are required' });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }
    const [result] = await db.query(
      'INSERT INTO events (title, category, description, date, location, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [title, category, description || null, date, location || null, req.user.id]
    );
    const [rows] = await db.query('SELECT * FROM events WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/events/:id — update
router.put('/events/:id', async (req, res, next) => {
  try {
    const { title, category, description, date, location } = req.body;
    if (!title || !category || !date) {
      return res.status(400).json({ message: 'Title, category, and date are required' });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }
    const [check] = await db.query('SELECT id FROM events WHERE id = ?', [req.params.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Event not found' });

    await db.query(
      'UPDATE events SET title=?, category=?, description=?, date=?, location=? WHERE id=?',
      [title, category, description || null, date, location || null, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/events/:id
router.delete('/events/:id', async (req, res, next) => {
  try {
    const [check] = await db.query('SELECT id FROM events WHERE id = ?', [req.params.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Event not found' });
    await db.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
