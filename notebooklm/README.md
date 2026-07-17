# NotebookLM — a Claude skill for programmatic Google NotebookLM

A [Claude Code Agent Skill](https://code.claude.com/docs/en/skills) that gives Claude
full programmatic access to **Google NotebookLM** — create notebooks, add sources
(URLs, YouTube, PDFs, audio, video, images), chat with your content, generate every
artifact type (podcasts, video, reports, quizzes, flashcards, infographics, mind maps,
slide decks), and download the results. Includes capabilities not exposed in the web UI.

It wraps the unofficial [`notebooklm-py`](https://github.com/jgravelle/notebooklm-py) CLI.

## What's inside

```
notebooklm/
├── SKILL.md    # the skill: setup, auth, Cowork/MCP path, command reference, workflows
└── README.md   # this file
```

## Install

Pick the scope that fits how you work:

**Personal (available in every one of your sessions):**
```bash
mkdir -p ~/.claude/skills
cp -r notebooklm ~/.claude/skills/
```

**Per project / per client repo (checked in, shared with the team):**
```bash
mkdir -p .claude/skills
cp -r notebooklm .claude/skills/
```

## ⚠️ Where this can run

The skill does two things: a one-time **setup/auth** step, and then day-to-day
NotebookLM commands. The setup step matters for where you install it.

- **Local Claude Code (Mac/Linux with a desktop):** ✅ Fully supported. First use
  installs the CLI and opens a browser so you can sign in to Google. This is the
  path the skill drives automatically.
- **Claude Code on the web / Cowork / any remote sandbox:** ⚠️ The live setup can
  **not** complete here. The Google sign-in needs a real browser window *you* can
  interact with, and remote containers are headless and ephemeral. For remote use,
  follow the skill's **"Adding NotebookLM to Cowork (MCP Server + Cloudflare Tunnel)"**
  section: the CLI + your credentials stay on your Mac, and Cowork connects to it
  over a public HTTPS endpoint.

## First-time setup (local)

Just trigger the skill and it walks setup for you. In short, it will:

1. Check for Python 3.10+ and install the CLI in a virtualenv:
   `pip install "notebooklm-py[browser]"` + `playwright install chromium`
2. Symlink `notebooklm` onto your `PATH`.
3. Open a browser so you can sign in to Google, then capture the session.
4. Verify with `notebooklm auth check` and `notebooklm list`.

## Use

Once set up, ask in natural language — the skill auto-triggers:

- "Create a podcast about [topic] from these URLs."
- "Summarize these documents and generate a study guide."
- "Make flashcards / a quiz from my research notebook."
- "Switch to my AI Brain notebook and tell me the last 3 entries."

See `SKILL.md` for the full command surface, generation options, and workflows.

## Credits

- CLI: [`notebooklm-py`](https://github.com/jgravelle/notebooklm-py) by J. Gravelle
- Cowork MCP + Cloudflare Tunnel pattern: Daniel at
  [skool.com/navaigate](https://www.skool.com/navaigate)
- Skill packaging: [claude-code-notebooklm-skills](https://github.com/skyremote/claude-code-notebooklm-skills)

> This uses an **unofficial** NotebookLM API. Google can change things without warning.
