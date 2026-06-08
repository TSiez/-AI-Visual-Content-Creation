# ThreadPup — Technical Documentation Set (Method B / Excalidraw)

Three technical diagrams for **ThreadPup** (custom dog-breed t-shirt e-commerce),
authored with **Method B**: a code-driven Excalidraw pipeline
([`build-diagrams.mjs`](../../build-diagrams.mjs)) that emits, for each diagram,
an editable `.excalidraw`, a vector `.svg`, and a raster `.png` (@2×) from a single
canonical element array. Editing the layout is editing code, so the three formats
never drift out of sync.

## The three final diagrams

| Diagram | File stem | What it shows |
|---|---|---|
| **System architecture** | `threadpup-architecture` | Services and their connections — Storefront (Next.js/Vercel), Supabase, Stripe, Fulfillment API, Print Shop, Resend — with the order + payment + notification flows between them. |
| **Deployment pipeline** | `threadpup-deployment-pipeline` | CI/CD: Developer → GitHub → GitHub Actions (lint/test/build) → Vercel, forking into per-PR **preview** deploys and a `main` → **production** deploy, with Supabase migrations and an instant-rollback path. |
| **Order data flow** | `threadpup-order-dataflow` | How one customer order moves through the system end to end, with the **data payload** labeled on every hop (`{ breed, size, design }` → line items → `checkout.session.completed` → `INSERT order` → print job → tracking #), plus the status write-back to Supabase. |

Each is provided as **`.png` + `.excalidraw`** (and `.svg`). Open any `.excalidraw`
on [excalidraw.com](https://excalidraw.com) to edit.

## Iteration / draft kept for reference

`threadpup-customer-journey.*` — the **first-pass exploration** of "how a customer
moves through ThreadPup," framed as a 12-stage marketing funnel
(awareness → consideration → purchase → post-purchase). It was the iteration that
clarified the brief: the *journey* answers a marketing question, so it was refined
into the focused, technical **order data-flow** diagram above. Kept here to show the
thinking, per the exercise checklist.

## Design system — ThreadPup brand palette (Method B: Color Palette Customization)

The diagrams are colored with the **client's brand palette** from
[`references/color-palette.md`](../../references/color-palette.md), not generic
defaults:

| Brand role | Hex | Used in the diagrams for |
|---|---|---|
| Background | `#F4E8DA` cream | every diagram canvas |
| **Primary** | `#1B4A82` deep blue | all titles, node text, outlines, badges, arrows |
| **Accent** | `#F2C34F` gold | title rules + emphasis paths (write-back, rollback) |
| **Secondary** | `#9FCBE8` sky blue | customer-facing nodes |

- **Functional color coding, derived from the brand palette** (so it stays on-brand
  while still distinguishing roles): sky blue = customer-facing, a deeper brand blue
  = backend/data, gold = third-party APIs, pale gold = CI/awareness. Every diagram
  ships a legend.
- **Layout discipline:** generous node gaps so arrow labels sit *between* nodes
  (never clipped behind them), single gold title rule, consistent node sizing.

## Regenerate

```bash
node build-diagrams.mjs      # or: npm run generate is the infographic pipeline; this is `node build-diagrams.mjs`
```

All four diagrams rebuild from [`build-diagrams.mjs`](../../build-diagrams.mjs);
edit the `architecture()`, `pipeline()`, `dataflow()`, or `journey()` functions to
change a diagram.
