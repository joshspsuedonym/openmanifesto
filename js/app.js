// OpenManifesto: pages, lessons and progress. No libraries, no network requests.
{
  const S = window.OM_SOURCES, L = window.OM_LESSONS, F = window.OM_FAMILIES, G = window.OM_GUIDE, KEY = 'openmanifesto';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const isQ = s => s.k !== 'card' && s.k !== 'quote';
  const all = L.flatMap(l => l.s.map((s, i) => ({ id: l.id + i, s }))).filter(x => isQ(x.s));

  // progress: done = lesson id -> best score in %, miss = ids of questions to practise
  let st = { done: {}, miss: [] };
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && typeof o === 'object') st = { done: o.done && typeof o.done === 'object' ? o.done : {}, miss: Array.isArray(o.miss) ? o.miss.filter(id => all.some(x => x.id === id)) : [] };
  } catch { /* storage blocked or damaged: start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* progress lasts for this visit */ } };

  const flag = id => { const [, a, b] = F[id]; return `<i class="fl" style="background:${b ? `linear-gradient(to bottom right,${a} 50%,${b} 50%)` : a}"></i>`; };
  const nextLesson = () => L.find(l => !(l.id in st.done));

  function flags() {
    const at = [['marx', 20, 88, 150], ['anar', 196, 40, 150], ['synd', 372, 96, 150], ['reform', 92, 208, 158], ['early', 282, 176, 158], ['lib', 440, 226, 150], ['eco', 14, 326, 158], ['acc', 226, 312, 166]];
    return `<svg class="flags" viewBox="0 0 610 450" role="group" aria-label="Eight families of ideas. Choose a flag to open its guide.">${at.map(([id, x, y, w]) => {
      const [name, a, b] = F[id], lines = name.split(/ (?=and )/), h = 88, p = `M${x} ${y}c${w * .3}-22 ${w * .55} 22 ${w} 0v${h}c${-w * .45} 22-${w * .7}-22-${w} 0z`;
      return `<a href="#guide/${id}" aria-label="${name}"><path d="M${x} ${y - 10}V460" stroke="#5e070b" stroke-width="7" stroke-linecap="round"/><path d="${p}" fill="${a === '#c4161c' ? '#ef3b36' : a}"/><clipPath id="c${id}"><path d="${p}"/></clipPath>${b ? `<path clip-path="url(#c${id})" d="M${x} ${y + h + 20}L${x + w} ${y - 20}V${y + h + 30}H${x}z" fill="${b}"/>` : ''}<path clip-path="url(#c${id})" d="M${x + w * .3} ${y - 25}q${w * .1} 60 0 ${h + 50}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="16"/><text ${id === 'early' ? 'style="fill:#17120f"' : ''}>${lines.map((t, i) => `<tspan x="${x + 11}" y="${y + 51 + (i - (lines.length - 1) / 2) * 21}">${t}</tspan>`).join('')}</text></a>`;
    }).join('')}</svg>`;
  }

  const pages = {
    learn() {
      const n = nextLesson(), started = Object.keys(st.done).length;
      return `<div class="hero"><div class="wrap"><div class="say"><h1>Learn what the left actually thinks</h1><p>Short lessons on Marxism, anarchism, accelerationism and many more, in the thinkers’ own words, with the arguments against them.</p>
      <button class="btn white" data-go="${n ? n.id : 'test'}">${n ? (started ? 'Continue: ' + n.t : 'Start the first lesson') : 'Take the unit test'}</button></div>${flags()}</div></div>
      <section class="part"><div class="wrap"><h2>Foundations</h2><p class="mute">Eight lessons of a few minutes each. Take them in any order.</p>
      <ol class="path">${L.map((l, i) => `<li><button data-go="${l.id}" class="${l.id in st.done ? 'done' : l === n ? 'next' : ''}"><span class="n">${i + 1}</span><span><h3>${l.t}</h3><span class="mute">${l.d}</span></span><span class="sc">${l.id in st.done ? st.done[l.id] + '%' : ''}</span></button></li>`).join('')}</ol>
      <div class="rowbtn"><button class="btn" data-go="test">Unit test${'test' in st.done ? ` (best ${st.done.test}%)` : ''}</button><button class="btn plain" data-go="miss" ${st.miss.length ? '' : 'disabled'}>Practise mistakes (${st.miss.length})</button></div></div></section>
      <section class="part planned"><div class="wrap"><h2>Planned courses</h2><p class="mute">These are not written yet. The guide already has a short entry on each tradition.</p><dl>${window.OM_PLANNED.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>`;
    },
    guide(fam) {
      fam = Object.hasOwn(F, fam) ? fam : '';
      return `<section class="part"><div class="wrap"><h1>Guide to the ideas</h1><p class="mute">${G.length} traditions in brief. Dates show roughly when each took shape.</p>
      <label><span class="small" hidden>Search</span><input class="search" id="find" type="search" placeholder="Search names, ideas or people" aria-label="Search the guide"></label>
      <div class="chips"><button data-fam="" aria-pressed="${!fam}">All</button>${Object.keys(F).map(k => `<button data-fam="${k}" aria-pressed="${k === fam}">${flag(k)}${F[k][0]}</button>`).join('')}</div>
      <div id="list" aria-live="polite">${list(fam, '')}</div></div></section>`;
    },
    sources() {
      const used = {};
      L.forEach(l => l.s.forEach(s => { if (s.k === 'quote') (used[s.s] ||= []).push(s.q); }));
      return `<section class="part"><div class="wrap"><h1>Sources</h1><p class="mute">Every quotation in the lessons, with a link to the full text.</p><ul class="srcs">${Object.keys(used).map(k => { const [who, t, y, u] = S[k]; return `<li><h3>${who}</h3><p><a href="${u}" target="_blank" rel="noopener">${t}</a> (${y})</p>${used[k].map(q => `<q>${q}</q>`).join('')}</li>`; }).join('')}</ul></div></section>`;
    },
  };
  function list(fam, find) {
    const f = find.trim().toLowerCase(), hit = G.filter(g => (!fam || g[0] === fam) && (!f || [F[g[0]][0], ...g.slice(1)].join(' ').toLowerCase().includes(f)));
    if (!hit.length) return `<p class="fam">Nothing matches “${esc(find)}”.</p>`;
    return Object.keys(F).map(k => { const r = hit.filter(g => g[0] === k); return r.length ? `<div class="fam"><h2>${flag(k)}${F[k][0]}</h2><div class="ideas">${r.map(g => `<article><h3>${g[1]}<span>${g[2]}</span></h3><p>${g[3]}</p><p class="small mute">Start with: ${g[4]}</p></article>`).join('')}</div></div>` : ''; }).join('');
  }
  let first = true;
  function route() {
    const [p, arg] = location.hash.slice(1).split('/'), page = Object.hasOwn(pages, p) ? p : 'learn';
    $('#main').innerHTML = pages[page](arg);
    $$('nav a').forEach(a => a.getAttribute('href') === '#' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = page === 'learn' ? 'OpenManifesto' : `${page === 'guide' ? 'Guide' : 'Sources'} · OpenManifesto`;
    if (!first) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
    first = false;
  }

  // ---- lessons ----
  let run = null;
  function start(id) {
    const l = L.find(x => x.id === id);
    let steps;
    if (l) steps = l.s.map((s, i) => ({ id: id + i, s }));
    else if (id === 'test') steps = shuffle(L.flatMap(x => shuffle(all.filter(q => q.id.startsWith(x.id))).slice(0, 2)));
    else steps = shuffle(all.filter(q => st.miss.includes(q.id))).slice(0, 12);
    if (!steps.length) return;
    run = { id, steps, i: 0, total: steps.length, asked: steps.filter(x => isQ(x.s)).length, right: 0, seen: new Set(), from: document.activeElement?.dataset?.go };
    $('#session').hidden = false; $('#page').inert = true; document.body.classList.add('busy');
    show();
  }
  function close() {
    const from = run?.from; run = null;
    $('#session').hidden = true; $('#session').innerHTML = ''; $('#page').inert = false; document.body.classList.remove('busy');
    route(); $(`[data-go="${from}"]`)?.focus();
  }
  const frame = (body, foot) => {
    $('#session').innerHTML = `<div class="bar"><button data-x aria-label="Close lesson">×</button><div class="meter" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(run.i / run.steps.length * 100)}"><i style="width:${run.i / run.steps.length * 100}%"></i></div></div><div class="step"><div>${body}</div></div><div class="foot" aria-live="polite"><div>${foot}</div></div>`;
    $('#session h2')?.focus();
  };
  const NEXT = '<button class="btn" data-next>Continue</button>', H = t => `<h2 tabindex="-1">${t}</h2>`;
  function show() {
    if (run.i >= run.steps.length) return finish();
    const { s } = run.steps[run.i];
    run.answered = false;
    if (s.k === 'card') return frame(H(s.h) + s.p.map(p => `<p>${p}</p>`).join(''), NEXT);
    if (s.k === 'quote') { const [who, t, y, u] = S[s.s]; return frame(`${H('In their own words')}<br><blockquote><p>“${s.q}”</p><footer>${who}, <a href="${u}" target="_blank" rel="noopener">${t}</a> (${y})</footer></blockquote><br><p>${s.n}</p>`, NEXT); }
    if (s.k === 'mc') return frame(`${H(s.q)}<div class="opts">${shuffle(s.o).map(o => `<button class="opt" data-o="${esc(o)}">${o}</button>`).join('')}</div>`, '');
    if (s.k === 'match') {
      run.left = s.p.length; run.slip = false; run.pick = null;
      const a = shuffle(s.p.map((p, i) => [p[0], i])), b = shuffle(s.p.map((p, i) => [p[1], i]));
      return frame(`${H(s.q)}<p class="mute small">Choose one on the left, then its partner on the right.</p><div class="opts pairs">${a.map((x, i) => `<button class="opt" data-side="0" data-m="${x[1]}" aria-pressed="false">${x[0]}</button><button class="opt" data-side="1" data-m="${b[i][1]}" aria-pressed="false">${b[i][0]}</button>`).join('')}</div>`, '');
    }
    run.put = [];
    let o = shuffle(s.o); while (o.every((x, i) => x === s.o[i])) o = shuffle(s.o);
    frame(`${H(s.q)}<p class="mute small">Choose them one at a time. Choose again to take one back.</p><div class="opts">${o.map(x => `<button class="opt" data-r="${esc(x)}" aria-pressed="false"><span class="num"></span>${x}</button>`).join('')}</div>`, '<button class="btn" data-check disabled>Check</button>');
  }
  function answer(ok, msg) {
    const { id } = run.steps[run.i];
    run.answered = true;
    if (!run.seen.has(id)) { // only the first try counts towards the score
      run.seen.add(id);
      if (ok) run.right++;
      else run.steps.push(run.steps[run.i]);
    } else if (!ok) run.steps.push(run.steps[run.i]);
    st.miss = st.miss.filter(x => x !== id);
    if (!ok || (run.id !== 'miss' && run.steps.slice(0, run.i).some(x => x.id === id))) st.miss.push(id); // missed in this lesson: keep for practice
    save();
    const f = $('#session .foot'); f.classList.add(ok ? 'good' : 'bad');
    f.firstElementChild.innerHTML = `<div class="why"><b>${ok ? 'Correct' : 'Not quite'}</b>${msg || ''}</div>${NEXT}`;
    $('[data-next]', f).focus();
  }
  function finish() {
    const pc = run.asked ? Math.round(run.right / run.asked * 100) : 100, l = L.find(x => x.id === run.id);
    if (run.id !== 'miss') { st.done[run.id] = Math.max(st.done[run.id] || 0, pc); save(); }
    const nx = l && L[L.indexOf(l) + 1];
    frame(`<div class="end">${H(run.id === 'miss' ? 'Practice finished' : run.id === 'test' ? 'Unit test finished' : 'Lesson finished')}<div class="big">${pc}%</div><p>${run.right} of ${run.asked} right first time.${st.miss.length ? ` ${st.miss.length} to practise later.` : ''}</p></div>`,
      `<button class="btn plain" data-x>Back to lessons</button>${nx ? `<button class="btn" data-go="${nx.id}">Next: ${nx.t}</button>` : ''}`);
  }
  function pickMatch(b) {
    if (run.pick && run.pick.dataset.side !== b.dataset.side) {
      const a = run.pick; run.pick = null; a.setAttribute('aria-pressed', 'false');
      if (a.dataset.m === b.dataset.m) {
        [a, b].forEach(x => { x.disabled = true; x.classList.add('good'); });
        if (!--run.left) answer(!run.slip, run.slip ? 'All matched, but with a slip. It will come round again.' : 'All matched.');
      } else { run.slip = true; [a, b].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 700); }); }
      return;
    }
    $$('.pairs .opt').forEach(x => x.setAttribute('aria-pressed', x === b));
    run.pick = b;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const d = b.dataset;
    if ('go' in d) return start(d.go);
    if ('fam' in d) { $$('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#list').innerHTML = list(d.fam, $('#find').value); history.replaceState(null, '', '#guide' + (d.fam ? '/' + d.fam : '')); return; }
    if (b.id === 'reset') { if (confirm('Delete your scores and practice list on this device?')) { st = { done: {}, miss: [] }; save(); route(); } return; }
    if (!run) return;
    if ('x' in d) return close();
    if ('next' in d) { run.i++; return show(); }
    if (run.answered) return;
    const { s } = run.steps[run.i];
    if ('o' in d) { const ok = d.o === s.o[0]; $$('.opt').forEach(x => { x.disabled = true; if (x.dataset.o === s.o[0]) x.classList.add('good'); }); if (!ok) b.classList.add('bad'); return answer(ok, s.w); }
    if ('m' in d) return pickMatch(b);
    if ('r' in d) {
      run.put = run.put.includes(d.r) ? run.put.filter(x => x !== d.r) : [...run.put, d.r];
      $$('.opt').forEach(x => { const n = run.put.indexOf(x.dataset.r); x.setAttribute('aria-pressed', n >= 0); $('.num', x).textContent = n >= 0 ? n + 1 : ''; });
      $('[data-check]').disabled = run.put.length < s.o.length; return;
    }
    if ('check' in d) { $$('.opt').forEach(x => { x.disabled = true; const n = s.o.indexOf(x.dataset.r); x.classList.add(run.put[n] === x.dataset.r ? 'good' : 'bad'); $('.num', x).textContent = n + 1; }); return answer(run.put.every((x, i) => x === s.o[i]), s.w); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'find') $('#list').innerHTML = list($('.chips [aria-pressed=true]').dataset.fam, e.target.value); });
  document.addEventListener('keydown', e => {
    if (!run) return;
    if (e.key === 'Escape') return close();
    if (e.key === 'Tab') { // keep focus inside the lesson
      const f = $$('#session button:not(:disabled), #session a'), a = document.activeElement;
      if (e.shiftKey ? a === f[0] || a.tagName === 'H2' : a === f.at(-1)) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); }
    }
  });
  addEventListener('hashchange', () => { if (run) { run = null; close(); } else route(); });
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
