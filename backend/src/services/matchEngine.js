import { EventEmitter } from 'node:events';
import mongoose from 'mongoose';
import { Ball } from '../models/ball.model.js';
import { MatchState } from '../models/matchState.model.js';
import { initialState, advance, nextBall, pickOutcome } from './simulator.js';

export const MATCH_ID = 'demo';
const BALL_MS = Number(process.env.BALL_MS) || 2000;

// WebSocket aur Redis baad mein isi par 'ball' event sunenge
export const matchEvents = new EventEmitter();

let state = null;
let queue = Promise.resolve();

export const getState = () => state;

async function doTick() {
  const current = advance(state);
  const { ball, state: next } = nextBall(current, pickOutcome());

  // Ball aur state ek saath save hote hain, ya dono nahi
  await mongoose.connection.transaction(async (session) => {
    await Ball.create([{ ...ball, matchId: MATCH_ID }], { session });
    await MatchState.updateOne(
      { matchId: MATCH_ID },
      { $set: { state: next } },
      { upsert: true, session }
    );
  });

  // Save hone ke baad hi memory badalti hai aur ball aage jaati hai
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

    const loop = async () => {
    try {
      await tick();
    } catch (error) {
      console.error('Ball failed:', error.message);
    }
    setTimeout(loop, BALL_MS);
  };
  loop();
  console.log('Simulator started');
}