// Plays every lesson, the unit test and the practice list in a real browser, and checks each page at phone and desktop width.
// Run: npm run e2e  (set CHROME_PATH to use a browser you already have). Screenshots go to tests/screenshots.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { L } from './load.mjs';
const url = new URL('../index.html', import.meta.url).href, dir = fileURLToPath(new URL('./screenshots/', import.meta.url));
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const errs = [], fail = m => { errs.push(m); console.log('FAIL', m); };
const open = async (o = {}) => { const p = await b.newPage({ viewport: { width: 1280, height: 800 }, ...o }); p.on('pageerror', e => fail('page error: ' + e.message)); p.on('console', m => m.type() === 'error' && fail('console: ' + m.text())); await p.goto(url); return p; };
const find = h => L.flatMap(l => l.s).find(s => s.q === h && s.k !== 'quote');
async function play(p, id, wrongFirst) {
  await p.locator(`main [data-go="${id}"]`).last().click();
  let n = 0, wrong = wrongFirst;
  while (!(await p.locator('.end').count())) {
    if (++n > 90) return fail(id + ' never ends');
    const s = find(await p.locator('#session h2').textContent());
    if (s?.k === 'mc') { await p.locator('.opt').filter({ hasText: s.o[wrong ? 1 : 0] }).first().click(); await expectMark(p, !wrong, s.q); wrong = false; }
    else if (s?.k === 'order') { for (const x of s.o) await p.locator('.opt').filter({ hasText: x }).click(); await p.locator('[data-check]').click(); await expectMark(p, true, s.q); }
    else if (s?.k === 'match') { for (let i = 0; i < 4; i++) for (const side of [0, 1]) await p.locator(`[data-side="${side}"][data-m="${i}"]`).click(); await expectMark(p, true, s.q); }
    await p.locator('[data-next]').click();
  }
  return p.locator('.end .big').textContent();
}
const expectMark = async (p, ok, q) => { if (!(await p.locator(`.foot.${ok ? 'good' : 'bad'}`).count())) fail(`wrong marking: ${q}`); };

const p = await open();
for (const [i, l] of L.entries()) {
  const sc = await play(p, l.id, i === 0);
  if ((sc === '100%') !== (i > 0)) fail(`${l.id} scored ${sc}`);
  await p.locator('.foot [data-x]').click();
}
if (await p.locator('.path .done').count() !== L.length) fail('not every lesson is marked done');
if (!(await p.locator('[data-go=miss]').textContent()).includes('(1)')) fail('missed question was not kept for practice');
await play(p, 'miss'); await p.locator('.foot [data-x]').click();
if (await p.locator('[data-go=miss]').isEnabled()) fail('practice list did not empty');
if (await play(p, 'test') !== '100%') fail('unit test score');
await p.reload();
if (await p.locator('.path .done').count() !== L.length) fail('progress was lost on reload');
await p.goto(url + '#guide/anar');
if (await p.locator('.fam').count() !== 1) fail('guide link does not filter');
await p.locator('.chips button').first().click(); await p.fill('#find', 'kropotkin');
if (await p.locator('.ideas article').count() !== 1) fail('guide search');
await p.fill('#find', '<img src=x>'); if (await p.locator('#list img').count()) fail('search text is not escaped');

for (const [name, o] of [['desktop', {}], ['mid', { viewport: { width: 720, height: 900 } }], ['phone', { viewport: { width: 360, height: 740 } }], ['dark', { colorScheme: 'dark' }]]) {
  const q = await open(o);
  const shot = async n => { if (await q.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(`${name} ${n} scrolls sideways`); await q.screenshot({ path: `${dir}${name}-${n}.png` }); };
  await shot('home');
  for (const h of ['guide', 'sources']) { await q.evaluate(x => { location.hash = x; }, h); await q.waitForSelector('main h1'); await shot(h); }
  await q.evaluate(() => { location.hash = 'learn'; }); await q.locator('.path [data-go=class]').click();
  await shot('card'); for (let i = 0; i < 6; i++) { const s = find(await q.locator('#session h2').textContent()); if (s?.k === 'mc') await q.locator('.opt').filter({ hasText: s.o[1] }).first().click(); if (s?.k === 'match') { await shot('match'); break; } if (i === 1) await shot('wrong'); if (i === 3) await shot('quote'); await q.locator('[data-next]').click(); }
  await q.keyboard.press('Escape'); if (!(await q.locator('#session').isHidden())) fail('Escape does not close the lesson');
  await q.close();
}
await b.close();
console.log(errs.length ? `${errs.length} problems` : 'all lessons, unit test, practice, guide and layouts passed');
process.exit(errs.length ? 1 : 0);
