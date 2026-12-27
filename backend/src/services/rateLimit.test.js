import test from 'node:test';
import assert from 'node:assert/strict';
import { allowMessage } from './rateLimit.js';

test('10 second mein 5 messages, chhatha mana', () => {
  for (let i = 0; i < 5; i++) assert.equal(allowMessage('u1', 1000 + i), true);
  assert.equal(allowMessage('u1', 1010), false);
});

test('10 second baad dobara allowed, aur dusre user par asar nahi', () => {
  assert.equal(allowMessage('u1', 11000), true);
  assert.equal(allowMessage('u2', 1010), true);
});