import { configureStore } from '@reduxjs/toolkit';
import { setUnauthorizedHandler } from '../api/client.js';
import authReducer, { clearCredentials } from './authSlice.js';
import matchReducer from './matchSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    match: matchReducer,
  },
});

let persistedAuth = store.getState().auth;
store.subscribe(() => {
  const auth = store.getState().auth;
  if (auth === persistedAuth) return;
  persistedAuth = auth;

  try {
    if (auth.token && auth.user) {
      sessionStorage.setItem('kb-token', auth.token);
      sessionStorage.setItem('kb-user', JSON.stringify(auth.user));
    } else {
      sessionStorage.removeItem('kb-token');
      sessionStorage.removeItem('kb-user');
    }
  } catch (error) {
    console.error('Could not save the session:', error);
  }
});

setUnauthorizedHandler(() => store.dispatch(clearCredentials()));