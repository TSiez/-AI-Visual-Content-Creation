# AI Visual Content Creation — Portfolio Capstone

**Week 3 · Day 2 — Final Exercise: Client Deliverable**

Three complete, client-ready content products built end-to-end with AI visual
tooling. Each demonstrates a different format and a deliberate choice of *method*.

| Scenario | Product | Method | Where |
|---|---|---|---|
| 1 | **YouTube Explainer Pack** — 3-min script + 5 frames @ 1920×1080 | A (AI image gen) | [`…/output-option-a/`](Advanced%20Techniques%20%26%20Portfolio%20Deliverable/output-option-a/) |
| 2 | **Technical Documentation Set** — 3 diagrams (architecture, deploy pipeline, data flow) | B (Excalidraw, code-driven) | [`…/diagrams/`](Advanced%20Techniques%20%26%20Portfolio%20Deliverable/diagrams/) |
| 3 | **Social Media Content Kit** — 5 LinkedIn posts (cover → CTA) | A (AI image gen) | [`…/output-option-b/`](Advanced%20Techniques%20%26%20Portfolio%20Deliverable/output-option-b/) |

> Client context: **ThreadPup** — custom dog-breed t-shirts (print-on-demand
> e-commerce). Scenarios 2 and 3 are real deliverables for that brand; Scenario 1
> is a general-audience explainer ("What is an AI Agent?").

---

## The two methods — and why I used both

This was the core design decision of the capstone. There are two ways to make a
visual here, and they fail in opposite places:

- **Method A — AI image generation** (KIE.ai `nano-banana-pro`). Produces rich,
  illustrative, on-brand artwork — a friendly robot mascot, a photoreal golden-
  retriever puppy in a tee — that would take a designer hours. **Weakness:** the
  model *paints* text, so dense or secondary copy can garble (I hit exactly this —
  see "Honest limitation" below).
- **Method B — Excalidraw, code-driven** ([`build-diagrams.mjs`](build-diagrams.mjs)).
  One canonical element array per diagram emits `.excalidraw` + `.svg` + `.png`.
  **Strength:** every label is real vector text — pixel-precise, never garbled,
  trivially editable, and the three export formats can't drift apart. The diagrams
  are also colored with the **client's brand palette** (cream / deep-blue / gold /
  sky-blue, from [`references/color-palette.md`](references/color-palette.md)) rather
  than generic defaults — *Color Palette Customization*.

**So the method is chosen by what the artifact has to be true about:**

> **Visual richness → Method A. Label precision → Method B.**

- Scenarios **1 & 3** are marketing/illustrative — the *feel* carries the message
  and a stylized mascot is the whole point → **Method A**.
- Scenario **2** is engineering documentation — a misspelled service name or a
  wrong arrow is a *bug*, not a quirk → **Method B**.

Picking the wrong method for Scenario 2 is exactly what the AI-text limitation
below would have caused. That's the portfolio lesson.

---

## Scenario 1 — YouTube Explainer Pack

A 3-minute explainer, *"What is an AI Agent?"*, with the five key visual moments
rendered as 16:9 frames at exactly **1920×1080**.

- 📄 [`SCRIPT.md`](Advanced%20Techniques%20%26%20Portfolio%20Deliverable/output-option-a/SCRIPT.md)
  — full timed script, the hook, and the 5 visual-moment breakdown.
- 🖼️ `frame-01-hook` → `frame-05-summary` — hook → problem → concept → example →
  takeaway. One recurring robot mascot, teal/coral/indigo system, consistent
  typography across all five.

```bash
npm run option-a -- "What is an AI Agent?" --model nano-banana-pro
```

## Scenario 2 — Technical Documentation Set (ThreadPup)

Three diagrams, each as **`.png` + `.excalidraw`** (+ `.svg`):

1. **System architecture** — services & connections (Next.js/Vercel, Supabase,
   Stripe, Fulfillment, Print Shop, Resend).
2. **Deployment pipeline** — GitHub → Actions → Vercel, PR-preview vs. `main`-prod,
   Supabase migrations, instant rollback.
3. **Order data flow** — one order end-to-end with the data payload labeled on
   every hop, plus the shipped-status write-back.

Plus the kept **iteration file** (`threadpup-customer-journey`) — the first-pass
marketing-funnel take that was refined into the technical data-flow diagram. See
[`diagrams/README.md`](Advanced%20Techniques%20%26%20Portfolio%20Deliverable/diagrams/README.md).

```bash
node build-diagrams.mjs
```

## Scenario 3 — Social Media Content Kit (ThreadPup)

Five LinkedIn posts, one consistent visual system, each covering a different aspect
of the business — **cover → process → automation → economics → CTA**. Ready to post
as a carousel (post 1 is the cover slide, post 5 the closing CTA). Full style notes,
palette, and draft-vs-final write-up in
[`output-option-b/README.md`](Advanced%20Techniques%20%26%20Portfolio%20Deliverable/output-option-b/README.md).

```bash
npm run option-b -- --model nano-banana-pro
```

---

## Honest limitation (and the fix)

AI image models render text by *painting* it, so dense secondary copy is unreliable.
On the first `nano-banana-pro` pass, frame 3 garbled a bullet ("nccesing", a
duplicated line). A re-roll fixed frame 3 but garbled frame 4's headline ("Black the
emctions") — so the shipped pack is a **best-of-both**: each frame is the clean
version, picked per-frame. The same class of bug appears in the Scenario 3 README
(the model once printed the literal word *"eyebrow"*).

**The production fix is structural, not luck:** for anything where text *must* be
correct (i.e. technical diagrams), use **Method B** — vector text composited by
code — which is precisely why Scenario 2 was built that way.

---

## Final checklist

- [x] ≥1 finished infographic — readable, consistent colors, clear hierarchy (all 5 frames; frame 1 is the exemplar)
- [x] Final Excalidraw diagrams — clean labels, logical flow, no overlapping elements (3 diagrams)
- [x] Excalidraw draft/iteration file kept for reference (`threadpup-customer-journey`)
- [x] LinkedIn carousel exported, post-ready — cover slide (post 1) + closing CTA (post 5)
- [x] YouTube explainer pack in one folder — script, frames, hook, assets
- [x] Output from a method **with a note on why it was chosen** (both methods, rationale above)
- [x] All outputs complete — no WIP

## Repo layout

```
README.md                                   ← you are here
build-diagrams.mjs                          ← Method B source (4 diagrams)
scripts/
  option-a-youtube.ts                       ← Scenario 1 generator (Method A)
  option-b-social.ts                        ← Scenario 3 generator (Method A)
Advanced Techniques & Portfolio Deliverable/
  output-option-a/   frames + SCRIPT.md
  output-option-b/   5 posts + README.md
  diagrams/          architecture · deploy-pipeline · data-flow (+ iteration) + README.md
```

## Reproduce

```bash
npm install
# Set KIE_API_KEY in .env (or env var) for Method A
npm run option-a -- "What is an AI Agent?" --model nano-banana-pro   # Scenario 1
node build-diagrams.mjs                                              # Scenario 2
npm run option-b -- --model nano-banana-pro                          # Scenario 3
```
