const { LLM_URL, LLM_KEY, LLM_MODEL, LLM_REASONING_EFFORT } = process.env;
console.log('URL set:', Boolean(LLM_URL), '| KEY set:', Boolean(LLM_KEY), '| MODEL:', LLM_MODEL || '(khaali)');

if (!LLM_URL || !LLM_KEY || !LLM_MODEL) {
  console.error('LLM_URL, LLM_KEY aur LLM_MODEL .env mein bharo');
  process.exit(1);
}

for (let i = 1; i <= 3; i++) {
  const started = Date.now();
  try {
    const res = await fetch(LLM_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${LLM_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: LLM_MODEL,
        ...(LLM_REASONING_EFFORT && { reasoning_effort: LLM_REASONING_EFFORT }),
        messages: [{ role: 'user', content: 'Reply with exactly one word: OK' }],
      }),
    });
    const data = await res.json().catch(() => null);
    const reply = data?.choices?.[0]?.message?.content ?? '(koi reply nahi)';
    console.log(`Call ${i}: Status ${res.status} | ${Date.now() - started} ms | reply: ${reply}`);
    if (!res.ok) console.log(JSON.stringify(data).slice(0, 300));
  } catch (error) {
    console.log(`Call ${i}: fail | ${error.message}`);
  }
}