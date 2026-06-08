# ThreadPup — LinkedIn Social Media Kit (Option B)

A polished, visually consistent set of **5 branded LinkedIn posts** for ThreadPup
(custom dog-breed t-shirts), generated with the `option-b-social` pipeline via the
KIE.ai nano-banana models.

## The finished 5-post kit

| # | File | Eyebrow | Title | Angle |
|---|------|---------|-------|-------|
| 1 | `post-01-what-we-do.png` | WHAT WE DO | Tees made for your breed | What ThreadPup is |
| 2 | `post-02-how-it-works.png` | THE PROCESS | How it works | Customize → checkout → ship |
| 3 | `post-03-ai-automation.png` | SMART AUTOMATION | Run by smart automation | Hands-off fulfillment |
| 4 | `post-04-cost-savings.png` | WHY IT'S LEAN | Lean by design | Print-on-demand economics |
| 5 | `post-05-get-started.png` | GET STARTED | Dress your pup today | Call to action |

All five share one visual system, so they read as a series.

## How to regenerate

```bash
# draft pass (fast model)
npm run option-b

# final pass (Pro model)
npm run option-b -- --model nano-banana-pro
```

Output lands in `output-option-b/`. Drafts from the first pass are archived in
`output-option-b/_drafts-nano-banana-2/` for comparison.

Edit the `STYLE` and `POSTS` constants in
[`scripts/option-b-social.ts`](../scripts/option-b-social.ts) to tune the kit.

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
