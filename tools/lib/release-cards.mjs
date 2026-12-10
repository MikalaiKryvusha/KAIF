// [TESTED: 2026-12-05 · normal CLI rendered both 16:9 WebP and both 9:16 PNG covers; --check verified all four byte for byte]
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('../..', import.meta.url));
const layoutDir = join(root, 'tools', 'release-cards');
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

async function render(page, html, card) {
  await page.setViewport({ width: card.width, height: card.height, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.evaluate(async ({ format, content, medallion, lang }) => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.format = format;
    for (const element of document.querySelectorAll('[data-text]')) element.textContent = content[element.dataset.text];
    const list = document.querySelector('.headlines');
    for (const highlight of content.highlights) {
      const item = document.createElement('li');
      item.textContent = highlight;
      list.append(item);
    }
    const panels = document.querySelector('.adaptations');
    content.platforms.forEach(([name, subtitle], index) => {
      const panel = document.createElement('article');
      panel.className = index === 0 ? 'panel' : 'panel secondary';
      for (const [className, text] of [['adapted', content.adapted], ['agent', name], ['support', subtitle]]) {
        const paragraph = document.createElement('p');
        paragraph.className = className;
        paragraph.textContent = text;
        panel.append(paragraph);
      }
      panels.append(panel);
    });
    const image = document.querySelector('.emblem');
    image.src = medallion;
    await image.decode();
    await document.fonts.ready;
    const bounds = document.querySelector('main').getBoundingClientRect();
    for (const element of document.querySelectorAll('h1, h2, p, .panel, .headlines li')) {
      const box = element.getBoundingClientRect();
      const panelOverflow = element.classList.contains('panel') && element.scrollHeight > element.clientHeight + 1;
      if (box.height && (box.right > bounds.right || box.bottom > bounds.bottom ||
          element.scrollWidth > element.clientWidth + 1 || panelOverflow))
        throw new Error(`Text does not fit the ${format} ${lang} card: ${element.textContent}`);
    }
    if (format === 'story' && document.querySelector('.title').getBoundingClientRect().bottom >= panels.getBoundingClientRect().top)
      throw new Error(`The story title overlaps the platform cards (${lang})`);
  }, card);
  return Buffer.from(await page.screenshot({ type: 'png' }));
}

function save(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    writeFileSync(tmp, content);
    renameSync(tmp, file);
  } finally { rmSync(tmp, { force: true }); }
}

export async function buildReleaseCards(args) {
  const { values } = parseArgs({ args, options: { check: { type: 'boolean' }, stories: { type: 'string' }, help: { type: 'boolean' } } });
  if (values.help) {
    console.log('Usage: node tools/build-logo-title.mjs [--stories <directory>] [--check]');
    console.log('Rendering uses Puppeteer from npm --prefix tools install and ImageMagick 7.');
    return;
  }
  const version = readJson(join(root, 'version.json'));
  if (!Number.isInteger(version.major) || !Number.isInteger(version.minor) || typeof version.codename !== 'string')
    throw new Error('version.json must provide major, minor and codename');
  const series = `${version.major}.${version.minor}`;
  const config = readJson(join(layoutDir, `${series}.json`));
  const html = readFileSync(join(layoutDir, 'card.html'), 'utf8');
  const medallion = `data:image/webp;base64,${readFileSync(resolve(root, config.medallion)).toString('base64')}`;
  const origin = new URL(version.origin).href.replace(/^https:\/\//, '').replace(/\/$/, '');
  const { default: puppeteer } = await import('puppeteer');
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const rendered = [];
  try {
    const page = await browser.newPage();
    for (const lang of ['en', 'ru']) {
      const locale = config[lang];
      if (!locale?.platforms?.length || !locale.highlights?.length) throw new Error(`Missing platforms or highlights for ${lang}`);
      const content = { ...locale, title: `KAIF ${series}`, edition: version.codename.trim() || locale.edition || version.name, origin };
      const png = await render(page, html, { width: 1600, height: 900, format: 'landscape', content, lang, medallion });
      const webp = execFileSync('magick', ['png:-', '-quality', '91', 'webp:-'], { input: png, maxBuffer: 16 * 1024 * 1024 });
      rendered.push({ file: join(root, 'assets', `kaif-${series}-release-${lang}.webp`), bytes: webp });
      if (values.stories) {
        const bytes = await render(page, html, { width: 1080, height: 1920, format: 'story', content, lang, medallion });
        rendered.push({ file: resolve(values.stories, `KAIF-${series}-Story-${lang.toUpperCase()}.png`), bytes });
      }
    }
  } finally { await browser.close(); }
  for (const { file, bytes } of rendered) {
    if (values.check) {
      if (!readFileSync(file).equals(bytes)) throw new Error(`Card differs from the current render: ${file}`);
    } else save(file, bytes);
    console.log(`${values.check ? 'Verified' : 'Rendered'} ${file}`);
  }
}
