import { WebSocketServer } from 'ws';
import { Ball } from '../models/ball.model.js';
import { matchEvents, MATCH_ID } from '../services/matchEngine.js';

const HEARTBEAT_MS = 15000;

// Message ke nikalne tak ruko, taaki lambi replay buffer na bhar de
const sendJson = (ws, data) =>
  new Promise((resolve) => {
    if (ws.readyState !== 1) return resolve();
    ws.send(JSON.stringify(data), () => resolve());
  });

export function attachHub(server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', async (ws, req) => {
    ws.on('error', () => {});
    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });

    const url = new URL(req.url, 'http://localhost');
    if (url.searchParams.get('matchId') !== MATCH_ID) return ws.close(1008, 'No such match');

    // Chat sirf unko jo &chat=1 likhte hain
    ws.wantsChat = url.searchParams.get('chat') === '1';

    const since = Math.max(0, Number.parseInt(url.searchParams.get('since'), 10) || 0);
    let last = since;
    ws.queue = []; // replay ke dauraan live balls yahin rukti hain

    try {
      const cursor = Ball.find({ seq: { $gt: since } }).sort({ seq: 1 }).select('-_id -__v').lean().cursor();
      for await (const ball of cursor) {
        await sendJson(ws, { type: 'ball', ...ball });
        last = ball.seq;
      }
      // Queue khaali hone tak bhejo. Khaali check aur null karne ke beech koi await nahi.
      while (ws.queue.length) {
        const msg = ws.queue.shift();
        if (msg.seq > last) {
          await sendJson(ws, msg);
          last = msg.seq;
        }
      }
      ws.queue = null;
    } catch (error) {
      console.error('Replay failed:', error.message);
      ws.close(1011, 'Replay failed');
    }
  });

  // Har ball sabko: queue wale ko queue mein, baaki ko seedha
  matchEvents.on('ball', (ball) => {
    const msg = { type: 'ball', ...ball, matchId: MATCH_ID };
    const text = JSON.stringify(msg);
    for (const ws of wss.clients) {
      if (ws.queue) {
        ws.queue.push(msg);
      } else if (ws.readyState === 1) {
        if (ws.bufferedAmount > 1e6) ws.terminate(); // bahut dheema client
        else ws.send(text);
      }
    }
  });

  // Chat sirf unko jo maangte hain (&chat=1). Contest ka test sirf balls dekhega
  matchEvents.on('chat', (message) => {
    const text = JSON.stringify({ type: 'chat', ...message });
    for (const ws of wss.clients) {
      if (ws.wantsChat && !ws.queue && ws.readyState === 1) ws.send(text);
    }
  });

    // Commentary bhi sirf &chat=1 wale clients ko, taaki ball ka stream saaf rahe
  matchEvents.on('commentary', (c) => {
    const text = JSON.stringify({ type: 'commentary', ...c });
    for (const ws of wss.clients) {
      if (ws.wantsChat && !ws.queue && ws.readyState === 1) ws.send(text);
    }
  });

  matchEvents.on('leaderboard', () => {
    const text = JSON.stringify({ type: 'leaderboard' });
    for (const ws of wss.clients) {
      if (ws.readyState === 1) ws.send(text);
    }
  });

  // Chupchaap toota connection pakadna (JSON heartbeat hata diya, sirf ping)
  setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.isAlive) { ws.terminate(); continue; }
      ws.isAlive = false;
      ws.ping();
    }
  }, HEARTBEAT_MS);

  return wss;
}