import { Router } from 'express';
import { Ball } from '../models/ball.model.js';
import { Prediction } from '../models/prediction.model.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { MATCH_ID, getState, getOpenState, tick } from '../services/matchEngine.js';
import { BUCKETS } from '../services/rules.js';
import { nextOver } from '../services/simulator.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  if (id !== MATCH_ID) return res.status(404).json({ message: 'No such match' });
  next();
});

router.get('/', (req, res) => {
  res.json({
    matches: [{
      id: MATCH_ID,
      title: 'Mumbai Monsoon v Delhi Dynamos',
      status: 'live',
      lastSeq: getState()?.seq ?? 0,
      next: nextOver(getOpenState()),
    }],
  });
});

router.get('/:id/balls', async (req, res) => {
  const since = Number.parseInt(req.query.since, 10) || 0;
  const balls = await Ball.find({ seq: { $gt: since } }).sort({ seq: 1 }).select('-_id -__v').lean();
  res.json({ balls });
});

router.post('/:id/predictions', requireAuth, async (req, res) => {
  const { innings, over, bucket } = req.body ?? {};
  if (!BUCKETS.includes(bucket) || !Number.isInteger(innings) || !Number.isInteger(over)) {
    return res.status(400).json({ message: 'Send innings, over and bucket (0-5, 6-10 or 11+)' });
  }

  const open = nextOver(getOpenState());
  if (innings !== open.innings || over !== open.over) {
    return res.status(409).json({ message: 'Predictions for that over are closed', next: open });
  }

  try {
    await Prediction.create({
      userId: req.user._id,
      name: req.user.name,
      game: open.game,
      innings,
      over,
      bucket,
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'You already predicted this over' });
    throw error;
  }
  res.status(201).json({ ok: true, innings, over, bucket });
});

router.get('/:id/leaderboard', async (req, res) => {
  const rows = await Prediction.aggregate([
    { $group: { _id: '$userId', name: { $first: '$name' }, points: { $sum: '$points' } } },
    { $sort: { points: -1, name: 1 } },
    { $limit: 20 },
  ]);
  const leaderboard = [];
  for (let i = 0; i < rows.length; i++) {
    leaderboard.push({ userId: rows[i]._id, name: rows[i].name, points: rows[i].points });
  }
  res.json({ leaderboard });
});

router.post('/:id/simulate', requireAuth, requireRole('admin'), async (req, res) => {
  const ball = await tick();
  res.json({ seq: ball.seq });
});

export default router;