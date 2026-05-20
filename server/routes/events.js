const express = require('express');
const db = require('../db/connection');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All event routes require authentication
router.use(authMiddleware);

// GET /api/events — list all events, optional ?category= filter
router.get('/', async (req, res, next) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM events';
    const params = [];

    if (category && category !== 'All') {
      query += ' WHERE category = ?';
      params.push(category);
    }

    query += ' ORDER BY date ASC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/events/saved — saved events for current user
router.get('/saved', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT e.*, se.created_at AS saved_at
       FROM saved_events se
       JOIN events e ON e.id = se.event_id
       WHERE se.user_id = ?
       ORDER BY se.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id — single event with attendee count
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT e.*, COUNT(r.id) AS attendee_count
       FROM events e
       LEFT JOIN rsvps r ON r.event_id = e.id
       WHERE e.id = ?
       GROUP BY e.id`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Event not found' });

    // fetch attendee list (for avatar row)
    const [attendees] = await db.query(
      `SELECT u.id, u.name FROM rsvps r JOIN users u ON u.id = r.user_id WHERE r.event_id = ?`,
      [req.params.id]
    );

    // check if current user has RSVP'd or saved
    const [userRsvp] = await db.query(
      'SELECT id FROM rsvps WHERE user_id = ? AND event_id = ?',
      [req.user.id, req.params.id]
    );
    const [userSaved] = await db.query(
      'SELECT id FROM saved_events WHERE user_id = ? AND event_id = ?',
      [req.user.id, req.params.id]
    );

    res.json({
      ...rows[0],
      attendees,
      hasRsvp: userRsvp.length > 0,
      isSaved: userSaved.length > 0,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/events/:id/rsvp — toggle RSVP
router.post('/:id/rsvp', async (req, res, next) => {
  try {
    const eventId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    const [existing] = await db.query(
      'SELECT id FROM rsvps WHERE user_id = ? AND event_id = ?',
      [userId, eventId]
    );

    let hasRsvp;
    if (existing.length > 0) {
      await db.query('DELETE FROM rsvps WHERE user_id = ? AND event_id = ?', [userId, eventId]);
      hasRsvp = false;
    } else {
      await db.query('INSERT INTO rsvps (user_id, event_id) VALUES (?, ?)', [userId, eventId]);
      hasRsvp = true;
    }

    const [[{ count }]] = await db.query(
      'SELECT COUNT(*) AS count FROM rsvps WHERE event_id = ?',
      [eventId]
    );

    // broadcast via WebSocket (attached to app in index.js)
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast(eventId, {
        type: 'attendee_update',
        eventId,
        count: parseInt(count, 10),
      });
    }

    res.json({ hasRsvp, attendee_count: parseInt(count, 10) });
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id/comments
router.get('/:id/comments', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT c.id, c.text, c.created_at, u.id AS user_id, u.name AS user_name
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.event_id = ?
       ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/events/:id/comments
router.post('/:id/comments', async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const eventId = parseInt(req.params.id, 10);
    const [result] = await db.query(
      'INSERT INTO comments (user_id, event_id, text) VALUES (?, ?, ?)',
      [req.user.id, eventId, text.trim()]
    );

    const comment = {
      id: result.insertId,
      text: text.trim(),
      user_id: req.user.id,
      user_name: req.user.name,
      event_id: eventId,
      created_at: new Date().toISOString(),
    };

    if (req.app.locals.broadcast) {
      req.app.locals.broadcast(eventId, { type: 'new_comment', comment });
    }

    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
});

// POST /api/events/:id/save — toggle save
router.post('/:id/save', async (req, res, next) => {
  try {
    const eventId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    const [existing] = await db.query(
      'SELECT id FROM saved_events WHERE user_id = ? AND event_id = ?',
      [userId, eventId]
    );

    let isSaved;
    if (existing.length > 0) {
      await db.query('DELETE FROM saved_events WHERE user_id = ? AND event_id = ?', [userId, eventId]);
      isSaved = false;
    } else {
      await db.query('INSERT INTO saved_events (user_id, event_id) VALUES (?, ?)', [userId, eventId]);
      isSaved = true;
    }

    res.json({ isSaved });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
