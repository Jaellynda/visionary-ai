// Prompt construction lives on the server so there is one auditable place
// that decides exactly what text reaches the image model. The final prompt is
// returned to the browser and shown to the user (prompt transparency).

export const STYLES = {
  cinematic: 'cinematic lighting, dramatic shadows, film grain, ultra detailed',
  portrait: 'professional portrait photography, shallow depth of field, studio lighting, sharp focus',
  editorial: 'high fashion editorial, professional studio, dramatic pose, luxury aesthetic',
  vibrant: 'vibrant saturated colors, dynamic composition, high contrast, lively atmosphere',
  natural: 'natural golden hour light, soft shadows, warm tones, authentic candid feel',
  artistic: 'painterly style, rich textures, dramatic composition, fine art',
};

// Image models often default to narrow beauty standards and render darker skin
// poorly. When enabled, this guidance asks the model for accurate, dignified
// depiction. It is optional and always visible to the user.
export const REPRESENTATION_GUIDANCE =
  'accurate and dignified depiction of skin tones, hair textures and facial features, natural lighting on darker skin, no caricature';

export const MAX_PROMPT_CHARS = 1000;

export function buildPrompt({ prompt, style = 'cinematic', representation = true }) {
  const text = String(prompt ?? '').trim();
  if (!text) throw new Error('Prompt is empty');
  if (text.length > MAX_PROMPT_CHARS) throw new Error(`Prompt is longer than ${MAX_PROMPT_CHARS} characters`);
  if (!(style in STYLES)) throw new Error(`Unknown style: ${style}`);

  const parts = [text, STYLES[style], 'high quality, detailed, beautiful composition'];
  if (representation) parts.push(REPRESENTATION_GUIDANCE);
  return parts.join('. ');
}
