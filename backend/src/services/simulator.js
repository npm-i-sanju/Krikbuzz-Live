export const BATTERS = ['Iyer', 'Sethi', 'Khan', 'Nair', 'Gill', 'Das', 'Rao', 'Ali', 'Bose', 'Jain', 'Roy'];
export const BOWLERS = ['Fernandes', 'Malik', 'Reddy', 'Sheikh', 'Thomas'];

// Jo outcome zyada baar hai, wo zyada aayega (chits ka bag)
const OUTCOMES = [0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 4, 4, 6, 'W', 'wide', 'noball'];

export const pickOutcome = (rand = Math.random) =>
  OUTCOMES[Math.floor(rand() * OUTCOMES.length)];

export const overs = (legal) => `${Math.floor(legal / 6)}.${legal % 6}`;

export const initialState = (game = 1) => ({
  game, innings: 1, seq: 0, runs: 0, wickets: 0, legal: 0,
  overRuns: 0, target: null, striker: 0, other: 1, nextBat: 2, done: false,
});

// Innings khatam hone ke baad: pehli ke baad doosri, doosri ke baad naya match.
// seq kabhi reset nahi hota.
export function advance(state) {
  if (!state.done) return state;
  if (state.innings === 1) {
    return { ...initialState(state.game), innings: 2, seq: state.seq, target: state.runs + 1 };
  }
  return { ...initialState(state.game + 1), seq: state.seq };
}
const describe = (outcome, runs) => {
  if (outcome === 'W') return 'OUT!';
  if (outcome === 'wide') return 'wide';
  if (outcome === 'noball') return 'no ball';
  if (runs === 4) return 'FOUR!';
  if (runs === 6) return 'SIX!';
  if (runs === 0) return 'no run';
  return runs === 1 ? '1 run' : `${runs} runs`;
};

export function nextBall(state, outcome) {
  const s = { ...state };
  const extra = outcome === 'wide' || outcome === 'noball';
  const wicket = outcome === 'W';
  const runs = extra ? 1 : wicket ? 0 : outcome;
  const over = Math.floor(s.legal / 6) + 1;
  const batterIndex = s.striker;

  s.seq += 1;
  s.runs += runs;
  s.overRuns += runs;
  if (!extra) s.legal += 1;

  const swap = () => { const t = s.striker; s.striker = s.other; s.other = t; };

  if (wicket) {
    s.wickets += 1;
    s.striker = s.nextBat;
    s.nextBat += 1;
  } else if (!extra && runs % 2 === 1) {
    swap();
  }

  const overComplete = !extra && s.legal % 6 === 0;
  if (overComplete) swap();

  s.done = s.legal === 120 || s.wickets === 10 || (s.target !== null && s.runs >= s.target);

  const overRuns = s.overRuns;
  if (overComplete || s.done) s.overRuns = 0;

  const ball = {
    seq: s.seq,
    game: s.game,
    innings: s.innings,
    over,
    batter: BATTERS[batterIndex % BATTERS.length],
    bowler: BOWLERS[(over - 1) % BOWLERS.length],
    outcome: String(outcome),
    batRuns: extra ? 0 : runs,
    runs,
    legal: !extra,
    wicket,
    overComplete,
    overRuns,
    inningsEnd: s.done,
    score: {
      runs: s.runs,
      wickets: s.wickets,
      overs: overs(s.legal),
      runRate: s.legal ? Number(((s.runs * 6) / s.legal).toFixed(2)) : 0,
      target: s.target,
    },
  };
    ball.commentary = `${ball.bowler} to ${ball.batter}: ${describe(outcome, runs)}`;

  return { ball, state: s };
}

// Agla over jo abhi shuru nahi hua. Predictions isi par lagti hain.
export function nextOver(s) {
  const startOfNextInnings = () =>
    s.innings === 1
      ? { game: s.game, innings: 2, over: 1 }
      : { game: s.game + 1, innings: 1, over: 1 };

  if (s.done) return startOfNextInnings();

  const current = Math.floor(s.legal / 6) + 1;
  // Over shuru hua agar legal ball ho chuki hai, ya wide ya no-ball se runs aa gaye
  const started = s.legal % 6 !== 0 || s.overRuns > 0;
  const over = started ? current + 1 : current;

  return over > 20 ? startOfNextInnings() : { game: s.game, innings: s.innings, over };
}