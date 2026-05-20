import store from '../store';
import { addComment } from '../store/commentsSlice';
import { updateSelectedEventCount } from '../store/eventsSlice';

const WS_URL = 'ws://localhost:3001';

let socket = null;

function connect(eventId) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    disconnect();
  }

  socket = new WebSocket(WS_URL);

  socket.onopen = () => {
    socket.send(JSON.stringify({ type: 'join', eventId }));
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.type === 'new_comment') {
        store.dispatch(addComment(data.comment));
      } else if (data.type === 'attendee_update') {
        store.dispatch(updateSelectedEventCount({ eventId: data.eventId, count: data.count }));
      }
    } catch {
      // ignore malformed messages
    }
  };

  socket.onerror = (err) => {
    console.warn('WebSocket error:', err.message);
  };
}

function disconnect() {
  if (socket) {
    socket.close();
    socket = null;
  }
}

function sendMessage(payload) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

export default { connect, disconnect, sendMessage };
