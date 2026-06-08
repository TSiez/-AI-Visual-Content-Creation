/**
 * Option B — ThreadPup LinkedIn Social Media Kit
 * -----------------------------------------------
 * Generates 5 branded, visually-consistent LinkedIn posts for ThreadPup
 * (custom dog-breed t-shirts) using the KIE.ai nano-banana image pipeline.
 *
 * Usage:
 *   npm run option-b                         # draft pass (nano-banana-2)
 *   npm run option-b -- --model nano-banana-pro   # final pass (Pro model)
 *
 * Outputs 5 PNGs to output-option-b/:
 *   post-01-what-we-do.png
 *   post-02-how-it-works.png
 *   post-03-ai-automation.png
 *   post-04-cost-savings.png
 *   post-05-get-started.png
 *
 * To refine the look, edit the STYLE constant below (colors, character,
 * keywords, aspect ratio) and re-run.
 */

// CommonJS require: this package is "type": "commonjs", so Node's native TS
// loader treats this .ts as CJS. __dirname is available directly.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

// ---------------------------------------------------------------------------
// API key: prefer KIE_API_KEY env var, then wk3/.env, then Tester.io/.env.
// ---------------------------------------------------------------------------
function loadApiKey(): string {
  if (process.env.KIE_API_KEY && process.env.KIE_API_KEY.trim()) {
    return process.env.KIE_API_KEY.trim();
  }
  const candidates = [
    path.join(ROOT, '.env'),
    'c:/Users/acer/Desktop/Arca/Tester.io/.env',
  ];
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

// ---------------------------------------------------------------------------
// Model selection. Default draft model is nano-banana-2. Pass --model X to put
// X first in the fallback chain (e.g. --model nano-banana-pro for the final).
// ---------------------------------------------------------------------------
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
//  STYLE  —  edit this block to tune the look across all 5 posts.
//
//  VISUAL STYLE: 3D claymation / Pixar (swapped from the original flat-design
//  via "Method A — Swapping the Visual Style"). The canonical character + look
//  reference images live in ../assets/ (ref-character, ref-character-tee,
//  ref-style-board, ref-poster-example). Regenerate them with gen-style-refs.mjs
//  whenever this block changes so the references and prompt stay in sync.
// ===========================================================================
const STYLE = {
  aspectRatio: '4:5', // LinkedIn-friendly portrait (1080x1350). Try '1:1' too.
  resolution: '2K',

  // Brand palette (ThreadPup: golden-yellow + deep blue on warm cream, sky-blue
  // secondary) — kept for brand continuity, softened into warm pastels for 3D.
  colors: {
    background: 'warm CREAM paper (#F4E8DA)',
    ink: 'deep BLUE (#1B4A82)',
    accent: 'golden YELLOW (#F2C34F)',
    secondary: 'soft SKY-BLUE (#9FCBE8)',
    text: 'deep blue (#1B4A82)',
  },

  // The recurring hero — a soft 3D-rendered (Pixar / claymation) golden retriever
  // puppy: rounded sculpted clay-like forms, big friendly eyes, soft subsurface
  // fur, gentle studio lighting and glossy highlights. SAME stylized puppy every post.
  character:
    'a single CUTE 3D-RENDERED golden retriever PUPPY in a soft PIXAR / CLAYMATION ' +
    'style: rounded, sculpted clay-like forms, big expressive friendly eyes, soft ' +
    'subsurface-scattering fur, gentle glossy highlights. Sitting and facing the ' +
    'viewer with a warm expression, wearing a small t-shirt with a tiny ThreadPup ' +
    'paw-print. Soft studio key light, gentle soft shadows, shallow depth of field. ' +
    'NOT photoreal, NOT flat-vector, NOT hand-drawn. The SAME stylized puppy appears ' +
    'in every post for consistency.',

  // Overall aesthetic — premium SOFT 3D render (Pixar / claymation feel), NOT flat
  // vector, NOT photoreal, NOT hand-drawn. Layout-neutral: the arrangement is set
  // per-post by `layout`, but the look below stays constant across all 5.
  look: [
    'PREMIUM SOFT 3D-RENDERED POSTER with a friendly Pixar / claymation feel:',
    'rounded, sculpted 3D forms with soft studio lighting, gentle ambient occlusion',
    'and subtle depth of field. The cream background is a soft seamless studio backdrop',
    'with a few rounded 3D LEAF / PAW / BONE props floating with soft drop-shadows.',
    'Chunky PUFFY ROUNDED bold sans-serif display lettering for the title in deep blue,',
    'with a soft 3D extrusion and playful varied letter sizing. Glossy, polished, premium, uncluttered.',
  ].join(' '),

  // Mood keywords reused in every prompt.
  keywords: 'friendly, playful, warm, premium, huggable, high-production, approachable',

  brand: 'ThreadPup',
  tagline: 'Custom tees for every breed',
};

// ===========================================================================
//  POSTS  —  the 5 LinkedIn posts. Each maps to a fixed output filename.
//  Headlines/bullets are the EXACT words rendered; keep them short.
// ===========================================================================
type Post = {
  slug: string;       // -> output filename post-NN-<slug>.png
  index: number;
  eyebrow: string;    // small caps label near the title
  title: string;      // big rounded display headline
  subtitle: string;   // one supporting line under the title
  bullets: string[];  // 3 short bullets
  icon: string;       // pose/prop hint for the puppy
  layout: string;     // DISTINCT composition for this post (keeps set varied)
  cta?: string;       // optional button text (must be listed in exact-words block)
};

const POSTS: Post[] = [
  {
    slug: 'what-we-do',
    index: 1,
    eyebrow: 'WHAT WE DO',
    title: 'Tees made for your breed',
    subtitle: 'ThreadPup — custom dog-breed t-shirts',
    bullets: [
      'Pick your breed, size & design',
      'Printed on soft premium cotton',
      'For proud dog parents everywhere',
    ],
    icon: 'wearing a navy ThreadPup tee, sitting proudly',
    layout:
      'ARCHED-WINDOW layout. The puppy photo sits inside a large rounded ARCH / tall ' +
      'window shape filled with golden-yellow, centered in the upper half. The eyebrow ' +
      'sits just above the arch; the TITLE and subtitle sit in the cream space BELOW the ' +
      'arch; the three bullets are a row of three small rounded sky-blue PILLS near the bottom.',
  },
  {
    slug: 'how-it-works',
    index: 2,
    eyebrow: 'THE PROCESS',
    title: 'How it works',
    subtitle: 'From idea to doorstep in a few clicks',
    bullets: [
      '1. Customize: breed, size, design',
      '2. Secure checkout with Stripe',
      '3. Printed & shipped in 2-3 days',
    ],
    icon: 'inside a circular photo cutout, head tilted, friendly',
    layout:
      'SPLIT TWO-COLUMN layout. LEFT column (on cream): eyebrow, TITLE, subtitle, then the ' +
      'three bullets stacked as numbered 1 / 2 / 3 step tabs in alternating golden-yellow ' +
      'and sky-blue rounded tabs, connected by small downward arrows. RIGHT column: the ' +
      'puppy inside a large CIRCULAR photo cutout sitting on a golden-yellow circle.',
  },
  {
    slug: 'ai-automation',
    index: 3,
    eyebrow: 'SMART AUTOMATION',
    title: 'Run by smart automation',
    subtitle: 'Orders flow start-to-finish, hands-off',
    bullets: [
      'Auto fulfillment after payment',
      'Order, shipping & delivery emails',
      'No manual data entry, ever',
    ],
    icon: 'peeking up from the bottom edge, with small gear / lightning / winged-envelope doodles floating above',
    layout:
      'SPEECH-BUBBLE-TOP layout. A large rounded CLOUD / speech-bubble shape in sky-blue ' +
      'fills the upper area and holds the eyebrow + TITLE + subtitle. The puppy photo PEEKS ' +
      'UP from the bottom edge of the frame, centered. The three bullets float as small ' +
      'golden-yellow and sky-blue bubbles to the left and right of the puppy.',
  },
  {
    slug: 'cost-savings',
    index: 4,
    eyebrow: "WHY IT'S LEAN",
    title: 'Lean by design',
    subtitle: 'Print-on-demand means no waste',
    bullets: [
      'Zero inventory held upfront',
      'Print only what is ordered',
      'Lower overhead, fair prices',
    ],
    icon: 'in a white circular photo cutout, calm and friendly, with a small piggy-bank + coins doodle in a corner',
    layout:
      'FULL-BLEED PANEL layout. A large golden-yellow ROUNDED PANEL fills most of the frame ' +
      'on the cream background. The puppy sits in a WHITE CIRCULAR photo cutout at the top ' +
      'center, overlapping the top edge of the panel. The eyebrow + TITLE + subtitle sit ' +
      'below the circle; the three bullets are a clean vertical CHECKLIST with small paw / ' +
      'check icons inside the panel.',
  },
  {
    slug: 'get-started',
    index: 5,
    eyebrow: 'GET STARTED',
    title: 'Dress your pup today',
    subtitle: 'Design a one-of-a-kind tee in minutes',
    bullets: [
      'Browse breed designs',
      'Customize in the studio',
      'Visit threadpup.com',
    ],
    icon: 'wearing its finished ThreadPup tee, waving a paw, happy, with a small sparkle',
    layout:
      'CIRCLE-BACKDROP CTA layout. The puppy is centered inside a large SKY-BLUE CIRCLE ' +
      'backdrop. The eyebrow sits at top; the bold TITLE arcs above the circle; the subtitle ' +
      'sits just under it. Below the puppy is ONE prominent rounded golden-yellow CTA BUTTON ' +
      'reading "Start designing". The three bullets are three tiny pills in a single row. ' +
      'Punchy, CTA-forward, lots of negative space.',
    cta: 'Start designing',
  },
];

// ---------------------------------------------------------------------------
function buildPrompt(post: Post): string {
  const c = STYLE.colors;
  return [
    `A single branded LinkedIn SOCIAL POST / poster for "${STYLE.brand}" (${STYLE.tagline}).`,
    `This is ONE of a 5-post series: it MUST share the same palette, fonts and hero dog as the others, but use the DISTINCT layout described below (the layout differs on every post).`,
    STYLE.look,
    `Background: ${c.background}.`,
    `Hero: ${STYLE.character} Pose/prop for this post: ${post.icon}.`,
    `LAYOUT FOR THIS POST (follow exactly): ${post.layout}`,
    `Somewhere clean (usually the top): a small "${STYLE.brand}" wordmark in ${c.ink} with a tiny paw-print logo icon beside it.`,
    `Footer: a small "threadpup.com" website line in ${c.ink}.`,
    `Scatter a few soft rounded 3D LEAF / PAW / BONE props in golden-yellow and sky-blue around the edges, each with a gentle drop-shadow.`,
    `Color palette ONLY: cream ${c.background}, deep blue ${c.ink}, golden-yellow accent ${c.accent}, sky-blue secondary ${c.secondary}.`,
    `Mood: ${STYLE.keywords}.`,
    'Render ALL text accurately, legibly and CORRECTLY SPELLED. No typos, no gibberish, no watermarks, no dense paragraphs, no extra text beyond what is specified below.',
    '',
    'Use these EXACT words and NO other text anywhere in the image:',
    `EYEBROW: "${post.eyebrow}"`,
    `TITLE: "${post.title}"`,
    `SUBTITLE: "${post.subtitle}"`,
    ...(post.cta ? [`BUTTON: "${post.cta}"`] : []),
    `FOOTER: "threadpup.com"`,
    'THREE BULLETS (one short line each, no leading dash unless shown):',
    ...post.bullets.map((b) => `  ${b}`),
  ].join('\n');
}

async function createTask(prompt: string): Promise<{ taskId: string; model: string }> {
  for (const model of MODELS) {
    const body = {
      model,
      input: { prompt, output_format: 'png', aspect_ratio: STYLE.aspectRatio, resolution: STYLE.resolution },
    };
    const res = await fetch(`${BASE}/api/v1/jobs/createTask`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json: any = await res.json();
    if (json.code === 200 && json?.data?.taskId) {
      return { taskId: json.data.taskId, model };
    }
    console.warn(`  model ${model} rejected (code ${json.code}: ${json.msg}); trying fallback...`);
  }
  throw new Error('All model ids rejected by createTask.');
}

async function pollTask(taskId: string): Promise<string> {
  const POLL_MS = 6000;
  const MAX_MS = 8 * 60 * 1000;
  const start = Date.now();
  while (Date.now() - start < MAX_MS) {
    await new Promise((r) => setTimeout(r, POLL_MS));
    const r = await fetch(`${BASE}/api/v1/jobs/recordInfo?taskId=${taskId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const body: any = await r.json();
    const state = body?.data?.state ?? 'unknown';
    if (state === 'success') {
      const result = body.data.resultJson ? JSON.parse(body.data.resultJson) : null;
      const urls: string[] = result?.resultUrls || [];
      if (!urls.length) throw new Error('No result URLs.');
      return urls[0];
    }
    if (state === 'fail') {
      throw new Error(`Task failed: ${body.data.failCode} ${body.data.failMsg}`);
    }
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

async function generate(post: Post): Promise<{ post: Post; outPath: string; bytes: number; model: string }> {
  const tag = `post-${String(post.index).padStart(2, '0')}-${post.slug}`;
  console.log(`[${tag}] creating task...`);
  const { taskId, model } = await createTask(buildPrompt(post));
  console.log(`[${tag}] taskId=${taskId} model=${model}`);
  const url = await pollTask(taskId);
  const outPath = path.join(OUT_DIR, `${tag}.png`);
  const bytes = await download(url, outPath);
  console.log(`[${tag}] saved ${outPath} (${bytes} bytes)`);
  return { post, outPath, bytes, model };
}

async function main(): Promise<void> {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log(`Option B — generating ${POSTS.length} ThreadPup LinkedIn posts.`);
  console.log(`Model chain: ${MODELS.join(' -> ')}`);
  console.log(`Aspect ${STYLE.aspectRatio} @ ${STYLE.resolution} -> ${OUT_DIR}\n`);

  const results = await Promise.allSettled(POSTS.map((p) => generate(p)));

  console.log('\n=== SUMMARY ===');
  let ok = 0;
  results.forEach((r, i) => {
    const tag = `post-${String(POSTS[i].index).padStart(2, '0')}-${POSTS[i].slug}`;
    if (r.status === 'fulfilled') {
      ok++;
      console.log(`${tag}: OK  -> ${r.value.outPath} (${r.value.bytes} bytes, ${r.value.model})`);
    } else {
      console.log(`${tag}: FAILED -> ${(r.reason as Error).message}`);
    }
  });
  console.log(`\n${ok}/${POSTS.length} succeeded.`);
  process.exit(ok > 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
