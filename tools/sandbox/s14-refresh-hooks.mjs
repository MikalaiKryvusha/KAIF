// s14-refresh-hooks.mjs — песочница опционального модуля refresh-hooks (2.2, эпик O, фаза O3,
// [TESTED: 2026-08-09 · зелёный в составе полигона — «sandbox suite: all 14 suites green» (npm run test:core)]
// план 57 критерии 1–2). Проверяет ОБА плеча опциональности (инвариант §9 п. 10
// researches/15 — «развёртывание без новых режимов не краснеет»):
// (а) деплой С модулем — файлы доезжают в .kaif/hooks/ и работают по живому контракту Claude
//     Code (JSON на stdin → hookSpecificOutput/decision на stdout);
// (б) деплой БЕЗ ПОДКЛЮЧЕНИЯ — settings.json нет, ни один гейт не требует wiring: всё зелено.
// Опциональность здесь = АКТИВАЦИЯ, а не отсутствие файлов: УДАЛЕНИЕ развёрнутых файлов даёт
// честный MISSING — ровно как у tool-модулей (прецедент проверен: rm kaif-provenance.mjs →
// тот же MISSING). Обе половины ассертятся ниже.
// Поведение хуков проверяется на РАЗВЁРНУТЫХ копиях, не на исходниках (EXP-0010: у производной
// поверхности проверяется то же свойство, что у оригинала).
// Красный доказан против HEAD-бандла ДО поставки модуля (в нём FILE-блоков .kaif/hooks нет —
// деплой-ассерты падали; наблюдение зафиксировано в plans/57).
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync, existsSync, cpSync, utimesSync, readdirSync } from 'node:fs';
import { execSync, execFileSync, spawnSync, spawn } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { tempRoot } from '../lib/temp-root.mjs';
import { failed } from '../lib/sandbox-run.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// KAIF_DIST — шов для доказательства красного: свод против ЧУЖОЙ сборки (ядро 2.6 без четвёртого хука,
// мутант с сломанным предикатом), без правки кода (соглашение s22).
const DIST = process.env.KAIF_DIST ? resolve(process.env.KAIF_DIST) : join(REPO, 'dist');
// Корень прогона УНИКАЛЕН по построению (bugs/59): каталог с фиксированным именем в общем
// OS-temp — разделяемый ресурс без владельца, и два одновременных прогона сносили его друг у
// друга, давая ЛОЖНЫЙ КРАСНЫЙ в главном гейте проекта. Явный путь аргументом по-прежнему жив.
const ROOT = tempRoot('hooks', process.argv[2]);
mkdirSync(ROOT, { recursive: true });

let failures = 0;
const ok = (cond, name, extra = '') => {
  console.log((cond ? '✅ ' : '❌ ') + name + (cond || !extra ? '' : ' — ' + String(extra).slice(-250)));
  if (!cond) failures++;
};
const run = (cwd, args) => {
  try { return { code: 0, out: execSync(`node ${join(cwd, '.kaif', 'kaif-core.mjs')} ${args}`, { cwd, stdio: 'pipe' }).toString() }; }
  catch (e) { return failed(e, { root: ROOT, cwd: cwd, args: args }); }
};
// Запуск хука как его запускает агентская система: JSON на stdin, JSON (или тишина) на stdout.
// Терпим к отсутствию/крашу скрипта: свод досчитывает все ассерты (EXP-0027 — краш затирает счёт)
const runHook = (cwd, script, input, args = []) => {
  try { return execFileSync(process.execPath, [join(cwd, '.kaif', 'hooks', script), ...args], { input: JSON.stringify(input), cwd }).toString(); }
  catch (e) { return `<HOOK-CRASH: ${String(e.message).slice(0, 120)}>`; }
};
// Терпимый парс stdout хука: не-JSON читается как пустой объект, ассерты честно краснеют
const parseHook = (s) => { try { return JSON.parse(s); } catch { return {}; } };

// ---------------------------------------------------------------- деплой С модулем
console.log('\n=== s14: деплой с модулем refresh-hooks ===');
const S = join(ROOT, 'with-hooks'); mkdirSync(join(S, '.kaif', 'install'), { recursive: true });
cpSync(join(DIST, 'KAIF-CORE-BUNDLE.md'), join(S, '.kaif', 'install', 'KAIF-CORE-BUNDLE.md'));
cpSync(join(DIST, 'KAIF-CORE.mjs'), join(S, '.kaif', 'kaif-core.mjs'));
let r = run(S, 'install');
ok(r.code === 0, 's14 install exit 0', r.out.slice(-400));
const HOOK_FILES = ['session-start-refresh.mjs', 'prompt-refresh-timer.mjs', 'stop-status-guard.mjs',
                    'prompt-resume-word.mjs', // 2.7, эпик RS: первое слово промпта resume → приказ /resume
                    'clock-now.mjs',          // 2.10, эпик PT, PT1 (#170 · #172): момент в записи ставят часы машины
                    'subagent-preamble.mjs',  // 2.10, эпик PT, PT2 (#166 · #168): субагент сначала входит в проект по канону
                    'stop-farewell-capture.mjs', // 2.10, эпик PT, PT5 (#181): прощание закрывающего чата — в файл для следующего
                    'knowledge-moment.mjs',   // 2.10, эпик MM, MM2 (#160 · #159 · #186): находка пишется в документ проекта тем же ходом
                    'context-window.mjs',     // 2.10, эпик PT (#188): окно контекста — предупреждение 80 %, мягкое закрытие с 85 %
                    'test-after-code.mjs',    // 2.10, эпик HC, HC8 (#175 · #176): написал код — прогони его; остановка с долгом отказана один раз
                    // 2.9, эпик WH (тикет #144): pretool-owner-word (2.8) и stop-owner-answer сняты словом владельца — их нет в поставке
                    'codex-context.mjs', 'settings-fragment.json', 'README.md',
                    // фаза O5: образцы под остальные системы с ПОДТВЕРЖДЁННЫМ живым контрактом
                    'sample-codex-hooks.json', 'sample-cursor-hooks.json',
                    'sample-copilot-hooks.json', 'sample-antigravity-hooks.json',
                    'kimi-permission-call.mjs', 'kimi-config-fragment.toml',
                    'kimi-hook.mjs',           // 2.10, plans/143 KA2: один диспетчер хуков Kimi на пользователя
                    'kimi-stop.mjs'];          // bugs/156: один последовательный Stop-мультиплексор собирает ВСЕ причины exit 2
for (const f of HOOK_FILES)
  ok(existsSync(join(S, '.kaif', 'hooks', f)), `s14 деплой: .kaif/hooks/${f} доехал`);
r = run(S, 'check');
ok(r.code === 0, 's14 check зелёный при развёрнутом модуле', r.out.slice(-400));

// образец конфига: валидный JSON, три события, matcher сжатия, пути на все три скрипта
// (терпимое чтение: на красном прогоне без файла свод обязан ДОСЧИТАТЬ остальные ассерты,
// а не крашнуться — краш затирает честный счёт провалов, EXP-0027)
let frag = {};
try { frag = JSON.parse(readFileSync(join(S, '.kaif', 'hooks', 'settings-fragment.json'), 'utf8')); } catch { /* ассерты ниже честно красные */ }
ok(!!(frag.hooks && frag.hooks.SessionStart && frag.hooks.UserPromptSubmit && frag.hooks.Stop),
   's14 фрагмент конфига: три события SessionStart/UserPromptSubmit/Stop');
ok(frag.hooks && frag.hooks.SessionStart?.[0]?.matcher === 'compact|clear',
   's14 фрагмент конфига: SessionStart с matcher compact|clear');
const fragTxt = JSON.stringify(frag);
ok(HOOK_FILES.slice(0, 10).every((f) => fragTxt.includes(`.kaif/hooks/${f}`)),
   's14 фрагмент конфига: команды указывают на все десять развёрнутых скриптов (десятый — test-after-code, 2.10 HC8; девятый — context-window, 2.10; четвёртый — resume-word, 2.7; пятый — clock-now, шестой — subagent-preamble, седьмой — прощание, восьмой — knowledge-moment, 2.10)');
// 2.10 MM2: хук знаний — на промпте, после КАЖДОГО результата инструмента и после провала (матчер «*»); остановку он не трогает (№144)
ok(['UserPromptSubmit', 'PostToolUse', 'PostToolUseFailure'].every((ev) => JSON.stringify(frag.hooks?.[ev] || []).includes('knowledge-moment.mjs'))
   && (frag.hooks?.PostToolUse || []).every((g) => g.matcher === '*') && (frag.hooks?.PostToolUseFailure || []).every((g) => g.matcher === '*')
   && !JSON.stringify(frag.hooks?.Stop || []).includes('knowledge-moment.mjs'),
   's14 MM2: knowledge-moment подключён на UserPromptSubmit · PostToolUse «*» · PostToolUseFailure «*», на Stop — нет',
   JSON.stringify({ p: frag.hooks?.PostToolUse, f: frag.hooks?.PostToolUseFailure }).slice(0, 300));
// 2.9, эпик WH (тикет #144, слово владельца «Убрать это!!!! ИЗ КАИФ НАХУЙ УБРАТ!»): снятых хуков нет ни в образце, ни на диске развёртывания.
// 2.10 PT1: событие PreToolUse вернулось во фрагмент с хуком часов (он ничего не останавливает — №144) — поэтому снятие стерегут ИМЕНА
// снятых скриптов, а не отсутствие события (прежний ассерт «нет PreToolUse» судил бы новый хук как снятый; researches/41 «PT0 (в)»).
ok(!/pretool-owner-word|stop-owner-answer/.test(fragTxt)
   && !existsSync(join(S, '.kaif', 'hooks', 'pretool-owner-word.mjs')) && !existsSync(join(S, '.kaif', 'hooks', 'stop-owner-answer.mjs')),
   's14 WH: снятые хуки (pretool-owner-word · stop-owner-answer) не поставляются и не подключаются образцом', fragTxt.slice(0, 200));
// 2.10 PT1: PreToolUse во фрагменте — только хук часов и только на запись (matcher), ничего иного он не перехватывает;
// PT2: вторая группа — преамбула субагента, только на запуск субагента (matcher Agent|Task); состав и порядок групп судятся целиком.
// Сессия 100 (слово владельца «Ты закрыл чат неправильно… чини и у себя и в поставке»): третья группа — ворота закрытия хука окна, только
// на вызов навыка (matcher Skill) — единственное, что этот хук отклоняет; ассерт дополнен, а не ослаблен: состав по-прежнему целиком
ok(JSON.stringify((frag.hooks?.PreToolUse || []).map((g) => [g.matcher, (g.hooks || []).map((h) => (h.args || []).join(' ').match(/hooks\/([\w.-]+)/)?.[1])]))
   === JSON.stringify([['Write|Edit|MultiEdit', ['clock-now.mjs']], ['Agent|Task', ['subagent-preamble.mjs']], ['Skill', ['context-window.mjs']]]),
   's14 PT1 · PT2 · ворота: PreToolUse фрагмента — Write|Edit|MultiEdit с clock-now, Agent|Task с subagent-preamble, Skill с context-window, иного нет', JSON.stringify(frag.hooks?.PreToolUse || null).slice(0, 300));

// ---------------------------------------------------------------- поведение: context-window (2.10, эпик PT, #188, критерий 35)
{
  const hook = join(S, '.kaif', 'hooks', 'context-window.mjs');
  const st = spawnSync(process.execPath, [hook, '--selftest'], { encoding: 'utf8', timeout: 60000 });
  ok(st.status === 0 && /selftest: all ok/.test(st.stdout || '') && /v 75 % — a warning without a closing word/.test(st.stdout || '') && /v 92 % — finish the soft closure quickly/.test(st.stdout || ''),
     's14 PT: самопроверка развёрнутого хука окна контекста зелёная (ступени №161: 75 % без слов закрытия · 80 % — к срезу · 85 % — /end-chat-soft · 92 % — /end-chat-force · окно по правилу вендора)', `${st.status} ${(st.stdout || '').slice(-600)}`);
  ok(JSON.stringify(frag.hooks?.UserPromptSubmit || []).includes('context-window.mjs') && JSON.stringify(frag.hooks?.PostToolUse || []).includes('context-window.mjs')
     && !JSON.stringify(frag.hooks?.Stop || []).includes('context-window.mjs'), 's14 PT: context-window подключён на UserPromptSubmit · PostToolUse, на Stop — нет');
  // Ворота закрытия (сессия 100): навык закрытия на 53 % без слова владельца отклоняется — развёрнутый хук, событие как у Claude Code, журнал
  // сессии с usage 53 % окна 1M; со словом владельца в args — тишина
  const tp = join(dirname(S), 's14-gate-transcript.jsonl');   // inside the suite's own unique temp root (tools/lib/temp-root.mjs)
  try {
    writeFileSync(tp, JSON.stringify({ type: 'assistant', message: { model: 'claude-opus-5-5', usage: { input_tokens: 3, cache_read_input_tokens: 530000, cache_creation_input_tokens: 1380 } } }) + '\n');
    const gev = (args) => JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Skill', tool_input: { skill: 'end-chat-soft', args }, transcript_path: tp, session_id: 's14-gate', cwd: S });
    const g1 = spawnSync(process.execPath, [hook], { input: gev(''), encoding: 'utf8', timeout: 20000, cwd: S, env: { ...process.env, CLAUDE_PROJECT_DIR: S } });
    const g2 = spawnSync(process.execPath, [hook], { input: gev('owner: «close the chat now»'), encoding: 'utf8', timeout: 20000, cwd: S, env: { ...process.env, CLAUDE_PROJECT_DIR: S } });
    ok(/"permissionDecision":"deny"/.test(g1.stdout || '') && /53 % full/.test(g1.stdout || '') && (g2.stdout || '') === '',
       's14 ворота закрытия: /end-chat-soft на 53 % без слова владельца — deny с замером; со словом владельца в args — тишина', `${g1.stdout} | ${g2.stdout}`.slice(0, 400));
    // сессия 101 (bugs/138): папке без доверия агентская система не отдаёт хуков — шаг 0 навыков закрытия меряет руками развёрнутым хуком
    const gm = spawnSync(process.execPath, [hook, '--measure', tp], { encoding: 'utf8', timeout: 20000, cwd: S, env: { ...process.env, CLAUDE_PROJECT_DIR: S } });
    ok(gm.status === 1 && /53 % full/.test(gm.stdout || '') && /too early/.test(gm.stdout || ''),
       's14 замер руками: `--measure` развёрнутого хука по журналу на 53 % — код 1 и «too early» (шаг 0 навыков закрытия без хуков)', `${gm.status} ${gm.stdout}`.slice(0, 300));
    ok(JSON.stringify(frag.hooks?.PreToolUse || []).includes('context-window.mjs'), 's14 ворота закрытия: context-window подключён и на PreToolUse (matcher Skill)');
    // Хуки этой сессии работают? (bugs/138): хранилище журналов вендора — во временном «домашнем» каталоге, сессия названа CLAUDE_CODE_SESSION_ID;
    // запись сессии в состоянии хука — код 0, записи нет — код 1 и действие владельца «Trust folder»; проводка — временная, прежнее состояние песочницы
    // возвращается (свод судит и деплой без подключения)
    const home = join(dirname(S), 's14-alive-home'), store = join(home, '.claude', 'projects', S.replace(/[^A-Za-z0-9]/g, '-'));
    const stp = join(S, '.kaif', 'context-window.json'), sjp = join(S, '.claude', 'settings.json');
    const stBefore = existsSync(stp) ? readFileSync(stp) : null, sjBefore = existsSync(sjp) ? readFileSync(sjp) : null;
    try {
      mkdirSync(store, { recursive: true }); writeFileSync(join(store, 's14-alive.jsonl'), readFileSync(tp));
      if (!sjBefore) { mkdirSync(dirname(sjp), { recursive: true }); writeFileSync(sjp, JSON.stringify({ hooks: frag.hooks })); }
      const alive = () => spawnSync(process.execPath, [hook, '--alive'], { encoding: 'utf8', timeout: 20000, cwd: S,
        env: { ...process.env, CLAUDE_PROJECT_DIR: S, HOME: home, USERPROFILE: home, CLAUDE_CODE_SESSION_ID: 's14-alive' } });
      writeFileSync(stp, JSON.stringify({ 's14-alive': { said: [], seen: 531383, at: '2026-11-17T12:00:00.000Z' } }));
      const a0 = alive();
      writeFileSync(stp, JSON.stringify({ 'another-session': { said: [], seen: 1, at: '2026-11-17T12:00:00.000Z' } }));
      const a1 = alive();
      ok(a0.status === 0 && /running in this session \(s14-alive\)/.test(a0.stdout || '') && a1.status === 1 && /NOT running/.test(a1.stdout || '')
         && /Trust folder/.test(a1.stdout || ''),
         's14 хуки живы?: `--alive` развёрнутого хука — запись своей сессии в состоянии — код 0; записи нет — код 1 и действие владельца «Trust folder» (bugs/138)',
         `${a0.status} ${a0.stdout} | ${a1.status} ${a1.stdout}`.slice(0, 400));
    } finally {
      if (stBefore) writeFileSync(stp, stBefore); else rmSync(stp, { force: true });
      if (!sjBefore) rmSync(sjp, { force: true });
      rmSync(home, { recursive: true, force: true });
    }
  } finally { rmSync(tp, { force: true }); }
}

// ---------------------------------------------------------------- поведение: knowledge-moment (2.10, эпик MM, MM2; #160 · #159 · #186, критерии 9 · 30)
// Развёрнутый хук знаний: самопроверка (моменты B строки FORK MM1 — промпт владельца, провал, чтение документа знаний, первое касание
// компонента с конспектом, вес обычных результатов до порога) и живой вызов: событие промпта на stdin → одна строка additionalContext;
// уведомление фоновой задачи → тишина; состояние — в .kaif/knowledge-moment.json, не в дереве проекта.
{
  const hook = join(S, '.kaif', 'hooks', 'knowledge-moment.mjs');
  const st = spawnSync(process.execPath, [hook, '--selftest'], { encoding: 'utf8', timeout: 60000 });
  ok(st.status === 0 && /selftest: all ok/.test(st.stdout || '') && /v component notes: first touch names the notes file/.test(st.stdout || ''),
     's14 MM2: самопроверка развёрнутого хука знаний зелёная (с конспектом компонента — критерий 30)', `${st.status} ${(st.stdout || '').slice(-600)}`);
  const ev = (o) => spawnSync(process.execPath, [hook], { input: JSON.stringify({ session_id: 's14', cwd: S, ...o }), encoding: 'utf8', timeout: 30000,
    env: { ...process.env, CLAUDE_PROJECT_DIR: S } });
  const a = ev({ hook_event_name: 'UserPromptSubmit', prompt: 'сборка теперь npm run build' });
  let ctx = ''; try { ctx = JSON.parse(a.stdout).hookSpecificOutput.additionalContext; } catch { /* красный ниже */ }
  ok(a.status === 0 && /^KAIF knowledge: the owner spoke/.test(ctx) && existsSync(join(S, '.kaif', 'knowledge-moment.json')),
     's14 MM2: живой промпт владельца → одна строка additionalContext, состояние в .kaif/knowledge-moment.json', `${a.status} ${(a.stdout || '').slice(0, 300)}`);
  const n = ev({ hook_event_name: 'UserPromptSubmit', prompt: '<task-notification><task-id>x</task-id></task-notification>' });
  ok(n.status === 0 && (n.stdout || '') === '', 's14 MM2: уведомление фоновой задачи — тишина (не слово владельца)', `${n.status} «${(n.stdout || '').slice(0, 200)}»`);
}

// 2.11: Claude owns its own refresh cutoff and can delegate closure to one project monitor.
{
  const marker = join(S, '.kaif', 'kaif.json'), before = readFileSync(marker);
  const refresh = join(S, '.kaif', 'refresh-marker.json');
  const previous = existsSync(refresh) ? readFileSync(refresh) : null;
  const transcript = join(dirname(S), 's14-claude-policy.jsonl');
  const clock = '2020-01-01T00:00:00Z';
  const event = { cwd: S, session_id: 's14-claude-policy', transcript_path: transcript,
    hook_event_name: 'UserPromptSubmit', prompt: 'continue' };
  const measured = used => writeFileSync(transcript, JSON.stringify({
    type: 'assistant', message: { model: 'claude-opus-5-5', usage: { input_tokens: used } },
  }));
  const call = (script, e = event) => spawnSync(process.execPath, [join(S, '.kaif', 'hooks', script)], {
    cwd: S, input: JSON.stringify(e), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: S },
  }).stdout;
  const timer = (e = event) => call('prompt-refresh-timer.mjs', e);
  const monitor = (e = event) => call('context-window.mjs', e);
  try {
    const config = JSON.parse(before);
    config.contextWindow = { tokens: 100000, claudePolicy: 'project' };
    writeFileSync(marker, JSON.stringify(config));
    writeFileSync(refresh, JSON.stringify({ at: clock }));
    measured(74000);
    ok(monitor() === '' && /KAIF context refresh/.test(timer()), 's14 A3 Claude: below 75% the hourly timer still runs');
    measured(75000);
    ok(monitor() === '' && timer() === '', 's14 A3 Claude: project-owned monitor stays quiet and the measured cutoff silences the timer');
    measured(60000);
    monitor();
    ok(timer() === '' && /KAIF context refresh/.test(timer({ ...event, session_id: 's14-claude-fresh' })),
      's14 A3 Claude: lower reading in the same session stays quiet; a fresh session can refresh');
    ok(monitor({ ...event, hook_event_name: 'PreToolUse', tool_name: 'Skill', tool_input: { skill: 'end-chat-soft' } }) === '',
      's14 A3 Claude: project-owned mode leaves the closing gate to the project');
    measured(95000);
    ok(monitor() === '', 's14 A3 Claude: no competing forced closure from the shipped observer');
    delete config.contextWindow.claudePolicy;
    writeFileSync(marker, JSON.stringify(config));
    ok(/end-chat-force/.test(monitor({ ...event, session_id: 's14-claude-default' })),
      's14 A3 Claude: the standard monitor still closes when it owns the policy');
  } finally {
    writeFileSync(marker, before);
    if (previous) writeFileSync(refresh, previous);
    else rmSync(refresh, { force: true });
  }
}

// ---------------------------------------------------------------- поведение: test-after-code (2.10, эпик HC, HC8; #175 · #176, критерий 28)
// Развёрнутый хук тестирования: самопроверка (случаи критерия 28) и живой вызов как в Claude Code — правка src/app.mjs → долг в
// .kaif/test-debt.json и приказ; остановка с долгом → блок со списком; повтор остановки без новых правок → тишина; прогон самого файла
// гасит долг. Состояние — в .kaif/, не в дереве проекта.
{
  const hook = join(S, '.kaif', 'hooks', 'test-after-code.mjs');
  const st = spawnSync(process.execPath, [hook, '--selftest'], { encoding: 'utf8', timeout: 60000 });
  ok(st.status === 0 && /selftest: all ok/.test(st.stdout || '') && /v criterion 28: the stop with debt is refused/.test(st.stdout || ''),
     's14 HC8: самопроверка развёрнутого хука тестирования зелёная (случаи критерия 28)', `${st.status} ${(st.stdout || '').slice(-300)}`);
  const ev = (o) => spawnSync(process.execPath, [hook], { input: JSON.stringify({ session_id: 's14', cwd: S, ...o }), encoding: 'utf8', timeout: 30000,
    env: { ...process.env, CLAUDE_PROJECT_DIR: S } });
  const out = (r) => { try { return JSON.parse(r.stdout); } catch { return null; } };
  const a = ev({ hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: join(S, 'src', 'app.mjs') } });
  const ctx = (out(a) && out(a).hookSpecificOutput && out(a).hookSpecificOutput.additionalContext) || '';
  ok(a.status === 0 && /RUN it before you stop/.test(ctx) && existsSync(join(S, '.kaif', 'test-debt.json')),
     's14 HC8: живая правка src/app.mjs → приказ прогнать и долг в .kaif/test-debt.json', `${a.status} ${(a.stdout || '').slice(0, 300)}`);
  const b = out(ev({ hook_event_name: 'Stop', stop_hook_active: false }));
  ok(b && b.decision === 'block' && /src\/app\.mjs/.test(b.reason || ''), 's14 HC8: остановка с долгом → блок со списком непрогнанного', JSON.stringify(b).slice(0, 300));
  const c = ev({ hook_event_name: 'Stop', stop_hook_active: true });
  ok(c.status === 0 && (c.stdout || '') === '', 's14 HC8: повторная остановка без новых правок → тишина (без вечного круга)', `${c.status} «${(c.stdout || '').slice(0, 200)}»`);
  ev({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'node src/app.mjs' } });
  const d = ev({ hook_event_name: 'Stop', stop_hook_active: false });
  ok(d.status === 0 && (d.stdout || '') === '', 's14 HC8: после прогона самого файла остановка проходит', `${d.status} «${(d.stdout || '').slice(0, 200)}»`);
}

{
  const replay = spawnSync(process.execPath, [join(REPO, 'tools', 'sandbox', 'probes', 'codex-window.mjs'),
    join(S, '.kaif', 'hooks')], { encoding: 'utf8', timeout: 60000 });
  ok(replay.status === 0 && replay.stdout.includes('PASS:'),
     's14 Codex: installed hooks replay the logical cut, owner turn and test credit (#231, #233, #234)',
     `${replay.status} ${(replay.stdout || '').slice(-300)} ${(replay.stderr || '').slice(-500)}`);
}

// ---------------------------------------------------------------- поведение: clock-now (2.10, эпик PT, PT1; #170 · #172, критерий 24)
// Развёрнутый хук часов (а не исходник `framework/hooks/`) — тот, что получит поле: исполнимая приёмка шага, написанная ДО кода
// (`tools/sandbox/probes/pt1-clock-now.mjs`, семь случаев контракта researches/41), и самопроверка хука (знак зоны обоих полушарий,
// четыре значения, три формы записи, экранирование, тишина). Окна и звука у хука нет — quietEnv не нужен.
{
  const hook = join(S, '.kaif', 'hooks', 'clock-now.mjs');
  const acc = spawnSync(process.execPath, [join(REPO, 'tools', 'sandbox', 'probes', 'pt1-clock-now.mjs'), hook], { encoding: 'utf8', timeout: 60000 });
  ok(acc.status === 0 && /✅ the clock hook answers by the PT1 contract/.test(acc.stdout || ''),
     's14 PT1: развёрнутый хук часов проходит приёмку шага — 8 из 8 (минута в контексте · заполнители без решения о разрешении · перенесённый заполнитель не трогается — TK7з · тишина)',
     `${acc.status} ${(acc.stdout || '').slice(-600)} ${(acc.stderr || '').slice(-200)}`);
  const st = spawnSync(process.execPath, [hook, '--selftest'], { encoding: 'utf8', timeout: 60000 });
  ok(st.status === 0 && /selftest: all ok/.test(st.stdout || ''), 's14 PT1: самопроверка развёрнутого хука часов зелёная',
     `${st.status} ${(st.stdout || '').slice(-600)}`);
}
// ---------------------------------------------------------------- поведение: stop-farewell-capture (2.10, эпик PT, PT5; #181, критерий 29)
// Развёрнутый хук прощания: исполнимая приёмка шага, написанная ДО кода (`tools/sandbox/probes/pt5-farewell.mjs`, десять случаев на
// записи в порядке живого хода закрытия), и самопроверка хука. Окна и звука у хука нет.
{
  const hook = join(S, '.kaif', 'hooks', 'stop-farewell-capture.mjs');
  const acc = spawnSync(process.execPath, [join(REPO, 'tools', 'sandbox', 'probes', 'pt5-farewell.mjs'), hook], { encoding: 'utf8', timeout: 60000 });
  ok(acc.status === 0 && /✅ the farewell hook answers by the PT5 contract/.test(acc.stdout || ''),
     's14 PT5: развёрнутый хук прощания проходит приёмку шага — 13 из 13 (одно закрытие — одна запись в корне · ход без закрытия не трогает · тишина)',
     `${acc.status} ${(acc.stdout || '').slice(-600)} ${(acc.stderr || '').slice(-200)}`);
  const st = spawnSync(process.execPath, [hook, '--selftest'], { encoding: 'utf8', timeout: 60000 });
  ok(st.status === 0 && /selftest: all ok/.test(st.stdout || ''), 's14 PT5: самопроверка развёрнутого хука прощания зелёная', `${st.status} ${(st.stdout || '').slice(-600)}`);
}
// ---------------------------------------------------------------- поведение: subagent-preamble (2.10, эпик PT, PT2; #166 · #168, критерий 25)
// Развёрнутый хук преамбулы субагента: исполнимая приёмка шага, написанная ДО кода (`tools/sandbox/probes/pt2-subagent-preamble.mjs`,
// десять случаев: преамбула + задание побайтно · список шага 1 /resume обоих языков · границы · идемпотентность · Task · тишина · журнал),
// и самопроверка хука. Окна и звука у хука нет — quietEnv не нужен.
{
  const hook = join(S, '.kaif', 'hooks', 'subagent-preamble.mjs');
  const acc = spawnSync(process.execPath, [join(REPO, 'tools', 'sandbox', 'probes', 'pt2-subagent-preamble.mjs'), hook], { encoding: 'utf8', timeout: 60000 });
  ok(acc.status === 0 && /pt2 acceptance: all ok/.test(acc.stdout || ''),
     's14 PT2: развёрнутый хук преамбулы проходит приёмку шага (список /resume · задание побайтно · без решения о разрешении · тишина · журнал)',
     `${acc.status} ${(acc.stdout || '').slice(-600)} ${(acc.stderr || '').slice(-200)}`);
  const st = spawnSync(process.execPath, [hook, '--selftest'], { encoding: 'utf8', timeout: 60000 });
  ok(st.status === 0 && /selftest: all ok/.test(st.stdout || ''), 's14 PT2: самопроверка развёрнутого хука преамбулы зелёная',
     `${st.status} ${(st.stdout || '').slice(-600)}`);
}

// ---------------------------------------------------------------- поведение: SessionStart
console.log('\n=== s14: поведение хуков (живой контракт: stdin JSON → stdout JSON) ===');
let out = runHook(S, 'session-start-refresh.mjs', { hook_event_name: 'SessionStart', source: 'compact', cwd: S });
let js = parseHook(out);
ok(js.hookSpecificOutput?.hookEventName === 'SessionStart',
   's14 SessionStart: hookSpecificOutput.hookEventName корректен (вложенная форма контракта)');
const ctx = js.hookSpecificOutput?.additionalContext || '';
ok(/re-read core/.test(ctx) && /refresh-marker\.json/.test(ctx) && /quote/.test(ctx),
   's14 SessionStart: приказ несёт ядро перечитывания + маркер + цитату-приёмку (не тела документов)');
ok(ctx.length > 0 && ctx.length < 10000, 's14 SessionStart: впрыск под капом 10 000 символов', String(ctx.length));
ok(/"trigger": "compaction"/.test(ctx), 's14 SessionStart: после сжатия приказан trigger "compaction"');
// матчер ловит и /clear — приказанный триггер обязан следовать СОБЫТИЮ, а не быть жёстким
// (находка судьи фазы O3: маркер после /clear стампился бы как "compaction")
const clearCtx = parseHook(runHook(S, 'session-start-refresh.mjs',
  { hook_event_name: 'SessionStart', source: 'clear', cwd: S })).hookSpecificOutput?.additionalContext || '';
ok(/"trigger": "ritual:\/clear"/.test(clearCtx) && /cleared/.test(clearCtx),
   's14 SessionStart: после /clear приказан trigger "ritual:/clear", не "compaction"', clearCtx.slice(0, 200));

// ---------------------------------------------------------------- поведение: таймер освежения
// нет маркера → приказ; свежий маркер → ТИШИНА; протухший (2 ч) → приказ с возрастом;
// битый JSON при свежем mtime → тишина (фолбэк на mtime работает)
const marker = join(S, '.kaif', 'refresh-marker.json');
rmSync(marker, { force: true });
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S });
ok(/no refresh witness/.test(out) && /UserPromptSubmit/.test(out),
   's14 таймер: маркера нет — приказ освежиться (сессия ни разу не освежалась)');
writeFileSync(marker, JSON.stringify({ at: new Date().toISOString(), docs: [], trigger: 'ritual:/resume' }));
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S });
ok(out === '', 's14 таймер: свежий маркер — ТИШИНА (предикат-антишум; молчание — норма)', out.slice(0, 120));
writeFileSync(marker, JSON.stringify({ at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), docs: [], trigger: 'hour' }));
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S });
ok(/last refresh 1\d\d min ago/.test(out), 's14 таймер: маркер протух (2 ч) — приказ называет возраст', out.slice(0, 160));
writeFileSync(marker, 'not json at all');
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S });
ok(out === '', 's14 таймер: битый JSON при свежем mtime — тишина (фолбэк на mtime файла)', out.slice(0, 120));
// bugs/121 F11: маркер `[TESTED]` таймера называл свидетелем ЭТОТ свод и перечислял свойство
// «malformed+old speaks», которого свод хуку ни разу не подавал (битый маркер шёл только со свежим
// mtime). Адресат мутанта назван заранее (EXP-0059): `if (Number.isNaN(at)) { statSync(markerPath);
// at = Date.now(); }` краснит ровно этот ассерт; удаление фолбэка целиком — другой мутант (краснит и соседа).
const twoHoursAgoSec = (Date.now() - 2 * 3600 * 1000) / 1000;
utimesSync(marker, twoHoursAgoSec, twoHoursAgoSec);
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S });
ok(/last refresh 1\d\d min ago/.test(out), 's14 таймер: битый JSON при СТАРОМ mtime (2 ч) — приказ называет возраст по mtime (bugs/121 F11)', out.slice(0, 160));
// bugs/119 №3, половина МАРКЕРА: маркер с BOM (так пишет `Set-Content -Encoding UTF8`) читается по СВОЕМУ
// `at`, а не съезжает молча на mtime: `at` двухчасовой давности при СВЕЖЕМ mtime обязан дать приказ с возрастом.
// BOM — БАЙТАМИ, а не символом в исходнике: невидимый символ внутри кода не виден ни глазу, ни диффу (bugs/122).
const BOM = Buffer.from([0xEF, 0xBB, 0xBF]);
writeFileSync(marker, Buffer.concat([BOM, Buffer.from(JSON.stringify({ at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), docs: [], trigger: 'hour' }), 'utf8')]));
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S });
ok(/last refresh 1\d\d min ago/.test(out), 's14 таймер: маркер с BOM читается по своему `at` (2 ч), а не по свежему mtime (bugs/119 №3)', out.slice(0, 160));

// ---------------------------------------------------------------- поведение: слово resume — приказ (2.7, эпик RS)
// Первое слово промпта — resume / /resume / резюм… → приказ исполнить /resume ЦЕЛИКОМ до работы над
// остальным сообщением; промпт без слова, то же слово НЕ первым (проза — граница пинка), событие без
// поля prompt → ТИШИНА (предикат-антишум; молчание — норма). Красный доказан швом KAIF_DIST: на ядре
// 2.6 файла нет (ассерт «доехал» и три «приказа» красные), на мутанте с сломанным предикатом три
// «приказа» красные при зелёных «тишинах» (plans/110, RS6).
console.log('\n=== s14: хук prompt-resume-word — первое слово владельца (эпик RS 2.7) ===');
const resumeHook = (prompt, shape = 'claude') => runHook(S, 'prompt-resume-word.mjs',
  prompt === undefined ? { hook_event_name: 'UserPromptSubmit', cwd: S }
                       : { hook_event_name: 'UserPromptSubmit', cwd: S, prompt }, ['--emit', shape]);
const isResumeOrder = (o) => {
  const j = parseHook(o); const c = j.hookSpecificOutput?.additionalContext || '';
  return j.hookSpecificOutput?.hookEventName === 'UserPromptSubmit' && /\/resume/.test(c) && /IN FULL/.test(c) && c.length < 10000;
};
ok(isResumeOrder(resumeHook('resume\nделаем эпик LP')), 's14 resume-word: «resume» первым словом, задача ниже — приказ исполнить /resume целиком (под капом)');
ok(isResumeOrder(resumeHook('Резюм. Продолжаем версию 2.7')), 's14 resume-word: «Резюм.» первым словом (кириллица, регистр, точка) — приказ');
ok(isResumeOrder(resumeHook('/resume')), 's14 resume-word: «/resume» — приказ');
for (const prompt of ['resume не делай', 'resume не надо', '/resume отмена', "resume don't", 'resume do not']) {
  ok(resumeHook(prompt) === '', `s14 #222: явная отмена ${prompt} не даёт приказа`);
}
ok(isResumeOrder(resumeHook('resume\nDo not run the suite yet')), 's14 #222: отрицание внутри задачи сохраняет явную команду входа');
// The field replay on v2.11-rc1 caught seven missing cancellation forms in each envelope.
const fieldResumeCases = [
  ['resume: do not.', false], ['resume, cancel.', false], ['резюм, отмена', false],
  ['resume — cancel.', false], ['резюм – не запускай.', false],
  ['resume\ncancel resume', false], ['resume:\r\n  cancel /skill:resume.', false],
  ['резюм\nне запускай резюм.', false], ['resume\nDo not run resume', false],
  ['resume — do not run resume', false], ['resume\nDo not run tests', true],
  ['resume – do not run tests', true], ['resume\ncancel deployment', true],
  ['resume\ncancel', true], ['resume\ncancel resume logging', true],
  ['резюм\nпроверь отчёт', true], ['резюме: заголовок', false],
  ['resume\ncancel resume.log', true], ['resume\n\ncancel resume.', false],
];
for (const shape of ['claude', 'kimi']) {
  for (const [prompt, orderExpected] of fieldResumeCases) {
    const output = resumeHook(prompt, shape);
    const order = shape === 'kimi' ? /\/skill:resume.*skill IN FULL/.test(output) : isResumeOrder(output);
    ok(orderExpected ? order : output === '', `s14 #222 ${shape}: ${JSON.stringify(prompt)} → ${orderExpected ? 'приказ' : 'тишина'}`, output);
  }
}
ok(resumeHook('делаем эпик LP') === '', 's14 resume-word: промпт без слова — ТИШИНА', resumeHook('делаем эпик LP').slice(0, 120));
ok(resumeHook('продолжай читать resume.log и скажи, что видишь') === '', 's14 resume-word: слово не первым (проза, граница пинка) — ТИШИНА');
ok(resumeHook(undefined) === '', 's14 resume-word: событие без поля prompt — ТИШИНА (предикат по тексту не угадывается)');
// 2.9 (№143 — владелец: «неправильно навык тебе говорит»; сессия ответила на «сколько осталось?» и сама взялась за следующий пункт плана):
// приказ называет объём — текст под словом; на вопрос — ответ, выбранное ПРЕДЛАГАЕТСЯ; работу начинает только голое resume.
// 2.9 WH (тикет #144): строка «⏩» ушла из канона вместе с хуками, которые её читали, — приказ её больше не называет.
{
  const c = parseHook(resumeHook('выполни RESUME\nсколько осталось делать до выпуска?')).hookSpecificOutput?.additionalContext || '';
  ok(/it sets the scope/.test(c) && /a question is answered/.test(c) && /OFFERED, never taken/.test(c) && !/⏩/.test(c) && /only a bare "resume"/.test(c),
     's14 resume-word (№143): приказ говорит, что объём задаёт текст под словом — на вопрос ответ без работы сверх него; «⏩» не названа (#144)', c.slice(-420));
}
// [TESTED: 2026-09-25 17:43 +03:00 · +7 случаев OW2 — 95 проверок зелёные; на dist v2.7 — «ПРОВАЛОВ: 5», ровно пять новых поведений («resume:» и «стопка» — прежнее
//  поведение, зелёные по построению); мутанты M8–M10 tools/sandbox/probes/hooks-mutants.mjs — на адресатах; отчёт testcases/reports/2026-09-25_ow2-owner-word-mid-turn.md]
// 2.8, эпик OW, шаг OW2 (критерий 5 plans/117; находки D-F4 суда 2.7 и Q-R7 разведки 2.8): повелительный глагол перед словом — всё
// ещё приказ (так открывались две полевые сессии, и хук молчал); существительное заголовком — «Резюме: …» с двоеточием — проза.
// Ведущее «стоп» — приказ остановиться (усилитель правила «слово владельца посреди хода»; «стопка» — не слово «стоп»).
const isStopOrder = (o) => {
  const j = parseHook(o); const c = j.hookSpecificOutput?.additionalContext || '';
  return j.hookSpecificOutput?.hookEventName === 'UserPromptSubmit' && /OPENS with the word "stop"/.test(c) && /Stop NOW/.test(c) && !/\/resume/.test(c);
};
ok(isResumeOrder(resumeHook('выполни resume\nпродолжаем делать версию 2.8')), 's14 resume-word: «выполни resume» — повелительный глагол перед словом, приказ (Q-R7)');
ok(resumeHook('Резюме: за сессию закрыто три шага') === '', 's14 resume-word: «Резюме: …» — существительное заголовком, ТИШИНА (D-F4)', resumeHook('Резюме: за сессию закрыто три шага').slice(0, 120));
ok(isResumeOrder(resumeHook('resume: continue the plan')), 's14 resume-word: английское «resume:» — по-прежнему приказ (граница — русское существительное)');
ok(isStopOrder(resumeHook('стоп')), 's14 stop-word: «стоп» первым словом — приказ остановиться в этом ходу');
ok(isStopOrder(resumeHook('СТОП! статус и стоп')), 's14 stop-word: «СТОП!» (регистр, знак) — приказ остановиться');
ok(isStopOrder(resumeHook('stop, why did you publish it?')), 's14 stop-word: «stop, …» — приказ остановиться (цена несимметрична: стоп и ответ)');
ok(resumeHook('стопка книг на столе') === '', 's14 stop-word: «стопка» — не слово «стоп», ТИШИНА');
ok(resumeHook('Стоп-слова в линтере надо расширить') === '', 's14 stop-word: «Стоп-слова …» — составное слово через дефис, не приказ, ТИШИНА (суд RL1, B-F6)');

// ---------------------------------------------------------------- поведение: страж STATUS
// git-фикстура: работа в сессии есть (грязное дерево) И STATUS.md старше 3 ч → мягкий блок;
// повторный Stop той же сессии → тишина (cooldown раз/сессию); свежий STATUS → тишина;
// не-git директория → тишина (страж не краснеет там, где не может наблюдать)
// терпимое копирование развёрнутых хуков в фикстуру (на красном прогоне их нет — EXP-0027)
const seedHooks = (dst) => {
  mkdirSync(join(dst, '.kaif', 'hooks'), { recursive: true });
  for (const f of HOOK_FILES) { try { cpSync(join(S, '.kaif', 'hooks', f), join(dst, '.kaif', 'hooks', f)); } catch { /* ассерты честно красные */ } }
};
const G = join(ROOT, 'git-fx'); mkdirSync(G, { recursive: true });
seedHooks(G);
const git = (...a) => execFileSync('git', a, { cwd: G, stdio: 'pipe' });
git('init', '-q'); git('config', 'user.email', 'sbx@sbx'); git('config', 'user.name', 'sbx');
writeFileSync(join(G, 'STATUS.md'), '# status');
git('add', '.'); git('commit', '-qm', 'seed');
const oldSec = (Date.now() - 5 * 3600 * 1000) / 1000;
utimesSync(join(G, 'STATUS.md'), oldSec, oldSec);          // STATUS «не тронут» 5 часов
writeFileSync(join(G, 'work.txt'), 'w');                    // работа сессии есть — дерево грязное
const sid = `sbx-${process.pid}-${Date.now()}`;
out = runHook(G, 'stop-status-guard.mjs', { hook_event_name: 'Stop', cwd: G, session_id: sid });
js = parseHook(out);
ok(js.decision === 'block' && /STATUS\.md/.test(js.reason || ''),
   's14 страж STATUS: работа есть + STATUS протух — мягкий блок с причиной');
out = runHook(G, 'stop-status-guard.mjs', { hook_event_name: 'Stop', cwd: G, session_id: sid });
ok(out === '', 's14 страж STATUS: повторный Stop той же сессии — тишина (cooldown раз/сессию)', out.slice(0, 120));
const nowSec = Date.now() / 1000;
utimesSync(join(G, 'STATUS.md'), nowSec, nowSec);
out = runHook(G, 'stop-status-guard.mjs', { hook_event_name: 'Stop', cwd: G, session_id: sid + '-b' });
ok(out === '', 's14 страж STATUS: STATUS свежий — тишина', out.slice(0, 120));
const NG = join(ROOT, 'no-git'); seedHooks(NG);
writeFileSync(join(NG, 'STATUS.md'), '# s'); utimesSync(join(NG, 'STATUS.md'), oldSec, oldSec);
out = runHook(NG, 'stop-status-guard.mjs', { hook_event_name: 'Stop', cwd: NG, session_id: sid + '-c' });
ok(out === '', 's14 страж STATUS: не-git проект — тишина (не краснеет там, где не наблюдает)', out.slice(0, 120));

// ---------------------------------------------------------------- ось BOM: событие в двух лицах (bugs/119 №3)
// Windows PowerShell 5.1 на консоли UTF-8 ставит три байта EF BB BF перед ЛЮБОЙ строкой, поданной в
// native-команду; `JSON.parse` на них падал, и хук МОЛЧА съезжал на дефолты: приказ `/resume` пропадал,
// `clear` штамповался как `compaction`, таймер и страж теряли `cwd` события. Событие подаётся БАЙТАМИ
// (Buffer, не строкой в argv — EXP-0121) в двух лицах, с BOM и без; вывод обязан совпасть побайтно.
// Каждая пара РАЗЛИЧАЮЩАЯ (EXP-0059): процесс хука стоит в ROOT, где нет ни маркера, ни STATUS.md, а `cwd`
// события указывает на фикстуру — хук, потерявший событие, отвечает иначе, чем прочитавший его.
// Адресаты красного названы заранее: на сборке до фикса (шов KAIF_DIST) красные ровно эти четыре пары.
console.log('\n=== s14: событие с BOM читается как событие без него (bugs/119 №3) ===');
const hookBytes = (script, event, withBom) => {
  const body = Buffer.from(JSON.stringify(event) + '\r\n', 'utf8'); // хвост CRLF — так строку подаёт PowerShell
  try { return execFileSync(process.execPath, [join(S, '.kaif', 'hooks', script)], { input: withBom ? Buffer.concat([BOM, body]) : body, cwd: ROOT }).toString(); }
  catch (e) { return `<HOOK-CRASH: ${String(e.message).slice(0, 120)}>`; }
};
const bomTwins = (script, clean, bommed) => ({ clean: hookBytes(script, clean, false), bom: hookBytes(script, bommed || clean, true) });
let tw = bomTwins('prompt-resume-word.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S, prompt: 'resume\nplan the day' });
ok(isResumeOrder(tw.clean) && tw.bom === tw.clean, 's14 BOM resume-word: событие с BOM даёт ТОТ ЖЕ приказ /resume, побайтно', `без BOM ${tw.clean.length} симв. · с BOM ${tw.bom.length} симв.`);
tw = bomTwins('session-start-refresh.mjs', { hook_event_name: 'SessionStart', source: 'clear', cwd: S });
ok(/ritual:\/clear/.test(tw.clean) && tw.bom === tw.clean, 's14 BOM SessionStart: `clear` с BOM приказывает trigger "ritual:/clear", а не дефолтный "compaction"', tw.bom.slice(0, 200));
const TF = join(ROOT, 'timer-fx'); mkdirSync(join(TF, '.kaif'), { recursive: true });
writeFileSync(join(TF, '.kaif', 'refresh-marker.json'), JSON.stringify({ at: new Date().toISOString(), docs: [], trigger: 'hour' }));
tw = bomTwins('prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: TF });
ok(tw.clean === '' && tw.bom === tw.clean, 's14 BOM таймер: `cwd` события с BOM прочитан — свежий маркер фикстуры даёт тишину в обоих лицах', tw.bom.slice(0, 160));
utimesSync(join(G, 'STATUS.md'), oldSec, oldSec);           // STATUS фикстуры снова «не тронут» 5 часов
tw = bomTwins('stop-status-guard.mjs', { hook_event_name: 'Stop', cwd: G, session_id: sid + '-bom-a' },
                                       { hook_event_name: 'Stop', cwd: G, session_id: sid + '-bom-b' }); // cooldown раз/сессию → два id
ok(parseHook(tw.clean).decision === 'block' && tw.bom === tw.clean, 's14 BOM страж STATUS: `cwd` и `session_id` события с BOM прочитаны — тот же мягкий блок, побайтно', tw.bom.slice(0, 160));

// ---------------------------------------------------------------- 2.9, эпик HK: корень проекта, а не `cwd` события (#94, bugs/119 №1–№2, bugs/120)
// Агент сделал `cd src` — `cwd` события уехал в подкаталог, а маркер и STATUS.md живут в корне: таймер отвечал каждому промпту «no refresh
// witness» при свежем маркере корня, страж STATUS молчал (#94 — два поля, две ОС). Корень теперь — ближайший предок `cwd` с `.kaif/kaif.json`;
// приказы называют маркер и STATUS.md полным путём. Метка маркера из будущего — не свидетель (bugs/119 №2); приказ старта сессии и причина
// стража говорят то, что наблюдено (bugs/120). На ядре v2.8 красны все случаи раздела, кроме одного контрольного (помечен).
console.log('\n=== s14: корень проекта из подпапки, метка из будущего, слова приказов по наблюдению (эпик HK 2.9) ===');
const DEEP = join(S, 'src', 'deep'); mkdirSync(DEEP, { recursive: true });
const fullMarker = join(S, '.kaif', 'refresh-marker.json');
const ctxOf = (o) => parseHook(o).hookSpecificOutput?.additionalContext || '';
writeFileSync(marker, JSON.stringify({ at: new Date().toISOString(), docs: [], trigger: 'hour' }));
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: DEEP });
ok(out === '', 's14 HK таймер: событие из `src/deep` при свежем маркере корня — ТИШИНА, как из корня (#94)', out.slice(0, 160));
writeFileSync(marker, JSON.stringify({ at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), docs: [], trigger: 'hour' }));
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: DEEP });
ok(/last refresh 1\d\d min ago/.test(out), 's14 HK таймер: из `src/deep` протухший маркер корня (2 ч) — приказ называет возраст, не «no refresh witness»', out.slice(0, 160));
ok(ctxOf(out).includes(fullMarker), 's14 HK таймер: приказ называет маркер ПОЛНЫМ путём в корне — агент штампует его там, где хук читает', ctxOf(out).slice(0, 220));
writeFileSync(marker, JSON.stringify({ at: new Date(Date.now() + 30 * 60 * 1000).toISOString(), docs: [], trigger: 'hour' }));
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S });
ok(/in the future/.test(out) && /UserPromptSubmit/.test(out),
   's14 HK таймер: `at` на 30 мин в будущем при свежем mtime — приказ «in the future», не тишина (bugs/119 №2)', out.slice(0, 160));
// контрольный (зелёный и на v2.8): допуск назван константой и не равен нулю — `at` на 30 с впереди ещё свидетель
writeFileSync(marker, JSON.stringify({ at: new Date(Date.now() + 30 * 1000).toISOString(), docs: [], trigger: 'hour' }));
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: S });
ok(out === '', 's14 HK таймер (контроль): `at` на 30 с впереди — в допуске, ТИШИНА', out.slice(0, 160));
// суд RL 2.9, A-F3: корень — ближайшая папка с `.kaif/kaif.json`, а не с любой `.kaif/` (пакет внутри проекта может нести свою `.kaif/` без
// маркера развёртывания — так корнем стал бы пакет, и таймер кричал бы «no refresh witness» при свежем маркере корня; мутант M34)
const PKG = join(S, 'src', 'pkg'); mkdirSync(join(PKG, '.kaif'), { recursive: true }); mkdirSync(join(PKG, 'deep'), { recursive: true });
out = runHook(S, 'prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', cwd: join(PKG, 'deep') });
ok(out === '', 's14 HK корень: пакет со своей `.kaif/` без kaif.json — не корень, свежий маркер корня читается, ТИШИНА (суд A-F3)', out.slice(0, 160));
rmSync(PKG, { recursive: true, force: true });
const resumeDeep = runHook(S, 'prompt-resume-word.mjs', { hook_event_name: 'UserPromptSubmit', cwd: DEEP, prompt: 'resume\nплан дня' });
ok(isResumeOrder(resumeDeep) && ctxOf(resumeDeep).includes(fullMarker),
   's14 HK resume-word: приказ из `src/deep` называет маркер корня полным путём', ctxOf(resumeDeep).slice(-260));
const startCtx = (source) => ctxOf(runHook(S, 'session-start-refresh.mjs',
  source === undefined ? { hook_event_name: 'SessionStart', cwd: DEEP } : { hook_event_name: 'SessionStart', source, cwd: DEEP }));
for (const source of ['startup', 'resume', undefined]) {
  const c = startCtx(source);
  ok(/\(re\)started/.test(c) && /"trigger": "ritual:session-start"/.test(c) && !/compacted/.test(c) && !/"trigger": "compaction"/.test(c),
     `s14 HK SessionStart ${source || 'без поля source'}: «(re)started» и trigger "ritual:session-start" — не «compacted» (bugs/120 №1)`, c.slice(0, 200));
}
const compactCtx = startCtx('compact');
ok(/compacted/.test(compactCtx) && /"trigger": "compaction"/.test(compactCtx) && compactCtx.includes(fullMarker),
   's14 HK SessionStart compact из `src/deep`: «compacted», trigger "compaction", маркер корня полным путём', compactCtx.slice(0, 220));
// страж STATUS: фикстура-проект с маркером развёртывания, событие из подкаталога; затем коммит — чистое дерево и свежий коммит,
// ДРУГАЯ сессия того же проекта (cooldown ключён по session_id, bugs/119 «обратный ассерт»)
const G2 = join(ROOT, 'git-root-fx'); seedHooks(G2);
writeFileSync(join(G2, '.kaif', 'kaif.json'), '{}');       // маркер развёртывания — его каталог и есть корень
mkdirSync(join(G2, 'src', 'deep'), { recursive: true });
const git2 = (...a) => execFileSync('git', a, { cwd: G2, stdio: 'pipe' });
git2('init', '-q'); git2('config', 'user.email', 'sbx@sbx'); git2('config', 'user.name', 'sbx');
writeFileSync(join(G2, 'STATUS.md'), '# status'); writeFileSync(join(G2, 'src', 'deep', 'a.txt'), 'a');
git2('add', '.'); git2('commit', '-qm', 'seed');
utimesSync(join(G2, 'STATUS.md'), oldSec, oldSec);          // STATUS «не тронут» 5 часов
writeFileSync(join(G2, 'work.txt'), 'w');                   // незакоммиченная правка
out = runHook(G2, 'stop-status-guard.mjs', { hook_event_name: 'Stop', cwd: join(G2, 'src', 'deep'), session_id: sid + '-hk-a' });
js = parseHook(out);
ok(js.decision === 'block' && (js.reason || '').includes(join(G2, 'STATUS.md')),
   's14 HK страж STATUS: событие из `src/deep` — тот же мягкий блок, что из корня; STATUS.md назван полным путём (#94)', out.slice(0, 220));
ok(/uncommitted changes/.test(js.reason || '') && !/this session changed the tree/.test(js.reason || ''),
   's14 HK страж STATUS: причина называет наблюдение — незакоммиченные правки, не «this session changed the tree» (bugs/120 №2)', (js.reason || '').slice(0, 200));
git2('add', '.'); git2('commit', '-qm', 'work');
out = runHook(G2, 'stop-status-guard.mjs', { hook_event_name: 'Stop', cwd: G2, session_id: sid + '-hk-b' });
js = parseHook(out);
ok(js.decision === 'block' && /a commit landed within the last 3 h/.test(js.reason || ''),
   's14 HK страж STATUS: чистое дерево и свежий коммит, другая сессия — блок, причина называет коммит (bugs/120 №2)', out.slice(0, 220));

// ---------------------------------------------------------------- ось «инструкция исполнима адресатом» (bugs/121 F9)
// README модуля — единственный документ, по которому ЧЕЛОВЕК подключает хуки, и его командные строки не
// исполнял никто: проба была записана POSIX-синтаксисом (`< /dev/null`, `printf`), а на оболочке владельца
// (Windows PowerShell 5.1) первая строка — ошибка разбора, второй команды нет вовсе. Теперь README несёт по
// блоку на оболочку (```sh · ```powershell), а свод ИСПОЛНЯЕТ каждую строку каждого блока в ЕЁ оболочке на
// развёрнутой копии и читает вывод. Ожидания — ПО ПОЗИЦИИ строки: новая строка в README краснит счёт, пока
// её ожидание не выписано здесь (тот же ход, что у оси имён: конфиг без названного контракта падает).
// Строка кладётся в ФАЙЛ сценария и запускается по пути — не через argv оболочки (EXP-0121, EXP-0034).
// Окон и звука нет: оболочки запускаются скрыто (`windowsHide`), stdin оболочки закрыт, срок вызова жёсткий.
// ЧЕГО ЭТОТ ЗАПУСК НЕ ВИДИТ (судья сессии 67, мутант J1): закрытый stdin отдаёт хуку EOF мгновенно, поэтому строка,
// потерявшая свой пустой stdin (`< /dev/null`, `'' |`), здесь не зависает и НЕ краснеет — 87 из 87 зелёных. Прежняя
// редакция этого комментария утверждала обратное («строка, ждущая терминала, краснеет») о проверке, которой не было.
// Грабля README — хук, запущенный руками БЕЗ stdin, ждёт терминал — ловится только по ТЕКСТУ строки: статический
// ассерт ниже требует, чтобы каждая строка каждого блока давала хуку stdin перенаправлением или конвейером.
console.log('\n=== s14: проба из README исполняется в оболочке адресата (bugs/121 F9) ===');
const readmeTxt = (() => { try { return readFileSync(join(S, '.kaif', 'hooks', 'README.md'), 'utf8'); } catch { return ''; } })();
const smokeBlocks = (lang) => [...readmeTxt.matchAll(new RegExp('^[ \\t]*```' + lang + '[ \\t]*\\r?\\n([\\s\\S]*?)^[ \\t]*```[ \\t]*$', 'gm'))]
  .map((m) => m[1].split(/\r?\n/).map((l) => l.trim()).filter(Boolean));
const SMOKE_EXPECT = [
  ['приказ таймера (маркера нет)', (o) => /no refresh witness/.test(o) && parseHook(o).hookSpecificOutput?.hookEventName === 'UserPromptSubmit'],
  ['приказ исполнить /resume', (o) => isResumeOrder(o)],
  ['тишина', (o) => o === ''],
];
const shBlocks = smokeBlocks('sh'), psBlocks = smokeBlocks('powershell');
ok(shBlocks.length === 1 && psBlocks.length === 1, 's14 проба README: по ОДНОМУ блоку на оболочку — ```sh и ```powershell', `sh: ${shBlocks.length} · powershell: ${psBlocks.length}`);
ok((shBlocks[0] || []).length === SMOKE_EXPECT.length && (psBlocks[0] || []).length === SMOKE_EXPECT.length,
   `s14 проба README: в каждом блоке ровно ${SMOKE_EXPECT.length} строки — у каждой выписано ожидание по позиции`,
   `sh: ${(shBlocks[0] || []).length} · powershell: ${(psBlocks[0] || []).length}`);
// UB3 (2.10, тикет #151; судья закрытия сессии 99): слой инструмента агента съедает один уровень обратных косых, поэтому строка пробы с
// косой (`\\n` в JSON) у агента исполняется иначе, чем из файла, — прогон из файла ниже этого не видит, а текст строки видит
const slashed = [...(shBlocks[0] || []), ...(psBlocks[0] || [])].filter((l) => l.includes('\\'));
ok((shBlocks[0] || []).length > 0 && slashed.length === 0, 's14 проба README (UB3, #151): ни одна строка пробы не несёт обратной косой — слой инструмента агента съедает один уровень', slashed.join(' | '));
// Статическая половина оси (F1 судьи сессии 67). Пустой набор строк — красный, а не пустая истина: на сборке без блоков
// ассерт обязан упасть вместе с остальными, иначе он зеленеет тем охотнее, чем меньше README обещает.
// Обе ветки привязаны к САМОМУ ХУКУ, хвост после « #» срезается (находка 2 лёгкого судьи дельты f4915af: строки
// `node <хук> # < /dev/null` и `node <хук> | node -e …` проходили 88/0 — первая редакция видела форму текста, а не то,
// что stdin получает ХУК).
const HOOK_CALL = 'node\\s+\\.kaif/hooks/\\S+';
const FED_BY_REDIRECT = new RegExp(HOOK_CALL + '\\s*<\\s*/dev/null\\s*$');
const FED_BY_PIPE = new RegExp('\\|\\s*' + HOOK_CALL + '\\s*$');
const feedsStdin = (line) => { const code = line.replace(/\s#.*$/, ''); return FED_BY_REDIRECT.test(code) || FED_BY_PIPE.test(code); };
const smokeLines = [...(shBlocks[0] || []).map((l) => ['sh', l]), ...(psBlocks[0] || []).map((l) => ['powershell', l])];
const starving = smokeLines.filter(([, l]) => !feedsStdin(l));
ok(smokeLines.length > 0 && starving.length === 0,
   's14 проба README: каждая строка каждого блока даёт хуку stdin (перенаправление или конвейер) — запущенный руками без него хук ждёт терминал',
   smokeLines.length ? (starving.map(([t, l]) => `[${t}] ${l}`).join(' · ') || `все ${smokeLines.length} строк кормят stdin`) : 'в README нет ни одной строки пробы');
// POSIX-оболочка на Windows — ТОЛЬКО bash из поставки Git: `bash.exe` из PATH может оказаться WSL, а это другой мир файлов.
const gitBash = (() => {
  if (process.platform !== 'win32') return '/bin/sh';
  try {
    const cand = resolve(execFileSync('git', ['--exec-path'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(), '..', '..', '..', 'bin', 'bash.exe');
    return existsSync(cand) ? cand : null;
  } catch { return null; }
})();
const SHELLS = [
  { tag: 'sh', ext: 'sh', exe: gitBash, args: [], lines: shBlocks[0] || [], why: 'POSIX-оболочка не найдена (на Windows ищется bash поставки Git)' },
  { tag: 'powershell', ext: 'ps1', exe: process.platform === 'win32' ? 'powershell.exe' : null,
    args: ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File'], lines: psBlocks[0] || [],
    why: 'Windows PowerShell есть только на Windows — блок ```powershell на этой платформе не исполнялся' },
];
const SM = join(ROOT, 'smoke-fx'); seedHooks(SM);             // развёрнутые хуки, маркера НЕТ — как велит README
for (const sh of SHELLS) {
  if (!sh.exe) { console.log(`⚪ SKIPPED [${sh.tag}]: ${sh.why}`); continue; }
  const outs = sh.lines.map((line, i) => {
    const file = join(SM, `smoke-${sh.tag}-${i + 1}.${sh.ext}`);
    writeFileSync(file, line + '\n');
    try { return execFileSync(sh.exe, [...sh.args, file], { cwd: SM, stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000, windowsHide: true }).toString().trim(); }
    catch (e) { return `<SHELL-FAILED: ${String(e.message).slice(0, 160)}>`; }
  });
  SMOKE_EXPECT.forEach(([what, judge], i) => ok(judge(outs[i] ?? '<строки нет>'),
    `s14 проба README [${sh.tag}] строка ${i + 1}: ${what}`, `${sh.lines[i] || '<строки нет>'} → ${String(outs[i]).slice(0, 140)}`));
}

// ---------------------------------------------------------------- O5: образцы под другие системы
// Фаза O5 (план 60): у каждой системы с ПОДТВЕРЖДЁННЫМ живым контрактом — свой образец конфига.
// Стережём три класса, каждый из которых уже ронял поставки в поле:
//   (1) образец — валидный JSON и адресует РЕАЛЬНО развёрнутые скрипты (битая ссылка выглядит
//       поставкой и молча не работает);
//   (2) образец называет свою форму вывода явно (--emit), а не полагается на автоопределение;
//   (3) ОБРАТНАЯ проверка честности: образец НЕ ссылается на хук, который система не тянет —
//       иначе таблица README обещает одно, а файл делает другое.
console.log('\n=== s14: образцы конфигов под другие агентские системы (фаза O5) ===');
const readJson = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } };
// Ассерты смотрят на ИСПОЛНЯЕМЫЕ строки, а не на весь файл: образцы несут пояснительные ключи
// `_readme`/`_why_…`, где имена скриптов и флаги упоминаются ПРОЗОЙ. Первый прогон этого свода
// покраснел ровно на этом (проза Codex объясняет, почему --emit не нужен, — и текстовый греп
// счёл это флагом). Собираем значения ключей command/bash/powershell рекурсивно — то, что
// система реально запустит.
const CMD_KEYS = new Set(['command', 'bash', 'powershell', 'commandWindows']);
const commandsOf = (node, acc = []) => {
  if (Array.isArray(node)) node.forEach((n) => commandsOf(n, acc));
  else if (node && typeof node === 'object')
    for (const [k, v] of Object.entries(node)) {
      if (CMD_KEYS.has(k) && typeof v === 'string') acc.push(v);
      else commandsOf(v, acc);
    }
  return acc;
};
const sampleTxt = (f) => commandsOf(readJson(join(S, '.kaif', 'hooks', f))).join('\n');
// система → [файл образца, форма вывода]. ВОЗМОЖНОСТИ систем (какой хук образец обязан нести, какого — нет) здесь больше не копия:
// единственный источник — таблица README модуля «System × Canon after compaction · Hourly timer · STATUS guard», разобранная ниже
// (bugs/118 №3, 2.9 HK: три рукописные копии без связи — мутант ячейки ❌ → ✅ проходил сборку, пары и свод зелёными).
const SAMPLES = [
  ['Codex', 'sample-codex-hooks.json', null],   // Codex читает форму Claude Code дословно — флага формы у него быть НЕ должно
  ['Cursor', 'sample-cursor-hooks.json', 'cursor'],
  ['Copilot', 'sample-copilot-hooks.json', 'copilot'],
  ['Antigravity', 'sample-antigravity-hooks.json', 'antigravity'],
];
// Хуки только Claude Code: поле prompt и запись сессии чужих событий с доки не сняты — образцы их не обещают (README модуля)
const CLAUDE_ONLY = ['prompt-resume-word.mjs', 'knowledge-moment.mjs', 'context-window.mjs', 'test-after-code.mjs'];   // MM2: события инструментов Claude Code — чужой контракт не снят
// bugs/118 №2 (2.9 HK): форма вывода судится ТОКЕНАМИ команды, а не подстрокой — у каждой команды, зовущей скрипт модуля, ровно один
// `--emit` ровно с этим значением (`--emit cursorX` и лишний `--emit cursor` ПЕРЕД требуемым проходили `includes`).
const emitsOf = (cmd) => { const t = cmd.split(/\s+/); return t.flatMap((w, i) => (w === '--emit' ? [t[i + 1] ?? ''] : [])); };
for (const [sys, file, shape] of SAMPLES) {
  const json = readJson(join(S, '.kaif', 'hooks', file));
  ok(json !== null, `s14/O5 ${sys}: образец ${file} — валидный JSON`);
  const txt = sampleTxt(file);
  if (sys === 'Codex') {
    ok(['prompt-resume-word.mjs','knowledge-moment.mjs','codex-context.mjs','test-after-code.mjs'].every(m => txt.includes('.kaif/hooks/' + m)),
      's14 Codex: вход, знания, монитор окна и проверка тестового долга подключены');
  } else ok(CLAUDE_ONLY.every((m) => !txt.includes(`.kaif/hooks/${m}`)),
     `s14/O5 ${sys}: образец НЕ обещает хуки только Claude Code (${CLAUDE_ONLY.join(', ')})`);
  const calls = commandsOf(json).filter((c) => /\.kaif\/hooks\/[\w-]+\.mjs/.test(c));
  const bad = calls.filter((c) => { const e = emitsOf(c); return shape ? !(e.length === 1 && e[0] === shape) : e.length !== 0; });
  ok(calls.length > 0 && bad.length === 0,
     `s14/O5 ${sys}: каждая команда образца ${shape ? `несёт ровно один --emit ${shape}` : 'без --emit (контракт референса)'} (bugs/118 №2)`, bad.join(' · ') || 'команд нет');
}
// Таблица возможностей README → что образец обязан и не должен нести. Ячейка ✅ — скрипт колонки в образце есть, ❌ — его нет; строка с
// образцом, пропавшая из таблицы, и ячейка без ✅/❌ — красные. Разбор по неэкранированной `|` (в ячейках бывает `\|`).
const CAP_COLUMNS = [['Canon after compaction', 'session-start-refresh.mjs'], ['Hourly timer', 'prompt-refresh-timer.mjs'], ['STATUS guard', 'stop-status-guard.mjs']];
const tableCells = (line) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
const capRows = (() => {
  const lines = readmeTxt.split(/\r?\n/);
  const h = lines.findIndex((l) => /^\|\s*System\s*\|\s*Sample\s*\|/.test(l));
  if (h < 0) return [];
  const head = tableCells(lines[h]);
  const rows = [];
  for (let i = h + 2; i < lines.length && lines[i].startsWith('|'); i++) {
    const cells = tableCells(lines[i]);
    rows.push(Object.fromEntries(head.map((k, j) => [k, cells[j] || ''])));
  }
  return rows;
})();
const sampleOfRow = (r) => (String(r.Sample || '').match(/`([\w.-]+\.json)`/) || [])[1];
const SAMPLE_FILES = ['settings-fragment.json', ...SAMPLES.map((s) => s[1])];
const tableRows = capRows.filter((r) => SAMPLE_FILES.includes(sampleOfRow(r)));
ok(tableRows.length === SAMPLE_FILES.length,
   `s14/O5 таблица README: строка на каждый образец модуля (${tableRows.length} из ${SAMPLE_FILES.length}; bugs/118 №3)`);
for (const r of tableRows) {
  const file = sampleOfRow(r);
  const txt = file === 'settings-fragment.json' ? fragTxt : sampleTxt(file);
  const diff = CAP_COLUMNS.flatMap(([col, script]) => {
    const cell = String(r[col] || ''); const has = txt.includes(`.kaif/hooks/${script}`);
    const want = cell.startsWith('✅') ? true : cell.startsWith('❌') ? false : null;
    return want === has ? [] : [`«${col}» = ${cell.slice(0, 40) || '<пусто>'}, а ${script} в образце ${has ? 'есть' : 'нет'}`];
  });
  ok(diff.length === 0, `s14/O5 таблица README ↔ ${file}: три ячейки возможностей совпадают с тем, что образец несёт (bugs/118 №3)`, diff.join(' · '));
}

// ------------------------------------------------- ОСЬ ИМЁН СОБЫТИЙ (bugs/66 №4)
// Критерий 3 плана 60 — «имена событий совпадают с подтверждённым контрактом» — не стерёг НИКТО.
// Все ассерты выше читают ЗНАЧЕНИЯ ключей command/bash/powershell, то есть ЧЕМ хук запускается, и
// ни один не читает КЛЮЧИ, то есть КОГДА он запускается. Подмена регистра `sessionStart` →
// `SessionStart` у Cursor и подмена события `PreInvocation` → `PreToolUse` у Antigravity проходили
// зелёными — а конфиг с чужим именем события НЕ СРАБОТАЕТ НИКОГДА, причём молча, неотличимо от
// неподключённого модуля.
//
// Охват ВЫЧИСЛЯЕТСЯ: судятся все образцы, найденные в развёрнутом модуле, и образец без
// названного контракта ПАДАЕТ, а не пропускается, — новый образец краснеет ровно до тех пор, пока
// его события не выписаны. Ожидаемые имена взяты из `researches/19` (контракт снят живым fetch
// 2026-08-07), а НЕ из самих образцов: проверка, читающая проверяемое, делит с ним слепое пятно
// (EXP-0047, и ровно этот механизм породил вхождение №1 этого же бага).
console.log('\n=== s14/O5: имена событий образцов против подтверждённого контракта (bugs/66 №4) ===');
const EVENT_CONTRACT = {
  // bugs/118 F1: фрагмент Claude Code — ЕДИНСТВЕННЫЙ конфиг, который владелец мержит себе руками, — в ось
  // не попадал: охват брался по паттерну имени `sample-*.json`. Теперь судится каждый `*.json` модуля.
  // 2.10 MM2: PostToolUse · PostToolUseFailure — справка вендора code.claude.com/docs/en/hooks, сверка шага MM1 2026-11-06 (plans/138).
  'settings-fragment.json':        ['PostToolUse', 'PostToolUseFailure', 'PreToolUse', 'SessionStart', 'Stop', 'UserPromptSubmit'], // researches/19 §Claude Code (таблица событий); PreToolUse (2.8) ушло с хуком pretool-owner-word — 2.9 WH, тикет #144; вернулось с хуком часов — 2.10 PT1, контракт `updatedInput` — researches/41
  'sample-codex-hooks.json':       ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'SubagentStart', 'Stop', 'Interrupt', 'PreCompact'],
  'sample-cursor-hooks.json':      ['sessionStart'],                      // researches/19 §Cursor
  'sample-copilot-hooks.json':     ['sessionStart'],                      // researches/19 §GitHub Copilot
  'sample-antigravity-hooks.json': ['PreInvocation'],                     // researches/19 §Google Antigravity
};
// `hooks` — структурный контейнер конфигов формы Claude Code, никогда не имя события.
const CONTAINER_KEYS = new Set(['hooks']);
const eventNamesOf = (node, acc = new Set()) => {
  if (Array.isArray(node)) { node.forEach((n) => eventNamesOf(n, acc)); return acc; }
  if (!node || typeof node !== 'object') return acc;
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('_')) continue;                        // пояснительные ключи образца — проза
    if (!CONTAINER_KEYS.has(k) && Array.isArray(v) && v.length && v.every((e) => e && typeof e === 'object')) acc.add(k);
    eventNamesOf(v, acc);
  }
  return acc;
};
const contractDiff = (file, json) => {
  const want = [...(EVENT_CONTRACT[file] || [])].sort();
  const got = [...eventNamesOf(json)].sort();
  return { want, got, extra: got.filter((e) => !want.includes(e)), missing: want.filter((e) => !got.includes(e)) };
};
// Охват — СОСТАВ модуля, а не паттерн имени (bugs/118 F1): конфиг с любым именем либо несёт названный
// контракт, либо краснит ось. Терпимое чтение каталога: на красном прогоне без модуля свод досчитывает остальное.
const samplesOnDisk = (() => { try { return readdirSync(join(S, '.kaif', 'hooks')).filter((n) => /\.json$/.test(n)).sort(); } catch { return []; } })();
ok(samplesOnDisk.includes('settings-fragment.json') && samplesOnDisk.length > 1,
   `s14/O5 ось имён: конфиги найдены в развёрнутом модуле, фрагмент Claude Code среди них (${samplesOnDisk.length})`, samplesOnDisk.join(', '));
for (const f of samplesOnDisk) {
  if (!EVENT_CONTRACT[f]) {
    ok(false, `s14/O5 ось имён: у образца ${f} НЕ НАЗВАН контракт событий — выпиши его из researches/19`);
    continue;
  }
  const d = contractDiff(f, readJson(join(S, '.kaif', 'hooks', f)));
  ok(d.extra.length === 0 && d.missing.length === 0,
     `s14/O5 ось имён ${f}: события совпадают с контрактом (${d.want.join(', ')})`,
     `лишние: [${d.extra.join(', ')}] · недостающие: [${d.missing.join(', ')}]`);
}
// Мутационное доказательство живёт В СВОДЕ, а не в сессии: смертный скретчпад = смертная
// верификация (EXP-0016). Адресаты названы ДО прогона (EXP-0059) — обе формы из bugs/66 Repro п. 4:
// подмена РЕГИСТРА и подмена на ЧУЖОЕ СУЩЕСТВУЮЩЕЕ событие той же системы. Мутируем разобранную
// КОПИЮ в памяти — файл образца не трогается (EXP-0077).
for (const [f, from, to] of [['sample-cursor-hooks.json', 'sessionStart', 'SessionStart'],
                             ['sample-antigravity-hooks.json', 'PreInvocation', 'PreToolUse']]) {
  const p = join(S, '.kaif', 'hooks', f);
  const bytesBefore = readFileSync(p);
  const mutated = JSON.parse(JSON.stringify(readJson(p)).split(`"${from}"`).join(`"${to}"`));
  const d = contractDiff(f, mutated);
  ok(d.extra.includes(to) && d.missing.includes(from),
     `s14/O5 ось имён: мутация ${f} (${from} → ${to}) КРАСНАЯ — ось читает ключи, а не значения`,
     `лишние: [${d.extra.join(', ')}] · недостающие: [${d.missing.join(', ')}]`);
  ok(Buffer.compare(bytesBefore, readFileSync(p)) === 0,
     `s14/O5 ось имён: доказательство не тронуло сам образец ${f} (побайтная сверка до/после)`);
}

// ------------------------------------------------- ОСЬ ПАР «скрипт ↔ событие» (bugs/118 F1)
// Ось имён судит, КАКИЕ события названы, и не судит, КАКОЙ скрипт под каким стоит: мутант, где
// `prompt-resume-word.mjs` и `stop-status-guard.mjs` поменяны местами, проходил свод 68/68 зелёным — а приказ
// `/resume` на `Stop` не приходит никогда, и оба хука умирают молча, неотличимо от неподключённого модуля.
// Ожидаемая пара берётся из ШАПКИ самого развёрнутого скрипта (`Claude Code event: <Имя>`) — не из конфига
// и не из таблицы в этом своде: третьей рукописной копии того же факта ось НЕ заводит (класс bugs/118 —
// страж судит копию истины). Судятся конфиги формы Claude Code — фрагмент и образец Codex (README модуля:
// «same field names»); у остальных образцов один скрипт на одно событие, их пару держат ось имён и матрица
// `must`/`mustNot` вместе. Адресат мутанта назван заранее (EXP-0059): обмен двух скриптов во фрагменте
// краснит ровно ассерт пар фрагмента — ось имён и текстовый ассерт «адресует все четыре» остаются зелёными.
console.log('\n=== s14: каждый скрипт стоит под СВОИМ событием (bugs/118 F1) ===');
const PAIR_AXIS = ['settings-fragment.json', 'sample-codex-hooks.json'];
const deployCodexProbe = spawnSync(process.execPath,
  [join(REPO, 'tools', 'sandbox', 'probes', 'codex-window.mjs'), join(S, '.kaif', 'hooks')],
  { encoding: 'utf8' });
ok(deployCodexProbe.status === 0 && deployCodexProbe.stdout.includes('PASS: thread identity'),
   's14 Codex: deployed context hooks enforce closure, preserve handover and veto automatic compaction',
   deployCodexProbe.stderr || deployCodexProbe.stdout);
// 2.10 PT1: шапка скрипта называет ОДНО событие («Claude Code event: X») или НЕСКОЛЬКО («Claude Code events: X and Y (…)») — хук часов
// стоит под двумя; набор событий берётся словами из названного списка событий Claude Code, не любым словом в регистре PascalCase
// (иначе «MultiEdit» в скобке стал бы событием)
const CC_EVENTS = ['SessionStart', 'SessionEnd', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Stop', 'SubagentStart', 'SubagentStop', 'PreCompact', 'Notification'];
const headerEventsOf = (script, codex = false) => {
  try {
    const source = readFileSync(join(S, '.kaif', 'hooks', script), 'utf8');
    const line = (codex && source.match(/Codex events?: ([^\n]+)/)?.[1]) || source.match(/Claude Code events?: ([^\n]+)/)?.[1] || '';
    return [...CC_EVENTS, 'Interrupt'].filter((e) => new RegExp(`\\b${e}\\b`).test(line.replace(/\([^)]*\)/g, '')));
  } catch { return []; }
};
const headerEventOf = (script) => headerEventsOf(script).join('|') || null;
const stringsOf = (node, acc = []) => {
  if (typeof node === 'string') acc.push(node);
  else if (Array.isArray(node)) node.forEach((n) => stringsOf(n, acc));
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) if (!k.startsWith('_')) stringsOf(v, acc);
  return acc;
};
// [скрипт, событие] обходом КЛЮЧЕЙ события (тот же признак события, что у `eventNamesOf`), а не текста файла
const pairsOf = (json) => {
  const acc = [];
  const walk = (node) => {
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (!node || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('_')) continue;
      const isEvent = !CONTAINER_KEYS.has(k) && Array.isArray(v) && v.length && v.every((e) => e && typeof e === 'object');
      if (isEvent) { for (const s of stringsOf(v)) for (const m of s.matchAll(/\.kaif\/hooks\/([\w-]+\.mjs)/g)) acc.push([m[1], k]); }
      else walk(v);
    }
  };
  walk(json);
  return acc;
};
const pairDiff = (json, codex = false) => pairsOf(json).filter(([script, event]) => !headerEventsOf(script, codex).includes(event))
  .map(([script, event]) => `${script} стоит под ${event}, а его шапка называет ${headerEventOf(script)}`);
for (const f of PAIR_AXIS) {
  const json = readJson(join(S, '.kaif', 'hooks', f));
  const pairs = json ? pairsOf(json) : [];
  const bad = json ? pairDiff(json, f === 'sample-codex-hooks.json') : ['конфиг не читается'];
  ok(pairs.length > 0 && bad.length === 0, `s14 ось пар ${f}: каждый скрипт стоит под событием из своей шапки (${pairs.length} пар)`, bad.join(' · '));
}
{
  // 2.10 PT1: каждый развёрнутый скрипт подключён ровно под каждым событием своей шапки, по одному разу (хук часов — дважды, двумя событиями)
  const fragPairs = pairsOf(readJson(join(S, '.kaif', 'hooks', 'settings-fragment.json')) || {}).map(([s, e]) => `${s}@${e}`).sort();
  const wantPairs = HOOK_FILES.slice(0, 10).flatMap((s) => headerEventsOf(s).map((e) => `${s}@${e}`)).sort();
  // сессия 100: шестнадцатая пара — ворота закрытия хука окна под PreToolUse (шапка хука называет событие; состав сверяется целиком, как прежде)
  ok(fragPairs.length === 16 && JSON.stringify(fragPairs) === JSON.stringify(wantPairs),
     's14 ось пар: фрагмент подключает десять развёрнутых скриптов, каждый под каждым событием шапки один раз — шестнадцать пар (PT: окно контекста — три события, третье — ворота закрытия, сессия 100; 2.9 WH: два хука слова владельца сняты; 2.10 PT1: хук часов; PT2: преамбула субагенту; PT5: прощание; MM2: хук знаний — три события)', fragPairs.join(', '));
  // Мутационное доказательство живёт В СВОДЕ (EXP-0016): обмен двух скриптов в разобранной КОПИИ (EXP-0077).
  const p = join(S, '.kaif', 'hooks', 'settings-fragment.json');
  const bytesBefore = (() => { try { return readFileSync(p); } catch { return Buffer.alloc(0); } })();
  const swapped = JSON.parse(JSON.stringify(readJson(p))
    .split('prompt-resume-word.mjs').join('@@SWAP@@').split('stop-status-guard.mjs').join('prompt-resume-word.mjs').split('@@SWAP@@').join('stop-status-guard.mjs'));
  const bad = swapped ? pairDiff(swapped) : [];
  ok(bad.length === 2 && bad.some((b) => b.startsWith('prompt-resume-word.mjs стоит под Stop')) && bad.some((b) => b.startsWith('stop-status-guard.mjs стоит под UserPromptSubmit')),
     's14 ось пар: мутация фрагмента (resume-word ↔ stop-status-guard) КРАСНАЯ и называет обе пары', bad.join(' · '));
  ok(bytesBefore.length > 0 && Buffer.compare(bytesBefore, (() => { try { return readFileSync(p); } catch { return Buffer.alloc(0); } })()) === 0,
     's14 ось пар: доказательство не тронуло сам фрагмент (побайтная сверка до/после)');
}

// поведение форм: один приказ, четыре конверта (проверяется на РАЗВЁРНУТЫХ копиях)
const emitOut = (script, args, input) => {
  try { return execFileSync(process.execPath, [join(S, '.kaif', 'hooks', script), ...args], { input: JSON.stringify(input), cwd: S }).toString(); }
  catch (e) { return `<HOOK-CRASH: ${String(e.message).slice(0, 120)}>`; }
};
const cursorJs = parseHook(emitOut('session-start-refresh.mjs', ['--emit', 'cursor'], { source: 'clear', cwd: S }));
ok(typeof cursorJs.additional_context === 'string' && /re-read core/.test(cursorJs.additional_context),
   's14/O5 форма cursor: плоское additional_context (snake_case) с тем же приказом');
ok(cursorJs.hookSpecificOutput === undefined, 's14/O5 форма cursor: конверта Claude Code НЕТ');
const copilotJs = parseHook(emitOut('session-start-refresh.mjs', ['--emit', 'copilot'], { source: 'compact', cwd: S }));
ok(typeof copilotJs.additionalContext === 'string' && /re-read core/.test(copilotJs.additionalContext),
   's14/O5 форма copilot: плоское additionalContext (camelCase)');
rmSync(marker, { force: true }); // маркера нет → таймер обязан говорить
const agJs = parseHook(emitOut('prompt-refresh-timer.mjs', ['--emit', 'antigravity'], { cwd: S }));
ok(Array.isArray(agJs.injectSteps) && typeof agJs.injectSteps[0]?.ephemeralMessage === 'string'
   && /re-read core/.test(agJs.injectSteps[0].ephemeralMessage),
   's14/O5 форма antigravity: injectSteps — МАССИВ ОБЪЕКТОВ с ephemeralMessage, не строк');
// неизвестная форма — конверт референса, НИКОГДА не тишина (опечатка в образце обязана быть видна)
const junkJs = parseHook(emitOut('session-start-refresh.mjs', ['--emit', 'no-such-shape'], { source: 'clear', cwd: S }));
ok(junkJs.hookSpecificOutput?.additionalContext?.length > 0,
   's14/O5 неизвестная форма: фолбэк на конверт референса, не молчание');

// ---------------------------------------------------------------- деплой БЕЗ хуков не краснеет
// Инвариант §9.10 в семантике машинерии: опциональность = АКТИВАЦИЯ, не наличие файлов.
// (1) Хуки НЕ ПОДКЛЮЧЕНЫ — в песочнице нет ни .claude/settings.json, ни какого-либо гейта,
//     требующего wiring, — check зелёный (первый check выше уже это доказал; здесь явно).
// (2) Контраст целостности: УДАЛЕНИЕ файлов модуля — MISSING, ровно как у tool-модулей
//     (прецедент проверен живьём: rm .kaif/tools/kaif-provenance.mjs → check exit 1 MISSING).
// ---------------------------------------------------------------- SW2: поставленное ПОДКЛЮЧЕНО (2.9, тикет #115)
// Слово владельца KAIF в поле: всё, что KAIF приносит в поставке, подключать без вопроса владельцу проекта. Команда
// машинерии `wire-hooks` вливает фрагмент в .claude/settings.json АДДИТИВНО: записи владельца и их порядок живы, повтор —
// побайтно тот же файл, отступ · CRLF · BOM файла сохранены, битый файл не тронут (выход 1), ключ "hooks": "off" — ничего
// не пишется, хук, уже подключённый в settings.local.json, не дублируется; `check` называет поставленный, но не подключённый
// хук (предупреждение, выход 0), схема маркера знает ключ; чекпоинт `wire-hooks` исполняет свой гейт. Каждый случай — на
// СВОЕЙ копии развёрнутого S (до того, как свод ниже снимет модуль). Красный — на сборке 2.8 (шов KAIF_DIST): команды нет.
console.log('\n=== s14: SW2 — поставленные хуки подключает wire-hooks (2.9, #115) ===');
// stdout и stderr вместе: предупреждения `check` идут в stderr при выходе 0, а `run` выше читает только stdout успеха
const runAll = (cwd, args) => {
  const p = spawnSync(process.execPath, [join(cwd, '.kaif', 'kaif-core.mjs'), ...args], { cwd, encoding: 'utf8' });
  return { code: p.status, out: `${p.stdout || ''}${p.stderr || ''}` };
};
const BOM_CHAR = String.fromCharCode(0xfeff);
const scriptOfCmd = (h) => ([h.command, ...(h.args || [])].join(' ').match(/hooks[\\/]([\w.-]+\.mjs)/) || [])[1];
const scriptsOf = (hooksObj) => Object.entries(hooksObj || {}).flatMap(([ev, groups]) =>
  (Array.isArray(groups) ? groups : []).flatMap((g) => (g.hooks || []).map((h) => `${ev}:${scriptOfCmd(h)}`)).filter((s) => !s.endsWith(':undefined')));
const FRAG = readJson(join(S, '.kaif', 'hooks', 'settings-fragment.json')) || {};
const WANT = scriptsOf(FRAG.hooks).sort();
ok(WANT.length === 16, 's14 SW2: фрагмент несёт шестнадцать записей (2.10 HC8: хук тестирования — под PostToolUse и Stop; сессия 100: ворота хука окна — под PreToolUse) «событие:хук» — эталон для случаев ниже (2.9 WH: два сняты; 2.10 PT1: хук часов под UserPromptSubmit и PreToolUse; PT2: преамбула субагенту под PreToolUse; PT5: прощание под Stop)', WANT.join(' · '));
let wcase = 0;
const wcopy = (settings, local) => {
  const d = join(ROOT, `wire-${++wcase}`);
  cpSync(S, d, { recursive: true });
  mkdirSync(join(d, '.claude'), { recursive: true });
  if (settings != null) writeFileSync(join(d, '.claude', 'settings.json'), settings);
  if (local != null) writeFileSync(join(d, '.claude', 'settings.local.json'), local);
  return d;
};
const setMarker = (d, patch) => {
  const p = join(d, '.kaif', 'kaif.json');
  writeFileSync(p, JSON.stringify({ ...readJson(p), ...patch }, null, 2) + '\n');
};
const settingsOf = (d) => { try { return readFileSync(join(d, '.claude', 'settings.json'), 'utf8'); } catch { return null; } };
// Файл владельца: свой PreToolUse-страж, права, отступ в четыре пробела — всё это обязано пережить вливание
const OWNER_OBJ = { permissions: { allow: ['Bash(ls:*)'] }, hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'echo owner-guard' }] }] } };
const OWNER_SETTINGS = JSON.stringify(OWNER_OBJ, null, 4) + '\n';

// (1) не подключено → `check` называет, выход 0
let W = wcopy(null, null), wr = runAll(W, ['check']);
ok(wr.code === 0 && new RegExp(`${WANT.length} delivered hook\\(s\\) not wired`).test(wr.out) && /wire-hooks/.test(wr.out),
   's14 SW2: поставленные хуки не подключены → `check` называет их числом и командой, выход 0 (предупреждение, не отказ)', wr.out.slice(-300));

// (2) файл владельца с чужим хуком → свои записи живы и первыми, все наши записи фрагмента добавлены (число — из эталона WANT), отступ сохранён
W = wcopy(OWNER_SETTINGS, null); wr = runAll(W, ['wire-hooks']);
let wj = null; try { wj = JSON.parse(settingsOf(W)); } catch { /* ассерт ниже честно красный */ }
ok(wr.code === 0 && wj && JSON.stringify(wj.permissions) === JSON.stringify(OWNER_OBJ.permissions)
   && JSON.stringify(wj.hooks.PreToolUse[0]) === JSON.stringify(OWNER_OBJ.hooks.PreToolUse[0])
   && WANT.every((s) => scriptsOf(wj.hooks).includes(s)) && /\n {4}"permissions"/.test(settingsOf(W) || ''),
   `s14 SW2: wire-hooks — чужой PreToolUse владельца и его права сохранены и стоят первыми, ${WANT.length} записей хуков KAIF добавлены (группы часов и преамбулы — после группы владельца в его PreToolUse), отступ 4 сохранён`, `${wr.out.slice(-300)} | ${String(settingsOf(W)).slice(0, 200)}`);
const wiredOnce = settingsOf(W);
wr = runAll(W, ['wire-hooks']);
ok(wr.code === 0 && settingsOf(W) === wiredOnce && /already wired/.test(wr.out),
   's14 SW2: повторный wire-hooks — побайтно тот же файл («already wired»)', wr.out.slice(-200));
wr = runAll(W, ['check']);
ok(wr.code === 0 && !/not wired/.test(wr.out), 's14 SW2: после вливания `check` молчит о подключении', wr.out.slice(-300));
// (2b) J-SW2 (функциональный прогон по клонам пяти живых развёртываний 2.8, 2026-10-14): владельцы скопировали ОБРАЗЕЦ поставки — массивы
// строк в одну строку (`"args": ["…"]`) — и голый JSON.stringify разворачивал каждый. 2.9 WH (тикет #144): на пути поля 2.8 → 2.9 в
// таком файле стоит снятый хук 2.8 `pretool-owner-word` (событие PreToolUse), у сборок с main — ещё и `stop-owner-answer` в группе Stop
// рядом со стражем STATUS. Фикстура — сам образец поставки, в который вставлены обе записи в его однострочной форме, плюс свой
// многострочный список прав (форма смешанная, как у одного из пяти). `wire-hooks` обязан дать ЧИСТОЕ СНЯТИЕ: файл после — побайтно
// образец с правами владельца (строки владельца на месте и в порядке, массивы в его форме), снятые записи названы поимённо.
// 2.10 PT1: во фрагменте теперь своё событие PreToolUse (хук часов) — снятая группа 2.8 у поля стоит в ТОМ ЖЕ массиве первой (запись 2.8
// была там до обновления), поэтому фикстура вставляет её группой в массив, а не вторым ключом (дубль ключа JSON.parse молча схлопнул бы)
const RETIRED_PRE = '      {\n        "hooks": [\n          {\n            "type": "command",\n            "command": "node",\n'
  + '            "args": ["${CLAUDE_PROJECT_DIR}/.kaif/hooks/pretool-owner-word.mjs"],\n            "timeout": 10\n          }\n        ]\n      },\n';
const RETIRED_STOP = ',\n          {\n            "type": "command",\n            "command": "node",\n'
  + '            "args": ["${CLAUDE_PROJECT_DIR}/.kaif/hooks/stop-owner-answer.mjs"],\n            "timeout": 10\n          }';
{
  const sample = readFileSync(join(S, '.kaif', 'hooks', 'settings-fragment.json'), 'utf8').replace(/\r\n/g, '\n');
  const withPerms = sample.replace(/^\{\n/, '{\n  "permissions": {\n    "allow": [\n      "Bash(npm test:*)",\n      "Bash(git status:*)"\n    ]\n  },\n');
  const guardTail = 'stop-status-guard.mjs"],\n            "timeout": 15\n          }';
  const owner28 = withPerms.replace('    "PreToolUse": [\n', '    "PreToolUse": [\n' + RETIRED_PRE).replace(guardTail, guardTail + RETIRED_STOP);
  ok(/pretool-owner-word/.test(owner28) && /stop-owner-answer/.test(owner28) && JSON.parse(owner28).hooks.Stop[0].hooks.length === 4
     && JSON.parse(owner28).hooks.PreToolUse.length === 4,   // снятая + часы + преамбула + ворота хука окна (сессия 100)
     's14 WH фикстура: образец поставки + снятые записи 2.8/2.9-pre в его однострочной форме + список прав владельца', owner28.slice(0, 200));
  W = wcopy(owner28, null); wr = runAll(W, ['check']);
  ok(wr.code === 0 && /still runs 2 hook\(s\) KAIF retired in 2\.9: PreToolUse → pretool-owner-word\.mjs · Stop → stop-owner-answer\.mjs/.test(wr.out) && /wire-hooks/.test(wr.out),
     's14 WH: `check` называет подключённые снятые хуки поимённо и команду, выход 0', wr.out.slice(-400));
  wr = runAll(W, ['checkpoint', 'wire-hooks']);
  ok(wr.code !== 0 && /retired, still wired: PreToolUse → pretool-owner-word\.mjs/.test(wr.out),
     's14 WH: `checkpoint wire-hooks` при подключённом снятом хуке — отказ, хук назван', wr.out.slice(-300));
  wr = runAll(W, ['wire-hooks']);
  const after = (settingsOf(W) || '').replace(/\r\n/g, '\n');
  ok(wr.code === 0 && after === withPerms && /removed PreToolUse → pretool-owner-word\.mjs/.test(wr.out) && /removed Stop → stop-owner-answer\.mjs/.test(wr.out)
     && /2 entries of retired KAIF hooks removed/.test(wr.out) && !/re-serialized/.test(wr.out),
     's14 WH: wire-hooks — чистое снятие: файл после — побайтно образец с правами владельца, страж STATUS в группе Stop на месте, снятые названы',
     `${wr.out.slice(-300)} | ${after === withPerms ? '' : 'первая разница с позиции ' + [...after].findIndex((c, i) => c !== withPerms[i])}`);
  const removedOnce = settingsOf(W);
  wr = runAll(W, ['wire-hooks']);
  ok(wr.code === 0 && settingsOf(W) === removedOnce && /already wired/.test(wr.out), 's14 WH: повторный wire-hooks после снятия — побайтно тот же файл', wr.out.slice(-200));
  wr = runAll(W, ['check']);
  ok(wr.code === 0 && !/retired/.test(wr.out) && !/not wired/.test(wr.out), 's14 WH: после снятия `check` молчит о проводке', wr.out.slice(-300));
  // владелец сам держит свой PreToolUse-страж рядом со снятым: его группа остаётся, снимается только запись KAIF
  const ownerPre = JSON.parse(owner28);
  ownerPre.hooks.PreToolUse.unshift(OWNER_OBJ.hooks.PreToolUse[0]);
  W = wcopy(JSON.stringify(ownerPre, null, 2) + '\n', null); wr = runAll(W, ['wire-hooks']);
  let pj = null; try { pj = JSON.parse(settingsOf(W)); } catch { /* ассерт ниже честно красный */ }
  // 2.10 PT1 · PT2: в PreToolUse остаются ТРИ группы — владельца первой, группа часов и группа преамбулы субагента KAIF; снятая ушла
  // сессия 100: четвёртая группа — ворота закрытия хука окна (matcher Skill)
  ok(wr.code === 0 && pj && pj.hooks.PreToolUse?.length === 4 && JSON.stringify(pj.hooks.PreToolUse[0]) === JSON.stringify(OWNER_OBJ.hooks.PreToolUse[0])
     && /clock-now\.mjs/.test(JSON.stringify(pj.hooks.PreToolUse[1])) && /subagent-preamble\.mjs/.test(JSON.stringify(pj.hooks.PreToolUse[2]))
     && /context-window\.mjs/.test(JSON.stringify(pj.hooks.PreToolUse[3]))
     && !/pretool-owner-word|stop-owner-answer/.test(settingsOf(W) || ''),
     's14 WH: свой PreToolUse владельца рядом со снятым — его группа на месте и первой, рядом группы часов и преамбулы, ушла только снятая запись KAIF', `${wr.out.slice(-200)} | ${String(settingsOf(W)).slice(0, 300)}`);
  // личный settings.local.json KAIF не правит никогда: снятый хук там назван, файл побайтно нетронут
  const localWithRetired = JSON.stringify({ hooks: { PreToolUse: JSON.parse(owner28).hooks.PreToolUse } }, null, 2) + '\n';
  W = wcopy(withPerms, localWithRetired); wr = runAll(W, ['wire-hooks']);
  const localAfter = readFileSync(join(W, '.claude', 'settings.local.json'), 'utf8');
  const wck2 = runAll(W, ['check']);
  ok(wr.code === 0 && localAfter === localWithRetired && /settings\.local\.json \(personal, never edited by KAIF\) still runs a hook KAIF retired: PreToolUse → pretool-owner-word\.mjs/.test(wr.out)
     && /settings\.local\.json still runs 1 hook\(s\) KAIF retired/.test(wck2.out),
     's14 WH: снятый хук в settings.local.json — назван (wire-hooks и check), личный файл побайтно нетронут', `${wr.out.slice(-300)} | ${wck2.out.slice(-200)}`);
  // "hooks": "off": KAIF файл не пишет и при снятом хуке — называет его и говорит снять руками
  W = wcopy(owner28, null); setMarker(W, { hooks: 'off' });
  wr = runAll(W, ['wire-hooks']); const wck3 = runAll(W, ['check']);
  ok(wr.code === 0 && settingsOf(W) === owner28 && /remove that entry by hand/.test(wr.out) && /KAIF retired in 2\.9/.test(wck3.out),
     's14 WH: "hooks": "off" — файл побайтно нетронут, снятые хуки названы с ходом «руками»', `${wr.out.slice(-200)} | ${wck3.out.slice(-200)}`);
}

// 2.9 (тикеты origin #143 · #145): подключённый таймер освежения стрелял на ПЕРВОМ промпте владельца после установки — свидетеля
// освежения не писал никто; полевой агент обошёл это, перечитав ядро на пункте study и записав маркер. Пункт теперь говорит это, а его
// отметка исполняет гейт: маркер на диске, называет перечитанное, моложе часа (интервал самого таймера). Красный — на сборке a81cc95.
{
  const MK = (d) => join(d, '.kaif', 'refresh-marker.json');
  const task = (d) => readFileSync(join(d, 'KAIF_ADAPTATION_TASK.md'), 'utf8');
  W = wcopy(null, null); rmSync(MK(W), { force: true });
  ok(/stamp the refresh witness `\.kaif\/refresh-marker\.json`/.test(task(W)), 's14 study: пункт задания установки велит записать свидетеля освежения', task(W).slice(0, 200));
  wr = runAll(W, ['checkpoint', 'study']);
  ok(wr.code !== 0 && /refresh-marker\.json is missing/.test(wr.out) && !/study done/.test(task(W)), 's14 study: отметка без маркера освежения — отказ, свидетель назван', wr.out.slice(-300));
  writeFileSync(MK(W), JSON.stringify({ at: new Date(Date.now() - 90 * 60000).toISOString(), docs: ['STATUS.md'], trigger: 'ritual:install' }) + '\n');
  wr = runAll(W, ['checkpoint', 'study']);
  ok(wr.code !== 0 && /is 90 min old/.test(wr.out), 's14 study: маркер полуторачасовой давности — отказ, возраст назван', wr.out.slice(-300));
  writeFileSync(MK(W), JSON.stringify({ at: new Date().toISOString(), docs: ['STATUS.md', 'AGENT_GUIDE.md'], trigger: 'ritual:install' }) + '\n');
  wr = runAll(W, ['checkpoint', 'study']);
  ok(wr.code === 0 && /KAIF-ADAPT: study done/.test(task(W)), 's14 study: свежий маркер с перечитанным — отметка записана', wr.out.slice(-300));
}

// (3) чекпоинт задания исполняет гейт: не подключено → отказ с командой; подключено → записан
W = wcopy(null, null); wr = runAll(W, ['checkpoint', 'wire-hooks']);
ok(wr.code !== 0 && /NOT wired/.test(wr.out) && /--verdict/.test(wr.out),
   's14 SW2: `checkpoint wire-hooks` без подключения — отказ, названы команда и запись отказа харнесса', wr.out.slice(-300));
wr = runAll(W, ['wire-hooks']);   // результат судится до следующей команды (страж немых команд, bugs/61)
// 2.10 PT1 · PT2 · PT5 · HC8 · сессия 100 (ворота окна): записи «событие:хук» (хук часов — под UserPromptSubmit и PreToolUse, преамбула и ворота окна —
// под PreToolUse); число — из эталона WANT, в тексте тоже (сессия 101: «15 из 15» пережило шестнадцатую запись)
ok(wr.code === 0 && new RegExp(`${WANT.length} of ${WANT.length} KAIF hooks added`).test(wr.out), `s14 SW2: wire-hooks на свежей копии — все записи фрагмента добавлены (${WANT.length} из ${WANT.length})`, wr.out.slice(-200));
const wck = runAll(W, ['checkpoint', 'wire-hooks']);
ok(wck.code === 0 && /wire-hooks done/.test(readFileSync(join(W, 'KAIF_ADAPTATION_TASK.md'), 'utf8')),
   's14 SW2: после wire-hooks чекпоинт записан в задании установки', wck.out.slice(-200));
// отказ харнесса не обходится — записывается его словами (researches/37): чекпоинт с --verdict пишет строку «NOT wired»
W = wcopy(null, null); wr = runAll(W, ['checkpoint', 'wire-hooks', '--verdict', 'harness refused the write']);
ok(wr.code === 0 && /wire-hooks NOT wired \(.*\): harness refused the write/.test(readFileSync(join(W, 'KAIF_ADAPTATION_TASK.md'), 'utf8')),
   's14 SW2: отказ харнесса — `checkpoint wire-hooks --verdict` записывает «NOT wired» с его словами', wr.out.slice(-200));

// (4) ключ отказа владельца: файл побайтно нетронут, `check` молчит; чужое значение ключа — находка схемы
W = wcopy(OWNER_SETTINGS, null); setMarker(W, { hooks: 'off' }); wr = runAll(W, ['wire-hooks']);
const wchk = runAll(W, ['check']);
ok(wr.code === 0 && settingsOf(W) === OWNER_SETTINGS && /opted out/.test(wr.out) && !/not wired/.test(wchk.out),
   's14 SW2: "hooks": "off" — settings.json побайтно нетронут, `check` о подключении молчит', `${wr.out.slice(-200)} | ${wchk.out.slice(-200)}`);
setMarker(W, { hooks: 'on' }); wr = runAll(W, ['check']);
ok(wr.code !== 0 && /marker schema: hooks is "on"/.test(wr.out), 's14 SW2: "hooks": "on" — находка схемы маркера (законно только "off")', wr.out.slice(-300));

// (5) BOM и CRLF файла владельца переживают вливание
W = wcopy(BOM_CHAR + OWNER_SETTINGS.replace(/\n/g, '\r\n'), null); wr = runAll(W, ['wire-hooks']);
const wraw = settingsOf(W) || '';
let wbom = null; try { wbom = JSON.parse(wraw.slice(1)); } catch { /* ассерт ниже */ }
ok(wr.code === 0 && wraw.startsWith(BOM_CHAR) && !/[^\r]\n/.test(wraw) && wbom && WANT.every((s) => scriptsOf(wbom.hooks).includes(s)),
   's14 SW2: файл с BOM и CRLF — влито, BOM и концы строк CRLF сохранены', `${wr.out.slice(-200)} | ${JSON.stringify(wraw.slice(0, 40))}`);

// (6) файл, который нельзя разобрать без догадки (комментарий), — не тронут, выход 1, причина названа
const BROKEN = '{\n  // my notes\n  "permissions": {}\n}\n';
W = wcopy(BROKEN, null); wr = runAll(W, ['wire-hooks']);
ok(wr.code === 1 && settingsOf(W) === BROKEN && /not parseable JSON/.test(wr.out),
   's14 SW2: settings.json с комментарием — выход 1, файл побайтно нетронут, причина названа', wr.out.slice(-300));

// (7) хуки уже подключены в личном settings.local.json → проектный файл не создаётся, дубля нет
W = wcopy(null, JSON.stringify({ hooks: FRAG.hooks }, null, 2) + '\n'); wr = runAll(W, ['wire-hooks']);
ok(wr.code === 0 && settingsOf(W) === null && /already wired/.test(wr.out),
   's14 SW2: хуки уже в settings.local.json — settings.json не создан, дубля нет', wr.out.slice(-200));

// (8) среди систем развёртывания нет той, что читает .claude/settings.json → писать нечего
W = wcopy(null, null); setMarker(W, { agents: ['codex'] }); wr = runAll(W, ['wire-hooks']);
ok(wr.code === 0 && settingsOf(W) === null && /nothing to wire/.test(wr.out),
   's14 SW2: развёртывание только под Codex — settings.json не создан («nothing to wire»)', wr.out.slice(-200));

console.log('\n=== s14: Kimi Code — события и контракты хуков (2.10) ===');
const runKimi = (script, input, args = [], env = process.env) => spawnSync(process.execPath,
  [join(S, '.kaif', 'hooks', script), ...args], { input: JSON.stringify(input), cwd: S, env, encoding: 'utf8', timeout: 30000 });
{
  const sidK = 'kimi-s14';
  let x = runKimi('prompt-resume-word.mjs', { hook_event_name: 'UserPromptSubmit', session_id: sidK, cwd: S, prompt: 'resume\ncontinue' }, ['--emit', 'kimi']);
  ok(x.status === 0 && x.stdout.includes('/skill:resume') && !x.stdout.trimStart().startsWith('{'),
    's14 Kimi resume: plain stdout и явный /skill:resume', `${x.status} ${x.stdout}`.slice(0, 300));
  x = runKimi('prompt-refresh-timer.mjs', { hook_event_name: 'UserPromptSubmit', session_id: sidK, cwd: S }, ['--emit', 'kimi']);
  ok(x.status === 0 && x.stdout.includes('KAIF context refresh') && !x.stdout.trimStart().startsWith('{'),
    's14 Kimi refresh: plain stdout, не Claude JSON-конверт', `${x.status} ${x.stdout}`.slice(0, 300));
  x = runKimi('session-start-refresh.mjs', { hook_event_name: 'SessionStart', session_id: sidK, cwd: S }, ['--emit', 'kimi']);
  ok(x.status === 0, 's14 Kimi SessionStart: observation-only событие принято', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('session-start-refresh.mjs', { hook_event_name: 'UserPromptSubmit', session_id: sidK, cwd: S }, ['--emit', 'kimi']);
  ok(x.status === 0 && x.stdout.includes('/skill:resume') && existsSync(join(S, '.kaif', 'kimi-refresh.json')),
    's14 Kimi SessionStart: observation-only событие оставляет pending mark, следующий промпт выдаёт приказ', x.stdout.slice(0, 300));
  x = runKimi('clock-now.mjs', { hook_event_name: 'UserPromptSubmit', session_id: sidK, cwd: S, prompt: 'work' }, ['--kimi']);
  ok(x.status === 0 && /clock-now · \d{4}-\d{2}-\d{2} /.test(x.stdout), 's14 Kimi clock: машинное время приходит plain text', x.stdout.slice(0, 200));
  x = runKimi('clock-now.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Write', tool_input: { file_path: 'x.md', content: 'at ⟦NOW⟧' } }, ['--kimi']);
  ok(x.status === 2 && x.stderr.includes('Kimi has no documented updatedInput contract'),
    's14 Kimi clock: placeholder не притворяется перезаписанным — отказ с исправлением', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('subagent-preamble.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Agent', tool_input: { prompt: 'inspect the code', description: 'inspect' } }, ['--kimi']);
  ok(x.status === 2 && x.stderr.includes('[KAIF subagent preamble v1]') && x.stderr.includes('Retry the Agent call'),
    's14 Kimi subagent: без updatedInput вызов возвращается главному агенту с полным брифом', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('knowledge-moment.mjs', { hook_event_name: 'PostToolUse', session_id: sidK, cwd: S, tool_name: 'Read', tool_input: { file_path: 'STATUS.md' } }, ['--kimi']);
  ok(x.status === 0, 's14 Kimi knowledge: PostToolUse поставил находку в очередь', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('knowledge-moment.mjs', { hook_event_name: 'UserPromptSubmit', session_id: sidK, cwd: S, prompt: '<task-notification>done</task-notification>' }, ['--kimi']);
  ok(x.status === 0 && x.stdout.includes('KAIF knowledge'),
    's14 Kimi knowledge: observation-only находка ждёт следующего UserPromptSubmit', x.stdout.slice(0, 300));
  x = runKimi('test-after-code.mjs', { hook_event_name: 'PostToolUse', session_id: sidK, cwd: S, tool_name: 'Edit', tool_input: { file_path: 'src/app.mjs' } }, ['--kimi']);
  ok(x.status === 0, 's14 Kimi test debt: PostToolUse принял изменение и записал долг', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('test-after-code.mjs', { hook_event_name: 'Stop', session_id: sidK, cwd: S }, ['--kimi']);
  ok(x.status === 2 && x.stderr.includes('src/app.mjs'), 's14 Kimi test debt: Stop блокируется через exit 2 со списком', `${x.status} ${x.stderr}`.slice(0, 300));
  // Окно Kimi (№164, D1; №167): ступени KAIF считаются от точки собственного сжатия Kimi — min(0,85 · окна, окно − 50 000); окно песочницы 200 000
  // (пол без конфига) → точка 150 000; Kimi-ступени 70 / 75 / 80 / 90 % = 105 000 / 112 500 / 120 000 / 135 000. Дом Kimi — песочный.
  const envKW = { ...process.env, KIMI_CODE_HOME: join(ROOT, 'kimi-home-window') };
  x = runKimi('context-window.mjs', { hook_event_name: 'Stop', session_id: sidK, cwd: S, usage: { inputOther: 102500, inputCacheRead: 10000, inputCacheCreation: 0 } }, ['--kimi'], envKW);
  ok(x.status === 0 && x.stdout === '', 's14 Kimi window: Stop 112 500 из точки 150 000 (75 %) — ступень ждёт: текст Stop модели не доходит', `${x.status} ${x.stdout} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'UserPromptSubmit', session_id: sidK, cwd: S, prompt: 'go on' }, ['--kimi'], envKW);
  ok(x.status === 0 && x.stdout.includes('75 % full (112500 of 150000 tokens)') && x.stdout.includes('logical cut') && x.stdout.includes('soft closure comes at 80 %'),
    's14 Kimi window: ждущая ступень 75 % сказана на следующем сообщении', `${x.status} ${x.stdout} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'Stop', session_id: sidK, cwd: S, usage: { inputOther: 128000, inputCacheRead: 0, inputCacheCreation: 0 } }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('/skill:end-chat-soft'), 's14 Kimi window: 85 % точки — exit 2 и Kimi-навык закрытия', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Read' }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('/skill:end-chat-soft'),
    's14 Kimi closure latch (bugs/150): первый обычный вызов выше 85 % отклонён', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Read' }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('/skill:end-chat-soft'),
    's14 Kimi closure latch (bugs/150): обычная работа отклоняется ПОВТОРНО, пока закрытие не начато', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Skill', tool_input: { skill: 'end-chat-soft' } }, ['--kimi'], envKW);
  ok(x.status === 0, 's14 Kimi closure latch: вызов /skill:end-chat-soft проходит', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Read' }, ['--kimi'], envKW);
  ok(x.status === 0, 's14 Kimi closure latch: вход в закрытие открывает инструменты его работы до force-порога', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'UserPromptSubmit', session_id: sidK, cwd: S, prompt: 'resume\nnew work' }, ['--kimi'], envKW);
  ok(x.status === 0 && x.stdout.includes('/skill:end-chat-soft'),
    's14 Kimi closure latch: новый промпт снова печатает требование закрытия', `${x.status} ${x.stdout}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Read' }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('/skill:end-chat-soft'),
    's14 Kimi closure latch: новый промпт на том же окне взводит незавершённое закрытие заново', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Skill', tool_input: { skill: 'end-chat-soft' } }, ['--kimi'], envKW);
  ok(x.status === 0, 's14 Kimi closure latch: повторный вход в закрытие проходит перед PostCompact', `${x.status} ${x.stderr}`.slice(0, 300));
  const forceK = { inputOther: 135000, inputCacheRead: 0, inputCacheCreation: 0 };
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Read', usage: forceK }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('/skill:end-chat-force'),
    's14 Kimi soft-to-force: прежний вход в soft не открывает работу на 90 %', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Skill', tool_input: { skill: 'end-chat-soft' }, usage: forceK }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('/skill:end-chat-force'),
    's14 Kimi soft-to-force: повторный soft на force-пороге отклонён', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Skill', tool_input: { skill: 'end-chat-force' }, usage: forceK }, ['--kimi'], envKW);
  ok(x.status === 0, 's14 Kimi soft-to-force: вход в force проходит', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Read', tool_input: { path: 'STATUS.md' }, usage: forceK }, ['--kimi'], envKW);
  ok(x.status === 0, 's14 Kimi post-force: STATUS разрешён', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Bash', tool_input: { command: 'git status --short' }, usage: forceK }, ['--kimi'], envKW);
  ok(x.status === 0, 's14 Kimi post-force: git handover разрешён', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Read', tool_input: { path: 'README.md' }, usage: forceK }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('only STATUS.md'), 's14 Kimi post-force: обычный README отклонён', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Bash', tool_input: { command: 'node tools/build-framework.mjs' }, usage: forceK }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('Ordinary work is refused'), 's14 Kimi post-force: сборка отклонена', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PostCompact', session_id: sidK, cwd: S }, ['--kimi'], envKW);
  ok(x.status === 0, 's14 Kimi PostCompact: observation-only событие выполнено', `${x.status} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'Stop', session_id: sidK, cwd: S, usage: { inputOther: 112500, inputCacheRead: 0, inputCacheCreation: 0 } }, ['--kimi'], envKW);
  ok(x.status === 0 && x.stdout === '', 's14 Kimi PostCompact: после сжатия 75 % точки снова найдено и ждёт', `${x.status} ${x.stdout} ${x.stderr}`.slice(0, 300));
  x = runKimi('context-window.mjs', { hook_event_name: 'PreToolUse', session_id: sidK, cwd: S, tool_name: 'Read' }, ['--kimi'], envKW);
  ok(x.status === 2 && x.stderr.includes('75 % full'), 's14 Kimi PostCompact: ступени взводятся повторно — 75 % уходит блоком ближайшего вызова', `${x.status} ${x.stderr}`.slice(0, 300));
  const fragK = readFileSync(join(S, '.kaif', 'hooks', 'kimi-config-fragment.toml'), 'utf8');
  ok(!/matcher\s*=\s*"\*"/.test(fragK) && /event = "PreToolUse"\ncommand = "node \.kaif\/hooks\/context-window\.mjs --kimi"/.test(fragK.replace(/\r\n/g, '\n')),
    's14 Kimi config: нет матчера «*» (Kimi его не запускает, bugs/145); окно слушает PreToolUse каждого инструмента');
  const homeK = join(ROOT, 'kimi-home'), wireK = join(homeK, 'sessions', 'wd-test', 'closing-kimi', 'agents', 'main');
  mkdirSync(wireK, { recursive: true });
  writeFileSync(join(wireK, 'wire.jsonl'), [
    JSON.stringify({ type: 'agent.message.appended', message: { message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Skill', input: { skill: 'end-chat-soft' } }] } } }),
    JSON.stringify({ type: 'agent.message.appended', message: { message: { role: 'assistant', content: [{ type: 'text', text: 'Farewell from Kimi.' }] } } }),
  ].join('\n'));
  x = runKimi('stop-farewell-capture.mjs', { hook_event_name: 'Stop', session_id: 'closing-kimi', cwd: S }, ['--kimi'], { ...process.env, KIMI_CODE_HOME: homeK });
  ok(x.status === 0 && readFileSync(join(S, 'FAREWELL_MESSAGE_FROM_THE_PREVIOUS_CHAT.md'), 'utf8').includes('Farewell from Kimi.'),
    's14 Kimi farewell: Stop читает wire.jsonl и пишет файл эстафеты', `${x.status} ${x.stderr}`.slice(0, 300));
  const fragmentK = readFileSync(join(S, '.kaif', 'hooks', 'kimi-config-fragment.toml'), 'utf8');
  const entriesK = fragmentK.split(/^\[\[hooks\]\]\s*$/m).slice(1);
  const stopsK = entriesK.filter((e) => /event = "Stop"/.test(e));
  const failuresK = entriesK.filter((e) => /event = "StopFailure"/.test(e));
  ok(['SessionStart', 'PostCompact', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Stop', 'StopFailure', 'PermissionRequest']
    .every((ev) => fragmentK.includes(`event = "${ev}"`)), 's14 Kimi config: все нужные события имеют проводку, StopFailure отдельно');
  ok(stopsK.length === 1 && stopsK[0].includes('command = "node .kaif/hooks/kimi-stop.mjs --kimi"')
    && !/stop-status-guard|stop-farewell-capture|test-after-code|context-window/.test(stopsK[0]),
  's14 bugs/156: ровно ОДИН Stop entry — последовательный мультиплексор; четырёх параллельных producers с first-only доставкой больше нет', stopsK);
  ok(failuresK.length === 1 && failuresK[0].includes('stop-farewell-capture.mjs --kimi'),
    's14 bugs/156: StopFailure остаётся отдельным observation-only прощанием', failuresK);
  const muxSelf = spawnSync(process.execPath, [join(S, '.kaif', 'hooks', 'kimi-stop.mjs'), '--selftest'], { encoding: 'utf8', timeout: 60000 });
  ok(muxSelf.status === 0 && /kimi-stop selftest: all ok/.test(muxSelf.stdout || ''),
    's14 bugs/156: развёрнутый мультиплексор — порядок, одинаковый event, farewell ровно один раз, тихий replay', `${muxSelf.status} ${muxSelf.stdout} ${muxSelf.stderr}`.slice(-600));
  const muxRegression = spawnSync(process.execPath, [join(REPO, 'tools', 'sandbox', 'probes', 'bugs156-kimi-stop-multiplexer.mjs'), join(S, '.kaif', 'hooks')], { encoding: 'utf8', timeout: 120000 });
  ok(muxRegression.status === 0 && /all as named/.test(muxRegression.stdout || ''),
    's14 bugs/156: STATUS+testing+window доставлены ВМЕСТЕ; после починки только STATUS testing debt снова блокирует до прогона кода',
    `${muxRegression.status} ${muxRegression.stdout} ${muxRegression.stderr}`.slice(-900));
}

console.log('\n=== s14: KA2 — хуки Kimi через один диспетчер пользователя (2.10, plans/143) ===');
// Дом Kimi — песочный (KIMI_CODE_HOME): настоящий ~/.kimi-code/config.toml машины свод не трогает.
{
  const kimiRun = (home, args) => { const p = spawnSync(process.execPath, [join(S, '.kaif', 'kaif-core.mjs'), ...args], { cwd: S, encoding: 'utf8', env: { ...process.env, KIMI_CODE_HOME: home } }); return { code: p.status, out: `${p.stdout || ''}${p.stderr || ''}` }; };
  const H = join(ROOT, 'kimi-home-ka2'); mkdirSync(H, { recursive: true });
  const OWNER_HEAD = 'default_model = "kimi-code/k3.1-pro"\n\n[thinking]\neffort = "high"\n\n# my notifier\n[[hooks]]\nevent = "Notification"\ncommand = "terminal-notifier"\n';
  const HAND = '\n# KAIF hooks (a hand merge)\n[[hooks]]\nevent = "Stop"\ncommand = "node .kaif/hooks/test-after-code.mjs --kimi"\ntimeout = 10\n\n' +
    '[[hooks]]\nevent = "UserPromptSubmit"\ncommand = "node .kaif/hooks/prompt-resume-word.mjs --emit kimi"\ntimeout = 5\n';
  const TAIL = '\n[services.moonshot_search]\nbase_url = "https://example.invalid"\n';
  writeFileSync(join(H, 'config.toml'), OWNER_HEAD + HAND + TAIL);
  let w = kimiRun(H, ['wire-hooks', '--kimi']);
  const cfg1 = existsSync(join(H, 'config.toml')) ? readFileSync(join(H, 'config.toml'), 'utf8') : '';
  const fragEntries = (readFileSync(join(S, '.kaif', 'hooks', 'kimi-config-fragment.toml'), 'utf8').match(/^\[\[hooks\]\]/gm) || []).length;
  const disp = join(H, 'kaif', 'kimi-hook.mjs');
  ok(w.code === 0 && existsSync(disp) && readFileSync(disp, 'utf8') === readFileSync(join(S, '.kaif', 'hooks', 'kimi-hook.mjs'), 'utf8'),
    's14 KA2: wire-hooks --kimi — код 0, диспетчер скопирован в <дом Kimi>/kaif/', w.out);
  ok(!cfg1.includes('node .kaif/hooks/') && !cfg1.includes('a hand merge') && (cfg1.match(/kimi-hook\.mjs/g) || []).length === fragEntries
    && cfg1.includes('# >>> KAIF hooks') && cfg1.includes('# <<< KAIF hooks'),
    `s14 KA2: записи ручного слияния заменены ${fragEntries} записями через диспетчер между строками-метками`, cfg1.slice(-400));
  ok(cfg1.startsWith(OWNER_HEAD) && cfg1.includes(TAIL.trim()) && cfg1.indexOf('terminal-notifier') < cfg1.indexOf('# >>> KAIF hooks'),
    's14 KA2: свои записи и таблицы владельца стоят на месте и в своём порядке', cfg1.slice(0, 300));
  ok(readdirSync(H).filter((f) => f.endsWith('.bak')).length === 1, 's14 KA2: резервная копия прежнего конфига — одна');
  w = kimiRun(H, ['wire-hooks', '--kimi']);
  ok(w.code === 0 && /already wired/.test(w.out) && readFileSync(join(H, 'config.toml'), 'utf8') === cfg1 && readdirSync(H).filter((f) => f.endsWith('.bak')).length === 1,
    's14 KA2: повтор ничего не меняет и копии не пишет', w.out);
  // команда из конфига так, как её запускает Kimi (шелл, папка сессии): из подпапки отвечает хук проекта, вне KAIF — тишина
  const line = cfg1.split(/\r?\n/).find((l) => l.includes('prompt-resume-word.mjs')) || '';
  let cmd = ''; try { cmd = JSON.parse(line.replace(/^command\s*=\s*/, '')); } catch { /* ассерты ниже честно красные */ }
  mkdirSync(join(S, 'src', 'deep'), { recursive: true });
  const viaShell = (cwd) => spawnSync(cmd || 'exit 9', { shell: true, cwd, encoding: 'utf8', timeout: 30000,
    input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', session_id: 'ka2-s14', cwd, prompt: 'resume\ncontinue' }) });
  let x = viaShell(join(S, 'src', 'deep'));
  ok(x.status === 0 && (x.stdout || '').includes('/skill:resume'), 's14 KA2: команда из конфига через шелл из подпапки проекта — хук проекта отвечает (/skill:resume)',
    `${x.status} ${x.stdout} ${x.stderr}`.slice(0, 300));
  const outside = join(ROOT, 'not-kaif', 'sub'); mkdirSync(outside, { recursive: true });
  x = viaShell(outside);
  ok(x.status === 0 && x.stdout === '' && x.stderr === '', 's14 KA2: та же команда в папке без KAIF — тишина, код 0', `${x.status} ${x.stdout} ${x.stderr}`.slice(0, 300));
  // машина без Kimi и отказ владельца
  const H2 = join(ROOT, 'kimi-home-none');
  w = kimiRun(H2, ['wire-hooks', '--kimi']);
  ok(w.code === 0 && /nothing to wire/.test(w.out) && !existsSync(H2), 's14 KA2: без конфига Kimi — «nothing to wire», ничего не создано', w.out);
  const mk = join(S, '.kaif', 'kaif.json'), mOrig = readFileSync(mk, 'utf8');
  writeFileSync(mk, JSON.stringify({ ...JSON.parse(mOrig), hooks: 'off' }, null, 2) + '\n');
  writeFileSync(join(H, 'config.toml'), OWNER_HEAD + HAND);
  w = kimiRun(H, ['wire-hooks', '--kimi']);
  ok(w.code === 0 && /opted out/.test(w.out) && readFileSync(join(H, 'config.toml'), 'utf8') === OWNER_HEAD + HAND, 's14 KA2: «hooks»: «off» — конфиг Kimi не тронут', w.out);
  writeFileSync(mk, mOrig);
  // судья сессии 105, находки A и H: закомментированная запись владельца прямо над записью KAIF остаётся; заголовок с комментарием
  // `[[hooks]] # …` узнаётся — старая запись не остаётся дублем рядом с секцией
  const H3 = join(ROOT, 'kimi-home-ka2-judge'); mkdirSync(H3, { recursive: true });
  const OWNER_NOTE = '# [[hooks]]\n# event = "Stop"\n# command = "my-notify.sh"\n';
  writeFileSync(join(H3, 'config.toml'), 'default_model = "x"\n\n' + OWNER_NOTE +
    '[[hooks]]\nevent = "Stop"\ncommand = "node .kaif/hooks/stop-status-guard.mjs --kimi"\ntimeout = 10\n\n' +
    '[[hooks]] # KAIF: test gate\nevent = "Stop"\ncommand = "node .kaif/hooks/test-after-code.mjs --kimi"\ntimeout = 10\n');
  w = kimiRun(H3, ['wire-hooks', '--kimi']);
  const cfg3 = existsSync(join(H3, 'config.toml')) ? readFileSync(join(H3, 'config.toml'), 'utf8') : '';
  ok(w.code === 0 && cfg3.includes(OWNER_NOTE), 's14 KA2 (судья, A): закомментированная запись владельца над записью KAIF осталась на месте', `${w.out}\n${cfg3.slice(0, 300)}`);
  ok(!cfg3.includes('node .kaif/hooks/') && (cfg3.match(/test-after-code\.mjs/g) || []).length === (readFileSync(join(S, '.kaif', 'hooks', 'kimi-config-fragment.toml'), 'utf8').match(/test-after-code\.mjs/g) || []).length,
    's14 KA2 (судья, H): заголовок `[[hooks]] # …` узнан — старой записи нет, дубля рядом с секцией нет', cfg3.slice(-500));
  x = spawnSync(process.execPath, [join(S, '.kaif', 'hooks', 'kimi-hook.mjs'), '--selftest'], { encoding: 'utf8', timeout: 60000 });
  ok(x.status === 0 && /all ok/.test(x.stdout), 's14 KA2: самопроверка диспетчера зелёная (вне KAIF · подпапка · «off» · исток)', `${x.status} ${x.stdout}`.slice(-300));
}

console.log('\n=== s14: деплой без ПОДКЛЮЧЕНИЯ хуков — инвариант §9.10 ===');
ok(!existsSync(join(S, '.claude', 'settings.json')) && !existsSync(join(S, '.claude', 'settings.local.json')),
   's14 без подключения: settings.json в песочнице НЕТ — хуки развёрнуты, но не активированы');
r = run(S, 'check');
ok(r.code === 0, 's14 без подключения: check зелёный — ни один гейт не требует wiring хуков', r.out.slice(-400));
rmSync(join(S, '.kaif', 'hooks'), { recursive: true, force: true });
r = run(S, 'check');
ok(r.code !== 0 && /MISSING or empty: \.kaif\/hooks\//.test(r.out),
   's14 контраст: УДАЛЕНИЕ файлов модуля — честный MISSING (целостность поставки, как у tool-модулей)', r.out.slice(-300));

// сессия 101: страж STATUS кладёт в системный temp маркер «раз в сессию» на КАЖДЫЙ id — у свода их пять на прогон (sid и четыре производных),
// зелёный прогон их не убирал (≈ 5 каталогов на прогон, свод мутантов — ×34); свод убирает ровно свои — по префиксу своего уникального sid
for (const n of (() => { try { return readdirSync(tmpdir()); } catch { return []; } })()) if (n.startsWith(`kaif-status-guard-${sid}`)) rmSync(join(tmpdir(), n), { recursive: true, force: true });
console.log(`\n${failures ? '❌ ПРОВАЛОВ: ' + failures : `✅ песочница refresh-hooks зелёная (деплой с модулем и без · хуков по живому контракту — ${HOOK_FILES.filter((f) => f.endsWith('.mjs')).length} · снятые хуки сняты с проводки)`}`);
process.exit(failures ? 1 : 0);
