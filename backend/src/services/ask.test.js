import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyByKeywords } from './ask.js';
import { isSafeLine } from './commentary.js';

test('sawaal ka type keywords se', () => {
  assert.equal(classifyByKeywords('Who is the top scorer?'), 'top_scorer');
  assert.equal(classifyByKeywords('who has the most wickets'), 'top_wickets');
  assert.equal(classifyByKeywords('what is the score'), 'score');
  assert.equal(classifyByKeywords("what's the run rate"), 'run_rate');
});

test('jo data se nahi bata sakte, usse mana', () => {
  assert.equal(classifyByKeywords('who will win this match?'), 'none');
  assert.equal(classifyByKeywords('top scorer in the last match'), 'none');
  assert.equal(classifyByKeywords('tell me a joke'), 'none');
});

test('commentary mein number ka pehra', () => {
  const four = { batRuns: 4 };
  assert.equal(isSafeLine('Smashed through the covers for four', four), true);
  assert.equal(isSafeLine('That brings up his fifty', four), false);
  assert.equal(isSafeLine('He hits 4 runs', four), false);
  assert.equal(isSafeLine('Thats his third wicket of the day', four), false);
});