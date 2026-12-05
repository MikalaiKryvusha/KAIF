#!/usr/bin/env node
// [NOT-TESTED: deployed work-area read, documentation, and handoff, origin #214]
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tempRoot } from '../../lib/temp-root.mjs';

const dist = resolve(process.env.KAIF_DIST || 'dist');
const root = tempRoot('work-area-knowledge');
const sibling = tempRoot('work-area-sibling-runner');
const install = join(root, '.kaif', 'install');
const first = '00000000-0000-4000-8000-000000000001';
const next = '00000000-0000-4000-8000-000000000002';
const marker = join(root, '.kaif', 'kaif.json');
const core = '.kaif/kaif-core.mjs';
const reader = '.kaif/hooks/work-area-knowledge.mjs';
const notes = 'qa/index.md';
const read = path => readFileSync(join(root, path), 'utf8');
const json = path => JSON.parse(read(path));
const write = (path, text) => writeFileSync(join(root, path), text);

function node(args, { input, session = first } = {}) {
  return spawnSync(process.execPath, args, { cwd: root, input, encoding: 'utf8', env: { ...process.env, CODEX_THREAD_ID: session } });
}
function ok(args, options) {
  const result = node(args, options);
  assert.equal(result.status, 0, `${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

mkdirSync(install, { recursive: true });
write('.kaif/install/KAIF-CORE-BUNDLE.md', readFileSync(join(dist, 'KAIF-CORE-BUNDLE.md')));
write(core, readFileSync(join(dist, 'KAIF-CORE.mjs')));
ok([core, 'install', '--agents', 'codex,claude-code']);
ok([core, 'wire-hooks', '--codex']);
ok([core, 'wire-hooks']);
assert(!read('.codex/hooks.json').includes('work-area-knowledge'));
assert(!read('.claude/settings.json').includes('work-area-knowledge'));

const config = json('.kaif/kaif.json');
config.workAreas = {
  qa: { notes, operations: [{ tool: 'Bash', input: 'node run-qa\\.mjs' }, { tool: 'Edit', input: 'qa/runner\\.mjs' }] },
  device: { notes: 'devices/field.md', operations: [{ tool: 'mcp__test__device', input: 'device-42' }] },
};
write('.kaif/kaif.json', JSON.stringify(config));
mkdirSync(join(root, 'qa'));
mkdirSync(join(root, 'devices'));
write(notes, 'Known QA route: use RUN-SMOKE-A. Evidence: prior-run.txt.\n');
write('qa/NOTES.md', 'This adjacent component note must not override its registered index.\n');
write('devices/field.md', 'Known device route: use DEVICE-HELP.\n');
write('run-qa.mjs', "import { appendFileSync } from 'node:fs'; appendFileSync('executed.txt', 'ok\\n');\n");
ok([core, 'wire-hooks', '--codex']);
ok([core, 'wire-hooks']);
const wired = read('.codex/hooks.json');
assert.equal((wired.match(/work-area-knowledge\.mjs/g) || []).length, 7);
assert.equal((read('.claude/settings.json').match(/work-area-knowledge\.mjs/g) || []).length, 6);
ok([core, 'wire-hooks', '--codex']);
assert.equal(read('.codex/hooks.json'), wired);

function event(phase, detail = {}, session = first) {
  const handlers = json('.codex/hooks.json').hooks[phase].flatMap(group => group.hooks);
  const hook = handlers.find(entry => entry.command.includes('work-area-knowledge.mjs'));
  assert(hook);
  const input = JSON.stringify({ hook_event_name: phase, session_id: session, cwd: root, ...detail });
  const result = spawnSync(hook.command, { shell: true, cwd: join(root, 'qa'), input, encoding: 'utf8' });
  assert.equal(result.status, 0, `${phase}: ${result.stderr}`);
  const out = result.stdout.trim() ? JSON.parse(result.stdout) : {};
  return out;
}
const qa = { tool_name: 'Bash', tool_input: { command: 'node run-qa.mjs' } };
const runnerQA = { ...qa, cwd: sibling };
const device = { tool_name: 'mcp__test__device', tool_input: { serial: 'device-42', command: 'status' } };
const denial = result => result.hookSpecificOutput?.permissionDecisionReason;
const listed = ok([reader, 'list']);
assert.match(listed, /qa.*qa\/index\.md.*Bash/);
assert.match(listed, /device.*devices\/field\.md.*mcp__test__device/);
assert.doesNotMatch(listed, /RUN-SMOKE-A|DEVICE-HELP/);
assert.match(read('.kaif/skills-canonical/resume/SKILL.md'), /work-area-knowledge\.mjs list/);
config.workAreas.broken = { notes, operations: [{ tool: 'Bash', input: '[' }] };
write('.kaif/kaif.json', JSON.stringify(config));
const invalid = event('PreToolUse', qa);
assert.match(invalid.systemMessage, /Invalid work area broken/);
assert.match(denial(invalid), /read qa/);
assert.equal(node([core, 'wire-hooks', '--codex']).status, 1);
delete config.workAreas.broken;
write('.kaif/kaif.json', JSON.stringify(config));
assert.match(denial(event('PreToolUse', runnerQA)), /read qa/);
assert.match(denial(event('PreToolUse', { tool_name: 'apply_patch', tool_input: { command: '*** Update File: qa/runner.mjs' } })), /read qa/);
assert(!existsSync(join(root, 'executed.txt')));
assert.deepEqual(event('PreToolUse', { tool_name: 'Bash', tool_input: { command: 'git status' } }), {});
ok([reader, 'read', 'device']);
assert.match(denial(event('PreToolUse', qa)), /read qa/);
ok([reader, 'read', 'qa']);
write('qa/another.md', read(notes));
config.workAreas.qa.notes = 'qa/another.md';
write('.kaif/kaif.json', JSON.stringify(config));
assert.match(denial(event('PreToolUse', qa)), /read qa/);
config.workAreas.qa.notes = notes;
write('.kaif/kaif.json', JSON.stringify(config));
assert.deepEqual(event('PreToolUse', runnerQA), {});
ok(['run-qa.mjs']);
assert.equal(read('executed.txt'), 'ok\n');
event('PostToolUse', runnerQA);
assert.equal(event('Stop').decision, 'block');

ok([reader, 'found', 'qa', 'The smoke emits one marker.']);
ok([reader, 'found', 'qa', 'The route can be repeated.']);
assert.match(denial(event('PreToolUse', qa)), /The smoke emits one marker/);
const notesPatch = '*** Begin Patch\n*** Update File: qa/index.md\n@@\n+Verified fact.\n';
write('qa/another.md', 'The smoke emits one marker. The route can be repeated. Evidence: prior-run.txt.\n');
config.workAreas.qa.notes = 'qa/another.md';
write('.kaif/kaif.json', JSON.stringify(config));
assert.match(denial(event('PreToolUse', qa)), /qa\/index\.md/);
assert.equal(node([reader, 'record', 'qa', 'prior-run.txt']).status, 1);
assert.deepEqual(event('PreToolUse', { tool_name: 'apply_patch', tool_input: { command: notesPatch + '*** End Patch' } }), {});
config.workAreas.qa.notes = notes;
write('.kaif/kaif.json', JSON.stringify(config));
assert.match(denial(event('PreToolUse', { tool_name: 'apply_patch', tool_input: {
  command: notesPatch + '*** Update File: qa/runner.mjs\n@@\n+start();\n*** End Patch',
} })), /The smoke emits one marker/);
assert.equal(node([reader, 'repeat', 'qa', 'already known']).status, 1);
assert.equal(node([reader, 'record', 'qa', 'run-log.txt']).status, 1);
write(notes, read(notes) + 'Unrelated formatting update.\n');
assert.equal(node([reader, 'record', 'qa', 'prior-run.txt']).status, 1);
write(notes, read(notes) + 'The smoke emits one marker.\n');
assert.equal(node([reader, 'record', 'qa', 'run-log.txt']).status, 1);
write(notes, read(notes) + 'The route can be repeated.\n');
assert.equal(node([reader, 'record', 'qa', 'prior-run.txt']).status, 1);
write(notes, read(notes) + 'Evidence for both new facts: run-log.txt.\n');
ok([reader, 'record', 'qa', 'run-log.txt']);
assert.deepEqual(event('Stop'), {});
assert.match(denial(event('PreToolUse', qa)), /read qa/);
assert.match(denial(event('PreToolUse', qa, next)), /read qa/);
assert.match(ok([reader, 'read', 'qa'], { session: next }), /The smoke emits one marker/);
assert.deepEqual(event('PreToolUse', qa, next), {});
assert.match(denial(event('PreToolUse', device, next)), /read device/);

const worker = 'qa-worker';
const workerSession = encodeURIComponent(`${next}:${worker}`);
const workerQA = { ...qa, agent_id: worker };
ok([reader, 'read', 'qa', '--session', workerSession], { session: next });
assert.deepEqual(event('PreToolUse', workerQA, next), {});
event('PostToolUse', workerQA, next);
assert.equal(event('SubagentStop', { agent_id: worker }, next).decision, 'block');
assert.match(event('Stop', {}, next).reason, /qa-worker/);
ok([reader, 'repeat', 'qa', '--session', workerSession, 'Spotted the documented marker.'], { session: next });
assert.deepEqual(event('SubagentStop', { agent_id: worker }, next), {});
event('PostCompact', { agent_id: worker, trigger: 'auto' }, next);
assert.match(denial(event('PreToolUse', workerQA, next)), /read qa/);
ok([reader, 'read', 'device'], { session: next });
assert.deepEqual(event('PreToolUse', device, next), {});
event('SessionStart', { source: 'compact' }, next);
event('PostToolUse', device, next);
assert.equal(event('Stop', {}, next).decision, 'block');
ok([reader, 'repeat', 'device', 'Confirmed DEVICE-HELP'], { session: next });
assert.match(denial(event('PreToolUse', device, next)), /read device/);

const editEvent = { tool_name: 'Edit', tool_use_id: 'context-checked-edit', tool_input: { file_path: join(root, 'qa/runner.mjs') } };
const mmEvent = (detail, session = next) => node(['.kaif/hooks/knowledge-moment.mjs'], { input: JSON.stringify({ cwd: root, session_id: session,
  hook_event_name: 'PostToolUse', ...detail }) });
assert.match(mmEvent({ ...editEvent, tool_use_id: 'not-seen-by-gate' }, 'not-wired-session').stdout, /NOTES\.md/);
ok([reader, 'read', 'qa'], { session: next });
assert.deepEqual(event('PreToolUse', editEvent, next), {});
const mm = mmEvent(editEvent);
assert.equal(mm.status, 0);
assert.doesNotMatch(mm.stdout, /NOTES\.md/);

ok([reader, 'read', 'qa'], { session: next });
event('PostToolUse', qa, next);
ok([reader, 'found', 'qa', 'The second session confirmed the alternate route.'], { session: next });
config.workAreas.qa.operations.push({ tool: 'Bash', input: '.*' });
write('.kaif/kaif.json', JSON.stringify(config));
const shell = command => ({ tool_name: 'Bash', tool_input: { command } });
assert.deepEqual(event('PreToolUse', shell('node .kaif/hooks/codex-context.mjs --begin-handoff'), next), {});
ok(['.kaif/hooks/codex-context.mjs', '--begin-handoff'], { session: next });
assert.deepEqual(event('PreToolUse', shell('git status --porcelain=v1 --untracked-files=all'), next), {});
assert.deepEqual(event('PreToolUse', shell('node .kaif/hooks/codex-context.mjs --handoff --defer-knowledge'), next), {});
assert.deepEqual(event('PreToolUse', shell('node .kaif/hooks/work-area-knowledge.mjs record qa "run A & run B"'), next), {});
write('STATUS.md', 'Handover.\n');
write('FAREWELL_MESSAGE_FROM_THE_PREVIOUS_CHAT.md', 'Farewell.\n');
assert.equal(node(['.kaif/hooks/codex-context.mjs', '--handoff'], { session: next }).status, 2);
assert(!existsSync(join(root, '.kaif', 'codex-runtime', next, 'handoff')));
ok(['.kaif/hooks/codex-context.mjs', '--loop-off'], { session: next });
assert.equal(event('Stop', {}, next).decision, 'block');
ok(['.kaif/hooks/codex-context.mjs'], { session: next,
  input: JSON.stringify({ hook_event_name: 'Interrupt', cwd: root, session_id: next }) });
assert.deepEqual(event('Stop', {}, next), {});
const pending = node([reader, 'pending'], { session: next });
assert.equal(pending.status, 1);
assert.match(pending.stdout, /qa.*qa\/index\.md/);
write('STATUS.md', 'Force handover.\n' + pending.stdout);
ok(['.kaif/hooks/codex-context.mjs', '--handoff', '--defer-knowledge'], { session: next });
assert.equal(node([reader, 'pending'], { session: next }).status, 1);
const followUp = { cwd: root, session_id: next, hook_event_name: 'UserPromptSubmit', prompt: 'Continue the release work.' };
ok(['.kaif/hooks/codex-context.mjs'], { session: next, input: JSON.stringify(followUp) });
event('UserPromptSubmit', followUp, next);
assert.match(denial(event('PreToolUse', shell('git push'), next)), /alternate route/);
config.workAreas.qa.operations.pop();
write('.kaif/kaif.json', JSON.stringify(config));

const following = '00000000-0000-4000-8000-000000000003';
const carried = node([reader, 'pending'], { session: following });
assert.equal(carried.status, 1);
assert(carried.stdout.includes(next));
assert.deepEqual(event('Stop', {}, following), {});
assert.equal(node([reader, 'pending', '--current'], { session: following }).status, 0);
ok([reader, 'read', 'qa'], { session: following });
assert(denial(event('PreToolUse', qa, following)).includes(next));
write(notes, read(notes) + 'The second session confirmed the alternate route. Evidence: follow-up.txt.\n');
ok([reader, 'record', 'qa', '--session', next, 'follow-up.txt'], { session: following });
assert.equal(node([reader, 'pending'], { session: following }).status, 0);
assert.match(denial(event('PreToolUse', qa, following)), /read qa/);
assert.match(ok([reader, 'read', 'qa'], { session: following }), /confirmed the alternate route/);
assert.deepEqual(event('PreToolUse', qa, following), {});

const pages = 'long-notes-test';
write('devices/field.md', 'First page.\n' + 'Long field detail.\n'.repeat(650) + 'Evidence at the end.\n');
let page = ok([reader, 'read', 'device', '--session', pages]);
assert.doesNotMatch(page, /Evidence at the end/);
assert.match(denial(event('PreToolUse', device, pages)), /read device/);
assert.equal(node([reader, 'read', 'device', '--session', pages, 'wrong-token']).status, 1);
let sawEvidence = false;
for (let remaining = 10; ; remaining--) {
  if (page.includes('Evidence at the end.')) sawEvidence = true;
  const token = page.match(/(?:Continue|Confirm) reading:[^\n]+ ([\da-f]{18})\s*$/)?.[1];
  if (!token) break;
  assert(remaining > 0);
  assert.match(denial(event('PreToolUse', device, pages)), /read device/);
  page = ok([reader, 'read', 'device', '--session', pages, token]);
}
assert(sawEvidence);
assert.match(page, /Recorded the complete read/);
assert.deepEqual(event('PreToolUse', device, pages), {});

const claude = 'claude-force-fixture';
ok([reader, 'read', 'qa', '--session', claude]);
event('PostToolUse', qa, claude);
assert.equal(event('Stop', {}, claude).decision, 'block');
config.workAreas.qa.operations.push({ tool: 'Edit' });
config.workAreas.qa.operations.push({ tool: 'Bash', input: '\\bgit\\b' });
write('.kaif/kaif.json', JSON.stringify(config));
ok([reader, 'found', 'qa', '--session', claude, 'A fact to keep for the next turn.']);
const statusEdit = { tool_name: 'Edit', tool_input: { file_path: join(root, 'STATUS.md') } };
assert.deepEqual(event('PreToolUse', statusEdit, claude), {});
assert.equal(node([reader, 'defer', '--session', claude]).status, 1);
const claudePending = node([reader, 'pending', '--session', claude, '--current']);
assert.equal(claudePending.status, 1);
write('STATUS.md', 'Claude Code force handover.\n' + claudePending.stdout);
event('PostToolUse', statusEdit, claude);
assert.equal(node([reader, 'defer', '--session', claude]).status, 0);
assert.deepEqual(event('PreToolUse', shell('git status --porcelain=v1 --untracked-files=all'), claude), {});
assert.deepEqual(event('PreToolUse', shell('git commit -m handover'), claude), {});
assert.deepEqual(event('PreToolUse', shell('git push'), claude), {});
event('PostToolUse', shell('git commit -m handover'), claude);
assert.deepEqual(event('Stop', {}, claude), {});
assert.equal(node([reader, 'pending', '--session', claude]).status, 1);
event('UserPromptSubmit', { prompt: 'Continue the release work.' }, claude);
assert.match(denial(event('PreToolUse', shell('git commit -m next'), claude)), /next turn/);

delete config.workAreas;
write('.kaif/kaif.json', JSON.stringify(config));
ok([core, 'wire-hooks', '--codex']);
ok([core, 'wire-hooks']);
assert(!read('.codex/hooks.json').includes('work-area-knowledge'));
assert(!read('.claude/settings.json').includes('work-area-knowledge'));

console.log(`PASS work-area routing, shell execution, MCP, stale reads, notes update, MM3 and handoff. Fixture: ${root}`);
