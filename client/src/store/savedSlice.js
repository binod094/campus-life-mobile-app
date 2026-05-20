import { createSlice } from '@reduxjs/toolkit';

const savedSlice = createSlice({
  name: 'saved',
  initialState: {
    savedEvents: [],
  },
  reducers: {
    setSavedEvents(state, action) {
      state.savedEvents = action.payload;
    },
    removeSavedEvent(state, action) {
      state.savedEvents = state.savedEvents.filter((e) => e.id !== action.payload);
    },
  },
});

export const { setSavedEvents, removeSavedEvent } = savedSlice.actions;
export default savedSlice.reducer;
