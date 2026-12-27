import api from './client.js';

const matchPath = (matchId) => `/matches/${encodeURIComponent(matchId)}`;

export const getMatches = async () => (await api.get('/matches')).data;

export const getBalls = async (matchId, since = 0) =>
  (await api.get(`${matchPath(matchId)}/balls`, { params: { since } })).data;

export const getLeaderboard = async (matchId) =>
  (await api.get(`${matchPath(matchId)}/leaderboard`)).data;

export const getChat = async (matchId) =>
  (await api.get(`${matchPath(matchId)}/chat`)).data;

export const postPrediction = async (matchId, prediction) =>
  (await api.post(`${matchPath(matchId)}/predictions`, prediction)).data;

export const postChat = async (matchId, text) =>
  (await api.post(`${matchPath(matchId)}/chat`, { text })).data;

export const askMatch = async (matchId, question) =>
  (await api.post(`${matchPath(matchId)}/ask`, { question })).data;