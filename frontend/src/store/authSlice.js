import { createSlice } from '@reduxjs/toolkit';

function getSavedAuth() {
  try {
    const token = sessionStorage.getItem('kb-token');
    const user = sessionStorage.getItem('kb-user');
    return { token, user: user ? JSON.parse(user) : null };
  } catch (error) {
    console.error('Could not restore the saved session:', error);
    return { token: null, user: null };
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: getSavedAuth(),
  reducers: {
    setCredentials(state, action) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    clearCredentials(state) {
      state.token = null;
      state.user = null;
    },
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;