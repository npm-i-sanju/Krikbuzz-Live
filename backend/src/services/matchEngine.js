import { EventEmitter } from 'node:events';
import mongoose from 'mongoose';
import { Ball } from '../models/ball.model.js';
import { MatchState } from '../models/matchState.model.js';
import { initialState, advance, nextBall, pickOutcome, nextOver } from './simulator.js';

export const MATCH_ID = 'demo';
const BALL_MS = Number(process.env.BALL_MS) || 2500;
const oldBallFilter = (currentGame) => ({
  matchId: MATCH_ID,
  game: { $lt: currentGame - 1 },
});

// WebSocket aur predictions isi par 'ball' event sunte hain
export const matchEvents = new EventEmitter();

let state = null;
let pending = null; // ball save ho rahi hai, tab tak ki "aage ki" state
let queue = Promise.resolve();

export const getState = () => state;

// Predictions yahi dekhti hain. Isse save ke beech ke chhote gap mein late prediction nahi ghusti
export const getOpenState = () => pending ?? state;

async function doTick() {
  const previousGame = state.game;
  const current = advance(state);
  const { ball, state: next } = nextBall(current, pickOutcome());
  ball.next = nextOver(next);
  pending = next;

  try {
    // Ball aur state ek saath save hote hain, ya dono nahi
    await mongoose.connection.transaction(async (session) => {
      await Ball.create([{ ...ball, matchId: MATCH_ID }], { session });
      await MatchState.updateOne(
        { matchId: MATCH_ID },
        { $set: { state: next } },
        { upsert: true, session }
      );
      if (ball.game > previousGame) {
        await Ball.deleteMany(oldBallFilter(ball.game), { session });
      }
    });
  } finally {
    pending = null;
  }

  // Yahan se emit tak koi await nahi hai
  state = next;
  matchEvents.emit('ball', ball);
  return ball;
}

// Ticks line se chalte hain, do ball ek saath kabhi nahi banti
export function tick() {
  const run = queue.then(doTick);
  queue = run.catch(() => {});
  return run;
}

export async function startSimulator() {
  await Ball.init();
  const saved = await MatchState.findOne({ matchId: MATCH_ID }).lean();
  state = saved ? saved.state : initialState(1);
  const latestBall = await Ball.findOne({ matchId: MATCH_ID })
    .sort({ game: -1 })
    .select('game')
    .lean();
  const newestGame = Math.max(state.game, latestBall?.game ?? state.game);
  await Ball.deleteMany(oldBallFilter(newestGame));

  let nextAt = Date.now();
  const loop = async () => {
    try {
      await tick();
    } catch (error) {
      if (error?.code === 11000 && (error.keyPattern?.seq || error.keyValue?.seq !== undefined)) {
        try {
          const saved = await MatchState.findOne({ matchId: MATCH_ID }).lean();
          if (saved && saved.state.seq > state.seq) {
            state = saved.state;
            console.warn(`Recovered simulator state to seq ${state.seq} after a duplicate ball`);
          } else {
            console.error('Ball sequence conflict: persisted match state did not advance');
          }
        } catch (recoveryError) {
          console.error('Could not recover simulator state after a duplicate ball:', recoveryError.message);
        }
      } else {
        console.error('Ball failed:', error.message);
      }
    }
    nextAt += BALL_MS;
    const now = Date.now();
    if (nextAt < now) nextAt = now; // pichhad gaye to jama balls ek saath mat bhejo
    setTimeout(loop, nextAt - now);
  };
  loop();
  console.log('Simulator started');
}