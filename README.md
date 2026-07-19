# Claude skills

A small collection of reusable [Claude Code Agent Skills](https://code.claude.com/docs/en/skills)
for agency work — each one guides Claude through a complete process end-to-end. Drop a
skill into `~/.claude/skills` or a project's `.claude/skills` and it auto-triggers from
natural language.

## Skills in this repo

### `grand-slam-offer/` — offer design
Guides you through building an **Alex Hormozi-style Grand Slam Offer** for a client —
from market selection to a finished, client-ready offer one-pager. Built for agency use:
run it in any client session and it walks the whole framework with you.

> Framework credit: Alex Hormozi, *$100M Offers*. This repo is an original
> implementation of that methodology, not a copy of the book.

```
grand-slam-offer/
├── SKILL.md                        # the skill: 7-phase process + quality bar
├── references/                     # deep-dive material, loaded per phase
│   ├── market-selection.md         #   Phase 1 — the "starving crowd"
│   ├── value-equation.md           #   Phase 2 — the Value Equation
│   ├── offer-construction.md       #   Phase 3 — problems → solutions → stack
│   ├── pricing.md                  #   Phase 4 — pricing to value
│   ├── enhancers.md                #   Phase 5 — scarcity, urgency, bonuses, guarantees
│   └── naming-magic.md             #   Phase 6 — the MAGIC naming formula
├── templates/                      # fill-in working docs & client deliverable
│   ├── intake-questionnaire.md
│   ├── offer-worksheet.md
│   └── client-onepager.md
└── examples/
    └── worked-example.md           # a full offer built end-to-end
```

Use it by asking in natural language: *"Let's build a grand slam offer for [client]."* ·
*"Help me package and price this service so it's not a commodity."* · *"Improve this
offer using the value equation."*

### `scroll-film-studio/` — cinematic scroll-film websites
Builds a genuinely beautiful **animated scroll-film website** — the whole page is one
continuous cinematic shot that scrubs as the visitor scrolls, then dissolves into the
content below. It runs a short interview, pitches named concepts, art-directs the world,
then builds it from scratch. Two lanes: free pure-code GSAP/Lenis motion (zero setup) or
a real image-to-video film chained shot-to-shot from the user's own engine (Higgsfield
Seedance is the reference; Kie.ai, fal, Replicate or any start-image model works).

```
scroll-film-studio/
├── SKILL.md                        # the process: interview → concepts → art direction → build → verify → deploy
├── references/
│   ├── playbook.md                 # Lane B law — footage chaining, junction gates, billing
│   └── engine.md                   # build recipes — scrub engine + pure-code motion vocabulary
└── scripts/                        # mechanical lane (no model): ffmpeg / SSIM / puppeteer
    ├── chain-step.sh               #   generate → wait → download → extract → SSIM-gate one clip
    ├── assemble.sh                 #   concat + vfr encode + frame extract + seam colour
    └── verify.js                   #   puppeteer screenshot harness + jank test
```

Use it by asking in natural language: *"Build me a cinematic scroll site for [brand]."* ·
*"Make a scrollytelling one-continuous-shot website."* · *"Build a premium scroll-scrubbed
animated site."*

## Install

Pick the scope that fits how your team works:

**Personal (available in every one of your sessions):**
```bash
mkdir -p ~/.claude/skills
cp -r grand-slam-offer scroll-film-studio ~/.claude/skills/
```

**Per project / per client repo (checked in, shared with the team):**
```bash
mkdir -p .claude/skills
cp -r grand-slam-offer scroll-film-studio .claude/skills/
```

**As a shareable plugin** for the whole agency — wrap this repo in a plugin and
distribute it through a marketplace so teammates get it with one install. See the
[plugins docs](https://code.claude.com/docs/en/claude-code/plugins).

## Extending it (agency ideas)

Because your workspace already connects tools like Notion, Google Drive, ClickUp, and
Canva, you can chain these skills into your delivery pipeline — e.g. push a finished offer
one-pager into a Notion client page, spin up delivery tasks in ClickUp, turn it into a
Canva sales sheet, or deploy a finished scroll-film site to the client's own Vercel. Ask
and I can wire any of those up.
