import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPrompt, REPRESENTATION_GUIDANCE, MAX_PROMPT_CHARS } from './prompt.js';

test('representation guidance is included only when enabled', () => {
  assert.ok(buildPrompt({ prompt: 'a market in Kampala' }).includes(REPRESENTATION_GUIDANCE));
  assert.ok(!buildPrompt({ prompt: 'a market in Kampala', representation: false }).includes(REPRESENTATION_GUIDANCE));
});

test('user prompt comes first and style is applied', () => {
  const p = buildPrompt({ prompt: '  a lighthouse  ', style: 'natural' });
  assert.ok(p.startsWith('a lighthouse. natural golden hour light'));
});

test('invalid input is rejected', () => {
  assert.throws(() => buildPrompt({ prompt: '   ' }), /empty/);
  assert.throws(() => buildPrompt({ prompt: 'x', style: 'nope' }), /Unknown style/);
  assert.throws(() => buildPrompt({ prompt: 'x'.repeat(MAX_PROMPT_CHARS + 1) }), /longer/);
});

test('API returns an image and the exact prompt (mock provider)', async () => {
  process.env.IMAGE_PROVIDER = 'mock';
  const { server } = await import('./index.js');
  await new Promise((r) => server.listen(0, r));
  const url = `http://localhost:${server.address().port}`;
  try {
    const ok = await fetch(`${url}/api/generate`, { method: 'POST', body: JSON.stringify({ prompt: 'a red kite', style: 'vibrant' }) });
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.match(body.image, /^data:image\/svg\+xml;base64,/);
    assert.ok(body.finalPrompt.startsWith('a red kite. vibrant'));

    const bad = await fetch(`${url}/api/generate`, { method: 'POST', body: JSON.stringify({ prompt: '' }) });
    assert.equal(bad.status, 400);

    const cfg = await (await fetch(`${url}/api/config`)).json();
    assert.equal(cfg.provider, 'mock');
  } finally {
    server.close();
  }
});
