import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, nextBall, advance } from './simulator.js';

function play(state, outcomes) {
  let current = state;
  const balls = [];
  for (const o of outcomes) {
    const result = nextBall(current, o);
    balls.push(result.ball);
    current = result.state;
  }
  return { state: current, balls };
}

test('ek over ka scoreboard sahi banta hai', () => {
  const { state, balls } = play(initialState(), [4, 'wide', 1, 'W', 2, 0, 6]);
  const last = balls[balls.length - 1];
  assert.equal(state.seq, 7);
  assert.equal(state.legal, 6);
  assert.equal(last.score.runs, 14);
  assert.equal(last.score.wickets, 1);
  assert.equal(last.score.overs, '1.0');
  assert.equal(last.score.runRate, 14);
  assert.equal(last.overComplete, true);
  assert.equal(last.overRuns, 14);
});

test('wide par overs nahi badhte', () => {
  const { balls } = play(initialState(), [1, 'wide']);
  assert.equal(balls[1].score.overs, '0.1');
  assert.equal(balls[1].score.runs, 2);
});

test('single par strike badalti hai', () => {
  const { state } = play(initialState(), [1]);
  assert.equal(state.striker, 1);
  assert.equal(state.other, 0);
});

test('nayi state purani state ko nahi badalti', () => {
  const before = initialState();
  nextBall(before, 6);
  assert.equal(before.runs, 0);
  assert.equal(before.seq, 0);
});

test('target poora hone par innings khatam, aur seq jaari rehta hai', () => {
  const state = { ...initialState(), innings: 2, seq: 50, target: 3 };
  const result = nextBall(state, 4);
  assert.equal(result.ball.inningsEnd, true);
  const next = advance(result.state);
  assert.equal(next.game, 2);
  assert.equal(next.innings, 1);
  assert.equal(next.seq, 51);
});

test('pehli innings ke baad target runs + 1 hota hai', () => {
  const state = { ...initialState(), runs: 120, legal: 120, seq: 130, done: true };
  const next = advance(state);
  assert.equal(next.innings, 2);
  assert.equal(next.target, 121);
  assert.equal(next.runs, 0);
});