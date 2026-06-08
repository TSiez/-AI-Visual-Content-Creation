/**
 * Option A — YouTube Explainer Pack
 * ---------------------------------
 * Generates a 5-frame YouTube explainer set for a given TOPIC using the
 * KIE.ai nano-banana image pipeline, then downscales each frame to exactly
 * 1920x1080 (16:9) with sharp.
 *
 * Usage:
 *   npm run option-a -- "What is an AI Agent?"                       # draft (nano-banana-2)
 *   npm run option-a -- "What is an AI Agent?" --model nano-banana-pro   # final (Pro)
 *
 * Outputs 5 PNGs to output-option-a/:
 *   frame-01-hook.png
 *   frame-02-problem.png
 *   frame-03-concept.png
 *   frame-04-example.png
 *   frame-05-summary.png
 *
 * Frame COPY: this project's .env only carries KIE_API_KEY (no LLM key), so the
 * explainer script is authored here rather than generated at runtime. Tight,
 * specific copy is provided for the default demo topic ("What is an AI Agent?");
 * any other topic falls back to a generic 5-beat template referencing it.
 *
 * To refine the look, edit the STYLE constant below (colors, character, keywords).
 */

// "type": "commonjs" -> Node's native TS loader treats this .ts as CJS.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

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
// Args: first non-flag token is the TOPIC; --model X / -m X picks the model.
// ---------------------------------------------------------------------------
const DEFAULT_MODELS = ['nano-banana-2', 'nano-banana-pro', 'google/nano-banana'];
function parseArgs(): { topic: string; models: string[] } {
  const argv = process.argv.slice(2);
  let topic = '';
  let chosen = '';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--model' || argv[i] === '-m') {
      chosen = argv[i + 1] || '';
      i++;
    } else if (!argv[i].startsWith('-') && !topic) {
      topic = argv[i];
    }
  }
  if (!topic) {
    topic = 'What is an AI Agent?';
    console.warn(`No topic given; defaulting to "${topic}".`);
  }
  const models = chosen
    ? [chosen, ...DEFAULT_MODELS.filter((m) => m !== chosen)]
    : DEFAULT_MODELS;
  return { topic, models };
}
const { topic: TOPIC, models: MODELS } = parseArgs();

// ===========================================================================
//  STYLE  —  edit this block to tune the look across all 5 frames.
//  Modern flat-design tech-explainer; 16:9 YouTube thumbnail/frame aesthetic.
// ===========================================================================
const STYLE = {
  aspectRatio: '16:9',
  resolution: '2K',
  out: { w: 1920, h: 1080 }, // every frame is downscaled to exactly this

  colors: {
    background: 'soft off-white (#F7F8FB)',
    ink: 'deep INDIGO (#1E2A5A)',
    accent: 'electric TEAL (#15C3B8)',
    pop: 'warm CORAL (#FF6B5C)',
    secondary: 'soft periwinkle (#C9D4F2)',
  },

  // Recurring hero for visual consistency across all 5 frames.
  character:
    'a single friendly minimal FLAT-VECTOR robot mascot (rounded body, soft ' +
    'antenna, glowing teal eyes, simple coral cheeks) — the SAME mascot appears ' +
    'in every frame for consistency, posed differently per frame.',

  look: [
    'CLEAN MODERN FLAT-DESIGN explainer frame for a YouTube video:',
    'soft off-white background with a few large, simple flat-vector shapes and',
    'thin rounded line-icons in teal, coral and periwinkle floating with generous',
    'negative space. Bold chunky rounded SANS-SERIF display headline in deep indigo,',
    'with one or two key words emphasized in teal or coral. Crisp, polished,',
    'high-contrast, uncluttered — reads instantly at a glance on screen.',
  ].join(' '),

  keywords: 'modern, friendly, smart, clear, techy, approachable, high-energy',
  series: 'YouTube explainer',
};

// ===========================================================================
//  FRAMES  —  5 beats. Specific copy for the demo topic; generic fallback else.
// ===========================================================================
type Frame = {
  slug: string;
  index: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  bullets: string[];
  icon: string;   // pose/prop hint for the mascot
  layout: string; // distinct composition per frame
};

function framesForTopic(topic: string): Frame[] {
  const demo = topic.trim().toLowerCase() === 'what is an ai agent?';
  if (demo) {
    return [
      {
        slug: 'hook', index: 1,
        eyebrow: 'AI, EXPLAINED',
        title: 'What is an AI Agent?',
        subtitle: 'The 90-second explainer',
        bullets: [],
        icon: 'standing center, waving hello, a teal question-mark spark above its head',
        layout:
          'HERO TITLE-CARD layout. The huge TITLE sits centered in the upper-middle, the ' +
          'eyebrow as a small teal pill above it, the subtitle just below. The robot mascot ' +
          'stands large and centered at the bottom. Big, bold, thumbnail-style.',
      },
      {
        slug: 'problem', index: 2,
        eyebrow: 'THE PROBLEM',
        title: 'Chatbots just talk',
        subtitle: 'A normal AI answers — then stops',
        bullets: ['It waits for your next prompt', "It can't take real actions", 'You do all the follow-through'],
        icon: 'on the left, shrugging, a flat speech-bubble with "..." beside it',
        layout:
          'SPLIT layout. LEFT: eyebrow, TITLE, subtitle stacked. RIGHT: the three bullets as ' +
          'a vertical list with small coral dot markers. The mascot shrugging sits lower-left.',
      },
      {
        slug: 'concept', index: 3,
        eyebrow: 'THE CONCEPT',
        title: 'An agent ACTS',
        subtitle: 'Goal in, actions out — on its own',
        bullets: ['Plans the steps to a goal', 'Uses tools, APIs & data', 'Loops until the job is done'],
        icon: 'center, confident, surrounded by small orbiting tool / gear / API line-icons',
        layout:
          'CENTERED DIAGRAM layout. TITLE and subtitle across the top. Below, the three ' +
          'bullets as three rounded teal cards in a row, connected by small arrows. The mascot ' +
          'sits in the middle of the flow.',
      },
      {
        slug: 'example', index: 4,
        eyebrow: 'IN PRACTICE',
        title: '"Book me a trip"',
        subtitle: 'One goal, many automatic steps',
        bullets: ['Searches flights & hotels', 'Compares prices & dates', 'Books and emails you the plan'],
        icon: 'on the right, holding a tiny suitcase, with plane / map-pin / envelope line-icons',
        layout:
          'STEP-FLOW layout. Eyebrow + TITLE top-left. The three bullets are numbered 1-2-3 ' +
          'step tabs running left-to-right (alternating teal / coral), connected by arrows. ' +
          'The mascot with a suitcase sits at the end of the flow on the right.',
      },
      {
        slug: 'summary', index: 5,
        eyebrow: 'THE TAKEAWAY',
        title: 'Less talk, more done',
        subtitle: 'Agents turn AI from advice into action',
        bullets: ['Chatbot = answers', 'Agent = outcomes', 'Subscribe for more'],
        icon: 'center, giving a thumbs-up, a coral sparkle nearby',
        layout:
          'CLOSING CARD layout. Big TITLE centered, subtitle under it. The three bullets are ' +
          'three short pills in one row near the bottom (the last, "Subscribe for more", in a ' +
          'coral pill). The mascot giving a thumbs-up stands centered. Punchy, end-screen feel.',
      },
    ];
  }
  // Generic 5-beat fallback for any other topic.
  const t = topic.trim();
  return [
    { slug: 'hook', index: 1, eyebrow: 'EXPLAINED', title: t, subtitle: 'A quick, clear explainer',
      bullets: [], icon: 'standing center, waving, a teal spark above its head',
      layout: 'HERO TITLE-CARD: huge centered TITLE, eyebrow pill above, subtitle below, mascot centered at bottom.' },
    { slug: 'problem', index: 2, eyebrow: 'THE PROBLEM', title: 'Why it matters', subtitle: 'The gap people run into',
      bullets: ['What usually goes wrong', 'Why the old way falls short', 'What people actually want'],
      icon: 'on the left, shrugging, a "?" bubble beside it',
      layout: 'SPLIT: LEFT title block, RIGHT three coral-dot bullets, mascot lower-left.' },
    { slug: 'concept', index: 3, eyebrow: 'THE CONCEPT', title: 'How it works', subtitle: 'The core idea, simply',
      bullets: ['The key principle', 'How the pieces fit', 'Why it works'],
      icon: 'center, confident, orbited by small line-icons',
      layout: 'CENTERED DIAGRAM: title top, three teal cards in a row connected by arrows, mascot in the middle.' },
    { slug: 'example', index: 4, eyebrow: 'IN PRACTICE', title: 'A real example', subtitle: 'Seeing it in action',
      bullets: ['Step one', 'Step two', 'The result'],
      icon: 'on the right, presenting, with simple object line-icons',
      layout: 'STEP-FLOW: title top-left, numbered 1-2-3 step tabs left-to-right, mascot at the end on the right.' },
    { slug: 'summary', index: 5, eyebrow: 'THE TAKEAWAY', title: 'In a nutshell', subtitle: 'What to remember',
      bullets: ['Point one', 'Point two', 'Subscribe for more'],
      icon: 'center, thumbs-up, a coral sparkle nearby',
      layout: 'CLOSING CARD: big centered title, three pills in a row (last one coral), mascot centered.' },
  ];
}

const FRAMES = framesForTopic(TOPIC);

// ---------------------------------------------------------------------------
function buildPrompt(frame: Frame): string {
  const c = STYLE.colors;
  const exact = [
    'Use these EXACT words and NO other text anywhere in the image:',
    `EYEBROW: "${frame.eyebrow}"`,
    `TITLE: "${frame.title}"`,
    `SUBTITLE: "${frame.subtitle}"`,
  ];
  if (frame.bullets.length) {
    exact.push('BULLETS (one short line each):');
    frame.bullets.forEach((b) => exact.push(`  ${b}`));
  }
  return [
    `A single 16:9 YOUTUBE EXPLAINER FRAME for a video titled "${TOPIC}".`,
    `This is ONE of a 5-frame series: it MUST share the same palette, fonts and hero mascot as the others, but use the DISTINCT layout described below.`,
    STYLE.look,
    `Background: ${c.background}.`,
    `Hero mascot: ${STYLE.character} Pose/prop for this frame: ${frame.icon}.`,
    `LAYOUT FOR THIS FRAME (follow exactly): ${frame.layout}`,
    `Color palette ONLY: off-white ${c.background}, deep indigo ${c.ink}, teal accent ${c.accent}, coral pop ${c.pop}, periwinkle ${c.secondary}.`,
    `Mood: ${STYLE.keywords}.`,
    'Render ALL text accurately, legibly and CORRECTLY SPELLED. No typos, no gibberish, no watermarks, no dense paragraphs, no extra text beyond what is specified below.',
    '',
    ...exact,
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

// Download to a buffer, then downscale to exactly 1920x1080 with sharp.
async function downloadAndFit(url: string, outPath: string): Promise<number> {
  const dl = await fetch(url);
  if (!dl.ok) throw new Error(`Download failed: ${dl.status} ${dl.statusText}`);
  const raw = Buffer.from(await dl.arrayBuffer());
  const fitted = await sharp(raw)
    .resize(STYLE.out.w, STYLE.out.h, { fit: 'cover', position: 'centre' })
    .png()
    .toBuffer();
  fs.writeFileSync(outPath, fitted);
  return fitted.length;
}

const OUT_DIR = path.join(ROOT, 'output-option-a');

async function generate(frame: Frame): Promise<{ frame: Frame; outPath: string; bytes: number; model: string }> {
  const tag = `frame-${String(frame.index).padStart(2, '0')}-${frame.slug}`;
  console.log(`[${tag}] creating task...`);
  const { taskId, model } = await createTask(buildPrompt(frame));
  console.log(`[${tag}] taskId=${taskId} model=${model}`);
  const url = await pollTask(taskId);
  const outPath = path.join(OUT_DIR, `${tag}.png`);
  const bytes = await downloadAndFit(url, outPath);
  console.log(`[${tag}] saved ${outPath} (${bytes} bytes, 1920x1080)`);
  return { frame, outPath, bytes, model };
}

async function main(): Promise<void> {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log(`Option A — YouTube explainer pack for: "${TOPIC}"`);
  console.log(`Model chain: ${MODELS.join(' -> ')}`);
  console.log(`Aspect ${STYLE.aspectRatio} @ ${STYLE.resolution} -> fit ${STYLE.out.w}x${STYLE.out.h} -> ${OUT_DIR}\n`);

  const results = await Promise.allSettled(FRAMES.map((f) => generate(f)));

  console.log('\n=== SUMMARY ===');
  let ok = 0;
  results.forEach((r, i) => {
    const tag = `frame-${String(FRAMES[i].index).padStart(2, '0')}-${FRAMES[i].slug}`;
    if (r.status === 'fulfilled') {
      ok++;
      console.log(`${tag}: OK  -> ${r.value.outPath} (${r.value.bytes} bytes, ${r.value.model})`);
    } else {
      console.log(`${tag}: FAILED -> ${(r.reason as Error).message}`);
    }
  });
  console.log(`\n${ok}/${FRAMES.length} succeeded.`);
  process.exit(ok > 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
