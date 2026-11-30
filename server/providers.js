// Image providers. Add another (e.g. a local Stable Diffusion server) by
// writing one async function that returns { dataUrl, model }.

const HF_MODEL = process.env.HF_IMAGE_MODEL || 'black-forest-labs/FLUX.1-schnell';

function provider() {
  if (process.env.IMAGE_PROVIDER) return process.env.IMAGE_PROVIDER;
  return process.env.HF_TOKEN ? 'huggingface' : 'mock';
}

export function providerInfo() {
  const p = provider();
  return { provider: p, model: p === 'huggingface' ? HF_MODEL : 'placeholder' };
}

async function huggingface(prompt) {
  const res = await fetch(`https://router.huggingface.co/hf-inference/models/${HF_MODEL}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.HF_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputs: prompt }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 200);
    throw new Error(`Hugging Face returned ${res.status}: ${detail}`);
  }
  const type = res.headers.get('content-type') || 'image/jpeg';
  const b64 = Buffer.from(await res.arrayBuffer()).toString('base64');
  return { dataUrl: `data:${type};base64,${b64}`, model: HF_MODEL };
}

// Deterministic placeholder so the whole app can be run and reviewed without any API key.
async function mock(prompt) {
  let h = 0;
  for (const c of prompt) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const hue = h % 360;
  const words = prompt.split('.')[0].slice(0, 60).replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="hsl(${hue},70%,45%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360},70%,20%)"/>
</linearGradient></defs><rect width="768" height="768" fill="url(#g)"/>
<text x="384" y="370" font-family="sans-serif" font-size="26" fill="white" text-anchor="middle">Placeholder image (mock provider)</text>
<text x="384" y="410" font-family="sans-serif" font-size="18" fill="white" opacity="0.8" text-anchor="middle">${words}</text></svg>`;
  return { dataUrl: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, model: 'placeholder' };
}

export async function generateImage(prompt) {
  const p = provider();
  if (p === 'huggingface') return huggingface(prompt);
  if (p === 'mock') return mock(prompt);
  throw new Error(`Unknown IMAGE_PROVIDER: ${p}`);
}
