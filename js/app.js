(function () {
  const $ = s => document.querySelector(s), app = $('#app'), KEY = SITE.key, EXAMS = SITE.exams, LET = 'ABCD';
  const byId = Object.fromEntries(TOPICS.map(t => [t.id, t])), area = Object.fromEntries(SITE.areas.map(a => [a.id, a]));
  const ART = typeof ARTICLES !== 'undefined' ? ARTICLES : [], artById = Object.fromEntries(ART.map(x => [x.id, x])), artOf = ar => ART.find(x => x.area === ar);
  const h2s = x => x.toc.filter(e => e[2] === 2);
  // Link from a topic to its section of the notes: SITE.refs maps topic id → section number such as '1.2' or 'A.3'
  const noteLink = t => { const x = artOf(t.area), r = (SITE.refs || {})[t.id]; if (!x) return null; const id = r ? 's' + r.replace('.', '-') : null, h = id && x.toc.find(e => e[0] === id); return { href: `#/notes/${x.id}${h ? '/' + id : ''}`, label: h ? h[1] : x.title }; };
  const P = SITE.pick, mockById = Object.fromEntries(SITE.mocks.map(m => [m.id, m]));
  const fresh = () => ({ exam: EXAMS[0], pick: P ? P.def.slice() : [], stats: {}, done: {}, log: {}, wrong: {}, seen: {}, mocks: [], live: null, read: {} });
  let S = fresh(), timer = null, onKey = null, cleanup = null;
  try { S = clean(JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  // Accept only expected shapes, so a pasted backup cannot inject markup.
  function clean(o) {
    const r = fresh(), n = x => Math.max(0, Number(x) || 0), day = d => /^\d{4}-\d\d-\d\d$/.test(d), ob = x => Object.entries(x && typeof x === 'object' ? x : {});
    const ans = v => v === null || v === undefined ? null : [0, 1, 2, 3].includes(v) ? v : Array.isArray(v) ? (v = [...new Set(v.filter(x => [0, 1, 2, 3].includes(x)))].sort(), v.length ? v : null) : typeof v === 'string' && /^-?[\d.,]{0,20}$/.test(v) ? v : null;
    if (EXAMS.includes(o.exam)) r.exam = o.exam;
    if (P && Array.isArray(o.pick)) { const k = [...new Set(o.pick.filter(x => P.from.includes(x)))]; if (k.length === P.n) r.pick = k; }
    ob(o.stats).forEach(([k, v]) => { if (byId[k] && v) r.stats[k] = { n: n(v.n), c: n(v.c), t: n(v.t) }; });
    ob(o.done).forEach(([k, v]) => { if (byId[k] && day(v)) r.done[k] = v; });
    ob(o.log).forEach(([k, v]) => { if (day(k) && Array.isArray(v)) r.log[k] = v.filter(x => /^[a-z0-9:-]+$/.test(x)); });
    ob(o.wrong).forEach(([k, v]) => { if (Gen.T[k] && v && day(v.due)) r.wrong[k] = { s: n(v.s), b: Math.min(2, n(v.b)), due: v.due }; });
    ob(o.seen).forEach(([k, v]) => { if (Gen.T[k]) r.seen[k] = n(v); });
    ob(o.read).forEach(([k, v]) => { const x = artById[k]; if (x && Array.isArray(v)) r.read[k] = [...new Set(v.filter(id => x.toc.some(e => e[0] === id)))]; });
    if (Array.isArray(o.mocks)) r.mocks = o.mocks.filter(m => m && day(m.d)).map(m => ({ d: m.d, id: mockById[m.id] ? m.id : SITE.mocks[0].id, s: Number(m.s) || 0, x: n(m.x), c: n(m.c), a: n(m.a) }));
    const l = o.live; if (l && mockById[l.id] && Array.isArray(l.q) && l.q.length && l.q.every(x => Array.isArray(x) && Gen.T[x[0]])) r.live = { id: l.id, q: l.q.map(x => [x[0], n(x[1])]), a: l.q.map((_, i) => ans(l.a && l.a[i])), mk: l.q.map((_, i) => !!(l.mk && l.mk[i])), end: n(l.end), i: Math.min(n(l.i), l.q.length - 1) };
    return r;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => iso(new Date()), at = s => new Date(s + 'T12:00:00'), plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); }, gap = (a, b) => Math.round((at(b) - at(a)) / 864e5);
  const nice = s => at(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const logged = (d, k) => (S.log[d] || []).includes(k), log = k => { const d = today(); if (!logged(d, k)) (S.log[d] = S.log[d] || []).push(k); };
  const due = () => Object.keys(S.wrong).filter(k => S.wrong[k].due <= today() && act().some(t => t.id === Gen.T[k].t));
  const acc = t => S.stats[t] && S.stats[t].n ? S.stats[t].c / S.stats[t].n : null;
  const pct = x => x === null ? '–' : Math.round(x * 100) + '%';
  const areasOn = () => SITE.areas.filter(a => !P || P.fixed.includes(a.id) || S.pick.includes(a.id));
  const act = () => TOPICS.filter(t => areasOn().some(a => a.id === t.area));
  const weak = () => act().filter(t => acc(t.id) !== null).sort((a, b) => acc(a.id) - acc(b.id)).slice(0, 4).map(t => t.id);
  const parts = m => typeof m.parts === 'function' ? m.parts(S) : m.parts;
  const mockInfo = m => { const p = parts(m); return { n: p.reduce((s, x) => s + x[2], 0), x: p.reduce((s, x) => s + x[1] * x[2], 0) }; };
  const mockOn = m => !m.area || areasOn().some(a => a.id === m.area);
  const streak = () => { let n = 0, d = today(); if (!(S.log[d] || []).length) d = plus(d, -1); while ((S.log[d] || []).length) { n++; d = plus(d, -1); } return n; };
  const ring = (f, label) => { const r = 26, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="ring-bg"/><circle cx="32" cy="32" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, f))}"/><text x="32" y="37" text-anchor="middle">${label}</text></svg>`; };
  const toast = msg => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); };
  // Previous-year questions: grouped by paper ("GATE DA 2024"), ordered by question number
  const PYQ = Object.keys(Gen.T).filter(k => Gen.T[k].pyq).map(k => { const src = Gen.T[k].pyq, paper = src.split(' · ')[0], qn = +(src.match(/Q\.(\d+)$/) || [0, 0])[1]; return { id: k, src, paper, qn, t: Gen.T[k].t, m: Gen.T[k].m }; });
  const papers = () => { const g = {}; PYQ.filter(x => act().some(t => t.id === x.t)).forEach(x => (g[x.paper] = g[x.paper] || []).push(x)); return Object.entries(g).map(([name, xs]) => ({ name, slug: name.toLowerCase().replace(/^gate\s*/, '').replace(/[^a-z0-9]+/g, '-'), year: +(name.match(/\d{4}/) || [0])[0], xs: xs.sort((a, b) => a.qn - b.qn) })).sort((a, b) => b.year - a.year || a.name.localeCompare(b.name)); };
  const pyqOf = tid => PYQ.filter(x => x.t === tid).sort((a, b) => a.src.localeCompare(b.src));
  const readFrac = x => { const n = h2s(x).length; return n ? (S.read[x.id] || []).filter(id => h2s(x).some(e => e[0] === id)).length / n : 0; };

  /* Plan: unfinished topics are spread over the first 55% of the days left, then mocks and revision. Recomputed daily. */
  function plan() {
    const t0 = today(), left = gap(t0, S.exam), out = []; if (left <= 0) return out;
    const pend = act().filter(t => !S.done[t.id] || S.done[t.id] === t0), LD = Math.max(1, Math.floor(left * .55)), per = Math.max(1, Math.ceil(pend.length / LD));
    pend.sort((a, b) => (S.done[b.id] === t0) - (S.done[a.id] === t0));
    let c = 0; for (let i = 0; i < left; i++) {
      const T = [], d = plus(t0, i), k = at(d).getDay();
      if (i === left - 1) { T.push(['read', 'Reread the notes for your weakest topics', '#/notes'], ['mistakes', 'Clear your mistakes list', '#/mistakes']); out.push({ d, T }); break; }
      if (pend.length) { for (let j = 0; j < per && pend.length; j++) { const t = pend.shift(); T.push(['topic:' + t.id, t.name, '#/topic/' + t.id]); } if (k === 0) T.push(['mock', 'Section test or full mock', '#/mock']); }
      else { const z = c++ % 3; T.push(z === 1 ? ['weak', 'Weak-topic practice', '#/practice/weak'] : ['mock', 'Full subject mock', '#/mock'], ['mixed', 'Mixed practice', '#/practice/mixed']); }
      out.push({ d, T });
    }
    return out;
  }

  const V = {
    '': () => {
      const p = plan(), left = gap(today(), S.exam), n = due().length, A = act(), cov = A.filter(t => S.done[t.id]).length;
      const tot = A.reduce((a, t) => { const x = S.stats[t.id]; return x ? [a[0] + x.n, a[1] + x.c] : a; }, [0, 0]), st = streak();
      const stats = `<div class="stats">
        <div class="stat"><span class="big">${Math.max(0, left)}</span><span class="mut">day${left === 1 ? '' : 's'} to the exam</span></div>
        <a class="stat" href="#/topics">${ring(A.length ? cov / A.length : 0, Math.round(A.length ? cov / A.length * 100 : 0) + '%')}<span class="mut">${cov} of ${A.length} topics</span></a>
        <a class="stat" href="#/progress"><span class="big">${tot[0] ? pct(tot[1] / tot[0]) : '–'}</span><span class="mut">${tot[0] ? `correct of ${tot[0]}` : 'no answers yet'}</span></a>
        <a class="stat ${n ? 'warn' : ''}" href="#/mistakes"><span class="big">${n}</span><span class="mut">mistake${n === 1 ? '' : 's'} due</span></a>
        <div class="stat"><span class="big">${st}${st ? ' 🔥' : ''}</span><span class="mut">day streak</span></div></div>`;
      if (!p.length) return html(`<h1>${left === 0 ? 'Exam day. Good luck.' : 'This exam date has passed.'}</h1>${stats}<p>Topic practice and mocks remain open.</p>${examPick()}${pickBox()}`, bindSet);
      const T = p[0].T.slice(); if (n || logged(today(), 'mistakes')) if (!T.some(x => x[0] === 'mistakes')) T.push(['mistakes', `Redo ${n || ''} due mistake${n === 1 ? '' : 's'}`, '#/mistakes']);
      const ok = x => x[0] === 'mistakes' ? !n && logged(today(), 'mistakes') : x[0] === 'read' ? false : logged(today(), x[0]);
      const nx = T.find(x => !ok(x)), wk = p.slice(1, 8), doneN = T.filter(ok).length;
      html(`<h1>${greet()}</h1><p class="mut">Miss a day and the plan spreads the work over the days left.</p>${stats}
      ${S.live ? '<p class="card row sp"><span>You have a mock in progress.</span><a class="btn pri" href="#/mock">Resume mock</a></p>' : ''}
      <h2 class="row sp"><span>Today, ${nice(today())}</span><span class="mut small">${doneN}/${T.length} done</span></h2><div class="bar"><i style="width:${T.length ? doneN / T.length * 100 : 0}%"></i></div>${list(T.map(x => `<a href="${x[2]}"><span class="tick ${ok(x) ? 'on' : ''}">${ok(x) ? '✓' : ''}</span>${x[1]}<span class="r">${ok(x) ? 'Done' : x[0] === 'mock' ? 'Timed' : x[0].startsWith('topic') ? 'Notes + 10 questions' : ''}</span></a>`))}
      ${nx ? `<p style="margin-top:14px"><a class="btn pri" href="${nx[2]}">Start: ${nx[1]} →</a></p>` : '<p style="margin-top:14px"><b>Today’s work is done. 🎉</b> <a href="#/practice/mixed">Do extra mixed practice</a></p>'}
      ${wk.length ? `<details class="card fold"><summary><b>Next ${wk.length} day${wk.length > 1 ? 's' : ''}</b></summary>${list(wk.map(x => `<div class="it"><span>${x.T.map(t => t[1]).join('; ')}</span><span class="r">${nice(x.d)}</span></div>`))}</details>` : ''}${examPick()}${pickBox()}`, bindSet);
    },
    topics: q0 => {
      const q = decodeURIComponent(q0 || '');
      html(`<h1>Topics</h1><p class="mut">Listed in study order. A topic counts as covered after one 10-question set.</p>
      <div class="search"><input id="tq" type="search" placeholder="Search topics and notes…" value="${esc(q)}" aria-label="Search topics" autocomplete="off"></div><div id="tl"></div>
      <p style="margin-top:16px" class="row"><a class="btn" href="#/practice/mixed">Mixed practice, all topics</a><a class="btn" href="#/practice/weak">Weak topics</a></p>`, () => {
        const draw = () => {
          const s = $('#tq').value.trim().toLowerCase(), hit = t => !s || (t.name + ' ' + t.notes.join(' ') + ' ' + t.trap).toLowerCase().includes(s);
          const out = areasOn().map(a => { const ts = TOPICS.filter(t => t.area === a.id), sh = ts.filter(hit), dn = ts.filter(t => S.done[t.id]).length; if (!sh.length) return ''; return `<details class="sec" ${s || dn < ts.length ? 'open' : ''}><summary><span>${a.name}</span><span class="mut small">${dn}/${ts.length}</span><span class="bar mini"><i style="width:${dn / ts.length * 100}%"></i></span></summary>${list(sh.map(t => `<a href="#/topic/${t.id}"><span class="tick ${S.done[t.id] ? 'on' : ''}">${S.done[t.id] ? '✓' : ''}</span><span>${t.name}</span><span class="r">${acc(t.id) === null ? 'Not started' : pct(acc(t.id)) + ' correct'}</span></a>`))}</details>`; }).join('');
          $('#tl').innerHTML = out || `<p class="mut">No topic matches “${esc(s)}”. Try the <a href="#/notes">notes</a>.</p>`;
        };
        $('#tq').oninput = draw; draw();
      });
    },
    topic: id => {
      const t = byId[id]; if (!t) return V.topics(); const a = area[t.area], ts = TOPICS.filter(x => x.area === t.area), k = ts.indexOf(t), pv = ts[k - 1], nx = ts[k + 1], nl = noteLink(t);
      html(`<p class="mut crumb"><a href="#/topics">Topics</a> › ${a.name}</p><h1>${t.name}</h1><p class="mut">${acc(id) === null ? 'Not practised yet' : `${S.stats[id].n} answered · ${pct(acc(id))} correct · ${Math.round(S.stats[id].t / S.stats[id].n)} s each`}${S.done[id] ? ' · <b class="v g">covered ✓</b>' : ''}</p>
      <div class="card"><h3 style="margin-top:0">Key points</h3><ul class="notes" style="margin:0 0 12px;padding-left:20px">${t.notes.map(n => `<li>${n}</li>`).join('')}</ul><p class="trap"><b>Common trap:</b> ${t.trap}</p></div>
      <div class="row">${nl ? `<a class="btn" href="${nl.href}">📖 Read the full notes</a>` : ''}<a class="btn pri" href="#/practice/${id}">Practise 10 questions →</a>${pyqOf(id).length ? `<a class="btn" href="#/pyq/t-${id}">📝 ${pyqOf(id).length} previous-year question${pyqOf(id).length > 1 ? 's' : ''}</a>` : ''}</div>
      <div class="row sp pn">${pv ? `<a class="btn ghost" href="#/topic/${pv.id}">← ${pv.name}</a>` : '<span></span>'}${nx ? `<a class="btn ghost" href="#/topic/${nx.id}">${nx.name} →</a>` : ''}</div>`, () => {
        onKey = e => { if (e.key === 'ArrowLeft' && pv) location.hash = '#/topic/' + pv.id; if (e.key === 'ArrowRight' && nx) location.hash = '#/topic/' + nx.id; };
      });
    },
    practice: id => {
      const w = weak(), T = byId[id] ? [id] : id === 'weak' && w.length ? w : act().map(t => t.id);
      quiz(byId[id] ? byId[id].name : id === 'weak' && w.length ? 'Weak topics' : 'Mixed practice', Gen.draw(T, 10, { seen: S.seen }), () => { if (byId[id]) { S.done[id] = S.done[id] || today(); log('topic:' + id); } else log(id === 'weak' ? 'weak' : 'mixed'); }, byId[id] ? '#/topic/' + id : '#/topics');
    },
    pyq: id => {
      const ps = papers(), fresh = refs => refs.map(x => [x.id, 1]);
      if (id && id.startsWith('t-') && byId[id.slice(2)]) { const t = byId[id.slice(2)]; return quiz(`Previous-year questions · ${t.name}`, fresh(pyqOf(t.id)), () => log('pyq'), '#/topic/' + t.id); }
      const p = ps.find(x => x.slug === id); if (p) return quiz(p.name, fresh(p.xs), () => log('pyq'), '#/pyq');
      if (id === 'all') return quiz('All previous-year questions', Gen.shuf(fresh(ps.flatMap(x => x.xs))), () => log('pyq'), '#/pyq');
      const tried = x => S.seen[x.id] > 0, right = x => tried(x) && !S.wrong[x.id];
      html(`<h1>Previous-year questions</h1><p class="mut">Questions from past GATE papers, with the year and question number on each. Options are in the official order and answers follow the official keys; the solutions are ours. Practise a paper in question order, or open a topic to see its PYQs.</p>
      ${ps.length ? ps.map(p => { const by = {}; p.xs.forEach(x => { const a = byId[x.t].area; by[a] = (by[a] || 0) + 1; }); return `<div class="card paper"><div class="row sp"><span><b class="art-t">${p.name}</b><br><span class="mut small">${p.xs.length} question${p.xs.length > 1 ? 's' : ''} · ${p.xs.filter(tried).length} tried · ${Object.entries(by).map(([a, n]) => `${area[a].name} ${n}`).join(' · ')}</span>${(self.PYQ_NOTES || {})[p.name] ? `<br><span class="mut small">${self.PYQ_NOTES[p.name]}</span>` : ''}</span><a class="btn pri" href="#/pyq/${p.slug}">Practise →</a></div><details><summary class="small">Questions</summary>${list(p.xs.map(x => `<a href="#/topic/${x.t}"><span class="tick ${right(x) ? 'on' : ''}">${right(x) ? '✓' : ''}</span>Q.${x.qn} · ${byId[x.t].name}<span class="r">${x.m} mark${x.m > 1 ? 's' : ''}</span></a>`))}</details></div>`; }).join('') + `<p class="row"><a class="btn" href="#/pyq/all">Mix all PYQs</a></p>` : '<p class="mut">No previous-year questions for your chosen sections yet.</p>'}`);
    },
    mistakes: () => {
      const n = due().length, all = Object.keys(S.wrong).length, soon = Object.values(S.wrong).filter(w => w.due > today()).sort((a, b) => a.due < b.due ? -1 : 1)[0];
      html(`<h1>Mistakes</h1><p>Every question you get wrong returns here with new numbers where possible. Answer it correctly 3 times, 1, 3 and 7 days apart, and it leaves the list.</p><div class="stats"><div class="stat ${n ? 'warn' : ''}"><span class="big">${n}</span><span class="mut">due now</span></div><div class="stat"><span class="big">${all}</span><span class="mut">on the list</span></div>${soon ? `<div class="stat"><span class="big small-big">${nice(soon.due)}</span><span class="mut">next due</span></div>` : ''}</div>${n ? '<p><button class="pri" id="go">Redo due mistakes →</button></p>' : ''}${all ? '' : '<p class="mut">Nothing here yet. Wrong answers from practice and mocks are added automatically.</p>'}`, () => { if (n) $('#go').onclick = () => quiz('Mistakes', due().slice(0, 15).map(k => [k, Math.floor(Math.random() * 2 ** 31)]), () => log('mistakes'), '#/mistakes'); });
    },
    mock: () => {
      if (S.live) return exam();
      const row = m => { const i = mockInfo(m); return `<div class="it"><span><b>${m.name}</b><br><span class="mut" style="font-size:.9rem">${i.n} questions · ${i.x} marks · ${m.min} min</span></span><button class="go ${m.area ? '' : 'pri'}" data-m="${m.id}">Start</button></div>`; };
      html(`<h1>Timed mocks</h1><p>${SITE.mockIntro}</p><div class="card"><table style="margin-top:0"><tr><th>Type</th><th>Correct</th><th>Wrong</th></tr><tr><td>MCQ, 1 mark</td><td>+1</td><td>−1/3</td></tr><tr><td>MCQ, 2 marks</td><td>+2</td><td>−2/3</td></tr><tr><td>MSQ or NAT</td><td>+1 or +2</td><td>0</td></tr></table><p style="margin:0">An MSQ scores only if you choose exactly the right options. Unanswered questions score 0.</p></div>
      ${list(SITE.mocks.filter(m => !m.area).map(row))}<h2>Section tests</h2>${list(SITE.mocks.filter(m => m.area && mockOn(m)).map(row))}${S.mocks.length ? `<h2>Past mocks</h2>${mockChart()}${mockList()}` : ''}`, () => app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const m = mockById[b.dataset.m], i = mockInfo(m); if (confirm(`Start "${m.name}"? ${i.n} questions, ${m.min} minutes. The timer keeps running if you leave the page.`)) start(m); }));
    },
    notes: (id, anchor) => {
      const x = artById[id];
      if (!x) return html(`<h1>Notes</h1><p class="mut">Concept notes, formulas, worked examples and practice questions for every section. Sections you scroll through are ticked automatically.</p>
        <div class="search"><input id="nq" type="search" placeholder="Search the notes…" aria-label="Search the notes" autocomplete="off"></div><div id="nr"></div>
        <div class="cards">${ART.map(a => { const f = readFrac(a), first = h2s(a).find(e => !(S.read[a.id] || []).includes(e[0])); return `<div class="card art"><div class="row sp"><a href="#/notes/${a.id}" class="art-t">${a.title}</a>${ring(f, Math.round(f * 100) + '%')}</div><p class="mut small">${h2s(a).length} sections${f > 0 && f < 1 && first ? ` · continue at <a href="#/notes/${a.id}/${first[0]}">${first[1]}</a>` : ''}</p><details><summary class="small">Sections</summary>${list(h2s(a).map(e => `<a href="#/notes/${a.id}/${e[0]}"><span class="tick ${(S.read[a.id] || []).includes(e[0]) ? 'on' : ''}">${(S.read[a.id] || []).includes(e[0]) ? '✓' : ''}</span>${e[1]}</a>`))}</details></div>`; }).join('')}</div>`, () => {
          $('#nq').oninput = () => {
            const s = $('#nq').value.trim().toLowerCase(); if (s.length < 3) return $('#nr').innerHTML = '';
            const hits = []; ART.forEach(a => { const d = document.createElement('div'); d.innerHTML = a.html; let cur = null; [...d.children].forEach(el => { if (el.tagName === 'H2') cur = [el.id, el.textContent]; else if (cur && el.textContent.toLowerCase().includes(s)) { const t = el.textContent, k = t.toLowerCase().indexOf(s); hits.push({ a, h: cur, snip: (k > 40 ? '…' : '') + esc(t.slice(Math.max(0, k - 40), k)) + '<mark>' + esc(t.slice(k, k + s.length)) + '</mark>' + esc(t.slice(k + s.length, k + s.length + 60)) + '…' }); } }); });
            const seen = new Set(), u = hits.filter(h => { const k = h.a.id + h.h[0]; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12);
            $('#nr').innerHTML = u.length ? list(u.map(h => `<a href="#/notes/${h.a.id}/${h.h[0]}"><span><b>${h.h[1]}</b> <span class="mut small">· ${h.a.title}</span><br><span class="mut small">${h.snip}</span></span></a>`)) : `<p class="mut">Nothing found for “${esc(s)}”.</p>`;
          };
        });
      const i = ART.indexOf(x), pv = ART[i - 1], nx = ART[i + 1], hs = h2s(x), toc = hs.length >= 3 ? hs : x.toc, ts = x.area ? TOPICS.filter(t => t.area === x.area) : [];
      html(`<div class="readbar"><i id="rb"></i></div><p class="mut crumb"><a href="#/notes">Notes</a> › ${x.title}</p><h1>${x.title}</h1>
      <div class="notes-wrap"><aside class="side"><details class="card toc" open><summary><b>On this page</b> <span class="mut small" id="rp"></span></summary><ol>${toc.map(e => `<li><a data-s="${e[0]}" href="#/notes/${x.id}/${e[0]}"><span class="tick sm ${(S.read[x.id] || []).includes(e[0]) ? 'on' : ''}">${(S.read[x.id] || []).includes(e[0]) ? '✓' : ''}</span>${e[1].replace(/^[0-9A-Z]+\.\d+\s/, '')}</a></li>`).join('')}</ol></details></aside>
      <div class="main-col"><article class="article">${x.html}</article>
      ${ts.length ? `<h2>Practise this section</h2>${list(ts.map(t => `<a href="#/topic/${t.id}"><span class="tick ${S.done[t.id] ? 'on' : ''}">${S.done[t.id] ? '✓' : ''}</span>${t.name}<span class="r">${acc(t.id) === null ? 'Not started' : pct(acc(t.id)) + ' correct'}</span></a>`))}` : ''}
      <div class="row sp pn">${pv ? `<a class="btn" href="#/notes/${pv.id}">← ${pv.title}</a>` : '<span></span>'}${nx ? `<a class="btn" href="#/notes/${nx.id}">${nx.title} →</a>` : ''}</div></div></div>
      <div class="secnav" id="sn"><button id="sp" aria-label="Previous section">‹</button><span id="sl" class="small"></span><button id="sx" aria-label="Next section">›</button><button id="top" aria-label="Back to top">↑</button></div>`, () => {
        app.querySelectorAll('.article a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
        const heads = hs.map(e => document.getElementById(e[0])).filter(Boolean), links = Object.fromEntries([...app.querySelectorAll('.toc a[data-s]')].map(a => [a.dataset.s, a]));
        const curIdx = () => { let k = -1; heads.forEach((h, j) => { if (h.getBoundingClientRect().top < 140) k = j; }); return k; };
        const jump = j => { if (j < 0) { if (pv && scrollY < 50) location.hash = '#/notes/' + pv.id; else scrollTo({ top: 0, behavior: 'smooth' }); return; } if (j >= heads.length) { if (nx) location.hash = '#/notes/' + nx.id; return; } heads[j].scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', `#/notes/${x.id}/${heads[j].id}`); };
        const markRead = id => { const r = S.read[x.id] = S.read[x.id] || []; if (!r.includes(id)) { r.push(id); save(); const t = links[id] && links[id].querySelector('.tick'); if (t) { t.classList.add('on'); t.textContent = '✓'; } if (r.length === hs.length) toast('Section notes finished ✓'); } };
        const onScroll = () => {
          const doc = document.documentElement, f = Math.min(1, scrollY / Math.max(1, doc.scrollHeight - innerHeight)); $('#rb').style.width = f * 100 + '%';
          const k = curIdx(); Object.values(links).forEach(a => a.classList.remove('cur')); if (k >= 0 && links[heads[k].id]) links[heads[k].id].classList.add('cur');
          $('#sl').textContent = k >= 0 ? heads[k].textContent.replace(/^[0-9A-Z]+\.\d+\s/, '') : 'Start'; $('#sn').classList.toggle('on', scrollY > 300);
          heads.forEach((h, j) => { const nextTop = heads[j + 1] ? heads[j + 1].getBoundingClientRect().top : $('.article').getBoundingClientRect().bottom; if (nextTop < innerHeight * .6) markRead(h.id); });
          $('#rp').textContent = `${(S.read[x.id] || []).filter(id => hs.some(e => e[0] === id)).length}/${hs.length} read`;
        };
        $('#sp').onclick = () => jump(curIdx() - 1); $('#sx').onclick = () => jump(curIdx() + 1); $('#top').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
        if (innerWidth < 1100) $('.toc').open = innerWidth > 900;
        addEventListener('scroll', onScroll, { passive: true }); cleanup = () => removeEventListener('scroll', onScroll);
        onKey = e => { if (e.key === 'ArrowRight' || e.key === ']') jump(curIdx() + 1); if (e.key === 'ArrowLeft' || e.key === '[') jump(curIdx() - 1); };
        if (anchor) { const el = document.getElementById(anchor); if (el) requestAnimationFrame(() => { el.scrollIntoView(); onScroll(); }); } else onScroll();
      });
      return true;
    },
    progress: () => {
      const A = act(), tot = A.reduce((a, t) => { const x = S.stats[t.id]; return x ? [a[0] + x.n, a[1] + x.c] : a; }, [0, 0]), days = [];
      for (let k = 83; k >= 0; k--) { const d = plus(today(), -k); days.push([d, (S.log[d] || []).length]); }
      html(`<h1>Progress</h1><div class="stats"><div class="stat"><span class="big">${tot[0] ? pct(tot[1] / tot[0]) : '–'}</span><span class="mut">correct overall</span></div><div class="stat"><span class="big">${tot[0]}</span><span class="mut">questions answered</span></div><div class="stat"><span class="big">${streak()}</span><span class="mut">day streak</span></div><div class="stat"><span class="big">${S.mocks.length}</span><span class="mut">mocks taken</span></div></div>
      <h2>Activity, last 12 weeks</h2><div class="heat" aria-label="Days with study activity">${days.map(([d, c]) => `<i class="l${Math.min(3, c)}" title="${nice(d)}: ${c} task${c === 1 ? '' : 's'}"></i>`).join('')}</div>
      ${areasOn().map(a => { const ts = TOPICS.filter(t => t.area === a.id), sa = ts.reduce((s, t) => { const x = S.stats[t.id]; return x ? [s[0] + x.n, s[1] + x.c] : s; }, [0, 0]); return `<details class="sec" open><summary><span>${a.name}</span><span class="mut small">${sa[0] ? pct(sa[1] / sa[0]) + ' of ' + sa[0] : 'not started'}</span><span class="bar mini"><i style="width:${sa[0] ? sa[1] / sa[0] * 100 : 0}%"></i></span></summary>${list(ts.map(t => `<a href="#/topic/${t.id}">${t.name}<span class="r">${acc(t.id) === null ? '–' : `${pct(acc(t.id))} of ${S.stats[t.id].n}`}</span><span class="meter"><i class="${acc(t.id) !== null && acc(t.id) < .5 ? 'lo' : ''}" style="width:${(acc(t.id) || 0) * 100}%"></i></span></a>`))}</details>`; }).join('')}
      ${S.mocks.length ? `<h2>Mocks</h2>${mockChart()}${mockList()}` : ''}
      <h2>Move to another device</h2><p>Progress is saved in this browser only. Copy the backup here, then paste and restore it on the other device.</p><div class="card"><label for="bk">Backup text</label><textarea id="bk" spellcheck="false"></textarea><div class="row" style="margin-top:10px"><button id="cp">Copy my progress</button><button id="rs">Restore from text</button></div></div>`, () => {
        $('#cp').onclick = async () => { const b = $('#bk'); b.value = JSON.stringify(S); b.select(); try { await navigator.clipboard.writeText(b.value); toast('Progress copied. Paste it on your other device.'); } catch (e) { toast('Text selected. Copy it now.'); } };
        $('#rs').onclick = () => { let o; try { o = JSON.parse($('#bk').value); if (!o || !o.stats || !o.log) throw 0; } catch (e) { return toast('That is not a valid backup. Paste the whole text.'); } if (!confirm('Replace the progress on this device with the backup?')) return; S = clean(o); save(); V.progress(); toast('Progress restored ✓'); };
      });
    }
  };
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
  const list = a => `<ul class="list">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const mockList = () => list(S.mocks.slice(-10).reverse().map(m => `<div class="it"><span>${nice(m.d)}<br><span class="mut" style="font-size:.9rem">${mockById[m.id].name} · ${m.c} of ${m.a} attempted correct</span></span><b class="r" style="color:var(--ink)">${m.s.toFixed(2)} / ${m.x}</b></div>`));
  const mockChart = () => { const M = S.mocks.slice(-12); if (M.length < 2) return ''; const W = 320, H = 110, pts = M.map((m, i) => [16 + i * (W - 32) / (M.length - 1), H - 14 - Math.max(0, m.s / (m.x || 1)) * (H - 28)]); return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mock scores as a percentage of marks, oldest to newest"><line x1="16" x2="${W - 16}" y1="${H - 14}" y2="${H - 14}" class="gl"/><line x1="16" x2="${W - 16}" y1="14" y2="14" class="gl"/><text x="${W - 14}" y="12" text-anchor="end">100%</text><polyline points="${pts.map(p => p.join(',')).join(' ')}" class="line"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="dot"><title>${nice(M[i].d)}: ${M[i].s.toFixed(2)} / ${M[i].x}</title></circle>`).join('')}</svg>`; };
  const examPick = () => `<h2>Exam date</h2><p class="mut">Set the date on your admit card. The earliest GATE 2027 date is the default.</p><select id="ex" aria-label="Exam date">${EXAMS.map(d => `<option value="${d}" ${d === S.exam ? 'selected' : ''}>${nice(d)} 2027</option>`).join('')}</select>`;
  const pickBox = () => P ? `<h2>${P.label}</h2><p class="mut">${P.help}</p><div class="card" id="pk">${P.from.map(id => `<label class="chk"><input type="checkbox" value="${id}" ${S.pick.includes(id) ? 'checked' : ''}> ${area[id].name}</label>`).join('')}<p class="mut" id="pkm" role="status" style="margin:8px 0 0"></p></div>` : '';
  const bindSet = () => {
    $('#ex').onchange = e => { S.exam = e.target.value; save(); toast('Exam date saved'); V[''](); };
    if (P) $('#pk').onchange = () => { const k = [...app.querySelectorAll('#pk input:checked')].map(x => x.value); if (k.length !== P.n) { $('#pkm').textContent = `Choose exactly ${P.n}.`; return; } S.pick = k; save(); toast('Sections updated'); V['']();  };
  };
  function html(h, f) { clearInterval(timer); onKey = null; if (cleanup) { cleanup(); cleanup = null; } app.innerHTML = h; app.classList.remove('fade'); void app.offsetWidth; app.classList.add('fade'); if (f) f(); }
  function record(q, ok, sec) {
    const s = S.stats[q.t] = S.stats[q.t] || { n: 0, c: 0, t: 0 }; s.n++; s.c += ok ? 1 : 0; s.t += Math.min(300, sec); S.seen[q.id] = (S.seen[q.id] || 0) + 1;
    const w = S.wrong[q.id];
    if (!ok) S.wrong[q.id] = { s: q.seed, b: 0, due: plus(today(), 1) };
    else if (w && w.due <= today()) { if (w.b >= 2) delete S.wrong[q.id]; else { w.b++; w.due = plus(today(), [1, 3, 7][w.b]); } }
  }
  const tag = q => (q.src ? `<span class="tag pyq">PYQ · ${q.src}</span> ` : '') + (q.type === 'msq' ? '<span class="tag">MSQ · one or more correct</span>' : q.type === 'nat' ? '<span class="tag">NAT · type a number</span>' : '<span class="tag">MCQ · one correct</span>');
  const opts = (q, f) => q.type === 'nat' ? '' : `<div class="opts ${q.type === 'msq' ? 'multi' : ''}">${q.o.map((o, i) => `<button class="opt ${f(i)}" data-i="${i}" ${q.type === 'msq' ? `aria-pressed="${/sel/.test(f(i))}"` : ''}><span class="k">${LET[i]}</span><span>${o}</span></button>`).join('')}</div>`;
  const natBox = v => `<div class="nat"><label for="nat">Your answer</label><input id="nat" type="text" inputmode="decimal" autocomplete="off" value="${esc(v || '')}"></div>`;
  const shown = q => q.type === 'nat' ? `<b>${q.ans}</b>${q.lo !== q.hi ? ` <span class="mut">(accepted ${Gen.num(q.lo, 4)} to ${Gen.num(q.hi, 4)})</span>` : ''}` : q.type === 'msq' ? q.a.map(i => LET[i]).join(', ') : LET[q.a];

  /* Practice sets: move freely between questions; answered ones show their solution when revisited. */
  function quiz(name, refs, finish, back) {
    if (!refs.length) return html('<h1>No questions here yet</h1><p><a href="#/topics">Back to topics</a></p>');
    const Q = refs.map(r => Gen.make(...r)), R = Q.map(() => null), seen = Q.map(() => 0); let i = 0, ended = false;
    const right = () => R.filter(r => r && r.ok).length, answered = () => R.filter(Boolean).length;
    const dots = () => `<div class="dots">${Q.map((_, j) => `<button data-j="${j}" class="${R[j] ? (R[j].ok ? 'ok' : 'no') : ''} ${j === i ? 'cur' : ''}" aria-label="Question ${j + 1}${R[j] ? (R[j].ok ? ', correct' : ', wrong') : ''}">${j + 1}</button>`).join('')}</div>`;
    const show = () => {
      const q = Q[i], r = R[i]; seen[i] = Date.now(); let sel = r ? [] : [];
      const last = i + 1 === Q.length;
      html(`<p class="mut crumb"><a href="${back}">← ${name}</a></p><div class="row sp mut small"><span>Question ${i + 1} of ${Q.length} · ${q.m} mark${q.m > 1 ? 's' : ''}</span><span>${answered()} answered · ${right()} correct</span></div><div class="bar"><i style="width:${answered() / Q.length * 100}%"></i></div>${dots()}
      <div class="card qcard">${tag(q)}<div class="q">${q.q}</div>${q.type === 'nat' ? natBox(r ? (r.k ?? '') : '') : opts(q, () => '')}<div id="sol" aria-live="polite"></div>
      ${r ? '' : `<div class="row" id="act">${q.type === 'mcq' ? '' : `<button class="pri" id="chk" ${q.type === 'msq' ? 'disabled' : ''}>Check answer</button>`}<button id="skip" class="ghost">I don’t know, show me</button></div>`}</div>
      <div class="row sp qnav"><button id="pv" ${i ? '' : 'disabled'}>← Previous</button>${last ? `<button class="pri" id="fin">${answered() === Q.length ? 'See result' : 'Finish set'}</button>` : `<button id="nx" class="${r ? 'pri' : ''}">${r ? 'Next →' : 'Skip →'}</button>`}</div>
      <p class="mut small keys">Keys: A–D or 1–4 to answer · Enter to check · ← → to move</p>`, () => {
        const paint = res => {
          if (q.type === 'nat') { const b = $('#nat'); b.disabled = true; b.classList.add(res.ok ? 'ok' : 'no'); }
          else app.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; const good = q.type === 'msq' ? q.a.includes(j) : j === q.a, mine = q.type === 'msq' ? (res.k || []).includes(j) : j === res.k; if (good) b.classList.add('ok'); else if (mine) b.classList.add('no'); });
          $('#sol').innerHTML = `<div class="sol"><p class="v ${res.ok ? 'g' : 'b'}">${res.ok ? '✓ Correct' : res.k === null ? `Answer: ${shown(q)}` : `✗ Not quite. Answer: ${shown(q)}`}</p><p>${q.s}</p></div>`;
          app.querySelector('.qcard').classList.add(res.ok ? 'good' : 'bad');
        };
        const ans = k => {
          if (R[i]) return; const ok = Gen.grade(q, k) === true; R[i] = { k, ok }; record(q, ok, (Date.now() - seen[i]) / 1000); save();
          if ($('#act')) $('#act').remove(); paint(R[i]);
          app.querySelector('.dots').outerHTML = dots(); bindDots();
          const nb = $('#nx'); if (nb) { nb.textContent = 'Next →'; nb.classList.add('pri'); nb.focus(); } else { $('#fin').textContent = answered() === Q.length ? 'See result' : 'Finish set'; $('#fin').focus(); }
          app.querySelector('.row.sp.mut span:last-child').textContent = `${answered()} answered · ${right()} correct`; app.querySelector('.bar i').style.width = answered() / Q.length * 100 + '%';
          if (answered() === Q.length && !ended) { ended = true; finish(); save(); }
        };
        const bindDots = () => app.querySelectorAll('.dots button').forEach(b => b.onclick = () => go(+b.dataset.j));
        bindDots();
        if (r) paint(r);
        else {
          if (q.type === 'mcq') app.querySelectorAll('.opt').forEach(b => b.onclick = () => ans(+b.dataset.i));
          if (q.type === 'msq') { const tog = j => { if (R[i]) return; sel = sel.includes(j) ? sel.filter(x => x !== j) : sel.concat(j); app.querySelectorAll('.opt').forEach((b, z) => { b.classList.toggle('sel', sel.includes(z)); b.setAttribute('aria-pressed', sel.includes(z)); }); $('#chk').disabled = !sel.length; }; app.querySelectorAll('.opt').forEach(b => b.onclick = () => tog(+b.dataset.i)); $('#chk').onclick = () => ans(sel.slice().sort()); onKey = e => { const k = 'abcd'.indexOf(e.key.toLowerCase()), n = '1234'.indexOf(e.key); if (Math.max(k, n) >= 0) tog(Math.max(k, n)); else if (e.key === 'Enter' && sel.length && !R[i]) ans(sel.slice().sort()); else nav(e); }; }
          if (q.type === 'nat') { const b = $('#nat'), chk = () => { if (b.value.trim() !== '' && isFinite(parseFloat(b.value.replace(/,/g, '')))) ans(b.value.trim()); else { b.focus(); toast('Type a number first'); } }; $('#chk').onclick = chk; b.onkeydown = e => { if (e.key === 'Enter') chk(); }; if (matchMedia('(pointer:fine)').matches) b.focus(); }
          if (q.type === 'mcq') onKey = e => { const k = 'abcd'.indexOf(e.key.toLowerCase()), n = '1234'.indexOf(e.key); if (Math.max(k, n) >= 0 && !R[i]) ans(Math.max(k, n)); else nav(e); };
          $('#skip').onclick = () => ans(null);
        }
        if (r || q.type === 'nat') onKey = nav;
        $('#pv').onclick = () => go(i - 1); if ($('#nx')) $('#nx').onclick = () => go(i + 1); if ($('#fin')) $('#fin').onclick = end;
      });
    };
    const nav = e => { if (e.key === 'ArrowLeft' && i) go(i - 1); else if (e.key === 'ArrowRight') { if (i + 1 < Q.length) go(i + 1); } else if (e.key === 'Enter' && R[i]) { if (i + 1 < Q.length) go(i + 1); else end(); } };
    const go = j => { if (j < 0 || j >= Q.length) return; i = j; show(); scrollTo(0, 0); };
    const end = () => {
      const left = Q.length - answered(); if (left && !confirm(`${left} question${left > 1 ? 's are' : ' is'} unanswered. Finish anyway?`)) return;
      if (!ended && answered()) { ended = true; finish(); save(); }
      const miss = [...new Set(Q.filter((q, j) => R[j] && !R[j].ok).map(q => q.t))], f = answered() ? right() / answered() : 0;
      html(`<div class="result">${ring(f, Math.round(f * 100) + '%')}<div><h1>${right()} of ${Q.length} correct</h1><p class="mut">${name}${left ? ` · ${left} skipped` : ''}</p></div></div>
      <p>${miss.length ? 'The ones you missed are on your mistakes list and come back tomorrow.' : answered() ? 'Clean set. 🎉' : ''}</p>
      <h2>Review</h2><div class="dots big-dots">${Q.map((_, j) => `<button data-j="${j}" class="${R[j] ? (R[j].ok ? 'ok' : 'no') : ''}">${j + 1}</button>`).join('')}</div><p class="mut small">Tap a number to see that question and its solution again.</p>
      ${miss.length ? `<h2>Reread</h2>${list(miss.map(t => { const nl = noteLink(byId[t]); return `<a href="${nl ? nl.href : '#/topic/' + t}">${byId[t].name}<span class="r">notes →</span></a>`; }))}` : ''}
      <p class="row" style="margin-top:18px"><a class="btn pri" href="#/">Back to today</a>${back === '#/mistakes' ? '' : '<button id="ag">Another 10</button>'}<a class="btn" href="${back}">Back</a></p>`, () => {
        app.querySelectorAll('.dots button').forEach(b => b.onclick = () => go(+b.dataset.j));
        if ($('#ag')) $('#ag').onclick = route;
      });
    };
    show();
  }

  function start(m) {
    const q = [];
    parts(m).forEach(([areas, mk, n]) => { const T = TOPICS.filter(t => areas.includes(t.area)).map(t => t.id); q.push(...Gen.draw(T, n, { m: mk, seen: S.seen, not: q.map(x => x[0]) })); });
    S.live = { id: m.id, q, a: q.map(() => null), mk: q.map(() => false), end: Date.now() + m.min * 6e4, i: 0 }; save(); exam();
  }
  function exam() {
    const L = S.live, M = mockById[L.id], Q = L.q.map(x => Gen.make(...x)); let since = Date.now(); const spent = Q.map(() => 0);
    const tick = () => { if (!S.live) return clearInterval(timer); const s = Math.max(0, Math.round((L.end - Date.now()) / 1000)), e = $('#tm'); if (e) { e.textContent = Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); e.classList.toggle('low', s < 300); } if (s <= 0) submit(); };
    const go = i => { spent[L.i] += (Date.now() - since) / 1000; since = Date.now(); L.i = Math.max(0, Math.min(Q.length - 1, i)); save(); draw(); };
    const draw = () => {
      const i = L.i, q = Q[i], a = L.a[i], an = L.a.filter(x => x !== null).length;
      html(`<div class="row sp sticky-top"><span class="mut small">${M.name} · Q${i + 1}/${Q.length} · ${q.m} mark${q.m > 1 ? 's' : ''} · ${an} answered</span><span class="time" id="tm" role="timer"></span></div><div class="pal">${Q.map((_, j) => `<button data-j="${j}" class="${L.a[j] !== null ? 'an' : ''} ${L.mk[j] ? 'mk' : ''} ${j === i ? 'cur' : ''}" aria-label="Question ${j + 1}${L.a[j] !== null ? ', answered' : ''}${L.mk[j] ? ', marked for review' : ''}">${j + 1}</button>`).join('')}</div>
      <p class="mut small legend"><i class="lg an"></i> answered <i class="lg mk"></i> marked for review <i class="lg"></i> not answered</p>
      <div class="card">${tag(q)}<div class="q">${q.q}</div>${q.type === 'nat' ? natBox(a) : opts(q, k => (q.type === 'msq' ? (a || []).includes(k) : a === k) ? 'sel' : '')}<div class="row"><button id="cl" ${a === null ? 'disabled' : ''}>Clear answer</button><button id="mk" aria-pressed="${L.mk[i]}">${L.mk[i] ? '★ Unmark' : '☆ Mark for review'}</button></div></div>
      <div class="row sp qnav"><button id="pv" ${i ? '' : 'disabled'}>← Previous</button>${i + 1 < Q.length ? '<button class="pri" id="nx">Save and next →</button>' : ''}<button id="sb" class="${i + 1 < Q.length ? '' : 'pri'}">Submit mock</button></div>
      <p class="mut small keys">Keys: A–D to answer · ← → to move · M to mark</p>`, () => {
        if (q.type === 'mcq') app.querySelectorAll('.opt').forEach(b => b.onclick = () => { L.a[i] = L.a[i] === +b.dataset.i ? null : +b.dataset.i; go(i); });
        if (q.type === 'msq') app.querySelectorAll('.opt').forEach(b => b.onclick = () => { const j = +b.dataset.i, c = L.a[i] || [], v = c.includes(j) ? c.filter(x => x !== j) : c.concat(j).sort(); L.a[i] = v.length ? v : null; go(i); });
        if (q.type === 'nat') { const b = $('#nat'); b.oninput = () => { const v = b.value.trim(); L.a[i] = v && /^-?[\d.,]{0,20}$/.test(v) ? v : null; save(); const p = app.querySelector(`.pal [data-j="${i}"]`); p.classList.toggle('an', L.a[i] !== null); $('#cl').disabled = L.a[i] === null; }; }
        app.querySelectorAll('.pal button').forEach(b => b.onclick = () => go(+b.dataset.j));
        $('#cl').onclick = () => { L.a[i] = null; go(i); }; $('#mk').onclick = () => { L.mk[i] = !L.mk[i]; go(i); }; $('#pv').onclick = () => go(i - 1); if ($('#nx')) $('#nx').onclick = () => go(i + 1);
        $('#sb').onclick = () => { const u = L.a.filter(x => x === null).length, mk = L.mk.filter(Boolean).length; if (confirm(`${u ? `${u} unanswered. ` : ''}${mk ? `${mk} marked for review. ` : ''}Submit the mock?`)) { go(i); submit(); } };
        onKey = e => { const k = 'abcd'.indexOf(e.key.toLowerCase()); if (e.key === 'ArrowLeft') go(i - 1); else if (e.key === 'ArrowRight') go(i + 1); else if (e.key.toLowerCase() === 'm') { L.mk[i] = !L.mk[i]; go(i); } else if (k >= 0 && q.type === 'mcq') { L.a[i] = k; go(i); } else if (k >= 0 && q.type === 'msq') { const c = L.a[i] || [], v = c.includes(k) ? c.filter(x => x !== k) : c.concat(k).sort(); L.a[i] = v.length ? v : null; go(i); } };
        timer = setInterval(tick, 500); tick();
      });
    };
    const submit = () => {
      clearInterval(timer); let sc = 0, c = 0, a = 0; const by = {}, A = L.a;
      Q.forEach((q, i) => { const ar = byId[q.t].area, b = by[ar] = by[ar] || { s: 0, x: 0 }; b.x += q.m; const g = Gen.grade(q, A[i]); if (g === null) return; a++; c += g; const d = g ? q.m : q.type === 'mcq' ? -q.m / 3 : 0; sc += d; b.s += d; record(q, g, spent[i]); });
      const X = Q.reduce((s, q) => s + q.m, 0); S.live = null; S.mocks.push({ d: today(), id: M.id, s: Math.round(sc * 100) / 100, x: X, c, a }); log('mock'); save(); scrollTo(0, 0);
      const neg = Q.reduce((s, q, i) => s + (q.type === 'mcq' && Gen.grade(q, A[i]) === false ? q.m / 3 : 0), 0);
      const mine = (q, v) => v === null ? 'Unanswered' : q.type === 'nat' ? 'You typed ' + esc(v) : q.type === 'msq' ? 'You chose ' + v.map(j => LET[j]).join(', ') : 'You chose ' + LET[v];
      html(`<div class="result">${ring(Math.max(0, sc) / X, Math.round(Math.max(0, sc) / X * 100) + '%')}<div><h1>${sc.toFixed(2)} <span class="mut" style="font-weight:400">/ ${X}</span></h1><p class="mut">${M.name}</p></div></div><p>${c} correct, ${a - c} wrong, ${Q.length - a} unanswered. Negative marking cost ${neg.toFixed(2)} marks.</p>${Object.keys(by).length > 1 ? `<table><tr><th>Section</th><th>Score</th></tr>${Object.entries(by).map(([k, b]) => `<tr><td>${area[k].name}</td><td>${b.s.toFixed(2)} / ${b.x}</td></tr>`).join('')}</table>` : ''}
      <h2>Solutions</h2><div class="row filt"><button class="pri" data-f="all">All</button><button data-f="no">Wrong</button><button data-f="un">Unanswered</button><button data-f="ok">Correct</button></div>${Q.map((q, i) => { const g = Gen.grade(q, A[i]); return `<details class="card solcard" data-g="${g ? 'ok' : g === null ? 'un' : 'no'}"><summary><span class="mut">Q${i + 1} · ${byId[q.t].name}</span> <b class="v ${g ? 'g' : g === null ? '' : 'b'}">${g ? 'Correct, +' + q.m : g === null ? 'Unanswered, 0' : q.type === 'mcq' ? 'Wrong, −' + q.m + '/3' : 'Wrong, 0'}</b></summary>${tag(q)}<div class="q">${q.q}</div>${q.type === 'nat' ? '' : opts(q, k => (q.type === 'msq' ? q.a.includes(k) : k === q.a) ? 'ok' : (q.type === 'msq' ? (A[i] || []).includes(k) : k === A[i]) ? 'no' : '').replace(/<button /g, '<button disabled ')}<div class="sol"><p class="mut" style="margin-bottom:6px">${mine(q, A[i])}. Answer: ${shown(q)}</p>${q.s}</div></details>`; }).join('')}<a class="btn pri" href="#/">Back to today</a>`, () => {
        app.querySelectorAll('.filt button').forEach(b => b.onclick = () => { app.querySelectorAll('.filt button').forEach(x => x.classList.toggle('pri', x === b)); app.querySelectorAll('.solcard').forEach(c => c.hidden = b.dataset.f !== 'all' && c.dataset.g !== b.dataset.f); });
      });
    };
    draw();
  }
  /* Theme: auto (follows the device), light or dark */
  const TH = ['auto', 'light', 'dark'], thIcon = { auto: '🌓', light: '☀️', dark: '🌙' };
  const setTheme = t => { if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); const b = $('#theme'); if (b) { b.textContent = thIcon[t]; b.title = 'Theme: ' + t; b.setAttribute('aria-label', 'Theme: ' + t + '. Click to change.'); } };
  (() => { let t = localStorage.getItem('gate-theme') || 'auto'; const b = document.createElement('button'); b.id = 'theme'; b.className = 'theme'; document.querySelector('header').appendChild(b); setTheme(t); b.onclick = () => { t = TH[(TH.indexOf(t) + 1) % 3]; localStorage.setItem('gate-theme', t); setTheme(t); toast('Theme: ' + t); }; })();
  function route() { const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/'), v = Object.hasOwn(V, a) ? a : ''; document.querySelectorAll('nav a').forEach(x => { const h = x.getAttribute('href').slice(2); if (h === (['topic', 'practice'].includes(v) ? 'topics' : v)) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); }); const keep = V[v](b, c); if (!(keep && c)) scrollTo(0, 0); }
  addEventListener('hashchange', route); addEventListener('keydown', e => { const navFromEmptyBox = e.target.id === 'nat' && !e.target.value && /^Arrow(Left|Right)$/.test(e.key); if (onKey && !e.ctrlKey && !e.metaKey && !e.altKey && (navFromEmptyBox || !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) onKey(e); });
  route();
})();
