const express = require('express');
const db = require('../db/connection');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

// GET /api/users/profile
router.get('/profile', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, university_year, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });

    const [[{ rsvp_count }]] = await db.query(
      'SELECT COUNT(*) AS rsvp_count FROM rsvps WHERE user_id = ?',
      [req.user.id]
    );
    const [[{ saved_count }]] = await db.query(
      'SELECT COUNT(*) AS saved_count FROM saved_events WHERE user_id = ?',
      [req.user.id]
    );

    res.json({ ...rows[0], rsvp_count: parseInt(rsvp_count, 10), saved_count: parseInt(saved_count, 10) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/profile
router.put('/profile', async (req, res, next) => {
  try {
    const { name, university_year } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    await db.query(
      'UPDATE users SET name = ?, university_year = ? WHERE id = ?',
      [name, university_year || 'Year 1', req.user.id]
    );

    res.json({ message: 'Profile updated', name, university_year });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/notifications
router.get('/notifications', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/notifications/:id/read
router.put('/notifications/:id/read', async (req, res, next) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ message: 'Notification marked as read' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
