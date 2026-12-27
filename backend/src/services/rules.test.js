import test from 'node:test';
import assert from 'node:assert/strict';
import { points } from './rules.js';
import { initialState, nextOver } from './simulator.js';

test('predictions ke points', () => {
  assert.equal(points('6-10', 8), 10);
  assert.equal(points('0-5', 8), 3);
  assert.equal(points('11+', 8), 3);
  assert.equal(points('0-5', 14), 0);
  assert.equal(points('0-5', 5), 10);
  assert.equal(points('6-10', 11), 3);
});

test('agla over: shuruat, beech aur wide', () => {
  assert.deepEqual(nextOver(initialState()), { game: 1, innings: 1, over: 1 });
  assert.deepEqual(nextOver({ ...initialState(), legal: 1 }), { game: 1, innings: 1, over: 2 });
  assert.deepEqual(nextOver({ ...initialState(), legal: 6 }), { game: 1, innings: 1, over: 2 });
  // pehli ball wide: over shuru ho gaya
  assert.deepEqual(nextOver({ ...initialState(), overRuns: 1 }), { game: 1, innings: 1, over: 2 });
});

test('agla over: innings aur match ka badlav', () => {
  assert.deepEqual(nextOver({ ...initialState(), legal: 119 }), { game: 1, innings: 2, over: 1 });
  assert.deepEqual(nextOver({ ...initialState(), done: true }), { game: 1, innings: 2, over: 1 });
  assert.deepEqual(nextOver({ ...initialState(3), innings: 2, done: true }), { game: 4, innings: 1, over: 1 });
});