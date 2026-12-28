import api from './client.js';

const matchPath = (matchId) => `/matches/${encodeURIComponent(matchId)}`;

// Pehli baar sirf itni purani balls mangwao
const RECENT_BALLS = 120;

export const getMatches = async () => (await api.get('/matches')).data;

export const getBalls = async (matchId, since = 0) => {
  let from = since;
  if (!from) {
    const { matches } = await getMatches();
    const match = matches.find((m) => m.id === matchId);
    from = Math.max(0, (match?.lastSeq ?? 0) - RECENT_BALLS);
  }
  return (await api.get(`${matchPath(matchId)}/balls`, { params: { since: from } })).data;
};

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