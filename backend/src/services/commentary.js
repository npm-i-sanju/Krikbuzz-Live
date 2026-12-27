import { Ball } from '../models/ball.model.js';
import { matchEvents } from './matchEngine.js';
import { llm } from './ai.js';

const SYSTEM =
  'You are a cricket commentator. Write ONE short line (at most 15 words) about this delivery using only the facts given. Do not mention scores, totals, statistics, records, other matches or any digits.';
const NUMBER_WORDS =
  /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|fifty|hundred|century|thousand)\b/i;
const RUN_WORDS = { 1: 'one', 2: 'two', 4: 'four', 6: 'six' };

// Line tabhi chalegi jab usme koi aisa number na ho jo ball ke data mein nahi
export function isSafeLine(line, ball) {
  if (typeof line !== 'string' || line.length === 0 || line.length > 160) return false;
  if (/\d/.test(line)) return false;
  let text = line.toLowerCase();
  const own = RUN_WORDS[ball.batRuns];
  if (own) text = text.split(own).join('');
  return !NUMBER_WORDS.test(text);
}

export function startCommentary() {
  let busy = false; // LLM dheema ho to calls jama na hon
  let lastCall = 0;
  const MIN_GAP_MS = 15000; // lagbhag 4 calls per minute

  matchEvents.on('ball', async (ball) => {
    if (busy || Date.now() - lastCall < MIN_GAP_MS) return;
    lastCall = Date.now();
    busy = true;
    try {
      const result = ball.outcome === 'W' ? 'wicket' : ball.outcome === 'noball' ? 'no ball' : ball.outcome;
      const line = await llm(SYSTEM, JSON.stringify({ batter: ball.batter, bowler: ball.bowler, result }));
      if (!isSafeLine(line, ball)) return;
      await Ball.updateOne({ seq: ball.seq }, { $set: { commentary: line } });
      matchEvents.emit('commentary', { seq: ball.seq, commentary: line });
    } catch (error) {
      console.error('Commentary failed:', error.message);
    } finally {
      busy = false;
    }
  });
}