require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── REST Routes ─────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

// ─── WebSocket Server ─────────────────────────────────────────────────────────
const wss = new WebSocket.Server({ server });

// rooms: Map<eventId (string), Set<WebSocket>>
const rooms = new Map();

function getRoomKey(eventId) {
  return String(eventId);
}

function broadcast(eventId, payload) {
  const key = getRoomKey(eventId);
  const room = rooms.get(key);
  if (!room) return;
  const message = JSON.stringify(payload);
  room.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Expose broadcast to route handlers via app.locals
app.locals.broadcast = broadcast;

wss.on('connection', (ws) => {
  const clientRooms = new Set();

  ws.on('message', (raw) => {
    try {
      const data = JSON.parse(raw);
      if (data.type === 'join' && data.eventId) {
        const key = getRoomKey(data.eventId);
        if (!rooms.has(key)) rooms.set(key, new Set());
        rooms.get(key).add(ws);
        clientRooms.add(key);
      }
    } catch {
      // ignore malformed messages
    }
  });

  ws.on('close', () => {
    clientRooms.forEach((key) => {
      const room = rooms.get(key);
      if (room) {
        room.delete(ws);
        if (room.size === 0) rooms.delete(key);
      }
    });
  });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Campus Life server running on port ${PORT}`);
});
