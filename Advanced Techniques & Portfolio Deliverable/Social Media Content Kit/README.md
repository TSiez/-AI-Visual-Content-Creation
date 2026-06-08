# ThreadPup — LinkedIn Social Media Kit (Option B)

A week's worth of LinkedIn content for ThreadPup (custom dog-breed t-shirts):
**5 posts, each covering a different aspect of the business**, in one consistent
visual style. Generated with the `option-b` pipelines via KIE.ai `nano-banana-pro`.

Each post is a **bundle of three pieces**, per the brief:

1. **Short brand caption** (text) — in [`captions.md`](captions.md)
2. **Relevant image / poster** — `post-0X-*.png`
3. **One infographic** explaining that aspect — `infographic-0X-*.png`

## The finished 5-post kit

| # | Aspect | Caption | Poster | Infographic |
|---|--------|---------|--------|-------------|
| 1 | **What we do** — what ThreadPup is | [captions.md](captions.md) | `post-01-what-we-do.png` | `infographic-01-what-we-do.png` |
| 2 | **How it works** — customize → checkout → ship | [captions.md](captions.md) | `post-02-how-it-works.png` | `infographic-02-how-it-works.png` |
| 3 | **Smart automation** — hands-off fulfillment | [captions.md](captions.md) | `post-03-ai-automation.png` | `infographic-03-ai-automation.png` |
| 4 | **Lean by design** — print-on-demand economics | [captions.md](captions.md) | `post-04-cost-savings.png` | `infographic-04-cost-savings.png` |
| 5 | **Get started** — call to action | [captions.md](captions.md) | `post-05-get-started.png` | `infographic-05-get-started.png` |

All 15 assets (5 posters + 5 infographics, plus the captions) share **one visual
system** — the same cream/deep-blue/gold/sky palette, the same 3D-claymation hero
puppy, the same wordmark and footer — so the week reads as a single cohesive series.
Post 1 works as the carousel **cover** and post 5 as the closing **CTA**.

## How to regenerate

```bash
# posters (5)
npm run option-b -- --model nano-banana-pro

# infographics (5) — companion pipeline, same STYLE block for consistency
npm run option-b:info -- --model nano-banana-pro
```

Both land in `output-option-b/`. Edit the `STYLE` + `POSTS` constants in
[`scripts/option-b-social.ts`](../../scripts/option-b-social.ts) for the posters, and
the `INFOGRAPHICS` constant in
[`scripts/option-b-infographics.ts`](../../scripts/option-b-infographics.ts) for the
infographics (its `STYLE` is copied from the poster script so the two stay in sync).

## Style settings that worked best

These are the settings locked into the `STYLE` constant for this kit:

- **Aesthetic:** clean flat-design poster (Canva adoption-flyer style), **not**
  hand-drawn/sketch. This was the key change — see below.
- **Palette (locked):**
  - `#F4E8DA` warm cream — background
  - `#1B4A82` deep blue — ink / titles / body
  - `#F2C34F` golden-yellow — accent (callout bubbles)
  - `#9FCBE8` sky-blue — secondary (callout bubbles)
- **Layout per post:** top wordmark (`ThreadPup` + paw icon) → all-caps eyebrow →
  big chunky rounded display title → subtitle → photoreal golden-retriever puppy
  (in a ThreadPup tee) centered → **3 alternating gold/sky-blue callout bubbles**
  holding the bullets → scattered leaf doodles → `threadpup.com` footer.
- **Hero consistency:** the *same* golden-retriever puppy appears in every post,
  with a per-post prop (branded tee, step icons, automation gears, piggy bank,
  waving paw). This is what makes the set feel cohesive.
- **Format:** `4:5` portrait (1080×1350), `2K` resolution — LinkedIn-native.
- **Model:** `nano-banana-pro` for finals (drafts used `nano-banana-2`).

## What changed between draft and final

1. **Aesthetic pivot (biggest change).** Drafts started in a hand-drawn
   Excalidraw/sketch-note style. Switched to the clean flat-design poster look to
   match a supplied reference (a "Meet Samira" adoption flyer) — which is also
   where the four-color palette came from.
2. **Fixed `eyebrow` text bug.** The draft prompt said "a small eyebrow label"
   without giving the text, so the model literally printed the word *"eyebrow"* /
   *"eyebrow label"* on posts 1, 3, 4. Fix: each post now carries explicit
   `eyebrow` text (e.g. `WHAT WE DO`) rendered verbatim.
3. **Removed gibberish footer pills.** The draft asked for "INFO PILLS" with no
   content, so the model invented placeholder/typo text ("inpographic",
   "Lawri pipes", "CONCELS", "INPACTS", "Info piller"). Fix: dropped the pills row
   entirely; the bubbles already carry the bullets. Footer is now just
   `threadpup.com`.
4. **Model upgrade.** `nano-banana-2` → `nano-banana-pro` for the finals: sharper
   lettering, cleaner bubble shapes, better-rendered hero photo.

## Pipeline notes

- The script is TypeScript run under Node's native TS support. The package is
  `"type": "commonjs"`, so the script uses `require()` (not ESM `import`) and
  `__dirname` (not `import.meta`). Note: `node --check` does **not** type-strip in
  CJS mode, so don't use it as a pre-run guard — run the script directly.
- API key resolves from `KIE_API_KEY` env var → `wk3/.env` → `Tester.io/.env`.
- All 5 images generate in parallel; the model chain falls back
  `nano-banana-pro → nano-banana-2 → google/nano-banana` if a model id is rejected.
