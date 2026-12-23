/* Programming, data structures and algorithms templates */
(function (root) {
  const G = typeof module !== 'undefined' ? require('./gen.js') : root.Gen;
  const { def, N, X, MS, NT, ri, R, pick, shuf, C, F, num } = G;
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const code = s => `<pre><code>${esc(s)}</code></pre>`;
  const arr = a => '[' + a.join(', ') + ']';
  const L = 'ABCDEFGH';

  /* ---------- Python ---------- */
  const pyslice = (s, a, b, c) => {
    const n = s.length; let r = '';
    if (c > 0) { let i = a == null ? 0 : a < 0 ? Math.max(0, n + a) : Math.min(a, n); const e = b == null ? n : b < 0 ? Math.max(0, n + b) : Math.min(b, n); for (; i < e; i += c) r += s[i]; }
    else { let i = a == null ? n - 1 : a < 0 ? n + a : Math.min(a, n - 1); if (i < 0) i = -1; let e = b == null ? -1 : b < 0 ? n + b : Math.min(b, n - 1); if (e < -1) e = -1; for (; i > e; i += c) r += s[i]; }
    return r;
  };
  const sl = (a, b, c) => `${a ?? ''}:${b ?? ''}${c === 1 ? '' : ':' + c}`;
  def('d-py', 'py-slice', 1, () => {
    const s = pick(['GATEDA2027', 'PYTHONIC', 'ALGORITHM', 'DATASCIENCE', 'BAYESNET', 'KMEANS99', 'TENSORFLOW']); let a, b, c, r;
    do { c = pick([1, 2, -1, -2, 3]); a = pick([null, ri(-6, 8)]); b = pick([null, ri(-6, 9)]); r = pyslice(s, a, b, c); } while (r.length < 2 || r.length > 7);
    const w = [pyslice(s, a, b == null ? b : b + 1, c), pyslice(s, a, b, -c), pyslice(s, a == null ? a : a + 1, b, c), r.split('').reverse().join(''), pyslice(s, a, b, c === 1 ? 2 : 1), pyslice(s, a == null ? a : a - 1, b, c)].filter(x => x && x !== r);
    const src = `s = "${s}"\nprint(s[${sl(a, b, c)}])`;
    return Object.assign(X(`What does this Python code print?${code(src)}`, r, w.concat(['Error']), `Index the string: ${[...s].map((ch, i) => `${i}:${ch}`).join(' ')}. ${c > 0 ? `Start at ${a ?? 0}` : `With a negative step, start at ${a ?? 'the end'}`} and step by ${c}, stopping before ${b ?? (c > 0 ? 'the end' : 'the start')}. Negative indices count from the end (−1 is the last character). Result: <b>${r}</b>.`), { chk: { py: src, out: r } });
  });
  def('d-py', 'py-rec', 2, () => {
    const v = ri(0, 2);
    if (v === 2) { const n = ri(4, 7), c = [1, 1]; for (let i = 2; i <= n; i++) c.push(1 + c[i - 1] + c[i - 2]); const src = `calls = 0\ndef f(n):\n    global calls\n    calls += 1\n    if n <= 1:\n        return 1\n    return f(n - 1) + f(n - 2)\n\nf(${n})\nprint(calls)`; return Object.assign(NT(`What does this Python code print?${code(src)}`, c[n], `Let C(n) be the number of calls made by f(n). C(0) = C(1) = 1 and C(n) = 1 + C(n − 1) + C(n − 2). So C = ${c.join(', ')} for n = 0 … ${n}. Answer: <b>${c[n]}</b>.`), { chk: { py: src, out: '' + c[n] } }); }
    const k = ri(1, 3), b = v ? 1 : 2, n = ri(5, 8), f = [], base = v ? (i => i) : (i => 1);
    for (let i = 0; i <= n; i++) f.push(i <= b ? base(i) : f[i - 1] + k * f[i - 2]);
    const src = `def f(n):\n    if n <= ${b}:\n        return ${v ? 'n' : '1'}\n    return f(n - 1) + ${k === 1 ? '' : k + ' * '}f(n - 2)\n\nprint(f(${n}))`;
    return Object.assign(NT(`What does this Python code print?${code(src)}`, f[n], `Build the values from the bottom up: ${f.map((x, i) => `f(${i}) = ${x}`).join(', ')}. Answer: <b>${f[n]}</b>.`), { chk: { py: src, out: '' + f[n] } });
  });
  def('d-py', 'py-loop', 1, () => {
    const A = ri(3, 7), B = ri(4, 9), K = pick([2, 3]), v = ri(0, 2); let cnt = 0, src;
    if (v === 0) { for (let i = 0; i < A; i++) for (let j = i; j < B; j++) cnt++; src = `count = 0\nfor i in range(${A}):\n    for j in range(i, ${B}):\n        count += 1\nprint(count)`; }
    else if (v === 1) { for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) if ((i + j) % K === 0) cnt++; src = `count = 0\nfor i in range(${A}):\n    for j in range(${B}):\n        if (i + j) % ${K} == 0:\n            count += 1\nprint(count)`; }
    else { let i = A * 10; while (i > 1) { i = Math.floor(i / K); cnt++; } src = `i = ${A * 10}\ncount = 0\nwhile i > 1:\n    i = i // ${K}\n    count += 1\nprint(count)`; }
    return Object.assign(NT(`What does this Python code print?${code(src)}`, cnt, v === 0 ? `For each i, j runs from i to ${B - 1}: that is ${B} − i values (or 0 if i ≥ ${B}). Sum over i = 0 … ${A - 1}: <b>${cnt}</b>.` : v === 1 ? `Count pairs (i, j) with i in 0 … ${A - 1}, j in 0 … ${B - 1} and i + j divisible by ${K}: <b>${cnt}</b>.` : `Repeated floor division by ${K}: ${(() => { let i = A * 10, s = [i]; while (i > 1) { i = Math.floor(i / K); s.push(i); } return s.join(' → '); })()}. That is <b>${cnt}</b> steps.`), { chk: { py: src, out: '' + cnt } });
  });

  /* ---------- Stacks and queues ---------- */
  const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b };
  const tree = (d, leaf) => d <= 0 || (d === 1 && R() < .2) ? { v: leaf() } : { op: pick(Object.keys(OPS)), l: tree(d - 1, leaf), r: tree(d - 1 - (R() < .4 ? 1 : 0), leaf) };
  const post = t => t.op ? post(t.l).concat(post(t.r), [t.op]) : ['' + t.v];
  def('d-ds', 'ds-postfix', 1, () => {
    let t, p, steps; do { t = tree(3, () => ri(1, 9)); p = post(t); } while (p.length < 7 || p.length > 11);
    const st = []; steps = []; p.forEach(x => { if (OPS[x]) { const b = st.pop(), a = st.pop(), r = OPS[x](a, b); st.push(r); steps.push(`${a} ${x} ${b} = ${r}`); } else st.push(+x); });
    return NT(`Evaluate the postfix expression: <code>${p.join(' ').replace(/×/g, '*').replace(/−/g, '-')}</code>`, st[0], `Push operands; on an operator, pop b, then a, and push a op b. Steps: ${steps.join('; ')}. Result: <b>${st[0]}</b>.`);
  });
  const PREC = { '+': 1, '-': 1, '*': 2, '/': 2 };
  const inf = (t, top = 0, right = false) => { if (!t.op) return t.v; const s = inf(t.l, PREC[t.op], false) + ' ' + t.op + ' ' + inf(t.r, PREC[t.op], true), p = PREC[t.op]; return p < top || (right && p === top) ? '(' + s + ')' : s; };
  const pst = t => t.op ? pst(t.l) + ' ' + pst(t.r) + ' ' + t.op : t.v;
  const prefix = t => t.op ? t.op + ' ' + prefix(t.l) + ' ' + prefix(t.r) : t.v;
  def('d-ds', 'ds-infix', 2, () => {
    let t, s, w; do {
      let k = 0;
      const build = d => { if (d <= 0 || (d === 1 && R() < .25)) return { v: L[k++] }; const n = { op: pick(['+', '-', '*', '/']) }; n.l = build(d - 1 - (R() < .4 ? 1 : 0)); n.r = build(d - 1); return n; };
      t = build(3); s = pst(t); const toks = inf(t).split(' ').filter(x => /^[A-H]$/.test(x)), ops = inf(t).split(' ').filter(x => PREC[x]);
      w = [toks.join(' ') + ' ' + ops.join(' '), toks.join(' ') + ' ' + ops.slice().reverse().join(' '), t.op ? pst({ op: t.op, l: t.r, r: t.l }) : '', prefix(t)].filter(x => x && x !== s);
    } while (!t.op || new Set(w).size < 3 || (inf(t).match(/[A-H]/g) || []).length < 4 || (inf(t).match(/[A-H]/g) || []).length > 6);
    return X(`What is the postfix form of the infix expression <code>${inf(t)}</code>? (* and / bind tighter than + and −; operators of equal precedence group left to right.)`, s, [...new Set(w)], `Build the expression tree by precedence, then read it in post-order (left, right, operator). The last operator applied is ${t.op}. Postfix: <b>${s}</b>. ${w.includes(prefix(t)) ? `(${prefix(t)} is the prefix form.)` : ''}`);
  });
  const canStack = (p) => { const st = []; let nx = 1; for (const x of p) { while (nx <= x) st.push(nx++); if (st.pop() !== x) return false; } return true; };
  def('d-ds', 'ds-perm', 2, () => {
    const n = ri(4, 5), all = []; const pr = (a, r) => { if (!r.length) all.push(a); r.forEach((x, i) => pr(a.concat(x), r.filter((_, j) => j !== i))); }; pr([], Array.from({ length: n }, (_, i) => i + 1));
    const ok = shuf(all.filter(canStack)).slice(0, 4).map(p => p.join(', ')), no = shuf(all.filter(p => !canStack(p))).slice(0, 4).map(p => p.join(', '));
    const q = MS(`The numbers 1, 2, …, ${n} are pushed onto a stack in that order. Pops may happen at any time, and each popped number is printed. Which of these output sequences are possible?`, ok, no, '');
    q.s = 'Simulate each one: to print x, push every number up to x that has not been pushed yet, then x must be on top. ' + q.o.map(o => `${o}: ${canStack(o.split(', ').map(Number)) ? 'possible' : `impossible (a larger number comes out, then two smaller ones in increasing order, the forbidden "3 … 1 … 2" pattern)`}`).join('; ') + `. In total C<sub>${n}</sub> = ${C(2 * n, n) / (n + 1)} orders are possible.`;
    return q;
  });
  def('d-ds', 'ds-ops', 1, () => {
    let isQ, vals, ops, r, w; do {
      isQ = R() < .5; vals = shuf([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6); ops = []; let size = 0, vi = 0;
      while (vi < vals.length || size) { if (vi < vals.length && (size === 0 || R() < .6)) { ops.push(['in', vals[vi++]]); size++; } else { ops.push(['out']); size--; } }
      const run = q => { const d = [], out = []; ops.forEach(o => { if (o[0] === 'in') d.push(o[1]); else out.push(q ? d.shift() : d.pop()); }); return out.slice(0, 4).join(', '); };
      r = run(isQ); w = [...new Set([run(!isQ), vals.slice(0, 4).join(', '), vals.slice(0, 4).reverse().join(', '), r.split(', ').reverse().join(', ')].filter(x => x !== r))];
    } while (w.length < 3);
    const nm = isQ ? ['enqueue', 'dequeue'] : ['push', 'pop'];
    return X(`Starting with an empty ${isQ ? 'queue' : 'stack'}, these operations run in order: ${ops.map(o => o[0] === 'in' ? `${nm[0]} ${o[1]}` : nm[1]).join(', ')}. What are the first four values removed, in order?`, r, w, `A ${isQ ? 'queue is FIFO: dequeue removes the oldest value' : 'stack is LIFO: pop removes the newest value'}. Tracing the operations gives <b>${r}</b>.`);
  });

  /* ---------- Trees ---------- */
  const ins = (t, k) => { if (!t) return { k }; if (k < t.k) t.l = ins(t.l, k); else t.r = ins(t.r, k); return t; };
  const pre = t => t ? [t.k, ...pre(t.l), ...pre(t.r)] : [], ino = t => t ? [...ino(t.l), t.k, ...ino(t.r)] : [], pos = t => t ? [...pos(t.l), ...pos(t.r), t.k] : [];
  const lvl = t => { const q = [t], o = []; while (q.length) { const x = q.shift(); if (!x) continue; o.push(x.k); q.push(x.l, x.r); } return o; };
  const ht = t => t ? 1 + Math.max(ht(t.l), ht(t.r)) : -1;
  def('d-tree', 'dt-bst', 2, () => {
    let keys, t, v, r, w; const nm = ['preorder', 'postorder', 'level-order'], f = [pre, pos, lvl];
    do { keys = shuf(Array.from({ length: 30 }, (_, i) => i * 3 + 10)).slice(0, 7); t = null; keys.forEach(k => t = ins(t, k)); v = ri(0, 2); r = f[v](t).join(' '); w = [...new Set([pre, pos, lvl, ino].map(g => g(t).join(' ')).concat([f[v](t).reverse().join(' ')]).filter(x => x !== r))]; } while (w.length < 3);
    return X(`The keys ${keys.join(', ')} are inserted in this order into an empty binary search tree. What is the ${nm[v]} traversal?`, r, w, `Insert each key by walking left if smaller and right if larger. The root is ${keys[0]}. ${['Preorder visits root, left subtree, right subtree', 'Postorder visits left subtree, right subtree, root', 'Level order visits the tree level by level, left to right'][v]}: <b>${r}</b>. (Inorder would just be the sorted keys.)`);
  });
  def('d-tree', 'dt-height', 1, () => {
    const n = ri(7, 10), keys = shuf(Array.from({ length: 40 }, (_, i) => i + 1)).slice(0, n); let t = null; keys.forEach(k => t = ins(t, k)); const h = ht(t);
    return NT(`The keys ${keys.join(', ')} are inserted in this order into an empty binary search tree. What is the height of the resulting tree? (A single node has height 0.)`, h, `Build the tree: root ${keys[0]}. The longest root-to-leaf path has <b>${h}</b> edges. Its preorder is ${pre(t).join(' ')}.`);
  });
  const heapIns = a => { const h = []; a.forEach(x => { h.push(x); let i = h.length - 1; while (i && h[(i - 1) >> 1] < h[i]) { const p = (i - 1) >> 1;[h[p], h[i]] = [h[i], h[p]]; i = p; } }); return h; };
  const heapify = a => { const h = a.slice(), n = h.length, sift = i => { for (; ;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < n && h[l] > h[m]) m = l; if (r < n && h[r] > h[m]) m = r; if (m === i) return;[h[m], h[i]] = [h[i], h[m]]; i = m; } }; for (let i = (n >> 1) - 1; i >= 0; i--) sift(i); return h; };
  def('d-tree', 'dt-heap', 2, () => {
    let a, r, w; do { a = shuf(Array.from({ length: 40 }, (_, i) => i + 5)).slice(0, 7); r = heapIns(a).join(', '); w = [heapify(a).join(', '), a.slice().sort((x, y) => y - x).join(', '), heapIns(a.slice().reverse()).join(', '), a.join(', ')].filter(x => x !== r); } while (new Set(w).size < 3);
    return X(`The keys ${a.join(', ')} are inserted one at a time, in this order, into an initially empty max-heap stored in an array. What is the array afterwards?`, `[${r}]`, [...new Set(w)].map(x => `[${x}]`), `Each insertion places the key at the end and swaps it up while it is larger than its parent (parent of i is ⌊(i − 1)/2⌋). Result: <b>[${r}]</b>. Bottom-up heapify of the same array gives [${heapify(a).join(', ')}], which is a different valid heap, so the method matters.`);
  });
  def('d-tree', 'dt-rebuild', 2, () => {
    let t, w, r; do {
      const n = ri(6, 7), lab = shuf([...L]).slice(0, n); let i = 0; const mk = s => { if (s === 0) return null; const k = lab[i++], ls = ri(0, s - 1); return { k, l: mk(ls), r: mk(s - 1 - ls) }; }; t = mk(n);
      r = pos(t).join(' '); const mir = x => x ? { k: x.k, l: mir(x.r), r: mir(x.l) } : null; w = [pre(t).slice().reverse().join(' '), lvl(t).join(' '), pos(mir(t)).join(' '), ino(t).slice().reverse().join(' ')].filter(x => x !== r);
    } while (new Set(w).size < 3);
    return X(`A binary tree has preorder ${pre(t).join(' ')} and inorder ${ino(t).join(' ')}. What is its postorder traversal?`, r, [...new Set(w)], `The first preorder node (${t.k}) is the root. Its position in the inorder sequence splits the left and right subtrees. Repeat recursively, then read left, right, root: <b>${r}</b>.`);
  });
  def('d-tree', 'dt-facts', 1, () => {
    const v = ri(0, 3), n = ri(3, 7), h = ri(2, 6), lf = ri(5, 40);
    const L2 = [[`How many structurally different binary search trees can store ${n} distinct keys?`, C(2 * n, n) / (n + 1), `The Catalan number C<sub>${n}</sub> = C(${2 * n}, ${n})/${n + 1} = <b>${C(2 * n, n) / (n + 1)}</b>.`], [`What is the maximum number of nodes in a binary tree of height ${h}? (A single node has height 0.)`, 2 ** (h + 1) - 1, `Level i holds at most 2<sup>i</sup> nodes: 1 + 2 + … + 2<sup>${h}</sup> = 2<sup>${h + 1}</sup> − 1 = <b>${2 ** (h + 1) - 1}</b>.`], [`A full binary tree (every node has 0 or 2 children) has ${lf} leaves. How many nodes does it have?`, 2 * lf - 1, `In any binary tree, leaves = (nodes with two children) + 1. So there are ${lf - 1} internal nodes and <b>${2 * lf - 1}</b> nodes in all.`], [`A binary tree has ${lf} nodes with exactly two children. How many leaves does it have?`, lf + 1, `n₀ = n₂ + 1, so leaves = <b>${lf + 1}</b>, whatever the number of one-child nodes.`]][v];
    return NT(L2[0], L2[1], L2[2]);
  });

  /* ---------- Hashing ---------- */
  def('d-hash', 'dh-probe', 2, () => {
    let m, keys, T, res, quad, ok; do {
      m = pick([7, 10, 11, 13]); quad = R() < .4 && m !== 10; T = Array(m).fill(null); keys = []; res = []; ok = true;
      const nk = ri(5, Math.min(8, quad ? Math.floor(m / 2) + 1 : m - 2));
      for (let j = 0; j < nk; j++) { let k; do k = ri(10, 99); while (keys.includes(k)); keys.push(k); let i = 0, s; for (; i < m; i++) { s = (k % m + (quad ? i * i : i)) % m; if (T[s] === null) break; } if (i === m) { ok = false; break; } T[s] = k; res.push([k, s, i]); }
    } while (!ok || res[res.length - 1][2] < 2);
    const [k, s, p] = res[res.length - 1];
    return NT(`Keys ${keys.join(', ')} are inserted in this order into an empty hash table with ${m} slots (0 to ${m - 1}), using h(k) = k mod ${m} and ${quad ? 'quadratic probing, h(k, i) = (h(k) + i²) mod ' + m : 'linear probing'}. In which slot does ${k} end up?`, s, `Trace every insertion: ${res.map(([k, s, p]) => `${k} → ${s}${p ? ` (after ${p} collision${p > 1 ? 's' : ''})` : ''}`).join(', ')}. ${k} lands in slot <b>${s}</b>.`);
  });
  def('d-hash', 'dh-chain', 1, () => {
    const m = pick([5, 7, 8, 10]), n = ri(8, 12), keys = Array.from({ length: n }, () => ri(10, 99)), ch = Array.from({ length: m }, () => []); keys.forEach(k => ch[k % m].push(k));
    const v = R() < .5, a = v ? Math.max(...ch.map(c => c.length)) : ch.filter(c => !c.length).length;
    return NT(`Keys ${keys.join(', ')} are inserted into a hash table with ${m} slots using h(k) = k mod ${m} and separate chaining. ${v ? 'How many keys are in the longest chain?' : 'How many slots stay empty?'}`, a, `Chains: ${ch.map((c, i) => `${i}: [${c.join(', ')}]`).join('; ')}. Answer: <b>${a}</b>.`);
  });
  def('d-hash', 'dh-load', 1, () => {
    const m = pick([100, 200, 500, 1000]), a = pick([.5, .6, .75, .8, .9]), n = a * m, v = R() < .5, ans = v ? 1 / (1 - a) : 1 + a;
    return NT(`A hash table has ${m} slots and holds ${n} keys. Assuming uniform hashing, what is the expected number of probes in an unsuccessful search using ${v ? 'open addressing' : 'separate chaining (count the initial slot access as 1 probe, plus each key in the chain)'}?`, ans, `Load factor α = ${n}/${m} = ${a}. ${v ? `Open addressing: 1/(1 − α) = 1/${num(1 - a, 2)}` : 'Chaining: 1 + α'} = <b>${num(ans, 2)}</b>.`, { dp: 2, tol: .01 });
  });

  /* ---------- Searching and sorting ---------- */
  const inv = a => { let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) c++; return c; };
  def('d-sort', 'so-inv', 1, () => {
    const a = shuf(Array.from({ length: 20 }, (_, i) => i + 1)).slice(0, ri(6, 8)), c = inv(a), v = R() < .5;
    return NT(`How many ${v ? 'swaps does bubble sort' : 'element shifts does insertion sort'} perform to sort ${arr(a)} in increasing order?`, c, `Both equal the number of inversions (pairs i < j with a[i] > a[j]). ${a.map((x, i) => `${x}: ${a.slice(i + 1).filter(y => y < x).length}`).join(', ')}. Total = <b>${c}</b>.`);
  });
  const bubble = (a, k) => { a = a.slice(); for (let p = 0; p < k; p++) for (let i = 0; i < a.length - 1 - p; i++) if (a[i] > a[i + 1])[a[i], a[i + 1]] = [a[i + 1], a[i]]; return a; };
  const select = (a, k) => { a = a.slice(); for (let p = 0; p < k; p++) { let m = p; for (let i = p + 1; i < a.length; i++) if (a[i] < a[m]) m = i;[a[p], a[m]] = [a[m], a[p]]; } return a; };
  const insert = (a, k) => { a = a.slice(); for (let p = 1; p <= k; p++) { const x = a[p]; let j = p - 1; while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; } a[j + 1] = x; } return a; };
  def('d-sort', 'so-pass', 2, () => {
    let a, k, v, r, w; do { a = shuf(Array.from({ length: 30 }, (_, i) => i + 1)).slice(0, 7); k = ri(2, 3); v = ri(0, 2); const f = [bubble, select, insert]; r = arr(f[v](a, k)); w = [bubble(a, k), select(a, k), insert(a, k), f[v](a, k + 1), f[v](a, k - 1)].map(arr).filter(x => x !== r); } while (new Set(w).size < 3);
    const nm = ['bubble sort (passes that swap adjacent pairs, pushing the largest to the end)', 'selection sort (each pass swaps the minimum of the unsorted part into place)', 'insertion sort (each pass inserts the next element into the sorted prefix)'][v];
    return X(`The array ${arr(a)} is sorted in increasing order using ${nm}. What does it look like after ${k} passes?`, r, [...new Set(w)], `${['After pass p, the p largest values sit at the end in order.', 'After pass p, the p smallest values sit at the start in order.', 'After pass p, the first p + 1 elements are sorted among themselves.'][v]} Tracing ${k} passes gives <b>${r}</b>.`);
  });
  def('d-sort', 'so-sel', 1, () => {
    const a = shuf(Array.from({ length: 20 }, (_, i) => i + 1)).slice(0, ri(6, 8)), b = a.slice(); let s = 0, trace = [];
    for (let p = 0; p < b.length - 1; p++) { let m = p; for (let i = p + 1; i < b.length; i++) if (b[i] < b[m]) m = i; if (m !== p) { [b[p], b[m]] = [b[m], b[p]]; s++; trace.push(`${b[m]}↔${b[p]}`); } }
    return NT(`Selection sort sorts ${arr(a)} in increasing order and swaps only when the minimum is not already in place. How many swaps does it make?`, s, `Each pass finds the minimum of the unsorted part and swaps it into position. Swaps: ${trace.join(', ') || 'none'}. Total <b>${s}</b>. Selection sort never makes more than n − 1 swaps.`);
  });
  def('d-sort', 'so-bin', 1, () => {
    const n = ri(9, 15), a = Array.from({ length: n }, (_, i) => 3 * i + ri(1, 2)).sort((x, y) => x - y), hit = R() < .6, key = hit ? pick(a) : a[ri(0, n - 2)] + 1; let lo = 0, hi = n - 1, c = 0, path = [];
    while (lo <= hi) { const mid = (lo + hi) >> 1; c++; path.push(a[mid]); if (a[mid] === key) break; if (a[mid] < key) lo = mid + 1; else hi = mid - 1; }
    const src = `def search(a, key):\n    lo, hi = 0, len(a) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if a[mid] == key:\n            return mid\n        elif a[mid] < key:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1`;
    return NT(`Binary search (code below) looks for ${key} in a = ${arr(a)}. How many elements of a are compared with the key (count each mid value once)?${code(src)}`, c, `The mid values examined are ${path.join(', ')}${hit ? `, where ${key} is found` : `, after which lo > hi and the search fails`}. That is <b>${c}</b>.`);
  });
  def('d-sort', 'so-merge', 2, () => {
    const all = shuf(Array.from({ length: 40 }, (_, i) => i + 1)).slice(0, ri(8, 10)), m = ri(3, all.length - 3), A = all.slice(0, m).sort((x, y) => x - y), B = all.slice(m).sort((x, y) => x - y); let i = 0, j = 0, c = 0;
    while (i < A.length && j < B.length) { c++; if (A[i] <= B[j]) i++; else j++; }
    return NT(`The standard merge step combines the sorted lists ${arr(A)} and ${arr(B)}, comparing the two front elements until one list runs out. How many comparisons does it make?`, c, `Each comparison outputs one element. The merge stops when ${i === A.length ? 'the first' : 'the second'} list is empty, after ${c} comparisons, and the rest of the other list is copied without comparing. Answer: <b>${c}</b>. Merging lists of sizes m and n takes between min(m, n) and m + n − 1 comparisons.`);
  });
  const lomuto = a => { a = a.slice(); const p = a[a.length - 1]; let i = -1; for (let j = 0; j < a.length - 1; j++) if (a[j] <= p) { i++;[a[i], a[j]] = [a[j], a[i]]; }[a[i + 1], a[a.length - 1]] = [a[a.length - 1], a[i + 1]]; return a; };
  def('d-sort', 'so-quick', 2, () => {
    let a, r, w; do { a = shuf(Array.from({ length: 30 }, (_, i) => i + 1)).slice(0, 8); const p = a[7]; r = arr(lomuto(a)); w = [arr(a.filter(x => x < p).concat([p], a.filter(x => x > p).slice(0, 7))), arr(a.slice().sort((x, y) => x - y)), arr(lomuto([p].concat(a.slice(0, 7))).slice()), arr(a.slice(0, 7).reverse().concat([p]))].filter(x => x !== r); } while (new Set(w).size < 3 || w.includes(r));
    const src = `def partition(a, lo, hi):\n    p, i = a[hi], lo - 1\n    for j in range(lo, hi):\n        if a[j] <= p:\n            i += 1\n            a[i], a[j] = a[j], a[i]\n    a[i + 1], a[hi] = a[hi], a[i + 1]\n    return i + 1`;
    return Object.assign(X(`a = ${arr(a)}. What is a after one call partition(a, 0, ${a.length - 1}) of this Lomuto partition?${code(src)}`, r, [...new Set(w)], `The pivot is the last element, ${a[7]}. Scan j from left to right; whenever a[j] ≤ pivot, advance i and swap a[i], a[j]. Finally swap the pivot into position i + 1. Result: <b>${r}</b>. Elements ≤ pivot end up before it but not necessarily in their original order.`), { chk: { py: src + `\n\na = ${arr(a)}\npartition(a, 0, ${a.length - 1})\nprint(a)`, out: r } });
  });

  /* ---------- Graphs ---------- */
  const graph = (n, extra, wmax) => { let E; do { E = []; for (let i = 1; i < n; i++) E.push([ri(0, i - 1), i, ri(1, wmax)]); for (let e = 0; e < extra; e++) { const a = ri(0, n - 1), b = ri(0, n - 1); if (a !== b && !E.some(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a))) E.push([Math.min(a, b), Math.max(a, b), ri(1, wmax)]); } } while (E.length < n - 1 + Math.floor(extra / 2)); return E; };
  const dijk = (n, E, s) => { const d = Array(n).fill(Infinity), done = Array(n).fill(false), par = Array(n).fill(-1), order = []; d[s] = 0; for (let k = 0; k < n; k++) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; done[u] = true; order.push(u); E.forEach(([a, b, w]) => { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && d[u] + w < d[v]) { d[v] = d[u] + w; par[v] = u; } }); } return { d, par, order }; };
  def('d-graph', 'dg-dijk', 2, () => {
    const n = 6, E = graph(n, 5, 9), { d, par, order } = dijk(n, E, 0), t = ri(3, 5), path = []; for (let v = t; v >= 0; v = par[v]) path.unshift(L[v]);
    return Object.assign(NT(`An undirected weighted graph has edges ${E.map(([a, b, w]) => `${L[a]}–${L[b]} (${w})`).join(', ')}. What is the length of the shortest path from A to ${L[t]}?`, d[t], `Dijkstra from A finalises vertices in the order ${order.map(i => L[i]).join(', ')} with distances ${order.map(i => `${L[i]} = ${d[i]}`).join(', ')}. The shortest path to ${L[t]} is ${path.join(' → ')}, length <b>${d[t]}</b>.`), { chk: { g: { n, E, s: 0, t } } });
  });
  const adj = (n, E) => { const g = Array.from({ length: n }, () => []); E.forEach(([a, b]) => { g[a].push(b); g[b].push(a); }); g.forEach(x => x.sort((p, q) => p - q)); return g; };
  const bfs = (g, s) => { const seen = [s], q = [s]; while (q.length) { const u = q.shift(); g[u].forEach(v => { if (!seen.includes(v)) { seen.push(v); q.push(v); } }); } return seen; };
  const dfs = (g, s) => { const seen = []; const go = u => { seen.push(u); g[u].forEach(v => { if (!seen.includes(v)) go(v); }); }; go(s); return seen; };
  def('d-graph', 'dg-trav', 1, () => {
    let n, E, g, isB, r, w; do { n = ri(6, 7); E = graph(n, 3, 1); g = adj(n, E); isB = R() < .5; r = (isB ? bfs : dfs)(g, 0).map(i => L[i]).join(' '); const gr = g.map(x => x.slice().reverse()); w = [(isB ? dfs : bfs)(g, 0), (isB ? bfs : dfs)(gr, 0), (isB ? dfs : bfs)(gr, 0)].map(o => o.map(i => L[i]).join(' ')).filter(x => x !== r); } while (new Set(w).size < 3);
    return X(`An undirected graph has adjacency lists ${g.map((x, i) => `${L[i]}: ${x.map(j => L[j]).join(', ')}`).join('; ')}. Neighbours are visited in the listed order. What is the ${isB ? 'breadth-first' : 'depth-first (recursive)'} visiting order from A?`, r, [...new Set(w)], `${isB ? 'BFS uses a queue: visit A, then all of A\'s unvisited neighbours, then their neighbours, level by level.' : 'DFS goes as deep as possible: from each vertex, immediately recurse into the first unvisited neighbour, and backtrack only when none is left.'} Order: <b>${r}</b>.`);
  });
  def('d-graph', 'dg-count', 1, () => {
    const v = ri(0, 3), n = ri(5, 12), d = pick([2, 3, 4]), k = ri(2, 4), nn = d % 2 && n % 2 ? n + 1 : n;
    const L2 = [[`A simple undirected graph has ${nn} vertices, each of degree ${d}. How many edges does it have?`, nn * d / 2, `Handshake lemma: Σ degree = 2|E|, so |E| = ${nn} × ${d}/2 = <b>${nn * d / 2}</b>.`], [`What is the maximum number of edges in a simple undirected graph with ${n} vertices?`, n * (n - 1) / 2, `Every pair can be joined once: n(n − 1)/2 = <b>${n * (n - 1) / 2}</b>.`], [`How many labelled spanning trees does the complete graph K<sub>${Math.min(n, 7)}</sub> have?`, Math.min(n, 7) ** (Math.min(n, 7) - 2), `Cayley's formula: n<sup>n−2</sup> = ${Math.min(n, 7)}<sup>${Math.min(n, 7) - 2}</sup> = <b>${Math.min(n, 7) ** (Math.min(n, 7) - 2)}</b>.`], [`A forest (acyclic graph) has ${n + 5} vertices and ${k} connected components. How many edges does it have?`, n + 5 - k, `Each tree with m vertices has m − 1 edges, so a forest has n − (number of trees) = ${n + 5} − ${k} = <b>${n + 5 - k}</b>.`]][v];
    return NT(L2[0], L2[1], L2[2]);
  });
  def('d-graph', 'dg-topo', 2, () => {
    let n, E, ok, no; do {
      n = 5; const order = shuf([0, 1, 2, 3, 4]); E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (R() < .35) E.push([order[i], order[j]]);
      const valid = p => E.every(([a, b]) => p.indexOf(a) < p.indexOf(b)), all = []; const pr = (a, r) => { if (!r.length) all.push(a); r.forEach((x, i) => pr(a.concat(x), r.filter((_, j) => j !== i))); }; pr([], [0, 1, 2, 3, 4]);
      ok = shuf(all.filter(valid)).slice(0, 3).map(p => p.map(i => L[i]).join(' ')); no = shuf(all.filter(p => !valid(p))).slice(0, 3).map(p => p.map(i => L[i]).join(' '));
    } while (E.length < 4 || ok.length < 3 || no.length < 3);
    const q = MS(`A directed acyclic graph has edges ${E.map(([a, b]) => `${L[a]} → ${L[b]}`).join(', ')}. Which of these are valid topological orders?`, ok, no, '');
    q.s = 'An order is topological if every edge goes from an earlier vertex to a later one. ' + q.o.map(o => { const p = o.split(' ').map(c => L.indexOf(c)), bad = E.find(([a, b]) => p.indexOf(a) > p.indexOf(b)); return `${o}: ${bad ? `invalid, ${L[bad[1]]} comes before ${L[bad[0]]} although ${L[bad[0]]} → ${L[bad[1]]}` : 'valid'}`; }).join('; ') + '.';
    return q;
  });
})(typeof self !== 'undefined' ? self : this);
