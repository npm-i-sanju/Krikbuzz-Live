import { Router } from 'express';
import { Ball } from '../models/ball.model.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { MATCH_ID, getState, tick } from '../services/matchEngine.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  if (id !== MATCH_ID) return res.status(404).json({ message: 'No such match' });
  next();
});

router.get('/', (req, res) => {
  res.json({
    matches: [{ id: MATCH_ID, title: 'Mumbai Monsoon v Delhi Dynamos', status: 'live', lastSeq: getState()?.seq ?? 0 }],
  });
});

router.get('/:id/balls', async (req, res) => {
  const since = Number.parseInt(req.query.since, 10) || 0;
  const balls = await Ball.find({ seq: { $gt: since } }).sort({ seq: 1 }).select('-_id -__v').lean();
  res.json({ balls });
});

router.post('/:id/simulate', requireAuth, requireRole('admin'), async (req, res) => {
  const ball = await tick();
  res.json({ seq: ball.seq });
});

export default router;