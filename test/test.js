// Run: node test/test.js
// Builds every template on many seeds and checks the question shape, reproducibility and text.
// Python questions are run through python3, SQL questions through SQLite, and many numeric
// answers are re-solved independently from the data the question shows.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const G = require(path.join(root, 'js/gen.js'));
[...html.matchAll(/src="(js\/q-[\w-]+\.js)"/g)].forEach(m => require(path.join(root, m[1])));
const B = require(path.join(root, 'js/bank.js')); G.addBank(B);
const PQ = path.join(root, 'js/pyq.js'); if (fs.existsSync(PQ)) G.addPYQ(require(PQ));
const TOPICS = require(path.join(root, 'js/notes.js')), SITE = require(path.join(root, 'js/config.js'));
const V = fs.existsSync(path.join(__dirname, 'solvers.js')) ? require('./solvers.js') : {};
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const strip = s => s.replace(/<[^>]+>/g, '');
const val = o => { const t = strip(o).replace(/,/g, '').replace(/−/g, '-').trim(), m = t.match(/^(-?\d+)\/(\d+)$/); return m ? m[1] / m[2] : /^-?\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
const answer = q => q.type === 'nat' ? (q.lo + q.hi) / 2 : q.type === 'msq' ? null : val(q.o[q.a]);

let n = 0, bad = 0, solved = 0; const ext = [], byId = {}, fail = (id, s, q, why) => { byId[id] = (byId[id] || 0) + 1; if (byId[id] <= 2 && bad < 60) console.log('FAIL', id, 'seed', s, why, '\n  ', strip(q.q).slice(0, 220)); bad++; };
for (const id in G.T) {
  const runs = G.T[id].bank ? 2 : 250;
  for (let s = 1; s <= runs; s++) {
    let q; try { q = G.make(id, s * 7919); } catch (e) { console.log('THROW', id, s, e.message); bad++; break; } n++;
    const txt = JSON.stringify([q.q, q.o, q.s, q.ans]);
    if (/undefined|NaN|Infinity|\[object/.test(txt)) fail(id, s, q, 'bad text');
    if (/\d\.\d{6,}/.test(strip(q.q + (q.o || []).join(' ') + q.s))) fail(id, s, q, 'float noise');
    if (!q.s || strip(q.s).length < 20) fail(id, s, q, 'missing explanation');
    if (JSON.stringify(G.make(id, s * 7919)) !== JSON.stringify(q)) fail(id, s, q, 'not reproducible');
    if (q.type === 'nat') { if (!(isFinite(q.lo) && isFinite(q.hi) && q.lo <= q.hi) || G.grade(q, String(val(q.ans))) !== true) fail(id, s, q, 'nat range ' + q.ans + ' ' + q.lo + ' ' + q.hi); }
    else {
      if (q.o.length !== 4 || new Set(q.o).size !== 4) fail(id, s, q, 'options ' + q.o.join(' | '));
      if (q.type === 'msq' && !(Array.isArray(q.a) && q.a.length >= 1 && q.a.every(i => i >= 0 && i < 4))) fail(id, s, q, 'msq answer');
      if (q.type === 'mcq' && !(q.a >= 0 && q.a < 4)) fail(id, s, q, 'mcq answer');
      if (q.type === 'mcq' && !(q.chk && q.chk.py) && isFinite(answer(q)) && q.o.filter(o => Math.abs(val(o) - answer(q)) < 1e-9).length > 1) fail(id, s, q, 'two equal options');
    }
    if (V[id]) { let want; try { want = V[id](q); } catch (e) { fail(id, s, q, "solver could not read the question: " + e.message); continue; } if (want !== null && want !== undefined) { solved++; const got = q.type === 'mcq' ? q.o[q.a] : q.type === 'nat' ? null : q.a.map(i => q.o[i]).sort().join('|'); const ok = q.type === 'nat' ? typeof want === 'number' && want >= q.lo - 1e-6 * Math.max(1, Math.abs(want)) && want <= q.hi + 1e-6 * Math.max(1, Math.abs(want)) : typeof want === 'number' ? Math.abs(val(got) - want) < 1e-6 : got === want; if (!ok) fail(id, s, q, `re-solved ${want}, site says ${q.type === 'nat' ? q.ans : got}`); } }
    if (G.T[id].pyq && !/^GATE (DA|XE) \d{4} · (XE-[A-H] · )?Q\.\d+$/.test(q.src || '')) fail(id, s, q, 'bad PYQ source label ' + q.src);
    const c = q.chk || {};
    if (c.py) ext.push({ kind: 'py', id, s, code: c.py, want: c.out });
    if (c.sql) ext.push({ kind: 'sql', id, s, code: c.sql, q: c.q, lo: q.lo, hi: q.hi });
    if (G.T[id].bank && q.type === 'mcq' && /<pre><code>/.test(q.q) && /print/.test(q.q)) ext.push({ kind: 'py', id, s, code: unesc(q.q.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/)[1]), want: unesc(strip(q.o[q.a].replace(/<br>/g, '\n'))) });
    if (c.g) { const { n: N, E, s: S, t } = c.g, d = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => i === j ? 0 : Infinity)); E.forEach(([a, b, w]) => { d[a][b] = Math.min(d[a][b], w); d[b][a] = Math.min(d[b][a], w); }); for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]); solved++; if (G.grade(q, String(d[S][t])) !== true) fail(id, s, q, 'Floyd says ' + d[S][t]); }
    if (c.dsep) { // independence checked numerically with random CPTs
      const { E, items } = c.dsep, par = [0, 1, 2, 3, 4].map(v => E.filter(e => e[1] === v).map(e => e[0]));
      for (const [x, y, Z, claim] of items) {
        let indep = true; for (let tr = 0; tr < 2 && indep; tr++) {
          const cpt = par.map(p => Array.from({ length: 1 << p.length }, () => .05 + .9 * Math.random())), J = [];
          for (let m = 0; m < 32; m++) { let p = 1; for (let v = 0; v < 5; v++) { const k = par[v].reduce((a, u, i) => a | ((m >> u & 1) << i), 0), t = cpt[v][k]; p *= m >> v & 1 ? t : 1 - t; } J.push(p); }
          for (let z = 0; z < 1 << Z.length && indep; z++) { const P = (fx, fy) => J.reduce((s, p, m) => s + (Z.every((v, i) => (m >> v & 1) === (z >> i & 1)) && (fx < 0 || (m >> x & 1) === fx) && (fy < 0 || (m >> y & 1) === fy) ? p : 0), 0), pz = P(-1, -1); if (Math.abs(P(1, 1) * pz - P(1, -1) * P(-1, 1)) > 1e-9) indep = false; }
        }
        solved++; if (indep !== claim) fail(id, s, q, `d-separation claim ${claim} but numeric independence ${indep}`);
      }
    }
  }
}
// Python and SQLite checks in one python3 process
if (ext.length) {
  const runner = `import sys, json, io, contextlib, sqlite3\nout = []\nfor t in json.load(sys.stdin):\n    if t['kind'] == 'py':\n        b = io.StringIO()\n        try:\n            with contextlib.redirect_stdout(b):\n                exec(t['code'], {'__name__': '__main__'})\n            out.append(b.getvalue().strip())\n        except Exception as e:\n            out.append('EXC ' + repr(e))\n    else:\n        try:\n            c = sqlite3.connect(':memory:'); c.executescript(t['code'])\n            out.append(c.execute(t['q']).fetchone()[0])\n        except Exception as e:\n            out.append('EXC ' + repr(e))\nprint(json.dumps(out))`;
  const res = JSON.parse(execFileSync('python3', ['-c', runner], { input: JSON.stringify(ext), maxBuffer: 1 << 26 }).toString());
  ext.forEach((t, i) => { solved++; const r = res[i]; const ok = t.kind === 'py' ? r === t.want : r >= t.lo - 1e-6 && r <= t.hi + 1e-6; if (!ok && bad++ < 40) console.log('FAIL', t.id, 'seed', t.s, t.kind, 'expected', t.kind === 'py' ? JSON.stringify(t.want) : `${t.lo}..${t.hi}`, 'got', JSON.stringify(r)); });
}
// Coverage: every topic has templates, every mock part can be filled
const byT = {}; Object.values(G.T).forEach(x => byT[x.t] = (byT[x.t] || 0) + 1);
TOPICS.forEach(t => { if ((byT[t.id] || 0) < 3) { console.log('thin topic', t.id, byT[t.id] || 0); bad++; } if (!SITE.areas.some(a => a.id === t.area)) { console.log('topic with unknown area', t.id); bad++; } });
Object.keys(G.T).forEach(i => { if (!TOPICS.some(t => t.id === G.T[i].t)) { console.log('no topic for', i); bad++; } });
const pickAll = { pick: SITE.pick ? SITE.pick.from.slice(0, SITE.pick.n) : [] };
SITE.mocks.forEach(m => (typeof m.parts === 'function' ? m.parts(pickAll) : m.parts).forEach(([areas, mk, cnt]) => {
  const ids = Object.keys(G.T).filter(k => G.T[k].m === mk && areas.includes(TOPICS.find(t => t.id === G.T[k].t).area));
  if (!ids.length) { console.log('mock', m.id, 'cannot fill', areas.join('+'), mk + '-mark'); bad++; }
  else if (ids.length < cnt) console.log('note: mock', m.id, areas.join('+'), `${mk}-mark has ${ids.length} templates for ${cnt} questions (some repeat with new numbers)`);
}));
if (Object.keys(byId).length) console.log('failures by template:', JSON.stringify(byId));
// Notes: every topic links to a real section, no article sends the reader to GitHub
const AP = path.join(root, 'js/articles.js');
if (fs.existsSync(AP)) { const ART = require(AP); TOPICS.forEach(t => { const a = ART.find(x => x.area === t.area), r = (SITE.refs || {})[t.id]; if (!a) { console.log('no notes article for area', t.area); bad++; } else if (!r || !a.toc.some(e => e[0] === 's' + r.replace('.', '-'))) { console.log('topic', t.id, 'has no matching notes section', r); bad++; } }); ART.forEach(a => { if (/github\.com/i.test(a.html)) { console.log('article', a.id, 'links to GitHub'); bad++; } if (/href="#(?!\/notes)/.test(a.html)) { console.log('article', a.id, 'has a hash link the router cannot follow'); bad++; } }); console.log(`${ART.length} notes articles, ${ART.reduce((s, a) => s + a.toc.filter(e => e[2] === 2).length, 0)} sections`); }
else { console.log('missing js/articles.js'); bad++; }
const nP = Object.values(G.T).filter(x => x.pyq).length; if (nP) console.log(`${nP} previous-year questions from ${new Set(Object.values(G.T).filter(x => x.pyq).map(x => x.pyq.split(' · ')[0])).size} paper(s)`);
const kinds = Object.keys(G.T).reduce((a, k) => { const q = G.make(k, 1); a[q.type] = (a[q.type] || 0) + 1; return a; }, {});
console.log(`${Object.keys(G.T).length} templates (${Object.entries(kinds).map(([k, v]) => v + ' ' + k.toUpperCase()).join(', ')}), ${n} questions built, ${solved} answers checked independently, ${bad} problems`);
// ---- calculator engine ----
{
  const C = require('../js/calc.js'); let cb = 0;
  const T = [['2+3×4', 14], ['2^3^2', 512], ['−2^2', -4], ['5!', 120], ['sin(30)', 0.5], ['sin(180)', 0], ['tan(45)', 1], ['ln(e)', 1], ['log(1000)', 3], ['log₂(8)', 3], ['27 yroot 3', 3], ['−8 yroot 3', -2], ['8 logbase 2', 3], ['17 mod 5', 2], ['50%', 0.5], ['6.02E23', 6.02e23], ['1.5E−3', 0.0015], ['2π', 2 * Math.PI], ['(1+2)(3+4)', 21], ['√(16)', 4], ['abs(−5)', 5], ['2^−1', 0.5], ['sin⁻¹(1)', 90], ['sin(30', 0.5], ['3^2!', 9], ['2×−3', -6]];
  for (const [e, v] of T) { const r = C.evaluate(e, { deg: true }); if (Math.abs(r - v) > 1e-9 * Math.max(1, Math.abs(v))) { cb++; console.log('calc', e, r, v); } }
  if (Math.abs(C.evaluate('sin(π÷2)', { deg: false }) - 1) > 1e-12) { cb++; console.log('calc rad'); }
  for (const e of ['5÷0', 'tan(90)', 'ln(0)', '√(−4)', '2.5!', 'sin⁻¹(2)', '2++', '()', '3 mod 0']) try { C.evaluate(e, { deg: true }); cb++; console.log('calc: no error for', e); } catch (x) { if (!x.calc) { cb++; console.log('calc raw error', e); } }
  if (cb) { console.log(cb + ' calculator problems'); bad += cb; } else console.log(`calculator: ${T.length + 10} checks passed`);
}

process.exit(bad ? 1 : 0);
