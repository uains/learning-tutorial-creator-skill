<div align="center">

# Learning Tutorial Creator

**One line of intent, one progressive learning tutorial.**

Tell the AI your learning goal and get the full roadmap first; after you finish each lesson, it generates the next one.

![Agent Skill](https://img.shields.io/badge/format-Agent%20Skill-6f42c1)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)

<sub>English · <a href="README.md">中文</a></sub>

[What is this repo](#what-is-this-repo) · [Pick a path](#pick-a-path) · [Quick Start](#quick-start) · [Collection](#tutorial-collection) · [Contribute](#contribute)

</div>

---

## What is this repo

In one sentence: **it turns your AI coding assistant (Claude Code, Cursor, Qoder…) into a step-by-step personal learning tutor that you can pause and resume anytime.**

It is not a library or a framework. It is a combination of three things:

| Piece | What it is | What it means for you |
|---|---|---|
| `SKILL.md` + `references/` | The tutorial-creation spec: interview → roadmap → lesson-by-lesson generation → completion check | Your AI stops dumping one-shot "tutorials" and starts working like a real mentor |
| `scripts/tutorial.cjs` | Progress management script (Node.js, zero dependencies) | Roadmap and progress live in files: resume across sessions, tools and machines |
| `awesome/` | The tutorial collection | Completed, ready-to-learn paths; also the exit door for contributing your own |

The problems it solves:

1. **Plenty of material, few paths** — hundreds of bookmarked tutorials, but when it is time to actually learn: where to start, in what order, and what counts as "learned"?
2. **AI-generated "tutorials" are long and flat** — everything dumped in one shot, uniformly mediocre, hard to follow, and no sense of progress.
3. **Broken learning cannot be resumed** — new session, new tool, two weeks later — your progress is gone.

The answers are the three core principles: **roadmap before content, one lesson at a time, files are the source of truth**.

**Relationship with the [Learning OS platform](https://github.com/uains)**: tutorials are generated locally, with your own AI (cost and ownership stay with you); once imported, the platform provides learning execution, outcome verification, feedback loops and version management. The formats are fully aligned, so you can migrate anytime.

---

## Pick a path

| You want to… | Fastest route |
|---|---|
| **Just learn something** | Pick a tutorial from the [collection](#tutorial-collection) (Rust Async is already there) and let the AI tutor you |
| **Generate your own tutorial** | Finish the three steps in [Quick Start](#quick-start), then tell the AI your goal |
| **Turn experience into a tutorial** | Use the SKILL to organize your path, then merge it back via [Contribute](#contribute) |

---

## Demo

<table>
  <tr>
    <td width="46%" valign="top">
      <img src="assets/demo.svg" alt="Demo: state a goal, the AI looks up the collection, confirms your background and time budget, generates a roadmap, then teaches lesson by lesson" width="100%">
      <sub>One-line goal → look up the collection → confirm background & time → roadmap → lesson by lesson</sub>
    </td>
    <td width="54%" valign="top">
      <details open>
        <summary><b>Full conversation</b> (click to collapse)</summary>
        <pre>
You: Rust async learning tutorial

AI: The collection already has "Rust Async Programming" (3 stages / 6 modules / 21 lessons,
    ~25 hours, final project: a Tokio concurrent key-value server).
    Use it as-is, or create a new one for your situation?

You: New one

AI: Before we start, three quick questions:
    1. Your current Rust background? (e.g. comfortable with syntax, no async yet)
    2. How much time per day, and how many days in total?
    3. What outcome do you want to achieve?

You: I know Rust basics and ownership, never wrote async; 2 hours a day for two weeks;
     want to build a TCP service that handles many clients concurrently

AI: Roadmap generated: 3 stages / 5 modules / 18 lessons, ~26 hours:

    | Stage          | Module                        | Lessons | Hours |
    |----------------|-------------------------------|---------|-------|
    | 1 Async basics | Threads, blocking and Future  | 4       | 6h    |
    | 2 Runtime      | Executor and Tokio            | 6       | 10h   |
    | 3 Networking   | TcpStream, framing, shutdown  | 8       | 10h   |

    Final project: a concurrent TCP service (multiple clients + timeouts + graceful shutdown)
    Start with lesson 1?

You: Start

AI: (generates the full lesson 1: objectives, concepts, examples, exercises, self-check...)

You: Done with this lesson

AI: Completion check: exercises done? Rate 1-5? Any blockers?

You: Done, 3/5, still fuzzy on poll

AI: Noted. Lesson 2 will include a targeted recap on poll. Continue to the next lesson?</pre>
      </details>
    </td>
  </tr>
</table>

> [!NOTE]
> When creating a tutorial, the AI interviews you in **three layers**: goals & time (required) → adaptive placement quiz (recommended, max 3 questions — "I don't know" is a valid answer) → granularity & preferences (every question has a default). You can also say "generate with defaults".

## Features

| Feature | Description |
|---|---|
| **Reuse before generate** | Looks up `awesome/` before creating anything; a close match can be used directly, saving time and tokens |
| **Roadmap first** | Creation produces only the roadmap — each lesson has a one-line summary and estimated time, avoiding a flood of low-quality generated content |
| **One lesson at a time** | Only the current lesson is generated; the next one comes after you finish it |
| **Completion check** | Each lesson ends with exercises, a self-rating and blockers; if the previous rating is ≤ 2 or a blocker was reported, the next lesson starts with a targeted recap |
| **Resume across sessions** | Progress lives in `progress.json`; a new session reads it first and presents already-generated lessons instead of regenerating them |
| **Structured roadmap** | The roadmap is stored as `roadmap.json` with dependencies and cycle detection; lessons can be added, removed or reordered |
| **Generated docs** | README progress checkboxes and the collection index are produced by the script, so they never drift |
| **Contribution self-check** | The `validate` command checks structure, license and private data in one go — green means PR-ready |
| **Study summary** | The `export` command turns progress, self-ratings and blockers into a Markdown summary |
| **Learning OS aligned** | Output follows the Learning OS Learning Skill Package format and can be imported into the platform |
| **Zero dependencies** | The state script is a single Node.js file that runs on any machine with Node.js |

## Quick Start

Prerequisites: an AI tool that supports Agent Skills / custom prompts (Claude Code, Cursor, Qoder, etc.); Node.js ≥ 18 (needed by the progress script — not for just reading tutorials).

### 1. Install

**One-line installer** (asks for the target location, directory name and install mode; also supports non-interactive arguments `sh install.sh [location] [name] [1|2]` — review the script before running):

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/uains/learning-tutorial-creator-skill/main/install.sh | sh
```

```powershell
# Windows PowerShell 5.1+
irm https://raw.githubusercontent.com/uains/learning-tutorial-creator-skill/main/install.ps1 | iex
```

Manual methods below:

<details>
<summary><b>Skill only (recommended, skips the tutorial collection)</b></summary>

Use sparse checkout to skip `awesome/`, together with a partial clone so its history is not downloaded either:

```bash
git clone --filter=blob:none --sparse https://github.com/uains/learning-tutorial-creator-skill.git
cd learning-tutorial-creator-skill
git sparse-checkout set --no-cone '/*' '!/awesome'
```

To browse or contribute tutorials later, run `git sparse-checkout set --no-cone '/*'` to pull `awesome/` back.

</details>

<details>
<summary><b>No git (download the source archive)</b></summary>

```bash
curl -L https://github.com/uains/learning-tutorial-creator-skill/archive/refs/heads/main.tar.gz \
  | tar xz --strip-components=1 --exclude='*/awesome/*'
```

</details>

<details>
<summary><b>Full clone (to browse or contribute tutorials)</b></summary>

```bash
git clone https://github.com/uains/learning-tutorial-creator-skill.git
```

</details>

### 2. Connect your AI tool

| Tool | How to connect |
|---|---|
| Qoder | Native skill; put it in `.qoder/skills/` or `~/.qoder-cn/skills/` |
| Claude Code | Native skill (Agent Skills format); put it in `.claude/skills/` or `~/.claude/skills/` |
| Cursor | Use `adapters/cursor/learning-tutorial-creator.mdc` in `.cursor/rules/` |
| Codex / Windsurf / Cline / VS Code Copilot, etc. | Append the `adapters/AGENTS.md` snippet to your `AGENTS.md` or the tool's rule file |
| Any AI with custom prompts | Inject `SKILL.md` and `references/` as context and instruct it to "follow SKILL.md" |

```bash
# Qoder / Claude Code: symlink as a project-level skill (use .claude/skills for Claude Code)
mkdir -p .qoder/skills && ln -s ../../learning-tutorial-creator-skill .qoder/skills/learning-tutorial-creator

# Cursor: copy the rule file
mkdir -p .cursor/rules && cp learning-tutorial-creator-skill/adapters/cursor/learning-tutorial-creator.mdc .cursor/rules/
```

For Qoder, run `/skills reload`, then invoke `/learning-tutorial-creator`; for Claude Code, restart the session.

### 3. State your goal

```text
Rust async learning tutorial
```

Just tell the AI your learning goal:

| You say | What the AI does |
|---|---|
| "Rust async learning tutorial" | Looks up `awesome/` first, then reuses or creates; for a new tutorial it runs the three-layer interview and generates the roadmap skeleton |
| "Is there a tutorial for X?" | Searches the collection and recommends one you can start right away |
| "Start" / "Continue" | Reads progress and resumes from the current lesson |
| "Next lesson" / "Done" | Completion check → record progress → ask whether to generate the next lesson |
| "Progress" | Shows per-stage completion |
| "Too deep, explain again" | Rewrites the current lesson per your feedback, keeping progress |
| "Add a lesson on Pin" / "Skip lesson 3" | Adjusts the roadmap and syncs progress |
| Any question while learning | Answers in the context of the current lesson with layered hints instead of solutions |

### What happens on your first run

1. The AI searches `awesome/` first — if a close tutorial exists, it asks whether to use it directly (saves tokens).
2. If not, it runs the three-layer interview (goals & time → placement quiz → granularity & preferences), every question with a default.
3. You get a **roadmap table** (stages → modules → lessons, with durations and dependencies), **not the content** — adjust it freely at this point.
4. Only after you confirm lesson 1 does it generate the full lesson: objectives, explanation, code examples, exercises (with deliverables and a rubric), self-check.
5. After each lesson: completion check (exercises / self-rating 1-5 / blockers) → progress saved → asks whether to generate the next one.

Interrupted at any point? Reopen a session and say "continue learning" — the AI restores progress from `progress.json` and presents already-generated lessons as-is.

## Tutorial Collection

[`awesome/`](awesome/README.md) hosts completed tutorials; each subdirectory is a self-contained package:

| Tutorial | Topic | Level | Size | Estimated time |
|---|---|---|---|---|
| [Rust Async Programming](awesome/rust-async/README.md) | From Future to Tokio, building a concurrent network service | Intermediate | 3 stages / 6 modules / 21 lessons | ~25 hours |

- **Read directly**: open a tutorial directory on GitHub and follow its README — no download needed.
- **Let the AI teach you**: say "continue with `awesome/rust-async`"; the AI initializes local progress and tutors you lesson by lesson.
- **Learn, then create**: if your goal is close but your background or depth differs, ask the AI to use the existing tutorial as a reference and generate a new one.

## Contribute

**Merge your own generated tutorials back into this repository.**

This is the entire reason the collection keeps getting better — and the other half of what makes "reuse before generate" work:

| What you give | What you get |
|---|---|
| A learning path you finished and verified | The path becomes a public asset — indexed, referenced, credited |
| Your detours and adjustments (ordering, depth) | The next learner skips a full generation and starts where you ended |
| Optional ongoing maintenance | Learner feedback and improvement suggestions come back to you via Issues |

### How to contribute

1. **Prepare the directory**: put the tutorial under `awesome/<tutorial-slug>/` (lowercase, hyphens; no `progress.json` — it is git-ignored, so your private progress never makes it in).
2. **Self-check and update the index**:

   ```bash
   node scripts/tutorial.cjs validate awesome/<tutorial-slug>   # should pass all checks
   node scripts/tutorial.cjs index awesome                      # regenerate the collection index
   ```

3. **Open a PR**: branch name suggestion `tutorial/<slug>`. CI checks the tutorial structure and generated files automatically; once green, it is ready to merge.

### Acceptance criteria

- [ ] Content is original, or properly licensed from the original author
- [ ] References are real, reachable links
- [ ] No personal progress, logs or private data
- [ ] `learning-skill.json` has a `license` field filled (default CC-BY-4.0)

### After merging

- The tutorial enters the `awesome/README.md` index and the collection table in this README; every "reuse before generate" lookup will see it.
- Learners can read it directly, or say "continue with `awesome/<slug>`" to have the AI tutor them.
- You can also import the package into the [Learning OS platform](https://github.com/uains) to publish and iterate on it (the platform sync is being improved step by step).

> [!TIP]
> Not sure it is ready? Open an Issue with the tutorial directory first and discuss before opening a PR.

## How It Works

```mermaid
flowchart TD
    A[One-line learning goal] --> B{Look up awesome/}
    B -- Close match --> C[Ask: reuse or create]
    B -- None --> D[Three-layer interview: goals / placement / preferences]
    C -- Reuse --> E[Initialize progress, start]
    C -- Create --> D
    D --> F[Generate roadmap skeleton<br/>stages → modules → lessons]
    F --> G[Lesson loop]
    E --> G
    G --> H[next → generate current lesson → study → completion check → complete]
    H --> I{All done?}
    I -- No --> G
    I -- Yes --> J[Final project]
    J --> K[Merge back into awesome/<br/>for others to reuse]
```

## Generated Tutorial Structure

By default output goes to `<skill-dir>/awesome/<tutorial-slug>/` (a different directory can be specified in the conversation):

```text
awesome/<tutorial-slug>/
├── learning-skill.json      # Tutorial manifest (Learning Skill Package)
├── README.md                # Entry: overview + roadmap table + progress checkboxes
├── roadmap.json             # Single source of truth: stages → modules → lessons
├── progress.json            # Learning progress (maintained by the script, local only, not committed)
├── modules/
│   └── 01-async-basics/
│       ├── module.json
│       └── lessons/
│           └── 01-why-async.md   # Generated lesson by lesson
├── assessments/
│   └── final-project.md     # Final project
└── resources/
    └── resources.json       # References
```

Every lesson includes: objectives, prerequisites, key concepts, explanation with runnable examples, exercises (deliverables + rubric), common mistakes, self-check, references and reflection questions.

## Scripts

Roadmap validation and progress management are handled by `scripts/tutorial.cjs` (Node.js, no dependencies):

```bash
node scripts/tutorial.cjs init     <tutorial-dir>   # Validate roadmap and initialize progress
node scripts/tutorial.cjs status   <tutorial-dir>   # Show progress
node scripts/tutorial.cjs next     <tutorial-dir> [--from <lesson-id>]   # Next lesson; --from reviews a specific one
node scripts/tutorial.cjs complete <tutorial-dir> <lesson-id> [--rating 1-5] [--feedback "..."] [--force]
node scripts/tutorial.cjs skip     <tutorial-dir> <lesson-id>
node scripts/tutorial.cjs render   <tutorial-dir>   # Regenerate README progress table
node scripts/tutorial.cjs index    <awesome-dir>    # Regenerate the collection index
node scripts/tutorial.cjs validate <tutorial-dir>   # Pre-PR self-check (structure, license, private data)
node scripts/tutorial.cjs export   <tutorial-dir>   # Markdown study summary
```

Output is JSON with `total`, `done`, `percent_done`, `current` (lesson path, whether it exists, unmet prerequisites) and more; `next --from` returns `lesson` (works for completed lessons, for targeted review); `validate` returns `checks` and `passed` (a failed self-check is not a command error — the exit code stays 0); `export` returns `markdown`; `render` also returns `readme`, `index` returns `index_file` and `tutorials`. `complete` requires the lesson file to exist by default; pass `--force` when you studied offline.

## Digging for more value: other ways to use this repo

**1. Treat `awesome/` as a free school**
Every tutorial in the collection ships with exercises, a rubric and a final project — not "articles" but **executable, verifiable courses**. When you finish, you have something to show (a repo, running output), not just "I read it".

**2. Build internal training for your team**
Onboarding, internal tooling, coding standards — use the SKILL to generate standardized tutorial packages: reviewable roadmaps, trackable progress, verifiable exercises. Drop them in your team repo and new hires onboard themselves.

**3. The tutorial package is an open format — you own it**
`roadmap.json` + Markdown + Git: locked into no platform. Import it into the Learning OS platform for online learning and AI verification, consume it with any Markdown-capable tool, or even let different AI assistants tutor you in relay (the spec defines cross-session resume conventions).

**4. Pay tokens only for what you actually learn**
Browsing the roadmap is free; lesson-by-lesson generation means every token goes toward content you actually learned. Skipped lessons are never generated — nothing is wasted. Compare that with a content subscription, where you pay for access, not outcomes.

**5. Contributing is influence**
Merged tutorials are hit by every "reuse before generate" lookup — your experience becomes the public path for that domain. Learner feedback and blockers flow back through Issues, helping you polish a personal path into a public gem.

**6. Feed the trust network of Learning OS**
The platform's public record of "which tutorials actually got people to learn" (outcome submissions, pass rates, replication success) starts from these tutorial packages. Contributing a tutorial = joining that network early.

## Repository Layout

```text
learning-tutorial-creator-skill/
├── SKILL.md                        # Main workflow: create / per-lesson / resume / tutoring
├── README.md / README.en.md        # 中文 / English
├── LICENSE                         # MIT
├── install.sh / install.ps1        # One-line installers (macOS·Linux / Windows)
├── references/
│   ├── package-format.md           # Tutorial package and JSON file formats
│   └── lesson-schema.md            # Lesson template, section requirements, quality rules
├── scripts/
│   └── tutorial.cjs                # Validation, progress and doc generation
├── tests/
│   └── tutorial.test.cjs           # Script tests (node --test)
├── assets/
│   └── demo.svg                    # README demo animation
├── .github/
│   ├── workflows/ci.yml            # Tests and generated-file consistency check
│   └── PULL_REQUEST_TEMPLATE.md    # Contribution checklist
├── adapters/
│   ├── cursor/learning-tutorial-creator.mdc   # Cursor rule
│   └── AGENTS.md                              # AGENTS.md adapter snippet
└── awesome/                        # Tutorial collection (skippable on install)
    ├── README.md                   # Tutorial index
    └── rust-async/                 # Sample tutorial: Rust async programming
```

## FAQ

<details>
<summary><b>Does installing the skill download every tutorial?</b></summary>

No. Use the sparse checkout or source archive method above to skip `awesome/`; reading on GitHub needs no local download either.

</details>

<details>
<summary><b>Can I use this for non-programming topics?</b></summary>

Yes. Anything that can be decomposed into "progressive + practice + verification" works: natural languages, design tools, data analysis, domain knowledge… The background checklist and exercises are swapped to match the topic. Not a fit for purely memorization-based content that cannot be practiced or verified.

</details>

<details>
<summary><b>Can I generate all lessons at once?</b></summary>

Yes, if you explicitly ask for it — but it is not recommended: lesson-by-lesson generation can adapt to your actual feedback.

</details>

<details>
<summary><b>What if I switch machines, sessions or AI tools?</b></summary>

The tutorial directory is plain files. Copy it over and the AI reads `roadmap.json` and `progress.json` to continue — independent of which tool you use.

</details>

<details>
<summary><b>Will my progress be committed to the repository?</b></summary>

No. `progress.json` is git-ignored and stays local.

</details>

<details>
<summary><b>Can I publish or share generated tutorials?</b></summary>

Yes. The `license` field in `learning-skill.json` defaults to `CC-BY-4.0` and can be changed; even better, merge the tutorial into `awesome/` via [Contribute](#contribute) so others can reuse it directly.

</details>

## License

- Skill code, scripts and documentation: [MIT](LICENSE).
- Tutorials in `awesome/`: CC-BY-4.0 by default; each tutorial can adjust `license` in its `learning-skill.json`.
- Your own generated tutorials: pick any license you like, but check the terms of any referenced material before publishing. If you merge a tutorial into `awesome/`, it is licensed as described above.

## Design Notes

This skill maps to two AI roles in Learning OS: **Learning Architect** (analyzes the goal, decomposes knowledge, produces the roadmap) and **Learning Tutor** (answers questions in lesson context with layered hints).

It follows three principles:

1. **Never generate everything at once** — roadmap first, content later, so every lesson stays high quality.
2. **Files are the source of truth** — never rely on AI memory; state is recoverable across sessions and tools.
3. **Generation is not the only source of experience** — exercises, self-checks and feedback feed back into later lessons, and the collection lets that experience be reused.

---

<div align="center">

**Finished a tutorial? [Merge it back](#contribute) and make it someone else's starting point.**

<sub>Designed for Learning OS · Learn from Experience. Build on Experience.</sub>

</div>
