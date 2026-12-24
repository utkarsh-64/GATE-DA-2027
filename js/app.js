(function () {
  const $ = s => document.querySelector(s), app = $('#app'), KEY = SITE.key, EXAMS = SITE.exams, LET = 'ABCD';
  const byId = Object.fromEntries(TOPICS.map(t => [t.id, t])), area = Object.fromEntries(SITE.areas.map(a => [a.id, a]));
  const ART = typeof ARTICLES !== 'undefined' ? ARTICLES : [], artById = Object.fromEntries(ART.map(x => [x.id, x])), artOf = ar => ART.find(x => x.area === ar);
  // Link from a topic to its section of the notes: SITE.refs maps topic id → section number such as '1.2' or 'A.3'
  const noteLink = t => { const x = artOf(t.area), r = (SITE.refs || {})[t.id]; if (!x) return null; const id = r ? 's' + r.replace('.', '-') : null, h = id && x.toc.find(e => e[0] === id); return { href: `#/notes/${x.id}${h ? '/' + id : ''}`, label: h ? h[1] : x.title }; };
  const P = SITE.pick, mockById = Object.fromEntries(SITE.mocks.map(m => [m.id, m]));
  const fresh = () => ({ exam: EXAMS[0], pick: P ? P.def.slice() : [], stats: {}, done: {}, log: {}, wrong: {}, seen: {}, mocks: [], live: null });
  let S = fresh(), timer = null, onKey = null;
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

  /* Plan: unfinished topics are spread over the first 55% of the days left, then mocks and revision. Recomputed daily. */
  function plan() {
    const t0 = today(), left = gap(t0, S.exam), out = []; if (left <= 0) return out;
    const pend = act().filter(t => !S.done[t.id] || S.done[t.id] === t0), LD = Math.max(1, Math.floor(left * .55)), per = Math.max(1, Math.ceil(pend.length / LD));
    pend.sort((a, b) => (S.done[b.id] === t0) - (S.done[a.id] === t0));
    let c = 0; for (let i = 0; i < left; i++) {
      const T = [], d = plus(t0, i), k = at(d).getDay();
      if (i === left - 1) { T.push(['read', 'Reread the notes for your weakest topics', '#/topics'], ['mistakes', 'Clear your mistakes list', '#/mistakes']); out.push({ d, T }); break; }
      if (pend.length) { for (let j = 0; j < per && pend.length; j++) { const t = pend.shift(); T.push(['topic:' + t.id, t.name, '#/topic/' + t.id]); } if (k === 0) T.push(['mock', 'Section test or full mock', '#/mock']); }
      else { const z = c++ % 3; T.push(z === 1 ? ['weak', 'Weak-topic practice', '#/practice/weak'] : ['mock', 'Full subject mock', '#/mock'], ['mixed', 'Mixed practice', '#/practice/mixed']); }
      out.push({ d, T });
    }
    return out;
  }

  const V = {
    '': () => {
      const p = plan(), left = gap(today(), S.exam), n = due().length, A = act();
      if (!p.length) return html(`<h1>${left === 0 ? 'Exam day. Good luck.' : 'This exam date has passed.'}</h1><p>Topic practice and mocks remain open.</p>${examPick()}${pickBox()}`, bindSet);
      const T = p[0].T.slice(); if (n || logged(today(), 'mistakes')) if (!T.some(x => x[0] === 'mistakes')) T.push(['mistakes', `Redo ${n || ''} due mistake${n === 1 ? '' : 's'}`, '#/mistakes']);
      const ok = x => x[0] === 'mistakes' ? !n && logged(today(), 'mistakes') : x[0] === 'read' ? false : logged(today(), x[0]);
      const nx = T.find(x => !ok(x)), wk = p.slice(1, 8);
      html(`<h1>${left} day${left === 1 ? '' : 's'} to your exam</h1><p class="mut">${A.filter(t => S.done[t.id]).length} of ${A.length} topics covered. Miss a day and the plan spreads the work over the days left.</p>
      ${S.live ? '<p class="card row sp"><span>You have a mock in progress.</span><a class="btn pri" href="#/mock">Resume mock</a></p>' : ''}
      <h2>Today, ${nice(today())}</h2>${list(T.map(x => `<a href="${x[2]}"><span class="tick ${ok(x) ? 'on' : ''}">${ok(x) ? '✓' : ''}</span>${x[1]}<span class="r">${ok(x) ? 'Done' : x[0] === 'mock' ? 'Timed' : x[0].startsWith('topic') ? 'Notes + 10 questions' : ''}</span></a>`))}
      ${nx ? `<p style="margin-top:14px"><a class="btn pri" href="${nx[2]}">Start: ${nx[1]}</a></p>` : '<p style="margin-top:14px"><b>Today’s work is done.</b> <a href="#/practice/mixed">Do extra mixed practice</a></p>'}
      ${wk.length ? `<h2>Next ${wk.length} day${wk.length > 1 ? 's' : ''}</h2>${list(wk.map(x => `<div class="it"><span>${x.T.map(t => t[1]).join('; ')}</span><span class="r">${nice(x.d)}</span></div>`))}` : ''}${examPick()}${pickBox()}`, bindSet);
    },
    topics: () => html(`<h1>Topics</h1><p class="mut">Listed in study order. A topic counts as covered after one 10-question set.</p>${areasOn().map(a => { const ts = TOPICS.filter(t => t.area === a.id); return `<h2>${a.name}<span class="mut" style="font-weight:400"> · ${ts.filter(t => S.done[t.id]).length}/${ts.length}</span></h2>${list(ts.map(t => `<a href="#/topic/${t.id}"><span class="tick ${S.done[t.id] ? 'on' : ''}">${S.done[t.id] ? '✓' : ''}</span><span>${t.name}</span><span class="r">${acc(t.id) === null ? 'Not started' : pct(acc(t.id)) + ' correct'}</span></a>`))}`; }).join('')}<p style="margin-top:16px"><a class="btn" href="#/practice/mixed">Mixed practice, all topics</a></p>`),
    topic: id => { const t = byId[id]; if (!t) return V.topics(); const a = area[t.area]; html(`<h1>${t.name}</h1><p class="mut">${a.name}${acc(id) === null ? '' : ` · ${S.stats[id].n} answered, ${pct(acc(id))} correct, ${Math.round(S.stats[id].t / S.stats[id].n)} s each`}</p><div class="card"><ul class="notes" style="margin:0 0 12px;padding-left:20px">${t.notes.map(n => `<li>${n}</li>`).join('')}</ul><p style="margin:0"><b>Common trap:</b> ${t.trap}</p></div>${(n => n ? `<p class="mut">Full notes with worked examples: <a href="${n.href}">${n.label}</a></p>` : '')(noteLink(t))}<a class="btn pri" href="#/practice/${id}">Practise 10 questions</a>`); },
    practice: id => {
      const w = weak(), T = byId[id] ? [id] : id === 'weak' && w.length ? w : act().map(t => t.id);
      quiz(byId[id] ? byId[id].name : id === 'weak' && w.length ? 'Weak topics' : 'Mixed practice', Gen.draw(T, 10, { seen: S.seen }), full => { if (!full) return; if (byId[id]) { S.done[id] = S.done[id] || today(); log('topic:' + id); } else log(id === 'weak' ? 'weak' : 'mixed'); }, '#/practice/' + id);
    },
    mistakes: () => {
      const n = due().length, all = Object.keys(S.wrong).length;
      html(`<h1>Mistakes</h1><p>Every question you get wrong returns here with new numbers where possible. Answer it correctly 3 times, 1, 3 and 7 days apart, and it leaves the list.</p><div class="card row sp"><span><b>${n}</b> due now, <b>${all}</b> on the list</span>${n ? '<button class="pri" id="go">Redo due mistakes</button>' : ''}</div>${all ? '' : '<p class="mut">Nothing here yet. Wrong answers from practice and mocks are added automatically.</p>'}`, () => { if (n) $('#go').onclick = () => quiz('Mistakes', due().slice(0, 15).map(k => [k, Math.floor(Math.random() * 2 ** 31)]), full => { if (full) log('mistakes'); }, '#/mistakes'); });
    },
    mock: () => {
      if (S.live) return exam();
      const row = m => { const i = mockInfo(m); return `<div class="it"><span><b>${m.name}</b><br><span class="mut" style="font-size:.9rem">${i.n} questions · ${i.x} marks · ${m.min} min</span></span><button class="go ${m.area ? '' : 'pri'}" data-m="${m.id}">Start</button></div>`; };
      html(`<h1>Timed mocks</h1><p>${SITE.mockIntro}</p><div class="card"><table style="margin-top:0"><tr><th>Type</th><th>Correct</th><th>Wrong</th></tr><tr><td>MCQ, 1 mark</td><td>+1</td><td>−1/3</td></tr><tr><td>MCQ, 2 marks</td><td>+2</td><td>−2/3</td></tr><tr><td>MSQ or NAT</td><td>+1 or +2</td><td>0</td></tr></table><p style="margin:0">An MSQ scores only if you choose exactly the right options. Unanswered questions score 0.</p></div>
      ${list(SITE.mocks.filter(m => !m.area).map(row))}<h2>Section tests</h2>${list(SITE.mocks.filter(m => m.area && mockOn(m)).map(row))}${S.mocks.length ? `<h2>Past mocks</h2>${mockList()}` : ''}`, () => app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(mockById[b.dataset.m])));
    },
    notes: (id, anchor) => {
      const x = artById[id];
      if (!x) return html(`<h1>Notes</h1><p class="mut">Concept notes, formulas, worked examples and practice questions for every section. Each topic page links to the matching part.</p>${ART.map(a => `<h2><a href="#/notes/${a.id}">${a.title}</a></h2>${list(a.toc.filter(e => e[2] === 2).map(e => `<a href="#/notes/${a.id}/${e[0]}">${e[1]}</a>`))}`).join('')}`);
      const i = ART.indexOf(x), pv = ART[i - 1], nx = ART[i + 1], toc = x.toc.filter(e => e[2] === 2 || x.toc.filter(f => f[2] === 2).length < 3), ts = x.area ? TOPICS.filter(t => t.area === x.area) : [];
      html(`<p class="mut crumb"><a href="#/notes">Notes</a> › ${x.title}</p><h1>${x.title}</h1>
      <details class="card toc" ${innerWidth > 900 ? 'open' : ''}><summary><b>On this page</b></summary><ol>${toc.map(e => `<li><a href="#/notes/${x.id}/${e[0]}">${e[1].replace(/^[0-9A-Z]+\.\d+\s/, '')}</a></li>`).join('')}</ol></details>
      <article class="article">${x.html}</article>
      ${ts.length ? `<h2>Practise this section</h2>${list(ts.map(t => `<a href="#/topic/${t.id}"><span class="tick ${S.done[t.id] ? 'on' : ''}">${S.done[t.id] ? '✓' : ''}</span>${t.name}<span class="r">${acc(t.id) === null ? 'Not started' : pct(acc(t.id)) + ' correct'}</span></a>`))}` : ''}
      <div class="row sp pn">${pv ? `<a class="btn" href="#/notes/${pv.id}">← ${pv.title}</a>` : '<span></span>'}${nx ? `<a class="btn" href="#/notes/${nx.id}">${nx.title} →</a>` : ''}</div>`, () => {
        app.querySelectorAll('.article a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
        if (anchor) { const el = document.getElementById(anchor); if (el) requestAnimationFrame(() => el.scrollIntoView()); }
      });
      return true;
    },
    progress: () => {
      const A = act(), tot = A.reduce((a, t) => { const x = S.stats[t.id]; return x ? [a[0] + x.n, a[1] + x.c] : a; }, [0, 0]);
      html(`<h1>Progress</h1>${tot[0] ? `<p><span class="big">${pct(tot[1] / tot[0])}</span> correct over ${tot[0]} questions</p>` : '<p class="mut">Answer some questions to see your accuracy here.</p>'}
      ${areasOn().map(a => `<h2>${a.name}</h2>${list(TOPICS.filter(t => t.area === a.id).map(t => `<a href="#/topic/${t.id}">${t.name}<span class="r">${acc(t.id) === null ? '–' : `${pct(acc(t.id))} of ${S.stats[t.id].n}`}</span><span class="meter"><i style="width:${(acc(t.id) || 0) * 100}%"></i></span></a>`))}`).join('')}
      ${S.mocks.length ? `<h2>Mocks</h2>${mockList()}` : ''}
      <h2>Move to another device</h2><p>Progress is saved in this browser only. Copy the backup here, then paste and restore it on the other device.</p><div class="card"><label for="bk">Backup text</label><textarea id="bk" spellcheck="false"></textarea><div class="row" style="margin-top:10px"><button id="cp">Copy my progress</button><button id="rs">Restore from text</button><span id="msg" role="status"></span></div></div>`, () => {
        $('#cp').onclick = async () => { const b = $('#bk'); b.value = JSON.stringify(S); b.select(); try { await navigator.clipboard.writeText(b.value); $('#msg').textContent = 'Copied.'; } catch (e) { $('#msg').textContent = 'Text selected. Copy it now.'; } };
        $('#rs').onclick = () => { let o; try { o = JSON.parse($('#bk').value); if (!o || !o.stats || !o.log) throw 0; } catch (e) { return $('#msg').textContent = 'That is not a valid backup. Paste the whole text.'; } if (!confirm('Replace the progress on this device with the backup?')) return; S = clean(o); save(); V.progress(); $('#msg').textContent = 'Restored.'; };
      });
    }
  };
  const list = a => `<ul class="list">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const mockList = () => list(S.mocks.slice(-10).reverse().map(m => `<div class="it"><span>${nice(m.d)}<br><span class="mut" style="font-size:.9rem">${mockById[m.id].name} · ${m.c} of ${m.a} attempted correct</span></span><b class="r" style="color:var(--ink)">${m.s.toFixed(2)} / ${m.x}</b></div>`));
  const examPick = () => `<h2>Exam date</h2><p class="mut">Set the date on your admit card. The earliest GATE 2027 date is the default.</p><select id="ex" aria-label="Exam date">${EXAMS.map(d => `<option value="${d}" ${d === S.exam ? 'selected' : ''}>${nice(d)} 2027</option>`).join('')}</select>`;
  const pickBox = () => P ? `<h2>${P.label}</h2><p class="mut">${P.help}</p><div class="card" id="pk">${P.from.map(id => `<label class="chk"><input type="checkbox" value="${id}" ${S.pick.includes(id) ? 'checked' : ''}> ${area[id].name}</label>`).join('')}<p class="mut" id="pkm" role="status" style="margin:8px 0 0"></p></div>` : '';
  const bindSet = () => {
    $('#ex').onchange = e => { S.exam = e.target.value; save(); V[''](); };
    if (P) $('#pk').onchange = () => { const k = [...app.querySelectorAll('#pk input:checked')].map(x => x.value); if (k.length !== P.n) { $('#pkm').textContent = `Choose exactly ${P.n}.`; return; } S.pick = k; save(); V['']();  };
  };
  function html(h, f) { clearInterval(timer); onKey = null; app.innerHTML = h; if (f) f(); }
  function record(q, ok, sec) {
    const s = S.stats[q.t] = S.stats[q.t] || { n: 0, c: 0, t: 0 }; s.n++; s.c += ok ? 1 : 0; s.t += Math.min(300, sec); S.seen[q.id] = (S.seen[q.id] || 0) + 1;
    const w = S.wrong[q.id];
    if (!ok) S.wrong[q.id] = { s: q.seed, b: 0, due: plus(today(), 1) };
    else if (w && w.due <= today()) { if (w.b >= 2) delete S.wrong[q.id]; else { w.b++; w.due = plus(today(), [1, 3, 7][w.b]); } }
  }
  const tag = q => q.type === 'msq' ? '<span class="tag">MSQ · one or more correct</span>' : q.type === 'nat' ? '<span class="tag">NAT · type a number</span>' : '';
  const opts = (q, f) => q.type === 'nat' ? '' : `<div class="opts ${q.type === 'msq' ? 'multi' : ''}">${q.o.map((o, i) => `<button class="opt ${f(i)}" data-i="${i}" ${q.type === 'msq' ? `aria-pressed="${/sel/.test(f(i))}"` : ''}><span class="k">${LET[i]}</span><span>${o}</span></button>`).join('')}</div>`;
  const natBox = v => `<div class="nat"><label for="nat">Your answer</label><input id="nat" type="text" inputmode="decimal" autocomplete="off" value="${esc(v || '')}"></div>`;
  const shown = (q, a) => q.type === 'nat' ? `<b>${q.ans}</b>${q.lo !== q.hi ? ` <span class="mut">(accepted ${Gen.num(q.lo, 4)} to ${Gen.num(q.hi, 4)})</span>` : ''}` : q.type === 'msq' ? q.a.map(i => LET[i]).join(', ') : LET[q.a];

  function quiz(name, refs, finish, again) {
    let i = 0, right = 0, t0; const miss = [];
    if (!refs.length) return html('<h1>No questions here yet</h1><p><a href="#/topics">Back to topics</a></p>');
    const show = () => {
      const q = Gen.make(...refs[i]); t0 = Date.now(); let done = false, sel = [];
      const btn = q.type === 'mcq' ? '' : `<button class="pri" id="chk" ${q.type === 'msq' ? 'disabled' : ''}>Check answer</button> `;
      html(`<div class="row sp mut"><span>${name}</span><span>Question ${i + 1} of ${refs.length} · ${q.m} mark${q.m > 1 ? 's' : ''}</span></div><div class="card" style="margin-top:10px">${tag(q)}<div class="q">${q.q}</div>${q.type === 'nat' ? natBox('') : opts(q, () => '')}<div id="sol" aria-live="polite"></div></div><div class="row" id="act">${btn}<button id="skip">I don’t know, show me</button></div>`, () => {
        const ans = k => {
          if (done) return; done = true; const ok = Gen.grade(q, k) === true; if (ok) right++; else miss.push(q.t); record(q, ok, (Date.now() - t0) / 1000); save();
          if (q.type === 'nat') { const b = $('#nat'); b.disabled = true; b.classList.add(ok ? 'ok' : 'no'); }
          else app.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; const good = q.type === 'msq' ? q.a.includes(j) : j === q.a, mine = q.type === 'msq' ? (k || []).includes(j) : j === k; if (good) b.classList.add('ok'); else if (mine) b.classList.add('no'); });
          $('#act').remove(); $('#sol').innerHTML = `<div class="sol"><p class="v ${ok ? 'g' : 'b'}">${ok ? 'Correct' : `Answer: ${shown(q)}`}</p><p>${q.s}</p><button class="pri" id="nx">${i + 1 < refs.length ? 'Next question' : 'See result'}</button></div>`;
          $('#nx').onclick = next; $('#nx').focus();
        };
        if (q.type === 'mcq') app.querySelectorAll('.opt').forEach(b => b.onclick = () => ans(+b.dataset.i));
        if (q.type === 'msq') { const tog = j => { if (done) return; sel = sel.includes(j) ? sel.filter(x => x !== j) : sel.concat(j); app.querySelectorAll('.opt').forEach((b, z) => { b.classList.toggle('sel', sel.includes(z)); b.setAttribute('aria-pressed', sel.includes(z)); }); $('#chk').disabled = !sel.length; }; app.querySelectorAll('.opt').forEach(b => b.onclick = () => tog(+b.dataset.i)); $('#chk').onclick = () => ans(sel.slice().sort()); onKey = e => { const k = 'abcd'.indexOf(e.key.toLowerCase()); if (k >= 0) tog(k); else if (e.key === 'Enter' && sel.length) ans(sel.slice().sort()); }; }
        if (q.type === 'nat') { const b = $('#nat'), go = () => { if (b.value.trim() !== '' && isFinite(parseFloat(b.value.replace(/,/g, '')))) ans(b.value.trim()); else b.focus(); }; $('#chk').onclick = go; b.onkeydown = e => { if (e.key === 'Enter') go(); }; b.focus(); }
        if (q.type === 'mcq') onKey = e => { const k = 'abcd'.indexOf(e.key.toLowerCase()), n = '1234'.indexOf(e.key); if (Math.max(k, n) >= 0) ans(Math.max(k, n)); };
        $('#skip').onclick = () => ans(null);
      });
    };
    const next = () => { if (++i < refs.length) { show(); scrollTo(0, 0); } else { finish(true); save(); const m = [...new Set(miss)]; html(`<h1>${right} of ${refs.length} correct</h1><p>${miss.length ? 'The ones you missed are on your mistakes list and come back tomorrow.' : 'Clean set.'}</p>${m.length ? `<h2>Reread</h2>${list(m.map(t => `<a href="#/topic/${t}">${byId[t].name}</a>`))}` : ''}<p class="row" style="margin-top:18px"><a class="btn pri" href="#/">Back to today</a>${again === '#/mistakes' ? '' : '<button id="ag">Another 10</button>'}</p>`, () => { if ($('#ag')) $('#ag').onclick = route; }); } };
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
    const go = i => { spent[L.i] += (Date.now() - since) / 1000; since = Date.now(); L.i = i; save(); draw(); };
    const draw = () => {
      const i = L.i, q = Q[i], a = L.a[i];
      html(`<div class="row sp"><span class="mut">${M.name} · Question ${i + 1} of ${Q.length} · ${q.m} mark${q.m > 1 ? 's' : ''}</span><span class="time" id="tm" role="timer"></span></div><div class="pal">${Q.map((_, j) => `<button data-j="${j}" class="${L.a[j] !== null ? 'an' : ''} ${L.mk[j] ? 'mk' : ''} ${j === i ? 'cur' : ''}" aria-label="Question ${j + 1}${L.a[j] !== null ? ', answered' : ''}${L.mk[j] ? ', marked for review' : ''}">${j + 1}</button>`).join('')}</div>
      <div class="card">${tag(q)}<div class="q">${q.q}</div>${q.type === 'nat' ? natBox(a) : opts(q, k => (q.type === 'msq' ? (a || []).includes(k) : a === k) ? 'sel' : '')}<div class="row"><button id="cl" ${a === null ? 'disabled' : ''}>Clear answer</button><button id="mk" aria-pressed="${L.mk[i]}">${L.mk[i] ? 'Unmark' : 'Mark for review'}</button></div></div>
      <div class="row sp"><button id="pv" ${i ? '' : 'disabled'}>Previous</button>${i + 1 < Q.length ? '<button class="pri" id="nx">Save and next</button>' : ''}<button id="sb" class="${i + 1 < Q.length ? '' : 'pri'}">Submit mock</button></div>`, () => {
        if (q.type === 'mcq') app.querySelectorAll('.opt').forEach(b => b.onclick = () => { L.a[i] = +b.dataset.i; go(i); });
        if (q.type === 'msq') app.querySelectorAll('.opt').forEach(b => b.onclick = () => { const j = +b.dataset.i, c = L.a[i] || [], v = c.includes(j) ? c.filter(x => x !== j) : c.concat(j).sort(); L.a[i] = v.length ? v : null; go(i); });
        if (q.type === 'nat') { const b = $('#nat'); b.oninput = () => { const v = b.value.trim(); L.a[i] = v && /^-?[\d.,]{0,20}$/.test(v) ? v : null; save(); const p = app.querySelector(`.pal [data-j="${i}"]`); p.classList.toggle('an', L.a[i] !== null); $('#cl').disabled = L.a[i] === null; }; }
        app.querySelectorAll('.pal button').forEach(b => b.onclick = () => go(+b.dataset.j));
        $('#cl').onclick = () => { L.a[i] = null; go(i); }; $('#mk').onclick = () => { L.mk[i] = !L.mk[i]; go(i); }; $('#pv').onclick = () => go(i - 1); if ($('#nx')) $('#nx').onclick = () => go(i + 1);
        $('#sb').onclick = () => { const u = L.a.filter(x => x === null).length; if (confirm(u ? `Submit with ${u} unanswered?` : 'Submit the mock?')) { go(i); submit(); } };
        timer = setInterval(tick, 500); tick();
      });
    };
    const submit = () => {
      clearInterval(timer); let sc = 0, c = 0, a = 0; const by = {}, A = L.a;
      Q.forEach((q, i) => { const ar = byId[q.t].area, b = by[ar] = by[ar] || { s: 0, x: 0 }; b.x += q.m; const g = Gen.grade(q, A[i]); if (g === null) return; a++; c += g; const d = g ? q.m : q.type === 'mcq' ? -q.m / 3 : 0; sc += d; b.s += d; record(q, g, spent[i]); });
      const X = Q.reduce((s, q) => s + q.m, 0); S.live = null; S.mocks.push({ d: today(), id: M.id, s: Math.round(sc * 100) / 100, x: X, c, a }); log('mock'); save(); scrollTo(0, 0);
      const neg = Q.reduce((s, q, i) => s + (q.type === 'mcq' && Gen.grade(q, A[i]) === false ? q.m / 3 : 0), 0);
      const mine = (q, v) => v === null ? 'Unanswered' : q.type === 'nat' ? 'You typed ' + esc(v) : q.type === 'msq' ? 'You chose ' + v.map(j => LET[j]).join(', ') : 'You chose ' + LET[v];
      html(`<h1>Mock result</h1><p><span class="big">${sc.toFixed(2)}</span> out of ${X}</p><p>${c} correct, ${a - c} wrong, ${Q.length - a} unanswered. Negative marking cost ${neg.toFixed(2)} marks.</p>${Object.keys(by).length > 1 ? `<table><tr><th>Section</th><th>Score</th></tr>${Object.entries(by).map(([k, b]) => `<tr><td>${area[k].name}</td><td>${b.s.toFixed(2)} / ${b.x}</td></tr>`).join('')}</table>` : ''}
      <h2>Solutions</h2>${Q.map((q, i) => { const g = Gen.grade(q, A[i]); return `<div class="card"><p class="mut">Question ${i + 1} · ${byId[q.t].name} · <b class="v ${g ? 'g' : g === null ? '' : 'b'}">${g ? 'Correct, +' + q.m : g === null ? 'Unanswered, 0' : q.type === 'mcq' ? 'Wrong, −' + q.m + '/3' : 'Wrong, 0'}</b></p>${tag(q)}<div class="q">${q.q}</div>${q.type === 'nat' ? '' : opts(q, k => (q.type === 'msq' ? q.a.includes(k) : k === q.a) ? 'ok' : (q.type === 'msq' ? (A[i] || []).includes(k) : k === A[i]) ? 'no' : '').replace(/<button /g, '<button disabled ')}<div class="sol"><p class="mut" style="margin-bottom:6px">${mine(q, A[i])}. Answer: ${shown(q)}</p>${q.s}</div></div>`; }).join('')}<a class="btn pri" href="#/">Back to today</a>`);
    };
    draw();
  }
  function route() { const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/'), v = Object.hasOwn(V, a) ? a : ''; document.querySelectorAll('nav a').forEach(x => { const h = x.getAttribute('href').slice(2); if (h === (['topic', 'practice'].includes(v) ? 'topics' : v)) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); }); const keep = V[v](b, c); if (!(keep && c)) scrollTo(0, 0); }
  addEventListener('hashchange', route); addEventListener('keydown', e => { if (onKey && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) onKey(e); });
  route();
})();
