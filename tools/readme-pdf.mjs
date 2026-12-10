#!/usr/bin/env node
// [TESTED: 2026-08-21 · живой прогон этой сессии: «✅ README.pdf generated», exit 0; md-to-pdf 5.2.5 резолвится из tools/node_modules]
// [TESTED: 2026-12-10 · regenerated PDF, inspected both languages, counted local links 24 → 0;
//  testcases/reports/2026-12-10_kaif_2.11_field_polish.md]
// Прежний маркер [NOT-TESTED] называл причину, не воспроизводящуюся на HEAD (bugs/98 №3:
// «require.resolve → MODULE_NOT_FOUND» при живом модуле) — маркер с ложным обоснованием
// обесценивает разметку; переключён ПО НАБЛЮДЕНИЮ, как велит TESTING_FRAMEWORK (правило 2).
// tools/readme-pdf.mjs
// Render README.md → README.pdf using md-to-pdf (headless Chromium).
// First run downloads Chromium via puppeteer. Requires: cd tools && npm install
import { mdToPdf } from 'md-to-pdf';
import { readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { origin } = JSON.parse(readFileSync(join(ROOT, 'version.json'), 'utf8'));

function linkRepositoryFiles(repository) {
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || link.origin !== location.origin) continue;
    const view = link.pathname.endsWith('/') ? 'tree' : 'blob';
    link.href = `${repository}/${view}/main${link.pathname}${link.search}${link.hash}`;
  }
}

const pdf = await mdToPdf(
  { path: join(ROOT, 'README.md') },
  {
    dest: join(ROOT, 'README.pdf'),
    launch_options: { args: ['--no-sandbox'] },
    // Rewrite document links after rendering so relative images still load from the preview server.
    script: [{ content: `(${linkRepositoryFiles.toString()})(${JSON.stringify(origin)})` }],
    pdf_options: { format: 'A4', margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' } },
  },
);

if (pdf) console.log('✅ README.pdf generated');
