import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import eventsReducer from './eventsSlice';
import commentsReducer from './commentsSlice';
import savedReducer from './savedSlice';
import uiReducer from './uiSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    events: eventsReducer,
    comments: commentsReducer,
    saved: savedReducer,
    ui: uiReducer,
  },
});

export default store;
