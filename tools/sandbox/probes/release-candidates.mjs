// Check the installed update entry point against simulated publications of one base version.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const dist = resolve(process.argv[2] || 'dist');
const loader = resolve('framework/installer/KAIF-LOADER.mjs');
const root = mkdtempSync(join(tmpdir(), 'kaif-candidate-route-'));
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const run = (cwd, script, ...args) => {
  const r = spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', maxBuffer: 8 << 20 });
  assert.equal(r.status, 0, (r.stderr + r.stdout).slice(-2000));
  return r.stdout;
};
function publication(n) {
  const path = join(root, n ? 'RC' + n : 'stable');
  mkdirSync(path);
  const manifest = json(join(dist, 'kaif-manifest.json'));
  const base = manifest.version.split('-')[0];
  const version = n ? base + '-rc' + n : base;
  const bundleName = 'KAIF-CORE-BUNDLE.md';
  const bundle = readFileSync(join(dist, bundleName), 'utf8');
  const revised = bundle.replace(/(> \*\*FILE: `kaif-bundle-manifest\.json`[^\n]*\n\s*`{6}json\n)([\s\S]*?)(\n`{6})/, (_, head, raw, tail) => {
    const meta = JSON.parse(raw);
    meta.version = version;
    meta.build.prerelease = n ? base : null;
    return head + JSON.stringify(meta, null, 2) + tail;
  });
  manifest.version = version;
  manifest.sha256[bundleName] = createHash('sha256').update(revised).digest('hex');
  copyFileSync(join(dist, 'KAIF-CORE.mjs'), join(path, 'KAIF-CORE.mjs'));
  writeFileSync(join(path, bundleName), revised);
  writeFileSync(join(path, 'kaif-manifest.json'), JSON.stringify(manifest));
  return path;
}
try {
  const sources = Object.fromEntries([0, 1, 2, 10].map(n => [n, publication(n)]));
  for (const [from, to, bootstrap] of [[1, 0], [2, 0], [1, 2], [2, 10], [10, 0], [1, 0, true], [2, 0, true]]) {
    const cwd = join(root, 'project-' + from + '-' + to + (bootstrap ? '-bootstrap' : ''));
    mkdirSync(cwd);
    run(cwd, loader, '--source', sources[from], '--agents', 'codex');
    const marker = join(cwd, '.kaif', 'kaif.json'), core = '.kaif/kaif-core.mjs';
    assert.equal(json(marker).version, json(join(sources[from], 'kaif-manifest.json')).version);
    const keep = 'Owner field pilot note';
    writeFileSync(join(cwd, 'STATUS.md'), keep + '\n');
    if (bootstrap) {
      writeFileSync(join(cwd, 'KAIF_UPDATE_TASK.md'), 'KAIF-UPDATE: previous done\n');
      run(cwd, loader, '--source', sources[to]);
      assert.ok(existsSync(join(cwd, 'KAIF_UPDATE_TASK.superseded.md')));
    } else run(cwd, core, 'update', '--source', sources[to]);
    assert.equal(json(marker).version, json(join(sources[to], 'kaif-manifest.json')).version);
    assert.equal(json(join(cwd, '.kaif', 'last-update.json')).from, json(join(sources[from], 'kaif-manifest.json')).version);
    assert.equal(readFileSync(join(cwd, 'STATUS.md'), 'utf8').trim(), keep);
    assert.match(run(cwd, core, 'update', '--source', sources[to]), /already up to date/);
    const downgrade = spawnSync(process.execPath, [core, 'update', '--source', sources[from]], { cwd, encoding: 'utf8' });
    assert.equal(downgrade.status, 1);
    assert.match(downgrade.stderr, /older than installed/);
    console.log(`PASS RC${from} -> ${to ? 'RC' + to : 'final'}; owner STATUS preserved; repeat is a no-op`);
  }
} finally { rmSync(root, { recursive: true, force: true }); }
