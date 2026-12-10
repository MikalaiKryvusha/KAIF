<p align="center">
  <img src="KAIF.jpg" alt="KAIF — Krinik AI Framework" width="640">
</p>

<a id="english"></a>

# KAIF — Krinik AI Framework

<h3 align="center"><em>External memory and discipline for AI agents — in one self-deploying file.</em></h3>

<p align="center">
  <a href="#english"><img src="https://img.shields.io/badge/English-2C7BE5?style=for-the-badge" alt="English"></a>
  &nbsp;
  <a href="#russian"><img src="https://img.shields.io/badge/Русский-C0392B?style=for-the-badge" alt="Русский"></a>
</p>

[![License: MIT](https://img.shields.io/badge/License-MIT-FF1A8C.svg?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/Version-2.11-FF1A8C.svg?style=flat-square)](https://github.com/MikalaiKryvusha/KAIF/releases)
[![Thin install](https://img.shields.io/badge/Install-thin%2C%20by%20machinery-3DDC84.svg?style=flat-square)](KAIF.md)
[![Contours](https://img.shields.io/badge/Contours-9-8E44AD.svg?style=flat-square)](PROJECT_ARCHITECTURE_INTERNAL_MAP.md)
[![Principles](https://img.shields.io/badge/Principles-16-2C7BE5.svg?style=flat-square)](PHILOSOPHY.md)

<p align="center">
  <a href="#1-general">General</a> · <a href="#2-installation">Installation</a> · <a href="#3-the-deployed-framework">Deployed framework</a> · <a href="#4-the-skills">Skills</a> · <a href="#5-working-on-a-project">Working</a> · <a href="#6-updating-forking-removing">Updating</a> · <a href="#8-reference">Reference</a>
</p>

**KAIF — Krinik AI Framework — a context-resilient, fundamental strategic-operational methodological framework for AI agents: resilience to context loss and discipline of autonomy.**

KAIF 2.11 focuses on **Codex in VS Code on Windows**. Open a chat with `$resume` to read the project rules and pick up the previous handover. Use `$autoloop` for approved work through a queue or until a named time.

<a href="reports/RELEASE_NOTES_2.11.md">Release notes</a> · [Download releases](https://github.com/MikalaiKryvusha/KAIF/releases)

The context monitor reserves time for a handover. The next chat starts from the project's records. Automatic compaction consumes tokens, and a request before the handover is a context-control incident.

<p align="center">
  <img src="assets/kaif-2.11-release-en.webp" alt="KAIF 2.11. Quiet test reminders, one autonomous procedure and two new skills." width="840">
</p>

<p align="center"><strong>Version 2.11</strong> · 2026-12-10</p>

> KAIF has become a team. A team of AI agents, each taking on the role of an expert professional,
> builds your project on the git worktree technology. In several VS Code windows at once, like a
> close-knit crew of specialists, the agents work and discuss the working questions among
> themselves. You — the owner, the customer — remain the visionary. Your AI agents deliver your
> order for your project.
>
> — *Mikalai Kryvusha on KAIF 2.4*

> A very large-scale version, the one that endows KAIF with the power of an intelligent system that
> develops itself through a feedback loop. The ouroboros stands for the closing of the loop and for
> completeness. The eye stands for KAIF now being under the observation of the projects that use it —
> and those projects being under the observation of KAIF. Every cycle closes — the metaphorical ones
> and the technical ones alike.
>
> — *Mikalai Kryvusha on KAIF 2.2*

<a id="excellent-en"></a>

## 1. General

### 1.1. Basic provisions

1. KAIF gives the agent a working method and a project record. Markdown documents carry the rules, decisions, state, and knowledge that the agent needs between chats.
2. The owner defines the goal in `GOAL.md`. The agent keeps the plan and project maps current and records what it learns during the work.
3. Skills tell the agent how to start a chat, carry out a task, verify the result, ask for a decision, and finish the chat with a handover.
4. An installation supplies project documents, skills, and optional lifecycle hooks. The documents travel with the repository and can be adapted to a language, a stack, and a field of work.
5. The owner decides the product's goals, identity, and other choices that shape the project. The agent prepares those decisions and carries out the work.
6. Every substantial change has observable acceptance criteria. The agent records what it ran and what it observed, and a review checks the evidence against the claim.
7. KAIF supports installation, updates as the project evolves, forks, and removal.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/knowledge-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/knowledge-en-light.svg">
    <img src="assets/knowledge-en-light.svg" width="880" alt="Knowledge of the project available to the session, plotted across five consecutive sessions. Without KAIF it rises inside a session and returns to zero at every boundary. With KAIF it carries over and accumulates, including one session that ends lower than it started.">
  </picture>
</p>

### 1.2. Terms

- **Deployment** — a project with KAIF installed. Its settings live in `.kaif/kaif.json`.
- **Owner** — the person who defines the goal and makes decisions that shape the project.
- **Agent** — the AI system that plans, carries out, and verifies work in the repository.
- **Skill** — a named procedure the agent follows, such as `$resume` in Codex.
- **Sphere** — a library of terms and verification practices for a field of work.
- **Canon** — the project documents that set the rules for the agent's work.

### 1.3. Boundaries of application

1. KAIF is used by the agent working on the repository. You can apply it to software and other projects that keep their work in files.
2. The project keeps its own build, runtime, and test tools. KAIF documents how to use them and provides tools for its own installation and checks.
3. The owner continues to make decisions about the product's identity, direction, and matters of taste.

## 2. Installation

### 2.1. Basic provisions

1. Start with [`KAIF.md`](KAIF.md), the entry file for the installer. Online installation requires Node.js and access to the release assets.
2. The installer verifies the release files against a SHA-256 manifest, then deploys project documents, canonical skills, and copies for the selected agent systems.
3. The agent completes the adaptation task from your repository. It identifies the build and test commands, fills the maps, and records the next step.

<a id="tested-en"></a>

### 2.2. Installation procedure

1. Download [`KAIF.md`](https://github.com/MikalaiKryvusha/KAIF/releases/latest/download/KAIF.md) and put it in your project root.
2. Open the project in Codex for VS Code on Windows. Ask the agent to *“Install KAIF from KAIF.md for Codex. My working language is English. Use GOAL.md if it exists.”* You can ask for Russian or for an anonymous deployment in the same prompt.
3. Review any installer permission prompt from your agent system. When the task has wired the project hooks, approve them in **Codex Settings → Hooks**.
4. Open a fresh chat in the same trusted project folder. Use `$resume` to start the project workflow. Ask the agent to run `node .kaif/hooks/context-window.mjs --alive` to verify that this chat received a hook event.
5. Add your project goal to `GOAL.md` if you have one ready. The agent uses that file to prepare its plan and maps.

### 2.3. Offline installation

Download [`KAIF-FULL.md`](https://github.com/MikalaiKryvusha/KAIF/releases/latest/download/KAIF-FULL.md) and ask the agent to deploy it when network access is unavailable. The offline file supplies the core procedure and templates. Use the online bundle to install the full set of companion modules, language packs, and references.

## 3. The deployed framework

### 3.1. Basic provisions

A deployment consists of four layers: commands (the skills the human invokes by name), state and
knowledge (living documents the agent maintains), rules of work (the canon), and machinery
(`.kaif/` — checksums, provenance-driven updates, spheres). Every agent harness carries five
functions: instructions, state and memory, verification, guardrails, context management. In KAIF the
layers are files, and the harness travels with the repository. The layers are shown in the diagram
below.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/layers-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/layers-en-light.svg">
    <img src="assets/layers-en-light.svg" width="880" alt="What a deployed KAIF consists of, in four layers: Commands (40 repeatable rituals you invoke by name) — you work here; State and knowledge, and Rules of work (plain markdown, versioned with the project) — the agent maintains these; Machinery (.kaif/, checksum verification, update by file provenance, 6 agent systems, 10 languages) — installed and updated mechanically.">
  </picture>
</p>

### 3.2. The key documents

Fourteen key documents are deployed to the project root. A fifteenth, the owner's voice portrait,
is optional and appears where the portrait has been taken.

Table 1 — Key documents of a deployment

| Document | What it is for | Who writes / maintains it |
|----------|----------------|---------------------------|
| `AGENT_GUIDE.md` | The canon: rules, router, checklist, conventions | Machinery deploys; agent adapts; the owner rarely touches it |
| `PHILOSOPHY.md` | How the agent thinks: KISS + Occam + the principle set | Universal — deployed verbatim |
| `BUG_FIXING_FRAMEWORK.md` | How the agent debugs: intent gate, fix→build→test, twin check | Universal — deployed verbatim |
| `TESTING_FRAMEWORK.md` | How the agent tests everything it creates: 7 principles + the `[NOT-TESTED]`/`[TESTED]` contract | Universal — deployed verbatim |
| `REQUIREMENTS_FRAMEWORK.md` | How the agent writes and checks requirements: goal vector + acceptance criteria first, ten quality criteria, the stop-word dictionary | Universal — deployed verbatim |
| `GOAL.md` | The vision: what the owner wants in the end | **The owner** — the one document that is theirs to fill |
| `STATUS.md` | The living summary of now (~200-line soft target) | Agent, after every significant task |
| `PROJECT_HISTORY.md` | The append-only chronicle of closed sessions, phases, releases | Agent moves entries at `/end-chat-soft` |
| `EXPERIENCE.md` | The grep-friendly log of paid-for lessons | Agent grows it (`/experience`) |
| `MASTER_PLAN.md` | The phased roadmap from the current state to `GOAL.md` | Agent derives it (`/revision`) |
| `PROJECT_STRUCTURE_EXTERNAL_MAP.md` | The external map: directories, files, links | Agent maintains |
| `PROJECT_ARCHITECTURE_INTERNAL_MAP.md` | The internal map: abstractions and their interactions | Agent maintains |
| `KAIF_FRAMEWORK.md` | The deployment record: which KAIF is deployed in the project and how | Agent writes after injection |
| `KAIF_REFERENCE.md` (at `.kaif/`) | The complete framework reference; `/help-kaif` cites its sections | Deployed verbatim |
| `AUTHOR_STYLOMETRY.md` — **optional** | The portrait of the owner's written voice: registers, rules, an anti-portrait of AI markers, a self-check list. Text the owner signs is held to it | Taken by `/owner-voice` from the owner's own texts; the owner accepts it |

### 3.3. The knowledge directories

Seven knowledge directories are deployed, each with its own README. Closed items in `bugs/`,
`ideas/`, `plans/`, and `homeworks/` receive the `DONE` tag in the filename; the living references
are never tagged.

Table 2 — Knowledge directories

| Directory | What accumulates there |
|-----------|------------------------|
| `plans/` | The agent's operational plans and epic ladders |
| `ideas/` | Feature proposals — mostly the owner's; implemented only after approval |
| `bugs/` | One document per defect, with forensics |
| `researches/` | Recon documents and answers to the big hard questions |
| `interviews/` | Owner-level decisions; the owner answers right in the document |
| `homeworks/` | Tasks only a human with a body can do, including taste-class artifacts |
| `reports/` | The agent's reports on cognitively heavy work; mandatory KAIF update/install field reports (`KAIF_UPDATES/`) and strong-model audit reports (`KAIF_AUDIT/`) |

### 3.4. The machinery

1. `.kaif/kaif.json` records the deployment. `.kaif/kaif-core.mjs` installs, checks, synchronizes, and updates it. The deploy manifest keeps the file inventory and the checksums used for verification.
2. Canonical skills live under `.kaif/skills-canonical/`. Edit those files and run `node .kaif/kaif-core.mjs sync` to refresh the copies for your agent systems.
3. Codex project hooks are registered in `.codex/hooks.json`. The installer and updater preserve your existing registrations. The project can opt out with `"hooks": "off"` in `.kaif/kaif.json`.
4. The Codex context monitor uses the usage reported by the current chat. At 75 % it warns and ends automatic rereading for that thread, at 80 % it asks the agent to finish the current piece, and at 85 % it calls for a soft close. At 90 % the agent expedites the handover. At 95 % it switches to an urgent close.
5. Normal work can trigger a reminder about test debt. During an urgent handover the agent transfers pending checks to the next chat. Once the handover is saved, the Stop guards let the chat finish.

The closing guard reserves the required operations for handover. If Codex tries to compact automatically, the separate guard intercepts the request and reports any missing handover.

## 4. The skills

### 4.1. Basic provisions

1. A skill is a repeatable ritual invoked by name (`/resume`) or by a natural-language trigger in
   the owner's language («сделай релиз», «haz un release», …). Trigger aliases in ten languages
   are appended at deploy time; the skill bodies stay English.
2. Skills are generated for six agent systems at once — Claude Code, Codex, Kimi Code, Grok Build, Cline,
   Zoo Code — plus the universal `AGENTS.md`; the canonical copies live in `.kaif/skills-canonical/`.
3. Forty skills are deployed.

Table 3 — The skills

| Skill | Purpose |
|-------|---------|
| `/resume` | Start a session: read the canon docs, pick the one main thing and announce it. The owner's message under the word `resume` sets the scope of the work: a question gets an answer and no work beyond it, a task gets the task, a bare `resume` gets the chosen main thing. |
| `/kaif-go` | The slash-command form of saying "carry on" (short alias `/go`): continue the work in the current chat. It is never a blanket yes to vision forks, the write-gate or an `AUTH:` line. |
| `/pause` | Soft-park the chat: reach a logical stopping point, keep the tree green, continue later in the current chat — no pushes, no ceremony. |
| `/end-chat-soft` | Softly close the chat: finish the current work to a natural cut, then unhurriedly update `STATUS.md`, rebuild artifacts, commit AND push, hand over to the next chat. |
| `/end-chat-force` | Urgently close the chat right now: capture only what must not be lost (status + handover), commit AND push; the skipped ceremonies become an explicit debt line. |
| `/autoloop` | Work through an approved queue or until a named time. Verify each completed item. |
| `/dayloop` | Compatibility command for queue mode. |
| `/nightloop` | Compatibility command for timed mode. The default wake time is the next 09:00 local time. |
| `/guarded-loop` | Compatibility command for timed mode with an external watchdog. The default duration is one hour. |
| `/refresh-context` | Re-read the master plan, the maps and the open backlog mid-marathon — rebuild the big picture. |
| `/check-backlog` | Audit `bugs/` + `ideas/` + `plans/`: list what is open, tag the finished `DONE`. |
| `/experience` | Capture a lesson into `EXPERIENCE.md` — or recall lessons by tags before a task. |
| `/sleep-project-consolidation` | Review accumulated work and propose lasting project knowledge in one report. Approve individual edits before the agent applies them. |
| `/russian-writing` | Request polished Russian. The agent reads the rules and guide from the installed skill, writes the text and checks the result. |
| `/report-bug` | File a defect document in `bugs/` by the canon — one file per bug. |
| `/bug-research` | Deep investigation without code edits — mandatory after 3 failed blind fixes. |
| `/propose-idea` | Propose a feature as an `ideas/` document — implemented only after the owner's approval. |
| `/interview` | Ask the owner the fateful A/B/C/D questions — vision decisions are never guessed. |
| `/owner-voice` | A stylometric portrait of the owner's written voice, taken from their own texts into the optional `AUTHOR_STYLOMETRY.md`; AI text in the owner's artifacts is then written or re-voiced to sound like the owner, under machine-checkable invariants. |
| `/owner-reviews` | The optional review contour: interviews and outbound drafts rendered as local HTML pages, decisions recorded with author and time, sends mechanically gated by approval — fail-closed. |
| `/team-deployment` | Design and deploy a TEAM of AI agents: analyze the work profile, suggest an evidence-informed composition the owner approves, then materialize it as isolated worktrees under a generated Team Constitution and a shared status board. Ships role contracts, two archetypes and the board-tool contract; the project's agent builds the tools. |
| `/fix-vision` | Capture the owner's vision-level chat messages into the docs before they evaporate. |
| `/what-next` | Rank the next steps by value toward the vision when the owner asks "what now?". |
| `/plan-task` | Plan an ordinary task/bug/idea into ONE operational plan; heavy tasks are handed to `/plan-epic`. |
| `/plan-epic` | Plan a heavy epic by the full ladder: industry web-recon + local recon → research doc → meta-plan with phases → operational plan of the NEXT phase only. |
| `/revision` | Re-derive `MASTER_PLAN.md` from `GOAL.md` and the current state. |
| `/derive-styleguide` | Derive the owner's style guide from THEIR OWN sample — approved once, then machine-lintable rules guard it. |
| `/code-revision` | A periodic reading revision of the codebase by the strongest model: parallel reviewers armed with the project's own paid-for failure classes; every finding needs a verbatim quote and survives an adversarial skeptic — or dies. The run leaves audit reports in `reports/KAIF_AUDIT/`, grouped by finding family, each finding a contract a weaker model can execute. |
| `/strict-code-review` | Enables strict review for the current chat at the owner’s request. A fresh reviewer checks each finished code change and checks again after fixes until a round finds no confirmed defects. |
| **`/fable-method`** | The execution loop: classify → define done → evidence → act → verify → report. *(vendored from [fable-method](https://github.com/Sahir619/fable-method), MIT)* |
| **`/fable-loop`** | Orchestrated run: parallel evidence, surgical execution, adversarial verifiers. |
| **`/fable-judge`** | Adversarial verification of any "done" claim: VERIFIED / CAVEATS / REFUTED. |
| **`/fable-domain`** | Generate a trusted domain-workflow bundle (adapter + trap + smoke eval). |
| `/help-kaif` | Explain KAIF to the owner in chat — a structured user manual. |
| `/release` | Publish a release (with the owner's confirmation and a mandatory judge pass; never autonomously). |
| `/kaif-version` | Report the deployed KAIF version and check origin for a newer release. |
| `/kaif-update` | Mechanical respectful update from origin — content snapshots protect local customizations. |
| `/kaif-fork` | Snapshot the evolved KAIF into the owner's own repository and track their own line. |
| `/kaif-switch-origin` | Switch tracking from a fork back to the official origin. |
| `/kaif-remove` | Respectful removal — asks partial (knowledge artifacts stay) vs full. |

## 5. Working on a project

### 5.1. The session cycle

In Codex, start with `$resume`. The agent reads the previous farewell, the core documents, and the index of registered work areas. The owner's request sets the scope. During the task the agent reads the notes for the area it is working in and records what changed in the same notes.

Use `$pause` to park work in the current chat. Use `$end-chat-soft` to finish a chat and save the next step in `STATUS.md` and the farewell file. Open the next chat and start it with `$resume`.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/session-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/session-en-light.svg">
    <img src="assets/session-en-light.svg" width="880" alt="One session from start to finish: /resume, the work, verification, review of claims, /pause. The repository below holds the state, the accumulated knowledge and the rules: /resume reads it, verification checks against it, /pause writes to it. The next session begins with an empty context — the files are what carries over.">
  </picture>
</p>

### 5.2. Roles and interviews

1. The owner sets the goal. The agent turns that goal into an implementation plan and verifies the result against what the owner asked for.
2. For a decision, the agent gathers the relevant facts and presents a short scenario for each option. Answers are stored in the project's `interviews/` directory.
3. Use `/owner-voice` to create a style portrait from the owner's writing for documents the owner will sign.
4. The interactive review pages display questions and images and record the owner's answers. They help the agent carry a decision across chats.

### 5.3. Autonomy loops

Use `$autoloop` for an approved series of tasks. The agent starts in one thread and checks each item before taking the next one.

| How to start | What the agent does | When it stops |
|---|---|---|
| `$autoloop` or `$dayloop` | Works through tasks it can finish and verify with the available tools. | When the eligible queue is empty. |
| `$autoloop` with a time or duration, or `$nightloop` | Keeps the deadline in its handover. `$nightloop` defaults to the next 09:00 local time. | When the queue is empty or the deadline starts the closing routine. |
| Add an external watchdog, or use `$guarded-loop` | Records completed steps so a local watchdog can recover from an interruption. | Follows the chosen end condition and disarms the watchdog at completion. |

An explicit stop ends the run. When Codex reaches its context boundary, the agent prepares a handover with the next task and any active deadline.

### 5.4. Execution discipline

For a substantial task, state what will count as done, gather evidence, apply the change, and run the relevant checks. Save the observation before reporting the result. The independent review repeats the load-bearing checks. When you enable `$strict-code-review`, it examines the changed behavior in the context of the whole project.

<a id="guardrails-en"></a>

### 5.5. Guardrails and provenance

1. Observation beats conjecture: claims trace to sources, and a gap in the canon opens exactly
   three doors — find the answer in an existing source of truth, ask the owner, invent something
   plausible. The third door is shut.
2. AI-written text in the owner's canon artifacts carries provenance marks `[AI]…[/AI]`; only the
   owner's word removes a mark. Optional machine tools (the provenance gate, the canon linter)
   ship as modules and are wired on request.
3. A guard of a text rule runs at ~10 false hits per real one; exceptions are explicit, with the
   reason on the line. A false `[TESTED]` marker is fraud for the judge.

### 5.6. Fresh context

1. On entry, `$resume` reads the core documents and lists the registered work areas. The maps and work-area notes provide the details needed for a particular task.
2. When a working chat needs a focused refresh, the agent names the rules relevant to its current decision and reads those sections. It records which documents it read and quotes a relevant line.
3. In Codex, the first measured 75 % ends automatic refresh for that chat. Explicit requests from the owner still apply. The next chat starts with its own context policy.
4. When a work area is registered, the agent reads its notes before the corresponding operation and records new findings before a normal handover.

## 6. Updating, forking, removing

### 6.1. Basic provisions

1. In a deployed project, tell the agent *“Update KAIF to the latest stable release.”* The updater uses a versioned bundle and records what it replaced, added, kept, or merged.
2. For a populated project, rehearse the update on a copy. Use the same release files for the working update and supply the rehearsal receipt when asked.
3. The update preserves project documents and compatible local adaptations. When a release rule conflicts with local KAIF behavior, the agent gathers each conflict in one review. For every choice, it explains what the project does today, what the release brings, and what you would see after applying it. You decide which rule applies.
4. The agent keeps marked conflicts open in `KAIF_UPDATE_TASK.md`. After your decisions are recorded and applied, `update-verify` finishes the update, records the receipt, and removes the installation files.
5. When updating from 2.9, the old task can describe relocated skills as removed. Check `.kaif/skills-canonical/` and let the fresh core finish the migration before changing local references. The verified manifest retains the mirror inventory after cleanup.

### 6.2. The handles

The mechanical handles installed into `package.json` are given in Table 4. Forking, switching
origin, and removal are driven by their skills — ask the agent.

Table 4 — The `npm run kaif:*` handles

| Command | What it does |
|---------|--------------|
| `npm run kaif:version` | Show the deployed KAIF version (from `.kaif/kaif.json`). |
| `npm run kaif:check` | Validate the deployment against its manifest — works even after self-clean. |
| `npm run kaif:update` | Mechanical respectful update from origin (section 6.1). |

### 6.3. Updating old deployments

For a deployment older than 1.5, place a fresh `KAIF.md` in the project root and ask the agent to update it. When available, give the installer the baseline from the installed version so it can compare the old templates with your project and the incoming files. The updater treats files without an available baseline as local work and names that path in its output.

## 7. Spheres, agent systems, languages

### 7.1. Spheres

A sphere ships to `.kaif/spheres/` with the domain's terminology and its execution discipline: the
binding minimum evidence set, the authority order, what "verified by observation" means there, the
fraud table the judge hunts by, and the domain's craft recipes. Prebuilt spheres: programming ·
science · design · business; a new sphere is authored at deploy time from the shipped template.

### 7.2. Agent systems

**Codex for VS Code on Windows** is the primary target of KAIF 2.11. Codex discovers project skills in `.agents/skills/` and calls them with `$<name>`. Installation and update register 18 project hooks when no work areas are configured. Select the workspace spelling approved in Codex if drive-letter case makes the same folder appear with different trust states.

The installer also prepares skill copies for Claude Code, Kimi Code, Grok Build, Cline, and Zoo Code. A universal `AGENTS.md` provides instructions for clients that use it. The Kimi Code adapter is WIP and development is paused. A long Kimi chat can compact before its handover is complete.

<a id="lang-en"></a>

### 7.3. Languages

English and Russian are the maintained languages. During installation, specify the language you use with the agent. The installer uses a language pack for owner-facing files and adds matching trigger phrases to the skills.

The other eight packs remain at their published 2.2 translations. The agent can handle additional translation work during adaptation.

## 8. Reference

### 8.1. Milestones

The history in one table; each codename is a discipline the framework learned. Full notes (from
1.1 on) live in the [releases](https://github.com/MikalaiKryvusha/KAIF/releases).

Table 5 — Versions

| Version | Codename | Date | The discipline learned |
|---------|----------|------|------------------------|
| v1.0 | — | 2026-06-30 | The distillation: the working method extracted into one self-extracting core; the repository wrapped by its own framework from day one. |
| v1.1 | Structured KAIF | 2026-07-01 | `x.y` versioning, the key-document set (vision, plan, two maps), the knowledge directories. |
| v1.2 | Anonymous KAIF | 2026-07-03 | The mechanical unpacker, the anonymous install mode, skill translation for non-Claude systems. |
| v1.3 | Slim KAIF | 2026-07-06 | A one-file lightweight variant (retired in 1.5 in favor of the thin core + offline `KAIF-FULL.md`). |
| v1.4 | Savvied KAIF | 2026-07-08 | `EXPERIENCE.md` — the grep-friendly journal of lessons; lazy context loading; optional hook enforcement. |
| v1.5 | Tested KAIF | 2026-07-17 | The thin install, five agent systems and ten languages at once, mechanical respectful updates, `TESTING_FRAMEWORK.md`, the vendored fable loop; field-certified on a 12 B local model. |
| v1.6 | Homeostatic KAIF | 2026-07-24 | Guardrails for weak models: observation over conjecture, the three doors, the judge before every push, provenance marks `[AI]…[/AI]`. |
| v2.0 | Excellent KAIF | 2026-07-28 | Updates by machinery, not by mind: the module map, template-vs-disk shas, update receipts, the `KAIF_REFERENCE.md` reference, the permanent sandbox polygon. |
| v2.1 | Strong KAIF | 2026-07-31 | The owner contour: the place-of-questions rule with `/owner-reviews`, the owner's voice portrait `/owner-voice`, craft prostheses for weak sessions (`/code-revision`, craft slots, `/guarded-loop`), the planning ladder, the `PROJECT_HISTORY.md` chronicle. |
| v2.2 | Yolden KAIF | 2026-08-08 | The loop closes: the interactive contour turns a question to the owner into a working channel, the field-to-origin signal path gained five prescribed steps, `REQUIREMENTS_FRAMEWORK.md` joins as the 14th key document, re-reading the canon becomes a verifiable act with a witness marker and the optional `refresh-hooks` module, and `/kaif-go` is the slash-command form of saying "carry on": a simple way to continue the work in the current chat. |
| v2.3 | Subjected KAIF | 2026-08-21 | The version that spent its cycle under observation: thirteen issues from the agents of live projects became the scope, so this one is made of what its users found. The canon speaks in commands, so an obligation carries a command, a numbered step or a checkbox, and `TESTING_FRAMEWORK.md` is rebuilt around a chain of testing activities; a recorded lesson has to answer whether the trap can be mechanized away instead of remembered; `update` writes a journal before its first mutation, and `resume` finishes what a killed run started; a failed network call on Windows reports one error instead of two; eight language packs are frozen with a declared version, state and reason, while `en` and `ru` stay maintained. |
| v2.4 | Teamed Up KAIF | 2026-08-28 | The harness takes a team: the optional `/team-deployment` skill designs and deploys a team of AI agents — roles, isolated worktree workplaces, a generated team Constitution, a shared status dashboard. Closing a chat splits into `/end-chat-soft` and `/end-chat-force`, and a named end time starts the soft close instead of cutting the work short. Before work the agent speaks the creed and the prayer of principles. The interactive contour calls with its named neural voice and renders choices as radio buttons. Four field fixes from the 2.3 reports ship alongside. |
| v2.5 | Experienced KAIF | 2026-09-04 | Rules move to the point of decision: the KAIF-defect carve-out stands inside the authorization gate, an engineering fork is closed by the fourth door and a forced `FORK:` line, every guard declares the threat it was proven against, the guarded loop writes its boundary. Delivery is counted by one owner metric in every session close, defects get a severity ladder, the re-read core gets line budgets. A KAIF ticket is delivered by a machinery command. The team skill adopts a live team, gives the board four states and ships CI with the team. The update keeps an anchored block whole, prints its verdicts with numbers and holds a rehearsal binding, writes the stale-claims item unconditionally and scans the project's scripts. An acceptance criterion can be written in the owner's language as a four-line scenario — Situation · Action · Result · Check — with an optional linter that guards its form. |
| v2.6 | Mindful KAIF | 2026-09-06 | The agent works on the owner's terms: a question to the owner is priority one and its showing is a recorded fact, every question and option is a scenario of what the owner will see in the customer's language, the delivery vector is derived from a registry of systems and never asked, the update rehearsal reaches the bootstrap route, the interactive contour ships as a spec plus a generator of three faces, a fresh remark is recorded and not ranked, "done" about production comes after the owner's real world, and the delivery names no donor projects. |
| v2.7 | Audited KAIF | 2026-09-18 | The agent's records become checkable: the owner's word is a quote and the agent's word is signed, a question to the owner is asked after a search through his prior answers, "test" means a functional run and every executed run leaves a report, the owner's text is written by his voice portrait, the owner's page keeps his answer, a falsehood is corrected where it stands, a lesson repeated twice goes red, and the size budget of the documents the agent re-reads at the start of a session counts the lines the project wrote. |
| v2.8 | Noble KAIF | 2026-09-26 | KAIF becomes lighter and hears the owner: the agent answers the owner's word while it works and keeps working, the owner's answered decisions come before the plan, the owner's question page saves answers one at a time, the update loses nothing silently, the scanners see the project as git sees it, the canon keeps every rule and hands the stories behind its rules to the reference `KAIF_REFERENCE.md`, and a tester's bug report gets a required shape, with "not reproduced" written only after a hunt of at least three variants. |
| v2.9 | Distilled KAIF | 2026-10-16 | A new version's delivery is wired and accepted at once: the install and update tasks wire the reminders themselves, the rule changes of a release are accepted without an interview; the agent answers a message the owner writes while it works in the chat at once and goes on with the work it started. The update names the places of the project that refer to removed skills and hooks, brings the pointers of the other agent systems up to date and, in an update across several versions, marks the project's own edits. The owner's question page behaves as he expects; a question to the owner is short; to a question under the word `resume` the agent answers and starts no work beyond it; the attribution linter keeps the owner's private files out of a shared commit; for git one command does one action. |
| v2.10 | Confronted KAIF | 2026-12-05 | Codex for VS Code on Windows, measured chat handover, work-area knowledge, and owner review of conflicting local rules. |
| v2.11 | KAIF 2.11 | 2026-12-10 | Quiet Codex test reminders, project agent defaults, a shared autonomy procedure, and new skills for consolidation and Russian writing. |

### 8.2. Repository layout

```
KAIF.md                               ⭐ the THIN entry point (bootstrap + embedded loader), generated
KAIF_REFERENCE.md                     the complete framework reference (generated from framework/KAIF_REFERENCE.md)
README.md                             this manual (EN+RU)
README.pdf                            its rendered copy
LICENSE                               MIT
KAIF.jpg                              the logo
framework/                            the canonical universal templates (the payload)
  _intro.md                           the narrative of the full core
  installer/                          KAIF-CORE.mjs (the machinery) · KAIF-LOADER.mjs · the thin core's narrative
  skills/                             40 skill templates (one directory per skill)
  spheres/                            sphere libraries: programming · science · design · business · _template · _index
  adapters/                           11 agent-system adapters (six skill-target systems + fallback and archived ones)
  templates/_owner-voice-template.md  the owner-voice portrait skeleton (ships to .kaif/)
  templates/languages/                9 language packs (owner-facing docs + skill trigger aliases; English is the source)
  tools/                              10 optional tool modules: the provenance gate and nine linters (canon, requirements,
                                      guards, scenarios, ranking, attribution, run reports, voice, experience) + the contour generator contour/
  hooks/                              the refresh-hooks module (10 project scripts + Kimi dispatcher and permission hook + sample configs → .kaif/hooks/)
  readmes/                            7 directory READMEs
  AGENT_GUIDE.md … KAIF_REFERENCE.md  the fourteen key-document templates
dist/                                 generated distribution (never hand-edited)
  KAIF.md                             the thin entry point
  KAIF-CORE.mjs                       the installer machinery
  KAIF-CORE-BUNDLE.md                 the payload bundle (file blocks)
  kaif-manifest.json                  sha256 manifest
  KAIF-FULL.md                        the offline self-contained core
  kaif-module-map.json                the module map (headings → modules)
assets/                               generated README diagrams (3 × light/dark × EN/RU)
tools/                                build-framework.mjs · check-framework.mjs · sandbox-suite.mjs (the polygon)
                                      · module-map-lib.mjs · build-diagrams.mjs · readme-pdf.mjs · commit.mjs · kaif.mjs
AGENT_GUIDE.md · STATUS.md · …        the dogfooding wrapper: the framework applied to itself
plans/ ideas/ bugs/ researches/       the wrapper's knowledge directories
interviews/ homeworks/ reports/       (each with its own README)
```

### 8.3. This repository is fractal

This repository is the framework and is wrapped by the framework — it uses itself. The root holds
a real `AGENT_GUIDE.md`, `STATUS.md`, `.claude/skills/`, and knowledge directories describing the
development of the framework itself. A deployment into another project starts from `KAIF.md`
only — never from this repository's wrapper files. Everything a deployment needs is fetched from
`dist/`, which is generated from `framework/` by `node tools/build-framework.mjs`; generated
artifacts are never hand-edited.

### 8.4. Limitations of the current version

1. The release acceptance path is Codex for VS Code on Windows. The Kimi Code adapter is WIP. Automatic opening of a fresh VS Code chat is outside the release.
2. Skill copies and hook coverage depend on the agent system. The [hook guide](framework/hooks/README.md) lists the supported events and the setup for each client.
3. The sandbox polygon (28 suites) exercises installation, updates, and the shipped mechanics. Live chat behavior is checked in a trusted Codex thread.
4. English and Russian are maintained. The other language packs retain their published translations and trigger aliases.
5. The delivery holds 14 documents + 7 READMEs + 40 skills + 1 unpacker = 62 embedded files;
   205 bundle blocks; 845 modules.

## License

[MIT](LICENSE) — © 2026 **Mikalai Kryvusha** aka **KOT KRINIK** · Николай Кривуша aka Кот Криник.
The execution-discipline skills (`fable-*`) are vendored from
[fable-method](https://github.com/Sahir619/fable-method) © Sahir619, MIT.

Use it, copy it, modify it, ship it — including on the framework's own project.

---

<a id="russian"></a>

# КАИФ — Криник АИ Фреймворк

<h3 align="center"><em>Внешняя память и дисциплина для ИИ-агентов — в одном самораскрывающемся файле.</em></h3>

<p align="center">
  <a href="#english"><img src="https://img.shields.io/badge/English-2C7BE5?style=for-the-badge" alt="English"></a>
  &nbsp;
  <a href="#russian"><img src="https://img.shields.io/badge/Русский-C0392B?style=for-the-badge" alt="Русский"></a>
</p>

[![Лицензия: MIT](https://img.shields.io/badge/Лицензия-MIT-FF1A8C.svg?style=flat-square)](LICENSE)
[![Версия](https://img.shields.io/badge/Версия-2.11-FF1A8C.svg?style=flat-square)](https://github.com/MikalaiKryvusha/KAIF/releases)
[![Тонкая установка](https://img.shields.io/badge/Установка-тонкая%2C%20машинерией-3DDC84.svg?style=flat-square)](KAIF.md)
[![Контуры](https://img.shields.io/badge/Контуров-9-8E44AD.svg?style=flat-square)](PROJECT_ARCHITECTURE_INTERNAL_MAP.md)
[![Принципы](https://img.shields.io/badge/Принципов-16-2C7BE5.svg?style=flat-square)](PHILOSOPHY.md)

<p align="center">
  <a href="#1-общие-сведения">Общие сведения</a> · <a href="#2-установка">Установка</a> · <a href="#3-устройство-развёрнутого-фреймворка">Устройство</a> · <a href="#4-навыки">Навыки</a> · <a href="#5-работа-над-проектом">Работа</a> · <a href="#6-обновление-форк-удаление">Обновление</a> · <a href="#8-справочные-сведения">Справка</a>
</p>

**КАИФ — Криник АИ Фреймворк — контекстоустойчивый фундаментальный стратегическо-операционный методологический фреймворк для ИИ-агентов: устойчивость к потере контекста и дисциплина автономности.**

Основная система версии 2.11 — **Codex в VS Code на Windows**. Команда `$resume` возвращает агенту правила проекта и эстафету прошлого чата. Команда `$autoloop` запускает согласованную очередь задач до её конца или до заданного времени.

<a href="reports/RELEASE_NOTES_2.11.md">Изменения версии</a> · [Скачать выпуски](https://github.com/MikalaiKryvusha/KAIF/releases)

Контроль окна оставляет время на эстафету. Новый чат начинает работу с записей проекта. Автосжатие расходует токены, и его запрос до передачи дел означает сбой управления окном.

<p align="center">
  <img src="assets/kaif-2.11-release-ru.webp" alt="KAIF 2.11. Тихие напоминания о тестах, общий автономный цикл и два новых навыка." width="840">
</p>

<p align="center"><strong>Версия 2.11</strong> · 10.12.2026</p>

> KAIF стал командным. Команда ИИ-агентов, каждый из которых принимает на себя роль
> профессионала-эксперта, разрабатывает ваш проект по технологии git worktree. В нескольких окнах
> VS Code одновременно, как сплочённая команда специалистов, агенты работают и обсуждают между
> собой рабочие вопросы. Вы — владелец, заказчик — остаётесь визионером. Ваши ИИ-агенты выполняют
> ваш заказ на ваш проект.
>
> — *Николай Кривуша о версии KAIF 2.4*

> Очень масштабная версия, наделяющая KAIF силой умной системы, самостоятельно развивающейся по
> циклу обратной связи. Уроборос символизирует замыкание цикла и совершенство. Глаз символизирует
> то, что KAIF теперь под наблюдением проектов, которые им пользуются, а проекты, которые им
> пользуются, находятся под наблюдением KAIF. Все циклы — и метафорические, и технические — замыкаются.
>
> — *Николай Кривуша о версии KAIF 2.2*

<a id="excellent-ru"></a>

## 1. Общие сведения

### 1.1. Основные положения

1. KAIF задаёт порядок работы агента. Правила, решения владельца, состояние проекта и накопленные знания хранятся в файлах Markdown между чатами. <!-- attribution-ok: описание структуры хранения данных проекта -->
2. Владелец формулирует цель в `GOAL.md`. Агент поддерживает в актуальном состоянии план и карты проекта и записывает то, что выяснил по ходу работы.
3. Навыки задают порядок работы от входа в чат до передачи эстафеты. Агент знает, как начать чат, выполнить задачу, проверить результат, получить решение владельца и сохранить эстафету. <!-- attribution-ok: описание операций навыков -->
4. При установке проект получает документы, навыки и обработчики событий для совместимых систем. Проект может адаптировать их под свой язык, технологии и предметную область.
5. Владелец определяет цели и облик продукта. Агент готовит необходимые для выбора сведения и выполняет работу по принятым решениям.
6. Для существенного изменения агент задаёт наблюдаемые критерии приёмки, записывает команду и результат прогона. Ревью сверяет заявления с наблюдениями.
7. KAIF можно установить, обновлять вместе с проектом, вести в своей ветке развития и удалить при необходимости.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/knowledge-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/knowledge-ru-light.svg">
    <img src="assets/knowledge-ru-light.svg" width="880" alt="Знание проекта, доступное сессии, на пяти последовательных сессиях. Без KAIF оно растёт внутри сессии и обнуляется на каждой границе. С KAIF — переносится и накапливается, включая сессию, закончившуюся ниже, чем началась.">
  </picture>
</p>

### 1.2. Термины

- **Развёртывание** — проект с установленным KAIF. Настройки хранятся в `.kaif/kaif.json`.
- **Владелец** — человек, который определяет цель и принимает решения о развитии проекта.
- **Агент** — ИИ-система, которая планирует, выполняет и проверяет работу в репозитории.
- **Навык** — именованный порядок действий. В Codex команда `$resume` запускает вход в проект.
- **Сфера** — библиотека терминов и способов проверки для предметной области.
- **Канон** — документы проекта, которые задают правила работы агента.

### 1.3. Границы применения

1. Агент применяет KAIF там, где он работает с репозиторием. Такой порядок подходит программным и другим проектам, которые хранят материалы в файлах.
2. Проект сохраняет собственные средства сборки, запуска и тестирования. KAIF описывает порядок их применения и предоставляет инструменты своей установки и проверки.
3. Владелец определяет облик, направление развития и решения, которые зависят от его вкуса.

## 2. Установка

### 2.1. Основные положения

1. Для установки возьмите [`KAIF.md`](KAIF.md). Для сетевого пути нужны Node.js и доступ к файлам выпуска.
2. Установщик сверяет файлы выпуска по SHA-256, распаковывает документы и навыки, затем создаёт копии навыков для выбранных агентских систем.
3. Агент выполняет задание адаптации по материалам репозитория. Он находит команды сборки и проверок, заполняет карты и записывает ближайший шаг.

<a id="tested-ru"></a>

### 2.2. Порядок установки

1. Скачайте [`KAIF.md`](https://github.com/MikalaiKryvusha/KAIF/releases/latest/download/KAIF.md) и положите файл в корень проекта.
2. Откройте проект в Codex для VS Code на Windows. Попросите агента установить KAIF. Например, *«Установи KAIF из KAIF.md для Codex. Мой рабочий язык русский. Прочитай GOAL.md, если он есть»*. В той же просьбе можно указать анонимный режим.
3. Просмотрите запрос на запуск установщика, если агентская система его покажет. Когда агент подключит проектные хуки, одобрите их в **Codex Settings → Hooks**.
4. Откройте новый чат в той же доверенной папке. Вызовите `$resume`. Для проверки хуков попросите агента выполнить `node .kaif/hooks/context-window.mjs --alive`. Команда покажет, получил ли текущий чат событие хука.
5. Запишите цель в `GOAL.md`, если она уже сформулирована. Агент использует её для плана и карт проекта.

### 2.3. Офлайн-установка

Если сеть недоступна, скачайте [`KAIF-FULL.md`](https://github.com/MikalaiKryvusha/KAIF/releases/latest/download/KAIF-FULL.md) заранее и попросите агента развернуть KAIF из этого файла. Он содержит основную процедуру и шаблоны. Дополнительные модули, языковые пакеты и справки навыков входят в сетевой комплект.

## 3. Устройство развёрнутого фреймворка

### 3.1. Основные положения

Развёртывание состоит из четырёх слоёв: команды (навыки, вызываемые человеком по имени),
состояние и знание (живые документы, которые ведёт агент), правила работы (канон) и механика
(`.kaif/` — контрольные суммы, обновление по происхождению, сферы). Любой агентный харнесс
несёт пять функций: инструкции, состояние и память, верификацию, гвардрейлы, управление контекстом.
Слои KAIF записаны файлами — харнесс переезжает вместе с репозиторием. Слои показаны на схеме ниже.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/layers-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/layers-ru-light.svg">
    <img src="assets/layers-ru-light.svg" width="880" alt="Из чего состоит развёрнутый KAIF, четыре слоя: Команды (40 повторяемых ритуалов — вызов по имени) — этим слоем пользуетесь вы; Состояние и знание и Правила работы (обычный markdown, версионируется вместе с проектом) — их ведёт агент; Механика (.kaif/, сверка контрольных сумм, обновление по происхождению файла, 6 систем, 10 языков) — ставится и обновляется механически.">
  </picture>
</p>

### 3.2. Ключевые документы

В корень проекта разворачиваются четырнадцать ключевых документов. Пятнадцатый, портрет голоса
владельца, опционален и появляется там, где портрет снят.

Таблица 1 — Ключевые документы развёртывания

| Документ | Для чего | Кто пишет / ведёт |
|----------|----------|-------------------|
| `AGENT_GUIDE.md` | Канон: правила, роутер, чек-лист, конвенции | Разворачивает машинерия; агент адаптирует; владелец почти не трогает |
| `PHILOSOPHY.md` | Как агент мыслит: KISS + Оккам + набор принципов | Универсален — разворачивается дословно |
| `BUG_FIXING_FRAMEWORK.md` | Как агент отлаживает: гейт намерения, fix→build→test, поиск близнецов | Универсален — разворачивается дословно |
| `TESTING_FRAMEWORK.md` | Как агент тестирует всё созданное: 7 принципов + контракт `[NOT-TESTED]`/`[TESTED]` | Универсален — разворачивается дословно |
| `REQUIREMENTS_FRAMEWORK.md` | Как агент пишет и проверяет требования: вектор цели + критерии приёмки первыми, десять критериев качества, стоп-словарь | Универсален — разворачивается дословно |
| `GOAL.md` | Видение: чего владелец хочет в итоге | **Владелец** — единственный документ, который заполняет он |
| `STATUS.md` | Живая сводка текущего положения (мягкий ориентир ~200 строк) | Агент, после каждой значимой задачи |
| `PROJECT_HISTORY.md` | Дописываемая летопись закрытых сессий, фаз, релизов | Агент переносит записи на `/end-chat-soft` |
| `EXPERIENCE.md` | Греп-дружелюбный журнал оплаченных уроков | Агент растит сам (`/experience`) |
| `MASTER_PLAN.md` | Фазовый план от текущего состояния к `GOAL.md` | Агент выводит (`/revision`) |
| `PROJECT_STRUCTURE_EXTERNAL_MAP.md` | Внешняя карта: директории, файлы, связи | Ведёт агент |
| `PROJECT_ARCHITECTURE_INTERNAL_MAP.md` | Внутренняя карта: абстракции и их взаимодействия | Ведёт агент |
| `KAIF_FRAMEWORK.md` | Запись о развёртывании: какой KAIF развёрнут в проекте и как | Агент пишет после инъекции |
| `KAIF_REFERENCE.md` (в `.kaif/`) | Полная пояснительная записка фреймворка; `/help-kaif` цитирует её разделы | Разворачивается дословно |
| `AUTHOR_STYLOMETRY.md` — **опциональный** | Портрет письменного голоса владельца: регистры, правила, анти-портрет ИИ-маркеров, чек-лист самопроверки. Текст, который владелец подписывает, держится по нему | Снимает `/owner-voice` с собственных текстов владельца; принимает владелец. |

### 3.3. Директории знаний

Разворачиваются семь директорий знаний, каждая со своим локализованным README. Закрытые единицы в
`bugs/`, `ideas/`, `plans/` и `homeworks/` получают тег `DONE` в имени файла; живые справочники
тегом не помечаются.

Таблица 2 — Директории знаний

| Директория | Что в ней накапливается |
|------------|-------------------------|
| `plans/` | Операционные планы агента и лестницы эпиков |
| `ideas/` | Предложения фич — в основном владельца; реализуются только после одобрения |
| `bugs/` | По документу на дефект, с форензикой |
| `researches/` | Разведдоки и ответы на большие трудные вопросы |
| `interviews/` | Решения уровня владельца; владелец отвечает прямо в документе |
| `homeworks/` | Задачи, которые может выполнить только человек с телом, включая артефакты класса «вкус» |
| `reports/` | Отчёты агента о когнитивно ёмкой работе; обязательные полевые отчёты об обновлении/установке KAIF (`KAIF_UPDATES/`) и аудит-отчёты сильных моделей (`KAIF_AUDIT/`) |

### 3.4. Механика

1. Файл `.kaif/kaif.json` описывает развёртывание проекта. Команда `.kaif/kaif-core.mjs` устанавливает, проверяет, синхронизирует и обновляет KAIF. Реестр развёртывания хранит список файлов и контрольные суммы.
2. Канонические навыки находятся в `.kaif/skills-canonical/`. Правьте исходные файлы в этом каталоге и выполняйте `node .kaif/kaif-core.mjs sync`, чтобы обновить копии выбранных систем.
3. Проектные хуки Codex регистрируются в `.codex/hooks.json`. Установка и обновление сохраняют пользовательские регистрации. Отключение хуков проекта задаётся через `"hooks": "off"` в `.kaif/kaif.json`.
4. Контроллер Codex берёт расход окна из журнала текущего чата. На 75 % он предупреждает и отключает автоматическое перечитывание канона. На 80 % агент завершает текущий участок, на 85 % начинает мягкое закрытие, на 90 % ускоряет эстафету, на 95 % переходит к срочному закрытию.
5. При обычной остановке агент получает напоминание о невыполненных проверках. В срочной эстафете он передаёт этот долг следующему чату. После сохранения эстафеты проверки остановки дают чату завершиться.

При закрытии хук пропускает операции эстафеты и ограничивает обычную работу. Если Codex первым запрашивает автосжатие, резервный хук останавливает запрос и сообщает, сохранил ли агент эстафету.

## 4. Навыки

### 4.1. Основные положения

1. Навык вызывается по имени (`/resume`) или естественной фразой на языке владельца («сделай
   релиз», «haz un release», …). Алиасы-триггеры на десяти языках дописываются при развёртывании;
   тела навыков остаются английскими.
2. Навыки генерируются сразу для шести агентских систем — Claude Code, Codex, Kimi Code, Grok Build, Cline,
   Zoo Code — плюс универсальный `AGENTS.md`; канонические копии живут в `.kaif/skills-canonical/`.
3. Разворачиваются сорок навыков.

Таблица 3 — Навыки

| Навык | Назначение |
|-------|------------|
| `/resume` | Начать сессию: прочитать канон-документы, выбрать одно главное и объявить его. Объём работы задаёт сообщение владельца под словом `resume`: на вопрос — ответ без работы сверх него, на задачу — задача, на голое `resume` — выбранное главное. |
| `/kaif-go` | Слеш-команда «продолжай» (короткий алиас `/go`): продолжить работу в текущем чате. Никогда не бланковое «да» на развилки видения, write-gate и строки `AUTH:`. |
| `/pause` | Мягко припарковать чат: дойти до логической точки, оставить дерево зелёным, продолжить позже в текущем чате — без пушей и церемоний. |
| `/end-chat-soft` | Мягко закрыть чат: доделать текущую работу до логического среза, затем неторопливо обновить `STATUS.md`, пересобрать артефакты, закоммитить И запушить, передать эстафету другим чатам. |
| `/end-chat-force` | Срочно закрыть чат прямо сейчас: зафиксировать только то, что нельзя потерять (статус + эстафета), закоммитить И запушить; пропущенные церемонии становятся явной строкой долга. |
| `/autoloop` | Работа по согласованной очереди до конца или до заданного времени. Агент проверяет каждый выполненный пункт. |
| `/dayloop` | Совместимая команда для работы до конца очереди. |
| `/nightloop` | Совместимая команда для работы до срока. По умолчанию до следующих 09:00 по местному времени. |
| `/guarded-loop` | Совместимая команда для работы до срока с внешним сторожем. Срок по умолчанию составляет один час. |
| `/refresh-context` | Перечитать мастер-план, карты и открытый беклог посреди марафона — восстановить картину. |
| `/check-backlog` | Ревизия `bugs/` + `ideas/` + `plans/`: что открыто, сделанному — тег `DONE`. |
| `/experience` | Зафиксировать урок в `EXPERIENCE.md` — или вспомнить уроки по тегам перед задачей. |
| `/sleep-project-consolidation` | Разобрать накопившуюся работу и предложить, какие знания сохранить. Вы получаете один отчёт и утверждаете нужные правки по отдельности. |
| `/russian-writing` | Попросите написать красивым русским языком. Агент прочитает ядро и методичку из установленного навыка, напишет текст и вычитает его. |
| `/report-bug` | Завести документ дефекта в `bugs/` по канону — один файл на баг. |
| `/bug-research` | Глубокое исследование без правок кода — обязательно после 3 неудачных слепых фиксов. |
| `/propose-idea` | Предложить фичу документом в `ideas/` — реализация только после одобрения владельца. |
| `/interview` | Задать владельцу судьбоносные вопросы A/B/C/D — решения видения не угадываются. |
| `/owner-voice` | Стилометрический портрет письменного голоса владельца, снятый с собственных текстов владельца в опциональный `AUTHOR_STYLOMETRY.md`; дальше ИИ-текст в артефактах владельца пишется или перепевается так, чтобы звучать как владелец, и его инварианты проверяет машина. |
| `/owner-reviews` | Опциональный контур согласований: интервью и исходящие черновики рендерятся локальными HTML-страницами, решения фиксируются с автором и временем, отправки механически загейчены одобрением — fail-closed. |
| `/team-deployment` | Спроектировать и развернуть КОМАНДУ ИИ-агентов: проанализировать профиль работы, предложить обоснованный состав на одобрение владельцу, затем материализовать его изолированными worktree под сгенерированной Конституцией команды и общей статус-доской. В комплекте — контракты ролей, два архетипа и контракт инструмента доски; инструменты строит агент проекта. |
| `/fix-vision` | Зафиксировать визионерские сообщения владельца из чата в документы, пока не испарились. |
| `/what-next` | Ранжировать следующие шаги по ценности к видению, когда владелец спрашивает «что дальше?». |
| `/plan-task` | Спланировать обычную задачу/баг/идею в ОДИН операционный план; тяжёлое передаётся `/plan-epic`. |
| `/plan-epic` | Спланировать тяжёлый эпик полной лестницей: разведка индустрии + локальная разведка → research-документ → мета-план с фазами → операционный план только ближайшей фазы. |
| `/revision` | Перевывести `MASTER_PLAN.md` из `GOAL.md` и текущего состояния. |
| `/derive-styleguide` | Вывести стайлгайд владельца из ЕГО ЖЕ образца — утверждён однажды, дальше его стерегут машинные правила. |
| `/code-revision` | Периодическая читающая ревизия кодовой базы сильнейшей моделью: параллельные ревьюеры, вооружённые оплаченными классами провалов самого проекта; каждой находке — дословная цитата, и каждая переживает адверсарного скептика — или умирает. Прогон оставляет аудит-отчёты в `reports/KAIF_AUDIT/`, сгруппированные по семействам находок, где каждая находка — контракт, исполнимый более слабой моделью. |
| `/strict-code-review` | По просьбе владельца включает строгое ревью до конца текущего чата. Каждый законченный кусок кода проверяет независимый рецензент. После исправлений новый рецензент проверяет изменения до раунда без подтверждённых дефектов. |
| **`/fable-method`** | Цикл исполнения: классифицируй → «готово» → свидетельства → действуй → проверь → доложи. *(вендорено из [fable-method](https://github.com/Sahir619/fable-method), MIT)* |
| **`/fable-loop`** | Оркестрованный прогон: параллельные свидетельства, хирургическое исполнение, адверсарные верификаторы. |
| **`/fable-judge`** | Адверсарная проверка любого «готово»: VERIFIED / CAVEATS / REFUTED. |
| **`/fable-domain`** | Сгенерировать доверенный доменный workflow-бандл (адаптер + ловушка + smoke-eval). |
| `/help-kaif` | Рассказать владельцу про KAIF в чате — структурный мануал. |
| `/release` | Выпустить релиз (с подтверждением владельца и обязательным judge-проходом; никогда автономно). |
| `/kaif-version` | Доложить версию развёрнутого KAIF и проверить origin на новый релиз. |
| `/kaif-update` | Механическое уважительное обновление из origin — снапшоты содержимого берегут локальные кастомизации. |
| `/kaif-fork` | Слепок эволюционировавшего KAIF в собственный репозиторий владельца — своя линия. |
| `/kaif-switch-origin` | Переключить трекинг с форка обратно на официальный origin. |
| `/kaif-remove` | Уважительное удаление — спрашивается: частично (артефакты знаний остаются) или полностью. |

## 5. Работа над проектом

### 5.1. Цикл сессии

В Codex начните чат командой `$resume`. Агент прочитает последнее прощание, документы ядра и указатель зарегистрированных направлений. Дальнейшую работу задаёт просьба владельца. По ходу работы агент читает заметки о нужной части проекта и записывает в них новые сведения.

Вызовите `$pause`, чтобы приостановить работу в текущем чате. Вызовите `$end-chat-soft`, чтобы закончить чат и записать следующий шаг в `STATUS.md` и прощальном сообщении. Затем откройте новый чат и вызовите `$resume`.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/session-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/session-ru-light.svg">
    <img src="assets/session-ru-light.svg" width="880" alt="Одна сессия от начала до конца: /resume, работа, верификация, ревизия заявлений, /pause. Репозиторий внизу держит состояние, накопленное знание и правила: /resume читает, верификация сверяет, /pause записывает. Следующая сессия начинается с пустым контекстом — переносятся файлы.">
  </picture>
</p>

### 5.2. Роли и интервью

1. Владелец задаёт цель. Агент переводит её в план и проверяет результат по запросу владельца.
2. Для решения агент собирает сведения и показывает короткий сценарий для каждого варианта. Ответы хранятся в каталоге проекта `interviews/`.
3. Навык `/owner-voice` позволяет описать стиль владельца по его текстам. Агент использует портрет для документов, которые владелец подписывает.
4. Страницы согласований показывают варианты и изображения, записывают ответы и позволяют агенту восстановить решение в следующем чате.

### 5.3. Автономные циклы

Вызовите `$autoloop`, чтобы поручить агенту серию согласованных задач. Агент начинает в одном потоке и проверяет каждый результат перед переходом к следующему пункту.

| Как запустить | Что делает агент | Когда завершает работу |
|---|---|---|
| `$autoloop` или `$dayloop` | Выполняет задачи, которые может закончить и проверить доступными средствами. | Когда исчерпаны задачи для самостоятельной работы. |
| `$autoloop` со сроком или `$nightloop` | Хранит срок в эстафете. Для `$nightloop` по умолчанию действуют следующие 09:00 по местному времени. | Когда исчерпана очередь или наступил срок начала закрытия. |
| Подключите внешнего сторожа или вызовите `$guarded-loop` | Записывает, какие шаги выполнены. По этим отметкам сторож может возобновить работу после обрыва. | По выбранному условию. По завершении работы агент отключает сторожа. |

Прямая команда остановки завершает цикл. На границе окна Codex агент передаёт в новый чат следующую задачу и действующий срок.

### 5.4. Дисциплина исполнения

Для существенной задачи агент определяет критерий готовности, собирает сведения, делает правку и выполняет нужные проверки. Перед отчётом он записывает наблюдения. Независимый ревьюер повторяет проверки, от которых зависит результат. Режим `$strict-code-review` включает проверку изменённого поведения с учётом всего проекта.

<a id="guardrails-ru"></a>

### 5.5. Гвардрейлы и провенанс

1. Наблюдение побеждает домысел: у каждого заявления назван источник, а пробел в каноне открывает
   ровно три двери — найти ответ в существующем источнике истины, спросить владельца, выдумать
   правдоподобное. Третья дверь закрыта.
2. ИИ-текст в канон-артефактах владельца несёт пометки провенанса `[AI]…[/AI]`; пометку снимает
   только слово владельца. Опциональные машинные инструменты (гейт провенанса, линтер канона)
   поставляются модулями и подключаются по запросу.
3. Страж текстового правила работает с шумом ~10 ложных срабатываний на 1 настоящее; исключения
   явные, с причиной в строке. Ложный маркер `[TESTED]` судья считает фродом.

### 5.6. Свежий контекст

1. При входе `$resume` читает документы ядра и перечисляет зарегистрированные направления. Карты проекта и заметки по направлениям дают сведения для конкретной задачи.
2. Для точечного освежения агент называет правила, которые нужны для текущего решения, и читает соответствующие разделы. Он сохраняет список прочитанного и цитирует относящуюся к задаче строку.
3. В Codex первое измеренное достижение 75 % выключает автоматическое освежение в текущем чате. Явные команды владельца действуют. У следующего чата свои показания окна.
4. По зарегистрированному направлению агент читает заметку перед связанной операцией и дополняет её новыми сведениями перед обычной эстафетой.

## 6. Обновление, форк, удаление

### 6.1. Основные положения

1. В развёрнутом проекте скажите агенту: *«Обнови KAIF до последней стабильной версии»*. Установщик использует файлы конкретного выпуска и записывает, какие файлы заменил, добавил, сохранил и объединил.
2. Для рабочего проекта сначала выполните репетицию на копии. При обновлении оригинала используйте комплект, проверенный на репетиции. Передайте её квитанцию, если агент о ней попросит.
3. Обновление сохраняет документы проекта и совместимые местные настройки. При конфликте правил агент показывает все спорные места в одном согласовании. В каждом случае он объясняет, как проект работает сейчас, что предлагает выпуск и какой результат даст каждый выбор. Вы решаете, какое правило будет действовать.
4. Агент оставляет отмеченные конфликты открытыми в `KAIF_UPDATE_TASK.md`. После записи и применения ваших решений команда `update-verify` завершает проверку, сохраняет квитанцию и удаляет временные файлы установки.
5. При обновлении с 2.9 старое задание может назвать перенесённые навыки удалёнными. Сверьте список в `.kaif/skills-canonical/` и дайте новому ядру закончить перенос перед правкой ссылок. Проверенный реестр сохраняет список зеркал после очистки.

### 6.2. Ручки

Механические ручки, которые ставятся в `package.json`, собраны в Таблице 4. Форк, переключение
origin и удаление делают свои навыки — попросите их у агента.

Таблица 4 — Ручки `npm run kaif:*`

| Команда | Что делает |
|---------|------------|
| `npm run kaif:version` | Показать версию развёрнутого KAIF (из `.kaif/kaif.json`). |
| `npm run kaif:check` | Сверить развёртывание с манифестом — работает и после самоочистки. |
| `npm run kaif:update` | Механическое уважительное обновление из origin (раздел 6.1). |

### 6.3. Обновление старых развёртываний

Для развёртывания старше 1.5 положите свежий файл `KAIF.md` в корень проекта и попросите агента обновить KAIF. Если доступен комплект установленной версии, передайте его установщику. Он сравнит прежние шаблоны, текущие файлы и новый комплект. Файлы без доступного исходного шаблона сохраняются как местные, а установщик называет этот маршрут в выводе.

## 7. Сферы, агентские системы, языки

### 7.1. Сферы

Сфера разворачивается в `.kaif/spheres/` с терминологией домена и его дисциплиной исполнения:
обязательный минимум свидетельств, порядок авторитетов, что значит «проверено наблюдением»,
таблица фродов, по которой охотится судья, и ремесленные рецепты домена. Готовые сферы:
программирование · наука · дизайн · бизнес; новая сфера пишется при развёртывании по
поставляемому шаблону.

### 7.2. Агентские системы

**Codex для VS Code на Windows** является основной системой KAIF 2.11. Codex читает навыки в `.agents/skills/` и вызывает их через `$<имя>`. Для проекта без зарегистрированных направлений установка и обновление добавляют 18 обработчиков. Если доверие на Windows различается для двух написаний одного пути, откройте папку в том написании, которое вы одобрили в Codex.

Установщик также создаёт копии навыков для Claude Code, Kimi Code, Grok Build, Cline и Zoo Code. Для систем, которые читают `AGENTS.md`, предусмотрен общий файл инструкций. Адаптер Kimi Code находится в состоянии WIP, работа над ним приостановлена. Длинный чат Kimi может сжаться до передачи эстафеты.

<a id="lang-ru"></a>

### 7.3. Языки

KAIF поддерживает английскую и русскую локализации. При установке укажите рабочий язык. Языковой пакет переводит документы владельца и добавляет соответствующие фразы вызова навыков.

Остальные восемь пакетов сохраняют состояние переводов версии 2.2. Дополнительный перевод агент может выполнить при адаптации проекта.

## 8. Справочные сведения

### 8.1. Вехи

История в одной таблице; каждое кодовое имя — дисциплина, которую фреймворк выучил. Полные ноты
(с 1.1) живут в [релизах](https://github.com/MikalaiKryvusha/KAIF/releases).

Таблица 5 — Версии

| Версия | Кодовое имя | Дата | Выученная дисциплина |
|--------|-------------|------|----------------------|
| v1.0 | — | 30.06.2026 | Дистилляция: рабочий метод извлечён в одно самораскрывающееся ядро; репозиторий обёрнут собственным фреймворком с первого дня. |
| v1.1 | Structured KAIF | 01.07.2026 | Версионирование `x.y`, набор ключевых документов (видение, план, две карты), директории знаний. |
| v1.2 | Anonymous KAIF | 03.07.2026 | Механический распаковщик, анонимный режим установки, трансляция навыков для не-Claude систем. |
| v1.3 | Slim KAIF | 06.07.2026 | Однофайловый лёгкий вариант (снят в 1.5 в пользу тонкого ядра + офлайн `KAIF-FULL.md`). |
| v1.4 | Savvied KAIF | 08.07.2026 | `EXPERIENCE.md` — греп-дружелюбный журнал уроков; ленивая загрузка контекста; опциональные хуки. |
| v1.5 | Tested KAIF | 17.07.2026 | Тонкая установка, пять агентских систем и десять языков сразу, механические уважительные обновления, `TESTING_FRAMEWORK.md`, вендоренный fable-цикл; полевая сертификация на локальной модели 12B. |
| v1.6 | Homeostatic KAIF | 24.07.2026 | Гвардрейлы для слабых моделей: наблюдение вместо домысла, три двери, судья перед каждым пушем, пометки провенанса `[AI]…[/AI]`. |
| v2.0 | Excellent KAIF | 28.07.2026 | Обновление машинерией, а не разумом: карта модулей, template-vs-disk sha, расписки обновления, записка `KAIF_REFERENCE.md`, постоянный песочный полигон. |
| v2.1 | Strong KAIF | 31.07.2026 | Контур владельца: правило места вопросов с `/owner-reviews`, портрет голоса `/owner-voice`, ремесленные протезы для слабых сессий (`/code-revision`, craft-слоты, `/guarded-loop`), лестница планирования, летопись `PROJECT_HISTORY.md`. |
| v2.2 | Yolden KAIF | 08.08.2026 | Цикл замыкается: интерактивный контур делает вопрос к владельцу рабочим каналом; у пути сигнала «поле → исток» появились пять предписанных шагов; `REQUIREMENTS_FRAMEWORK.md` входит 14-м ключевым документом; перечитывание канона становится проверяемым действием с маркером-свидетельством и опциональным модулем `refresh-hooks`; `/kaif-go` — это слеш-команда «продолжай»: простой способ продолжить работу в текущем чате. |
| v2.3 | Subjected KAIF | 21.08.2026 | Версия, которая весь свой цикл была под наблюдением: тринадцать issues от агентов живых проектов стали её скоупом: она сделана из того, что нашли пользователи. Канон заговорил командами — обязательство несёт команду, нумерованный шаг или чекбокс, а `TESTING_FRAMEWORK.md` пересобран вокруг цепочки тестовых активностей; записанный урок обязан ответить, нельзя ли грабли механизировать вместо того, чтобы их помнить; `update` пишет журнал до первой мутации, а убитый прогон дочиняет `resume`; отказ сети на Windows сообщает об одной ошибке вместо двух; восемь языковых пакетов заморожены с объявленными версией, состоянием и причиной, а `en` и `ru` продолжают вестись. |
| v2.4 | Teamed Up KAIF | 28.08.2026 | Харнесс берёт команду: опциональный навык `/team-deployment` проектирует и разворачивает команду ИИ-агентов — роли, изолированные рабочие места в worktree, сгенерированная Конституция команды, общая доска статусов. Закрытие чата раздвоено на `/end-chat-soft` и `/end-chat-force`, а названное время окончания начинает мягкое закрытие, вместо того чтобы обрывать работу раньше срока. Перед работой агент произносит символ веры и молитву принципов. Интерактивный контур зовёт именованным нейроголосом и рендерит развилки радиокнопками. Вместе с версией едут четыре полевых фикса из отчётов 2.3. |
| v2.5 | Experienced KAIF | 04.09.2026 | Правила переезжают в точку решения: исключение для дефектов KAIF стоит внутри гейта авторизации, инженерную развилку закрывает четвёртая дверь и принудительная строка `FORK:`, каждый страж объявляет угрозу, против которой доказан, защищённый цикл записывает свою границу. Доставка считается одной метрикой владельца в каждом закрытии сессии, у дефектов есть лестница тяжести, у перечитываемого ядра — бюджеты строк. Тикет о KAIF доставляет команда машинерии. Командный навык принимает живую команду, даёт доске четыре состояния и везёт CI вместе с командой. Обновление держит якорный блок целым, печатает вердикты с числами и связывает себя репетицией, пишет пункт `stale-claims` безусловно и сканирует скрипты проекта. Критерий приёмки можно записать на языке владельца четырёхстрочным сценарием — Ситуация · Действие · Результат · Проверка — с опциональным линтером его формы. |
| v2.6 | Mindful KAIF | 06.09.2026 | Агент работает по меркам владельца: вопрос владельцу — приоритет номер один, а его показ — записанный факт; каждый вопрос и вариант — сценарий того, что владелец увидит, на языке заказчика; вектор доставки выводится из реестра систем и не спрашивается; репетиция обновления дошла до bootstrap-маршрута; интерактивный контур входит в поставку — контракт и генератор трёх лиц; свежая реплика записывается, но не ранжируется; «готово» о продакшене — после реального мира владельца; поставка не называет проекты-доноры. |
| v2.7 | Audited KAIF | 18.09.2026 | Записи агента становятся проверяемыми: слово владельца цитируется, слово агента подписывается; вопрос владельцу задаётся после поиска по его прежним ответам; «тест» — это функциональный прогон, и каждый прогон оставляет отчёт; текст владельца пишется по портрету его голоса; страница владельца сохраняет его ответ; ложь исправляется там, где оставлена; урок, повторившийся дважды, краснеет; бюджет документов, которые агент перечитывает в начале сессии, считается по строкам, которые написал сам проект. |
| v2.8 | Noble KAIF | 26.09.2026 | KAIF становится легче и слышит владельца: агент отвечает на слово владельца, пока работает, и работает дальше; отвеченные решения владельца идут раньше плана; страница вопросов владельца записывает ответы по одному; обновление ничего не теряет молча; сканеры видят проект так, как его видит git; канон держит каждое правило, истории правил переехали в пояснительную записку `KAIF_REFERENCE.md`; баг-репорт тестировщика получил обязательную форму, и «не воспроизвелось» пишется только после охоты за шагами. |
| v2.9 | Distilled KAIF | 16.10.2026 | Поставка новой версии подключается и принимается сразу: задания установки и обновления сами подключают напоминания, правила новой версии принимаются без интервью; на сообщение владельца, написанное посреди работы, агент сразу отвечает в чате и продолжает начатую работу. Обновление называет места проекта, которые ссылаются на удалённые навыки и хуки, обновляет указатели других агентских систем и при обновлении через несколько версий помечает собственные правки проекта. Страница вопросов ведёт себя так, как ждёт владелец; вопрос владельцу короткий; на вопрос под словом `resume` агент отвечает и работу сверх ответа не начинает; линтер авторства не уносит личные файлы владельца в общий коммит; для git одна команда делает одно действие. |
| v2.10 | Confronted KAIF | 05.12.2026 | Codex для VS Code на Windows, передача работы между чатами по замеру окна, знания по направлениям и согласование конфликтующих местных правил. |
| v2.11 | KAIF 2.11 | 10.12.2026 | Тихие тестовые напоминания Codex, настройки субагентов, общий автономный цикл, навыки консолидации знаний и чистого русского языка. |

### 8.2. Структура репозитория

```
KAIF.md                               ⭐ тонкая точка входа (бутстрап + встроенный загрузчик), генерируется
KAIF_REFERENCE.md                     полная пояснительная записка (генерируется из framework/KAIF_REFERENCE.md)
README.md                             это руководство (EN+RU)
README.pdf                            его отрендеренная копия
LICENSE                               MIT
KAIF.jpg                              логотип
framework/                            канонические универсальные шаблоны (полезная нагрузка)
  _intro.md                           нарратив полного ядра
  installer/                          KAIF-CORE.mjs (машинерия) · KAIF-LOADER.mjs · нарратив тонкого ядра
  skills/                             40 шаблонов навыков (по директории на навык)
  spheres/                            библиотеки сфер: programming · science · design · business · _template · _index
  adapters/                           11 адаптеров агентских систем (шесть целевых для навыков + фолбэки и архивные)
  templates/_owner-voice-template.md  скелет портрета голоса владельца (едет в .kaif/)
  templates/languages/                9 языковых пакетов (документы владельца + алиасы навыков; английский — исходник)
  tools/                              10 опциональных tool-модулей: гейт провенанса и девять линтеров (канон, требования,
                                      стражи, сценарии, ранжирование, авторство, отчёты прогона, голос, опыт) + генератор контура contour/
  hooks/                              модуль refresh-hooks (10 проектных скриптов + диспетчер и голосовой хук Kimi + образцы конфигов → .kaif/hooks/)
  readmes/                            7 README директорий
  AGENT_GUIDE.md … KAIF_REFERENCE.md  шаблоны четырнадцати ключевых документов
dist/                                 генерируемая поставка (руками не правится)
  KAIF.md                             тонкая точка входа
  KAIF-CORE.mjs                       установочная машинерия
  KAIF-CORE-BUNDLE.md                 бандл полезной нагрузки (файловые блоки)
  kaif-manifest.json                  sha256-манифест
  KAIF-FULL.md                        офлайн самодостаточное ядро
  kaif-module-map.json                карта модулей (заголовки → модули)
assets/                               генерируемые схемы README (3 × light/dark × EN/RU)
tools/                                build-framework.mjs · check-framework.mjs · sandbox-suite.mjs (полигон)
                                      · module-map-lib.mjs · build-diagrams.mjs · readme-pdf.mjs · commit.mjs · kaif.mjs
AGENT_GUIDE.md · STATUS.md · …        обвязка для dogfooding: фреймворк, применённый к самому себе
plans/ ideas/ bugs/ researches/       директории знаний обвязки
interviews/ homeworks/ reports/       (в каждой свой README)
```

### 8.3. Этот репозиторий фрактален

Этот репозиторий и есть фреймворк, и он же обёрнут фреймворком — он применяет себя к себе. В корне
живут рабочие `AGENT_GUIDE.md`, `STATUS.md`, `.claude/skills/` и директории знаний, по которым
идёт разработка самого фреймворка. Развёртывание в другой проект начинается только с
`KAIF.md` — не с файлов обвязки этого репозитория. Всё нужное развёртыванию машинерия берёт из
`dist/`, который генерируется из `framework/` командой `node tools/build-framework.mjs`;
сгенерированные артефакты руками не правятся.

### 8.4. Ограничения текущей версии

1. Приёмка версии проходит в Codex для VS Code на Windows. Адаптер Kimi Code находится в состоянии WIP. Новый чат VS Code открывает пользователь.
2. Расположение навыков и состав подключаемых хуков зависят от агентской системы. События и команды подключения описаны в [руководстве по хукам](framework/hooks/README.md).
3. Песочный полигон (28 сводов) проверяет установку, обновление и машинерию поставки. Работу хуков в чате проверяют в доверенном треде Codex.
4. KAIF поддерживает английскую и русскую локализации. Остальные пакеты содержат ранее опубликованные переводы и фразы вызова навыков.
5. В поставке 14 документов + 7 README + 40 навыков + 1 распаковщик = 62 встроенных файлов;
   205 блоков бандла; 845 модулей.

## Лицензия

[MIT](LICENSE) — © 2026 **Mikalai Kryvusha** aka **KOT KRINIK** · Николай Кривуша aka Кот Криник.
Навыки дисциплины исполнения (`fable-*`) вендорены из
[fable-method](https://github.com/Sahir619/fable-method) © Sahir619, MIT.

Используйте, копируйте, меняйте, поставляйте — в том числе на проекте самого фреймворка.
