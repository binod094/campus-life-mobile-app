import { createSlice } from '@reduxjs/toolkit';

const commentsSlice = createSlice({
  name: 'comments',
  initialState: {
    comments: [],
    loading: false,
  },
  reducers: {
    setComments(state, action) {
      state.comments = action.payload;
    },
    addComment(state, action) {
      state.comments.push(action.payload);
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    clearComments(state) {
      state.comments = [];
    },
  },
});

export const { setComments, addComment, setLoading, clearComments } = commentsSlice.actions;
export default commentsSlice.reducer;
