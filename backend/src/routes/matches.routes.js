import { Router } from 'express';
import { Ball } from '../models/ball.model.js';
import { Prediction } from '../models/prediction.model.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { MATCH_ID, getState, getOpenState, tick,matchEvents } from '../services/matchEngine.js';
import { BUCKETS } from '../services/rules.js';
import { nextOver } from '../services/simulator.js';
import { Chat } from '../models/chat.model.js';
import { allowMessage } from '../services/rateLimit.js';
import { isAbusive } from '../services/ai.js';
import { answerQuestion } from '../services/ask.js';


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

router.get('/:id/chat', async (req, res) => {
  const list = await Chat.find().sort({ at: -1 }).limit(50).select('-_id -__v -userId -matchId').lean();
  res.json({ messages: list.reverse() });
});

router.post('/:id/chat', requireAuth, async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 200) {
    return res.status(400).json({ message: 'Write 1 to 200 characters' });
  }
  if (!allowMessage(req.user._id)) {
    return res.status(429).json({ message: 'Slow down: 5 messages per 10 seconds' });
  }
  if (await isAbusive(text)) {
    return res.status(422).json({ message: 'Message blocked by moderation' });
  }

  const saved = await Chat.create({
    matchId: MATCH_ID, userId: req.user._id, name: req.user.name, text, at: Date.now(),
  });
  const message = { name: saved.name, text: saved.text, at: saved.at };
  matchEvents.emit('chat', message);
  res.status(201).json(message);
});

router.post('/:id/ask', requireAuth, async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question || question.length > 200) {
    return res.status(400).json({ message: 'Ask a question of 1 to 200 characters' });
  }
  if (!allowMessage(`ask-${req.user._id}`)) {
    return res.status(429).json({ message: 'Slow down: 5 questions per 10 seconds' });
  }
  res.json({ answer: await answerQuestion(question) });
});

router.post('/:id/simulate', requireAuth, requireRole('admin'), async (req, res) => {
  const ball = await tick();
  res.json({ seq: ball.seq });
});

export default router;