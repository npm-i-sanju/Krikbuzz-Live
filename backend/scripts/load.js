import WebSocket from 'ws';

const host = process.argv[2] || 'localhost:8000';
const clientCount = Number(process.argv[3]) || 50;
const seconds = 30;
const secure = !host.startsWith('localhost');

const start = await (await fetch(`${secure ? 'https' : 'http'}://${host}/api/matches`)).json();
const since = start.matches[0].lastSeq;

const received = [];                // har client ki seq list
const arrivals = new Map();         // seq -> { first, last }

for (let i = 0; i < clientCount; i++) {
  const mine = [];
  received.push(mine);
  const ws = new WebSocket(`${secure ? 'wss' : 'ws'}://${host}/ws?matchId=demo&since=${since}`);
  ws.on('message', (data) => {
    const m = JSON.parse(data);
    if (m.type !== 'ball') return;
    const now = Date.now();
    mine.push(m.seq);
    const a = arrivals.get(m.seq);
    if (!a) arrivals.set(m.seq, { first: now, last: now });
    else a.last = now;
  });
}

await new Promise((done) => setTimeout(done, seconds * 1000));

let broken = 0;
for (const list of received) {
  let ok = list.length > 0;
  for (let i = 1; i < list.length; i++) {
    if (list[i] !== list[i - 1] + 1) ok = false; // gap ya duplicate
  }
  if (!ok) broken++;
}

let worst = 0;
for (const a of arrivals.values()) {
  if (a.last - a.first > worst) worst = a.last - a.first;
}

console.log({ clients: clientCount, ballsSeen: arrivals.size, clientsWithGapsOrDuplicates: broken, worstSpreadMs: worst });
process.exit(0);