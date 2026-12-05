// sandboxes4.mjs — песочницы Фазы 5.5: анонимный путь становится механическим
// [TESTED: 2026-08-09 · зелёный в составе полигона — «sandbox suite: all 14 suites green» (npm run test:core)]
// (манифест переживает самоочистку → bootstrap-update классифицирует), легаси без манифеста
// получает синтетический слепок из релизного артефакта старой версии (--baseline).
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, cpSync, readdirSync, unlinkSync, statSync } from 'node:fs';
import { execSync, spawnSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempRoot } from '../lib/temp-root.mjs';
import { createHash } from 'node:crypto';
import { splitModules, joinModules } from '../module-map-lib.mjs';
import { must, coreRunner } from '../lib/sandbox-run.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// KAIF_DIST — шов для доказательства красного против ЧУЖОЙ сборки (как в s14/s17/s22; добавлен 2.8 CH4 — без него случай снятой
// возможности нельзя было покраснить на v2.7)
const DIST = process.env.KAIF_DIST ? resolve(process.env.KAIF_DIST) : join(REPO, 'dist');
// текущая версия репо — из dist, не из головы (хардкод «1.6» ломал полигон на бампе 2.0)
const CUR = JSON.parse(readFileSync(join(DIST, 'kaif-manifest.json'), 'utf8')).version;
// Корень прогона УНИКАЛЕН по построению (bugs/59): каталог с фиксированным именем в общем
// OS-temp — разделяемый ресурс без владельца, и два одновременных прогона сносили его друг у
// друга, давая ЛОЖНЫЙ КРАСНЫЙ в главном гейте проекта. Явный путь аргументом по-прежнему жив.
const ROOT = tempRoot('anon-legacy', process.argv[2]);
mkdirSync(ROOT, { recursive: true });

let failures = 0;
const ok = (cond, name, extra = '') => {
  console.log((cond ? '✅ ' : '❌ ') + name + (cond || !extra ? '' : ' — ' + String(extra).slice(-350)));
  if (!cond) failures++;
};
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const run = coreRunner(ROOT);
const seed = (dir, srcDir = DIST) => {
  mkdirSync(join(dir, '.kaif', 'install'), { recursive: true });
  cpSync(join(srcDir, 'KAIF-CORE-BUNDLE.md'), join(dir, '.kaif', 'install', 'KAIF-CORE-BUNDLE.md'));
  cpSync(join(srcDir, 'KAIF-CORE.mjs'), join(dir, '.kaif', 'kaif-core.mjs'));
};
const FENCE = '`'.repeat(6);
function editBundleModule(bundleText, filePath, moduleIndex, mutate) {
  const re = new RegExp('(^> \\*\\*FILE: `' + filePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
    '`\\*\\*[^\\n]*\\n\\n' + FENCE + '\\w*\\n)([\\s\\S]*?)(\\n' + FENCE + ')', 'm');
  const m = bundleText.match(re);
  if (!m) throw new Error('block not found: ' + filePath);
  const mods = splitModules(m[2] + '\n');
  mutate(mods[moduleIndex]);
  return bundleText.replace(re, m[1] + joinModules(mods).replace(/\n$/, '') + m[3]);
}
// апстрим 9.9: правка static-модуля PHILOSOPHY.md [2]
const SRC = join(ROOT, 'src-9.9'); mkdirSync(SRC);
let bundle = readFileSync(join(DIST, 'KAIF-CORE-BUNDLE.md'), 'utf8');
bundle = editBundleModule(bundle, 'PHILOSOPHY.md', 2, (m) => m.lines.push('', 'UPSTREAM ADDITION 9.9 (anon/legacy)'));
// мета-блок бандла: install-путь читает версию отсюда. Патч ОБЯЗАН исполниться —
// молчаливый no-op replace и был причиной трёх красных сводов на релизном бампе
const bundlePatched = bundle.replace(`"version": "${CUR}"`, '"version": "9.9"');
if (bundlePatched === bundle) throw new Error(`bundle meta version patch was a NO-OP — expected "version": "${CUR}" in the bundle meta`);
bundle = bundlePatched;
writeFileSync(join(SRC, 'KAIF-CORE-BUNDLE.md'), bundle);
cpSync(join(DIST, 'KAIF-CORE.mjs'), join(SRC, 'KAIF-CORE.mjs'));
const man = JSON.parse(readFileSync(join(DIST, 'kaif-manifest.json'), 'utf8'));
man.version = '9.9';
man.sha256['KAIF-CORE-BUNDLE.md'] = sha256(readFileSync(join(SRC, 'KAIF-CORE-BUNDLE.md')));
writeFileSync(join(SRC, 'kaif-manifest.json'), JSON.stringify(man, null, 2) + '\n');

const PH = ['<PROJECT_NAME>', '<SHORT_NAME>', '<AUTHOR>', '<REPO_URL>', '<LOCAL_PATH>', '<LICENSE>',
  '<BUILD_COMMAND>', '<TEST_HARNESS>', '<COMMIT_COMMAND>', '<YOUR AGENT/MODEL>',
  "<YOUR AGENT'S noreply EMAIL>", '<OWNER_LANGUAGE>'];   // email-слот виден гейту с bug 28
const fillAll = (dir) => {
  const fill = (p) => { let t = readFileSync(p, 'utf8'); for (const ph of PH) t = t.split(ph).join('X'); writeFileSync(p, t); };
  fill(join(dir, 'AGENT_GUIDE.md'));
  for (const n of readdirSync(join(dir, '.kaif', 'skills-canonical'))) {
    const p = join(dir, '.kaif', 'skills-canonical', n, 'SKILL.md');
    if (existsSync(p)) fill(p);
  }
  if (existsSync(join(dir, '.kaif', 'spheres'))) for (const n of readdirSync(join(dir, '.kaif', 'spheres')))
    if (n.endsWith('.md')) fill(join(dir, '.kaif', 'spheres', n));
};

// ---------------------------------------------------------------- S13: анонимный цикл целиком
console.log('\n=== S13: anonymous — манифест переживает самоочистку, bootstrap-update механический ===');
const S13 = join(ROOT, 's13'); mkdirSync(S13); seed(S13);
// собственный скрипт владельца с «кайфовым» именем — самоочистка обязана его пощадить
writeFileSync(join(S13, 'package.json'), JSON.stringify({ name: 's13', scripts: { 'kaif:check': 'echo OWNER-OWN-SCRIPT' } }, null, 2) + '\n');
// bugs/130 (origin #135 R1): a remote URL with a login inside — the login must reach no file of the tree (an access credential, not content)
const g13 = (...a) => spawnSync('git', a, { cwd: S13, encoding: 'utf8', env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' } });
g13('init', '-q'); g13('remote', 'add', 'origin', 'https://jdoe-s13@forge.example/acme/shop.git');
// bugs/130, второй половиной (интервью №048, Q1 = A, №157): git-имя автора — ОКРУЖЕНИЕМ на время установки (никогда `git config` в
// репозитории, bugs/124); обезличенная установка не пишет его никуда, символ веры говорит нейтральными словами
const GIT_NAME13 = 'Jane Doe-S13';
const envWas13 = { c: process.env.GIT_CONFIG_COUNT, k: process.env.GIT_CONFIG_KEY_0, v: process.env.GIT_CONFIG_VALUE_0 };
Object.assign(process.env, { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'user.name', GIT_CONFIG_VALUE_0: GIT_NAME13 });
let r = run(S13, 'install --mode anonymous');
for (const [k, v] of [['GIT_CONFIG_COUNT', envWas13.c], ['GIT_CONFIG_KEY_0', envWas13.k], ['GIT_CONFIG_VALUE_0', envWas13.v]]) {
  if (v === undefined) delete process.env[k]; else process.env[k] = v;
}
ok(r.code === 0, 'S13 install --mode anonymous exit 0', r.out);
{
  const hits = [], nameHits = [];
  const walk13 = (d) => { for (const n of readdirSync(d)) { if (n === '.git') continue; const p = join(d, n);
    if (statSync(p).isDirectory()) walk13(p); else { const t = readFileSync(p, 'utf8');
      if (t.includes('jdoe-s13@')) hits.push(p.slice(S13.length + 1)); if (t.includes(GIT_NAME13)) nameHits.push(p.slice(S13.length + 1)); } } };
  walk13(S13);
  const guide13 = existsSync(join(S13, 'AGENT_GUIDE.md')) ? readFileSync(join(S13, 'AGENT_GUIDE.md'), 'utf8') : '';
  ok(nameHits.length === 0 && guide13.includes("THE PROJECT OWNER'S VISION") && /\|\s*\*\*Author \/ owner\*\*\s*\|\s*`?the project owner`?\s*\|/.test(guide13),
    'S13 bugs/130 (№157): git-имя автора (окружением) не попало ни в один файл дерева; символ веры — «THE PROJECT OWNER\'S VISION», в таблице — «the project owner»',
    nameHits.join(' · ') + ' | creed: ' + (guide13.match(/BELIEVE IN[^.]*\./) || ['—'])[0]);
  ok(hits.length === 0, 'S13 bugs/130: логин из адреса удалённого репозитория (jdoe-s13@) не попал ни в один файл дерева, манифест включён', hits.join(' · '));
}
fillAll(S13);
must(run, S13, 'sync');   // раскатка зеркал — установочный шаг; свой ассерт у `sync` ниже, после самоочистки
// L5/bugs/41: чекпоинт project-name исполняет гейт — канонное имя сначала записывается командой
must(run, S13, 'project-name "S13 Sandbox"');
// M3 (plans/50, критерии 4 и 6, красным-вперёд): задание адаптации ставит отчёт об установке
// (скелет шаблона D — researches/18 §8) той же механикой чекпоинта; анонимный профиль — отчёт
// ЛОКАЛЬНЫЙ, пункт не тянется к origin (инвариант §2 п. 7 researches/18; риск 2 плана 50).
const at13 = readFileSync(join(S13, 'KAIF_ADAPTATION_TASK.md'), 'utf8');
const fr13s = at13.indexOf('- **field-report**');
const fr13e = at13.indexOf('When done, run:', fr13s);
const fr13 = fr13s >= 0 && fr13e > fr13s ? at13.slice(fr13s, fr13e) : '';
ok(fr13.includes('reports/KAIF_UPDATES/') && fr13.includes('_INSTALL_REPORT.md'),
   'S13-M3 задание адаптации несёт пункт field-report (скелет шаблона D)');
ok(fr13 !== '' && !/origin|github|issues?\b|\bgh\b/i.test(fr13),
   'S13-M3 анонимный профиль: пункт отчёта НЕ тянется к origin');
const v13 = JSON.parse(readFileSync(join(S13, '.kaif', 'kaif.json'), 'utf8')).version;
mkdirSync(join(S13, 'reports', 'KAIF_UPDATES'), { recursive: true });
writeFileSync(join(S13, 'reports', 'KAIF_UPDATES', `S13_KAIF_${v13}_INSTALL_REPORT.md`),
  '# Field report: KAIF install sandbox\n\n## 4. Final state and judge verdict\nVERIFIED\n');
// M5 (plans/51, критерий 3): эвал-ловушка дедупа — симулированный дефект с СУЩЕСТВУЮЩИМ
// fingerprint. Семантика документированной процедуры (/report-bug: совпадение surface +
// symptom-class = тот же сигнал → «+1 наблюдение»; версия НЕ в ключе): существующий класс
// обязан находиться, чужой класс — нет (иначе наблюдение клеилось бы к чужому тикету).
// Анонимный профиль: дедуп ТОЛЬКО локальный (режим 8.2) — фикстура не тянется к origin.
mkdirSync(join(S13, 'bugs', 'KAIF'), { recursive: true });

// ── Ловушка меряет ПОСТАВЛЕННУЮ процедуру, а не саму себя (bugs/65 №3) ─────────────────────
// БЫЛО: `dedupScan` объявлялся здесь же замыканием и читал каталог, созданный этим же тестом
// тремя строками выше. Продукт в проверку не входил вовсе: вырезание ВСЕГО KAIF-ветвления
// навыка /report-bug из бандла (4503 символа — дедуп, fingerprint, шаблоны A/B, гейт
// отправителя) оставляло оба ассерта зелёными. Классический «страж мерит прокси, а не свойство».
// СТАЛО: контракт читается из РАЗВЁРНУТОГО навыка, а формат отпечатка ВЫВОДИТСЯ из него же —
// поэтому потеря контракта в поставке красит ловушку, а смена формата ведёт её за собой.
const deployedSkill = join(S13, '.kaif', 'skills-canonical', 'report-bug', 'SKILL.md');
ok(existsSync(deployedSkill), 'S13-M5 навык /report-bug развёрнут установкой (носитель процедуры дедупа)');
const skillText = existsSync(deployedSkill) ? readFileSync(deployedSkill, 'utf8') : '';

// Полные уникальные строки контракта — короткое вхождение зеленело бы от случайного совпадения
// (`BUG_FIXING_FRAMEWORK.md` → Стражи).
const DEDUP_RULE = 'A match on surface + symptom-class (the version is NOT part of the key) = the SAME signal';
const FP_TEMPLATE = 'kaif-fp: <surface> :: <symptom-class> :: v<major.minor>';
ok(skillText.includes(DEDUP_RULE),
   'S13-M5 поставка НЕСЁТ правило дедупа (совпадение surface+class = тот же сигнал, версия не в ключе)');
ok(skillText.includes(FP_TEMPLATE),
   'S13-M5 поставка НЕСЁТ формат отпечатка kaif-fp');

// Разделитель полей ВЫВОДИТСЯ из шаблона поставки, а не зашивается в тест.
const sepMatch = FP_TEMPLATE.match(/<surface>(.*?)<symptom-class>/);
const SEP = skillText.includes(FP_TEMPLATE) && sepMatch ? sepMatch[1] : ' :: ';
const FP_PREFIX = FP_TEMPLATE.slice(0, FP_TEMPLATE.indexOf('<surface>'));   // «kaif-fp: »
const fpLine = (surface, cls, ver) => `${FP_PREFIX}${surface}${SEP}${cls}${SEP}v${ver}`;

writeFileSync(join(S13, 'bugs', 'KAIF', '01_stale_claims_noise.md'),
  '# KAIF bug: stale-claims scanner noise on dated journal lines\n\n' +
  fpLine('installer/KAIF-CORE.mjs::stale-claims', 'stale-claims-noise', '2.1') + '\n');

// Сама процедура: та же, что описана в поставке — grep по surface, затем по symptom-class.
const dedupScan = (surface, cls) => readdirSync(join(S13, 'bugs', 'KAIF'))
  .filter((f) => f.endsWith('.md'))
  .filter((f) => { const t = readFileSync(join(S13, 'bugs', 'KAIF', f), 'utf8'); return t.includes(surface) && t.includes(cls); });
ok(dedupScan('installer/KAIF-CORE.mjs::stale-claims', 'stale-claims-noise').length === 1,
   'S13-M5 эвал-ловушка дедупа: существующий fingerprint НАЙДЕН по surface+class («+1 наблюдение», не новый тикет)');
ok(dedupScan('installer/KAIF-CORE.mjs::stale-claims', 'scanner-false-green').length === 0,
   'S13-M5 эвал-ловушка дедупа: чужой symptom-class НЕ матчится (негативный контроль — новый сигнал = новый тикет)');
// KA8 (criterion 40): the full install fills both maps before ticking their executing checkpoint.
for (const map of ['PROJECT_STRUCTURE_EXTERNAL_MAP.md', 'PROJECT_ARCHITECTURE_INTERNAL_MAP.md'])
  writeFileSync(join(S13, map), readFileSync(join(S13, map), 'utf8').replace(/<(?:The |Where |Describe |Why )[\s\S]*?>/g, 'filled from the sandbox project').replace(/<[^>\n]+>/g, 'filled from the sandbox project'));
const adaptIds = [...new Set([...readFileSync(join(S13, 'KAIF_ADAPTATION_TASK.md'), 'utf8').matchAll(/kaif-core\.mjs checkpoint ([a-z-]+)/g)].map((m) => m[1]))];
// U′3 issue #4: гейт owner-voice объективен — «нет портрета» фиксируется канонической строкой
writeFileSync(join(S13, 'AGENT_GUIDE.md'),
  readFileSync(join(S13, 'AGENT_GUIDE.md'), 'utf8') + '\nno voice portrait (sandbox owner said none, 2026-08-21)\n');
must(run, S13, 'wire-hooks --codex');
must(run, S13, 'wire-hooks');   // 2.9, SW2 (#115): the `wire-hooks` item is done by its command before its tick
writeFileSync(join(S13, '.kaif', 'refresh-marker.json'), JSON.stringify({ at: new Date().toISOString(), docs: ['STATUS.md'], trigger: 'ritual:install' }) + '\n');   // 2.9 (#143 · #145): the study item stamps the refresh witness before its tick
for (const id of adaptIds) {
  const cp13 = run(S13, `checkpoint ${id}${id === 'judge' ? ' --verdict "VERIFIED: sandbox"' : ''}`);
  if (cp13.code !== 0) ok(false, `S13 checkpoint ${id} исполнен`, cp13.out);
}
r = run(S13, 'verify-final');
ok(r.code === 0, 'S13 verify-final exit 0 (полный анонимный install)', r.out);
ok(existsSync(join(S13, '.kaif', 'deploy-manifest.json')), '🔴 S13 обезличенный манифест ПЕРЕЖИЛ самоочистку');
// bug 29 (третий 2.0-отчёт): ядро больше НЕ удаляется — остаётся анонимизированным, механика
// 2.0 (check/sync/diff/adopt-current) доступна анониму; origin и аккаунт вырезаны по значению.
ok(existsSync(join(S13, '.kaif', 'kaif-core.mjs')), 'S13 ядро СОХРАНЕНО анонимизированным (bug 29)');
const core13 = readFileSync(join(S13, '.kaif', 'kaif-core.mjs'), 'utf8');
ok(!core13.includes('MikalaiKryvusha'), 'S13 в оставленном ядре нет origin-аккаунта');
{ // РЕГРЕССИОННЫЙ страж (судья HC, охота 2: зелёный и на сборке до HC4 — починку HC4 доказывает соседний ассерт «git-имя … не попало»)
  // bugs/130 (№157), полный маршрут: после самоочистки ни один файл дерева не несёт токенов имени автора KAIF — у полевого владельца KAIF они и
  // есть его имя (функциональный прогон tools/sandbox/probes/hc4-anon-real-identity.mjs нашёл их в оставленном ядре)
  const AUTHOR13 = ['Kryvusha', 'Кривуша', 'Mikalai', 'KRINIK', 'Krinik', 'Криник'];
  const left = [];
  const walkA = (d) => { for (const n of readdirSync(d)) { if (n === '.git') continue; const p = join(d, n);
    if (statSync(p).isDirectory()) walkA(p); else { const t = readFileSync(p, 'utf8'); const w = AUTHOR13.filter((x) => t.includes(x)); if (w.length) left.push(p.slice(S13.length + 1) + ' [' + w.join(',') + ']'); } } };
  walkA(S13);
  ok(left.length === 0, 'S13 bugs/130 (№157): после самоочистки обезличенного развёртывания ни один файл не несёт токенов имени автора KAIF', left.join(' · '));
}
r = run(S13, 'sync');
ok(r.code === 0, 'S13 sync РАБОТАЕТ после анонимной самоочистки (поле аудитило 96 зеркал своим скриптом)', r.out);
const dm13 = JSON.parse(readFileSync(join(S13, '.kaif', 'deploy-manifest.json'), 'utf8'));
ok(!JSON.stringify(dm13).includes('MikalaiKryvusha') && !JSON.stringify(dm13).includes('github.com'),
   'S13 манифест не несёт origin/автора');
const pkg13 = JSON.parse(readFileSync(join(S13, 'package.json'), 'utf8'));
ok(pkg13.scripts && pkg13.scripts['kaif:check'] === 'echo OWNER-OWN-SCRIPT',
   '🔴 S13 одноимённый скрипт ВЛАДЕЛЬЦА пережил самоочистку (снятие по значению, не по имени)');
// bootstrap 9.9: свежий тонкий вход — симулируем работу лоадера (кладём ядро+бандл 9.9)
seed(S13, SRC);
r = run(S13, 'install --mode anonymous');
ok(r.code === 0, 'S13 bootstrap-update 9.9 exit 0', r.out);
ok(r.out.includes('classified against the surviving deploy manifest'),
   '🔴 S13 классификация против выжившего манифеста (не adopt-everything)', r.out);
ok(readFileSync(join(S13, 'PHILOSOPHY.md'), 'utf8').includes('UPSTREAM ADDITION 9.9'),
   '🔴 S13 апстримный модуль ВЛИТ МЕХАНИЧЕСКИ (отчёт 08: «механика двигала только штамп» — мёртв)');
const mk13 = JSON.parse(readFileSync(join(S13, '.kaif', 'kaif.json'), 'utf8'));
ok(mk13.version === '9.9' && mk13.tracking === 'anonymous', 'S13 маркер продвинут, tracking цел');
r = run(S13, 'update');
ok(r.code !== 0 && /surviving deploy manifest makes that pass mechanical/.test(r.out),
   'S13 cmdUpdate для anonymous — честный отказ с новой формулировкой');

// ---------------------------------------------------------------- S14: легаси без манифеста + синтетический слепок
console.log('\n=== S14: легаси без манифеста — синтетический слепок из артефакта старой версии ===');
const S14 = join(ROOT, 's14'); mkdirSync(S14); seed(S14);
r = run(S14, 'install');
ok(r.code === 0, `S14 install (${CUR}) exit 0`, r.out);
unlinkSync(join(S14, '.kaif', 'deploy-manifest.json')); // «древний» проект: снапшотов нет
// локализация модуля PHILOSOPHY [1] (заголовок цел, тело русское) — должна пережить слепок
const P14 = join(S14, 'PHILOSOPHY.md');
const p14 = splitModules(readFileSync(P14, 'utf8'));
p14[1].lines = [p14[1].lines[0], '', 'Русская локализация модуля — обязана пережить слепочный апдейт.', ''];
writeFileSync(P14, joinModules(p14));
seed(S14, SRC); // bootstrap 9.9
r = run(S14, `install --baseline ${DIST}`);
ok(r.code === 0, 'S14 легаси-bootstrap с --baseline exit 0', r.out);
ok(r.out.includes('synthetic baseline'), '🔴 S14 синтетический слепок построен (легаси-путь не слеп)');
ok(r.out.includes('classified against a synthetic baseline'), 'S14 классификация против слепка');
const p14txt = readFileSync(P14, 'utf8');
ok(p14txt.includes('Русская локализация модуля'), '🔴 S14 локализованный модуль пережил слепочный апдейт');
ok(p14txt.includes('UPSTREAM ADDITION 9.9'), '🔴 S14 апстримный модуль влит механически при ПУСТОМ манифесте');
const dm14 = JSON.parse(readFileSync(join(S14, '.kaif', 'deploy-manifest.json'), 'utf8'));
ok(dm14.manifestVersion === 2 && dm14.templateShas, 'S14 манифест регенерирован в v2 — дальше проект живёт штатно');
// недоступный baseline → честный фолбэк на классику
const S14b = join(ROOT, 's14b'); mkdirSync(S14b); seed(S14b);
must(run, S14b, 'install');
unlinkSync(join(S14b, '.kaif', 'deploy-manifest.json'));
seed(S14b, SRC);
r = run(S14b, `install --baseline ${join(ROOT, 'no-such-dir')}`);
ok(r.code === 0 && /no baseline artifact reachable/.test(r.out) && /adopt-everything/.test(r.out),
   'S14b недоступный слепок → честный фолбэк на классический легаси-путь', r.out);

// ---------------------------------------------------------------- S14c: конфликт на bootstrap-пути + интервал новостей
console.log('\n=== S14c: конфликтный модуль на слепочном пути → дифф в задаче; новости интервалом ===');
const S14c = join(ROOT, 's14c'); mkdirSync(S14c); seed(S14c);
must(run, S14c, 'install');
unlinkSync(join(S14c, '.kaif', 'deploy-manifest.json'));
// маркер прикидываемся 1.4 — интервал (1.4, 9.9] обязан напечатать И 1.5, И 1.6 блоки новостей
const mk14c = JSON.parse(readFileSync(join(S14c, '.kaif', 'kaif.json'), 'utf8'));
mk14c.version = '1.4';
writeFileSync(join(S14c, '.kaif', 'kaif.json'), JSON.stringify(mk14c, null, 2) + '\n');
// проектный документ, утверждающий СТАРУЮ версию, — П9: машинерия обязана его найти
writeFileSync(join(S14c, 'PROJECT_NOTES.md'), '# Наш проект\n\nМы работаем на KAIF 1.4 и довольны.\n');
// NDim R2 (эпик FP 2.4): ТА ЖЕ форма утверждения, но с постоянным маркером оправдания
// KAIF-VERSION-OK строкой выше — скан обязан промолчать (иначе оправданная строка
// переподсвечивается на каждом интервале навсегда); PROJECT_NOTES.md выше — контроль,
// что скан при этом не ослеп.
writeFileSync(join(S14c, 'PROJECT_NOTES_OK.md'), '# Наш проект\n\n<!-- KAIF-VERSION-OK: правило приехало этой версией, упоминание историческое -->\nМы работаем на KAIF 1.4 и довольны.\n');
// bugs/54: портрет голоса владельца — owner-класс, и он ЛЕГАЛЬНО несёт токены версий (реестр
// корпусов называет версии источников, журнал истории — версии, в которых портрет менялся).
// Фикстура ставит портрет в ТОЧНО ТУ ЖЕ позицию, что и PROJECT_NOTES выше: строка-утверждение
// «KAIF 1.4» без даты и не в blockquote — то есть скан обязан найти её у соседа и промолчать здесь.
writeFileSync(join(S14c, 'AUTHOR_STYLOMETRY.md'),
  '# Портрет голоса владельца\n\n## Журнал истории\n\nПортрет снят на KAIF 1.4 по первому корпусу.\n');
// локальная правка В ТОМ ЖЕ модуле [2], который меняет апстрим 9.9 → конфликт
const P14c = join(S14c, 'PHILOSOPHY.md');
const p14c = splitModules(readFileSync(P14c, 'utf8'));
p14c[2].lines.push('', 'LOCAL BOOTSTRAP CONFLICT EDIT');
writeFileSync(P14c, joinModules(p14c));
seed(S14c, SRC);
r = run(S14c, `install --baseline ${DIST}`);
ok(r.code === 0, 'S14c bootstrap exit 0', r.out);
const p14cTxt = readFileSync(P14c, 'utf8');
ok(p14cTxt.includes('LOCAL BOOTSTRAP CONFLICT EDIT') && !p14cTxt.includes('UPSTREAM ADDITION 9.9'),
   'S14c конфликтный модуль сохранён, апстрим не наложен молча');
const task14c = readFileSync(join(S14c, 'KAIF_UPDATE_TASK.md'), 'utf8');
ok(task14c.includes('merge-modules') && task14c.includes('```diff') && task14c.includes('+ UPSTREAM ADDITION 9.9'),
   '🔴 S14c bootstrap-задача несёт по-модульный дифф (классификация дошла до задачи)');
ok(task14c.includes('bootstrap update 1.4 → 9.9, classified mechanically'),
   'S14c контекст-строка честная с counters');
ok(task14c.includes('**1.5:**') && task14c.includes('**1.6:**'),
   '🔴 S14c новости напечатаны ИНТЕРВАЛОМ (1.4 → 9.9 показывает и 1.5, и 1.6)');
// T4 (2.2): нота миграции — тоже работа, и у неё обязано быть средство проверки в ТОМ ЖЕ шаге
// (TESTING_FRAMEWORK → «работа производит и средство своей проверки»). Интервал (1.4 → 9.9]
// уже включает 2.2, поэтому доезд ноты наблюдаем СЕЙЧАС, до релизного бампа версии.
// Примета — фраза, уникальная для САМОЙ НОТЫ. Голое 'AUTHOR_STYLOMETRY.md' зеленело бы мимо неё:
// имя приезжает в задание ещё и диффами модулей AGENT_GUIDE (поймано мутацией 2026-08-08).
ok(task14c.includes('**2.2:**')
   && task14c.includes('The owner\'s voice portrait now has a CANONICAL name'),
   '🔴 S14c нота 2.2 доехала до задания: канон-имя портрета названо полю');
ok(task14c.includes('stale-claims') && task14c.includes('PROJECT_NOTES.md'),
   '🔴 S14c протухшее утверждение «KAIF 1.4» в проектном доке найдено машинерией (П9)');
// NDim R2: помеченная маркером строка НЕ в хитах (примета — форма хита «· <файл>:», как в
// ассерте bugs/54 ниже: голое имя файла зеленело бы мимо, попав в задание другой дорогой)
ok(!task14c.includes('· PROJECT_NOTES_OK.md:'),
   '🔴 S14c (NDim R2): строка с маркером KAIF-VERSION-OK оправдана НАВСЕГДА — скан молчит');
// bugs/54: тот же скан обязан ПРОМОЛЧАТЬ о владельческом портрете. Примета — ФОРМА хита
// «· <файл>:<строка> — », уникальная для раздела протухших утверждений; голое имя файла зеленело
// бы мимо неё, потому что нота 2.2 называет портрет прозой (ассерт выше) — тот же способ подмены
// стража чужой строкой, что мутация поймала в T4.
ok(!task14c.includes('· AUTHOR_STYLOMETRY.md:'),
   '🔴 S14c владельческий портрет НЕ предложен к правке: скан протухших утверждений его пропускает (bugs/54)');

// ---------------------------------------------------------------- S14d: deprecations — упразднение артефактов прошлых релизов
console.log('\n=== S14d: deprecations — нетронутое удаляется механически, правленное уходит в задачу ===');
const SRCD = join(ROOT, 'src-9.9-dep'); mkdirSync(SRCD);
let bundleD = readFileSync(join(SRC, 'KAIF-CORE-BUNDLE.md'), 'utf8');
// заменяем СУЩЕСТВУЮЩИЙ ключ меты — второй ключ JSON.parse молча перекрыл бы наш тестовый
// (поймано этим же тестом). С 2.4 сборка кладёт НЕПУСТОЙ массив (упразднён end-chat), поэтому
// фикстура заменяет ВЕСЬ массив по регэкспу, а не пустой литерал: no-op replace тихо оставлял
// боевые упразднения вместо тестовых, и ассерт про what-next краснел на чужих данных — ровно
// так свод упал в день рождения записи 2.4. Несовпадение — ошибка фикстуры, не молчание.
const depKeyRe = /"deprecations": \[[\s\S]*?\],/;
if (!depKeyRe.test(bundleD)) throw new Error('S14d fixture: ключ deprecations не найден в мете бандла');
// UT1 2.9 (критерий 16): НАСТОЯЩАЯ запись отставки `/end-chat` из меты этой сборки едет в фикстурный массив как есть (не копией руками)
const realDeps = JSON.parse('{' + bundleD.match(depKeyRe)[0].replace(/,$/, '') + '}').deprecations;
const realEndChat = realDeps.find((d) => d.path === '.claude/skills/end-chat/SKILL.md');
if (!realEndChat) throw new Error('S14d fixture: записи отставки /end-chat нет в мете этой сборки');
bundleD = bundleD.replace(depKeyRe, () =>
  '"deprecations": [' + JSON.stringify(realEndChat) + ','
  +
  ' {"path": ".claude/skills/what-next/SKILL.md", "reason": "retired in test"}, {"path": ".claude/skills/help-kaif/SKILL.md", "reason": "retired in test"},'
  + ' {"path": ".kaif/_fixture-retired-feature.md", "reason": "the fixture feature is withdrawn", "since": "9.9", "search": ["FIXTURE-RETIRED-PHRASE"]},'
  // RL2 2.8 (court C-F2): a withdrawal SINCE the release this deployment is on — its own update carried no phrase search (the search item
  // arrived later), so this interval must name it; the comparison used to be strictly newer than the deployment and skipped it
  + ' {"path": ".kaif/_fixture-same-release-feature.md", "reason": "withdrawn in the deployed release", "since": "' + CUR + '", "search": ["FIXTURE-SAME-RELEASE-PHRASE"]},'
  // UT1 2.9 (критерий 16): фраза, которую несут и СОБСТВЕННЫЕ тексты поставки (развёрнутые доки и копии навыков) — местом их строки не
  // называются (строка дословно в бандле); строка проекта — называется
  + ' {"path": ".kaif/_fixture-upstream-words.md", "reason": "fixture: a phrase upstream\'s own texts carry", "since": "' + CUR + '", "search": ["wire-hooks"]}],');
// упразднённые файлы не должны ехать в новом бандле (иначе классификация их снова напишет)
const dropBlock = (text, p) => text.replace(new RegExp('^> \\*\\*FILE: `' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
  '`\\*\\*[^\\n]*\\n\\n' + FENCE + '\\w*\\n[\\s\\S]*?\\n' + FENCE + '\\n?', 'm'), '');
bundleD = dropBlock(bundleD, '.kaif/skills-canonical/what-next/SKILL.md');
bundleD = dropBlock(bundleD, '.kaif/skills-canonical/help-kaif/SKILL.md');
writeFileSync(join(SRCD, 'KAIF-CORE-BUNDLE.md'), bundleD);
cpSync(join(DIST, 'KAIF-CORE.mjs'), join(SRCD, 'KAIF-CORE.mjs'));
const manD = JSON.parse(readFileSync(join(SRC, 'kaif-manifest.json'), 'utf8'));
manD.sha256['KAIF-CORE-BUNDLE.md'] = sha256(readFileSync(join(SRCD, 'KAIF-CORE-BUNDLE.md')));
writeFileSync(join(SRCD, 'kaif-manifest.json'), JSON.stringify(manD, null, 2) + '\n');
const S14d = join(ROOT, 's14d'); mkdirSync(S14d); seed(S14d);
must(run, S14d, 'install');
// help-kaif правим локально (должен уцелеть и попасть в задачу), what-next не трогаем (должен удалиться)
const HK = join(S14d, '.kaif/skills-canonical/help-kaif/SKILL.md');
writeFileSync(HK, readFileSync(HK, 'utf8') + '\nLOCAL EDIT ON DEPRECATED\n');
// UT1 2.9 (критерий 16): тексты САМОГО проекта до обновления — два места (строки 1 и 3 плана) и четыре не-места: продолжение фразы
// дефисом (целое слово), летопись, отчёт прошлого обновления, `.kaif/`
mkdirSync(join(S14d, 'plans'), { recursive: true }); mkdirSync(join(S14d, 'reports', 'KAIF_UPDATES'), { recursive: true });
writeFileSync(join(S14d, 'plans', 'fixture_plan.md'), 'Run FIXTURE-RETIRED-PHRASE before each release.\nFIXTURE-RETIRED-PHRASE-EXTRA is another tool.\nCall wire-hooks by hand after every pull.\n');
writeFileSync(join(S14d, 'PROJECT_HISTORY.md'), (existsSync(join(S14d, 'PROJECT_HISTORY.md')) ? readFileSync(join(S14d, 'PROJECT_HISTORY.md'), 'utf8') : '') + '\n- FIXTURE-RETIRED-PHRASE was retired.\n');
writeFileSync(join(S14d, 'reports', 'KAIF_UPDATES', 'OLD_UPDATE_REPORT.md'), 'The update used FIXTURE-RETIRED-PHRASE.\n');
writeFileSync(join(S14d, '.kaif', 'fixture-notes.md'), 'FIXTURE-RETIRED-PHRASE\n');
r = run(S14d, `update --source ${SRCD}`);
ok(r.code === 0, 'S14d update с deprecations exit 0', r.out);
ok(!existsSync(join(S14d, '.claude/skills/what-next/SKILL.md'))
   && !existsSync(join(S14d, '.kaif/skills-canonical/what-next/SKILL.md')) && /retired .*what-next/.test(r.out),
   '🔴 S14d нетронутый упразднённый артефакт УДАЛЁН механически из канона и Claude-копии (T10 мёртв)');
ok(existsSync(HK) && readFileSync(HK, 'utf8').includes('LOCAL EDIT ON DEPRECATED'),
   'S14d правленный упразднённый — НЕ удалён');
const task14d = readFileSync(join(S14d, 'KAIF_UPDATE_TASK.md'), 'utf8');
ok(task14d.includes('deprecations') && task14d.includes('help-kaif'),
   'S14d правленный упразднённый вынесен пунктом задачи');
// 2.8 CH1 (судья CH5 F7): пункт отчёта в задании ОБНОВЛЕНИЯ — на tracking: origin строка доставки и команда report есть, иначе их нет
{ const tr14d = JSON.parse(readFileSync(join(S14d, '.kaif', 'kaif.json'), 'utf8').replace(/^\uFEFF/, '')).tracking;
  const fr14d = task14d.slice(task14d.indexOf('- **field-report**'), task14d.indexOf('\n- **', task14d.indexOf('- **field-report**') + 5) >>> 0 || undefined);
  const says = fr14d.includes('**Delivered upstream:** NOT YET') && fr14d.includes('node .kaif/kaif-core.mjs report reports/KAIF_UPDATES/');
  ok(task14d.includes('- **field-report**') && (tr14d === 'origin' ? says : !says),
     'S14d/CH1 (F7): пункт отчёта задания обновления на tracking: ' + tr14d + ' — строка доставки и команда report ' + (tr14d === 'origin' ? 'есть' : 'отсутствуют'), fr14d.slice(0, 300)); }
// 2.8 CH4 (plans/121, критерий 13): снятая ВОЗМОЖНОСТЬ называет фразы — задание перечисляет их с командой поиска и судьбой по подписи
const wd14d = task14d.slice(task14d.indexOf('- **withdrawn-phrases**'));
ok(wd14d.includes('FIXTURE-SAME-RELEASE-PHRASE'),
   'S14d/CH4 (C-F2): снятие «с версии развёртывания» (since = ' + CUR + ') названо — обновление этой версии поиска фраз не несло', wd14d.slice(0, 300));
ok(task14d.includes('- **withdrawn-phrases**') && wd14d.includes('FIXTURE-RETIRED-PHRASE') && wd14d.includes('git grep -n -F -e "FIXTURE-RETIRED-PHRASE"')
   && wd14d.includes('[AI]') && wd14d.includes('[OWNER]') && wd14d.includes('--mark-withdrawn') && wd14d.includes('resolved in origin'),
   'S14d/CH4 (критерий 13): задание называет фразу снятой возможности, команду поиска и судьбу находки по подписи ([AI] · [OWNER] · --mark-withdrawn · resolved in origin)', wd14d.slice(0, 400));
// UT1 2.9 (критерий 16): места называет МАШИНЕРИЯ — ровно два, строкой «файл:строка «фраза» → преемник»; ни строки поставки, ни записи
{ const wdItem = wd14d.slice(0, (wd14d.indexOf('\n- **', 5) + 1 || wd14d.length + 1) - 1);
  const placeLines = wdItem.split('\n').filter((l) => /^\s+· \S+:\d+ «/.test(l));
  ok(/The machinery found 2 place\(s\)/.test(wdItem) && placeLines.length === 2
     && placeLines.some((l) => /plans\/fixture_plan\.md:1 «FIXTURE-RETIRED-PHRASE»$/.test(l)) && placeLines.some((l) => /plans\/fixture_plan\.md:3 «wire-hooks»$/.test(l))
     && /^\s+«FIXTURE-RETIRED-PHRASE» → none$/m.test(wdItem) && /^\s+«wire-hooks» → none$/m.test(wdItem),
     'S14d/UT1 (критерий 16): пункт задания НАЗЫВАЕТ два места проекта (план, строки 1 и 3) с фразой и преемником', placeLines.join(' | ').slice(0, 500) || wdItem.slice(-400));
  ok(!placeLines.some((l) => /fixture_plan\.md:2|PROJECT_HISTORY|KAIF_UPDATES|\.kaif\/|AGENT_GUIDE|SKILL\.md/.test(l)),
     'S14d/UT1: не места — продолжение фразы дефисом, летопись, отчёт прошлого обновления, `.kaif/`, строки, которые дословно несёт поставка', placeLines.join(' | ').slice(0, 500));
  // правка агента — место 1 убрано; отметка recheck называет то, что ОСТАЛОСЬ
  writeFileSync(join(S14d, 'plans', 'fixture_plan.md'), 'FIXTURE-RETIRED-PHRASE-EXTRA is another tool.\nCall wire-hooks by hand after every pull.\n');
  const rc14d = run(S14d, 'checkpoint recheck');
  ok(/withdrawn phrases \([^)]*\) — places left now: The machinery found 1 place\(s\)/.test(rc14d.out) && /plans\/fixture_plan\.md:2 «wire-hooks»/.test(rc14d.out) && !/fixture_plan\.md:1 /.test(rc14d.out),
     'S14d/UT1: после правки агента `checkpoint recheck` называет оставшееся место (одно), убранного нет', rc14d.out.slice(-500));
  // UB6 (е) (2.10; #148 · #153): строка, ЗАПИСЫВАЮЩАЯ снятие, с маркером на ней или строкой выше — не место (счёт не растёт от честной записи);
  // маркер поля `KAIF-VERSION-OK` на строке журнала тоже исключает; строка без маркера — по-прежнему место
  writeFileSync(join(S14d, 'plans', 'fixture_plan.md'), 'FIXTURE-RETIRED-PHRASE-EXTRA is another tool.\nCall wire-hooks by hand after every pull.\n'
    + 'FIXTURE-RETIRED-PHRASE was retired by the update. <!-- KAIF-WITHDRAWN-OK: a record of the withdrawal -->\n'
    + '<!-- KAIF-WITHDRAWN-OK: the journal line below records it -->\n- 2026-11-07: we stopped calling FIXTURE-RETIRED-PHRASE.\n'
    + '- the old wire-hooks call is gone <!-- KAIF-VERSION-OK: journal -->\n');
  const rcUB = run(S14d, 'checkpoint recheck');
  ok(/places left now: The machinery found 1 place\(s\)/.test(rcUB.out) && /plans\/fixture_plan\.md:2 «wire-hooks»/.test(rcUB.out) && !/fixture_plan\.md:[3-7] /.test(rcUB.out),
     'S14d/UB6 (е): записи снятия с маркером KAIF-WITHDRAWN-OK (на строке или строкой выше) и KAIF-VERSION-OK — не места; место без маркера осталось одно', rcUB.out.slice(-500));
  // UB6 (е), судья закрытия сессии 99 (REFUTED): маркер НА записи прощает только её; строку ниже прощает лишь ОТДЕЛЬНАЯ строка-маркер —
  // живое место под записью с маркером в конце, под строкой таблицы с маркером и под журналом с KAIF-VERSION-OK названо (3 места)
  writeFileSync(join(S14d, 'plans', 'fixture_plan.md'), 'FIXTURE-RETIRED-PHRASE was retired by the update. <!-- KAIF-WITHDRAWN-OK: a record -->\n'
    + 'Run FIXTURE-RETIRED-PHRASE before each release.\n'
    + '| tool | FIXTURE-RETIRED-PHRASE | <!-- KAIF-WITHDRAWN-OK: a row of the record --> |\n'
    + 'Run FIXTURE-RETIRED-PHRASE on each pull.\n'
    + '- 2026-11-07: the old wire-hooks call is gone <!-- KAIF-VERSION-OK: journal -->\n'
    + 'Call wire-hooks by hand after every pull.\n'
    + '<!-- KAIF-WITHDRAWN-OK: the journal line below records it -> no place (a reason may hold > and ->) -->\n- 2026-11-17: we stopped calling FIXTURE-RETIRED-PHRASE.\n');
  const rcUB2 = run(S14d, 'checkpoint recheck');
  ok(/places left now: The machinery found 3 place\(s\)/.test(rcUB2.out) && [2, 4, 6].every((n) => new RegExp(`plans/fixture_plan\\.md:${n} `).test(rcUB2.out))
     && !/fixture_plan\.md:[1357] /.test(rcUB2.out) && !/fixture_plan\.md:8 /.test(rcUB2.out),
     'S14d/UB6 (е) судья: строку ниже прощает только ОТДЕЛЬНАЯ строка-маркер — живые места под записью, под строкой таблицы и под журналом с маркером названы (3)', rcUB2.out.slice(-600));
  // Критерий 16 сценарием: проект 3 раза шлёт за строкой таблицы в раздел руководства, перенесённый 2.8 в HOUSE_RULES.md, и 1 раз — к
  // отставной команде `/end-chat` (2.4). Интервал прыжка от версии старше 2.4 моделируется записью истории маркера (её читает recheck);
  // перенос и отставка — НАСТОЯЩИЕ записи меты этой сборки. `/end-chat-soft` — живая команда, не место.
  // строка 8 — ссылка на САМ раздел (правило в руководстве живо), не за строкой таблицы: не место
  writeFileSync(join(S14d, 'plans', 'old_links.md'), ['Add the release row to AGENT_GUIDE.md → Tools.', 'The probes are rows of `AGENT_GUIDE.md` → "Environment dossier".',
    'Every device is a row of AGENT_GUIDE.md → «Испытательный стенд».', 'Close every session with /end-chat.', 'Or /end-chat-soft when the owner asked in advance.', '', '',
    'Why we test this way: AGENT_GUIDE.md → Test harness.', ''].join('\n'));
  const mk14d = JSON.parse(readFileSync(join(S14d, '.kaif', 'kaif.json'), 'utf8').replace(/^\uFEFF/, ''));
  mk14d.history[mk14d.history.length - 1].from = '2.3'; writeFileSync(join(S14d, '.kaif', 'kaif.json'), JSON.stringify(mk14d, null, 2) + '\n');
  const rc16 = run(S14d, 'checkpoint recheck');
  const old16 = rc16.out.split('\n').filter((l) => /^\s+· plans\/old_links\.md:\d+ «/.test(l));
  ok(old16.length === 4 && [1, 2, 3, 4].every((n) => old16.some((l) => l.includes(`old_links.md:${n} «`))) && !old16.some((l) => /old_links\.md:[58] /.test(l))
     && /«\/end-chat» → \/end-chat-soft/.test(rc16.out) && /«AGENT_GUIDE\.md → Tools» → HOUSE_RULES\.md/.test(rc16.out),
     'S14d/UT1 критерий 16: три ссылки на перенесённый раздел и одна на /end-chat названы местами с новым домом и преемником; /end-chat-soft и ссылка на сам раздел — не места', old16.join(' | ').slice(0, 500) || rc16.out.slice(-500)); }

// ------------------------------------------------- S14e: bugs/57 — ДВА интервала bootstrap подряд
// Ветка «задача несёт чек-поинты — не перезаписываем» (bugs/14) была завязана на НАЛИЧИЕ
// чек-поинтов, а не на интервал версий: прерванный bootstrap на 2.2 с одним чек-поинтом делал
// следующий bootstrap на 2.3 МОЛЧАЛИВОЙ потерей — задача оставалась от 2.2, поставка интервала
// 2.3 (policy-changes, новости, диффы конфликтных модулей) не писалась НИКУДА, а маркер,
// расписка и history уже переезжали на 2.3, после чего update-verify зеленел по ЧУЖОМУ
// чек-листу. Для анонимных и pre-1.5 развёртываний bootstrap — единственная дорога обновления.
console.log('\n=== S14e: два интервала bootstrap подряд — чек-поинт прошлого не съедает поставку нового (bugs/57) ===');
// два синтетических апстрима с РАЗНЫМИ приметами: примета обязана быть уникальной для СВОЕГО
// интервала, иначе ассерт «поставка доехала» зеленел бы на новостях соседа
const mkSrcE = (ver, marker) => {
  const d = join(ROOT, 'src-e-' + ver); mkdirSync(d);
  let b = readFileSync(join(DIST, 'KAIF-CORE-BUNDLE.md'), 'utf8');
  b = editBundleModule(b, 'PHILOSOPHY.md', 2, (m) => m.lines.push('', marker));
  const patched = b.replace(`"version": "${CUR}"`, `"version": "${ver}"`);
  if (patched === b) throw new Error(`bundle meta version patch was a NO-OP for ${ver}`);
  writeFileSync(join(d, 'KAIF-CORE-BUNDLE.md'), patched);
  cpSync(join(DIST, 'KAIF-CORE.mjs'), join(d, 'KAIF-CORE.mjs'));
  return d;
};
const SRC_E1 = mkSrcE('9.6', 'UPSTREAM-NEWS-E1');
const SRC_E2 = mkSrcE('9.7', 'UPSTREAM-NEWS-E2');
const S14e = join(ROOT, 's14e'); mkdirSync(S14e); seed(S14e);
must(run, S14e, 'install');
// законная дивергенция владельца в том же модуле, который меняет апстрим → конфликт в обоих интервалах
const P14e = join(S14e, 'PHILOSOPHY.md');
const p14e = splitModules(readFileSync(P14e, 'utf8'));
p14e[2].lines.push('', 'LOCAL OWNER EDIT (S14e)');
writeFileSync(P14e, joinModules(p14e));
seed(S14e, SRC_E1);
r = run(S14e, 'install');
ok(r.code === 0, 'S14e bootstrap → 9.6 exit 0', r.out);
const taskE1 = readFileSync(join(S14e, 'KAIF_UPDATE_TASK.md'), 'utf8');
ok(taskE1.includes('UPSTREAM-NEWS-E1'), 'S14e поставка первого интервала доехала до задачи');
r = run(S14e, 'checkpoint review-news');
ok(r.code === 0, 'S14e чек-поинт записан (сессия прервалась ровно здесь)', r.out);
// второй интервал приезжает поверх ПРЕРВАННОЙ задачи
seed(S14e, SRC_E2);
r = run(S14e, 'install');
ok(r.code === 0, 'S14e bootstrap → 9.7 exit 0', r.out);
const taskE2 = readFileSync(join(S14e, 'KAIF_UPDATE_TASK.md'), 'utf8');
// критерий приёмки bugs/57, исход A. Примета — H1 задачи И поставка интервала В ЗАДАЧЕ:
// голый grep по дереву зеленел бы мимо фикса, потому что бандл-источник в .kaif/install/
// несёт ту же строку по построению (поймано замером ДО правки)
ok(taskE2.split('\n')[0].includes('finish the update to 9.7'),
   '🔴 S14e задача перегенерирована под НОВЫЙ интервал (H1 говорит 9.7, не 9.6)', taskE2.split('\n')[0]);
ok(taskE2.includes('UPSTREAM-NEWS-E2'),
   '🔴 S14e поставка ВТОРОГО интервала доехала до задачи (была потеряна молча)');
// и ничего не потеряно из первого: чек-поинт и его поставка живут в superseded-копии
const asideE = join(S14e, 'KAIF_UPDATE_TASK.superseded.md');
ok(existsSync(asideE), '🔴 S14e прерванная задача сохранена superseded-копией');
const asideTxt = existsSync(asideE) ? readFileSync(asideE, 'utf8') : '';
ok(asideTxt.includes('KAIF-UPDATE: review-news done') && asideTxt.includes('UPSTREAM-NEWS-E1'),
   '🔴 S14e superseded-копия несёт И записанный чек-поинт, И поставку первого интервала');
ok(/WITH recorded checkpoints/.test(r.out),
   'S14e лог называет РОД сохранённого — задача с записанными чек-поинтами, а не просто «unfinished»', r.out.slice(-400));
const mkE = JSON.parse(readFileSync(join(S14e, '.kaif', 'kaif.json'), 'utf8'));
const luE = JSON.parse(readFileSync(join(S14e, '.kaif', 'last-update.json'), 'utf8'));
ok(mkE.version === '9.7' && luE.to === '9.7' && luE.from === '9.6',
   'S14e маркер и расписка согласны с задачей (9.6 → 9.7)', `${mkE.version} · ${luE.from}→${luE.to}`);
// «не трогать» соседей: re-run ТОЙ ЖЕ версии с чек-поинтами обязан сохранять задачу побайтно
const beforeRerun = readFileSync(join(S14e, 'KAIF_UPDATE_TASK.md'));
must(run, S14e, 'checkpoint recheck');
const withTick = readFileSync(join(S14e, 'KAIF_UPDATE_TASK.md'));
seed(S14e, SRC_E2);
r = run(S14e, 'install');
ok(r.out.includes('carries recorded checkpoints') && readFileSync(join(S14e, 'KAIF_UPDATE_TASK.md')).equals(withTick),
   '🔴 S14e «не трогать»: re-run ТОЙ ЖЕ версии по-прежнему сохраняет задачу побайтно (bugs/14)',
   r.out.slice(-300));
ok(!beforeRerun.equals(withTick), 'S14e контроль фикстуры: чек-поинт действительно изменил задачу');

// ---------------------------------------------------------------- S15: issue #8 — явный --mode на легаси-ветке
// Полевой дефект (QA_Engineer): update-by-bootstrap АНОНИМНОГО 1.6 с явным --mode standard
// разворачивал файлы как standard, а маркер наследовал tracking: anonymous без origin — один
// флаг, два поведения, и все потребители маркера верили маркеру (version отвечал anonymous,
// update отказывал, петля сигналов оставалась локальной). Явный флаг обязан либо ДВИНУТЬ маркер
// (anonymous → origin, с переходом в логе), либо отказать ДО первой записи; неявный дефолт
// по-прежнему наследует маркер (S2-инвариант bug 11 не трогаем).
// [TESTED: 2026-08-21 · красный доказан прогоном против dist ДО пересборки (три ассерта S15/S15c)]
console.log('\n=== S15: issue #8 — явный --mode на легаси-ветке ===');
const LEGACY_ANON_16 = { framework: 'KAIF', version: '1.6', released: '2026-07-24',
  tracking: 'anonymous', sphere: 'programming', agents: ['claude-code'], language: 'en' };
const S15 = join(ROOT, 's15'); mkdirSync(S15); seed(S15);
writeFileSync(join(S15, '.kaif', 'kaif.json'), JSON.stringify(LEGACY_ANON_16, null, 2) + '\n');
r = run(S15, `install --mode standard --agents claude-code --baseline ${join(ROOT, 'no-baseline-s15')}`);
ok(r.code === 0, 'S15 install --mode standard exit 0', r.out.slice(-400));
const mk15 = JSON.parse(readFileSync(join(S15, '.kaif', 'kaif.json'), 'utf8'));
ok(mk15.tracking === 'origin' && mk15.origin === 'https://github.com/MikalaiKryvusha/KAIF',
   'S15 маркер: переход anonymous → origin ЗАПИСАН (tracking + адрес origin)',
   `tracking=${mk15.tracking} origin=${mk15.origin || '(нет)'}`);
ok(/tracking anonymous → origin/.test(r.out), 'S15 переход назван в логе прогона', r.out.slice(-400));
ok(existsSync(join(S15, '.kaif', 'skills-canonical', 'kaif-update', 'SKILL.md')),
   'S15 дерево standard: origin-tied навык развёрнут — файлы и маркер говорят одно');
// контроль: БЕЗ явного флага анонимное легаси остаётся анонимным (наследование — не переход)
const S15b = join(ROOT, 's15b'); mkdirSync(S15b); seed(S15b);
writeFileSync(join(S15b, '.kaif', 'kaif.json'), JSON.stringify(LEGACY_ANON_16, null, 2) + '\n');
r = run(S15b, `install --agents claude-code --baseline ${join(ROOT, 'no-baseline-s15')}`);
ok(r.code === 0, 'S15b install без --mode exit 0', r.out.slice(-400));
const mk15b = JSON.parse(readFileSync(join(S15b, '.kaif', 'kaif.json'), 'utf8'));
ok(mk15b.tracking === 'anonymous' && !mk15b.origin,
   'S15b без явного флага маркер остаётся anonymous (наследование не подменено переходом)',
   `tracking=${mk15b.tracking}`);
// отказ: явный --mode anonymous поверх ОТСЛЕЖИВАЕМОГО маркера — стоп ДО первой записи
const S15c = join(ROOT, 's15c'); mkdirSync(S15c); seed(S15c);
writeFileSync(join(S15c, '.kaif', 'kaif.json'), JSON.stringify({ ...LEGACY_ANON_16,
  tracking: 'origin', origin: 'https://github.com/MikalaiKryvusha/KAIF' }, null, 2) + '\n');
r = run(S15c, 'install --mode anonymous --agents claude-code');
ok(r.code !== 0 && /--mode anonymous contradicts the deployed marker/.test(r.out),
   'S15c отказ: явный --mode anonymous против tracking origin — стоп с объяснением', r.out.slice(-400));
ok(!existsSync(join(S15c, 'AGENT_GUIDE.md')) && !existsSync(join(S15c, '.gitignore')),
   'S15c отказ случился ДО первой записи в дерево');

// ---------------------------------------------------------------- S16 (bugs/99 №1/№2): счётчики финальной строки считают ДИСК
// 99.1: `translated` брался как размер языкового пакета В БАНДЛЕ — установка поверх живых
// владельческих GOAL.md/KAIF_FRAMEWORK.md печатала «8 owner docs templated» при 6 записанных
// (между числом и диском стоят writeIfNew и OWNER_SEEDED). 99.2: logPackHonesty считал по
// списку НАМЕРЕНИЯ без фильтра анонимности — «all 35 skill bodies» строкой выше честного
// «31 skills trigger-aliased» одного и того же прогона. Доктрина одна — bugs/65: счётчик
// сводки читает диск, никогда план.
// [TESTED: 2026-08-21 · красный доказан прогоном против dist ДО пересборки: «8 owner docs
//  templated» при 6 записанных; bodies=35 при aliased=31]
console.log('\n=== S16 (99.1/99.2): счётчики установки — диск, не план ===');
const S16 = join(ROOT, 's16'); mkdirSync(S16); seed(S16);
writeFileSync(join(S16, 'GOAL.md'), '# OWNER GOAL\n\nThis is the owner. Not a template.\n');
writeFileSync(join(S16, 'KAIF_FRAMEWORK.md'), '# OWNER FRAMEWORK\n\nOwner text.\n');
r = run(S16, 'install --lang ru --mode anonymous');
ok(r.code === 0, 'S16 install exit 0', r.out.slice(-300));
ok(/= kept existing GOAL\.md/.test(r.out) && /= kept existing KAIF_FRAMEWORK\.md/.test(r.out),
   'S16 фикстура: оба владельческих файла оставлены как есть');
ok(/6 owner docs templated/.test(r.out) && !/8 owner docs templated/.test(r.out),
   'S16 (99.1): «owner docs templated» называет ЗАПИСАННОЕ на диск (6), не размер пакета (8)', r.out.slice(-400));
const mBodies = r.out.match(/all (\d+) skill bodies/);
const mAliased = r.out.match(/(\d+) skills trigger-aliased/);
ok(!!mBodies && !!mAliased && mBodies[1] === mAliased[1],
   'S16 (99.2): «skill bodies» и «skills trigger-aliased» называют ОДНО число (диск, анонимный фильтр учтён)',
   `bodies=${mBodies && mBodies[1]} aliased=${mAliased && mAliased[1]}`);
// контроль: чистая установка — все 8 документов пакета реально записаны, счёт не занижен
const S16b = join(ROOT, 's16b'); mkdirSync(S16b); seed(S16b);
r = run(S16b, 'install --lang ru --mode anonymous');
ok(/8 owner docs templated/.test(r.out),
   'S16b контроль: чистая установка называет 8 — дисковый счёт не занижает', r.out.slice(-300));

// ------------------------------------------------- S17: тикет origin #107 — установка из сборки между двумя релизами
// Полевое развёртывание поставили из main истока («почти готовая 2.8»): маркер записал версию прошлого релиза, и ничто не говорило,
// из какой сборки ставили, — обновление до 2.8 прочло бы дерево как обычную 2.7. Сборка несёт своё удостоверение (meta.build:
// отпечаток исходников и prerelease — версия, чьи заметки она уже несёт); установка пишет оба поля в маркер, обновление до этой
// версии называет происхождение пунктом задания и помечает её заметки «вероятно, уже на месте»; релизная сборка снимает prerelease.
console.log('\n=== S17 (#107): сборка между релизами — маркер несёт prerelease, обновление до этой версии его называет ===');
{
  const META_RE = /(^> \*\*FILE: `kaif-bundle-manifest\.json`\*\*[^\n]*\n\n`{6}json\n)([\s\S]*?)(\n`{6})/m;
  const withMeta = (text, mutate) => {
    const m = text.match(META_RE);
    if (!m) throw new Error('S17 fixture: the bundle meta block was not found');
    const meta = JSON.parse(m[2]); mutate(meta);
    return text.replace(META_RE, m[1] + JSON.stringify(meta, null, 2) + m[3]);
  };
  const mkSrc17 = (name, mutate) => {
    const d = join(ROOT, 'src-17-' + name); mkdirSync(d);
    writeFileSync(join(d, 'KAIF-CORE-BUNDLE.md'), withMeta(readFileSync(join(DIST, 'KAIF-CORE-BUNDLE.md'), 'utf8'), mutate));
    cpSync(join(DIST, 'KAIF-CORE.mjs'), join(d, 'KAIF-CORE.mjs'));
    const m = JSON.parse(readFileSync(join(DIST, 'kaif-manifest.json'), 'utf8'));
    m.version = JSON.parse(readFileSync(join(d, 'KAIF-CORE-BUNDLE.md'), 'utf8').match(META_RE)[2]).version;
    m.sha256['KAIF-CORE-BUNDLE.md'] = sha256(readFileSync(join(d, 'KAIF-CORE-BUNDLE.md')));
    writeFileSync(join(d, 'kaif-manifest.json'), JSON.stringify(m, null, 2) + '\n');
    return d;
  };
  const NOTE = 'FIXTURE-PRERELEASE-NOTE-9.8';
  const addNote = (meta) => { meta.templateNotesByVersion = { ...(meta.templateNotesByVersion || {}), '9.8': [NOTE] }; };
  const SRC_P = mkSrc17('pre', (meta) => { meta.build = { sourceTree: 'a'.repeat(64), prerelease: '9.8' }; addNote(meta); });
  const SRC_R = mkSrc17('rel', (meta) => { meta.version = '9.8'; meta.build = { sourceTree: 'b'.repeat(64), prerelease: null }; addNote(meta); });
  const markerOf = (d) => JSON.parse(readFileSync(join(d, '.kaif', 'kaif.json'), 'utf8').replace(/^\uFEFF/, ''));
  // (а) установка из предрелизной сборки
  const S17 = join(ROOT, 's17'); mkdirSync(S17); seed(S17, SRC_P);
  r = run(S17, 'install');
  const m17 = r.code === 0 ? markerOf(S17) : {};
  ok(r.code === 0 && m17.prerelease === '9.8' && m17.build === 'a'.repeat(12) && m17.version === CUR && /PRE-RELEASE of KAIF 9\.8/.test(r.out),
     'S17 (#107): установка из сборки между релизами — маркер несёт prerelease 9.8 и отпечаток сборки, версия остаётся ' + CUR + ', строка установки это называет', r.out.slice(-500));
  // (б) обновление маршрутом update до релиза этой версии
  r = run(S17, `update --source ${SRC_R}`);
  const t17 = existsSync(join(S17, 'KAIF_UPDATE_TASK.md')) ? readFileSync(join(S17, 'KAIF_UPDATE_TASK.md'), 'utf8') : '';
  const m17b = r.code === 0 ? markerOf(S17) : {};
  ok(r.code === 0 && t17.includes('- **prerelease-origin**') && t17.includes('UNRELEASED build of 9.8') && t17.includes('(source tree ' + 'a'.repeat(12) + ')'),
     'S17 (#107): обновление до 9.8 называет пунктом задания, что дерево поставлено из невыпущенной сборки 9.8', (r.out + t17).slice(-600));
  ok(t17.includes('**9.8** (this deployment came from an unreleased build of 9.8') && t17.includes(NOTE),
     'S17 (#107): заметки 9.8 в задании помечены «вероятно, уже на месте»', t17.slice(t17.indexOf('9.8'), t17.indexOf('9.8') + 300));
  ok(m17b.version === '9.8' && !('prerelease' in m17b) && m17b.build === 'b'.repeat(12),
     'S17 (#107): после обновления до релиза маркер без prerelease, отпечаток — релизной сборки', JSON.stringify(m17b));
  // (б2) лёгкий судья #107, K-F2: поле prerelease, оставшееся в маркере НЕ новее его версии (дописано руками, перенесено ядром, которое
  // поля не знает), ложного происхождения на следующем обновлении не даёт
  { const mk = markerOf(S17); mk.prerelease = mk.version; writeFileSync(join(S17, '.kaif', 'kaif.json'), JSON.stringify(mk, null, 2) + '\n'); }
  rmSync(join(S17, 'KAIF_UPDATE_TASK.md'), { force: true });   // the previous interval's task, discarded consciously (the core refuses otherwise)
  // The source is a RELEASE build of its own (9.9), not the current dist: between releases the dist is itself a pre-release (2.9, epic OA —
  // the first payload change after v2.8 made it one) and legitimately writes its own `prerelease`; the case judges the LEFTOVER field.
  const SRC_R2 = mkSrc17('rel2', (meta) => { meta.version = '9.9'; meta.build = { sourceTree: 'c'.repeat(64), prerelease: null }; });
  r = run(S17, `update --source ${SRC_R2}`);
  const t17b2 = existsSync(join(S17, 'KAIF_UPDATE_TASK.md')) ? readFileSync(join(S17, 'KAIF_UPDATE_TASK.md'), 'utf8') : '';
  ok(r.code === 0 && !t17b2.includes('- **prerelease-origin**') && !('prerelease' in markerOf(S17)),
     'S17 (#107, K-F2): prerelease не новее версии маркера — следующее обновление происхождения не называет, поле снято',
     'code ' + r.code + ' · ' + r.out.slice(-300));
  // (в) тот же путь маршрутом bootstrap (install поверх развёртывания)
  const S17c = join(ROOT, 's17c'); mkdirSync(S17c); seed(S17c, SRC_P);
  must(run, S17c, 'install');
  seed(S17c, SRC_R);
  r = run(S17c, 'install');
  const t17c = existsSync(join(S17c, 'KAIF_UPDATE_TASK.md')) ? readFileSync(join(S17c, 'KAIF_UPDATE_TASK.md'), 'utf8') : '';
  ok(r.code === 0 && t17c.includes('- **prerelease-origin**') && !('prerelease' in markerOf(S17c)),
     'S17 (#107): маршрут bootstrap — тот же пункт задания, маркер после релиза без prerelease', (r.out + t17c).slice(-600));
  // (г) контроль: установка из релизной сборки prerelease не пишет и о предрелизе молчит
  const S17b = join(ROOT, 's17b'); mkdirSync(S17b); seed(S17b, SRC_R);
  r = run(S17b, 'install');
  ok(r.code === 0 && !('prerelease' in markerOf(S17b)) && !/PRE-RELEASE/.test(r.out),
     'S17 (#107) контроль: релизная сборка — маркер без prerelease, строки о предрелизе нет', r.out.slice(-300));
}

console.log(`\n${failures ? '❌ ПРОВАЛОВ: ' + failures : '✅ все песочницы 5.5 зелёные'}`);
process.exit(failures ? 1 : 0);
