// Checks the shape of the lessons, the guide and the offline file list. Run: npm test
import fs from 'node:fs';
import { S, L, C, G, F, P, D, E, ERAS, W, read, scripts } from './load.mjs';
let bad = 0; const err = (...a) => { bad++; console.log('ERROR', ...a); };
const uniq = (a, w) => new Set(a).size === a.length || err(w, 'repeats an entry');
uniq(L.map(l => l.id), 'lesson ids'); uniq(G.map(g => g[1]), 'guide names');
uniq(C.map(c => c.id), 'course ids');
for (const c of C) for (const u of c.u) if (!u.t || !u.d || u.l.length !== 4) err(c.id, u.t, 'needs a title, a description and 4 lessons');
uniq(L.flatMap(l => l.s.filter(s => s.k === 'mc').map(s => s.q)), 'multiple-choice questions');
for (const c of C) { const m = c.u.flatMap(u => u.l.flatMap(l => l.s.filter(s => s.k === 'mc'))), n = m.filter(s => s.o[0].length > 3 + Math.max(s.o[1].length, s.o[2].length)).length; if (n > m.length * .4) console.log(`note: in ${c.t} the right answer is clearly the longest in ${n} of ${m.length} questions`); }
const used = new Set(); let quiz = 0;
for (const l of L) {
  if (L.some(m => m !== l && m.id.startsWith(l.id))) err(l.id, 'is the start of another lesson id');
  l.s.forEach((s, i) => {
    const at = `${l.id} step ${i + 1}`;
    if (s.k === 'card') { if (!s.h || !s.p?.length) err(at, 'empty card'); if (s.p.join(' ').split(' ').length > 75) err(at, 'card is too long'); }
    else if (s.k === 'quote') { used.add(s.s); if (!S[s.s]) err(at, 'unknown source', s.s); if (!s.q || !s.n) err(at, 'needs a quote and a note'); }
    else {
      quiz++;
      if (!s.q) err(at, 'no question');
      if (s.k === 'match') { if (s.p.length !== 4) err(at, 'needs 4 pairs'); uniq(s.p.map(p => p[0]), at); uniq(s.p.map(p => p[1]), at); }
      else if (s.k === 'mc') { if (s.o.length !== 3 || !s.w) err(at, 'needs 3 options and a reason'); uniq(s.o, at); }
      else if (s.k === 'order') { if (s.o.length < 3 || !s.w) err(at, 'needs 3 or more items and a reason'); uniq(s.o, at); }
      else err(at, 'unknown kind', s.k);
    }
  });
}
for (const k in S) if (!used.has(k)) err('source never used:', k);
for (const g of G) { if (g.length !== 6 || !F[g[0]] || g.slice(0, 5).some(x => !x)) err('guide entry', g[1]); for (const id of g[5] ? g[5].split(' ') : []) if (!L.some(l => l.id === id)) err('guide entry', g[1], 'links to a missing lesson', id); }
for (const f in F) if (!G.some(g => g[0] === f)) err('empty family', f);
uniq(P.map(p => p.id), 'path ids');
for (const p of P) { if (!p.t || !p.d || p.l.length < 5) err('path', p.id, 'needs a title, a description and 5 or more lessons'); uniq(p.l, 'path ' + p.id); for (const id of p.l) if (!L.some(l => l.id === id)) err('path', p.id, 'has a missing lesson', id); }
const has = (id, w) => L.some(l => l.id === id) || err(w, 'links to a missing lesson', id);
uniq(D.map(d => d.id), 'debate ids');
for (const d of D) { if (!d.q || !d.d || !d.s || d.v.length !== 4) err('debate', d.id, 'needs a question, a description, a summary and 4 voices'); for (const [who, say, hard, ids] of d.v) { if (!hard?.endsWith('?')) err('debate', d.id, who, 'needs a hard question'); if (say.split(' ').length > 60) err('debate', d.id, who, 'is too long'); ids.split(' ').forEach(id => has(id, 'debate ' + d.id)); } }
let last = 0;
for (const [when, what, id, extra] of E) { const y = +when.match(/\d{4}/)?.[0]; if (!y || !what || extra) err('timeline', when, 'is not date | event | lesson'); if (y < last) err('timeline', when, 'is out of order'); last = y; if (has(id, 'timeline ' + when) === true && !JSON.stringify(L.find(l => l.id === id)).includes(y)) err('timeline', when, 'is not in lesson', id); }
if (ERAS.some((e, i) => i && e[1] <= ERAS[i - 1][1])) err('timeline periods are out of order');
uniq(W.map(w => w[0]), 'glossary'); uniq(W.flatMap(w => w[3].split(',').filter(Boolean).map(f => f.toLowerCase())), 'glossary forms');
W.forEach((w, i) => { if (w.length !== 4 || !w[1]) err('glossary', w[0], 'needs 4 parts'); has(w[2], 'glossary ' + w[0]); if (i && w[0].replace('-', '').localeCompare(W[i - 1][0].replace('-', ''), 'en', { sensitivity: 'base' }) < 0) err('glossary', w[0], 'is out of order'); });
const sw = read('sw.js'), files = [...sw.matchAll(/^ {2}'([^']+)',$/gm)].map(m => m[1]);
for (const { src } of JSON.parse(read('manifest.webmanifest')).icons) if (!files.includes(src)) err('sw.js does not list', src);
for (const f of files) if (f !== './' && !fs.existsSync(new URL('../' + f, import.meta.url))) err('sw.js lists a missing file', f);
for (const m of read('index.html').matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) if (!files.includes(m[1])) err('sw.js does not list', m[1]);
const page = [...read('index.html').matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map(m => m[1]);
for (const f of files) if (/^(js|css)\//.test(f) && !page.includes(f)) err('sw.js lists a file that index.html does not load', f);
for (const f of fs.readdirSync(new URL('../js/', import.meta.url))) if (f.endsWith('.js') && !scripts.includes('js/' + f)) err('index.html does not load', 'js/' + f);
console.log(`${C.length} courses, ${L.length} lessons, ${quiz} questions, ${used.size} sources, ${G.length} guide entries, ${P.length} paths, ${D.length} debates, ${E.length} events, ${W.length} words: ${bad} errors`);
process.exit(bad ? 1 : 0);
