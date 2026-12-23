/* Databases and warehousing templates */
(function (root) {
  const G = typeof module !== 'undefined' ? require('./gen.js') : root.Gen;
  const { def, N, X, MS, NT, ri, R, pick, shuf, C, num } = G;
  const tbl = (name, cols, rows) => `<table><tr><th colspan="${cols.length}">${name}</th></tr><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x === null ? '<i>NULL</i>' : x}</td>`).join('')}</tr>`).join('')}</table>`;
  const sqlv = x => x === null ? 'NULL' : typeof x === 'number' ? x : `'${x}'`;
  const ddl = (name, cols, rows) => `CREATE TABLE ${name}(${cols.join(', ')}); ` + rows.map(r => `INSERT INTO ${name} VALUES(${r.map(sqlv).join(', ')});`).join(' ');
  const AT = 'ABCDEF';

  /* ---------- ER model ---------- */
  def('b-er', 'be-tables', 2, () => {
    const ents = shuf(['Student', 'Course', 'Teacher', 'Department', 'Project', 'Employee', 'Club']).slice(0, ri(3, 4)); const rel = [], used = new Set();
    for (let i = 0; i < ents.length + 1; i++) { const a = ri(0, ents.length - 1), b = ri(0, ents.length - 1); if (a === b || used.has(a + '-' + b) || used.has(b + '-' + a)) continue; used.add(a + '-' + b); rel.push([a, b, pick(['1:1', '1:N', 'M:N', 'M:N', '1:N'])]); }
    if (!rel.length) rel.push([0, 1, 'M:N']);
    const mv = R() < .6 ? ri(0, ents.length - 1) : -1, wk = R() < .5;
    const n = ents.length + rel.filter(r => r[2] === 'M:N').length + (mv >= 0 ? 1 : 0) + (wk ? 1 : 0);
    return NT(`An ER diagram has the strong entity sets ${ents.join(', ')}${wk ? `, and a weak entity set Dependent owned by ${ents[0]}` : ''}. The relationships are ${rel.map(([a, b, c]) => `${ents[a]}–${ents[b]} (${c}, partial participation)`).join(', ')}.${mv >= 0 ? ` ${ents[mv]} has a multivalued attribute Phone.` : ''} What is the minimum number of relational tables needed?`, n, `Each strong entity needs a table (${ents.length}). ${wk ? 'The weak entity needs its own table, keyed by the owner key plus its partial key (1). ' : ''}Each M:N relationship needs a table (${rel.filter(r => r[2] === 'M:N').length}). 1:N and 1:1 relationships fold into an existing table as a foreign key (0). ${mv >= 0 ? 'A multivalued attribute needs its own table (1). ' : ''}Total <b>${n}</b>.`);
  });
  def('b-er', 'be-super', 1, () => {
    const n = ri(4, 7), v = ri(0, 3), atts = AT.slice(0, Math.min(n, 6)) + (n > 6 ? 'G' : ''), keys = [['A'], ['A', 'B'], ['AB'], ['AB', 'C']][v];
    const isSup = m => keys.some(k => [...k].every(c => m >> atts.indexOf(c) & 1)); let cnt = 0; for (let m = 1; m < 1 << n; m++) if (isSup(m)) cnt++;
    const why = [`Any superset of {A}: the other ${n - 1} attributes are free, 2<sup>${n - 1}</sup>`, `Supersets of A or of B: 2<sup>${n - 1}</sup> + 2<sup>${n - 1}</sup> − 2<sup>${n - 2}</sup> (those containing both are counted twice)`, `Supersets of {A, B}: 2<sup>${n - 2}</sup>`, `Supersets of AB or of C: 2<sup>${n - 2}</sup> + 2<sup>${n - 1}</sup> − 2<sup>${n - 3}</sup>`][v];
    return NT(`A relation R(${[...atts].join(', ')}) has ${keys.length > 1 ? 'exactly two candidate keys, ' + keys.map(k => '{' + [...k].join(', ') + '}').join(' and ') : 'exactly one candidate key, {' + [...keys[0]].join(', ') + '}'}. How many super keys does R have?`, cnt, `A super key is any set of attributes containing a candidate key. ${why} = <b>${cnt}</b>.`);
  });

  /* ---------- Relational algebra ---------- */
  def('b-ra', 'br-size', 1, () => {
    const p = ri(2, 30) * 10, q = ri(2, 20) * 5, v = ri(0, 3);
    const L = [[`R(A, B) has ${p} tuples and S(B, C) has ${q} tuples. B is the primary key of S, and R.B is a foreign key referencing S.B with no NULLs. How many tuples are in R ⋈ S?`, p, `Every R tuple matches exactly one S tuple through its foreign key: <b>${p}</b>.`], [`R(A, B) has ${p} tuples and S(C, D) has ${q} tuples. How many tuples are in the natural join R ⋈ S?`, p * q, `No attribute is shared, so the natural join is the Cartesian product: ${p} × ${q} = <b>${p * q}</b>.`], [`R(A, B) has ${p} tuples and S(B, C) has ${q} tuples, and B is a key of S. What is the maximum possible number of tuples in R ⋈ S?`, p, `Each R tuple can match at most one S tuple because B is a key of S: at most <b>${p}</b>.`], [`R and S are union-compatible, with ${p} and ${q} distinct tuples. What is the minimum possible number of tuples in R ∪ S?`, Math.max(p, q), `The union is smallest when the smaller relation is contained in the larger: max(${p}, ${q}) = <b>${Math.max(p, q)}</b>.`]][v];
    return NT(L[0], L[1], L[2]);
  });
  def('b-ra', 'br-eval', 2, () => {
    const As = ['a1', 'a2', 'a3', 'a4'], Bs = ['b1', 'b2', 'b3'], v = ri(0, 3);
    const Rr = []; while (Rr.length < ri(5, 7)) { const t = [pick(As), pick(Bs)]; if (!Rr.some(x => x[0] === t[0] && x[1] === t[1])) Rr.push(t); }
    const Sr = []; while (Sr.length < ri(3, 5)) { const t = [pick(Bs), ri(1, 9)]; if (!Sr.some(x => x[0] === t[0] && x[1] === t[1])) Sr.push(t); }
    const J = []; Rr.forEach(r => Sr.forEach(s => { if (r[1] === s[0]) J.push([r[0], r[1], s[1]]); }));
    const k = ri(2, 7), Sb = [...new Set(Sr.map(s => s[0]))];
    const L = [['R ⋈ S', J.length, 'SELECT COUNT(*) FROM R JOIN S ON R.B = S.B'], ['π<sub>A</sub>(R ⋈ S)', new Set(J.map(t => t[0])).size, 'SELECT COUNT(DISTINCT R.A) FROM R JOIN S ON R.B = S.B'], [`σ<sub>C > ${k}</sub>(R ⋈ S)`, J.filter(t => t[2] > k).length, `SELECT COUNT(*) FROM R JOIN S ON R.B = S.B WHERE S.C > ${k}`], ['R ÷ π<sub>B</sub>(S)', As.filter(a => Sb.every(b => Rr.some(r => r[0] === a && r[1] === b))).length, 'SELECT COUNT(DISTINCT A) FROM R r1 WHERE NOT EXISTS (SELECT B FROM S WHERE NOT EXISTS (SELECT 1 FROM R r2 WHERE r2.A = r1.A AND r2.B = S.B))']][v];
    const why = [`Join each R tuple with every S tuple that has the same B: ${J.map(t => `(${t.join(', ')})`).join(' ') || 'none'}. Count = <b>${J.length}</b>.`, `The join gives ${J.map(t => `(${t.join(', ')})`).join(' ') || 'nothing'}. Projection removes duplicate A values: <b>${L[1]}</b>.`, `The join gives ${J.map(t => `(${t.join(', ')})`).join(' ') || 'nothing'}. Keep those with C > ${k}: <b>${L[1]}</b>.`, `π<sub>B</sub>(S) = {${Sb.join(', ')}}. Division keeps the A values paired in R with <i>every</i> one of these: ${As.filter(a => Sb.every(b => Rr.some(r => r[0] === a && r[1] === b))).join(', ') || 'none'}. Count = <b>${L[1]}</b>.`][v];
    return Object.assign(NT(`${tbl('R', ['A', 'B'], Rr)}${tbl('S', ['B', 'C'], Sr)}How many tuples are in ${L[0]}? (Relational algebra uses set semantics.)`, L[1], why), { chk: { sql: ddl('R', ['A', 'B'], Rr) + ' ' + ddl('S', ['B', 'C'], Sr), q: L[2] } });
  });

  /* ---------- SQL ---------- */
  def('b-sql', 'bs-agg', 1, () => {
    let x; do x = Array.from({ length: ri(5, 7) }, () => R() < .25 ? null : ri(1, 9)); while (x.filter(v => v !== null).length < 3 || !x.includes(null));
    const nn = x.filter(v => v !== null), v = ri(0, 3), L = [['COUNT(*) - COUNT(x)', x.length - nn.length], ['COUNT(DISTINCT x)', new Set(nn).size], ['SUM(x)', nn.reduce((a, b) => a + b)], ['AVG(x)', nn.reduce((a, b) => a + b) / nn.length]][v];
    return Object.assign(NT(`Table T has one column x with the values ${x.map(v => v === null ? 'NULL' : v).join(', ')}. What does <code>SELECT ${L[0]} FROM T;</code> return?`, L[1], `COUNT(*) counts rows (${x.length}); every other aggregate ignores NULLs. Non-null values: ${nn.join(', ')}. ${['So COUNT(x) = ' + nn.length + ' and the difference is', 'Distinct non-null values:', 'Their sum:', `AVG = ${nn.reduce((a, b) => a + b)}/${nn.length} =`][v]} <b>${num(L[1], 2)}</b>.`, { dp: Number.isInteger(L[1]) ? 0 : 2, tol: Number.isInteger(L[1]) ? 0 : .01 }), { chk: { sql: ddl('T', ['x'], x.map(v => [v])), q: `SELECT ${L[0]} FROM T` } });
  });
  def('b-sql', 'bs-group', 2, () => {
    const D = ['CS', 'EE', 'ME', 'CE'], rows = Array.from({ length: ri(7, 9) }, (_, i) => ['e' + (i + 1), pick(D), ri(3, 12) * 10]), k = ri(4, 7) * 10, m = ri(1, 2), v = R() < .5;
    const g = {}; rows.filter(r => r[2] > k).forEach(r => (g[r[1]] = g[r[1]] || []).push(r[2])); const keep = Object.entries(g).filter(([, s]) => s.length > m);
    const q = `SELECT dept, AVG(sal) FROM Emp\nWHERE sal > ${k}\nGROUP BY dept\nHAVING COUNT(*) > ${m};`, ans = v ? keep.length : keep.length ? Math.max(...keep.map(([, s]) => s.reduce((a, b) => a + b) / s.length)) : 0;
    return Object.assign(NT(`${tbl('Emp', ['name', 'dept', 'sal'], rows)}<pre><code>${q}</code></pre>${v ? 'How many rows does the query return?' : 'What is the largest AVG(sal) value in the result? (Enter 0 if the result is empty.)'}`, ans, `WHERE runs first and keeps salaries above ${k}. Grouping gives ${Object.entries(g).map(([d, s]) => `${d}: {${s.join(', ')}}`).join('; ') || 'no groups'}. HAVING keeps groups with more than ${m} rows: ${keep.map(([d, s]) => `${d} (avg ${num(s.reduce((a, b) => a + b) / s.length, 2)})`).join(', ') || 'none'}. Answer: <b>${num(ans, 2)}</b>.`, { dp: Number.isInteger(ans) ? 0 : 2, tol: Number.isInteger(ans) ? 0 : .01 }), { chk: { sql: ddl('Emp', ['name', 'dept', 'sal'], rows), q: v ? `SELECT COUNT(*) FROM (${q.replace(';', '')})` : `SELECT COALESCE(MAX(a), 0) FROM (SELECT AVG(sal) a FROM Emp WHERE sal > ${k} GROUP BY dept HAVING COUNT(*) > ${m})` } });
  });
  def('b-sql', 'bs-left', 2, () => {
    const R1 = Array.from({ length: ri(4, 6) }, (_, i) => [i + 1, pick([1, 2, 3, 4])]), S1 = Array.from({ length: ri(3, 5) }, () => [pick([1, 2, 3, 5]), ri(10, 99)]);
    let c = 0; R1.forEach(r => { const m = S1.filter(s => s[0] === r[1]).length; c += m || 1; }); const inner = R1.reduce((s, r) => s + S1.filter(x => x[0] === r[1]).length, 0);
    return Object.assign(NT(`${tbl('R', ['id', 'k'], R1)}${tbl('S', ['k', 'v'], S1)}How many rows does <code>SELECT * FROM R LEFT OUTER JOIN S ON R.k = S.k;</code> return?`, c, `Each R row appears once per matching S row, or once padded with NULLs if it has no match. ${R1.map(r => `id ${r[0]}: ${S1.filter(s => s[0] === r[1]).length || '0, so 1 padded'}`).join('; ')}. Total <b>${c}</b> (the inner join would give ${inner}).`), { chk: { sql: ddl('R', ['id', 'k'], R1) + ' ' + ddl('S', ['k', 'v'], S1), q: 'SELECT COUNT(*) FROM R LEFT OUTER JOIN S ON R.k = S.k' } });
  });
  def('b-sql', 'bs-notin', 1, () => {
    const a = shuf([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, ri(4, 6)), b = shuf([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, ri(2, 4)), hasNull = R() < .5, bb = hasNull ? b.concat([null]) : b, c = hasNull ? 0 : a.filter(x => !b.includes(x)).length;
    return Object.assign(NT(`P(x) contains ${a.join(', ')}. Q(y) contains ${bb.map(v => v === null ? 'NULL' : v).join(', ')}. What does <code>SELECT COUNT(*) FROM P WHERE x NOT IN (SELECT y FROM Q);</code> return?`, c, hasNull ? `x NOT IN (…, NULL) means x ≠ … AND x ≠ NULL. The comparison with NULL is UNKNOWN, so the condition is never TRUE and no row qualifies: <b>0</b>. Use NOT EXISTS to avoid this trap.` : `Values of P not in Q: ${a.filter(x => !b.includes(x)).join(', ') || 'none'}. Count = <b>${c}</b>.`), { chk: { sql: ddl('P', ['x'], a.map(v => [v])) + ' ' + ddl('Q', ['y'], bb.map(v => [v])), q: 'SELECT COUNT(*) FROM P WHERE x NOT IN (SELECT y FROM Q)' } });
  });

  /* ---------- Functional dependencies ---------- */
  const clo = (X, F) => { let s = X, ch = true; while (ch) { ch = false; F.forEach(([l, r]) => { if ((s & l) === l && (s | r) !== s) { s |= r; ch = true; } }); } return s; };
  const nm = m => [...AT].filter((_, i) => m >> i & 1).join('');
  const keysOf = (n, F) => { const full = (1 << n) - 1, ks = []; for (let m = 1; m <= full; m++) if (clo(m, F) === full && !ks.some(k => (k & m) === k)) ks.push(m); return ks.filter(k => !ks.some(j => j !== k && (j & k) === j)); };
  const randF = n => { const F = []; for (let i = 0; i < ri(3, 5); i++) { let l, r; do { l = 0; const k = ri(1, 2); for (let j = 0; j < k; j++) l |= 1 << ri(0, n - 1); r = 1 << ri(0, n - 1); } while (l & r); if (!F.some(f => f[0] === l && f[1] === r)) F.push([l, r]); } return F; };
  const fds = F => F.map(([l, r]) => `${nm(l)} → ${nm(r)}`).join(', ');
  const nf = (n, F) => {
    const ks = keysOf(n, F), full = (1 << n) - 1, prime = ks.reduce((a, k) => a | k, 0), sup = m => clo(m, F) === full;
    if (F.every(([l]) => sup(l))) return 3;
    if (F.every(([l, r]) => sup(l) || (r & prime) === r)) return 2;
    for (const k of ks) for (let s = (k - 1) & k; s; s = (s - 1) & k) { const c = clo(s, F) & ~s & ~prime; if (c) return 0; }
    return 1;
  };
  const NF = ['1NF but not 2NF', '2NF but not 3NF', '3NF but not BCNF', 'BCNF'];
  def('b-nf', 'bn-keys', 2, () => {
    let n, F, ks; do { n = ri(4, 5); F = randF(n); ks = keysOf(n, F); } while (ks.length < 1 || ks.some(k => k === (1 << n) - 1));
    const core = [...AT.slice(0, n)].filter((c, i) => !F.some(([, r]) => r >> i & 1));
    return NT(`R(${[...AT.slice(0, n)].join(', ')}) has functional dependencies ${fds(F)}. How many candidate keys does R have?`, ks.length, `Attributes on no right-hand side must be in every key: {${core.join(', ') || 'none'}}. Extending with closures, the minimal sets whose closure is all of R are ${ks.map(k => '{' + [...nm(k)].join(', ') + '}').join(', ')}. That is <b>${ks.length}</b>.`);
  });
  def('b-nf', 'bn-nf', 2, () => {
    const want = ri(0, 3); let n, F, ks, g; do { n = ri(4, 5); F = randF(n); ks = keysOf(n, F); g = nf(n, F); } while (g !== want);
    const full = (1 << n) - 1, sup = m => clo(m, F) === full, bad = F.find(([l]) => !sup(l));
    return X(`R(${[...AT.slice(0, n)].join(', ')}) has functional dependencies ${fds(F)}. What is the highest normal form R satisfies?`, NF[g], NF.filter((_, i) => i !== g), `Candidate keys: ${ks.map(k => '{' + [...nm(k)].join(', ') + '}').join(', ')}; prime attributes: ${[...nm(ks.reduce((a, k) => a | k, 0))].join(', ')}. ${g === 3 ? 'Every left-hand side is a super key, so R is in <b>BCNF</b>.' : `${nm(bad[0])} → ${nm(bad[1])} has a left side that is not a super key, so R is not in BCNF. ${g === 2 ? 'But every such dependency has a prime right-hand side, so R is in <b>3NF</b>.' : g === 1 ? 'A non-prime attribute depends on a non-key, a transitive dependency, so not 3NF. No non-prime attribute depends on part of a key, so R is in <b>2NF</b>.' : 'A non-prime attribute depends on a proper subset of a candidate key (a partial dependency), so R is <b>only in 1NF</b>.'}`}`);
  });
  def('b-nf', 'bn-clo', 1, () => {
    let n, F, x, c, w; do {
      n = 5; F = randF(n); x = 1 << ri(0, n - 1); if (R() < .4) x |= 1 << ri(0, n - 1); c = clo(x, F);
      const cand = [x, 31]; for (let i = 0; i < n; i++) { if ((c >> i & 1) && !(x >> i & 1)) cand.push(c & ~(1 << i)); if (!(c >> i & 1)) cand.push(c | 1 << i); }
      w = [...new Set(cand.filter(m => m !== c))].map(m => '{' + [...nm(m)].join(', ') + '}');
    } while (c === x || w.length < 3);
    return X(`R(A, B, C, D, E) has functional dependencies ${fds(F)}. What is the closure {${[...nm(x)].join(', ')}}⁺?`, '{' + [...nm(c)].join(', ') + '}', shuf(w), `Start with {${[...nm(x)].join(', ')}} and keep adding the right side of any dependency whose left side is already inside. The process stops at <b>{${[...nm(c)].join(', ')}}</b>.`);
  });
  def('b-nf', 'bn-decomp', 2, () => {
    let n, F, a, b, ll, dp; do {
      n = 5; F = randF(n); const full = 31; a = 0; b = 0; for (let i = 0; i < n; i++) { const z = ri(0, 2); if (z !== 1) a |= 1 << i; if (z !== 0) b |= 1 << i; }
      if (!(a & b) || a === full || b === full) continue; const cm = a & b; ll = (clo(cm, F) & a) === a || (clo(cm, F) & b) === b;
      dp = F.every(([l, r]) => { let z = l, ch = true; while (ch) { ch = false; [a, b].forEach(p => { const t = clo(z & p, F) & p; if ((z | t) !== z) { z |= t; ch = true; } }); } return (z & r) === r; });
    } while (!(a & b) || a === 31 || b === 31 || a === b);
    const O = ['Lossless and dependency preserving', 'Lossless but not dependency preserving', 'Lossy but dependency preserving', 'Lossy and not dependency preserving'], k = ll ? dp ? 0 : 1 : dp ? 2 : 3;
    return X(`R(A, B, C, D, E) with functional dependencies ${fds(F)} is decomposed into R1(${[...nm(a)].join(', ')}) and R2(${[...nm(b)].join(', ')}). The decomposition is`, O[k], O.filter((_, i) => i !== k), `Lossless test: the common attributes {${[...nm(a & b)].join(', ')}} have closure {${[...nm(clo(a & b, F))].join(', ')}}, which ${ll ? 'contains all of R' + ((clo(a & b, F) & a) === a ? '1' : '2') + ', so the join is lossless' : 'contains neither R1 nor R2, so the decomposition is lossy'}. Dependency preservation: ${dp ? 'every dependency can be checked from the projections onto R1 and R2' : 'at least one dependency cannot be derived from the dependencies that hold within R1 and R2 alone'}. Answer: <b>${O[k]}</b>.`);
  });

  /* ---------- File organisation and indexing ---------- */
  def('b-idx', 'bi-bplus', 2, () => {
    const B = pick([512, 1024, 2048, 4096]), K = pick([4, 8, 9, 10, 12, 16, 20]), P = pick([4, 6, 8]), Pr = pick([P, P + 2]), leaf = R() < .4, p = Math.floor((B + K) / (P + K)), q = Math.floor((B - P) / (K + Pr));
    return leaf ? NT(`A B⁺-tree has block size ${B} bytes, key size ${K} bytes, record pointer ${Pr} bytes and block pointer ${P} bytes. Each leaf holds (key, record pointer) pairs and one block pointer to the next leaf. What is the maximum number of keys in a leaf?`, q, `q(${K} + ${Pr}) + ${P} ≤ ${B} gives q ≤ ${num((B - P) / (K + Pr), 3)}, so q = <b>${q}</b>.`) : NT(`A B⁺-tree has block size ${B} bytes, key size ${K} bytes and block pointer ${P} bytes. What is the maximum number of child pointers (the order p) of an internal node?`, p, `An internal node with p pointers holds p − 1 keys: ${P}p + ${K}(p − 1) ≤ ${B}, so ${P + K}p ≤ ${B + K} and p = ⌊${num((B + K) / (P + K), 3)}⌋ = <b>${p}</b>.`);
  });
  def('b-idx', 'bi-access', 2, () => {
    const r = pick([20000, 30000, 50000, 100000]), Rs = pick([100, 125, 200, 250]), B = pick([1024, 2048, 4096]), ks = pick([9, 10, 12]), ps = pick([6, 8]);
    const bfr = Math.floor(B / Rs), b = Math.ceil(r / bfr), ibfr = Math.floor(B / (ks + ps)), bi = Math.ceil(b / ibfr), v = R() < .5;
    let lv = 1, x = bi; while (x > 1) { x = Math.ceil(x / ibfr); lv++; }
    const ans = v ? Math.ceil(Math.log2(bi)) + 1 : lv + 1;
    return NT(`A file has ${num(r, 0)} records of ${Rs} bytes, stored unspanned in ${B}-byte blocks and sorted on a key field. A sparse primary index has one entry (key ${ks} bytes + block pointer ${ps} bytes) per data block. ${v ? 'Searching uses binary search on the single-level index, then reads the data block.' : 'The index is made multilevel (each level indexes the blocks of the level below until one block remains).'} How many block accesses does finding one record take?`, ans, `Data: bfr = ⌊${B}/${Rs}⌋ = ${bfr}, blocks = ⌈${r}/${bfr}⌉ = ${b}. Index: entries per block = ⌊${B}/${ks + ps}⌋ = ${ibfr}, index blocks = ⌈${b}/${ibfr}⌉ = ${bi}. ${v ? `Binary search: ⌈log₂ ${bi}⌉ = ${Math.ceil(Math.log2(bi))}, plus 1 data block = <b>${ans}</b>.` : `Levels: ${lv} (fan-out ${ibfr}), plus 1 data block = <b>${ans}</b>.`}`);
  });
  def('b-idx', 'bi-bfr', 1, () => {
    const r = pick([1000, 5000, 12000, 30000]), Rs = pick([90, 100, 150, 300, 400]), B = pick([512, 1024, 4096]), bfr = Math.floor(B / Rs), b = Math.ceil(r / bfr), wasted = B - bfr * Rs, v = R() < .7;
    return NT(v ? `${num(r, 0)} fixed-length records of ${Rs} bytes are stored unspanned in ${B}-byte blocks. How many blocks are needed?` : `Fixed-length records of ${Rs} bytes are stored unspanned in ${B}-byte blocks. How many bytes are unused in each full block?`, v ? b : wasted, `Blocking factor = ⌊${B}/${Rs}⌋ = ${bfr} records per block. ${v ? `Blocks = ⌈${r}/${bfr}⌉ = <b>${b}</b>.` : `Unused = ${B} − ${bfr} × ${Rs} = <b>${wasted}</b>. Unspanned records cannot cross block boundaries.`}`);
  });

  /* ---------- Preprocessing and warehousing ---------- */
  def('b-dw', 'bw-norm', 1, () => {
    const mn = ri(1, 20) * 1000, mx = mn + ri(20, 90) * 1000, v = mn + ri(1, 99) * (mx - mn) / 100, t = ri(0, 2), mu = Math.round((mn + mx) / 2000) * 1000, sd = ri(5, 20) * 1000;
    const L = [[`min–max normalisation to [0, 1]`, (v - mn) / (mx - mn), `(v − min)/(max − min) = (${v} − ${mn})/${mx - mn}`], [`min–max normalisation to [−1, 1]`, 2 * (v - mn) / (mx - mn) - 1, `2(v − min)/(max − min) − 1 = 2(${v - mn})/${mx - mn} − 1`], [`z-score normalisation (mean ${mu}, standard deviation ${sd})`, (v - mu) / sd, `(v − μ)/σ = (${v} − ${mu})/${sd}`]][t];
    return NT(`An attribute ranges from ${mn} to ${mx}. What is the value ${v} after ${L[0]}?`, L[1], `${L[2]} = <b>${num(L[1], 3)}</b>.`, { dp: 3, tol: .002 });
  });
  def('b-dw', 'bw-cube', 1, () => {
    const n = ri(2, 5), h = R() < .6, lv = Array.from({ length: n }, () => ri(1, 4)), a = h ? lv.reduce((p, x) => p * (x + 1), 1) : 2 ** n;
    return NT(h ? `A data cube has ${n} dimensions whose concept hierarchies have ${lv.join(', ')} levels (not counting the top level "all"). How many cuboids can be formed?` : `A data cube has ${n} dimensions and no concept hierarchies. How many cuboids does the full cube contain, including the apex and base cuboids?`, a, h ? `Each dimension can be at any of its levels or "all": Π(Lᵢ + 1) = ${lv.map(x => x + 1).join(' × ')} = <b>${a}</b>.` : `Each dimension is either present or rolled up to "all": 2<sup>${n}</sup> = <b>${a}</b>.`);
  });
  def('b-dw', 'bw-bin', 2, () => {
    const k = 3, per = ri(3, 4), d = []; while (d.length < k * per) { const x = ri(2, 60); if (!d.includes(x)) d.push(x); } d.sort((a, b) => a - b);
    const bins = Array.from({ length: k }, (_, i) => d.slice(i * per, i * per + per)), j = ri(0, k - 1), b = bins[j], v = R() < .5;
    const sm = v ? b.map(() => Math.round(b.reduce((s, x) => s + x) / b.length * 100) / 100) : b.map(x => x - b[0] <= b[b.length - 1] - x ? b[0] : b[b.length - 1]), r = sm.join(', ');
    const w = [b.map(() => b[Math.floor(b.length / 2)]).join(', '), (v ? b.map(x => x - b[0] <= b[b.length - 1] - x ? b[0] : b[b.length - 1]) : b.map(() => Math.round(b.reduce((s, x) => s + x) / b.length * 100) / 100)).join(', '), b.join(', '), b.map((x, i) => i < b.length / 2 ? b[0] : b[b.length - 1]).join(', ')].filter(x => x !== r);
    return X(`The sorted data ${d.join(', ')} is split into ${k} equal-frequency bins. What does bin ${j + 1} become after smoothing by bin ${v ? 'means' : 'boundaries'}?`, r, [...new Set(w)].concat(['None of these']), `Bins of ${per}: ${bins.map(x => '[' + x.join(', ') + ']').join(' ')}. ${v ? `Every value in bin ${j + 1} is replaced by the bin mean, ${num(b.reduce((s, x) => s + x) / b.length, 2)}.` : `Each value moves to the nearer boundary, ${b[0]} or ${b[b.length - 1]}.`} Result: <b>${r}</b>.`);
  });
})(typeof self !== 'undefined' ? self : this);
