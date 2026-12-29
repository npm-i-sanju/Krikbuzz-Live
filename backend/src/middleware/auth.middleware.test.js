import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { optionalAuth } from './auth.middleware.js';

function responseRecorder() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
    },
  };
}

test('optional auth lets guests through without a user', () => {
  const req = { headers: {} };
  const res = responseRecorder();
  let continued = false;

  optionalAuth(req, res, () => { continued = true; });

  assert.equal(continued, true);
  assert.equal(req.user, undefined);
});

test('optional auth attaches the verified signed-in user', () => {
  const previousSecret = process.env.ACCESS_TOKEN_SECRET;
  process.env.ACCESS_TOKEN_SECRET = 'test-secret';
  const req = {
    headers: {
      authorization: `Bearer ${jwt.sign({ _id: 'user-1', name: 'Fan' }, 'test-secret')}`,
    },
  };
  const res = responseRecorder();
  let continued = false;

  try {
    optionalAuth(req, res, () => { continued = true; });
  } finally {
    if (previousSecret === undefined) delete process.env.ACCESS_TOKEN_SECRET;
    else process.env.ACCESS_TOKEN_SECRET = previousSecret;
  }

  assert.equal(continued, true);
  assert.equal(req.user._id, 'user-1');
});

test('optional auth rejects an invalid supplied token', () => {
  const previousSecret = process.env.ACCESS_TOKEN_SECRET;
  process.env.ACCESS_TOKEN_SECRET = 'test-secret';
  const req = { headers: { authorization: 'Bearer invalid' } };
  const res = responseRecorder();
  let continued = false;

  try {
    optionalAuth(req, res, () => { continued = true; });
  } finally {
    if (previousSecret === undefined) delete process.env.ACCESS_TOKEN_SECRET;
    else process.env.ACCESS_TOKEN_SECRET = previousSecret;
  }

  assert.equal(continued, false);
  assert.equal(res.statusCode, 401);
});
