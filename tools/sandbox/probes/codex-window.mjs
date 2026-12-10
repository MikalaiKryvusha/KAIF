// Exercise the public hook commands in a disposable deployment with two threads.
import assert from 'node:assert/strict';
import { execFile, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { appendFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const scripts = resolve(process.argv[2] || 'framework/hooks');
const root = mkdtempSync(join(tmpdir(), 'kaif-codex-window-'));
let id = randomUUID();
const other = randomUUID();
const dir = join(root, 'sessions', '2026', '12', '05');
let path = join(dir, 'rollout-probe-' + id + '.jsonl');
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
const refresh = (name, script, extra = {}) => run(script, [], {
  session_id: id, cwd: root, transcript_path: path, hook_event_name: name, ...extra,
}).stdout;
const timer = () => refresh('UserPromptSubmit', 'prompt-refresh-timer.mjs');
function nextThread() {
  id = randomUUID();
  env.CODEX_THREAD_ID = id;
  path = join(dir, 'rollout-probe-' + id + '.jsonl');
  put({ type: 'session_meta', payload: { id } });
}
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
  const launcher = spawnSync(process.execPath, [
    '-e', 'import(require("node:url").pathToFileURL(process.argv[1]).href)', join(scripts, 'codex-context.mjs'),
  ], {
    cwd: root, env, encoding: 'utf8',
    input: JSON.stringify({ session_id: id, cwd: root, transcript_path: path, hook_event_name: 'UserPromptSubmit' }),
  });
  assert.equal(launcher.status, 0, launcher.stderr);
  assert.equal(manual('--alive').status, 0);
  sample(74999, 100000);
  assert.match(timer(), /no refresh witness/);
  assert.deepEqual(event('PostToolUse'), {});
  sample(75000, 100000);
  assert.equal(timer(), '', 'timer sees the actual crossing before the sibling context hook runs');
  assert.match(event('PostToolUse').hookSpecificOutput.additionalContext, /warning/);
  put({ type: 'compacted', payload: {} });
  assert.match(event('PostToolUse').systemMessage, /control failed/);
  assert.equal(timer(), '', 'the first crossing is remembered after the sample disappears');
  assert.equal(refresh('SessionStart', 'session-start-refresh.mjs', { source: 'compact' }), '');
  assert.equal(run('codex-context.mjs', ['--refresh-due']).status, 1);
  const next = spawnSync(process.execPath, [join(scripts, 'prompt-refresh-timer.mjs')], {
    cwd: root, env: { ...env, CODEX_THREAD_ID: other }, encoding: 'utf8',
    input: JSON.stringify({ session_id: other, cwd: root, hook_event_name: 'UserPromptSubmit' }),
  });
  assert.match(next.stdout, /no refresh witness/, 'a fresh thread gets its own refresh order');
  for (const win of [828400, 258401]) {
    nextThread();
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
    assert.match(event('PostToolUse').systemMessage, /control failed/);
  }
  nextThread();
  sample(86000, 100000);
  assert.match(event('PostToolUse').hookSpecificOutput.additionalContext, /end-chat-soft/);
  const command = command => event('PreToolUse', { tool_name: 'PowerShell', tool_input: { command } });
  assert.equal(command('npm run test:core').hookSpecificOutput.permissionDecision, 'deny');
  assert.deepEqual(command('node .kaif/hooks/codex-context.mjs --begin-handoff'), {});
  assert.deepEqual(command('Get-Content STATUS.md'), {});
  put({ type: 'event_msg', payload: { type: 'context_compacted' } });
  sample(28000, 100000);
  const pending = { debt: { 'app.mjs': { kind: 'code', at: '2026-12-05T00:00:00.000Z' } } };
  writeFileSync(join(root, '.kaif', 'test-debt.json'), JSON.stringify(pending));
  assert.equal(refresh('Stop', 'test-after-code.mjs'), '', 'sibling Stop preserves the debt as soon as the transcript records compaction');
  assert.match(event('PostToolUse').systemMessage, /control failed/);
  assert.equal(event('Stop').continue, false);
  assert.equal(run('codex-context.mjs', ['--measure-force']).status, 2);
  nextThread();
  assert.deepEqual(event('PreCompact', { trigger: 'manual' }), {});
  assert.equal(event('PreCompact', { trigger: 'auto' }).continue, false);
  assert.equal(event('PreCompact', { trigger: 'auto' }).continue, false, 'every automatic retry is vetoed');
  assert.match(event('UserPromptSubmit', { prompt: 'Continue' }).reason, /control failed/);
  assert.equal(event('Stop').continue, false);
  nextThread();
  writeFileSync(join(root, '.kaif', 'codex-runtime', id), 'This path cannot store diagnostics');
  assert.equal(event('PreCompact', { trigger: 'auto' }).continue, false, 'a diagnostic write failure must preserve the veto');
  nextThread();
  sample(86000, 100000);
  assert.match(event('PostToolUse', { model: 'short-window' }).hookSpecificOutput.additionalContext, /end-chat-soft/);
  sample(86000, 200000);
  assert.deepEqual(event('PostToolUse', { model: 'long-window' }), {});
  assert.equal(run('codex-context.mjs', ['--measure-force']).status, 1, 'a larger model window is not a compaction');
  assert.match(event('Stop').reason, /end-chat-soft/);
  nextThread();
  sample(80000, 100000);
  const prompt = { session_id: id, cwd: root, transcript_path: path, hook_event_name: 'PostToolUse' };
  const overlap = await Promise.all([0, 1].map(() => new Promise((ok, fail) => {
    const child = execFile(process.execPath, [join(scripts, 'codex-context.mjs')], { cwd: root, env }, (err, stdout) => err ? fail(err) : ok(stdout));
    child.stdin.end(JSON.stringify(prompt));
  })));
  assert.equal(overlap.filter(s => s.includes('logical cut')).length, 1);
  nextThread();
  loop('--loop-on');
  assert.equal(event('Stop').decision, 'block');
  event('Interrupt');
  sample(95000, 100000);
  assert.equal(event('Stop').continue, false);
  assert.ok(event('UserPromptSubmit', { prompt: 'resume' }).hookSpecificOutput);
  assert.match(event('Stop').reason, /end-chat-force/);
  event('UserPromptSubmit', { prompt: 'stop' });
  assert.equal(event('Stop').continue, false);
  loop('--loop-on');
  loop('--loop-off');
  assert.match(event('Stop').reason, /end-chat-force/, 'disarming the loop does not cancel measured closure');
  nextThread();
  const status = join(root, 'STATUS.md'), farewell = join(root, 'FAREWELL_MESSAGE_FROM_THE_PREVIOUS_CHAT.md');
  writeFileSync(status, 'Next step');
  writeFileSync(farewell, 'Prepared farewell');
  const stop = { session_id: id, cwd: root, transcript_path: path, hook_event_name: 'Stop', last_assistant_message: 'Final farewell' };
  const statePath = join(root, '.kaif', 'test-debt.json');
  const debt = { 'src/app.mjs': { kind: 'code', at: '2026-12-05T00:00:00.000Z' } };
  writeFileSync(statePath, JSON.stringify({ debt, lastStop: '' }));
  sample(60000, 100000);
  event('UserPromptSubmit', { prompt: 'stop: wait for me' });
  loop('--loop-off');
  event('UserPromptSubmit', { prompt: '<task-notification>Finished</task-notification>' });
  assert.equal(run('test-after-code.mjs', [], stop).stdout, '', 'the owner stop is kept even with outstanding test debt');
  sample(84000, 100000);
  event('UserPromptSubmit', { prompt: 'Continue the work' });
  assert.equal(run('test-after-code.mjs', [], stop).stdout, '', 'the 2.10 Codex registration is already quiet with no turn_id');
  const post = (turn, command = 'git status', extra = {}) => refresh('PostToolUse', 'test-after-code.mjs', {
    turn_id: turn, tool_name: 'Bash', tool_input: { command }, ...extra,
  });
  const context = (output) => JSON.parse(output || '{}').hookSpecificOutput?.additionalContext;
  const turn = randomUUID();
  assert.match(context(post(turn)), /Not run: src\/app\.mjs/, 'old debt reaches developer context in the first eligible tool');
  assert.equal(post(turn), '', 'a second tool in the same turn stays quiet');
  const otherTurn = randomUUID();
  assert.match(context(post(otherTurn, 'git status', { session_id: other, transcript_path: undefined })), /src\/app\.mjs/,
    'a second thread receives its own reminder');
  assert.equal(post(turn), '', 'a reminder in another thread must not rearm the original turn');
  assert.equal(post(otherTurn, 'git status', { session_id: other, transcript_path: undefined }), '');
  const nextTurn = randomUUID();
  const write = post(nextTurn, undefined, { tool_name: 'apply_patch',
    tool_input: { command: "*** Add File: src/second.mjs\n+console.log(42);" } });
  assert.match(context(write), /2 .*src\/second\.mjs/, 'a new edit still records debt and gives internal context');
  assert.equal(post(nextTurn), '');
  mkdirSync(join(root, 'src'), { recursive: true });
  writeFileSync(join(root, 'src', 'app.mjs'), 'console.log(42);');
  const ran = spawnSync(process.execPath, ['src/app.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(ran.status, 0, ran.stderr);
  assert.equal(ran.stdout.trim(), '42');
  assert.match(context(post(randomUUID(), 'node src/app.mjs')), /run counted for src\/app\.mjs/);
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(statePath, 'utf8')).debt), ['src/second.mjs']);
  writeFileSync(statePath, JSON.stringify({ debt, lastStop: '' }));
  sample(90000, 100000);
  assert.equal(run('test-after-code.mjs', [], stop).stdout, '', 'the first urgent Stop skips the test block before the context hook runs');
  assert.deepEqual(JSON.parse(readFileSync(statePath, 'utf8')), { debt, lastStop: '' }, 'the next thread can still receive the test debt');
  loop('--loop-on');
  assert.equal(run('codex-context.mjs', ['--handoff']).status, 2);
  loop('--begin-handoff');
  assert.equal(run('codex-context.mjs', ['--handoff']).status, 2);
  assert.match(event('Stop').reason, /handover is pending|Expedite/);
  writeFileSync(status, 'Verified next step');
  assert.equal(run('codex-context.mjs', ['--handoff']).status, 2);
  writeFileSync(farewell, 'Current farewell');
  loop('--handoff');
  assert.equal(event('Stop').continue, false);
  assert.equal(run('test-after-code.mjs', [], stop).stdout, '', 'saved handoff wins before farewell capture');
  assert.equal(post(randomUUID()), '', 'a tool after the handoff does not issue another test order');
  assert.equal(run('stop-farewell-capture.mjs', [], stop).status, 0);
  assert.equal(readFileSync(farewell, 'utf8').trim(), stop.last_assistant_message);
  assert.equal(event('Stop').continue, false);
  assert.equal(spawnSync('git', ['init','-q'], {cwd: root}).status, 0);
  utimesSync(status, new Date(0), new Date(0));
  assert.equal(run('stop-status-guard.mjs', [], stop).stdout, '', 'completed handoff also wins over stale STATUS');
  event('UserPromptSubmit', { prompt: 'One short follow-up' });
  assert.equal(event('Stop').continue, false);
  assert.equal(run('test-after-code.mjs', [], stop).stdout, '', 'a short follow-up cannot re-arm Stop in a closed thread');
  const nextStop = { ...stop, session_id: other, transcript_path: undefined };
  const guard = run('stop-status-guard.mjs', [], nextStop);
  assert.match(JSON.parse(guard.stdout).reason, /active task's completion conditions/);
  assert.equal(run('stop-status-guard.mjs', [], nextStop).stdout, '');
  console.log('PASS: thread identity, missing usage, all five boundaries at two window sizes, replay, compaction, continuation, disarm, handover and STATUS reminder.');
} finally { rmSync(root, { recursive: true, force: true }); }
