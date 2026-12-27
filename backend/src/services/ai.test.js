import test from 'node:test';
import assert from 'node:assert/strict';
import { llm } from './ai.js';

test('LLM request failure falls back without throwing', async (t) => {
  const keys = ['LLM_URL', 'LLM_KEY', 'LLM_MODEL'];
  const savedEnv = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  const savedFetch = globalThis.fetch;
  const savedWarn = console.warn;

  t.after(() => {
    for (const key of keys) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
    globalThis.fetch = savedFetch;
    console.warn = savedWarn;
  });

  process.env.LLM_URL = 'https://llm.invalid/v1/chat/completions';
  process.env.LLM_KEY = 'test-key';
  process.env.LLM_MODEL = 'test-model';
  globalThis.fetch = async () => {
    throw new Error('offline');
  };
  console.warn = () => {};

  assert.equal(await llm('system', 'user'), null);
});
