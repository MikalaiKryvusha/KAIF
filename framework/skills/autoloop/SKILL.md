---
name: autoloop
description: Run approved autonomous backlog work until the queue is empty or until a named time or duration. Use for "work on your own", "grind the backlog", "run until 22:00", "работай сам", "работай до утра" or a related compatibility command. An optional external watchdog recovers from interrupted sessions.
---

# /autoloop — autonomous work

Use one procedure for the whole run. Select an end condition and record it once in the run's handover notes.

| Mode | Entry | End condition |
|---|---|---|
| Queue | `/autoloop`, or the existing `/dayloop` entry | The approved autonomous queue is empty. |
| Timed | `/autoloop` with a time or duration, or `/nightloop` | Reach the named time, or exhaust the approved queue. For `/nightloop` alone use the next 09:00 local time. |

An external watchdog is an option for either mode. Load [watchdog setup](references/watchdog.md) when recovery is requested. The existing `/guarded-loop` entry selects timed mode with recovery and defaults to one hour. All compatibility entries continue in this procedure.

## 🔁 Self-invoke and self-restart (the agent starts itself)

Enter the loop on the owner's instruction or on your own when the project authorizes autonomy, STATUS lists eligible work, no interactive task is active and the needed resources are ready. In Codex enter with `node .kaif/hooks/codex-context.mjs --loop-on` (origin: `framework/hooks/`). Use `--loop-off` at completion, owner stop or before handover. Continue with the next item within the same loop identity and preserve its original bounds.

## The autonomy boundary (hard limit)

Take items the agent can execute and verify with the available harness. Defer a choice about vision or an action that requires the owner, recording it at its durable address. Continue with unblocked items. Retain all authorization boundaries for deployments, releases and external messages.

## Step 0. Setup (once at the start)

1. Read STATUS, the applicable project guidance and the relevant experience. Choose the initial item from the approved queue.
2. Resolve a timed request from the local clock and record the absolute deadline with its offset. If an external watchdog is requested, arm it through the documented local harness and confirm it is active.
3. Start in one thread. Use a short fresh-context brief for a delegate only when the task benefits from one and the owner or project explicitly allows it. Respect the project's concurrent-thread limit. Evidence gatherers return evidence. The main thread writes changes, decides and talks to the owner.

## The cycle (repeat per task)

1. Select the next eligible item and name its acceptance check. Read the relevant plan. For an unplanned heavy item, use `/plan-epic`.
2. Work by `/fable-method`. Use `/fable-loop` for one substantive item only when the deployment permits its orchestration. Build with `<BUILD_COMMAND>` where applicable, run `<TEST_HARNESS>` through the product's normal entry point and read the outcome.
3. Run `/fable-judge` before marking the item done. A refuted result goes back to work. A repeatedly blocked item gets a recorded blocker and the next eligible item can proceed.
4. Save progress and the next action in STATUS. Record knowledge where it lives and say `KNOWLEDGE: <finding and document>` or `KNOWLEDGE: nothing new`. Commit the verified slice with `<COMMIT_COMMAND>`; inspect the exact staged paths. Append a watchdog pulse for completed progress when armed.
5. Give a short factual update and continue. A drive-by idea goes to its appropriate backlog. Record a new owner decision in its document before acting on it. For a switch, save `PARKED:` first.

## Self-pacing (so the loop runs LONG)

Use relevant context for the task. Follow the measured context-window hook and the project's refresh requirements. At closure, preserve the current item, the original deadline and outstanding checks in the handover. While a background operation runs, take an independent step or monitor its result in the current turn. Keep a single thread by default and avoid repeatedly loading unchanged documents.

## When to STOP the loop (and report to the human)

- In a timed run, take a real clock reading. Print `BOUNDARY: now <ISO> · armed until <ISO> · pool <empty | N items>` before closing. Reaching the deadline starts `/end-chat-soft`.
- Finish if the eligible pool is empty, the owner says stop or switches tasks, the measured window calls for handover, or a blocker leaves no eligible work. When a measured closure will continue the run elsewhere, preserve the deadline and the next action.
- Finish to a natural cut, disarm the thread and the watchdog when the run ends, and report completed items and the exact outstanding work.

## Notes

Use the installed project's paths and commands. At the KAIF origin, the watchdog helper lives in `tools/guarded-watchdog.mjs`.
