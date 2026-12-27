import { Ball } from '../models/ball.model.js';
import { matchEvents } from './matchEngine.js';
import { llm } from './ai.js';

const SYSTEM =
  'You are a cricket commentator. You get a JSON array of deliveries. For each one write ONE short line (at most 15 words) using only its facts. No digits, scores, totals, statistics or records. Reply with only a JSON array like [{"seq":1,"line":"..."}].';

const NUMBER_WORDS =
  /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|century|thousand|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/i;

// Ball ke apne runs ka word allowed hai (jaise four ke liye "four")
const RUN_WORDS = { 1: 'one', 2: 'two', 4: 'four', 6: 'six' };

// Model ko digits nahi, saaf shabd dete hain
const WORDS = {
  0: 'dot ball',
  1: 'single',
  2: 'two runs',
  4: 'boundary four',
  6: 'six',
  W: 'wicket',
  wide: 'wide',
  noball: 'no ball',
};

const EVERY_MS = 15000; // har 15 second mein ek call

export function isSafeLine(line, ball) {
  if (typeof line !== 'string' || line.length === 0 || line.length > 160) return false;
  if (/\d/.test(line)) return false;
  let text = line.toLowerCase();
  const own = RUN_WORDS[ball.batRuns];
  if (own) text = text.replace(new RegExp(`\\b${own}\\b`, 'g'), '');
  return !NUMBER_WORDS.test(text);
}

function parseLines(text) {
  try {
    const list = JSON.parse(text.match(/\[[\s\S]*\]/)[0]);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function startCommentary() {
  let waiting = [];
  let busy = false;

  matchEvents.on('ball', (ball) => {
    waiting.push(ball);
    waiting = waiting.slice(-12); // purani balls par template line hi rahegi
  });

  setInterval(async () => {
    if (busy || waiting.length === 0) return;
    busy = true;
    const batch = waiting;
    waiting = [];
    try {
      const facts = batch.map((b) => ({
        seq: b.seq,
        batter: b.batter,
        bowler: b.bowler,
        result: WORDS[b.outcome],
      }));
      const out = await llm(SYSTEM, JSON.stringify(facts));
      if (!out) {
        waiting = batch.concat(waiting).slice(-12); // agli baar dobara koshish
        return;
      }
      for (const item of parseLines(out)) {
        const ball = batch.find((b) => b.seq === Number(item?.seq));
        if (!ball || !isSafeLine(item.line, ball)) continue;
        await Ball.updateOne({ seq: ball.seq }, { $set: { commentary: item.line } });
        matchEvents.emit('commentary', { seq: ball.seq, commentary: item.line });
      }
    } catch (error) {
      console.error('Commentary failed:', error.message);
    } finally {
      busy = false;
    }
  }, EVERY_MS);
}