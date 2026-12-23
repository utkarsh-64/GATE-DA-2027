/* AI templates: search, games, logic, Bayesian networks */
(function (root) {
  const G = typeof module !== 'undefined' ? require('./gen.js') : root.Gen;
  const { def, X, MS, NT, ri, R, pick, shuf, num } = G;
  const NM = ['S', 'A', 'B', 'C', 'D', 'G'];

  /* ---------- Search ---------- */
  const sp = (n, E, s) => { const d = Array(n).fill(Infinity), done = []; d[s] = 0; for (let k = 0; k < n; k++) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i; if (u < 0) break; done[u] = 1; E.forEach(([a, b, w]) => { if (a === u && d[u] + w < d[b]) d[b] = d[u] + w; }); } return d; };
  const mkG = () => { const n = 6, E = []; for (let a = 0; a < n - 1; a++) for (let b = a + 1; b < n; b++) if (R() < .5 && !(a === 0 && b === n - 1)) E.push([a, b, ri(1, 9)]); return { n, E }; };
  const rev = (n, E) => E.map(([a, b, w]) => [b, a, w]);
  function best(n, E, h, useG) { // greedy (useG = false) or A* (true) graph search; goal test on expansion
    const open = [[0, 0, -1]], closed = new Set(), par = {}, gv = { 0: 0 }; let tie = false;
    while (open.length) {
      open.sort((x, y) => (useG ? x[1] + h[x[0]] : h[x[0]]) - (useG ? y[1] + h[y[0]] : h[y[0]]));
      if (open.length > 1 && (useG ? open[0][1] + h[open[0][0]] : h[open[0][0]]) === (useG ? open[1][1] + h[open[1][0]] : h[open[1][0]])) tie = true;
      const [u, g, p] = open.shift(); if (closed.has(u)) continue; closed.add(u); par[u] = p;
      if (u === n - 1) { const path = []; for (let v = u; v >= 0; v = par[v]) path.unshift(NM[v]); return { cost: g, path, tie }; }
      E.forEach(([a, b, w]) => { if (a === u && !closed.has(b)) open.push([b, g + w, u]); });
    }
    return null;
  }
  def('a-search', 'as-greedy', 2, () => {
    let n, E, d, h, gr, as; do { ({ n, E } = mkG()); d = sp(n, rev(n, E), n - 1); if (d[0] === Infinity) continue; h = d.map(x => x === Infinity ? 99 : Math.max(0, x - ri(0, Math.min(3, x)))); h[n - 1] = 0; gr = best(n, E, h, false); as = best(n, E, h, true); } while (d[0] === Infinity || !gr || !as || as.cost !== d[0] || gr.tie || as.tie || gr.cost === as.cost || new Set(h.slice(0, n - 1)).size < n - 1 || E.length < 6);
    const v = R() < .5;
    return NT(`A directed graph has edges ${E.map(([a, b, w]) => `${NM[a]}→${NM[b]} (${w})`).join(', ')}. The heuristic values are ${h.map((x, i) => `h(${NM[i]}) = ${x === 99 ? '∞' : x}`).join(', ')}. ${v ? 'Greedy best-first' : 'A*'} graph search runs from S to G (goal test when a node is chosen for expansion; nodes are expanded at most once). What is the cost of the path it returns?`, v ? gr.cost : as.cost, `${v ? `Greedy expands the node with the smallest h and ignores path cost. It returns ${gr.path.join(' → ')} with cost <b>${gr.cost}</b>. A* would return ${as.path.join(' → ')} with cost ${as.cost}: greedy is not optimal.` : `A* expands the node with the smallest f = g + h. This heuristic never overestimates the true cost to G (${d.map((x, i) => `${NM[i]}: ${x === Infinity ? '∞' : x}`).join(', ')}), so A* returns an optimal path: ${as.path.join(' → ')}, cost <b>${as.cost}</b>. Greedy best-first would return cost ${gr.cost}.`}`);
  });
  def('a-search', 'as-ucs', 1, () => {
    let n, E, d; do { ({ n, E } = mkG()); d = sp(n, E, 0); } while (d[n - 1] === Infinity || E.length < 6);
    return NT(`A directed graph has edges ${E.map(([a, b, w]) => `${NM[a]}→${NM[b]} (${w})`).join(', ')}. Uniform-cost search runs from S to G. What is the cost of the path it returns?`, d[n - 1], `UCS expands nodes in order of path cost g(n), so it returns a cheapest path. Cheapest costs from S: ${d.map((x, i) => `${NM[i]} = ${x === Infinity ? '∞' : x}`).join(', ')}. Answer: <b>${d[n - 1]}</b>.`);
  });
  def('a-search', 'as-count', 1, () => {
    const b = ri(2, 4), d = ri(2, 4), v = ri(0, 2), bfs = (b ** (d + 1) - 1) / (b - 1); let ids = 0; for (let i = 0; i <= d; i++) ids += (d + 1 - i) * b ** i;
    const L = [[`A search tree has branching factor ${b}. How many nodes are at depth ${d}, and above, in total (root at depth 0)?`, bfs, `1 + b + … + b<sup>d</sup> = (b<sup>d+1</sup> − 1)/(b − 1) = <b>${bfs}</b>. This is BFS's worst case up to depth ${d}.`], [`Iterative deepening search runs depth limits 0, 1, …, ${d} on a tree with branching factor ${b}, and the goal is the last node at depth ${d}. How many node visits does it make in total (count a node each time it is visited)?`, ids, `Depth-i nodes are visited in iterations i … ${d}, i.e. ${d} + 1 − i times: Σ (${d} + 1 − i)${b}<sup>i</sup> = <b>${ids}</b>. Only ${num(ids / bfs, 2)} times BFS's ${bfs}.`], [`A tree has branching factor ${b} and maximum depth ${d + 2}. What is the maximum number of nodes depth-first search keeps in memory (the frontier plus the current path), counting O(bm) exactly as b × m + 1?`, b * (d + 2) + 1, `DFS stores the siblings along one path: b nodes per level for m = ${d + 2} levels, plus the root: ${b} × ${d + 2} + 1 = <b>${b * (d + 2) + 1}</b>.`]][v];
    return NT(L[0], L[1], L[2]);
  });

  /* ---------- Games ---------- */
  function ab(leaves, b) { // depth-2: MAX root, b MIN children, b leaves each
    let alpha = -Infinity, seen = 0, root = -Infinity; const mins = [];
    for (let i = 0; i < b; i++) { let v = Infinity; for (let j = 0; j < b; j++) { seen++; v = Math.min(v, leaves[i * b + j]); if (v <= alpha) break; } mins.push(v); root = Math.max(root, v); alpha = Math.max(alpha, v); }
    return { root, pruned: b * b - seen, mins };
  }
  def('a-game', 'ag-minimax', 2, () => {
    const d3 = R() < .5, lv = Array.from({ length: d3 ? 8 : 9 }, () => ri(1, 20));
    if (d3) { const m1 = [0, 1, 2, 3].map(i => Math.max(lv[2 * i], lv[2 * i + 1])), m2 = [Math.min(m1[0], m1[1]), Math.min(m1[2], m1[3])], r = Math.max(...m2); return NT(`A game tree has a MAX root with two MIN children, each with two MAX children, each with two leaves. The leaves, left to right, are ${lv.join(', ')}. What is the minimax value of the root?`, r, `Bottom MAX level: ${m1.join(', ')}. MIN level: ${m2.join(', ')}. Root (MAX): <b>${r}</b>.`); }
    const { root, mins } = ab(lv, 3);
    return NT(`A game tree has a MAX root with three MIN children, each with three leaves. The leaves, left to right, are ${lv.join(', ')}. What is the minimax value of the root?`, root, `Each MIN node takes its smallest leaf: ${mins.join(', ')} (pruning does not change these values). The root takes the largest: <b>${root}</b>.`);
  });
  def('a-game', 'ag-prune', 2, () => {
    let lv, r; do { lv = Array.from({ length: 9 }, () => ri(1, 20)); r = ab(lv, 3); } while (!r.pruned && R() < .7);
    return NT(`A game tree has a MAX root with three MIN children, each with three leaves. Leaves, left to right: ${lv.join(', ')}. Alpha–beta pruning examines children left to right. How many leaves are never examined?`, r.pruned, `The first MIN child is fully evaluated: ${Math.min(...lv.slice(0, 3))}, so α = ${Math.min(...lv.slice(0, 3))}. In a later MIN child, as soon as a leaf ≤ α appears, its remaining leaves are skipped, because MAX already has something at least as good. Pruned leaves: <b>${r.pruned}</b>. The root value is still ${r.root}.`);
  });
  def('a-game', 'ag-expect', 1, () => {
    const k = ri(2, 3), ch = Array.from({ length: k }, () => { const p = pick([[.5, .5], [.25, .75], [.2, .8], [.6, .4]]); return p.map(q => [q, ri(-5, 20)]); }), ev = ch.map(c => c.reduce((s, [p, v]) => s + p * v, 0)), r = Math.max(...ev);
    return NT(`In an expectimax tree, the MAX root has ${k} moves, each leading to a chance node. ${ch.map((c, i) => `Move ${i + 1}: ${c.map(([p, v]) => `value ${v} with probability ${p}`).join(', ')}`).join('. ')}. What is the root's expectimax value?`, r, `Chance nodes take expected values: ${ev.map(v => num(v, 2)).join(', ')}. MAX picks the largest: <b>${num(r, 2)}</b>.`, { dp: 2, tol: .01 });
  });

  /* ---------- Logic ---------- */
  const V = ['p', 'q', 'r'], OPS = ['∧', '∨', '→', '↔'];
  const ev = (f, a) => f.v !== undefined ? a[f.v] : f.not ? !ev(f.not, a) : (x => ({ '∧': x[0] && x[1], '∨': x[0] || x[1], '→': !x[0] || x[1], '↔': x[0] === x[1] })[f.op])([ev(f.l, a), ev(f.r, a)]);
  const sh = (f, top) => f.v !== undefined ? V[f.v] : f.not ? '¬' + sh(f.not) : (top ? '' : '(') + sh(f.l) + ' ' + f.op + ' ' + sh(f.r) + (top ? '' : ')');
  const rf = d => d === 0 || R() < .25 ? (R() < .25 ? { not: { v: ri(0, 2) } } : { v: ri(0, 2) }) : R() < .15 ? { not: rf(d - 1) } : { op: pick(OPS), l: rf(d - 1), r: rf(d - 1) };
  const models = f => { let c = 0; for (let m = 0; m < 8; m++) if (ev(f, [!!(m & 1), !!(m & 2), !!(m & 4)])) c++; return c; };
  def('a-logic', 'al-count', 1, () => {
    let f; do f = rf(3); while (!f.op || sh(f, 1).length < 13 || sh(f, 1).length > 34 || new Set(sh(f, 1).match(/[pqr]/g)).size < 3);
    const c = models(f), rows = []; for (let m = 0; m < 8; m++) { const a = [!!(m & 1), !!(m & 2), !!(m & 4)]; if (ev(f, a)) rows.push(`(${a.map(x => x ? 'T' : 'F').join('')})`); }
    return NT(`How many of the 8 truth assignments to p, q, r make ${sh(f, 1)} true?`, c, `Evaluate the formula on all 8 rows. It is true for (p, q, r) = ${rows.join(', ') || 'none'}: <b>${c}</b> assignments. ${c === 8 ? 'It is a tautology.' : c === 0 ? 'It is unsatisfiable.' : 'It is satisfiable but not valid.'}`);
  });
  const P = (a, b) => ({ op: '→', l: a, r: b }), A = (a, b) => ({ op: '∧', l: a, r: b }), O = (a, b) => ({ op: '∨', l: a, r: b }), E = (a, b) => ({ op: '↔', l: a, r: b }), Nn = a => ({ not: a });
  def('a-logic', 'al-taut', 2, () => {
    const [p, q, r] = shuf([0, 1, 2]).map(v => ({ v }));
    const pool = [P(A(P(p, q), P(q, r)), P(p, r)), P(A(p, P(p, q)), q), P(A(P(p, q), Nn(q)), Nn(p)), E(P(p, q), P(Nn(q), Nn(p))), E(Nn(A(p, q)), O(Nn(p), Nn(q))), O(p, Nn(p)), P(A(O(p, q), Nn(p)), q), E(P(p, q), O(Nn(p), q)), P(A(P(p, q), q), p), P(A(P(p, q), Nn(p)), Nn(q)), E(P(p, q), P(q, p)), P(O(p, q), A(p, q)), E(Nn(O(p, q)), O(Nn(p), Nn(q))), P(P(p, q), P(A(p, r), q))];
    const ok = pool.filter(f => models(f) === 8).map(f => sh(f, 1)), no = pool.filter(f => models(f) < 8).map(f => sh(f, 1));
    const q2 = MS('Which of these formulas are tautologies (true under every assignment)?', ok, no, '');
    q2.s = q2.o.map(o => { const f = pool.find(z => sh(z, 1) === o); return `${o}: ${models(f) === 8 ? 'tautology' : `not valid (false in ${8 - models(f)} of 8 rows)`}`; }).join('; ') + '. Classic traps: affirming the consequent ((p → q) ∧ q → p) and denying the antecedent are not valid; the contrapositive is equivalent, the converse is not.';
    return q2;
  });

  /* ---------- Bayesian networks ---------- */
  const p2 = () => pick([.1, .2, .3, .4, .6, .7, .8, .9]);
  def('a-bn', 'ab-chain', 2, () => {
    const pa = p2(), b1 = p2(), b0 = p2(), c1 = p2(), c0 = p2(), v = ri(0, 2), pb = pa * b1 + (1 - pa) * b0, pc = pb * c1 + (1 - pb) * c0, pac = pa * (b1 * c1 + (1 - b1) * c0);
    const ans = [pc, pac / pc, pa * b1 * c1][v];
    const why = [`Eliminate A: P(B = 1) = ${pa}(${b1}) + ${num(1 - pa, 1)}(${b0}) = ${num(pb, 4)}. Eliminate B: P(C = 1) = ${num(pb, 4)}(${c1}) + ${num(1 - pb, 4)}(${c0}) = <b>${num(pc, 4)}</b>.`, `P(A = 1, C = 1) = ${pa} × [${b1}(${c1}) + ${num(1 - b1, 1)}(${c0})] = ${num(pac, 4)}. P(C = 1) = ${num(pc, 4)} (sum out A, then B). P(A = 1 | C = 1) = ${num(pac, 4)}/${num(pc, 4)} = <b>${num(pac / pc, 4)}</b>.`, `The joint factorises along the chain: P(a)P(b | a)P(c | b) = ${pa} × ${b1} × ${c1} = <b>${num(ans, 4)}</b>.`][v];
    return NT(`A Bayesian network is the chain A → B → C of Boolean variables, with P(A = 1) = ${pa}, P(B = 1 | A = 1) = ${b1}, P(B = 1 | A = 0) = ${b0}, P(C = 1 | B = 1) = ${c1}, P(C = 1 | B = 0) = ${c0}. What is ${['P(C = 1)', 'P(A = 1 | C = 1)', 'P(A = 1, B = 1, C = 1)'][v]}?`, ans, why, { dp: 4, tol: .0005 });
  });
  def('a-bn', 'ab-params', 1, () => {
    const n = ri(4, 6), par = Array.from({ length: n }, (_, i) => i === 0 ? 0 : ri(0, Math.min(i, 3))), names = 'ABCDEF', v = R() < .7, p = par.reduce((s, k) => s + 2 ** k, 0);
    return NT(`A Bayesian network over ${n} Boolean variables ${names.slice(0, n).split('').join(', ')} has nodes with ${par.map((k, i) => `${names[i]}: ${k} parent${k === 1 ? '' : 's'}`).join(', ')}. ${v ? 'How many independent probabilities are needed to specify all its CPTs?' : 'How many independent probabilities would a full joint table over these variables need?'}`, v ? p : 2 ** n - 1, v ? `A Boolean node with k Boolean parents needs one number per parent configuration, 2<sup>k</sup>: ${par.map(k => 2 ** k).join(' + ')} = <b>${p}</b>. A full joint table would need 2<sup>${n}</sup> − 1 = ${2 ** n - 1}.` : `2<sup>${n}</sup> entries that must sum to 1: 2<sup>${n}</sup> − 1 = <b>${2 ** n - 1}</b>. The network needs only ${p}.`);
  });
  // d-separation via the moralised ancestral graph
  const dsep = (n, E, x, y, Z) => {
    const anc = new Set([x, y, ...Z]); let ch = true; while (ch) { ch = false; E.forEach(([a, b]) => { if (anc.has(b) && !anc.has(a)) { anc.add(a); ch = true; } }); }
    const adj = Array.from({ length: n }, () => new Set()), link = (a, b) => { adj[a].add(b); adj[b].add(a); };
    E.forEach(([a, b]) => { if (anc.has(a) && anc.has(b)) link(a, b); });
    for (let c = 0; c < n; c++) if (anc.has(c)) { const ps = E.filter(e => e[1] === c && anc.has(e[0])).map(e => e[0]); ps.forEach(a => ps.forEach(b => { if (a !== b) link(a, b); })); }
    const seen = new Set([x]), st = [x]; while (st.length) { const u = st.pop(); for (const v of adj[u]) if (!Z.includes(v) && !seen.has(v)) { if (v === y) return false; seen.add(v); st.push(v); } }
    return true;
  };
  def('a-bn', 'ab-dsep', 2, () => {
    const L = 'ABCDE'; let E, ok, no; do {
      E = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) if (R() < .4) E.push([a, b]);
      ok = []; no = []; const seen = new Set();
      for (let t = 0; t < 40; t++) { const [x, y] = shuf([0, 1, 2, 3, 4]).slice(0, 2).sort(), Z = shuf([0, 1, 2, 3, 4].filter(i => i !== x && i !== y)).slice(0, ri(0, 2)).sort(), s = `${L[x]} ⊥ ${L[y]}${Z.length ? ' | ' + Z.map(i => L[i]).join(', ') : ''}`; if (seen.has(s)) continue; seen.add(s); (dsep(5, E, x, y, Z) ? ok : no).push([s, x, y, Z]); }
    } while (E.length < 4 || E.length > 7 || ok.length < 3 || no.length < 3);
    const all = ok.concat(no), q = MS(`A Bayesian network has edges ${E.map(([a, b]) => `${L[a]} → ${L[b]}`).join(', ')}. Which of these conditional independences are guaranteed by d-separation?`, ok.map(x => x[0]), no.map(x => x[0]), '');
    q.s = 'A path is blocked by an observed chain or fork node, or by a collider (→ X ←) that is not observed and has no observed descendant. Independence holds only if every path is blocked. ' + q.o.map(o => `${o}: ${ok.some(x => x[0] === o) ? 'yes, every path is blocked' : 'no, some path is open'}`).join('; ') + '.';
    q.chk = { dsep: { E, items: q.o.map(o => { const z = all.find(x => x[0] === o); return [z[1], z[2], z[3], ok.some(x => x[0] === o)]; }) } };
    return q;
  });
  def('a-bn', 'ab-sample', 1, () => {
    const N = pick([500, 1000, 2000]), e = ri(15, 45) * N / 100, k = Math.round(ri(20, 80) * e / 100), v = R() < .6;
    if (v) return NT(`Rejection sampling draws ${N} samples from a Bayesian network to estimate P(Q = 1 | E = 1). ${e} samples have E = 1, and ${k} of those also have Q = 1. What is the estimate?`, k / e, `Rejection sampling throws away the ${N - e} samples that disagree with the evidence. Estimate = ${k}/${e} = <b>${num(k / e, 3)}</b>. Much of the work is wasted when the evidence is unlikely.`, { dp: 3, tol: .002 });
    let w, tot, q1; do { w = Array.from({ length: 4 }, () => [pick([.2, .5, .8, .9, .3]), R() < .5 ? 1 : 0]); tot = w.reduce((s, x) => s + x[0], 0); q1 = w.reduce((s, x) => s + x[0] * x[1], 0); } while (!q1 || Math.abs(q1 - tot) < 1e-9);
    return NT(`Likelihood weighting estimates P(Q = 1 | e). The four samples have (Q, weight) = ${w.map(x => `(${x[1]}, ${x[0]})`).join(', ')}. What is the estimate?`, q1 / tot, `Each sample counts with its weight (the likelihood of the evidence given its sampled parents). Estimate = (weight with Q = 1)/(total weight) = ${num(q1, 2)}/${num(tot, 2)} = <b>${num(q1 / tot, 3)}</b>.`, { dp: 3, tol: .002 });
  });
})(typeof self !== 'undefined' ? self : this);
