/**
 * Option B — ThreadPup LinkedIn INFOGRAPHICS (companion to option-b-social)
 * -----------------------------------------------------------------------
 * For the same 5-post LinkedIn kit, this generates ONE explanatory INFOGRAPHIC
 * per post (a different aspect of the business each), in the EXACT same brand
 * style as the posters so the whole set reads as one series.
 *
 * Each LinkedIn post is a bundle:  caption (captions.md) + poster (post-0X.png)
 * + infographic (infographic-0X.png, produced here).
 *
 * Usage:
 *   npm run option-b:info -- --model nano-banana-pro
 *
 * Outputs 5 PNGs to output-option-b/:
 *   infographic-01-what-we-do.png   infographic-02-how-it-works.png
 *   infographic-03-ai-automation.png infographic-04-cost-savings.png
 *   infographic-05-get-started.png
 *
 * STYLE is copied verbatim from option-b-social.ts on purpose — same palette,
 * same hero puppy, same look — so posters and infographics are visually consistent.
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function loadApiKey(): string {
  if (process.env.KIE_API_KEY && process.env.KIE_API_KEY.trim()) {
    return process.env.KIE_API_KEY.trim();
  }
  const candidates = [path.join(ROOT, '.env'), 'c:/Users/acer/Desktop/Arca/Tester.io/.env'];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const m = fs.readFileSync(p, 'utf8').match(/^\s*KIE_API_KEY\s*=\s*([^\s;]+)/m);
      if (m) return m[1];
    }
  }
  console.error('KIE_API_KEY not set (env var, wk3/.env, or Tester.io/.env).');
  process.exit(1);
}
const apiKey = loadApiKey();
const BASE = 'https://api.kie.ai';

const DEFAULT_MODELS = ['nano-banana-2', 'nano-banana-pro', 'google/nano-banana'];
function resolveModels(): string[] {
  const argv = process.argv.slice(2);
  const i = argv.findIndex((a) => a === '--model' || a === '-m');
  if (i !== -1 && argv[i + 1]) {
    const chosen = argv[i + 1];
    return [chosen, ...DEFAULT_MODELS.filter((m) => m !== chosen)];
  }
  return DEFAULT_MODELS;
}
const MODELS = resolveModels();

// ===========================================================================
//  STYLE  —  copied verbatim from option-b-social.ts (keep in sync) so the
//  infographics share palette / fonts / hero with the posters.
// ===========================================================================
const STYLE = {
  aspectRatio: '4:5',
  resolution: '2K',
  colors: {
    background: 'warm CREAM paper (#F4E8DA)',
    ink: 'deep BLUE (#1B4A82)',
    accent: 'golden YELLOW (#F2C34F)',
    secondary: 'soft SKY-BLUE (#9FCBE8)',
    text: 'deep blue (#1B4A82)',
  },
  character:
    'a single CUTE 3D-RENDERED golden retriever PUPPY in a soft PIXAR / CLAYMATION ' +
    'style: rounded, sculpted clay-like forms, big expressive friendly eyes, soft ' +
    'subsurface-scattering fur, gentle glossy highlights, wearing a small t-shirt with ' +
    'a tiny ThreadPup paw-print. Soft studio key light. NOT photoreal, NOT flat-vector, ' +
    'NOT hand-drawn. The SAME stylized puppy appears in every asset for consistency. ' +
    'Here the puppy is SMALL — a friendly accent in a corner, not the main subject.',
  look: [
    'PREMIUM SOFT 3D-RENDERED INFOGRAPHIC with a friendly Pixar / claymation feel:',
    'rounded sculpted 3D cards, tabs and icons with soft studio lighting, gentle ambient',
    'occlusion and subtle depth of field, on a soft seamless cream studio backdrop with a',
    'few rounded 3D LEAF / PAW / BONE props floating with soft drop-shadows. Chunky PUFFY',
    'ROUNDED bold sans-serif lettering for the title in deep blue. Clear visual hierarchy,',
    'generous spacing, glossy, polished, premium, uncluttered.',
  ].join(' '),
  keywords: 'friendly, playful, warm, premium, clear, high-production, approachable',
  brand: 'ThreadPup',
  tagline: 'Custom tees for every breed',
};

// ===========================================================================
//  INFOGRAPHICS — one per business aspect. `lines` are the EXACT words rendered
//  (besides eyebrow/title/subtitle); keep them short to stay legible.
// ===========================================================================
type Info = {
  slug: string;
  index: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  lines: string[];   // the only other text allowed in the image
  layout: string;
  puppy: string;
  cta?: string;
};

const INFOGRAPHICS: Info[] = [
  {
    slug: 'what-we-do', index: 1,
    eyebrow: 'WHAT WE DO',
    title: 'Tees made for your breed',
    subtitle: 'What ThreadPup is',
    lines: ['100+ dog breeds', 'Soft premium cotton', 'Made to order'],
    layout:
      'THREE equal rounded 3D CARDS in a vertical stack, centered. Each card holds one of ' +
      'the three lines in deep blue with a simple 3D icon on the left (a dog face, a folded ' +
      't-shirt, a little gift box). Alternate the card colors golden-yellow / sky-blue / ' +
      'golden-yellow. The small puppy sits in the bottom-right corner as an accent.',
    puppy: 'small, sitting in the bottom-right corner, looking up at the cards',
  },
  {
    slug: 'how-it-works', index: 2,
    eyebrow: 'THE PROCESS',
    title: 'How it works',
    subtitle: 'From idea to doorstep',
    lines: ['1  Customize: breed, size, design', '2  Checkout: secure Stripe payment', '3  Printed & shipped in 2-3 days'],
    layout:
      'A VERTICAL 3-STEP FLOW: three numbered rounded 3D tabs stacked top-to-bottom, each ' +
      'holding one line, connected by short downward 3D arrows. Big circular number badges ' +
      '1 / 2 / 3 on the left of each tab, alternating golden-yellow and sky-blue. The small ' +
      'puppy peeks in from the bottom-right.',
    puppy: 'small, peeking in from the bottom-right edge',
  },
  {
    slug: 'ai-automation', index: 3,
    eyebrow: 'SMART AUTOMATION',
    title: 'Hands-off fulfillment',
    subtitle: 'Orders flow start-to-finish',
    lines: ['Order paid', 'Auto-sent to production', 'Shipping & delivery emails'],
    layout:
      'A PIPELINE of three rounded 3D nodes connected left-to-right (or top-to-bottom) by ' +
      '3D arrows, each node holding one line with a small icon (a card, a gear, a winged ' +
      'envelope). A few small gear / lightning 3D props float around to suggest automation. ' +
      'The small puppy sits at the end of the pipeline watching it run.',
    puppy: 'small, at the end of the pipeline, relaxed (hands-off)',
  },
  {
    slug: 'cost-savings', index: 4,
    eyebrow: "WHY IT'S LEAN",
    title: 'Lean by design',
    subtitle: 'Traditional vs print-on-demand',
    lines: ['Traditional: bulk stock, upfront cost, waste', 'ThreadPup: zero stock, print on demand, no waste'],
    layout:
      'A TWO-COLUMN COMPARISON. Left column header "Traditional" on a muted sky-blue panel ' +
      'with its line; right column header "ThreadPup" on a golden-yellow panel with its line ' +
      '(make the ThreadPup side feel lighter / winning). A slim 3D divider down the middle. ' +
      'The small puppy sits at the bottom-center between the columns.',
    puppy: 'small, bottom-center between the two columns',
  },
  {
    slug: 'get-started', index: 5,
    eyebrow: 'GET STARTED',
    title: 'Dress your pup today',
    subtitle: 'Start in 3 steps',
    lines: ['Browse designs', 'Customize your tee', 'Order — we ship it'],
    cta: 'Start designing',
    layout:
      'THREE short rounded 3D step pills in a row (or stacked), each holding one line with a ' +
      'tiny icon, connected by small arrows. Below them, one prominent golden-yellow rounded ' +
      '3D BUTTON with the button text in deep blue. The small puppy sits beside the button, ' +
      'one paw raised as if waving.',
    puppy: 'small, beside the button, one paw raised waving',
  },
];

function buildPrompt(info: Info): string {
  const c = STYLE.colors;
  return [
    `A single branded LinkedIn INFOGRAPHIC (an explanatory graphic) for "${STYLE.brand}" (${STYLE.tagline}).`,
    `It is part of a 5-post series and MUST share the same palette, fonts and hero puppy as the posters, but it is an INFOGRAPHIC (cards / steps / icons that EXPLAIN something), not a hero poster.`,
    STYLE.look,
    `Background: ${c.background}.`,
    `Hero puppy (accent only): ${STYLE.character} Placement: ${info.puppy}.`,
    `LAYOUT (follow exactly): ${info.layout}`,
    `Top: a small "${STYLE.brand}" wordmark in ${c.ink} with a tiny paw-print icon beside it.`,
    `Footer: a small "threadpup.com" line in ${c.ink}.`,
    `Color palette ONLY: cream ${c.background}, deep blue ${c.ink}, golden-yellow accent ${c.accent}, sky-blue secondary ${c.secondary}.`,
    `Mood: ${STYLE.keywords}.`,
    'Render ALL text accurately, legibly and CORRECTLY SPELLED. No typos, no gibberish, no watermarks, no dense paragraphs, no extra text beyond what is listed below.',
    '',
    'Use these EXACT words and NO other text anywhere in the image:',
    `EYEBROW: "${info.eyebrow}"`,
    `TITLE: "${info.title}"`,
    `SUBTITLE: "${info.subtitle}"`,
    ...(info.cta ? [`BUTTON: "${info.cta}"`] : []),
    `FOOTER: "threadpup.com"`,
    'CONTENT LINES (one short line each, rendered exactly):',
    ...info.lines.map((l) => `  ${l}`),
  ].join('\n');
}

async function createTask(prompt: string): Promise<{ taskId: string; model: string }> {
  for (const model of MODELS) {
    const body = { model, input: { prompt, output_format: 'png', aspect_ratio: STYLE.aspectRatio, resolution: STYLE.resolution } };
    const res = await fetch(`${BASE}/api/v1/jobs/createTask`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json: any = await res.json();
    if (json.code === 200 && json?.data?.taskId) return { taskId: json.data.taskId, model };
    console.warn(`  model ${model} rejected (code ${json.code}: ${json.msg}); trying fallback...`);
  }
  throw new Error('All model ids rejected by createTask.');
}

async function pollTask(taskId: string): Promise<string> {
  const POLL_MS = 6000, MAX_MS = 8 * 60 * 1000, start = Date.now();
  while (Date.now() - start < MAX_MS) {
    await new Promise((r) => setTimeout(r, POLL_MS));
    const r = await fetch(`${BASE}/api/v1/jobs/recordInfo?taskId=${taskId}`, { headers: { Authorization: `Bearer ${apiKey}` } });
    const body: any = await r.json();
    const state = body?.data?.state ?? 'unknown';
    if (state === 'success') {
      const result = body.data.resultJson ? JSON.parse(body.data.resultJson) : null;
      const urls: string[] = result?.resultUrls || [];
      if (!urls.length) throw new Error('No result URLs.');
      return urls[0];
    }
    if (state === 'fail') throw new Error(`Task failed: ${body.data.failCode} ${body.data.failMsg}`);
  }
  throw new Error('Timed out.');
}

async function download(url: string, outPath: string): Promise<number> {
  const dl = await fetch(url);
  if (!dl.ok) throw new Error(`Download failed: ${dl.status} ${dl.statusText}`);
  const buf = Buffer.from(await dl.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

const OUT_DIR = path.join(ROOT, 'output-option-b');

async function generate(info: Info): Promise<{ tag: string; ok: boolean; model?: string; err?: string }> {
  const tag = `infographic-${String(info.index).padStart(2, '0')}-${info.slug}`;
  console.log(`[${tag}] creating task...`);
  try {
    const { taskId, model } = await createTask(buildPrompt(info));
    console.log(`[${tag}] taskId=${taskId} model=${model}`);
    const url = await pollTask(taskId);
    const bytes = await download(url, path.join(OUT_DIR, `${tag}.png`));
    console.log(`[${tag}] saved (${bytes} bytes, ${model})`);
    return { tag, ok: true, model };
  } catch (e) {
    console.log(`[${tag}] FAILED: ${(e as Error).message}`);
    return { tag, ok: false, err: (e as Error).message };
  }
}

async function main(): Promise<void> {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`Option B — generating ${INFOGRAPHICS.length} ThreadPup infographics.`);
  console.log(`Model chain: ${MODELS.join(' -> ')}  Aspect ${STYLE.aspectRatio} @ ${STYLE.resolution}\n`);
  const results = await Promise.all(INFOGRAPHICS.map((i) => generate(i)));
  const ok = results.filter((r) => r.ok).length;
  console.log('\n=== SUMMARY ===');
  results.forEach((r) => console.log(`${r.tag}: ${r.ok ? 'OK' : 'FAILED ' + r.err}`));
  console.log(`\n${ok}/${INFOGRAPHICS.length} succeeded.`);
  process.exit(ok > 0 ? 0 : 1);
}

main().catch((err) => { console.error(err); process.exit(1); });
