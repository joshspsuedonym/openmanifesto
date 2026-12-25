// Downloads every source and checks that each quotation appears in it word for word. Needs the internet. Run: npm run quotes
import { S, L } from './load.mjs';
const norm = s => s.replace(/&#8217;|&rsquo;|[‘’]/g, "'").replace(/&#822[01];|&[lr]dquo;|[“”]/g, '"').replace(/&nbsp;|&#160;/g, ' ').replace(/&mdash;|&#8212;/g, '—').replace(/&ndash;|&#8211;/g, '–').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const text = h => norm(h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<[^>]+>/g, ''));
const quotes = L.flatMap(l => l.s.filter(s => s.k === 'quote'));
let bad = 0;
const queue = {}; // at most 3 downloads at a time from one site, so that we do not burden it
const polite = async (url, get) => { const q = queue[new URL(url).host] ||= [Promise.resolve(), Promise.resolve(), Promise.resolve()], i = q.n = ((q.n ?? -1) + 1) % 3, job = q[i].then(get); q[i] = job.catch(() => {}); return job; };
await Promise.all([...new Set(quotes.map(q => q.s))].map(async id => {
  const g = S[id][3].match(/gutenberg\.org\/ebooks\/(\d+)/), url = g ? `https://www.gutenberg.org/cache/epub/${g[1]}/pg${g[1]}.txt` : S[id][3];
  let t;
  for (let n = 1; t === undefined; n++) {
    try { const r = await polite(url, () => fetch(url, { signal: AbortSignal.timeout(30000) })); if (!r.ok) throw new Error(r.status); const h = await r.text(); if (/<title>\s*(One moment, please|Just a moment)/i.test(h)) throw new Error('the site asked for a browser check, so open the link by hand'); t = text(h); }
    catch (e) { if (n === 3) { bad++; return console.log('COULD NOT FETCH', id, e.message); } await new Promise(r => setTimeout(r, n * 6000)); } // busy sites often answer on a later try
  }
  for (const q of quotes.filter(q => q.s === id)) { const ok = t.includes(norm(q.q)); if (!ok) bad++; console.log(ok ? 'ok      ' : 'NOT FOUND', id, '|', q.q.slice(0, 60)); }
}));
console.log(`${quotes.length} quotations, ${bad} problems`);
process.exit(bad ? 1 : 0);
