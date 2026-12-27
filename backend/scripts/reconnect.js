import WebSocket from 'ws';

const host = process.argv[2] || 'localhost:8000';
const clients = Number(process.argv[3]) || 20;
const secure = !host.startsWith('localhost');
const http = `${secure ? 'https' : 'http'}://${host}`;
const wsUrl = `${secure ? 'wss' : 'ws'}://${host}`;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const lastSeq = async () => (await (await fetch(`${http}/api/matches`)).json()).matches[0].lastSeq;

// ek fan: since se jude, ms tak sune, jo seq aaye unki list aur unka time lautaye
function listen(since, ms) {
  return new Promise((resolve) => {
    const seqs = [];
    const times = [];
    const start = Date.now();
    const ws = new WebSocket(`${wsUrl}/ws?matchId=demo&since=${since}`);
    ws.on('error', () => {});
    ws.on('message', (data) => {
      const m = JSON.parse(data);
      if (m.type !== 'ball') return;
      seqs.push(m.seq);
      times.push(Date.now() - start);
    });
    setTimeout(() => { ws.close(); resolve({ seqs, times }); }, ms);
  });
}

// pehli seq sahi ho, aur aage koi gap ya duplicate na ho
function problem(seqs, firstExpected) {
  if (seqs.length === 0) return 'koi ball nahi aayi';
  if (seqs[0] !== firstExpected) return `pehli seq ${seqs[0]} aayi, ${firstExpected} chahiye thi`;
  for (let i = 1; i < seqs.length; i++) {
    if (seqs[i] !== seqs[i - 1] + 1) return `gap ya duplicate seq ${seqs[i]} ke paas`;
  }
  return null;
}

let failed = false;
function report(name, error, extra = '') {
  if (error) failed = true;
  console.log(`${error ? 'FAIL' : 'PASS'}  ${name}${error ? ': ' + error : ''} ${extra}`);
}

// 1. Ek fan: pehle ruk-ruk ke sune, phir offline, phir wapas
const start = await lastSeq();
const first = await listen(start, 8000);
const seen = first.seqs[first.seqs.length - 1];
report('pehla connection', problem(first.seqs, start + 1), `(${first.seqs.length} balls)`);

console.log('10 second offline...');
await sleep(10000);
const nowSeq = await lastSeq();
const missedCount = nowSeq - seen;

const back = await listen(seen, 6000);
report('reconnect: missed balls pehle, phir live', problem(back.seqs, seen + 1), `(${back.seqs.length} balls)`);

const lastMissedAt = back.times[missedCount - 1];
report('missed balls turant mili', lastMissedAt === undefined || lastMissedAt > 1000 ? 'missed balls 1 second ke andar nahi aayi' : null,
  `(${missedCount} missed, aakhri ${lastMissedAt} ms mein)`);

// 2. Poori history since=0 se
const all = await listen(0, 8000);
report('since=0 par poori history', problem(all.seqs, 1), `(${all.seqs.length} balls)`);

// 3. Bahut saare fans ek saath reconnect
const storm = await Promise.all(Array.from({ length: clients }, () => listen(seen, 6000)));
let bad = 0;
for (const r of storm) if (problem(r.seqs, seen + 1)) bad++;
report(`${clients} fans ek saath reconnect`, bad ? `${bad} fans ko gap ya duplicate mila` : null);

process.exit(failed ? 1 : 0);