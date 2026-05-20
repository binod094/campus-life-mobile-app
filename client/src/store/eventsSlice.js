import { createSlice } from '@reduxjs/toolkit';

const eventsSlice = createSlice({
  name: 'events',
  initialState: {
    events: [],
    selectedEvent: null,
    loading: false,
    error: null,
  },
  reducers: {
    setEvents(state, action) {
      state.events = action.payload;
    },
    setSelectedEvent(state, action) {
      state.selectedEvent = action.payload;
    },
    updateSelectedEventCount(state, action) {
      if (state.selectedEvent && state.selectedEvent.id === action.payload.eventId) {
        state.selectedEvent.attendee_count = action.payload.count;
      }
    },
    updateSelectedEventRsvp(state, action) {
      if (state.selectedEvent) {
        state.selectedEvent.hasRsvp = action.payload.hasRsvp;
        state.selectedEvent.attendee_count = action.payload.attendee_count;
      }
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
  },
});

export const {
  setEvents,
  setSelectedEvent,
  updateSelectedEventCount,
  updateSelectedEventRsvp,
  setLoading,
  setError,
} = eventsSlice.actions;
export default eventsSlice.reducer;
