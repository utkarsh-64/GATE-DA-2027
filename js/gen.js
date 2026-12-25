/* Question engine. Every question is reproducible from (template id, seed).
   Question shapes:
     MCQ  { q, o: [4 options], a: index, s }
     MSQ  { type: 'msq', q, o: [4 options], a: [indices], s }
     NAT  { type: 'nat', q, ans: shown answer, lo, hi, s }            */
(function (root) {
  let rnd = Math.random;
  const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = () => rnd();
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const lcm = (a, b) => a / gcd(a, b) * b;
  const C = (n, r) => { if (r < 0 || r > n) return 0; let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return Math.round(x); };
  const F = n => n < 2 ? 1 : n * F(n - 1);
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return d / g === 1 ? '' + n / g : n / g + '/' + d / g; };
  const round = (x, dp = 2) => { const k = 10 ** dp; return Math.round((x + Math.sign(x) * 1e-12) * k) / k; };
  const num = (x, dp = 2) => { const r = round(x, dp); return (Object.is(r, -0) ? 0 : r).toLocaleString('en-IN', { maximumFractionDigits: dp }); };
  const T = {}; // id -> {t: topic, m: marks, f, k: kind}
  const def = (t, id, m, f) => { if (T[id]) throw Error('duplicate template ' + id); T[id] = { t, m, f }; };

  // MCQ with numeric answer; wrong = likely mistakes. u: {p prefix, s suffix, int, step, dp, neg}
  function N(q, a, wrong, s, u = {}) {
    const dp = u.dp ?? 2, fmt = x => (u.p || '') + num(x, dp) + (u.s || ''), seen = new Set([fmt(a)]), o = [];
    const add = x => { const k = fmt(x); if (o.length < 3 && isFinite(x) && (u.neg || x > 0 || a <= 0) && !seen.has(k) && (!u.int || Number.isInteger(round(x, 6)))) { seen.add(k); o.push(k); } };
    wrong.forEach(add);
    const step = u.step || (Number.isInteger(a) ? Math.max(1, Math.round(Math.abs(a) / 10)) : Math.abs(a) / 10 || 1);
    for (let i = 1; o.length < 3 && i < 200; i++) { add(a + i * step); add(a - i * step); }
    return X(q, fmt(a), o, s);
  }
  // MCQ with text answers
  function X(q, a, wrong, s) {
    const o = [a]; wrong.forEach(w => { if (o.length < 4 && !o.includes(w)) o.push(w); });
    if (o.length < 4) throw Error('options: ' + q);
    const z = shuf(o); return { q, o: z, a: z.indexOf(a), s };
  }
  // MCQ with a fraction answer n/d
  function Q(q, n, d, wrong, s) {
    const w = wrong.filter(([a, b]) => a > 0 && b > 0 && a <= b);
    for (let i = 1; i < 12; i++) { w.push([n + i, d]); if (n - i > 0) w.push([n - i, d]); }
    return X(q, fr(n, d), w.filter(([a, b]) => a <= b).map(([a, b]) => fr(a, b)), s);
  }
  // MSQ: ok = true statements, no = false statements; 4 options with 1 to 3 (sometimes 4) correct
  function MS(q, ok, no, s) {
    ok = shuf(ok); no = shuf(no);
    let k = Math.min(ok.length, ri(1, 3)); if (no.length < 4 - k) k = 4 - no.length; if (k > ok.length) throw Error('msq options: ' + q);
    const right = ok.slice(0, k), o = shuf(right.concat(no.slice(0, 4 - k)));
    return { type: 'msq', q, o, a: right.map(x => o.indexOf(x)).sort(), s };
  }
  // NAT: value and accepted range. u: {dp, tol (absolute), rel (relative, default 0.5%), unit, hint}
  function NT(q, v, s, u = {}) {
    const dp = u.dp ?? (Number.isInteger(round(v, 6)) ? 0 : 2), r = round(v, dp);
    const tol = u.tol ?? (dp ? Math.max(10 ** -dp, Math.abs(v) * (u.rel ?? 0.005)) : 0);
    const lo = round(v - tol, dp + 1), hi = round(v + tol, dp + 1);
    return { type: 'nat', q: q + (u.hint ? ` <span class="mut">(${u.hint})</span>` : dp ? ` <span class="mut">(Round off to ${dp} decimal place${dp > 1 ? 's' : ''}.)</span>` : ''), ans: num(r, dp) + (u.unit || ''), lo, hi, s };
  }

  /* ---------- Public API ---------- */
  // Bank rows: array = MCQ [m, q, correct, w1, w2, w3, s]; {m, q, ok:[], no:[], s} = MSQ; {m, q, nat, dp, tol, s} = NAT
  function addBank(b) {
    for (const t in b) b[t].forEach((r, i) => {
      const id = t + '-b' + i;
      if (Array.isArray(r)) { const [m, q, a, w1, w2, w3, s] = r; T[id] = { t, m, bank: 1, f: () => X(q, a, [w1, w2, w3], s) }; }
      else if (r.ok) T[id] = { t, m: r.m, bank: 1, f: () => MSfixed(r) };
      else T[id] = { t, m: r.m, bank: 1, f: () => NT(r.q, r.nat, r.s, { dp: r.dp, tol: r.tol, unit: r.unit }) };
    });
  }
  // Previous-year questions keep the official option order (so they match the answer key) and carry their source.
  // { m, src: 'GATE DA 2024 · Q.13', q, o: [A, B, C, D], a: index (MCQ) or [indices] (MSQ), s }   or   { m, src, q, nat: shown, lo, hi, s }
  function addPYQ(b) {
    for (const t in b) b[t].forEach(r => {
      const id = 'pyq-' + r.src.toLowerCase().replace(/gate\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (T[id]) throw Error('duplicate PYQ ' + r.src);
      const f = r.nat !== undefined ? () => ({ type: 'nat', q: r.q, ans: String(r.nat), lo: r.lo ?? +r.nat, hi: r.hi ?? +r.nat, s: r.s }) : Array.isArray(r.a) ? () => ({ type: 'msq', q: r.q, o: r.o.slice(), a: r.a.slice().sort(), s: r.s }) : () => ({ q: r.q, o: r.o.slice(), a: r.a, s: r.s });
      T[id] = { t, m: r.m, bank: 1, pyq: r.src, f };
    });
  }
  // A bank MSQ keeps exactly its listed options; only their order changes
  function MSfixed(r) { const o = shuf(r.ok.concat(r.no)); if (o.length !== 4) throw Error('bank msq needs 4 options: ' + r.q); return { type: 'msq', q: r.q, o, a: r.ok.map(x => o.indexOf(x)).sort(), s: r.s }; }
  function make(id, seed) { const e = T[id]; if (!e) return null; rnd = seeded(seed); try { return Object.assign({ id, seed, t: e.t, m: e.m, type: 'mcq' }, e.pyq ? { src: e.pyq } : {}, e.f()); } finally { rnd = Math.random; } }
  const newSeed = () => Math.floor(Math.random() * 2 ** 31);
  // Draw n refs from topics; no template repeats until every one is used. Bank items least recently seen come first.
  function draw(topics, n, o = {}) {
    const ids = Object.keys(T).filter(k => topics.includes(T[k].t) && (!o.m || T[k].m === o.m) && !(o.not || []).includes(k)), out = [], seen = o.seen || {};
    while (out.length < n && ids.length) {
      const p = shuf(ids).sort((a, b) => (T[a].bank ? seen[a] || 0 : 0) - (T[b].bank ? seen[b] || 0 : 0));
      for (const id of p) if (out.length < n && (!T[id].bank || !out.some(x => x[0] === id))) out.push([id, newSeed()]);
      if (ids.every(i => T[i].bank)) break;
    }
    return o.keep ? out : shuf(out);
  }
  // Is an answer correct? a: index (mcq), array (msq), string (nat). null = unanswered.
  function grade(q, a) {
    if (a === null || a === undefined || a === '') return null;
    if (q.type === 'msq') return Array.isArray(a) && a.length === q.a.length && a.slice().sort().every((x, i) => x === q.a[i]);
    if (q.type === 'nat') { const v = parseFloat(String(a).replace(/,/g, '')); return isFinite(v) && v >= q.lo - 1e-9 && v <= q.hi + 1e-9; }
    return a === q.a;
  }
  const api = { T, make, draw, addBank, addPYQ, grade, def, N, X, Q, MS, NT, ri, R, pick, shuf, gcd, lcm, C, F, fr, num, round };
  if (typeof module !== 'undefined') module.exports = api; else root.Gen = api;
})(typeof self !== 'undefined' ? self : this);
