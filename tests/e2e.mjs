// Plays every lesson and checkpoint and the practice list in a real browser, and checks each page at phone and desktop width.
// Run: npm run e2e  (set CHROME_PATH to use a browser you already have). Screenshots go to tests/screenshots.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { L, C, P, D, E, W } from './load.mjs';
const url = new URL('../index.html', import.meta.url).href, dir = fileURLToPath(new URL('./screenshots/', import.meta.url));
fs.mkdirSync(dir, { recursive: true });
// a lesson closes through the browser's history, so wait for it
const quit = async page => { await page.keyboard.press('Escape'); await page.waitForSelector('#sess', { state: 'hidden' }); };
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const errs = [], fail = m => { errs.push(m); console.log('FAIL', m); };
const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...o }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => fail('page error: ' + e.message)); p.on('console', m => m.type() === 'error' && fail('console: ' + m.text())); await p.goto(url); return p; };
// some questions share a heading, so an ordering question is told apart by its items
const find = (h, items = []) => L.flatMap(l => l.s).find(s => s.q === h && s.k !== 'quote' && (s.k !== 'order' || s.o.every(x => items.includes(x))));
const mark = async (p, ok, q) => { if (!(await p.locator(`.sx-foot.${ok ? 'good' : 'bad'}`).count())) fail(`wrong marking: ${q}`); };
const pick = (p, a, x) => p.evaluate(([a, x]) => [...document.querySelectorAll(`[data-${a}]`)].find(e => e.dataset[a] === x).click(), [a, x]);
async function play(p, id, wrong, back2 = 'Back to the path') {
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
  if (r[1] !== '100%' && !(await p.locator('.end').innerText()).includes('first try in a later session')) fail('missing practice explanation');
  const back = p.locator('.end [data-x]');
  if (await back.textContent() !== back2) fail('wrong return label for ' + id);
  await back.click();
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
async function keyboardWork() {
  const p = await open();
  await p.locator('[data-course=found]').click();
  await p.click('#pick');
  await p.keyboard.press('ArrowUp');
  if (!(await p.locator('#menu button:last-child:focus').count())) fail('course picker wrap');
  await quit(p);
  if (!(await p.locator('#pick:focus').count())) fail('course picker return');
  await p.locator('[data-go=class]').click();
  await p.locator('[data-next]').click();
  const options = p.locator('[data-o]');
  await options.nth(0).press('Enter');
  await options.nth(1).press('Enter');
  if (await options.nth(1).getAttribute('aria-pressed') !== 'true' || await p.locator('.fb').count()) fail('Enter submitted the old choice');
  await p.locator('[data-check]').press('Enter');
  if (!(await p.locator('.fb').count())) fail('Check did not submit');
  await quit(p);
  await p.locator('[data-go=class]').click();
  await p.locator('[data-next]').click();
  await options.nth(0).click();
  await options.nth(1).press('Enter');
  if (await options.nth(1).getAttribute('aria-pressed') !== 'true' || await p.locator('.fb').count()) fail('Enter submitted the clicked choice instead of the focused one');
  await options.nth(0).click();
  await p.keyboard.press('Enter');
  if (!(await p.locator('.fb').count())) fail('Enter after a click did not submit');
  await quit(p);
  await p.locator('[data-go=history]').click();
  // Reach the ordering exercise without depending on the shuffled pair order.
  for (let i = 0; i < 2; i++) await p.locator('[data-next]').click();
  for (let i = 0; i < 4; i++) for (const side of [0, 1]) await p.locator(`[data-side="${side}"][data-m="${i}"]`).click();
  for (let i = 0; i < 2; i++) await p.locator('[data-next]').click();
  const items = p.locator('[data-r]');
  for (const item of await items.all()) await item.press('Enter');
  if (!(await p.locator('[data-check]').isEnabled())) fail('ordering question never became ready');
  await items.first().press('Enter');
  if (!(await p.locator('[data-check]:disabled').count()) || await p.locator('.fb').count()) fail('Enter submitted instead of undoing an item');
  await items.first().click();
  await p.keyboard.press('Enter');
  if (!(await p.locator('.fb').count())) fail('Enter after clicking the last item did not submit');
  await p.close();
}

async function sharedProgress() {
  const p = await open();
  await p.locator('[data-course=found]').click();
  const q = await p.context().newPage();
  q.setDefaultTimeout(8000);
  await q.goto(url);
  await play(p, 'class', true);
  await q.waitForSelector('[data-go=miss]:enabled');
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('openmanifesto')));
  const before = await saved();
  if (before.miss.length !== 1 || !before.xp) fail('retry should leave one mistake for later practice');
  // Simulate an older tab that missed the storage notification while suspended.
  await q.evaluate(() => window.addEventListener('storage', e => e.stopImmediatePropagation(), true));
  await practise(p);
  await q.locator('[data-go=surplus]').click();
  await quit(q);
  await p.reload();
  const after = await saved();
  if (after.xp !== before.xp + 6 || after.miss.length || after.done.class !== before.done.class) fail('stale tab reverted practice');
  await Promise.all([play(p, 'class'), play(q, 'surplus')]);
  const both = await saved();
  const earned = ['class', 'surplus'].reduce((n, id) => n + 5 + L.find(l => l.id === id).s.filter(s => s.o || s.k === 'match').length, 0);
  if (both.done.class !== 100 || both.done.surplus !== 100 || both.xp !== after.xp + earned || Object.values(both.days).reduce((a, b) => a + b, 0) !== both.xp) fail('lost progress across tabs');
  await p.goto(url + '#sources');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('#backup').click()]);
  const backupFile = await dl.path();
  p.once('dialog', d => d.accept());
  await p.locator('#reset').click();
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('openmanifesto')).xp === 0);
  await q.locator('[data-go=class]').click();
  await quit(q);
  await q.reload();
  const reset = await saved();
  if (reset.xp || reset.miss.length || Object.keys(reset.done).length || Object.keys(reset.days).length) fail('stale tab undid reset');
  // a backup brings back what the reset cleared, and anything else is refused
  const junk = backupFile + '.bad.json';
  fs.writeFileSync(junk, '{"xp": 999}');
  await p.locator('#restore-file').setInputFiles(junk);
  await p.waitForFunction(() => document.querySelector('#backup-msg').textContent.includes('not an OpenManifesto backup'));
  p.once('dialog', d => d.accept());
  await p.locator('#restore-file').setInputFiles(backupFile);
  await p.waitForFunction(() => document.querySelector('#backup-msg').textContent.startsWith('Loaded'));
  const back = await saved();
  if (back.xp !== both.xp || back.done.class !== 100 || back.done.surplus !== 100 || JSON.stringify(back.days) !== JSON.stringify(both.days)) fail('backup did not restore progress');
  await q.close(); await p.close();
}

async function pagesWork() {
  const p = await open();
  await p.locator('[data-course=found]').click(); await p.locator('#pick').click(); await p.locator('#menu [data-course=anar]').click();
  if (!(await p.locator('.ubar h2').first().textContent()).includes('The idea')) fail('course menu');
  await p.locator('.node').first().click(); await quit(p); if (!(await p.locator('#sess').isHidden())) fail('Escape does not close the lesson');
  await p.goto(url + '#guide/anar'); if (await p.locator('.fam').count() !== 1) fail('guide link does not filter');
  await p.locator('.fams button').first().click(); await p.fill('#find', 'kropotkin'); if (await p.locator('.cards article').count() !== 1) fail('guide search');
  await p.fill('#find', '<img src=x>'); if (await p.locator('#list img').count()) fail('search text is not escaped');
  await linksWork(p);
  // progress saved by the first version still loads
  const q = await open(); await q.evaluate(() => localStorage.setItem('openmanifesto', '{"done":{"class":80,"test":90},"miss":["class1"]}')); await q.reload();
  if (await q.locator('.node[data-go=class][aria-label*="80%"]').count() !== 1 || !(await q.locator('[data-go=miss]').isEnabled())) fail('old progress does not load');
  await q.close(); await p.close();
}
async function reviewWorks() {
  const p = await open(), rev = p.locator('[data-go=review]'), n = L.find(l => l.id === 'class').s.filter(s => s.o || s.k === 'match').length;
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('openmanifesto'))), day = k => p.evaluate(k => { const d = new Date(); d.setDate(d.getDate() + k); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); }, k);
  const overdue = async box => { await p.evaluate(b => { const o = JSON.parse(localStorage.getItem('openmanifesto')); for (const k in o.rev) o.rev[k] = [b ?? o.rev[k][0], '2020-01-01']; localStorage.setItem('openmanifesto', JSON.stringify(o)); }, box); await p.reload(); };
  const is = async (box, gap, k, why) => { const r = Object.values((await saved()).rev), d = await day(gap); if (r.filter(x => x[0] === box && x[1] === d).length !== k) fail('review: ' + why + ' ' + JSON.stringify(r)); };
  await p.locator('[data-course=found]').click(); if (await rev.isEnabled()) fail('review is on with nothing to review');
  await play(p, 'class'); await is(0, 1, n, 'new questions are not due tomorrow'); if (await rev.isEnabled()) fail('review is due too early');
  await play(p, 'class'); await is(0, 1, n, 'an early repeat moved the date');
  await overdue(); await play(p, 'review'); await is(1, 3, n, 'right answers do not wait 3 days'); if (await rev.isEnabled()) fail('review did not empty');
  await overdue(5); await play(p, 'review', true); await is(5, 90, n - 1, 'the last gap is not 90 days'); await is(0, 1, 1, 'a wrong answer does not start again');
  if ('review' in (await saved()).done) fail('review saved as a lesson');
  // lessons finished before reviews existed, and damaged data
  await p.evaluate(() => localStorage.setItem('openmanifesto', '{"done":{"class":80},"rev":{"class1":7,"nope":[0,"2020-01-01"]}}')); await p.reload();
  if (!(await rev.isEnabled()) || !(await p.locator('.side').innerText()).includes(n + ' due')) fail('older lessons are not offered for review');
  await p.close();
}
async function moreWorks() {
  const p = await open();
  await p.goto(url + '#debates'); await p.locator('.path-card').nth(D.length - 1).waitFor();
  for (const d of D) { await p.goto(url + '#debates/' + d.id); await p.waitForFunction(q => document.querySelector('h1')?.textContent === q, d.q); if (await p.locator('.voices article').count() !== 4) fail('debate ' + d.id); }
  const id = D.at(-1).v[0][3].split(' ')[0]; if (await play(p, id, false, 'Back to the debate') !== '100%') fail('debate lesson');
  await p.goto(url + '#timeline'); await p.waitForSelector('.era'); if (await p.locator('.era li').count() !== E.length) fail('timeline is missing events');
  await p.locator('.fams a').last().click(); await p.waitForFunction(() => document.querySelectorAll('.era').length === 1);
  if (await p.locator('.nav a.on').textContent() !== 'Guide') fail('timeline is not under Guide');
  await p.locator('.tabs a').last().click(); await p.waitForSelector('.words'); if (await p.locator('.words dt').count() !== W.length) fail('glossary is missing words');
  // a word opens and closes its meaning, once per card, and not in the lesson that teaches it
  const has = l => l.s[0].k === 'card' && W.some(w => w[3] && w[2] !== l.id && new RegExp(`\\b(${w[3].split(',').join('|')})\\b`, 'i').test(l.s[0].p.join(' ')));
  await p.goto(url + '#lesson/' + L.find(has).id); await p.waitForSelector('.term');
  const t = p.locator('.term').first(); await t.focus(); await p.keyboard.press('Enter');
  if (await p.locator('.def').count() !== 1 || await t.getAttribute('aria-expanded') !== 'true') fail('a word does not open');
  await t.click(); if (await p.locator('.def').count()) fail('a word does not close');
  await p.goto(url + '#lesson/a-synd'); await p.waitForSelector('.sx-title'); if ((await p.locator('.term').allTextContents()).some(x => /syndicalis/i.test(x))) fail('a word is marked in its own lesson');
  await p.close();
}
async function pathsWork() {
  const p = await open(), w = P.find(x => x.id === 'splits');
  await p.locator('.wel-paths').click(); await p.waitForSelector('.page .path-card'); if (await p.locator('.page .path-card').count() !== P.length) fail('paths are missing');
  await p.locator('[href="#paths/splits"]').click(); await p.waitForSelector('.route');
  if (await p.locator('.route li').count() !== w.l.length) fail('path lessons are missing');
  await p.locator('.path-top [data-go]').click(); await quit(p);
  await play(p, w.l[1], false, 'Back to the learning path').catch(e => fail('path: ' + e.message));
  if (await p.evaluate(() => location.hash) !== '#paths/splits' || await p.locator('.route li.done').count() !== 1) fail('path does not record a lesson');
  // the next lesson offered follows the path, not the course
  await p.locator(`.route [data-go="${w.l[1]}"]`).click();
  for (let k = 0; !(await p.locator('.end').count()) && k < 60; k++) {
    const s = find(await p.locator('.sx-title').textContent(), await p.locator('[data-r]').evaluateAll(a => a.map(x => x.dataset.r)));
    if (s?.k === 'mc') await pick(p, 'o', s.o[0]); else if (s?.k === 'order') for (const x of s.o) await pick(p, 'r', x); else if (s?.k === 'match') for (let i = 0; i < 4; i++) for (const d of [0, 1]) await p.locator(`[data-side="${d}"][data-m="${i}"]`).click();
    if (s && s.k !== 'match') await p.locator('[data-check]').click();
    await p.locator('[data-next]').click();
  }
  if (await p.locator('.end [data-go]').getAttribute('data-go') !== w.l[2]) fail('the next lesson does not follow the path');
  await p.close();
}
async function linksWork(p) {
  const hash = () => p.evaluate(() => location.hash), title = () => p.locator('.sx-title').textContent(), first = id => { const s = L.find(l => l.id === id).s[0]; return s.h || s.q; };
  // the guide opens a lesson and comes back to the same place
  await p.goto(url + '#guide/marx'); await p.locator('.fams button').first().click();
  await p.fill('#find', 'Marx');
  await p.click('#jump-lessons');
  if (!(await p.locator('.found li:first-child a:focus').count())) fail('jump to matching lessons');
  await p.click('#more-lessons');
  const extra = p.locator('.found li:nth-child(13) a');
  if (!(await extra.evaluate(a => a === document.activeElement))) fail('focus after loading more');
  await extra.press('Enter');
  await p.waitForSelector('.sx-title');
  await quit(p);
  if (!(await extra.evaluate(a => a === document.activeElement))) fail('expanded results lost');
  // Back closes a lesson and returns to the page and search it was opened from; the next Back leaves that page
  await p.locator('.found li:nth-child(3) a').click(); await p.waitForSelector('.sx-title'); await p.goBack(); await p.waitForSelector('#sess', { state: 'hidden' });
  if (await p.evaluate(() => location.hash) !== '#guide' || await p.locator('#find').inputValue() !== 'Marx') fail('Back does not return to the search');
  await p.locator('.fams button').nth(2).click(); await p.locator('.nav a[href="#guide"]').click(); await p.waitForSelector('.fams button:first-child[aria-pressed=true]');
  await p.fill('#find', 'Marx'); await p.click('#more-lessons');
  await p.locator('.fams button').nth(1).click(); if (await p.locator('.found li').count() !== 12) fail('another family keeps the longer list');
  await p.locator('.fams button').first().click();
  await p.fill('#find', 'peron'); if (!(await p.locator('.found li').first().textContent()).includes('Perón')) fail('lesson search needs the accent');
  await p.fill('#find', 'communism'); const link = p.locator('.card .to-lesson[data-go=a-comm]').last(); await link.click();
  if (await title() !== first('a-comm') || await hash() !== '#lesson/a-comm') fail('guide link does not open the lesson');
  const rep = new URL(await p.locator('.sx-tools a').getAttribute('href')); if (rep.searchParams.get('template') !== 'mistake.yml' || !rep.searchParams.get('link')?.endsWith('#lesson/a-comm') || !rep.searchParams.get('lesson')) fail('report link does not open the form with the lesson filled in');
  await quit(p);
  if (await hash() !== '#guide' || await p.inputValue('#find') !== 'communism' || !(await link.evaluate(e => e === document.activeElement))) fail('closing a lesson does not return to the guide');
  await p.goto(url + '#guide/lib');
  for (const id of ['k-pit', 'i-roy']) {
    if (await play(p, id, false, 'Back to the guide') !== '100%' || await hash() !== '#guide/lib') fail('guide return for ' + id);
  }
  // a shared link works for a new reader, and a second link replaces the first
  const q = await open(); await q.goto(url + '#lesson/a-hay'); await q.reload();
  if (await q.locator('.sx-title').textContent() !== first('a-hay')) fail('lesson link does not open');
  await q.evaluate(() => { location.hash = 'lesson/m-surp'; }); await q.waitForFunction(t => document.querySelector('.sx-title')?.textContent === t, first('m-surp'));
  await quit(q); if (!(await q.locator('.course-btn').textContent()).includes('Marx and Engels') || await q.evaluate(() => location.hash) !== '#learn') fail('closing a linked lesson does not show its course');
  await q.goto(url + '#lesson/nope'); if (!(await q.locator('#sess').isHidden())) fail('an unknown lesson link opens something');
  await q.close();
}
async function looks(name, o) {
  const p = await open(o);
  const shot = async n => { if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(`${name} ${n} scrolls sideways`); await p.screenshot({ path: `${dir}${name}-${n}.png` }); };
  await shot('welcome'); await p.locator('[data-course=anar]').click(); await shot('anarchism');
  await p.locator('#pick').click(); await shot('menu');
  await p.locator('#menu button').last().scrollIntoViewIfNeeded();
  if (!(await p.locator('#menu button').last().evaluate(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }))) fail('last course in the menu is covered');
  await p.locator('#menu button').first().scrollIntoViewIfNeeded(); await p.locator('#menu [data-course=found]').click(); await shot('foundations');
  for (const h of ['debates', 'debates/state', 'timeline', 'words', 'paths', 'paths/new', 'guide', 'sources']) { await p.evaluate(x => { location.hash = x; }, h); await p.waitForSelector({ debates: '[href="#debates/state"]', 'debates/state': '.voices', timeline: '.era', words: '.words' }[h] || (h === 'paths/new' ? '.route' : h === 'paths' ? '.path-card' : h === 'guide' ? '#find' : '.srcs')); await shot(h.replace('/', '-')); if (h === 'guide') { await p.fill('#find', 'strike'); await p.locator('.found').scrollIntoViewIfNeeded(); await shot('search'); } }
  await p.evaluate(() => { location.hash = 'learn'; }); await p.locator('.node').first().click(); await shot('card'); await p.locator('[data-next]').click();
  const s = find(await p.locator('.sx-title').textContent()); await pick(p, 'o', s.o[1]); await shot('chosen'); await p.locator('[data-check]').click(); await shot('wrong');
  await p.locator('[data-next]').click(); await p.locator('[data-next]').click(); await shot('quote'); await p.locator('[data-next]').click(); await shot('match');
  await p.close();
}
let jobs = [keyboardWork, sharedProgress, reviewWorks, pathsWork, moreWorks, ...C.map((c, i) => () => wholeCourse(c, i === 0)), pagesWork, () => looks('desktop', {}), () => looks('mid', { viewport: { width: 760, height: 900 } }), () => looks('phone', { viewport: { width: 360, height: 760 } }), () => looks('dark', { colorScheme: 'dark' })];
if (process.argv[2]) jobs = jobs.filter(j => String(j).includes(process.argv[2])); // node tests/e2e.mjs moreWorks runs one part
// five at a time: all at once can overload a busy computer and cause false timeouts
await Promise.all(Array.from({ length: 5 }, async () => { for (let j; (j = jobs.shift());) await j().catch(e => fail(e.message.split('\n').slice(0, 3).join(' '))); }));
await b.close();
console.log(errs.length ? `${errs.length} problems` : 'every lesson and checkpoint, practice, guide and layouts passed');
process.exit(errs.length ? 1 : 0);
