import mongoose from 'mongoose';

const ballSchema = new mongoose.Schema({
  matchId: { type: String, required: true },
  seq: { type: Number, required: true, unique: true },
  game: Number,
  innings: Number,
  over: Number,
  batter: String,
  bowler: String,
  outcome: String,
  batRuns: Number,
  runs: Number,
  legal: Boolean,
  wicket: Boolean,
  overComplete: Boolean,
  overRuns: Number,
  inningsEnd: Boolean,
  score: {
    runs: Number,
    wickets: Number,
    overs: String,
    runRate: Number,
    target: Number,
  },
  commentary: String,
  next: {
    game: Number,
    innings: Number,
    over: Number
  },
});

ballSchema.index({ matchId: 1, game: 1 });

export const Ball = mongoose.model('Ball', ballSchema);