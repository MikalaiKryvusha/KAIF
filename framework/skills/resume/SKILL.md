---
name: resume
description: Resume work where the last session left off — read the key project documents, decide the single most important thing to do now, announce it — then do what the owner wrote under the word (a question is answered, not followed by work; a bare "resume" starts the chosen direction). Use when the human says "continue", "let's continue", "what's next", "where did we leave off", "resume", "резюм", "резюме", "pick up where we left off", "продолжи", "продолжим", "что дальше" — and ALWAYS when "resume" (or "резюм") is the FIRST word of the human's message with the task written below it: the skill runs FIRST, in full, then the task (AGENT_GUIDE.md → "A leading skill word is an order").
---

# /resume — pick up where we left off

If the message opens with `resume` or its Russian alias, finish the ritual and announce Step 2 before working on the rest of the message. See `AGENT_GUIDE.md` → "A leading skill word is an order".

## Step 0. The chat's FIRST `/resume` — read the previous chat's farewell

At the first `/resume` of the chat, read `FAREWELL_MESSAGE_FROM_THE_PREVIOUS_CHAT.md` if present. Compare its date with `git log -1 --format=%ci`. If older, say “the farewell predates the last commit — STATUS.md leads” and use `STATUS.md`. Carry fresh “show first / do first” items into Step 2. If the file is absent, continue. The owner may supply it under `resume`.

If refresh hooks are installed, run `node .kaif/hooks/context-window.mjs --alive`. On code 1, start the announcement with the client-specific result and the action named by the command. In Codex this means there is no observed event for the thread yet. Point to Settings → Hooks and verify skills in the client catalog when relevant. In Claude Code report that the project hooks, skills and `CLAUDE.md` were withheld and name the folder-trust action from the output. If hooks cannot capture this chat's farewell, write the closing or reload message into `FAREWELL_MESSAGE_FROM_THE_PREVIOUS_CHAT.md` yourself first, then print it. Code 2 means continue without a hook verdict.

## Step 1. Read ALL the canon documents of the KAIF framework (in parallel)

Read the nine re-read core documents below in full.

- `STATUS.md` — current state, what's in progress, the "where to continue" checklist
- `AGENT_GUIDE.md` — the rules for working on this project (the canon)
- `PHILOSOPHY.md` — how the agent thinks: KISS + Occam and the wider principle set
- `BUG_FIXING_FRAMEWORK.md` — how defects are fixed here
- `TESTING_FRAMEWORK.md` — nothing raw is trusted: the `[NOT-TESTED]`/`[TESTED]` contract
- `REQUIREMENTS_FRAMEWORK.md` — how requirements and acceptance criteria are written and checked
- `GOAL.md` — the owner's vision
- `MASTER_PLAN.md` — the long-term plan and phases
- `PROJECT_STRUCTURE_EXTERNAL_MAP.md` — external map: modules, files, data flow
- **If the project has one:** `HOUSE_RULES.md` — standing rules and routes

Search `EXPERIENCE.md` by the task's tags and read the matching passages. Use the context router for `PROJECT_ARCHITECTURE_INTERNAL_MAP.md`, `KAIF_FRAMEWORK.md`, `PROJECT_HISTORY.md`, open bugs and other detailed references when the task needs them. Keep all nine bullets in this section. `node .kaif/kaif-core.mjs check` names a missing one.

When `.kaif/kaif.json` declares `workAreas`, run `node .kaif/hooks/work-area-knowledge.mjs list` for the index of directions, notes and entry operations. Use the external map to navigate. Read the selected area's notes before its first operation and update the same source during the work.

The full pass IS a context refresh (`AGENT_GUIDE.md` → Context refresh): on completing it, rewrite
`.kaif/refresh-marker.json` (trigger `ritual:/resume`); the Step-2 announcement doubles as the
quote-acceptance when it cites at least one concrete line from the read — quote it.

## Step 1b. Run the owner's queue — a command with an exit condition, not a wish

Run the project's owner queue listing, for example `node tools/review.mjs --queue --list`, before choosing a direction. Read each waiting item's age and visibility. For every `NEVER SHOWN` item, open the page or ask in chat and record `--mark-shown`, or state the reason for leaving it in one line. Correct obsolete statuses. A project without the contour checks the waiting files in `interviews/` by hand, with the same exit condition.

## Step 2. Synthesize — choose the one main thing

Pick a single direction for this session. Priority (descending):

0. **The owner's debt** — decisions awaiting application from Step 1b and bugs the owner flagged.
1. **Open bugs with reproducible symptoms** from `STATUS.md`, using `BUG_FIXING_FRAMEWORK.md`.
2. **The fresh farewell's explicit next task**, or the next item from the `STATUS.md` "where to continue" checklist.
3. **Next phase from `MASTER_PLAN.md`** — if the checklist is empty/done.

Before starting, **say the creed and the prayer aloud in the chat** (`AGENT_GUIDE.md`, the blocks
between `KAIF:CREED` / `KAIF:PRAYER` markers — in full, no paraphrase), then **tell the human in
one paragraph**: what you read and the current status; what you picked as the main thing and why;
what you're about to do right now.

**The owner's message sets the scope**. Read what the owner wrote under the word, then:

- **a question** ("how much is left?", "where are we?", "what is X?") → answer it in the announcement and END the turn:
  the direction you picked is OFFERED as the next step, never taken — no work was asked for;
- **a task** → that task is the session's work; your pick from the list above is named in one line;
- **nothing under the word** (a bare `resume`) → the direction you picked: wait for confirmation only if it is
  **destructive** or **large and non-obvious**; otherwise start right after the short announcement.

## Step 3. Work

Use the context router for the task, verify the environment against the project rules, follow `AGENT_GUIDE.md`, share short progress updates and record bug work in `bugs/`.
