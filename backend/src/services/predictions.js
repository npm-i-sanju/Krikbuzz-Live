import { Ball } from '../models/ball.model.js';
import { Prediction } from '../models/prediction.model.js';
import { matchEvents } from './matchEngine.js';
import { points } from './rules.js';

// Over khatam hone par us over ki predictions score karo
export async function scoreOver(ball) {
  const list = await Prediction.find({
    game: ball.game, innings: ball.innings, over: ball.over, scored: false,
  });
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    // scored: false ki shart se ek prediction do baar score nahi hoti
    await Prediction.updateOne(
      { _id: p._id, scored: false },
      { $set: { points: points(p.bucket, ball.overRuns), scored: true } }
    );
  }
}

export function startScoring() {
  matchEvents.on('ball', (ball) => {
    if (!ball.overComplete && !ball.inningsEnd) return;
    scoreOver(ball)
      .then(() => matchEvents.emit('leaderboard'))
      .catch((error) => console.error('Scoring failed:', error.message));
  });
}

// Server crash ya restart ke beech jo over khatam hue, unhe dobara score karo
export async function recoverUnscored() {
  const keys = await Prediction.aggregate([
    { $match: { scored: false } },
    { $group: { _id: { game: '$game', innings: '$innings', over: '$over' } } },
  ]);
  for (let i = 0; i < keys.length; i++) {
    const done = await Ball.findOne({
      ...keys[i]._id,
      $or: [{ overComplete: true }, { inningsEnd: true }],
    }).lean();
    if (done) await scoreOver(done);
  }
}