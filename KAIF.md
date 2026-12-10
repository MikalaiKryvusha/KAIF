<!-- GENERATED FILE — do not edit by hand. Built from framework/installer/_thin-intro.md by tools/build-framework.mjs. Edit the source and re-run the tool. -->
# KAIF — Krinik AI Framework · the entry point · v2.11-rc2

> **You are reading an installer bootstrap.** KAIF is a context-resilient, autonomy-disciplined
> operating framework for the human–AI tandem: externalized memory, accumulated knowledge, bounded
> autonomy, execution discipline (the fable loop), all as files an agent reads. This document does NOT
> carry the framework — it fetches the **installer machinery** from the origin repository, which then
> deploys KAIF into your project mechanically, leaving the AI agent only one short adaptation task.
>
> **Author:** Mikalai Kryvusha aka **KOT KRINIK** · **License:** MIT ·
> **Repo:** https://github.com/MikalaiKryvusha/KAIF
> 🌐 Installing needs the network (it fetches from the repo). Fully offline? Use the `KAIF-FULL.md`
> asset attached to every release — the classic self-contained core.
> 🗑️ **This file is transient:** the deployment SELF-DELETES it (and the loader) when the final
> verification passes — seeing `KAIF.md` disappear from your tree afterwards is expected, not a loss.

---

## 1. For the human (owner) — quick start

1. Put this `KAIF.md` in your project root.
2. Tell your agent: *"Read KAIF.md and unpack the KAIF framework into this project."*
   Add, if you wish:
   - **Working language** (default English): *"Working language: Russian."* — owner-facing docs come
     out in your language; agent-internal docs stay English (LLMs read it best).
3. The machinery deploys everything (docs, skills for **six agent systems at once** — Claude Code,
   Codex, Kimi Code, Grok Build, Cline, Zoo Code — plus a universal `AGENTS.md`), then your agent performs one
   final adaptation pass (understanding your project) and self-cleans the installer.

**`GOAL.md` — write it first if you can**: your one-paragraph vision (what you want, for whom). The
agent orients the whole deployment around it; a template is seeded if it's missing.

<sub>Deploying without any tie to the origin: add `--mode anonymous` to the loader call in step 3. No
origin tracking, no author references — and no network updates afterwards.</sub>

## 2. For the AI agent — the bootstrap (three steps, each with a checkpoint)

Your ENTIRE job before the machinery takes over is the three steps below. After each step print its
`KAIF-BOOT:` checkpoint line **verbatim** — a bootstrap report without all three lines is incomplete.
Do not paraphrase the loader, do not improvise paths, do not skip a checkpoint.

**Step 1 — Node.js.** Run `node -v`. If Node ≥18 is present, print: `KAIF-BOOT: node <version>`.
If absent: do NOT install silently — ask the owner for consent, then install via the platform's package
manager (`winget install OpenJS.NodeJS.LTS` / `brew install node` / `sudo apt install nodejs npm`) or
point them to https://nodejs.org. Re-run `node -v`, then print the checkpoint.

**Step 2 — the loader.** Create the file `KAIF-LOADER.mjs` in the project root with EXACTLY the
content of the `FILE:` block below (verbatim — the label is law). Then print:
`KAIF-BOOT: loader written`.

**Step 3 — hand over.** Run (substituting the owner's parameters; omit what they didn't set):

```bash
node KAIF-LOADER.mjs --lang <code> --source https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/v2.11-rc2/dist
```

The loader fetches the machinery from the origin (sha256-verified), and the machinery deploys KAIF
mechanically. On exit code 0 print: `KAIF-BOOT: loader exit 0`. On failure: show the error, fix the
environment (network? Node version?), retry; after 3 failed attempts stop and hand back to the owner.
NEVER bypass the checksum gate. If you see `sha256 mismatch` on `--channel main` (a dev-only channel:
the raw CDN caches files independently and can serve a temporarily skewed set right after a push),
follow the error's hint — retry later or pin `--source` to a full commit SHA. The default release
channel is immutable and has no such skew.

**Then — your one cognitive task.** The machinery leaves `KAIF_ADAPTATION_TASK.md` in the root: a short
checklist (study the project, fill what only understanding can fill) where every item carries a forced
`KAIF-ADAPT:` checkpoint. Work it, then run `node .kaif/kaif-core.mjs verify-final` — it verifies the
checkpoints mechanically and self-cleans the installer (including this file). Commit `chore: deploy KAIF`.

> **FILE: `KAIF-LOADER.mjs`** — project root — write this ONE file verbatim, then run it (removed again by verify-final)

``````js
#!/usr/bin/env node
// KAIF-LOADER.mjs — the minimal KAIF bootstrap loader (thin-install architecture; version-neutral:
// the version being installed comes from the fetched kaif-manifest.json, never from this header).
// The AI agent writes THIS one small file verbatim from the thin KAIF.md and runs it.
// The loader fetches the heavy installer machinery from the KAIF origin repository,
// verifies it against the published manifest (sha256), and hands over to it.
// Zero dependencies: bare Node ≥18 (global fetch).
//
// Usage:
//   node KAIF-LOADER.mjs [--lang <code>] [--mode standard|anonymous] [--agents <list>]
//                        [--channel release|main] [--source <dir-or-url>] [--force]
//                        [--baseline <dir-or-url>] [--rehearsal <receipt>]
//
//   --channel release  (default) fetch the latest published release assets (version-pinned set)
//   --channel main     fetch from the repo's main branch (dist/) — for development
//   --source <x>       explicit override: a local directory or URL base holding the three
//                      artifacts (kaif-manifest.json, KAIF-CORE.mjs, KAIF-CORE-BUNDLE.md)
//
// All other flags are passed through to KAIF-CORE.mjs install — and VALIDATED here first (below).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const ORIGIN = 'https://github.com/MikalaiKryvusha/KAIF';
const SOURCES = {
  release: `${ORIGIN}/releases/latest/download`,
  main: 'https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/main/dist',
};
const ARTIFACTS = ['KAIF-CORE.mjs', 'KAIF-CORE-BUNDLE.md'];
const INSTALL_DIR = '.kaif/install';
const CORE_DEST = '.kaif/kaif-core.mjs'; // the core lives on after install (kaif:* handles)

const args = process.argv.slice(2);
const val = (f) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : null; };

const log = (s) => console.log(s);
const die = (s) => { console.error('✖ KAIF-LOADER: ' + s); process.exit(1); };
// Refusals that fire once the network flow has started must NOT process.exit(): live undici
// handles at exit trip a libuv assertion on win32 and dress one failure as two (issue #10).
// They print the same message and unwind via a sentinel; the loop then drains naturally.
const dieSoft = (s) => { console.error('✖ KAIF-LOADER: ' + s); const e = new Error(s); e.kaifDie = true; throw e; };

// The flags this loader hands to `install` — a MIRROR of the core's COMMANDS.install.flags minus
// --bundle, which the loader supplies itself (check-framework keeps the pair equal on every build;
// `true` = the flag takes a value). Validated HERE, before any download (2.6; origin issue #42,
// three field trees in one day): an unknown flag used to be refused by the core only AFTER the
// loader had already swapped .kaif/kaif-core.mjs — the tree was left with a new core under the old
// marker, and the reader of the canon had to reason about whether it was safe to re-run.
const INSTALL_FLAGS = { '--lang': true, '--mode': true, '--agents': true, '--baseline': true, '--force': false, '--rehearsal': true };
const LOADER_FLAGS = { '--channel': true, '--source': true };
{
  const errs = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!a.startsWith('-')) { errs.push(`unexpected argument: "${a}"`); continue; }
    const spec = a in INSTALL_FLAGS ? INSTALL_FLAGS : a in LOADER_FLAGS ? LOADER_FLAGS : null;
    if (!spec) { errs.push(`unknown flag: ${a}`); continue; }
    if (spec[a]) { if (!args[i + 1] || args[i + 1].startsWith('-')) errs.push(`flag ${a} needs a value`); else i++; }
  }
  if (errs.length) die(`${errs.join('; ')} — refusing BEFORE any download: nothing was fetched, nothing was written. Known flags: ${[...Object.keys(LOADER_FLAGS), ...Object.keys(INSTALL_FLAGS)].join(' ')}`);
}

// A mistyped channel VALUE must refuse, not silently become "release" (bug 99.3 — the same
// bug-33 class one level below the flag whitelist, mirroring the core's own cmdUpdate check:
// the silent fallback served releases/latest to a user who asked for an unknown channel, and
// the only trace was a "machinery <version> verified" line easy to miss mid-output).
const chan = (val('--channel') || 'release').toLowerCase();
if (!(chan in SOURCES)) die(`unknown channel: ${chan} — known: ${Object.keys(SOURCES).join(' | ')}`);
const SOURCE = val('--source') || SOURCES[chan];
const isLocal = !/^https?:\/\//.test(SOURCE);
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

// Fetch one artifact from the source (URL or local directory) as a Buffer.
async function fetchOne(name) {
  if (isLocal) {
    const p = join(SOURCE, name);
    if (!existsSync(p)) dieSoft(`not found in --source: ${p}`);
    return readFileSync(p);
  }
  const url = `${SOURCE}/${name}`;
  let res;
  try { res = await fetch(url, { redirect: 'follow' }); }
  catch (err) {   // no-network/DNS failure: one refusal, not a raw stack (same issue #10 class)
    dieSoft(`download failed (${(err && err.cause && err.cause.code) || (err && err.message) || 'network error'}) — ${url}`);
  }
  if (!res.ok) {
    try { await res.body?.cancel(); } catch { /* draining a dead response is best-effort */ }
    dieSoft(`download failed (${res.status}) — ${url}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

// ---------------------------------------------------------------------------- main
try {
  log(`KAIF-LOADER: fetching installer from ${SOURCE}`);
  const manifest = JSON.parse((await fetchOne('kaif-manifest.json')).toString('utf8').replace(/^\uFEFF/, ''));
  mkdirSync(INSTALL_DIR, { recursive: true });

  const fetched = [];
  for (const name of ARTIFACTS) {
    const buf = await fetchOne(name);
    const want = manifest.sha256 && manifest.sha256[name];
    if (!want) dieSoft(`manifest carries no sha256 for ${name}`);
    const got = sha256(buf);
    if (got !== want) dieSoft(`sha256 mismatch for ${name}: expected ${want}, got ${got} — refusing to run it.\n` +
      `  Most likely cause on --channel main: the GitHub raw CDN caches files independently, so right after\n` +
      `  a push the set can be temporarily skewed (bug 04). FIX: retry in a few minutes, or pin an immutable\n` +
      `  source to a commit:  node KAIF-LOADER.mjs --source ${SOURCES.main.replace('/main/', '/<full-commit-sha>/')} [your flags]\n` +
      `  NEVER bypass the checksum — this gate is what keeps a broken set from being installed.`);
    fetched.push([name, buf]);
  }
  // 2.8 (court UP6b, C3): a named --rehearsal receipt is judged BEFORE anything is written — the core used to refuse it only after this
  // loader had swapped .kaif/kaif-core.mjs, leaving a new core under the old marker (the class the flag whitelist above closes). The
  // same three rules as the core's: it exists and is JSON; it rehearsed THIS interval (the deployed marker's version → this manifest's);
  // a receipt SIGNED by a core must be signed by the core just downloaded (an unsigned one passes — the core warns).
  const rehearsal = val('--rehearsal');
  if (rehearsal) {
    let rc = null;
    try { rc = JSON.parse(readFileSync(rehearsal, 'utf8').replace(/^\uFEFF/, '')); } catch { dieSoft(`--rehearsal ${rehearsal}: no such readable JSON receipt — nothing was written`); }
    let from = null;
    try { from = JSON.parse(readFileSync('.kaif/kaif.json', 'utf8').replace(/^\uFEFF/, '')).version; } catch { /* no deployment: the core refuses the flag itself */ }
    if (from && (String(rc.from) !== String(from) || String(rc.to) !== String(manifest.version)))
      dieSoft(`--rehearsal ${rehearsal}: it rehearsed ${rc.from} → ${rc.to}, and this run is ${from} → ${manifest.version} — nothing was written`);
    const core = fetched.find(([n]) => n === 'KAIF-CORE.mjs');
    const coreSig = core ? createHash('sha256').update(core[1].toString('utf8').replace(/\r\n/g, '\n'), 'utf8').digest('hex') : null;
    if (rc.core && coreSig && rc.core !== coreSig)
      dieSoft(`--rehearsal ${rehearsal}: written by another core (${String(rc.core).slice(0, 12)}…, this core ${coreSig.slice(0, 12)}…) — re-run the rehearsal with this core; nothing was written`);
  }
  for (const [name, buf] of fetched) {
    const dest = name === 'KAIF-CORE.mjs' ? CORE_DEST : join(INSTALL_DIR, name);
    writeFileSync(dest, buf);
    log(`+ ${dest} (${buf.length} bytes, sha256 ok)`);
  }
  log(`KAIF-LOADER: machinery ${manifest.version} verified — handing over to KAIF-CORE`);
} catch (e) {
  if (!(e && e.kaifDie)) throw e;   // real bugs keep their stack — only the soft-die sentinel is expected
  process.exitCode = 1;             // message already printed; the loop drains and the process ends red
}

if (!process.exitCode) {
  // Hand over: core does everything else. Pass through the install parameters.
  // The hard exit here is safe: spawnSync blocks far past the fetch sockets' unref.
  const passthrough = args.filter((a, i) =>
    !['--channel', '--source'].includes(a) && !['--channel', '--source'].includes(args[i - 1]));
  const r = spawnSync(process.execPath, [CORE_DEST, 'install', '--bundle', join(INSTALL_DIR, 'KAIF-CORE-BUNDLE.md'), ...passthrough],
    { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}
``````


## 3. What gets deployed (so you know what "done" looks like)

```
<project root>/
├── AGENT_GUIDE.md · PHILOSOPHY.md · BUG_FIXING_FRAMEWORK.md · TESTING_FRAMEWORK.md
├── REQUIREMENTS_FRAMEWORK.md · GOAL.md · STATUS.md · PROJECT_HISTORY.md
├── EXPERIENCE.md · MASTER_PLAN.md · the two project maps · KAIF_FRAMEWORK.md (last)
├── plans/ ideas/ bugs/ researches/ interviews/ homeworks/ reports/   (each with its README)
├── .kaif/skills-canonical/  (the single canonical skill set)
├── .claude/skills/  .kimi-code/skills/  .agents/skills/  .grok/skills/  .cline/skills/  .roo/commands/
├── AGENTS.md · CLAUDE.md · .clinerules/ · .roo/rules/          (context pointers)
└── .kaif/  (kaif.json marker · kaif-core.mjs — backs the kaif:* npm handles · spheres/ ·
             KAIF_REFERENCE.md — the reference)
```

The framework then runs on its skills: `/resume`, `/pause`, the autonomous loops, `/report-bug`,
`/propose-idea`, `/interview`, the fable family (`/fable-method`, `/fable-loop`, `/fable-judge`,
`/fable-domain`), the lifecycle (`/kaif-version`, `/kaif-update`, `/kaif-fork`, `/kaif-remove`), and more.

---

MIT License — © 2026 **Mikalai Kryvusha (KOT KRINIK)**. The execution-discipline skills (`fable-*`) are
vendored from [fable-method](https://github.com/Sahir619/fable-method) © Sahir619, MIT.
v2.11-rc2 · released 2026-12-10 · origin https://github.com/MikalaiKryvusha/KAIF
