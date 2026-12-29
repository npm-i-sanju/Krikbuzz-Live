import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLeaderboard } from './leaderboard.js';

test('top four ke baad apne actual rank par player milta hai', () => {
  const rows = [
    { _id: 'one', name: 'One', points: 50 },
    { _id: 'two', name: 'Two', points: 40 },
    { _id: 'three', name: 'Three', points: 30 },
    { _id: 'four', name: 'Four', points: 20 },
    { _id: 'me', name: 'Me', points: 10 },
  ];

  const result = buildLeaderboard(rows, { _id: 'me', name: 'Me' });

  assert.deepEqual(result.leaderboard.map((entry) => entry.userId), ['one', 'two', 'three', 'four']);
  assert.equal(result.player.rank, 5);
  assert.equal(result.player.points, 10);
});

test('prediction na karne wale signed-in player ko zero points ke saath rank karta hai', () => {
  const result = buildLeaderboard(
    [{ _id: 'other', name: 'Other', points: 10 }],
    { _id: 'me', name: 'Me' },
  );

  assert.equal(result.player.userId, 'me');
  assert.equal(result.player.points, 0);
  assert.equal(result.player.rank, 2);
});

test('top four mein maujood player ka rank wahi rehta hai', () => {
  const result = buildLeaderboard(
    [{ _id: 'me', name: 'Me', points: 15 }],
    { _id: 'me', name: 'Me' },
  );

  assert.equal(result.leaderboard.length, 1);
  assert.equal(result.player.rank, 1);
});
