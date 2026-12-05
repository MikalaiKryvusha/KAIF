// Exercise the public hook commands in a disposable deployment with two threads.
import assert from 'node:assert/strict';
import { execFile, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { appendFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const scripts = resolve(process.argv[2] || 'framework/hooks');
const root = mkdtempSync(join(tmpdir(), 'kaif-codex-window-'));
const id = randomUUID(), other = randomUUID();
const dir = join(root, 'sessions', '2026', '12', '05');
const path = join(dir, 'rollout-probe-' + id + '.jsonl');
const env = { ...process.env, CODEX_THREAD_ID: id, CODEX_HOME: root, CLAUDE_CODE_SESSION_ID: '', KIMI_CODE_SESSION_ID: '' };
const put = record => appendFileSync(path, JSON.stringify(record) + '\n');
const sample = (used, win) => put({ type: 'event_msg', payload: { type: 'token_count', info: {
  model_context_window: win, last_token_usage: { total_tokens: used }, total_token_usage: { total_tokens: 10000000 },
} } });
const run = (script, args, data) => spawnSync(process.execPath, [join(scripts, script), ...args], {
  cwd: root, env, input: JSON.stringify(data || {}), encoding: 'utf8',
});
const event = (name, extra) => {
  const result = run('codex-context.mjs', [], { session_id: id, cwd: root, transcript_path: path, hook_event_name: name, ...extra });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout || '{}');
};
const manual = flag => run('context-window.mjs', [flag]);
const loop = flag => assert.equal(run('codex-context.mjs', [flag]).status, 0);
try {
  mkdirSync(dir, { recursive: true });
  mkdirSync(join(root, '.kaif'));
  writeFileSync(join(root, '.kaif', 'kaif.json'), '{}');
  assert.equal(manual('--alive').status, 1);
  assert.equal(manual('--measure').status, 2);
  put({ type: 'session_meta', payload: { id: other } });
  event('UserPromptSubmit');
  assert.equal(manual('--alive').status, 1);
  writeFileSync(path, '');
  put({ type: 'session_meta', payload: { id } });
  event('UserPromptSubmit', { agent_id: 'child' });
  assert.equal(manual('--alive').status, 1);
  event('UserPromptSubmit');
  assert.equal(manual('--alive').status, 0);
  for (const win of [828400, 258401]) {
    for (const [step, action] of [[75,'warning'],[80,'logical cut'],[85,'Start $end-chat-soft'],[90,'Expedite'],[95,'$end-chat-force']]) {
      const threshold = Math.ceil(win * step / 100);
      sample(threshold - 1, win);
      assert.deepEqual(event('PostToolUse'), {});
      sample(threshold, win);
      const measured = manual('--measure');
      assert.equal(measured.status, step >= 85 ? 0 : 1);
      assert.ok(measured.stdout.includes(threshold + ' / ' + win));
      assert.ok(event('PostToolUse').hookSpecificOutput.additionalContext.includes(action));
      assert.deepEqual(event('PostToolUse'), {});
    }
    put({ type: 'compacted', payload: {} });
    assert.equal(manual('--measure').status, 2);
    assert.deepEqual(event('PostToolUse'), {});
  }
  sample(80000, 100000);
  const prompt = { session_id: id, cwd: root, transcript_path: path, hook_event_name: 'PostToolUse' };
  const overlap = await Promise.all([0, 1].map(() => new Promise((ok, fail) => {
    const child = execFile(process.execPath, [join(scripts, 'codex-context.mjs')], { cwd: root, env }, (err, stdout) => err ? fail(err) : ok(stdout));
    child.stdin.end(JSON.stringify(prompt));
  })));
  assert.equal(overlap.filter(s => s.includes('logical cut')).length, 1);
  put({ type: 'compacted', payload: {} });
  loop('--loop-on');
  assert.equal(event('Stop').decision, 'block');
  event('Interrupt');
  sample(95000, 100000);
  assert.deepEqual(event('Stop'), {});
  assert.ok(event('UserPromptSubmit', { prompt: 'resume' }).hookSpecificOutput);
  assert.match(event('Stop').reason, /end-chat-force/);
  event('UserPromptSubmit', { prompt: 'stop' });
  assert.deepEqual(event('Stop'), {});
  loop('--loop-on');
  loop('--loop-off');
  assert.deepEqual(event('Stop'), {});
  const status = join(root, 'STATUS.md'), farewell = join(root, 'FAREWELL_MESSAGE_FROM_THE_PREVIOUS_CHAT.md');
  writeFileSync(status, 'Next step');
  writeFileSync(farewell, 'Prepared farewell');
  loop('--loop-on');
  assert.equal(run('codex-context.mjs', ['--handoff']).status, 2);
  loop('--begin-handoff');
  assert.equal(run('codex-context.mjs', ['--handoff']).status, 2);
  writeFileSync(status, 'Verified next step');
  assert.equal(run('codex-context.mjs', ['--handoff']).status, 2);
  writeFileSync(farewell, 'Current farewell');
  loop('--handoff');
  assert.deepEqual(event('Stop'), {});
  const stop = { session_id: id, cwd: root, hook_event_name: 'Stop', last_assistant_message: 'Final farewell' };
  assert.equal(run('stop-farewell-capture.mjs', [], stop).status, 0);
  assert.equal(readFileSync(farewell, 'utf8').trim(), stop.last_assistant_message);
  assert.deepEqual(event('Stop'), {});
  assert.equal(spawnSync('git', ['init','-q'], {cwd: root}).status, 0);
  utimesSync(status, new Date(0), new Date(0));
  const guard = run('stop-status-guard.mjs', [], stop);
  assert.match(JSON.parse(guard.stdout).reason, /active task's completion conditions/);
  assert.equal(run('stop-status-guard.mjs', [], stop).stdout, '');
  console.log('PASS: thread identity, missing usage, all five boundaries at two window sizes, replay, compaction, continuation, disarm, handover and STATUS reminder.');
} finally { rmSync(root, { recursive: true, force: true }); }
