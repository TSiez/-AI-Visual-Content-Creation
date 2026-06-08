# YouTube Explainer Pack — "What is an AI Agent?"

A 3-minute explainer video pack: the **script**, the **5 key visual moments**, the
**hook**, and the **5 rendered 1920×1080 frames** that illustrate them. Frames were
generated with Method A (`option-a-youtube` → KIE.ai `nano-banana-pro`).

---

## The hook (first 8 seconds — read over Frame 1)

> "Your chatbot can *tell* you how to book a trip. An AI **agent** just… books it.
> Here's the difference in 90 seconds."

Why it works: it opens on a concrete, familiar task (booking a trip), names the
exact gap the video closes (talk vs. action), and promises a tight payoff window.

---

## The 5 key visual moments

The script is built around five beats, and each beat is the moment that needs an
infographic frame. The rendered frame for each is listed beside it.

| # | Beat | Why it needs a visual | Frame |
|---|------|-----------------------|-------|
| 1 | **Hook / title** | Establish the question + thumbnail identity | `frame-01-hook.png` |
| 2 | **The problem** | Contrast "chatbot just talks" against 3 concrete limits | `frame-02-problem.png` |
| 3 | **The concept** | Show the agent *loop*: plan → use tools → repeat | `frame-03-concept.png` |
| 4 | **A real example** | Make it tangible with a 3-step "Book me a trip" flow | `frame-04-example.png` |
| 5 | **The takeaway** | One-line summary + CTA end-screen | `frame-05-summary.png` |

---

## Full script (~3:00 at ~150 wpm)

### [0:00–0:20] — Frame 1: Hook
> **VISUAL:** Title card — *"What is an AI Agent?"*, eyebrow *AI, EXPLAINED*, mascot waving.
>
> You've used AI that answers questions. You type, it replies, you type again.
> That's a chatbot. But there's a newer kind of AI that doesn't just answer — it
> *acts*. It's called an **agent**, and in the next three minutes you'll know
> exactly what that means, why it matters, and what one actually does. Let's go.

### [0:20–0:55] — Frame 2: The problem
> **VISUAL:** Split frame — *"Chatbots just talk"* + three bullets.
>
> Here's the limit of a normal AI assistant. It **waits for your next prompt** —
> nothing happens until you type. It **can't take real actions** in the world; it
> can describe the steps to book a flight, but it can't open the booking site. And
> that means **you do all the follow-through** — the clicking, the comparing, the
> copying between tabs. The AI gives advice; you're still the one doing the work.

### [0:55–1:35] — Frame 3: The concept
> **VISUAL:** Centered diagram — *"An agent ACTS"* + the loop.
>
> An agent flips that around. You give it a **goal**, not a prompt — and it works
> toward that goal on its own. Three things make it an agent. First, it **plans the
> steps** needed to reach the goal. Second, it **uses tools, APIs, and data** —
> it can actually search, call a service, or read a file. And third, it **loops** —
> it checks its progress, takes the next action, and keeps going until the job is
> done. Goal in, actions out.

### [1:35–2:25] — Frame 4: A real example
> **VISUAL:** Step-flow — *"Book me a trip"* → 3 numbered steps.
>
> Let's make it real. You tell the agent: *"Book me a trip."* One goal — but watch
> how many steps it handles automatically. Step one: it **searches flights and
> hotels** across your dates. Step two: it **compares prices and options** and picks
> the best fit. Step three: it **books it and emails you the final plan.** You gave
> it one sentence. It did the ten things you'd normally do yourself.

### [2:25–3:00] — Frame 5: The takeaway
> **VISUAL:** Closing card — *"Less talk, more done"* + CTA.
>
> So here's what to remember. A **chatbot gives you answers.** An **agent gives you
> outcomes.** Same underlying AI — but an agent can plan, use tools, and act until
> the work is actually finished. That's the shift: from AI that advises, to AI that
> *does*. If that was useful, **subscribe for more** plain-English AI explainers —
> see you in the next one.

---

## Assets in this folder

```
output-option-a/
├── SCRIPT.md              ← this file (script + 5 visual moments + hook)
├── frame-01-hook.png      ← 1920×1080
├── frame-02-problem.png   ← 1920×1080
├── frame-03-concept.png   ← 1920×1080
├── frame-04-example.png   ← 1920×1080
└── frame-05-summary.png   ← 1920×1080
```

## Visual system (kept consistent across all 5 frames)

- **Palette:** off-white background, deep-indigo headlines, **teal** + **coral**
  accents (teal = stable/known, coral = action/CTA).
- **Mascot:** the same friendly robot recurs in every frame, with a per-frame pose
  (waving → shrugging → tool-surrounded → suitcase → thumbs-up) so the set reads as
  one series.
- **Typography:** one bold chunky rounded display face for headlines; light weight
  for subtitles; consistent eyebrow pill.
- **Format:** 16:9, exported at exactly **1920×1080** (`fit: cover` via sharp).

## Regenerate

```bash
npm run option-a -- "What is an AI Agent?" --model nano-banana-pro
```

Edit the `STYLE` and `FRAMES` constants in
[`scripts/option-a-youtube.ts`](../../scripts/option-a-youtube.ts) to retune the look
or swap the topic.
