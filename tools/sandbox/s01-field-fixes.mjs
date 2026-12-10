// sandboxes.mjs — песочницы Фазы 1 KAIF 2.0 (полевые фиксы). Zero-deps, Node >=18.
// Сценарии: S1 свежая установка · S2 анонимный check при живом бандле (репро GH#1)
// · S3 легаси: наследование agents, честный контекст, повторный прогон · S4 update:
// ignore-first + честный лог ядра. Каждый ассерт печатает ✅/❌; ненулевой exit при провале.
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync, existsSync, cpSync, readdirSync, readlinkSync, symlinkSync, renameSync } from 'node:fs';
import { execSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempRoot } from '../lib/temp-root.mjs';
import { must, failed, hermeticArgs } from '../lib/sandbox-run.mjs';
import { sweepInSkill } from '../lib/sweep-stage.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// KAIF_DIST — шов для доказательства красного (соглашение s14/s22): свод против ЧУЖОЙ сборки (2.9, SW5 — красный на 2.8)
const DIST = process.env.KAIF_DIST ? resolve(process.env.KAIF_DIST) : join(REPO, 'dist');
// текущая версия репо — ЧИТАЕТСЯ из dist, не хардкодится: захардкоженная «1.6» ломала
// полигон на релизном бампе 2.0 при нуле продуктовых дефектов
const CUR = JSON.parse(readFileSync(join(DIST, 'kaif-manifest.json'), 'utf8')).version;
// абсолютный корень: аргумент node внутри execSync резолвится от cwd песочницы
// Корень прогона УНИКАЛЕН по построению (bugs/59): каталог с фиксированным именем в общем
// OS-temp — разделяемый ресурс без владельца, и два одновременных прогона сносили его друг у
// друга, давая ЛОЖНЫЙ КРАСНЫЙ в главном гейте проекта. Явный путь аргументом по-прежнему жив.
const ROOT = tempRoot('field', process.argv[2]);
mkdirSync(ROOT, { recursive: true });

let failures = 0;
const ok = (cond, name, extra = '') => {
  console.log((cond ? '✅ ' : '❌ ') + name + (cond || !extra ? '' : ' — ' + extra));
  if (!cond) failures++;
};
// Запуск ядра в песочнице: возвращает { code, out }. Команда, которая пошла бы в сеть за артефактом прежнего релиза,
// получает `--baseline <пустой каталог>` общим помощником — полигон герметичен по сети (bugs/109).
const run = (cwd, rawArgs) => {
  const args = hermeticArgs(ROOT, rawArgs);
  try {
    const out = execSync(`node ${join(cwd, '.kaif', 'kaif-core.mjs')} ${args} 2>&1`, { cwd, stdio: 'pipe' });
    return { code: 0, out: out.toString() };
  } catch (e) { return failed(e, { root: ROOT, cwd: cwd, args: args }); }
};
// Первый запуск (ядра ещё нет в песочнице) — из dist
const runDist = (cwd, rawArgs) => {
  const args = hermeticArgs(ROOT, rawArgs);
  try {
    const out = execSync(`node ${join(DIST, 'KAIF-CORE.mjs')} ${args} 2>&1`, { cwd, stdio: 'pipe' });
    return { code: 0, out: out.toString() };
  } catch (e) { return failed(e, { root: ROOT, cwd: cwd, args: args }); }
};
const seedBundle = (dir) => {
  mkdirSync(join(dir, '.kaif', 'install'), { recursive: true });
  cpSync(join(DIST, 'KAIF-CORE-BUNDLE.md'), join(dir, '.kaif', 'install', 'KAIF-CORE-BUNDLE.md'));
  cpSync(join(DIST, 'KAIF-CORE.mjs'), join(dir, '.kaif', 'kaif-core.mjs'));
};

// ---------------------------------------------------------------- S1: свежая установка (standard)
console.log('\n=== S1: свежая установка (standard) ===');
const S1 = join(ROOT, 's1'); mkdirSync(S1); seedBundle(S1);
let r = run(S1, 'install');
ok(r.code === 0, 'S1 install exit 0', r.out.slice(-400));
r = run(S1, 'checkpoint maps');
ok(r.code === 1 && /checkpoint maps REFUSED/.test(r.out) && /PROJECT_STRUCTURE_EXTERNAL_MAP\.md/.test(r.out)
   && /PROJECT_ARCHITECTURE_INTERNAL_MAP\.md/.test(r.out),
   'S1 KA8 (#195): контрольная точка карт ОТКАЗЫВАЕТ на строках-заглушках обеих карт', r.out.slice(-600));
for (const map of ['PROJECT_STRUCTURE_EXTERNAL_MAP.md', 'PROJECT_ARCHITECTURE_INTERNAL_MAP.md'])
  writeFileSync(join(S1, map), readFileSync(join(S1, map), 'utf8').replace(/<(?:The |Where |Describe |Why )[\s\S]*?>/g, 'filled from the project').replace(/<[^>\n]+>/g, 'filled from the project'));
r = run(S1, 'checkpoint maps');
ok(r.code === 0 && /both project maps are filled/.test(r.out), 'S1 KA8: после заполнения карт та же точка проходит и записывает отметку', r.out.slice(-400));
const gi1 = existsSync(join(S1, '.gitignore')) ? readFileSync(join(S1, '.gitignore'), 'utf8') : '';
ok(gi1.includes('.kaif/install/') && gi1.includes('KAIF_UPDATE_TASK.md') && gi1.includes('KAIF_ADAPTATION_TASK.md'),
   'S1 ignore-first: транзиенты в .gitignore ДО работы');
r = run(S1, 'check');
ok(r.code === 0, 'S1 check зелёный', r.out.slice(-400));
// M2 (plans/49): свежая установка создаёт канон-директорию reports/ с README;
// README описывает поддиректории KAIF_UPDATES/KAIF_AUDIT (сами поддиректории — лениво,
// первым отчётом: git пустых директорий не хранит)
const repReadme = join(S1, 'reports', 'README.md');
ok(existsSync(repReadme), 'S1 reports/: свежая установка создаёт README');
const repTxt = existsSync(repReadme) ? readFileSync(repReadme, 'utf8') : '';
ok(repTxt.includes('KAIF_UPDATES') && repTxt.includes('KAIF_AUDIT'),
   'S1 reports/README: назван состав (KAIF_UPDATES + KAIF_AUDIT)');
// N1 (plans/38): свежая установка кладёт 14-й ключевой документ — канон требований — в корень;
// красный доказан против HEAD-бандла до поставки (в нём FILE-блока REQUIREMENTS_FRAMEWORK нет)
const reqFw = join(S1, 'REQUIREMENTS_FRAMEWORK.md');
ok(existsSync(reqFw), 'S1 REQUIREMENTS_FRAMEWORK: свежая установка кладёт 14-й ключевой документ');
ok(existsSync(reqFw) && readFileSync(reqFw, 'utf8').includes('goal vector'),
   'S1 REQUIREMENTS_FRAMEWORK: несёт дисциплину goal vector + acceptance criteria');
// T5 (plans/26 §4, решение владельца №53): ДЕФОЛТНАЯ УСТАНОВКА = ORIGIN.
// Факт кода («--mode standard (default)» → tracking origin) задачу не закрывает — закрывает
// СТРАЖ: без него следующая правка машинерии уводит дефолт в анонимность молча, и поле теряет
// обновления, отчёты и петлю обратной связи из коробки. Стережём НАБЛЮДАЕМЫЙ результат
// (маркер после установки без единого флага), а не строку помощи: помощь — проза, маркер — поведение.
// [TESTED: 2026-08-08 · красный доказан мутацией дефолта `val('--mode') || 'anonymous'` в
//  framework/installer/KAIF-CORE.mjs → оба ассерта S1 красные, S2 остаётся зелёным]
const mkT5 = JSON.parse(readFileSync(join(S1, '.kaif', 'kaif.json'), 'utf8'));
ok(mkT5.tracking === 'origin', 'S1 T5: установка БЕЗ флагов даёт tracking=origin (дефолт не анонимный)',
   `tracking=${mkT5.tracking}`);
ok(mkT5.origin === 'https://github.com/MikalaiKryvusha/KAIF',
   'S1 T5: маркер несёт адрес origin (обновления и петля обратной связи работают из коробки)',
   `origin=${mkT5.origin}`);
// схема маркера (Reference §12.1): битое поле — красный, восстановление — зелёный
const mkPath = join(S1, '.kaif', 'kaif.json');
const mk0 = readFileSync(mkPath, 'utf8');
const mkBad = JSON.parse(mk0); mkBad.agents = 'claude-code'; // не массив
writeFileSync(mkPath, JSON.stringify(mkBad, null, 2) + '\n');
r = run(S1, 'check');
ok(r.code !== 0 && /marker schema: agents/.test(r.out), 'S1 схема маркера: битое поле agents — красный', r.out.slice(-300));
writeFileSync(mkPath, mk0);
r = run(S1, 'check');
ok(r.code === 0, 'S1 схема маркера: восстановлено — зелёный');

// ── T4 (2.2): портрет владельца — ОПЦИОНАЛЬНЫЙ канон-файл AUTHOR_STYLOMETRY.md ──────────────
// Критерий 2 плана 34: «отсутствие не краснит check — подтвердить сводом». Стережём ТРИ вещи
// порознь: имя доезжает до поля поставкой · машинерия портрет НЕ рождает · снятый вручную
// портрет не краснит check. Четвёртый ассерт — КОНТРАСТ: скелет ПОСТАВКИ обязателен, и его
// пропажу check видит; без него первые три зеленели бы и на сломанной поставке.
// [TESTED: 2026-08-08 · красный доказан мутацией назначения эмбеда скелета на AUTHOR_STYLOMETRY.md]
const skelPath = join(S1, '.kaif', '_owner-voice-template.md');
const skel0 = readFileSync(skelPath, 'utf8');
ok(skel0.includes('AUTHOR_STYLOMETRY.md')
   && readFileSync(join(S1, '.claude', 'skills', 'owner-voice', 'SKILL.md'), 'utf8').includes('AUTHOR_STYLOMETRY.md'),
   'S1 T4: канон-имя портрета доехало до поля — и в скелете, и в навыке');
ok(!existsSync(join(S1, 'AUTHOR_STYLOMETRY.md')),
   'S1 T4: машинерия портрет НЕ рождает (портрет — owner-класс, его пишут владелец с агентом)');
// портрет, снятый вручную: намеренно ДВА H1 и НИ ОДНОГО токена версии «KAIF x.y» —
// иначе скан протухших утверждений втянет владельческий файл в задание обновления (S4)
writeFileSync(join(S1, 'AUTHOR_STYLOMETRY.md'),
  '# Owner voice portrait\n\n# Register CODEX\n\n### R1. A rule with its quote\n');
r = run(S1, 'check');
ok(r.code === 0, 'S1 T4: снятый вручную портрет не краснит check (опциональный канон-документ)', r.out.slice(-300));
rmSync(skelPath);
r = run(S1, 'check');
ok(r.code !== 0 && /_owner-voice-template\.md/.test(r.out),
   'S1 T4 КОНТРАСТ: пропажа СКЕЛЕТА поставки — красный (файл поставки обязателен, портрет — нет)', r.out.slice(-300));
writeFileSync(skelPath, skel0);  // побайтно: иначе template-sha разойдётся и S4 объявит модуль расходящимся
r = run(S1, 'check');
ok(r.code === 0, 'S1 T4: скелет восстановлен побайтно — снова зелёный');

// ---------------------------------------------------------------- S2: анонимный check при живом бандле (GH#1)
console.log('\n=== S2: анонимная установка — check без флага при живом бандле ===');
const S2 = join(ROOT, 's2'); mkdirSync(S2); seedBundle(S2);
r = run(S2, 'install --mode anonymous');
ok(r.code === 0, 'S2 install --mode anonymous exit 0', r.out.slice(-400));
ok(existsSync(join(S2, '.kaif', 'install', 'KAIF-CORE-BUNDLE.md')), 'S2 бандл жив (окно issue #1)');
r = run(S2, 'check'); // БЕЗ --mode — репро issue #1: старый код давал MISSING по origin-tied
ok(r.code === 0, 'S2 check БЕЗ --mode зелёный (ANON выведен из маркера) — фикс GH#1', r.out.slice(-600));
r = run(S2, 'check --mode standard'); // явный CLI-override побеждает — ожидаемо красный
ok(r.code !== 0 && /MISSING/.test(r.out), 'S2 check --mode standard красный (явный флаг сильнее маркера — контраст)');
// T5 (plans/26 §4): анонимность — ОСОЗНАННЫЙ ВЫБОР по явной просьбе, вторая половина стража.
// Ассерт «origin по умолчанию» без этой пары доказывает только полдела: дефолт мог бы стать
// origin оттого, что анонимный путь сломан. Здесь стережём, что явный флаг всё ещё работает
// и что поля origin в анонимном маркере НЕТ (анонимность по построению, не подчисткой прозы).
const mkT5anon = JSON.parse(readFileSync(join(S2, '.kaif', 'kaif.json'), 'utf8'));
ok(mkT5anon.tracking === 'anonymous', 'S2 T5: --mode anonymous даёт tracking=anonymous (явная просьба работает)',
   `tracking=${mkT5anon.tracking}`);
ok(!('origin' in mkT5anon), 'S2 T5: анонимный маркер НЕ несёт origin (анонимность по построению)');
// И обновление НЕ переводит режим молча: анонимное развёртывание отказывается обновляться
// по сети и называет причину — режим существующего проекта менять может только владелец.
r = run(S2, 'update');
ok(r.code !== 0 && /anonymous install tracks no origin/.test(r.out),
   'S2 T5: update на анонимном развёртывании отказывается (режим не меняется молча)', r.out.slice(-300));
// сфера без библиотеки → громкое предупреждение (оно в stderr — сливаем потоки)
must(run, S2, 'sphere game-design');
r = run(S2, 'check 2>&1');
ok(r.code === 0 && r.out.includes('sphere "game-design" has no library'),
   'S2 предупреждение о несуществующей библиотеке сферы', r.out.slice(-400));

// ---------------------------------------------------------------- S3: легаси-путь
console.log('\n=== S3: легаси 1.4 — наследование agents, честный контекст, повторный прогон ===');
const S3 = join(ROOT, 's3'); mkdirSync(S3); seedBundle(S3);
mkdirSync(join(S3, '.kaif'), { recursive: true });
writeFileSync(join(S3, '.kaif', 'kaif.json'), JSON.stringify({
  framework: 'KAIF', version: '1.4', released: '2026-07-08', origin: 'https://github.com/MikalaiKryvusha/KAIF',
  tracking: 'origin', sphere: 'programming', agent: 'claude-code', agentsSupported: ['claude-code'], language: 'en',
}, null, 2) + '\n');
// --baseline в несуществующую директорию: тест ДЕТЕРМИНИРОВАН (без сети за реальным v1.4)
// и покрывает именно классический adopt-everything фолбэк; классифицированный путь — S13/S14.
r = run(S3, `install --baseline ${join(ROOT, 'no-baseline-here')}`);
ok(r.code === 0, 'S3 легаси-install exit 0', r.out.slice(-400));
ok(r.out.includes('inherited from the existing marker'), 'S3 agents унаследованы из маркера (лог явный)');
ok(!existsSync(join(S3, '.agents')) && !existsSync(join(S3, '.grok')) && !existsSync(join(S3, '.roo')),
   'S3 лишние системы НЕ развёрнуты (было: все пять молча)');
const task3 = readFileSync(join(S3, 'KAIF_UPDATE_TASK.md'), 'utf8');
ok(task3.includes(`legacy update 1.4 → ${CUR}`) && task3.includes('pre-1.5 deployments never wrote them'),
   'S3 контекстная строка честная (без хардкода «1.5 news», причина из состояния)');
ok(!/merge the 1\.5 template news/.test(task3), 'S3 хардкод «merge the 1.5 template news» исчез');
const marker3 = JSON.parse(readFileSync(join(S3, '.kaif', 'kaif.json'), 'utf8'));
ok(!('agent' in marker3) && !('agentsSupported' in marker3) && JSON.stringify(marker3.agents) === '["claude-code"]',
   'S3 маркер: устаревшие поля сняты, agents наследован');
// повторный прогон не стирает чекпоинты
must(run, S3, 'checkpoint review-news');
r = run(S3, `install --baseline ${join(ROOT, 'no-baseline-here')}`);
const task3b = readFileSync(join(S3, 'KAIF_UPDATE_TASK.md'), 'utf8');
ok(task3b.includes('KAIF-UPDATE: review-news done'), 'S3 повторный bootstrap НЕ стёр чекпоинты');
ok(r.out.includes('carries recorded checkpoints'), 'S3 лог сообщает о сохранении задачи');

// ---------------------------------------------------------------- S4: update — ignore-first + честный лог ядра
console.log('\n=== S4: update со свежей установки (ядро не менялось между релизами) ===');
const SRC = join(ROOT, 'src-9.9'); mkdirSync(SRC);
for (const n of ['KAIF-CORE.mjs', 'KAIF-CORE-BUNDLE.md']) cpSync(join(DIST, n), join(SRC, n));
const man = JSON.parse(readFileSync(join(DIST, 'kaif-manifest.json'), 'utf8'));
man.version = '9.9'; // выше — иначе no-op; sha те же: файлы не менялись
writeFileSync(join(SRC, 'kaif-manifest.json'), JSON.stringify(man, null, 2) + '\n');
r = run(S1, `update --source ${SRC}`);
ok(r.code === 0, 'S4 update exit 0', r.out.slice(-600));
ok(r.out.includes('unchanged in this release'), 'S4 лог честный: ядро «unchanged», а не ложное «replaced»');
ok(!r.out.includes('replaced .kaif/kaif-core.mjs'), 'S4 ложного «replaced the machinery» нет');
const gi4 = readFileSync(join(S1, '.gitignore'), 'utf8');
ok((gi4.match(/\.kaif\/install\//g) || []).length === 1, 'S4 ignore-first идемпотентен (нет дублей строк)');
const marker4 = JSON.parse(readFileSync(join(S1, '.kaif', 'kaif.json'), 'utf8'));
ok(marker4.version === '9.9', 'S4 версия маркера продвинута');
// T4 (2.2): портрет — owner-класс, вне манифеста. Update не имеет права его тронуть: право
// механической замены даёт ТОЛЬКО совпадение template-sha, а у портрета шаблона нет вовсе.
ok(readFileSync(join(S1, 'AUTHOR_STYLOMETRY.md'), 'utf8')
     === '# Owner voice portrait\n\n# Register CODEX\n\n### R1. A rule with its quote\n',
   'S4 T4: портрет пережил update ПОБАЙТНО — машинерия owner-файл не переписывает и не переименовывает');
ok(existsSync(join(S1, 'KAIF_UPDATE_TASK.md')), 'S4 update-задача написана');

// ---------------------------------------------------------------- S5: проводка kaif:* — сплайс, не пересериализация (issue #16)
// Полевой дефект (KUMM): проводка читала package.json, дописывала scripts и писала обратно
// JSON.stringify(pkg, null, 2) — 24 диффа чужого форматирования под сообщением «+ wired kaif:*»
// (компактные bin/engines/keywords развёрнуты построчно, добавлен финальный перевод строки).
// Стережём ИНВАРИАНТ, а не конкретные байты вставки: результат = исходник с РОВНО ОДНОЙ
// непрерывной вставкой (общий префикс + общий суффикс покрывают исходник целиком).
// [TESTED: 2026-08-21 · красный доказан прогоном против dist ДО пересборки (старый код
//  пересериализации): оба инварианта S5a/S5b красные; после node tools/build-framework.mjs — зелёные]
console.log('\n=== S5: проводка kaif:* в package.json — сплайс (issue #16) ===');
const onePointInsertion = (before, after) => {
  let p = 0; while (p < before.length && before[p] === after[p]) p++;
  let s = 0; while (s < before.length - p && s < after.length - p
    && before[before.length - 1 - s] === after[after.length - 1 - s]) s++;
  return after.length > before.length && p + s >= before.length;
};
// S5a: рукописный компактный манифест КЛАССА полевого (одно-строчные значения, БЕЗ финального
// перевода строки, ключа scripts нет вовсе) — переживает проводку байт-в-байт вне вставки.
const S5a = join(ROOT, 's5a'); mkdirSync(S5a); seedBundle(S5a);
const pkgA0 = [
  '{',
  '  "name": "kumm",',
  '  "version": "1.0.0",',
  '  "bin": { "kumm": "kumm.mjs" },',
  '  "engines": { "node": ">=22" },',
  '  "license": "MIT",',
  '  "keywords": ["nexusmods", "mods", "modding", "cdp", "cli"],',
  '  "files": ["kumm.mjs", "README.md", "LICENSE"]',
  '}',
].join('\n');                                   // намеренно НЕТ '\n' в конце файла
writeFileSync(join(S5a, 'package.json'), pkgA0);
r = run(S5a, 'install');
ok(r.code === 0, 'S5a install exit 0', r.out.slice(-400));
const pkgA1 = readFileSync(join(S5a, 'package.json'), 'utf8');
ok(onePointInsertion(pkgA0, pkgA1),
   'S5a манифест пережил проводку байт-в-байт вне вставки scripts (одна непрерывная вставка)');
ok(!pkgA1.endsWith('\n'), 'S5a отсутствовавший финальный перевод строки НЕ добавлен');
const pkgA = JSON.parse(pkgA1);
ok(pkgA.scripts && pkgA.scripts['kaif:version'] === 'node .kaif/kaif-core.mjs version'
   && pkgA.scripts['kaif:check'] === 'node .kaif/kaif-core.mjs check'
   && pkgA.scripts['kaif:update'] === 'node .kaif/kaif-core.mjs update',
   'S5a все три kaif:* дописаны и валидны');
ok(pkgA1.includes('"bin": { "kumm": "kumm.mjs" },') && pkgA1.includes('"keywords": ["nexusmods", "mods", "modding", "cdp", "cli"],'),
   'S5a компактные строки владельца стоят дословно (не развёрнуты построчно)');
// повторный прогон: ничего добавлять — файл не трогается вовсе
r = run(S5a, 'install');
ok(r.out.includes('kaif:* handles already wired — package.json untouched')
   && readFileSync(join(S5a, 'package.json'), 'utf8') === pkgA1,
   'S5a повторная проводка: файл не тронут байт-в-байт');
// S5b: живой ключ scripts + CRLF — вставка внутрь scripts, стиль концов строк сохранён.
const S5b = join(ROOT, 's5b'); mkdirSync(S5b); seedBundle(S5b);
const pkgB0 = [
  '{',
  '  "name": "acme",',
  '  "scripts": {',
  '    "test": "node test.mjs"',
  '  },',
  '  "files": ["a.mjs"]',
  '}',
  '',
].join('\r\n');
writeFileSync(join(S5b, 'package.json'), pkgB0);
r = run(S5b, 'install');
ok(r.code === 0, 'S5b install exit 0', r.out.slice(-400));
const pkgB1 = readFileSync(join(S5b, 'package.json'), 'utf8');
ok(onePointInsertion(pkgB0, pkgB1), 'S5b вставка внутрь живого scripts — одна и непрерывная');
const pkgB = JSON.parse(pkgB1);
ok(pkgB.scripts.test === 'node test.mjs' && pkgB.scripts['kaif:update'] === 'node .kaif/kaif-core.mjs update',
   'S5b чужой script уцелел, kaif:* дописаны');
ok(!/[^\r]\n/.test(pkgB1.slice(1)), 'S5b стиль CRLF сохранён и во вставке');

// ---------------------------------------------------------------- S6: фаза U′3 — канон поставки (issues #4, #6, #3)
// #4: задание адаптации никогда не устанавливало портрет голоса — README поля был написан ДО
// прибытия голоса, владелец вмешивался дважды («и стилометрию НУЖНО установить, это моя прямая
// команда»). #6: язык документов роутился ДИРЕКТОРИЕЙ — мета-план эпика уезжал английским у
// русскоязычного владельца («Я по-русски разговариваю вообще-то»). #3: строка <BUILD_COMMAND>
// пункта placeholders не называла библиотеку сфер, которую гейт после `sphere <name>` сканирует.
// [TESTED: 2026-08-21 · красный доказан прогоном против dist ДО пересборки: пункта owner-voice
//  нет, роутинг директорийный, аннотации сферы нет]
console.log('\n=== S6 (U′3): owner-voice в задании · язык по аудитории · сфера в строке placeholders ===');
// собственная песочница с ОДНОЙ установкой (S5a ставился дважды — re-run сносит адаптационное
// задание по норме bugs/33) и package.json БЕЗ build-скрипта: слот <BUILD_COMMAND> остаётся жив
const S6 = join(ROOT, 's6'); mkdirSync(S6); seedBundle(S6);
writeFileSync(join(S6, 'package.json'), '{\n  "name": "s6",\n  "version": "1.0.0"\n}\n');
r = run(S6, 'install');
ok(r.code === 0, 'S6 install exit 0', r.out.slice(-300));
const taskS6 = readFileSync(join(S6, 'KAIF_ADAPTATION_TASK.md'), 'utf8');
// #4: пункт существует и стоит ДО goal-plan (первого owner-текста прохода)
ok(taskS6.includes('**owner-voice**') && taskS6.includes('checkpoint owner-voice'),
   'S6 (#4): задание несёт пункт owner-voice с чекпоинтом');
ok(taskS6.indexOf('**owner-voice**') > -1 && taskS6.indexOf('**owner-voice**') < taskS6.indexOf('**goal-plan**'),
   'S6 (#4): owner-voice стоит ДО goal-plan — портрет решается раньше первого owner-текста');
// #6: развёрнутый AGENT_GUIDE роутит язык ВОПРОСОМ аудитории (читаем ДО дописывания записи ниже)
const agS6 = readFileSync(join(S6, 'AGENT_GUIDE.md'), 'utf8');
ok(agS6.includes('routed by AUDIENCE, never by directory') && agS6.includes('does the OWNER read this?'),
   'S6 (#6): язык роутится вопросом «читает ли это владелец?», не списком директорий');
ok(agS6.includes('epic meta-plans (`plans/NN_EPIC_*`)') && agS6.includes('`MASTER_PLAN.md` · `STATUS.md`')
   && agS6.includes('everything in `interviews/`'),
   'S6 (#6): таблица аудиторий называет мета-планы, MASTER_PLAN/STATUS и interviews на стороне владельца');
ok(agS6.includes('Promotion rewrites') && agS6.includes('Recon and executor detail stay English'),
   'S6 (#6): обе границы правила названы (промоушен переписывает · разведка остаётся английской)');
// #4: гейт объективен — голая галочка без портрета и без записи ОТКАЗЫВАЕТ
r = run(S6, 'checkpoint owner-voice');
ok(r.code !== 0 && /owner-voice REFUSED/.test(r.out),
   'S6 (#4): checkpoint owner-voice без портрета и записи — отказ, не самоаттестация', r.out.slice(-250));
writeFileSync(join(S6, 'AGENT_GUIDE.md'),
  readFileSync(join(S6, 'AGENT_GUIDE.md'), 'utf8') + '\nno voice portrait (sandbox owner said none, 2026-08-21)\n');
r = run(S6, 'checkpoint owner-voice');
ok(r.code === 0 && /no voice portrait` recorded/.test(r.out),
   'S6 (#4): каноническая запись `no voice portrait` в AGENT_GUIDE удовлетворяет гейт', r.out.slice(-250));
// #4: позитивная ветка — портрет на диске удовлетворяет гейт без записи (S5b ставился один раз)
writeFileSync(join(S5b, 'AUTHOR_STYLOMETRY.md'), '# Owner voice portrait\n\nsandbox portrait\n');
r = run(S5b, 'checkpoint owner-voice');
ok(r.code === 0 && /portrait on disk/.test(r.out),
   'S6 (#4): портрет на диске удовлетворяет гейт (вторая ветка контракта)', r.out.slice(-250));
// #3: строка <BUILD_COMMAND> пункта placeholders называет БУДУЩЕГО члена — объявляемую сферу
ok(/BUILD_COMMAND[^\n]*\.kaif\/spheres\/<sphere>\.md — YOUR declared library joins/.test(taskS6),
   'S6 (#3): список пункта placeholders называет библиотеку сферы, которая войдёт в охват гейта');

// ---------------------------------------------------------------- S7: sha256-гейт ЛОАДЕРА (долг L5, линза 3 №3)
// Суд эпика L назвал дыру ПОСТОЯННОГО покрытия: sha256-гейт лоадера не стерёг ни один свод —
// tamper доказывался только сессионными стендами (1.5, L5), и следующая правка лоадера могла
// снять гейт молча. Тест ГЕРМЕТИЧЕН: --source локальный каталог, сети нет; tamper — на КОПИЯХ
// артефактов (bugs/62), dist не трогается.
// [TESTED: 2026-08-21 · красный доказан мутацией на копии лоадера с выключенным сравнением
//  (`got !== want` → `false`): tamper-набор прошёл, «handing over» напечатан, дерево родилось —
//  все три tamper-ассерта S7 стали бы красными; twin-компаратор S8 доказан красным порчей
//  одного файла между слепками — mismatch назван поимённо]
console.log('\n=== S7: sha256-гейт ЛОАДЕРА — подменённый артефакт не исполняется ===');
const LOADER = join(REPO, 'framework', 'installer', 'KAIF-LOADER.mjs');
const runLoader = (cwd, src) => {
  try {
    const out = execSync(`node ${LOADER} --source ${src} --mode anonymous`, { cwd, stdio: 'pipe' });
    return { code: 0, out: out.toString() };
  } catch (e) { return failed(e, { root: ROOT, cwd: cwd, args: src }); }
};
const LOADER_SET = ['KAIF-CORE.mjs', 'KAIF-CORE-BUNDLE.md', 'kaif-manifest.json'];
const seedSource = (dir) => { mkdirSync(dir); for (const n of LOADER_SET) cpSync(join(DIST, n), join(dir, n)); };
// контраст: чистый набор проходит гейт, руль передан ядру, дерево родилось — без него
// tamper-красные доказывали бы лишь то, что лоадер не работает вовсе
const SRC_OK = join(ROOT, 's7-src-ok'); seedSource(SRC_OK);
const S7A = join(ROOT, 's7-clean'); mkdirSync(S7A);
r = runLoader(S7A, SRC_OK);
ok(r.code === 0 && /sha256 ok/.test(r.out) && /handing over/.test(r.out),
   'S7 контраст: чистый набор — гейт зелёный, руль передан ядру', r.out.slice(-400));
ok(existsSync(join(S7A, 'AGENT_GUIDE.md')) && existsSync(join(S7A, '.kaif', 'kaif.json')),
   'S7 контраст: установка ЧЕРЕЗ лоадер родила дерево');
// tamper ядра: подменённый исполняемый артефакт — отказ ДО записи, ядро не исполняется
const SRC_TC = join(ROOT, 's7-src-tampered-core'); seedSource(SRC_TC);
appendFileSync(join(SRC_TC, 'KAIF-CORE.mjs'), '\n// tampered byte\n');
const S7B = join(ROOT, 's7-tamper-core'); mkdirSync(S7B);
r = runLoader(S7B, SRC_TC);
ok(r.code !== 0 && /sha256 mismatch for KAIF-CORE\.mjs/.test(r.out),
   'S7 tamper ядра: гейт красный и называет артефакт', r.out.slice(-300));
ok(!existsSync(join(S7B, '.kaif', 'kaif-core.mjs')),
   'S7 tamper ядра: подменённое ядро НЕ записано (отказ раньше записи)');
ok(!/handing over/.test(r.out) && !existsSync(join(S7B, 'AGENT_GUIDE.md')),
   'S7 tamper ядра: руль не передан, установка не родилась');
// tamper бандла: ядро (валидное) уже записано — это штатно; установка всё равно не стартует
const SRC_TB = join(ROOT, 's7-src-tampered-bundle'); seedSource(SRC_TB);
appendFileSync(join(SRC_TB, 'KAIF-CORE-BUNDLE.md'), '\ntampered\n');
const S7C = join(ROOT, 's7-tamper-bundle'); mkdirSync(S7C);
r = runLoader(S7C, SRC_TB);
ok(r.code !== 0 && /sha256 mismatch for KAIF-CORE-BUNDLE\.md/.test(r.out),
   'S7 tamper бандла: гейт красный и называет артефакт', r.out.slice(-300));
ok(!/handing over/.test(r.out) && !existsSync(join(S7C, 'AGENT_GUIDE.md')),
   'S7 tamper бандла: руль не передан, установка не родилась');

// ---------------------------------------------------------------- S8: twin-run — установка детерминирована (долг L5)
// Вторая половина того же долга: byte-exact twin-run стенда L5 (147 файлов, 0 расхождений) жил
// только в сессии. Вход выравнивается ЦЕЛИКОМ — второй прогон идёт В ТОТ ЖЕ абсолютный путь
// (машинерия законно печатает имя и путь проекта в развёрнутые документы; twin в двух разных
// каталогах сравнивал бы разные ВХОДЫ и краснел на честной параметризации — проверено пробой
// 2026-08-21). Поэтому исключений в сравнении НЕТ: любой mismatch — недетерминизм машинерии
// (дата, рандом, порядок ключей) и потому красный.
console.log('\n=== S8: twin-run — повторная установка в тот же путь побайтно идентична ===');
const snapTree = (dir) => {
  const out = new Map();
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.set(relative(dir, p).replaceAll('\\', '/'), createHash('sha256').update(readFileSync(p)).digest('hex'));
    }
  };
  walk(dir);
  return out;
};
const S8 = join(ROOT, 's8-twin'); mkdirSync(S8); seedBundle(S8);
must(run, S8, 'install');
const snap1 = snapTree(S8);
rmSync(S8, { recursive: true, force: true }); mkdirSync(S8); seedBundle(S8);
must(run, S8, 'install');
const snap2 = snapTree(S8);
const only1 = [...snap1.keys()].filter((k) => !snap2.has(k));
const only2 = [...snap2.keys()].filter((k) => !snap1.has(k));
const twinDiffs = [...snap1.keys()].filter((k) => snap2.has(k) && snap1.get(k) !== snap2.get(k));
ok(only1.length === 0 && only2.length === 0,
   `S8 twin-run: состав деревьев идентичен (${snap1.size} файлов)`,
   `только в №1: ${only1.slice(0, 5).join(', ') || '—'}; только в №2: ${only2.slice(0, 5).join(', ') || '—'}`);
ok(twinDiffs.length === 0,
   `S8 twin-run: все ${snap1.size} файлов побайтно равны — установка детерминирована`,
   'разошлись: ' + twinDiffs.slice(0, 5).join(', '));

// ---------------------------------------------------------------- S9: SW5 — служебное KAIF не уезжает в коммит (2.9, #130 · #126)
// Два поля. #130: голая строка `KAIF.md` набора ignore-first на git без различия регистра (core.ignorecase=true — умолчание git для
// Windows) прятала `.clinerules/kaif.md` и `.roo/rules/kaif.md`, и `check` свежего клона краснел. #126 (ideas/31 п. 5): рендеры
// контура, фраза зова (`.kaif/.contour-tmp/`) и замки окна (`<decisionsDir>/*.lock`) уезжали подметающим коммитом. Теперь корневые
// транзиенты — якорем `/KAIF.md`, старая голая строка переписывается НА МЕСТЕ (строки и отрицания владельца живы, концы строк
// файла тоже), и `check` судит развёрнутое правилами самого репозитория. Фикстура — git с core.ignorecase=true в СВОЁМ конфиге
// (репозиторий песочницы, не исток). Красный — на сборке 2.8 (шов KAIF_DIST).
console.log('\n=== S9: SW5 — служебное KAIF не уезжает в коммит, развёрнутое не прячется от git ===');
const git9 = (cwd, ...a) => { const p = spawnSync('git', a, { cwd, encoding: 'utf8' }); return { code: p.status, out: `${p.stdout || ''}${p.stderr || ''}` }; };
const runAll9 = (cwd, rawArgs) => {
  const p = spawnSync(process.execPath, [join(cwd, '.kaif', 'kaif-core.mjs'), ...hermeticArgs(ROOT, rawArgs).split(' ')], { cwd, encoding: 'utf8' });
  return { code: p.status, out: `${p.stdout || ''}${p.stderr || ''}` };
};
const ignored9 = (cwd, rel) => git9(cwd, 'check-ignore', '-q', rel).code === 0;
const S9 = join(ROOT, 's9-ignore'); mkdirSync(S9); seedBundle(S9);
const init9 = git9(S9, 'init', '-q'), cfg9 = git9(S9, 'config', 'core.ignorecase', 'true');
r = run(S9, 'install');
ok(init9.code === 0 && cfg9.code === 0 && r.code === 0, 'S9 фикстура: git с core.ignorecase=true, установка exit 0', `${init9.out}${cfg9.out}${r.out.slice(-300)}`);
const inst9 = r;
const gi9 = existsSync(join(S9, '.gitignore')) ? readFileSync(join(S9, '.gitignore'), 'utf8') : '';
const giLines9 = gi9.split(/\r?\n/);
ok(giLines9.includes('/KAIF.md') && giLines9.includes('/KAIF-LOADER.mjs') && !giLines9.includes('KAIF.md') && giLines9.includes('.kaif/.contour-tmp/') && giLines9.includes('interviews/decisions/*.lock'),
   'S9 SW5: набор ignore-first — корневые транзиенты якорем, рендеры контура и замки окна в наборе', gi9);
for (const f of ['KAIF.md', 'sub/KAIF.md', '.kaif/.contour-tmp/page.html', '.kaif/.contour-tmp/call-phrase.txt', 'interviews/decisions/interview_001.lock']) {
  mkdirSync(dirname(join(S9, f)), { recursive: true }); writeFileSync(join(S9, f), 'x\n');
}
ok(existsSync(join(S9, '.clinerules', 'kaif.md')) && existsSync(join(S9, '.roo', 'rules', 'kaif.md'))
   && !ignored9(S9, '.clinerules/kaif.md') && !ignored9(S9, '.roo/rules/kaif.md') && !ignored9(S9, 'sub/KAIF.md') && ignored9(S9, 'KAIF.md'),
   'S9 SW5 (#130): на core.ignorecase=true развёрнутые .clinerules/kaif.md и .roo/rules/kaif.md видны git, sub/KAIF.md тоже; корневой KAIF.md игнорится');
const st9 = git9(S9, 'status', '--porcelain', '--untracked-files=all');
ok(st9.code === 0 && !/contour-tmp|\.lock|(^|\s)KAIF\.md/m.test(st9.out) && /\.clinerules\/kaif\.md/.test(st9.out) && /sub\/KAIF\.md/.test(st9.out),
   'S9 SW5 (#126): рендер и фраза зова контура, замок окна, корневой KAIF.md — не в `git status`; развёрнутые указатели и чужой sub/KAIF.md — в нём', st9.out.slice(0, 600));
r = runAll9(S9, 'check');
ok(r.code === 0 && !/git-ignored/.test(r.out), 'S9 SW5: свежая установка — `check` зелёный, ничего развёрнутого git не прячет', r.out.slice(-400));
// #145 §2.3 (2.9): живой проект со СВОЕЙ строкой `tools/` до KAIF (полевой — для apktool.jar и jadx/) прятал 13 модулей `.kaif/tools/`,
// и сказал это только поздний `check` — первый коммит после установки уронил бы их молча. Сводка `install` судит тот же скан сама.
// Красный — на сборке до фикса (шов KAIF_DIST): сводка этой строки не печатает.
const S9t = join(ROOT, 's9-own-tools'); mkdirSync(S9t); seedBundle(S9t);
const init9t = git9(S9t, 'init', '-q'); writeFileSync(join(S9t, '.gitignore'), 'tools/\n');
const ri9 = runAll9(S9t, 'install');
ok(init9t.code === 0 && ri9.code === 0 && /⚠ \d+ deployed file\(s\) are git-ignored by this project's rules — the first commit would leave them out/.test(ri9.out)
   && /⚠ deployed artifact is git-ignored by \.gitignore:1 «tools\/»: \.kaif\/tools\/[\w./-]+ — /.test(ri9.out),
   'S9 #145: своя строка `tools/` живого проекта прячет `.kaif/tools/` — сводка `install` называет файлы, строку и лекарство', ri9.out.slice(-500));
ok(inst9.code === 0 && /deployed mechanically/.test(inst9.out) && !/git-ignored/.test(inst9.out),
   'S9 #145: где git ничего развёрнутого не прячет, сводка установки строк скана не несёт (свежая установка S9)', inst9.out.slice(-200));
// #143 §2.1 (2.9): папка без git — установка кончается коммитом, и ничто не говорило, что делать; сводка `install` называет `git init`
// и порядок (оригиналы владельца — первым коммитом). Красный — на сборке до фикса (шов KAIF_DIST).
const S9n = join(ROOT, 's9-no-git'); mkdirSync(S9n); seedBundle(S9n);
const rn9 = runAll9(S9n, 'install');
ok(rn9.code === 0 && /⚠ this folder is not a git repository, and the deploy ends with a commit — run `git init` now; commit the owner's own files first/.test(rn9.out),
   'S9 #143: установка в папку без git — сводка называет `git init` и порядок коммитов', rn9.out.slice(-400));
const rk9 = runAll9(S9n, 'check');
ok(/Kimi Code discovers project skills only under the nearest \.git ancestor/.test(rn9.out)
   && rk9.code === 0 && /Kimi Code discovers project skills only under the nearest \.git ancestor/.test(rk9.out),
   'S9 KA5: без .git и install, и check называют невидимость проектных навыков Kimi', `${rn9.out.slice(-300)} | ${rk9.out.slice(-300)}`);
ok(!/this folder is not a git repository/.test(inst9.out), 'S9 #143: в git-проекте строки о `git init` нет (свежая установка S9)', inst9.out.slice(-200));
// #146 (2.9, критерий 24, решение №145): классификатор разрешений авторежима отказывал склеенным `git add … && git commit … && git push`
// и пропускал те же шаги поодиночке. Поставка не предписывает склейку нигде: ни бандл (руководство, навыки закрытия и выпуска), ни
// значение `<COMMIT_COMMAND>` по умолчанию в ядре, ни навыки, развёрнутые свежей установкой (S9t — git-проект без своего инструмента
// коммита: навыки циклов получают значение по умолчанию). Красный — на сборке до фикса (шов KAIF_DIST).
{
  const CHAIN = /&&\s*git\s+(push|commit|tag)\b/;
  const scan = (label, text) => text.split('\n').flatMap((l, i) => (CHAIN.test(l) ? [`${label}:${i + 1}`] : []));
  const hits = [...scan('bundle', readFileSync(join(DIST, 'KAIF-CORE-BUNDLE.md'), 'utf8')), ...scan('core', readFileSync(join(DIST, 'KAIF-CORE.mjs'), 'utf8'))];
  const skills9t = join(S9t, '.claude', 'skills');
  const deployed = existsSync(skills9t) ? readdirSync(skills9t).filter((n) => existsSync(join(skills9t, n, 'SKILL.md'))) : [];
  for (const n of deployed) hits.push(...scan(`S9t ${n}`, readFileSync(join(skills9t, n, 'SKILL.md'), 'utf8')));
  const autoloop = deployed.includes('autoloop') ? readFileSync(join(skills9t, 'autoloop', 'SKILL.md'), 'utf8') : '';
  // 2.10 UB5: значение по умолчанию ставит в индекс ПО ИМЕНАМ каждый отгружаемый файл (и новые — их называет git status --short) и
  // проверяет набор В ИНДЕКСЕ — судья UB5, находка 6; git-шаги по-прежнему каждый своим вызовом
  ok(deployed.length > 30 && hits.length === 0
     && autoloop.includes('git add each path you mean to ship by name — new, changed, deleted, and both names of a move (git status --short lists them; never -A) — check the staged set with git diff --cached --stat, then git commit -m "<msg>", then git push — each its own tool call'),
     `S9 #146: поставка не склеивает git-шаги — бандл, ядро и ${deployed.length} развёрнутых навыков; /autoloop несёт три шага по умолчанию`,
     `hits ${hits.slice(0, 8).join(', ')} | skills ${deployed.length}`);
  // 2.10 UB5 (bugs/79 в поле): ни один навык свежей установки не велит подметающий стейдж — та же примета, что гард сборки 5y (одно
  // место — tools/lib/sweep-stage.mjs: `git add -A` · `--all` · `.` · `git commit -a`/`-am`)
  const sweeps = deployed.flatMap((n) => readFileSync(join(skills9t, n, 'SKILL.md'), 'utf8').split('\n').flatMap((l, i) => (sweepInSkill(l) ? [`${n}:${i + 1}`] : [])));
  ok(deployed.length > 30 && sweeps.length === 0,
     `S9 UB5: ни один из ${deployed.length} навыков свежей установки не велит подметающий «git add -A» — набор ставится по именам`, sweeps.slice(0, 8).join(', '));
}
// Старое развёртывание: .gitignore, записанный прежним ядром (голые строки), с правками владельца вокруг, концы строк CRLF.
const OLD_GI9 = ['node_modules/', 'KAIF.md', '!.clinerules/kaif.md', 'KAIF-LOADER.mjs', 'dist/', ''].join('\r\n');
writeFileSync(join(S9, '.gitignore'), OLD_GI9);
r = runAll9(S9, 'check');
ok(r.code !== 0 && /✖ deployed artifact is git-ignored by KAIF's own line \.gitignore:2 «KAIF\.md»: \.roo\/rules\/kaif\.md/.test(r.out) && !/\.clinerules\/kaif\.md — a clone/.test(r.out),
   'S9 SW5: голая строка прежнего ядра прячет .roo/rules/kaif.md → `check` краснеет с файлом, строкой и лекарством; отрицание владельца уважено', r.out.slice(-500));
const u9 = runAll9(S9, `update --source ${join(ROOT, 'src-9.9')}`);
const gi9b = readFileSync(join(S9, '.gitignore'), 'utf8');
const lines9b = gi9b.split('\r\n');
ok(u9.code === 0 && /anchored to the project root — \/KAIF\.md, \/KAIF-LOADER\.mjs/.test(u9.out)
   && JSON.stringify(lines9b.slice(0, 5)) === JSON.stringify(['node_modules/', '/KAIF.md', '!.clinerules/kaif.md', '/KAIF-LOADER.mjs', 'dist/'])
   && lines9b.filter((l) => /^\/?KAIF\.md$/.test(l)).length === 1 && !/[^\r]\n/.test(gi9b),
   'S9 SW5: update якорит голые строки НА МЕСТЕ — порядок и отрицание владельца живы, строка одна, концы строк CRLF сохранены', `${u9.out.slice(-300)} | ${JSON.stringify(gi9b.slice(0, 200))}`);
r = runAll9(S9, 'check');
ok(!/git-ignored/.test(r.out) && !ignored9(S9, '.roo/rules/kaif.md'), 'S9 SW5: после update ничего развёрнутого git не прячет', r.out.slice(-400));
// Маршрут со СТАРЫМ ядром (EXP-0157; найден функциональным прогоном SW6): `update` 2.8 → 2.9 исполняет развёрнутое ядро 2.8, и его
// ignore-first оставляет голые строки без новых — отметка recheck задания (её исполняет уже свежее ядро) приводит набор к своему виду
// до суда `check`. Состояние после старого ядра моделируется его .gitignore поверх обновлённого дерева.
writeFileSync(join(S9, '.gitignore'), OLD_GI9);
const rc9 = runAll9(S9, 'checkpoint recheck');
const lines9c = readFileSync(join(S9, '.gitignore'), 'utf8').split('\r\n');
ok(rc9.code === 0 && lines9c.includes('/KAIF.md') && !lines9c.includes('KAIF.md') && lines9c.includes('.kaif/.contour-tmp/') && lines9c.includes('!.clinerules/kaif.md')
   && !ignored9(S9, '.roo/rules/kaif.md') && ignored9(S9, '.kaif/.contour-tmp/page.html'),
   'S9 SW5: маршрут со старым ядром — отметка recheck свежего ядра якорит набор и дописывает новые строки до суда `check`', `${rc9.out.slice(-300)} | ${JSON.stringify(lines9c.slice(0, 8))}`);
// J-SW2 (2026-10-14, функциональный прогон пути поля 2.8 → 2.9 — проба sw-field-route.mjs): задание старого ядра пункта wire-hooks не
// несёт, `check` называет неподключённые хуки в STDERR при выходе 0 — отметка recheck печатала только его stdout и говорила «check ran
// green». Здесь хуки поставлены (Claude Code среди систем) и не подключены: recheck обязан донести эту строку.
ok(rc9.code === 0 && /delivered hook\(s\) not wired/.test(rc9.out) && /check ran green/.test(rc9.out),
   'S9 SW2: отметка recheck называет поставленные, но не подключённые хуки — предупреждение `check` из stderr не теряется', rc9.out.slice(-400));
// Правило САМОГО владельца, прячущее развёрнутое, — предупреждение с лекарством, не отказ
appendFileSync(join(S9, '.gitignore'), '.roo/\r\n');
r = runAll9(S9, 'check');
ok(r.code === 0 && /⚠ deployed artifact is git-ignored by \.gitignore:\d+ «\.roo\/»: \.roo\/rules\/kaif\.md — [^\n]*add `!\.roo\/rules\/kaif\.md`/.test(r.out),
   'S9 SW5: правило владельца прячет развёрнутое → ⚠ с отрицанием-лекарством, выход 0', r.out.slice(-500));

// ---------------------------------------------------------------- S15: KAIF 2.10, критерий 37 — Kimi Code
// [TESTED: 2026-11-21 · s01 S15, install/check/sync/voice dry-run] Новый контур: узкая установка с ru-алиасами, валидная folded-YAML преамбула,
// явные /skill:<name>, ресурсы ${KIMI_SKILL_DIR}, затем sync изменённого канонического навыка.
console.log('\n=== S15: Kimi Code — нативные навыки, YAML и sync (2.10, критерий 37) ===');
const KI = join(ROOT, 's15-kimi-code'); mkdirSync(KI); seedBundle(KI);
r = runDist(KI, 'install --lang ru --agents kimi-code');
ok(r.code === 0, 'S15 install --lang ru --agents kimi-code — exit 0', r.out.slice(-600));
const kiMarker = JSON.parse(readFileSync(join(KI, '.kaif', 'kaif.json'), 'utf8'));
ok(JSON.stringify(kiMarker.agents) === '["kimi-code"]', 'S15 маркер содержит ровно kimi-code', JSON.stringify(kiMarker.agents));
const kiPointer = readFileSync(join(KI, 'AGENTS.md'), 'utf8');
ok(kiPointer.includes('AGENT_GUIDE.md') && kiPointer.includes('/skill:resume')
   && kiPointer.includes('/skill:fable-method') && !kiPointer.includes('`/fable-method`'),
   'S15 нативный AGENTS.md указывает на канон и использует явные Kimi-команды');
ok(kiPointer.includes('Never Ask') && kiPointer.includes('interviews/') && kiPointer.includes('a bare `/resume` is Kimi'),
   'S15 AGENTS.md несёт правило №164 D2 (Never Ask — только инструменты, развилки — интервью) и подсказку /skill:resume', kiPointer.slice(-500));
ok(!existsSync(join(KI, 'CLAUDE.md')) && !existsSync(join(KI, '.claude')) && !existsSync(join(KI, '.grok')) && !existsSync(join(KI, '.cline'))
   && !existsSync(join(KI, '.roo')) && !existsSync(join(KI, '.agents')),
   'S15 узкая Kimi-установка не создаёт копии других систем');
const kiCanonRoot = join(KI, '.kaif', 'skills-canonical'), kiRoot = join(KI, '.kimi-code', 'skills');
const kiCanonNames = readdirSync(kiCanonRoot).filter((n) => existsSync(join(kiCanonRoot, n, 'SKILL.md'))).sort();
const kiNames = existsSync(kiRoot) ? readdirSync(kiRoot).filter((n) => existsSync(join(kiRoot, n, 'SKILL.md'))).sort() : [];
ok(kiCanonNames.length > 30 && JSON.stringify(kiNames) === JSON.stringify(kiCanonNames),
   `S15 все ${kiCanonNames.length} канонических навыков развёрнуты для Kimi`, kiNames.join(','));
let kiBadYaml = [], kiBare = [], kiBadWhen = [];
for (const n of kiNames) {
  const text = readFileSync(join(kiRoot, n, 'SKILL.md'), 'utf8');
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!fm || !new RegExp(`^name: ${n}$`, 'm').test(fm[1]) || !/^description: >-\r?\n  \S/m.test(fm[1])) kiBadYaml.push(n);
  const description = fm && fm[1].match(/^description: >-\r?\n  ([^\r\n]+)/m), when = fm && fm[1].match(/^whenToUse: >-\r?\n  ([^\r\n]+)/m);
  if (!description || !when || when[1] !== description[1]) kiBadWhen.push(n);
  for (const skill of kiNames) if (new RegExp(`(?<![\\w:./-])/${skill}(?![\\w-])`).test(text)) { kiBare.push(`${n} → ${skill}`); break; }
}
ok(kiBadYaml.length === 0, 'S15 каждый Kimi frontmatter несёт name и folded description (безопасен для `: ` и ru-алиасов)', kiBadYaml.join(','));
ok(kiBadWhen.length === 0 && readFileSync(join(kiRoot, 'resume', 'SKILL.md'), 'utf8').match(/^whenToUse: >-\r?\n  .*«возобнови»/m),
   'S15 KA5: полный текст вызова и ru-алиасы стоят в whenToUse, который Kimi не обрезает', kiBadWhen.join(','));
ok(kiBare.length === 0, 'S15 все вызовы навыков используют явный /skill:<name>', kiBare.slice(0, 8).join(','));
ok(!readFileSync(join(kiRoot, 'fable-method', 'SKILL.md'), 'utf8').match(/^trigger:/m),
   'S15 legacy trigger поле не уезжает в Kimi');
const kiFable = readFileSync(join(kiRoot, 'fable-method', 'SKILL.md'), 'utf8');
const kiReview = readFileSync(join(kiRoot, 'code-revision', 'SKILL.md'), 'utf8');
ok(kiFable.includes('${KIMI_SKILL_DIR}/references/failure-modes.md')
   && kiReview.includes('${KIMI_SKILL_DIR}/references/audit-report-template.md'),
   'S15 ресурсы навыков адресуются через ${KIMI_SKILL_DIR}');
let kiRefTotal = 0, kiRefBad = [];
for (const n of kiCanonNames) {
  const rd = join(kiCanonRoot, n, 'references');
  if (!existsSync(rd)) continue;
  for (const f of readdirSync(rd).filter((x) => x.endsWith('.md'))) {
    kiRefTotal++;
    const target = join(kiRoot, n, 'references', f);
    if (!existsSync(target) || readFileSync(target, 'utf8') !== readFileSync(join(rd, f), 'utf8')) kiRefBad.push(`${n}/${f}`);
  }
}
ok(kiRefTotal > 0 && kiRefBad.length === 0, `S15 все ${kiRefTotal} reference-файла лежат рядом с Kimi-навыками`, kiRefBad.join(','));
r = run(KI, 'check');
ok(r.code === 0, 'S15 check Kimi-установки зелёный', r.out.slice(-600));
cpSync(join(REPO, 'AUTHOR_STYLOMETRY.md'), join(KI, 'AUTHOR_STYLOMETRY.md'));
const kiVoiceTool = join(KI, '.kaif', 'tools', 'kaif-voice-lint.mjs');
const kiVoiceLoad = spawnSync(process.execPath, [kiVoiceTool, 'load'], { cwd: KI, encoding: 'utf8' });
const kiVoiceCheck = spawnSync(process.execPath, [kiVoiceTool, 'check', 'KAIF_FRAMEWORK.md', '--genre', 'document'], { cwd: KI, encoding: 'utf8' });
ok(kiVoiceLoad.status === 0 && kiVoiceCheck.status === 0 && !/здесь/.test(kiVoiceCheck.stdout + kiVoiceCheck.stderr),
   'S15 KA8 (#195): штатный ru KAIF_FRAMEWORK проходит поставочный линтер голоса без двух находок «здесь»', (kiVoiceCheck.stdout + kiVoiceCheck.stderr).slice(-600));
appendFileSync(join(kiCanonRoot, 'resume', 'SKILL.md'), '\nKimi sync probe: this line must travel.\n');
r = run(KI, 'sync');
ok(r.code === 0 && readFileSync(join(kiRoot, 'resume', 'SKILL.md'), 'utf8').includes('Kimi sync probe: this line must travel.'),
   'S15 sync доставляет правку канонического навыка в Kimi-копию', r.out.slice(-400));
r = run(KI, 'check');
ok(r.code === 0 && !/mirror drifted/.test(r.out), 'S15 check после sync не видит ложного дрейфа Kimi-копии', r.out.slice(-400));
appendFileSync(join(kiCanonRoot, 'resume', 'SKILL.md'), '\nKimi drift probe: the warning must name its cure.\n');
r = run(KI, 'check');
ok(r.code === 0 && /mirror copies lag the canon/.test(r.out) && /kaif-core\.mjs sync/.test(r.out),
   'S15 KA8 (#197): предупреждение об устаревших копиях называет команду sync', r.out.slice(-500));
const kiVoiceHook = join(KI, '.kaif', 'hooks', 'kimi-permission-call.mjs');
const kiVoiceSelf = spawnSync(process.execPath, [kiVoiceHook, '--selftest'], { cwd: KI, encoding: 'utf8' });
ok(kiVoiceSelf.status === 0 && /selftest: all ok/.test(kiVoiceSelf.stdout),
   'S15 Kimi permission voice: файловый движок и подстановка {file} — selftest зелёный', kiVoiceSelf.stderr || kiVoiceSelf.stdout);
const kiVoiceDry = spawnSync(process.execPath, [kiVoiceHook, '--dry-run'], {
  cwd: KI, input: JSON.stringify({ hook_event_name: 'PermissionRequest', cwd: KI }), encoding: 'utf8',
  env: { ...process.env, KAIF_VOICE_FILE_TOOL: '["pythonw.exe","-I","say.py","--file","{file}"]' },
});
const kiVoiceEvent = kiVoiceDry.status === 0 ? JSON.parse(kiVoiceDry.stdout) : {};
ok(kiVoiceDry.status === 0 && kiVoiceEvent.phrase?.includes('Нужно ваше разрешение')
   && kiVoiceEvent.command?.join(' ') === 'pythonw.exe -I say.py --file ' + kiVoiceEvent.phraseFile
   && existsSync(kiVoiceEvent.phraseFile),
   'S15 PermissionRequest заранее пишет UTF-8 фразу и готовит фоновый Silero/Glass-вызов без звука', kiVoiceDry.stderr || kiVoiceDry.stdout);
ok(readFileSync(join(KI, '.kaif', 'hooks', 'kimi-config-fragment.toml'), 'utf8').includes('event = "PermissionRequest"')
   && readFileSync(join(KI, '.gitignore'), 'utf8').includes('.kaif/kimi-voice.log'),
   'S15 Kimi voice sample и ignore-first журнала поставлены');

// ---------------------------------------------------------------- S16: нейтральный канон навыков — миграция без потери локальных правок
// [TESTED: 2026-11-22 · sync, update новым ядром и update-verify после v2.9; красный на HEAD и на мутанте без миграции;
//  отчёт testcases/reports/2026-11-22_canonical-skills-migration.md] Решение владельца — интервью №051 Q1 = B.
console.log('\n=== S16: .kaif/skills-canonical — миграция накопленного дерева (интервью №051, Q1 = B) ===');
const CANON16 = join('.kaif', 'skills-canonical'), LEGACY16 = join('.claude', 'skills');
const marker16 = 'KAIF canonical migration: the owner line survives.';
const read16 = (root, ...p) => readFileSync(join(root, ...p), 'utf8');
const manifest16 = (root) => JSON.parse(read16(root, '.kaif', 'deploy-manifest.json'));
const writeJson16 = (p, value) => writeFileSync(p, JSON.stringify(value, null, 2) + '\n');
const remap16 = (value) => value.replaceAll('.kaif/skills-canonical', '.claude/skills');
function makeLegacy16(root) {
  if (existsSync(join(root, LEGACY16))) rmSync(join(root, LEGACY16), { recursive: true, force: true });
  cpSync(join(root, CANON16), join(root, LEGACY16), { recursive: true });
  rmSync(join(root, CANON16), { recursive: true, force: true });
  const m = manifest16(root);
  for (const key of ['paths', 'agents', 'kept']) if (Array.isArray(m[key])) m[key] = m[key].map(remap16);
  for (const key of ['shas', 'templateShas', 'moduleShas', 'templateLines', 'templateTexts'])
    if (m[key]) m[key] = Object.fromEntries(Object.entries(m[key]).map(([p, v]) => [remap16(p), v]));
  delete m.canonicalSkills;
  writeJson16(join(root, '.kaif', 'deploy-manifest.json'), m);
}
const S16 = join(ROOT, 's16-canonical-sync'); mkdirSync(S16); seedBundle(S16);
must(run, S16, 'install');
appendFileSync(join(S16, CANON16, 'resume', 'SKILL.md'), `\n${marker16}\n`);
mkdirSync(join(S16, CANON16, 'owner-custom'));
writeFileSync(join(S16, CANON16, 'owner-custom', 'SKILL.md'), '---\nname: owner-custom\ndescription: Project-local skill.\n---\n');
makeLegacy16(S16);
r = run(S16, 'sync');
ok(r.code === 0 && read16(S16, CANON16, 'resume', 'SKILL.md').includes(marker16)
   && read16(S16, '.kimi-code', 'skills', 'resume', 'SKILL.md').includes(marker16)
   && existsSync(join(S16, CANON16, 'owner-custom', 'SKILL.md'))
   && manifest16(S16).canonicalSkills === '.kaif/skills-canonical',
   'S16 sync: старый канон переезжает, локальная строка и собственный навык сохранены, manifest отмечен', r.out.slice(-600));

const SRC16 = join(ROOT, 'src-16-9.9'); mkdirSync(SRC16);
for (const n of ['KAIF-CORE-BUNDLE.md', 'KAIF-CORE.mjs']) cpSync(join(DIST, n), join(SRC16, n));
const man16 = JSON.parse(readFileSync(join(DIST, 'kaif-manifest.json'), 'utf8'));
man16.version = '9.9';
for (const n of ['KAIF-CORE-BUNDLE.md', 'KAIF-CORE.mjs']) man16.sha256[n] = createHash('sha256').update(readFileSync(join(SRC16, n))).digest('hex');
writeJson16(join(SRC16, 'kaif-manifest.json'), man16);
makeLegacy16(S16);
r = run(S16, `update --source ${SRC16}`);
ok(r.code === 0 && read16(S16, CANON16, 'resume', 'SKILL.md').includes(marker16)
   && existsSync(join(S16, CANON16, 'owner-custom', 'SKILL.md'))
   && manifest16(S16).canonicalSkills === '.kaif/skills-canonical'
   && !manifest16(S16).paths.some((p) => p.startsWith('.claude/skills/')),
   'S16 update новым ядром: перенос до классификации сохраняет правку и переводит пути manifest', r.out.slice(-700));

// Полевой порядок: update исполняет прежнее ядро, поэтому новый канон сначала получает шаблоны;
// новое update-verify обязано слить их со СТАРЫМ диском по шаблону прежнего выпуска.
const git16 = (p) => {
  const g = spawnSync('git', ['show', `v2.9:${p}`], { cwd: REPO, encoding: null, maxBuffer: 64 * 1024 * 1024 });
  return g.status === 0 ? g.stdout : null;
};
const oldBundle16 = git16('dist/KAIF-CORE-BUNDLE.md'), oldCore16 = git16('dist/KAIF-CORE.mjs');
ok(!!oldBundle16 && !!oldCore16, 'S16 фикстура: артефакты v2.9 извлечены из git');
if (oldBundle16 && oldCore16) {
  const OLD16 = join(ROOT, 'old-16-2.9'); mkdirSync(OLD16);
  writeFileSync(join(OLD16, 'KAIF-CORE-BUNDLE.md'), oldBundle16);
  const T16 = join(ROOT, 's16-old-core'); mkdirSync(join(T16, '.kaif', 'install'), { recursive: true });
  writeFileSync(join(T16, '.kaif', 'install', 'KAIF-CORE-BUNDLE.md'), oldBundle16);
  writeFileSync(join(T16, '.kaif', 'kaif-core.mjs'), oldCore16);
  must(run, T16, 'install --agents claude-code');
  appendFileSync(join(T16, LEGACY16, 'resume', 'SKILL.md'), `\n${marker16}\n`);
  const legacyRefresh16 = join(T16, LEGACY16, 'refresh-context', 'SKILL.md');
  const legacyRule16 = 'S16 local rule: re-read the full canon after every prompt above 75%.';
  writeFileSync(legacyRefresh16, readFileSync(legacyRefresh16, 'utf8')
    .replace('## What to do', `## What to do\n\n${legacyRule16}`));
  const mk16 = JSON.parse(read16(T16, '.kaif', 'kaif.json'));
  mk16.agents = ['kimi-code', 'claude-code'];
  writeJson16(join(T16, '.kaif', 'kaif.json'), mk16);
  r = run(T16, `update --source ${SRC16}`);
  ok(r.code === 0 && existsSync(join(T16, CANON16, 'resume', 'SKILL.md'))
     && !read16(T16, CANON16, 'resume', 'SKILL.md').includes(marker16)
     && read16(T16, LEGACY16, 'resume', 'SKILL.md').includes(marker16),
     'S16 контроль угрозы: прежнее ядро создало новый шаблонный канон, а локальная строка пока только в старом', r.out.slice(-700));
  const task16 = read16(T16, 'KAIF_UPDATE_TASK.md');
  const checklist16 = [...new Set([...task16.matchAll(/kaif-core\.mjs checkpoint ([a-z-]+)/g)].map((m) => m[1]))];
  // Replay the first check and the early sync independently of the checkpoint route below.
  const early16 = join(ROOT, 's16-early-canonical-review');
  cpSync(T16, early16, { recursive: true });
  const earlyManifest16 = read16(early16, '.kaif', 'deploy-manifest.json');
  const pending16 = run(early16, 'check');
  ok(pending16.code === 1 && /canonical skill migration is pending/.test(pending16.out)
     && /kaif-core\.mjs sync/.test(pending16.out) && !/artifacts missing/.test(pending16.out)
     && read16(early16, 'KAIF_UPDATE_TASK.md') === task16
     && read16(early16, '.kaif', 'deploy-manifest.json') === earlyManifest16,
     'S16 first check names the pending migration without writing or reporting false missing mirrors', pending16.out.slice(-500));
  const noBaseline16 = join(ROOT, 's16-unavailable-baseline');
  mkdirSync(noBaseline16);
  const noBase16 = run(early16, `sync --baseline ${noBaseline16}`);
  ok(noBase16.code === 1 && /without the 2\.9 templates/.test(noBase16.out)
     && read16(early16, LEGACY16, 'resume', 'SKILL.md').includes(marker16),
     'S16 unavailable baseline preserves the legacy skill and names the required release', noBase16.out.slice(-500));
  const earlyTask16 = join(early16, 'KAIF_UPDATE_TASK.md');
  appendFileSync(earlyTask16, '\nKAIF-UPDATE: review-news done\n');
  const earlyMarker16 = JSON.parse(read16(early16, '.kaif', 'kaif.json'));
  earlyMarker16.language = 'ru';
  writeJson16(join(early16, '.kaif', 'kaif.json'), earlyMarker16);
  const localized16 = '# Местное интервью\n\n## Порядок разговора\n\nТекст владельца из прежнего канона.\n';
  writeFileSync(join(early16, LEGACY16, 'interview', 'SKILL.md'), localized16);
  must(run, early16, `sync --baseline ${OLD16}`);
  const repaired16 = read16(early16, 'KAIF_UPDATE_TASK.md');
  const inventoryLine16 = repaired16.split('\n').find(line => line.startsWith('- **local-inventories**'));
  ok(inventoryLine16?.includes('russian-writing') && inventoryLine16.includes('sleep-project-consolidation')
     && inventoryLine16.includes('removed: none.') && repaired16.includes('KAIF-UPDATE: review-news done')
     && repaired16.includes('## Review migrated skills')
     && read16(early16, CANON16, 'resume', 'SKILL.md').includes(marker16),
     'S16 early sync lists actual arrivals, preserves checkpoints and exposes the migrated skill review', inventoryLine16);
  ok(repaired16.includes('localized on disk — compare meaning during canonical migration')
     && read16(early16, CANON16, 'interview', 'SKILL.md') === localized16,
     'S16 the localized comparison is marked for semantic review and keeps the local text');
  must(run, early16, `sync --baseline ${OLD16}`);
  ok(read16(early16, 'KAIF_UPDATE_TASK.md') === repaired16, 'S16 running sync again leaves the corrected task intact');
  must(run, early16, 'check');
  must(run, T16, 'project-name "S16 Sandbox"');
  // Fill the fixture's instruction slots, the same adaptation exercised by S12 in s03.
  const slots16 = /<(?:REPO_URL|LICENSE|BUILD_COMMAND|TEST_HARNESS|YOUR AGENT\/MODEL|YOUR AGENT'S noreply EMAIL)>/g;
  for (const file of ['AGENT_GUIDE.md', ...['autoloop', 'dayloop', 'end-chat-soft', 'nightloop']
    .map((name) => join(CANON16, name, 'SKILL.md'))]) {
    const path = join(T16, file);
    writeFileSync(path, readFileSync(path, 'utf8').replace(slots16, 'S16 fixture value'));
  }
  mkdirSync(join(T16, 'reports', 'KAIF_UPDATES'), { recursive: true });
  writeFileSync(join(T16, 'reports', 'KAIF_UPDATES', 'SBX_KAIF_9.9_UPDATE_REPORT.md'),
    '# Sandbox update run\n\n## Final state\nVERIFIED: fixture.\n');
  must(run, T16, 'wire-hooks');
  for (const id of checklist16) {
    const extra = id === 'judge' ? ' --verdict "VERIFIED: sandbox route"' :
      ['recheck', 'placeholders', 'local-inventories'].includes(id) ? ` --baseline ${OLD16}` : '';
    must(run, T16, `checkpoint ${id}${extra}`);
    if (['recheck', 'placeholders'].includes(id)) {
      ok(read16(T16, CANON16, 'resume', 'SKILL.md').includes(marker16)
        && read16(T16, LEGACY16, 'resume', 'SKILL.md').includes(marker16),
      `S16 checkpoint ${id}: canonical migration precedes rewriting the old Claude mirror`);
    }
  }
  const migratedReview16 = read16(T16, 'KAIF_UPDATE_TASK.md');
  ok(migratedReview16.includes('## Review migrated skills')
     && migratedReview16.includes('### .kaif/skills-canonical/refresh-context/SKILL.md')
     && migratedReview16.includes(legacyRule16) && migratedReview16.includes('--refresh-due')
     && migratedReview16.includes('<!-- KAIF-UPDATE-ROUTING -->'),
     'S16 overlapping local and upstream rules are both visible after migration by the fresh core');
  must(run, T16, 'checkpoint legacy-skill-review');
  const beforeCheck16 = run(T16, 'check');
  const beforeCount16 = beforeCheck16.out.match(/(\d+) agent artifacts present/)?.[1];
  ok(beforeCheck16.code === 0 && !!beforeCount16, 'S16 live bundle sees the expected mirror roster', beforeCheck16.out.slice(-900));
  const taskPath16 = join(T16, 'KAIF_UPDATE_TASK.md');
  const completedTask16 = readFileSync(taskPath16, 'utf8');
  const conflict16 = 'interviews/interview_001_update.md#q1';
  appendFileSync(taskPath16, `\nKAIF-UPDATE-CONFLICT: ${conflict16}\n`);
  r = run(T16, `update-verify --baseline ${OLD16}`);
  ok(r.code === 1 && r.out.includes(conflict16) && existsSync(taskPath16)
     && existsSync(join(T16, '.kaif', 'install')),
     'S16 update-verify refuses a recorded owner conflict and keeps the task and bundle available', r.out.slice(-1500));
  // Model the completed review in this fixture: keep the original local skill edit, clear its pending marker.
  writeFileSync(taskPath16, completedTask16);
  r = run(T16, `update-verify --baseline ${OLD16}`);
  ok(r.code === 0 && !existsSync(join(T16, '.kaif', 'install'))
     && read16(T16, CANON16, 'resume', 'SKILL.md').includes(marker16)
     && read16(T16, '.kimi-code', 'skills', 'resume', 'SKILL.md').includes(marker16)
     && read16(T16, LEGACY16, 'resume', 'SKILL.md').includes(marker16)
     && manifest16(T16).canonicalSkills === '.kaif/skills-canonical'
     && read16(T16, '.kaif', 'backup-2.9-9.9', LEGACY16, 'resume', 'SKILL.md').includes(marker16),
     'S16 update-verify after the old core: the edit survived in the canon, Kimi and Claude; the bundle was cleaned', r.out.slice(-1500));
  const resumeMirror16 = '.kimi-code/skills/resume/SKILL.md';
  const inventory16 = manifest16(T16);
  ok(Number(beforeCount16) === inventory16.agents.length
     && inventory16.agents.includes(resumeMirror16) && !!inventory16.shas[resumeMirror16],
     'S16 update-verify: the manifest retains the complete mirror roster and hashes after the bundle is cleaned');
  renameSync(join(T16, resumeMirror16), join(T16, resumeMirror16 + '.held'));
  r = run(T16, 'check');
  ok(r.code === 1 && r.out.includes('MISSING or empty: ' + resumeMirror16),
     'S16 check after cleanup: a missing mirror is named on the real outgoing-core route', r.out.slice(-1000));
  renameSync(join(T16, resumeMirror16 + '.held'), join(T16, resumeMirror16));

  // Origin #209: the bootstrap uses the new core before the old Claude skill tree has been migrated.
  const project = join(ROOT, 's16-bootstrap-directory-link');
  const outsideSkill = join(ROOT, 's16-external-skill');
  mkdirSync(join(project, '.kaif', 'install'), { recursive: true });
  mkdirSync(outsideSkill);
  writeFileSync(join(project, '.kaif', 'install', 'KAIF-CORE-BUNDLE.md'), oldBundle16);
  writeFileSync(join(project, '.kaif', 'kaif-core.mjs'), oldCore16);
  must(run, project, 'install --agents codex');
  appendFileSync(join(project, LEGACY16, 'resume', 'SKILL.md'), `\n${marker16}\n`);
  const sentinel = 'Third-party skill outside the deployment.\n';
  writeFileSync(join(outsideSkill, 'SKILL.md'), sentinel);
  const link = join(project, LEGACY16, 'external-skill');
  symlinkSync(outsideSkill, link, process.platform === 'win32' ? 'junction' : 'dir');
  const linkTarget = readlinkSync(link);
  const boot = spawnSync(process.execPath, [join(REPO, 'framework', 'installer', 'KAIF-LOADER.mjs'),
    '--source', DIST, '--baseline', OLD16, '--agents', 'codex'], { cwd: project, encoding: 'utf8' });
  ok(boot.status === 0, 'S16 bootstrap: 2.9 updates with a directory link in the old skill tree', (boot.stderr || boot.stdout).slice(-1800));
  if (boot.status === 0) {
    const sameLink = existsSync(link) && readlinkSync(link) === linkTarget;
    ok(sameLink && read16(outsideSkill, 'SKILL.md') === sentinel
       && !existsSync(join(project, CANON16, 'external-skill'))
       && !existsSync(join(project, '.kaif', `backup-2.9-${CUR}`, LEGACY16, 'external-skill')),
       'S16 bootstrap: third-party link and its target survive outside the new canon and rollback copies');
    ok(read16(project, CANON16, 'resume', 'SKILL.md').includes(marker16)
       && manifest16(project).canonicalSkills === '.kaif/skills-canonical'
       && !existsSync(join(project, '.kaif', 'update-journal.json')),
       'S16 bootstrap: regular skill edits migrate and the update journal is cleared');

    // A linked skill can occupy a name introduced by the upgrade. Sync must not follow it.
    const claimed = join(project, LEGACY16, 'strict-code-review');
    symlinkSync(outsideSkill, claimed, process.platform === 'win32' ? 'junction' : 'dir');
    const claimedTarget = readlinkSync(claimed);
    const markerPath = join(project, '.kaif', 'kaif.json');
    const deployment = JSON.parse(readFileSync(markerPath, 'utf8'));
    deployment.agents = ['codex', 'claude-code'];
    writeJson16(markerPath, deployment);
    const sync = run(project, 'sync');
    ok(sync.code === 0 && readlinkSync(claimed) === claimedTarget && read16(outsideSkill, 'SKILL.md') === sentinel
       && /sync done — mirrors written \d+, linked copies kept 1, write failures 0/.test(sync.out)
       && existsSync(join(project, CANON16, 'strict-code-review', 'SKILL.md')),
       'S16 sync: a third-party junction at an incoming mirror name keeps its target bytes', sync.out.slice(-1000));
  }

  for (const [label, linked] of [['root', LEGACY16], ['ancestor', '.claude']]) {
    const project = join(ROOT, `s16-linked-${label}`);
    const target = join(ROOT, `s16-linked-${label}-target`);
    mkdirSync(join(project, '.kaif', 'install'), { recursive: true });
    writeFileSync(join(project, '.kaif', 'install', 'KAIF-CORE-BUNDLE.md'), oldBundle16);
    writeFileSync(join(project, '.kaif', 'kaif-core.mjs'), oldCore16);
    must(run, project, 'install --agents codex');
    const skill = join(project, LEGACY16, 'resume', 'SKILL.md');
    appendFileSync(skill, `\n${marker16}\n`);
    const original = readFileSync(skill);
    const linkPath = join(project, linked);
    renameSync(linkPath, target);
    symlinkSync(target, linkPath, process.platform === 'win32' ? 'junction' : 'dir');
    const before = readlinkSync(linkPath);
    const result = spawnSync(process.execPath, [join(REPO, 'framework', 'installer', 'KAIF-LOADER.mjs'),
      '--source', DIST, '--baseline', OLD16, '--agents', 'codex'], { cwd: project, encoding: 'utf8' });
    const synced = result.status === 0 ? run(project, 'sync') : null;
    const linkKept = existsSync(linkPath) && readlinkSync(linkPath) === before;
    ok(synced?.code === 0 && linkKept && existsSync(skill) && readFileSync(skill).equals(original)
       && read16(project, CANON16, 'resume', 'SKILL.md').includes(marker16)
       && read16(project, '.agents', 'skills', 'resume', 'SKILL.md').includes(marker16)
       && read16(project, '.kaif', `backup-2.9-${CUR}`, LEGACY16, 'resume', 'SKILL.md').includes(marker16)
       && !existsSync(join(project, '.kaif/update-journal.json')),
       `S16 bootstrap and sync: a linked legacy ${label} keeps the external tree and migrates its local edits`, (synced?.out || result.stderr || result.stdout).slice(-1000));
    if (synced?.code === 0) {
      const markerPath = join(project, '.kaif', 'kaif.json');
      const deployment = JSON.parse(readFileSync(markerPath, 'utf8'));
      deployment.agents = ['claude-code'];
      writeJson16(markerPath, deployment);
      writeFileSync(join(project, 'CLAUDE.md'), read16(project, 'AGENTS.md'));
      const linked = run(project, 'check');
      ok(linked.code === 0 && /linked skill mirror kept: \.claude\/skills\//.test(linked.out) &&
         /agent client may still load its previous skills/.test(linked.out),
         `S16 check: selecting Claude names the active mirrors still managed by the linked ${label}`, linked.out.slice(-1400));
    }
  }
}

// KAIF 2.11: Codex settings are seeded as defaults, including when a project has hand-written TOML.
{
  const project = join(ROOT, 'codex-agent-defaults');
  mkdirSync(project);
  const install = spawnSync(process.execPath, [join(REPO, 'framework', 'installer', 'KAIF-LOADER.mjs'),
    '--source', DIST, '--agents', 'codex'], { cwd: project, encoding: 'utf8' });
  ok(install.status === 0, 'Codex defaults: install succeeds', (install.stderr || install.stdout).slice(-1800));
  if (install.status === 0) {
    const config = join(project, '.codex/config.toml');
    const installed = readFileSync(config, 'utf8');
    ok(installed.includes('[agents]') && installed.includes('default_subagent_model = "gpt-6.2-sol"')
      && installed.includes('default_subagent_reasoning_effort = "high"') && installed.includes('max_concurrent_threads_per_session = 1'),
      'Codex defaults: first install provides project settings');
    const adaptation = readFileSync(join(project, 'KAIF_ADAPTATION_TASK.md'), 'utf8').split('\n').find(line => line.startsWith('- **verify**'));
    ok(/checkpoint verify.*verify-final/.test(adaptation), '#215: checkpoint verify precedes verify-final in the install task item');
    const canon = join(project, '.kaif/skills-canonical/resume/SKILL.md');
    const mirror = join(project, '.agents/skills/resume/SKILL.md');
    for (const path of [canon, mirror]) writeFileSync(path, readFileSync(path, 'utf8').replace(/\r?\n/g, '\r\n'));
    let checkout = run(project, 'check');
    ok(checkout.code === 0 && !/mirror drifted from canon/.test(checkout.out), '#215: CRLF checkout leaves the mirror check clean');
    appendFileSync(mirror, '\r\nLOCAL MIRROR CHANGE\r\n');
    checkout = run(project, 'check');
    ok(/mirror drifted from canon: \.agents\/skills\/resume\/SKILL\.md/.test(checkout.out), '#215: a real mirror edit is still named');
    must(run, project, 'sync');
    const shapes = [
      ['header + string with a decoy', "note = '''\r\n[agents]\r\nignored\r\n'''\r\n[agents] # ours\r\nenabled = false\r\nmax_threads = 2\r\n[features]\r\nvoice = false\r\n",
        ['[agents] # ours\r\ndefault_subagent_model = "gpt-6.2-sol"\r\n', 'enabled = false\r\nmax_threads = 2\r\n[features]'], 'max_concurrent_threads_per_session'],
      ['dotted', 'agents.enabled = false\n[features]\nvoice = false\n',
        ['agents.default_subagent_model = "gpt-6.2-sol"', 'agents.enabled = false\n[features]'], '[agents]'],
      ['inline', 'agents = { enabled = false, max_threads = 2 } # local\n[features]\nvoice = false\n',
        ['agents = { enabled = false, max_threads = 2 ', 'default_subagent_reasoning_effort = "high"', '} # local\n[features]'], '[agents]'],
    ];
    for (const [label, original, expected, absent] of shapes) {
      writeFileSync(config, original);
      must(run, project, 'sync');
      const merged = readFileSync(config, 'utf8');
      must(run, project, 'sync');
      ok(expected.every(text => merged.includes(text)) && !merged.includes(absent) && readFileSync(config, 'utf8') === merged,
        `Codex defaults: ${label} preserves explicit values, formatting and repeatability`);
    }
    const other = join(ROOT, 'codex-agent-defaults-claude');
    mkdirSync(other);
    const claude = spawnSync(process.execPath, [join(REPO, 'framework', 'installer', 'KAIF-LOADER.mjs'),
      '--source', DIST, '--agents', 'claude-code'], { cwd: other, encoding: 'utf8' });
    ok(claude.status === 0 && !existsSync(join(other, '.codex/config.toml')), 'Codex defaults: a Claude-only install leaves Codex settings absent');
  }
}

console.log(`\n${failures ? '❌ ПРОВАЛОВ: ' + failures : '✅ все песочницы зелёные'}`);
process.exit(failures ? 1 : 0);
