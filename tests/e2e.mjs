// Plays every lesson and checkpoint and the practice list in a real browser, and checks each page at phone and desktop width.
// Run: npm run e2e  (set CHROME_PATH to use a browser you already have). Screenshots go to tests/screenshots.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { L, C } from './load.mjs';
const url = new URL('../index.html', import.meta.url).href, dir = fileURLToPath(new URL('./screenshots/', import.meta.url));
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const errs = [], fail = m => { errs.push(m); console.log('FAIL', m); };
const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...o }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => fail('page error: ' + e.message)); p.on('console', m => m.type() === 'error' && fail('console: ' + m.text())); await p.goto(url); return p; };
// some questions share a heading, so an ordering question is told apart by its items
const find = (h, items = []) => L.flatMap(l => l.s).find(s => s.q === h && s.k !== 'quote' && (s.k !== 'order' || s.o.every(x => items.includes(x))));
const mark = async (p, ok, q) => { if (!(await p.locator(`.sx-foot.${ok ? 'good' : 'bad'}`).count())) fail(`wrong marking: ${q}`); };
const pick = (p, a, x) => p.evaluate(([a, x]) => [...document.querySelectorAll(`[data-${a}]`)].find(e => e.dataset[a] === x).click(), [a, x]);
async function play(p, id, wrong) {
  await p.locator(`#main [data-go="${id}"]`).click();
  for (let n = 0; !(await p.locator('.end').count()); n++) {
    if (n > 60) return fail(id + ' never ends');
    const s = find(await p.locator('.sx-title').textContent(), await p.locator('[data-r]').evaluateAll(a => a.map(x => x.dataset.r)));
    if (s?.k === 'mc') { await pick(p, 'o', s.o[wrong ? 1 : 0]); await p.locator('[data-check]').click(); await mark(p, !wrong, s.q); wrong = false; }
    else if (s?.k === 'order') { for (const x of s.o) await pick(p, 'r', x); await p.locator('[data-check]').click(); await mark(p, true, s.q); }
    else if (s?.k === 'match') { for (let i = 0; i < 4; i++) for (const side of [0, 1]) await p.locator(`[data-side="${side}"][data-m="${i}"]`).click(); await mark(p, true, s.q); }
    await p.locator('[data-next]').click();
  }
  const r = await p.locator('.stats3 b').allTextContents();
  await p.locator('.end [data-x]').click();
  return r[1];
}
async function practise(p) { if (await play(p, 'miss') !== '100%') fail('practice score'); if (await p.locator('[data-go=miss]').isEnabled()) fail('practice list did not empty'); }
async function wholeCourse(c, slip) {
  const p = await open();
  await p.locator(`[data-course="${c.id}"]`).click();
  const ids = c.u.flatMap((u, i) => [...u.l.map(l => l.id), `cp-${c.id}-${i + 1}`]);
  for (const [i, id] of ids.entries()) { const sc = await play(p, id, slip && i === 0); if ((sc === '100%') !== !(slip && i === 0)) fail(`${id} scored ${sc}`); if (slip && i === 0) await practise(p); }
  await p.reload();
  if (await p.locator('.node.open').count()) fail(c.id + ': progress was lost on reload');
  if ((await p.locator('.stat.streak b').textContent()) !== '1') fail('streak');
  await p.close();
}
async function pagesWork() {
  const p = await open();
  await p.locator('[data-course=found]').click(); await p.locator('#pick').click(); await p.locator('#menu [data-course=anar]').click();
  if (!(await p.locator('.ubar h2').first().textContent()).includes('The idea')) fail('course menu');
  await p.locator('.node').first().click(); await p.keyboard.press('Escape'); if (!(await p.locator('#sess').isHidden())) fail('Escape does not close the lesson');
  await p.goto(url + '#guide/anar'); if (await p.locator('.fam').count() !== 1) fail('guide link does not filter');
  await p.locator('.fams button').first().click(); await p.fill('#find', 'kropotkin'); if (await p.locator('.cards article').count() !== 1) fail('guide search');
  await p.fill('#find', '<img src=x>'); if (await p.locator('#list img').count()) fail('search text is not escaped');
  // progress saved by the first version still loads
  const q = await open(); await q.evaluate(() => localStorage.setItem('openmanifesto', '{"done":{"class":80,"test":90},"miss":["class1"]}')); await q.reload();
  if (await q.locator('.node[data-go=class][aria-label*="80%"]').count() !== 1 || !(await q.locator('[data-go=miss]').isEnabled())) fail('old progress does not load');
  await q.close(); await p.close();
}
async function looks(name, o) {
  const p = await open(o);
  const shot = async n => { if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(`${name} ${n} scrolls sideways`); await p.screenshot({ path: `${dir}${name}-${n}.png` }); };
  await shot('welcome'); await p.locator('[data-course=anar]').click(); await shot('anarchism');
  await p.locator('#pick').click(); await shot('menu');
  await p.locator('#menu button').last().scrollIntoViewIfNeeded();
  if (!(await p.locator('#menu button').last().evaluate(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }))) fail('last course in the menu is covered');
  await p.locator('#menu button').first().scrollIntoViewIfNeeded(); await p.locator('#menu [data-course=found]').click(); await shot('foundations');
  for (const h of ['guide', 'sources']) { await p.evaluate(x => { location.hash = x; }, h); await p.waitForSelector('.page h1'); await shot(h); }
  await p.evaluate(() => { location.hash = 'learn'; }); await p.locator('.node').first().click(); await shot('card'); await p.locator('[data-next]').click();
  const s = find(await p.locator('.sx-title').textContent()); await pick(p, 'o', s.o[1]); await shot('chosen'); await p.locator('[data-check]').click(); await shot('wrong');
  await p.locator('[data-next]').click(); await p.locator('[data-next]').click(); await shot('quote'); await p.locator('[data-next]').click(); await shot('match');
  await p.close();
}
const jobs = [...C.map((c, i) => () => wholeCourse(c, i === 0)), pagesWork, () => looks('desktop', {}), () => looks('mid', { viewport: { width: 760, height: 900 } }), () => looks('phone', { viewport: { width: 360, height: 760 } }), () => looks('dark', { colorScheme: 'dark' })];
// five at a time: all at once can overload a busy computer and cause false timeouts
await Promise.all(Array.from({ length: 5 }, async () => { for (let j; (j = jobs.shift());) await j().catch(e => fail(e.message.split('\n').slice(0, 3).join(' '))); }));
await b.close();
console.log(errs.length ? `${errs.length} problems` : 'every lesson and checkpoint, practice, guide and layouts passed');
process.exit(errs.length ? 1 : 0);
