# Grand Slam Offer — a reusable Claude skill for offer design

A [Claude Code Agent Skill](https://code.claude.com/docs/en/skills) that guides you
through building an **Alex Hormozi-style Grand Slam Offer** for a client — from market
selection to a finished, client-ready offer one-pager. Built for agency use: run it in
any client session and it walks the whole framework with you.

> Framework credit: Alex Hormozi, *$100M Offers*. This repo is an original
> implementation of that methodology, not a copy of the book.

## What's inside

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

## Install

Pick the scope that fits how your team works:

**Personal (available in every one of your sessions):**
```bash
mkdir -p ~/.claude/skills
cp -r grand-slam-offer ~/.claude/skills/
```

**Per project / per client repo (checked in, shared with the team):**
```bash
mkdir -p .claude/skills
cp -r grand-slam-offer .claude/skills/
```

**As a shareable plugin** for the whole agency — wrap this repo in a plugin and
distribute it through a marketplace so teammates get it with one install. See the
[plugins docs](https://code.claude.com/docs/en/claude-code/plugins).

## Use

Once installed, just ask in natural language — the skill auto-triggers:

- "Let's build a grand slam offer for [client]."
- "Help me package and price this service so it's not a commodity."
- "Improve this offer using the value equation."

Claude will run the intake, work the phases, and produce the client one-pager.
You can also start from the questionnaire in `templates/intake-questionnaire.md`.

## Extending it (agency ideas)

Because your workspace already connects tools like Notion, Google Drive, ClickUp, and
Canva, you can chain this skill into your delivery pipeline — e.g. push the finished
one-pager into a Notion client page, spin up delivery tasks in ClickUp, or turn the
one-pager into a Canva sales sheet. Ask and I can wire any of those up.

## Other skills in this repo

- **[`notebooklm/`](notebooklm/)** — programmatic access to Google NotebookLM
  (create notebooks, add sources, generate podcasts/video/reports/quizzes, download
  results). See [`notebooklm/README.md`](notebooklm/README.md) for install and setup.
  Note: live setup/auth runs on a local machine with a browser, not in a remote
  sandbox — the skill includes an MCP + Cloudflare Tunnel path for Cowork.
