import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  match: null,
  score: null,
  next: null,
  feed: [],
  overStrip: [],
  chat: [],
  leaderboard: [],
  leaderboardPlayer: null,
  connection: 'connecting',
  lastSeq: 0,
};

function recentOver(balls) {
  const latest = balls[balls.length - 1];
  if (!latest) return [];
  return balls.filter(
    (ball) =>
      ball.game === latest.game &&
      ball.innings === latest.innings &&
      ball.over === latest.over,
  );
}

const matchSlice = createSlice({
  name: 'match',
  initialState,
  reducers: {
    loadMatch(state, action) {
      const { match, balls, messages } = action.payload;
      const sortedBalls = [...balls].sort((a, b) => a.seq - b.seq);
      const latest = sortedBalls[sortedBalls.length - 1];
      state.match = match;
      state.feed = sortedBalls.slice(-80);
      state.score = latest?.score ?? null;
      state.next = latest?.next ?? match.next ?? null;
      state.lastSeq = latest?.seq ?? 0;
      state.overStrip = recentOver(state.feed);
      state.chat = messages.slice(-50);
    },
    receiveBall(state, action) {
      const ball = action.payload;
      if (!Number.isInteger(ball.seq) || ball.seq <= state.lastSeq) return;
      state.lastSeq = ball.seq;
      state.score = ball.score;
      state.next = ball.next ?? state.next;
      state.feed = [...state.feed, ball].slice(-80);
      state.overStrip = recentOver(state.feed);
    },
    receiveChat(state, action) {
      const message = action.payload;
      const alreadyAdded = state.chat.some(
        (item) =>
          item.at === message.at &&
          item.name === message.name &&
          item.text === message.text,
      );
      if (!alreadyAdded) state.chat = [...state.chat, message].slice(-50);
    },
    updateCommentary(state, action) {
      const { seq, commentary } = action.payload;
      state.feed = state.feed.map((ball) =>
        ball.seq === seq ? { ...ball, commentary } : ball,
      );
    },
    setLeaderboard(state, action) {
      state.leaderboard = action.payload.leaderboard ?? [];
      state.leaderboardPlayer = action.payload.player ?? null;
    },
    setConnection(state, action) {
      state.connection = action.payload;
    },
  },
});

export const {
  loadMatch,
  receiveBall,
  receiveChat,
  updateCommentary,
  setLeaderboard,
  setConnection,
} = matchSlice.actions;
export default matchSlice.reducer;