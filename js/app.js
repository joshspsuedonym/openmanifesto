// OpenManifesto: pages, lessons and progress. No libraries, no network requests.
{
  const SRC = window.OM_SOURCES, C = window.OM_COURSES, F = window.OM_FAMILIES, G = window.OM_GUIDE, P = window.OM_PATHS, D = window.OM_DEBATES, EV = window.OM_EVENTS, ERAS = window.OM_ERAS, W = window.OM_WORDS, KEY = 'openmanifesto', GOAL = 20;
  const SITE = 'https://joshspsuedonym.github.io/openmanifesto/', REPO = 'https://github.com/joshspsuedonym/openmanifesto';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const svg = (d, w = 0) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" ${w ? `fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : 'fill="currentColor"'}/></svg>`;
  const I = {
    flag: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 3v26" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M9 5c6-3 10 3 17 0v13c-7 3-11-3-17 0z" fill="currentColor"/></svg>',
    flame: svg('M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.2 1-3.8 2.3-5 .2 1.6.9 2.8 2 3.4C10.6 8.4 11 5 12 2z'),
    bolt: svg('M13.5 2 4 14h6.5L9.5 22 20 9.5h-6.6z'),
    star: svg('m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z'),
    trophy: svg('M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm0 4H6v1a2 2 0 0 0 1 1.7zm10 0v2.7A2 2 0 0 0 18 8V7z'),
    path: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="5" r="2.6" fill="currentColor"/><circle cx="17" cy="12" r="2.6" fill="currentColor"/><circle cx="7" cy="19" r="2.6" fill="currentColor"/><path d="M8.5 7 15 10.5M15 13.5 8.5 17" stroke="currentColor" stroke-width="2"/></svg>',
    book: svg('M4 4.5C6.5 3.5 9.5 3.6 12 5.2c2.5-1.6 5.5-1.7 8-.7V19c-2.5-1-5.5-.9-8 .7-2.5-1.6-5.5-1.7-8-.7z'),
    lines: svg('M4 4.5h16v2.6H4zm0 4.8h10v2.6H4zm0 4.8h16v2.6H4zm0 4.8h10v2.6H4z'),
    signs: svg('M11 2h2v2h5l3 3-3 3h-5v2h6v6h-6v4h-2v-4H6l-3-3 3-3h5v-2H5V4h6z'),
    talk: svg('M3 3h13v9H8l-3.5 3v-3H3zm15 5h3v9h-1.5v3L16 17h-6v-3h8z'),
    check: svg('m5 12.5 4.5 4.5L19 7.5', 3.2), chev: svg('m7 10 5 5 5-5', 2.4), x: svg('M6 6l12 12M18 6 6 18', 2.6),
  };

  // ---- questions and checkpoints ----
  const isQ = s => s.k !== 'card' && s.k !== 'quote';
  const steps = l => l.s.map((s, i) => ({ id: l.id + i, s }));
  const qs = ls => ls.flatMap(steps).filter(x => isQ(x.s));
  const lessons = window.OM_LESSONS, all = qs(lessons), byId = new Map(all.map(x => [x.id, x]));
  const units = c => c.u.map((u, i) => ({ ...u, cp: `cp-${c.id}-${i + 1}` }));
  const lesson = id => lessons.find(l => l.id === id), courseOf = l => C.find(c => c.u.some(u => u.l.includes(l)));
  const cpUnit = id => C.flatMap(units).find(u => u.cp === id);

  // ---- progress: done = lesson or checkpoint id -> best %, miss = question ids to practise, days = date -> XP,
  // rev = question id -> [step in GAPS, date it is next due] ----
  const GAPS = [1, 3, 7, 16, 35, 90]; // days until a question comes back, longer each time it is answered right
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const emptyProgress = () => ({ done: {}, miss: [], days: {}, rev: {}, xp: 0, course: '' });
  // Keeps only what this version understands, so an old or damaged copy cannot break the app.
  function readProgress() {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); }
    catch { return emptyProgress(); }
  }
  function clean(o) {
    o = obj(o);
    return {
      done: obj(o.done), days: obj(o.days), xp: Number(o.xp) || 0,
      rev: Object.fromEntries(Object.entries(obj(o.rev)).filter(([id, r]) => byId.has(id) && Array.isArray(r) && GAPS[r[0]] && typeof r[1] === 'string')),
      miss: Array.isArray(o.miss) ? o.miss.filter(id => byId.has(id)) : [],
      course: C.some(c => c.id === o.course) ? o.course : Object.keys(obj(o.done)).length ? 'found' : '',
    };
  }
  let st = readProgress(), pending = 0, memoryOnly = false;
  // Show each change immediately. Apply only that change to the latest saved
  // progress under an exclusive lock, so two tabs can finish lessons together.
  function save(change) {
    change(st);
    if (memoryOnly) return;
    pending++;
    const write = () => {
      try {
        if (memoryOnly) return;
        const latest = readProgress();
        change(latest);
        localStorage.setItem(KEY, JSON.stringify(latest));
        if (pending === 1) st = { ...latest, course: st.course };
      } catch { memoryOnly = true; } // Storage blocked or full: keep progress for this visit.
      finally { pending--; }
    };
    try {
      if (navigator.locks) return navigator.locks.request(KEY, write).catch(write);
    } catch { /* Some browsers restrict access to locks. */ }
    write();
  }
  const selectCourse = id => save(data => { data.course = id; });
  const day = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  // Right on time moves a question one step on; wrong starts it again. Right before it is due changes nothing.
  function schedule(rev, id, ok) {
    const r = rev[id];
    if (ok && r && r[1] > day()) return;
    const n = ok && r ? Math.min(r[0] + 1, GAPS.length - 1) : 0;
    rev[id] = [n, day(-GAPS[n])];
  }
  // Longest overdue first, then questions from lessons finished before reviews existed.
  const due = () => {
    const t = day(), old = lessons.filter(l => l.id in st.done).flatMap(l => qs([l])).filter(x => !st.rev[x.id]).map(x => x.id);
    return [...Object.keys(st.rev).filter(id => st.rev[id][1] <= t).sort((a, b) => st.rev[a][1] < st.rev[b][1] ? -1 : 1), ...shuffle(old)];
  };
  const streak = () => { let n = 0, i = st.days[day()] ? 0 : 1; while (st.days[day(i)]) { n++; i++; } return n; };
  const course = () => C.find(c => c.id === st.course) || C[0];
  const paint = () => document.documentElement.style.setProperty('--cc', `light-dark(${course().c[0]}, ${course().c[1]})`);

  // ---- pages ----
  const flag = bg => `<i class="flag" style="background:${bg}"></i>`;
  const famFlag = id => flag(F[id][2] ? `linear-gradient(to bottom right,${F[id][1]} 50%,${F[id][2]} 50%)` : F[id][1]);
  const OFF = [0, 46, 72, 46, 0, -46, -72, -46];
  const PRACTICE_NOTE = 'To clear a mistake, get it right on your first try in a later session.';
  const NOTE = 'Written with AI and not reviewed by a scholar, so expect mistakes. Quotations are checked word for word against the linked texts. Your progress stays in this browser.';

  const pages = {
    learn() {
      const c = course(), us = units(c), next = us.flatMap(u => [...u.l.map(l => l.id), u.cp]).find(id => !(id in st.done));
      let n = 0;
      const node = (id, label, icon, cp) => {
        const pc = st.done[id], isDone = id in st.done, cls = pc === 100 ? 'gold' : isDone || id === next ? 'fresh' : 'open';
        return `<div class="node-wrap" style="--off:${OFF[n++ % OFF.length]}px">${id === next ? '<span class="start-tag">Start</span>' : ''}<button class="node ${cp ? 'chest' : ''} ${cls} ${id === next ? 'current' : ''}" data-go="${id}" style="--p:${(pc || 0) / 100}" aria-label="${label}${isDone ? `, best score ${pc}%` : ''}"><span class="node-face">${isDone && !cp ? I.check : icon}</span></button><span class="node-label">${label}</span></div>`;
      };
      const path = us.map((u, i) => `<section class="unit"><header class="ubar"><div><h2>${u.t}</h2><p>${u.d}</p><small>Unit ${i + 1} · ${u.l.filter(l => l.id in st.done).length} of ${u.l.length} lessons done</small></div></header><div class="nodes">${u.l.map(l => node(l.id, l.t, I.star)).join('')}${node(u.cp, 'Checkpoint', I.trophy, true)}</div></section>`).join('');
      const xp = st.days[day()] || 0, s = streak(), rv = due().length;
      const week = [6, 5, 4, 3, 2, 1, 0].map(b => { const d = new Date(); d.setDate(d.getDate() - b); return `<span class="${st.days[day(b)] ? 'on' : ''} ${b ? '' : 'today'}"><i></i>${'SMTWTFS'[d.getDay()]}</span>`; }).join('');
      return `<div class="learn"><div class="path"><h1 class="sr">${c.t}</h1>${path}<p class="path-end muted">That is the end of ${c.t}.</p></div>
        <aside class="side"><div class="card"><div class="card-h"><b>Daily goal</b><span>${xp} / ${GOAL} XP</span></div><div class="meter"><i style="width:${Math.min(100, xp / GOAL * 100)}%"></i></div><p class="extra">${xp >= GOAL ? '<span class="ok-text">Goal reached for today.</span>' : `${GOAL - xp} XP to go today`}</p></div>
        <div class="card extra"><div class="card-h"><b>${s}-day streak</b><span class="${s ? 'flame-ic' : ''}">${I.flame}</span></div><div class="week">${week}</div></div>
        <div class="card"><div class="card-h"><b>Review</b><span>${rv} due</span></div><p class="extra">Questions from finished lessons come back after a day, then at longer and longer gaps.</p><button class="btn primary wide" data-go="review" ${rv ? '' : 'disabled'}>Review</button></div>
        <div class="card"><div class="card-h"><b>Mistakes</b><span>${st.miss.length}</span></div><p class="extra">${PRACTICE_NOTE}</p><button class="btn primary wide" data-go="miss" ${st.miss.length ? '' : 'disabled'}>Practise</button></div></aside></div>`;
    },
    paths(id) {
      const p = P.find(x => x.id === id), done = x => x.l.filter(l => l in st.done).length;
      const bar = x => `<div class="meter"><i style="width:${done(x) / x.l.length * 100}%"></i></div><small class="muted">${done(x)} of ${x.l.length} lessons done</small>`;
      if (!p) return `<div class="page"><div class="page-h"><h1>Learning paths</h1><p>Short routes through the courses. Lessons you have already done count.</p></div>
        <div class="cards">${P.map(x => `<a class="card path-card" href="#paths/${x.id}"><h2>${x.t}</h2><p>${x.d}</p>${bar(x)}</a>`).join('')}</div></div>`;
      const next = p.l.find(l => !(l in st.done));
      return `<div class="page"><a class="link" href="#paths">All learning paths</a><div class="page-h"><h1>${p.t}</h1><p>${p.d}</p></div>
        <div class="path-top">${bar(p)}${next ? `<button class="btn primary" data-go="${next}">${done(p) ? 'Continue' : 'Start'}</button>` : '<p class="ok-text">You have finished this path.</p>'}</div>
        <ol class="route">${p.l.map((l, i) => { const x = lesson(l), ok = l in st.done; return `<li class="${ok ? 'done' : ''}"><span class="num">${ok ? I.check : i + 1}</span><div>${lessonLink(x)}<span class="sr">${ok ? ' (done)' : ''}</span><p>${x.d} · ${courseOf(x).t}</p></div></li>`; }).join('')}</ol></div>`;
    },
    debates(id) {
      const x = D.find(d => d.id === id);
      if (!x) return `<div class="page"><div class="page-h"><h1>Debates</h1><p>One question, four answers. Each case is put as a supporter would put it, in our words, and then gets a hard question.</p></div>
        <div class="cards">${D.map(d => `<a class="card path-card" href="#debates/${d.id}"><h2>${d.q}</h2><p>${d.d}</p></a>`).join('')}</div></div>`;
      return `<div class="page"><a class="link" href="#debates">All debates</a><div class="page-h"><h1>${x.q}</h1><p>${x.d}</p></div>
        <div class="voices">${x.v.map(([who, say, hard, ids]) => `<article class="card"><h2>${who}</h2><p>${say}</p><div class="hard"><b>The hardest question for them</b><p>${hard}</p></div>${toLessons(ids)}</article>`).join('')}</div>
        <div class="card sum"><h2>Where they really differ</h2><p>${x.s}</p></div></div>`;
    },
    timeline(i) {
      i = ERAS[i] ? +i : -1;
      const year = e => +e[0].match(/\d{4}/)[0], era = e => ERAS.findLastIndex(x => year(e) >= x[1]);
      return `<div class="page">${tabs('timeline')}<div class="page-h"><h1>Timeline</h1><p>${EV.length} moments from the lessons, in order.</p></div>
        <nav class="fams" aria-label="Period"><a href="#timeline" ${i < 0 ? 'aria-current="true"' : ''}>All</a>${ERAS.map((e, k) => `<a href="#timeline/${k}" ${k === i ? 'aria-current="true"' : ''}>${e[0]}</a>`).join('')}</nav>
        ${ERAS.map((e, k) => i < 0 || i === k ? `<section class="era"><h2>${e[0]}</h2><ol>${EV.filter(v => era(v) === k).map(([d, t, l]) => `<li><b>${d}</b><div><p>${t}</p>${lessonLink(lesson(l))}</div></li>`).join('')}</ol></section>` : '').join('')}</div>`;
    },
    words() {
      return `<div class="page">${tabs('words')}<div class="page-h"><h1>Glossary</h1><p>${W.length} words in plain English. In lessons, choose a word with a dotted line to see its meaning.</p></div>
        <dl class="words">${W.map(([w, m, l]) => `<div><dt>${w[0].toUpperCase() + w.slice(1)}</dt><dd>${m} ${lessonLink(lesson(l))}</dd></div>`).join('')}</dl></div>`;
    },
    guide(fam) {
      fam = Object.hasOwn(F, fam) ? fam : '';
      return `<div class="page">${tabs('guide')}<div class="page-h"><h1>Guide to the ideas</h1><p>${G.length} traditions in brief. Dates show roughly when each took shape.</p></div>
      <input class="search" id="find" type="search" value="${esc(query)}" placeholder="Search ideas, people or lessons" aria-label="Search the guide and lessons">
      <div class="fams"><button data-fam="" aria-pressed="${!fam}">All</button>${Object.keys(F).map(k => `<button data-fam="${k}" aria-pressed="${k === fam}">${famFlag(k)}${F[k][0]}</button>`).join('')}</div>
      <div id="list" aria-live="polite">${list(fam)}</div></div>`;
    },
    sources() {
      const used = {};
      lessons.forEach(l => l.s.forEach(s => { if (s.k === 'quote') (used[s.s] ||= []).push(s.q); }));
      return `<div class="page"><div class="page-h"><h1>Sources</h1><p>Every quotation in the lessons, with a link to the full text.</p></div><div class="srcs">${Object.keys(used).map(k => { const [who, t, y, u] = SRC[k]; return `<div class="card"><h2 style="font-size:18px">${who}</h2><p><a href="${u}" target="_blank" rel="noopener">${t}</a> (${y})</p>${used[k].map(q => `<q>${q}</q>`).join('')}</div>`; }).join('')}</div>
      <p class="foot-note">${NOTE}</p>
      <div class="backup"><button class="link" id="backup">Save a backup</button><button class="link" id="restore">Load a backup</button><button class="link" id="reset">Reset progress</button>
      <input type="file" id="restore-file" accept=".json,application/json" hidden><p class="foot-note" id="backup-msg" role="status">A backup is a small file with your scores, streak, reviews and practice list. Load it in another browser to carry on there.</p></div></div>`;
    },
  };
  // search ignores case, accents and the difference between straight and curly apostrophes
  const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'").toLowerCase();
  const inTitle = lessons.map(l => plain(`${l.t} ${l.d}`)), inText = lessons.map(l => plain(l.s.flatMap(s => [s.h, s.q, s.n, s.w, ...(s.p || []).flat(), ...(s.o || []), ...(SRC[s.s] || []).slice(0, 2)]).filter(Boolean).join(' ')));
  const lessonLink = l => `<a class="to-lesson" href="#lesson/${l.id}" data-go="${l.id}">${l.t}</a>`;
  const toLessons = ids => `<div class="to-lessons"><b>Lessons</b>${ids.split(' ').map(id => lessonLink(lesson(id))).join('')}</div>`;
  const tabs = on => `<nav class="tabs" aria-label="Guide">${[['guide', 'Ideas'], ['timeline', 'Timeline'], ['words', 'Glossary']].map(([id, t]) => `<a href="#${id}" ${id === on ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  // glossary words in lesson text: the first use on each card opens the meaning, except in the lesson that teaches the word
  const forms = new Map(W.flatMap((w, i) => w[3].split(',').filter(Boolean).map(f => [f.toLowerCase(), i])));
  const wordRe = new RegExp(`(?<![\\p{L}-])(?:${[...forms.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}-])`, 'giu');
  function gloss(texts, id) {
    const seen = new Set();
    return texts.map(t => `<p>${t.split(/(<[^>]+>)/).map((part, i) => i % 2 ? part : part.replace(wordRe, m => {
      const n = forms.get(m.toLowerCase());
      if (seen.has(n) || W[n][2] === id) return m;
      seen.add(n);
      return `<button class="term" data-term="${n}" aria-expanded="false">${m}</button>`;
    })).join('')}</p>`).join('');
  }
  const batch = 12;
  let query = '', limit = batch;
  function refreshResults() {
    $('#list').innerHTML = list($('.fams [aria-pressed=true]').dataset.fam);
  }
  function list(fam) {
    const f = plain(query.trim()), hit = G.filter(g => (!fam || g[0] === fam) && (!f || plain([F[g[0]][0], ...g.slice(1, 5)].join(' ')).includes(f)));
    const found = f.length > 1 ? [...lessons.filter((l, i) => inTitle[i].includes(f)), ...lessons.filter((l, i) => !inTitle[i].includes(f) && inText[i].includes(f))] : [];
    if (!hit.length && !found.length) return `<p class="fam">Nothing matches “${esc(query)}”.</p>`;
    const jump = hit.length && found.length ? `<button class="link" id="jump-lessons">Jump to ${found.length} matching lesson${found.length === 1 ? '' : 's'}</button>` : '';
    return jump + Object.keys(F).map(k => { const r = hit.filter(g => g[0] === k); return r.length ? `<div class="fam"><h2>${famFlag(k)}${F[k][0]}</h2><div class="cards">${r.map(g => `<article class="card"><h3>${g[1]}</h3><span class="when">${g[2]}</span><p>${g[3]}</p><p class="muted">Start with: ${g[4]}</p>${g[5] ? toLessons(g[5]) : ''}</article>`).join('')}</div></div>` : ''; }).join('')
      + (found.length ? `<div class="fam found"><h2>Lessons (${found.length})</h2><ul>${found.slice(0, limit).map(l => `<li>${lessonLink(l)}<span>${l.d} · ${courseOf(l).t}</span></li>`).join('')}</ul>${found.length > limit ? `<button class="link" id="more-lessons">Show ${Math.min(batch, found.length - limit)} more</button>` : ''}</div>` : '');
  }
  const count = c => { const l = c.u.flatMap(u => u.l); return `${c.u.length}&nbsp;units · ${l.length}&nbsp;lessons · ${qs(l).length}&nbsp;questions`; };
  function welcome() {
    document.title = 'OpenManifesto';
    $('#app').innerHTML = `<main class="welcome" id="main" tabindex="-1"><div class="wel-hero"><span class="logo">${I.flag}<span>OpenManifesto</span></span><h1>Learn what the left actually thinks</h1><p>Short lessons in the thinkers’ own words, with the strongest arguments against them. Free, offline and with no account.</p></div>
      <a class="card path-card wel-paths" href="#paths"><b>Not sure where to start?</b><p>Follow a learning path: ${P.length} short routes, such as “${P[0].t}” and “${P[1].t}”.</p></a>
      <h2 class="wel-h">Choose a course</h2><div class="wel-courses">${C.map(c => `<button class="wel-card" data-course="${c.id}" style="--cc:light-dark(${c.c[0]},${c.c[1]})">${flag(c.c[2])}<b>${c.t}</b><div>${c.d}</div><small>${count(c)}</small></button>`).join('')}</div>
      ${window.OM_PLANNED.length ? `<h2 class="wel-h">Planned, not written yet</h2><div class="wel-courses">${window.OM_PLANNED.map(([a, b]) => `<div class="wel-card soon"><b>${a}</b><small>${b}</small></div>`).join('')}</div>` : ''}<p class="foot-note">${NOTE}</p></main>`;
  }
  let first = true, shown;
  function route() {
    shown = location.hash;
    const [p, arg] = location.hash.slice(1).split('/'), linked = p === 'lesson' && lesson(arg);
    if (linked) st.course = courseOf(linked).id; // start() saves the selection
    const page = Object.hasOwn(pages, p) ? p : 'learn', c = course(), s = streak(), tab = page === 'timeline' || page === 'words' ? 'guide' : page;
    paint();
    if (p === 'courses' || (page === 'learn' && !st.course)) welcome();
    else {
      $('#app').innerHTML = `<header class="top"><div class="top-in"><a class="logo" href="#courses" aria-label="OpenManifesto, all courses">${I.flag}<span>OpenManifesto</span></a>
        <div class="course-wrap"><button class="course-btn" id="pick" aria-controls="menu" aria-expanded="false" aria-label="Course: ${c.t}. Change course">${flag(c.c[2])}<span>${c.t}</span>${I.chev}</button><div class="menu" id="menu" hidden>${C.map(x => `<button data-course="${x.id}" class="${x === c ? 'on' : ''}">${flag(x.c[2])}<span><b>${x.t}</b><small>${count(x)}</small></span></button>`).join('')}</div></div>
        <div class="stats"><span class="stat streak ${st.days[day()] ? 'on' : ''}" title="Day streak">${I.flame}<b>${s}</b></span><span class="stat xp" title="Total XP">${I.bolt}<b>${st.xp}</b></span></div></div></header>
        <div class="shell"><nav class="nav" aria-label="Main">${[['learn', 'Learn', I.path], ['paths', 'Paths', I.signs], ['debates', 'Debates', I.talk], ['guide', 'Guide', I.lines], ['sources', 'Sources', I.book]].map(([id, t, i]) => `<a href="#${id}" class="${id === tab ? 'on' : ''}" ${id === tab ? 'aria-current="page"' : ''}>${i}<span>${t}</span></a>`).join('')}</nav><main class="main" id="main" tabindex="-1">${pages[page](arg)}</main></div>`;
      document.title = page === 'learn' ? `${c.t} · OpenManifesto` : `${{ guide: 'Guide', sources: 'Sources', timeline: 'Timeline', words: 'Glossary', debates: D.find(x => x.id === arg)?.q || 'Debates', paths: P.find(x => x.id === arg)?.t || 'Learning paths' }[page]} · OpenManifesto`;
    }
    if (!first) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
    first = false;
    if (linked) start(linked.id, '#learn');
  }
  const menu = open => { const m = $('#menu'); if (m) { m.hidden = !open; $('#pick').setAttribute('aria-expanded', open); } };

  // ---- lessons ----
  let run = null;
  // from = the address to go back to; nth = which of the links to this lesson was used, so focus can return to it
  function start(id, from = run?.from ?? location.hash, nth = 0) {
    const l = lesson(id), u = cpUnit(id);
    const q = l ? steps(l) : u ? shuffle(u.l.flatMap(x => shuffle(qs([x])).slice(0, 3))) : id === 'review' ? shuffle(due().slice(0, 12).map(m => byId.get(m))) : shuffle(st.miss.map(m => byId.get(m))).slice(0, 12);
    if (!q.length) return;
    // A lesson gets its own step in the browser's history, so Back returns to the page it was opened from.
    const push = !run && location.hash !== '#lesson/' + id, pushed = push || !!run?.pushed;
    if (push) history.pushState(null, '', location.href);
    run = { id, from, nth, pushed, kind: l ? 'lesson' : u ? 'cp' : id, steps: q, i: 0, asked: q.filter(x => isQ(x.s)).length, right: 0, seen: new Set() };
    if (l) { selectCourse(courseOf(l).id); paint(); document.title = `${l.t} · OpenManifesto`; }
    setHash(l ? '#lesson/' + id : from);
    $('#sess').hidden = false; $('#app').inert = true; document.body.classList.add('in-session');
    show();
  }
  const setHash = h => history.replaceState(null, '', h || location.pathname + location.search);
  function close(moved) { // moved = the reader has already gone to another address
    if (run.pushed && !moved) { if (!run.leaving) { run.leaving = true; history.back(); } return; } // popstate closes it
    const { id, from, nth } = run; run = null;
    if (!moved) setHash(from);
    $('#sess').hidden = true; $('#sess').innerHTML = ''; $('#app').inert = false; document.body.classList.remove('in-session');
    route();
    if (run) return; // the new address opened another lesson
    const bs = $$(`#app [data-go="${id}"]`), b = bs[nth] || bs[0]; if (b && !b.disabled) { b.focus({ preventScroll: true }); if (b.matches('.node, .to-lesson')) b.scrollIntoView({ block: 'center' }); }
  }
  const tools = title => {
    // Opens the issue form in .github/ISSUE_TEMPLATE/mistake.yml with the lesson, its link and the step filled in.
    const l = lessons.find(x => x.s.includes(run.steps[run.i].s)), link = `${SITE}#lesson/${l.id}`;
    const q = new URLSearchParams({ template: 'mistake.yml', title: `Mistake in “${l.t}”`, lesson: `${l.t} (${courseOf(l).t})`, link, step: title });
    return `<div class="sx-tools"><button class="link" data-copy="${link}">Copy lesson link</button><a class="link" href="${REPO}/issues/new?${esc(q)}" target="_blank" rel="noopener">Report a mistake</a></div>`;
  };
  const frame = (title, body, foot) => {
    const pc = Math.round(run.i / run.steps.length * 100);
    $('#sess').innerHTML = `<div class="sx-top"><button class="icon-btn" data-x aria-label="Quit">${I.x}</button><div class="bar" role="progressbar" aria-label="Lesson progress" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div></div><div class="sx-main"><div class="sx-inner"><h2 class="sx-title" tabindex="-1">${title}</h2>${body}${tools(title)}</div></div><div class="sx-foot" aria-live="polite"><div class="foot-in">${foot}</div></div>`;
    $('.sx-title').focus();
  };
  const NEXT = '<button class="btn primary" data-next>Continue</button>', CHECK = '<button class="btn primary" data-check disabled>Check</button>';
  function show() {
    if (run.i >= run.steps.length) return finish();
    const { s } = run.steps[run.i], own = lessons.find(l => l.s.includes(s)).id;
    run.answered = false; run.pick = null;
    if (s.k === 'card') return frame(s.h, gloss(s.p, own), NEXT);
    if (s.k === 'quote') { const [who, t, y, u] = SRC[s.s]; return frame('In their own words', `<blockquote class="quote"><p>“${s.q}”</p><footer>${who}, <a href="${u}" target="_blank" rel="noopener">${t}</a> (${y})</footer></blockquote>${gloss([s.n], own)}`, NEXT); }
    if (s.k === 'mc') return frame(s.q, `<div class="opts">${shuffle(s.o).map((o, i) => `<button class="opt" data-o="${esc(o)}" aria-pressed="false"><kbd>${i + 1}</kbd><span>${o}</span></button>`).join('')}</div>`, CHECK);
    if (s.k === 'match') {
      run.left = s.p.length; run.slip = false;
      const a = shuffle(s.p.map((p, i) => [p[0], i])), b = shuffle(s.p.map((p, i) => [p[1], i]));
      return frame(s.q, `<p class="hint">Choose one on the left, then its partner on the right.</p><div class="opts pairs">${a.map((x, i) => `<button class="opt" data-side="0" data-m="${x[1]}" aria-pressed="false">${x[0]}</button><button class="opt" data-side="1" data-m="${b[i][1]}" aria-pressed="false">${b[i][0]}</button>`).join('')}</div>`, '');
    }
    run.put = [];
    let o = shuffle(s.o); while (o.every((x, i) => x === s.o[i])) o = shuffle(s.o);
    frame(s.q, `<p class="hint">Choose them one at a time. Choose again to take one back.</p><div class="opts">${o.map(x => `<button class="opt" data-r="${esc(x)}" aria-pressed="false"><span class="num"></span><span>${x}</span></button>`).join('')}</div>`, CHECK);
  }
  function answer(ok, msg) {
    const step = run.steps[run.i], { id } = step;
    run.answered = true;
    if (!run.seen.has(id)) { // Only the first try counts for both the score and the practice list.
      run.seen.add(id);
      if (ok) run.right++;
      save(data => {
        data.miss = data.miss.filter(x => x !== id);
        if (!ok) data.miss.push(id);
        schedule(data.rev, id, ok);
      });
    }
    if (!ok) run.steps.push(step); // try it again before the end
    const f = $('.sx-foot'); f.classList.add(ok ? 'good' : 'bad');
    f.firstElementChild.innerHTML = `<div class="fb"><b>${ok ? 'Correct' : 'Not quite'}</b><p>${msg}</p></div>${NEXT}`;
    $('[data-next]', f).focus();
  }
  function finish() {
    const pc = Math.round(run.right / run.asked * 100), xp = run.right + (run.kind === 'cp' ? 10 : 5), had = streak();
    const { id, kind } = run, today = day();
    save(data => {
      if (kind === 'lesson' || kind === 'cp') data.done[id] = Math.max(data.done[id] || 0, pc);
      data.xp += xp;
      data.days[today] = (data.days[today] || 0) + xp;
    });
    const s = streak(), [page, arg] = run.from.slice(1).split('/'), way = page === 'paths' && P.find(x => x.id === arg);
    const ids = way ? way.l : units(course()).flatMap(u => [...u.l.map(l => l.id), u.cp]), at = ids.indexOf(id), nx = at >= 0 && ids[at + 1];
    $('#sess').innerHTML = `<div class="end"><div class="end-in"><div class="end-art">${I.trophy}</div><h2 tabindex="-1">${run.kind === 'cp' ? 'Checkpoint complete!' : run.kind === 'miss' ? 'Practice complete!' : run.kind === 'review' ? 'Review complete!' : 'Lesson complete!'}</h2>${s > had ? `<p class="streak-up">${I.flame}<span>${s}-day streak</span></p>` : ''}
      <div class="stats3"><div><small>XP</small><b>${xp}</b></div><div><small>Right first time</small><b>${pc}%</b></div><div><small>To practise</small><b>${st.miss.length}</b></div></div>
      ${pc < 100 && st.miss.length ? `<p class="muted">${PRACTICE_NOTE}</p>` : ''}
      <div class="end-btns">${nx ? `<button class="btn primary" data-go="${nx}">Next: ${lesson(nx)?.t || 'Checkpoint'}</button>` : ''}<button class="btn ghost" data-x>${{ guide: 'Back to the guide', timeline: 'Back to the timeline', words: 'Back to the glossary', debates: 'Back to the debate' }[page] || (way ? 'Back to the learning path' : 'Back to the path')}</button></div></div></div>`;
    $('.end h2').focus();
  }
  function pickMatch(b) {
    if (run.pick && run.pick.dataset.side !== b.dataset.side) {
      const a = run.pick; run.pick = null; a.classList.remove('sel'); a.setAttribute('aria-pressed', 'false');
      if (a.dataset.m === b.dataset.m) {
        [a, b].forEach(x => { x.disabled = true; x.classList.add('right'); });
        if (!--run.left) answer(!run.slip, run.slip ? 'All matched, but with a slip. It will come round again.' : 'All matched.');
      } else { run.slip = true; [a, b].forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong'), 700); }); }
      return;
    }
    sel(b);
  }
  const sel = b => { $$('.opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); }); run.pick = b; };
  function check() {
    const { s } = run.steps[run.i];
    if (s.k === 'mc') {
      const ok = run.pick.dataset.o === s.o[0];
      if (!ok) run.pick.classList.add('wrong');
      $$('.opt').forEach(x => { x.disabled = true; x.classList.remove('sel'); if (x.dataset.o === s.o[0]) x.classList.add('right'); });
      return answer(ok, s.w);
    }
    $$('.opt').forEach(x => { const n = s.o.indexOf(x.dataset.r); x.disabled = true; x.classList.remove('sel'); x.classList.add(run.put[n] === x.dataset.r ? 'right' : 'wrong'); $('.num', x).textContent = n + 1; });
    answer(run.put.every((x, i) => x === s.o[i]), s.w);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button, a[data-go]');
    if (!b || b.id !== 'pick') menu(false);
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (b.matches('a')) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); } // a new tab still works
    if (b.id === 'pick') { menu($('#menu').hidden); if (!$('#menu').hidden) $('#menu button.on').focus(); return; }
    if ('course' in d) { selectCourse(d.course); if (['', '#learn'].includes(location.hash)) route(); else location.hash = 'learn'; return; }
    if ('go' in d) return start(d.go, undefined, run ? 0 : $$(`#app [data-go="${d.go}"]`).indexOf(b));
    if (b.id === 'jump-lessons') return $('.found a').focus();
    if (b.id === 'more-lessons') {
      const next = limit;
      limit += batch;
      refreshResults();
      $$('.found a')[next].focus();
      return;
    }
    if ('fam' in d) { $$('.fams button').forEach(x => x.setAttribute('aria-pressed', x === b)); limit = batch; refreshResults(); history.replaceState(null, '', '#guide' + (d.fam ? '/' + d.fam : '')); shown = location.hash; return; }
    if (b.id === 'backup') return backup();
    if (b.id === 'restore') return $('#restore-file').click();
    if (b.id === 'reset') { if (confirm('Delete your scores, streak, reviews and practice list on this device?')) { const course = st.course; save(data => Object.assign(data, emptyProgress(), { course })); route(); } return; }
    if (!run) return;
    if ('x' in d) return close();
    if ('term' in d) {
      const p = b.closest('p'), open = b.getAttribute('aria-expanded') === 'true';
      $$('#sess .def').forEach(x => x.remove()); $$('#sess .term').forEach(x => x.setAttribute('aria-expanded', false));
      if (!open) { const [w, m] = W[d.term]; b.setAttribute('aria-expanded', true); p.insertAdjacentHTML('afterend', `<p class="def" role="status"><b>${w[0].toUpperCase() + w.slice(1)}:</b> ${m}</p>`); }
      return;
    }
    if ('copy' in d) { const say = t => { b.textContent = t; }; navigator.clipboard ? navigator.clipboard.writeText(d.copy).then(() => say('Link copied'), () => say('Could not copy')) : say('Could not copy'); return; }
    if ('next' in d) { run.i++; return show(); }
    if (run.answered) return;
    run.clicked = e.detail ? b : null; // null when the keyboard pressed the button
    if ('o' in d) { sel(b); $('[data-check]').disabled = false; return; }
    if ('m' in d) return pickMatch(b);
    if ('r' in d) {
      run.put = run.put.includes(d.r) ? run.put.filter(x => x !== d.r) : [...run.put, d.r];
      $$('.opt').forEach(x => { const n = run.put.indexOf(x.dataset.r); x.classList.toggle('sel', n >= 0); x.setAttribute('aria-pressed', n >= 0); $('.num', x).textContent = n >= 0 ? n + 1 : ''; });
      $('[data-check]').disabled = run.put.length < run.steps[run.i].s.o.length; return;
    }
    if ('check' in d) check();
  });
  // ---- backups: a file the reader keeps. Nothing is sent anywhere. ----
  function backup() {
    // Read the saved copy, because another tab may have saved progress this tab has not heard about yet.
    const src = memoryOnly || pending ? st : { ...readProgress(), course: st.course };
    const a = document.createElement('a'), { done, miss, days, rev, xp, course } = src;
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: KEY, saved: day(), progress: { done, miss, days, rev, xp, course } }, null, 1)], { type: 'application/json' }));
    a.download = `openmanifesto-progress-${day()}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    $('#backup-msg').textContent = `Saved ${a.download}. Keep it somewhere safe, such as your files or a cloud drive.`;
  }
  async function restore(file) {
    const say = t => { const m = $('#backup-msg'); if (m) m.textContent = t; };
    let o;
    try { o = obj(JSON.parse(await file.text())); } catch { o = {}; }
    if (o.app !== KEY || !o.progress) return say('That file is not an OpenManifesto backup, so nothing changed.');
    const got = clean(o.progress), n = Object.keys(got.done).length;
    if (!confirm(`Replace the progress on this device with the backup from ${String(o.saved || 'an unknown date').slice(0, 10)}? It has ${n} finished lessons and ${got.xp} XP.`)) return say('Nothing changed.');
    save(data => Object.assign(data, got, { course: got.course || data.course }));
    route();
    say(`Loaded the backup: ${n} finished lessons and ${got.xp} XP.`);
  }
  document.addEventListener('change', e => { if (e.target.id === 'restore-file' && e.target.files[0]) { restore(e.target.files[0]); e.target.value = ''; } });
  document.addEventListener('input', e => { if (e.target.id === 'find') { query = e.target.value; limit = batch; refreshResults(); } });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.course-wrap') && $('#menu') && !$('#menu').hidden) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (!run) {
      if (!$('#menu') || $('#menu').hidden) return;
      if (e.key === 'Escape') { menu(false); $('#pick').focus(); return; }
      const items = $$('#menu button'), i = items.indexOf(e.target);
      if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
      const index = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
      if (typeof index === 'number') {
        e.preventDefault();
        items.at(index % items.length).focus();
      }
      return;
    }
    if (e.key === 'Escape') return close();
    if (/^[1-3]$/.test(e.key) && !run.answered && !e.metaKey && !e.ctrlKey && !e.altKey) return $$('#sess [data-o]')[e.key - 1]?.click();
    // Enter checks the answer, also right after a mouse click on it. On any other focused button it presses that button.
    const on = e.target.closest('a, button');
    if (e.key === 'Enter' && (!on || on === run.clicked)) { const b = $('[data-check]:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } return; }
    if (e.key === 'Tab') { // keep focus inside the lesson
      const f = $$('#sess button:not(:disabled), #sess a'), a = document.activeElement;
      if (e.shiftKey ? a === f[0] || a.tagName === 'H2' : a === f.at(-1)) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); }
    }
  });
  // Keep the current course, search and lesson local to this tab.
  addEventListener('storage', e => {
    if (memoryOnly || pending || (e.key !== KEY && e.key !== null)) return;
    const latest = readProgress();
    latest.course = st.course;
    if (JSON.stringify(latest) === JSON.stringify(st)) return;
    st = latest;
    if (run || !$('.stats')) return;
    $('.stat.xp b').textContent = st.xp;
    $('.stat.streak b').textContent = streak();
    $('.stat.streak').classList.toggle('on', !!st.days[day()]);
    if ($('.learn')) {
      const id = document.activeElement.dataset.go;
      $('#main').innerHTML = pages.learn();
      if (id) $(`#main [data-go="${id}"]`)?.focus({ preventScroll: true });
    }
  });
  addEventListener('popstate', () => {
    if (!run?.pushed) return;
    if (location.hash !== run.from) { query = ''; limit = batch; }
    close(true);
  });
  addEventListener('hashchange', () => { if (!run && location.hash === shown) return; query = ''; limit = batch; if (run) close(true); else route(); });
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
