// Codex hook and manual entry. The rollout identifies the thread and supplies both numbers.
// Codex events: UserPromptSubmit, PostToolUse, Stop, Interrupt.
import { closeSync, createReadStream, existsSync, mkdirSync, openSync, readFileSync, readdirSync, readSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { homedir } from 'node:os';
import { createInterface } from 'node:readline';

const steps = [
  [75, 'Window warning. Continue the current work.'],
  [80, 'Bring the current work to a logical cut.'],
  [85, 'Start $end-chat-soft now.'],
  [90, 'Expedite $end-chat-soft now.'],
  [95, 'Execute $end-chat-force immediately.'],
];
const readJson = p => JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
function rootOf(dir) {
  let d = resolve(dir);
  while (!existsSync(join(d, '.kaif', 'kaif.json'))) {
    const up = dirname(d);
    if (up === d) return null;
    d = up;
  }
  return d;
}

function rolloutFor(id) {
  const dirs = [join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'sessions')];
  while (dirs.length) {
    const dir = dirs.pop();
    if (!existsSync(dir)) continue;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) dirs.push(join(dir, e.name));
      else if (e.isFile() && e.name.startsWith('rollout-') && e.name.endsWith('-' + id + '.jsonl')) return join(dir, e.name);
    }
  }
}

async function measurement(path, id, root) {
  if (!path || !existsSync(path)) return null;
  const stream = createReadStream(path);
  const lines = createInterface({ input: stream, crlfDelay: Infinity });
  let meta;
  try { for await (const line of lines) { meta = JSON.parse(line.replace(/^\uFEFF/, '')); break; } }
  finally { lines.close(); stream.destroy(); }
  if (meta?.type !== 'session_meta' || meta.payload?.id !== id || meta.payload.source?.subagent || meta.payload.source === 'subagent')
    throw new Error('Transcript does not identify this main Codex thread.');
  if (typeof meta.payload.cwd === 'string') {
    const recordedRoot = rootOf(meta.payload.cwd);
    if (!recordedRoot || relative(root, recordedRoot)) throw new Error('Codex thread belongs to a different project.');
  }
  // Only complete records from the tail. A large tool result can temporarily hide the latest sample.
  const fd = openSync(path, 'r');
  let rows;
  try {
    const size = statSync(path).size, start = Math.max(0, size - 4 * 1024 * 1024);
    const buf = Buffer.alloc(size - start);
    const n = readSync(fd, buf, 0, buf.length, start);
    rows = buf.toString('utf8', 0, n).split('\n');
    rows.pop();
    if (start) rows.shift();
  } finally { closeSync(fd); }
  for (const line of rows.reverse()) {
    const r = JSON.parse(line);
    if (r.type === 'compacted' || (r.type === 'event_msg' && r.payload?.type === 'context_compacted')) return null;
    if (r.type !== 'event_msg' || r.payload?.type !== 'token_count') continue;
    const info = r.payload.info, used = info?.last_token_usage?.total_tokens, win = info?.model_context_window;
    if (Number.isSafeInteger(used) && used >= 0 && Number.isSafeInteger(win) && win > 0) return { used, win };
    return null;
  }
  return null;
}

async function main() {
  const mode = process.argv[2];
  const ev = mode ? {} : JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
  const id = ev.session_id || process.env.CODEX_THREAD_ID;
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id || '') || ev.agent_id ||
      (ev.session_id && process.env.CODEX_THREAD_ID && ev.session_id !== process.env.CODEX_THREAD_ID)) return mode ? 2 : 0;
  const root = rootOf(ev.cwd || process.cwd());
  if (!root) return mode ? 2 : 0;
  const dir = join(root, '.kaif', 'codex-runtime', id);
  const loop = join(dir, 'autonomous'), seen = join(dir, 'last-event.json');
  const paused = join(dir, 'paused');
  const handoverFiles = ['STATUS.md', 'FAREWELL_MESSAGE_FROM_THE_PREVIOUS_CHAT.md'];
  const handoverStart = join(dir, 'handover-start.json');
  const stamp = file => statSync(join(root, file), { bigint: true, throwIfNoEntry: false })?.mtimeNs.toString() ?? null;
  if (mode === '--loop-off' || ev.hook_event_name === 'Interrupt' ||
      (ev.hook_event_name === 'UserPromptSubmit' && /^(?:stop|\u0441\u0442\u043e\u043f|\u043f\u0430\u0443\u0437\u0430|\u043e\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u0441\u044c)(?:\s|[.!?,]|$)/iu.test(String(ev.prompt || '').trim()))) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(paused, mode === '--loop-off' ? 'disarmed\n' : 'owner-stop\n');
    rmSync(loop, { force: true }); return 0;
  }
  if (ev.hook_event_name === 'UserPromptSubmit' || mode === '--loop-on') {
    rmSync(paused, { force: true });
  }
  if (ev.hook_event_name === 'UserPromptSubmit' && !/^\s*<(?:task-notification|system-reminder|agent-message)\b/i.test(String(ev.prompt || ''))) {
    rmSync(handoverStart, { force: true });
    rmSync(join(dir, 'handoff'), { force: true });
  }
  if (mode === '--begin-handoff') {
    mkdirSync(dir, { recursive: true });
    if (!existsSync(handoverStart)) writeFileSync(handoverStart, JSON.stringify(handoverFiles.map(stamp)));
    return 0;
  }
  if (mode === '--handoff') {
    if (!existsSync(handoverStart)) throw new Error('Begin this closure with --begin-handoff before writing STATUS and the farewell.');
    const before = readJson(handoverStart);
    for (const [i, file] of handoverFiles.entries()) {
      if (stamp(file) === before[i] || !readFileSync(join(root, file), 'utf8').trim())
        throw new Error('This closure still needs to save ' + file);
    }
    if (existsSync(new URL('./work-area-knowledge.mjs', import.meta.url))) {
      const { pendingKnowledge, deferKnowledge } = await import('./work-area-knowledge.mjs');
      const pending = pendingKnowledge(root, id);
      if (pending.length) {
        if (!process.argv.includes('--defer-knowledge'))
          throw new Error('Resolve the pending work-area knowledge before handoff. For force closure only, record the pending entries from work-area-knowledge.mjs pending in STATUS.md and use --defer-knowledge.');
        deferKnowledge(root, id);
      }
    }
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'handoff'), new Date().toISOString());
    rmSync(loop, { force: true });
    return 0;
  }
  const manualMeasure = mode === '--measure' || mode === '--measure-force';
  if (readJson(join(root, '.kaif', 'kaif.json')).hooks === 'off' && !manualMeasure) return mode ? 1 : 0;
  if (mode === '--alive') {
    console.log(existsSync(seen) ? 'KAIF Codex hook observed in this thread at ' + readJson(seen).at : 'No KAIF Codex hook observed in this thread. Check project Hooks and trust in Codex.');
    return existsSync(seen) ? 0 : 1;
  }
  if (mode === '--loop-on') { mkdirSync(dir, { recursive: true }); writeFileSync(loop, 'active\n'); return 0; }
  const event = ev.hook_event_name;
  if (!mode && existsSync(paused)) { if (event === 'Stop') console.log('{}'); return 0; }
  if (event === 'Stop') {
    const memory = join(root, '.kaif', 'farewell-capture.json');
    if (existsSync(join(dir, 'handoff')) || (existsSync(memory) && readJson(memory).closedSessionIds?.includes(id))) {
      console.log('{}');
      return 0;
    }
  }
  const lock = join(dir, 'lock');
  let acquired = false;
  try {
    if (!mode) {
      if (!['UserPromptSubmit','PostToolUse','PostCompact','Stop'].includes(event)) return 0;
      mkdirSync(dir, { recursive: true });
      for (let i = 0; i < 80; i++) {
        try { mkdirSync(lock); acquired = true; break; }
        catch (e) {
          if (e.code !== 'EEXIST') throw e;
          try { if (Date.now() - statSync(lock).mtimeMs > 30000) rmSync(lock, { recursive: true, force: true }); } catch {}
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
        }
      }
      if (!acquired) return 0;
    }
    const prior = existsSync(seen) ? readJson(seen) : {};
    const path = ev.transcript_path || (prior.path && existsSync(prior.path) ? prior.path : rolloutFor(id));
    const sample = event === 'PostCompact' ? null : await measurement(path, id, root);
    const stage = sample && steps.filter(([p]) => sample.used * 100 >= sample.win * p).at(-1);
    const detail = sample && `KAIF Codex: ${sample.used} / ${sample.win} tokens (${Math.round(100 * sample.used / sample.win)}% used); ${sample.win - sample.used} remaining.`;
    if (manualMeasure) {
      console.log(detail ? detail + (stage ? ' ' + stage[1] : '') : 'Current Codex window measurement unavailable.');
      return !sample ? 2 : stage && stage[0] >= (mode === '--measure-force' ? 95 : 85) ? 0 : 1;
    }
    if (mode) return 2;
    const sameWindow = prior.win === sample?.win && prior.model === (ev.model || prior.model);
    let level = sameWindow ? Math.min(prior.level || 0, stage?.[0] || 0) : 0;
    let msg = '';
    if (stage && stage[0] > level) { level = stage[0]; msg = detail + ' ' + stage[1]; }
    if (event === 'Stop') {
      if (stage && stage[0] >= 85) msg = detail + ' ' + stage[1];
      else if (existsSync(loop)) msg ||= 'Continue the authorized KAIF task from its next executable step. Verify the result. Disarm --loop-off when complete, blocked on the owner, interrupted, or handing over.';
      else { msg = ''; level = Math.min(level, prior.level || 0); }
    }
    const tmp = seen + '.tmp';
    writeFileSync(tmp, JSON.stringify({ at: new Date().toISOString(), path, model: ev.model || prior.model, win: sample?.win, level }));
    renameSync(tmp, seen);
    if (msg) console.log(JSON.stringify(event === 'Stop' ? { decision: 'block', reason: msg } :
      { hookSpecificOutput: { hookEventName: event, additionalContext: msg } }));
    else if (event === 'Stop') console.log('{}');
    return 0;
  } finally { if (acquired) rmSync(lock, { recursive: true, force: true }); }
}
try { process.exitCode = await main(); }
catch (err) { if (process.argv[2]) { console.error(err.message); process.exitCode = 2; } }
