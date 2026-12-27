const WINDOW_MS = 10000;
const LIMIT = 5;
const hits = new Map(); // userId -> pichhle messages ke time

export function allowMessage(userId, now = Date.now()) {
  const key = String(userId);
  const recent = hits.get(key) ?? [];
  while (recent.length > 0 && now - recent[0] >= WINDOW_MS) recent.shift();
  if (recent.length >= LIMIT) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

// Purane users memory mein na atke rahein
setInterval(() => {
  const now = Date.now();
  for (const [key, list] of hits) {
    if (list.length === 0 || now - list[list.length - 1] >= WINDOW_MS) hits.delete(key);
  }
}, 60000).unref();