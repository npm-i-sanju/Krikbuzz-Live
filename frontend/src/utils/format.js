export function formatOvers(value) {
  const text = String(value ?? '0.0');
  const [completedOvers, deliveries = '0'] = text.split('.');
  const overs = Number.parseInt(completedOvers, 10);
  const balls = Number.parseInt(deliveries, 10);
  if (!Number.isFinite(overs) || !Number.isFinite(balls)) return '0.0';
  return `${overs}.${Math.min(Math.max(balls, 0), 5)}`;
}

export function formatChase(target, runs, overs) {
  const [completedOvers, deliveries = '0'] = String(overs ?? '0.0').split('.');
  const legalBalls = Number.parseInt(completedOvers, 10) * 6 + Number.parseInt(deliveries, 10);
  const needed = Math.max(0, target - runs);
  const ballsLeft = Math.max(0, 120 - legalBalls);
  if (needed === 0) return 'Target reached';
  if (ballsLeft === 0) return 'Innings complete';
  return `Need ${needed} from ${ballsLeft} ball${ballsLeft === 1 ? '' : 's'}`;
}