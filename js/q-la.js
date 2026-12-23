/* Linear algebra templates */
(function (root) {
  const G = typeof module !== 'undefined' ? require('./gen.js') : root.Gen;
  const { def, N, X, NT, ri, R, pick, shuf, fr, num, gcd } = G;
  const mat = M => `<span class="mat"><table>${M.map(r => `<tr>${r.map(x => `<td>${x < 0 ? '−' + -x : x}</td>`).join('')}</tr>`).join('')}</table></span>`;
  const vec = v => '(' + v.map(x => x < 0 ? '−' + -x : x).join(', ') + ')';
  const det = M => M.length === 1 ? M[0][0] : M[0].reduce((s, x, j) => s + (j % 2 ? -1 : 1) * x * det(M.slice(1).map(r => r.filter((_, k) => k !== j))), 0);
  const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const rank = M => { const A = M.map(r => r.slice()); let rk = 0; for (let c = 0; c < A[0].length && rk < A.length; c++) { let p = -1; for (let i = rk; i < A.length; i++) if (Math.abs(A[i][c]) > 1e-9) { p = i; break; } if (p < 0) continue;[A[rk], A[p]] = [A[p], A[rk]]; for (let i = 0; i < A.length; i++) if (i !== rk) { const f = A[i][c] / A[rk][c]; for (let j = c; j < A[0].length; j++) A[i][j] -= f * A[rk][j]; } rk++; } return rk; };
  const rnd = (n, m, lo = -3, hi = 3) => Array.from({ length: n }, () => Array.from({ length: m }, () => ri(lo, hi)));
  const sg = x => x < 0 ? ' − ' + -x : ' + ' + x, coef = (c, v, first) => c === 0 ? '' : (first ? (c < 0 ? '−' : '') : c < 0 ? ' − ' : ' + ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + v;
  const lin = (cs, vs) => { let s = '', f = true; cs.forEach((c, i) => { if (c) { s += coef(c, vs[i], f); f = false; } }); return s || '0'; };

  /* ---------- Vector spaces, rank ---------- */
  def('l-space', 'ls-rank', 1, () => {
    const n = 4, r = ri(1, 3); let B; do B = rnd(r, n, -2, 3); while (rank(B) < r || B.some(x => x.every(y => !y)));
    const extra = 4 - r, comb = Array.from({ length: extra }, () => { let c; do c = Array.from({ length: r }, () => ri(-2, 2)); while (c.every(x => !x)); return c; });
    const rows = B.concat(comb.map(c => B[0].map((_, j) => c.reduce((s, k, i) => s + k * B[i][j], 0)))), idx = shuf([0, 1, 2, 3]), M = idx.map(i => rows[i]), name = i => 'R' + (idx.indexOf(i) + 1);
    return NT(`What is the rank of ${mat(M)}?`, r, `${comb.map((c, e) => `${name(r + e)} = ${lin(c, B.map((_, i) => name(i)))}`).join('; ')}. ${r > 1 ? `The rows ${B.map((_, i) => name(i)).join(', ')} are independent` : `${name(0)} is non-zero`}, so the rank is <b>${r}</b>. Row reduction gives the same count of non-zero rows.`);
  });
  def('l-space', 'ls-null', 1, () => {
    const m = ri(3, 7), n = ri(3, 8), r = ri(1, Math.min(m, n)), t = R() < .5;
    return NT(`A is a ${m} × ${n} real matrix of rank ${r}. What is the dimension of the null space of ${t ? 'Aᵀ' : 'A'}?`, t ? m - r : n - r, `Rank–nullity: rank + nullity = number of columns. ${t ? `Aᵀ is ${n} × ${m} with the same rank ${r}, so nullity(Aᵀ) = ${m} − ${r}` : `nullity(A) = ${n} − ${r}`} = <b>${t ? m - r : n - r}</b>.`);
  });
  def('l-space', 'ls-dep', 2, () => {
    let v1, v2, a, b, cf; do { v1 = [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; v2 = [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; a = pick([-2, -1, 1, 2]); b = pick([-2, -1, 1, 2, 3]); cf = v1[0] * v2[1] - v1[1] * v2[0]; } while (!cf);
    const v3 = v1.map((x, i) => a * x + b * v2[i]);
    return NT(`For what value of k are the vectors ${vec(v1)}, ${vec(v2)} and (${v3[0]}, ${v3[1]}, k) linearly dependent?`, v3[2], `Three vectors in ℝ³ are dependent exactly when the determinant with them as rows is 0. Expanding along the third row, the determinant is linear in k with coefficient ${cf}, so exactly one k works. Since (${v3[0]}, ${v3[1]}) = ${a} × (${v1[0]}, ${v1[1]}) + ${b} × (${v2[0]}, ${v2[1]}), the third vector must be ${a}v₁ + ${b}v₂, giving k = ${a}(${v1[2]}) + ${b}(${v2[2]}) = <b>${v3[2]}</b>.`);
  });
  def('l-space', 'ls-dim', 1, () => {
    const n = ri(3, 6), v = ri(0, 4), a = [n * (n + 1) / 2, n * (n - 1) / 2, n * n - 1, n - 1, n * (n + 1) / 2][v];
    return NT(`What is the dimension of ${[`the space of real symmetric ${n} × ${n} matrices`, `the space of real skew-symmetric ${n} × ${n} matrices`, `the space of real ${n} × ${n} matrices with trace 0`, `the subspace {x ∈ ℝ<sup>${n}</sup> : x₁ + x₂ + … + x<sub>${n}</sub> = 0}`, `the space of upper-triangular ${n} × ${n} matrices`][v]}?`, a, [`Choose the diagonal and the entries above it freely: n(n + 1)/2 = <b>${a}</b>.`, `The diagonal must be 0 and the lower part mirrors the upper part: n(n − 1)/2 = <b>${a}</b>.`, `All n² entries are free except one linear condition: n² − 1 = <b>${a}</b>.`, `One linear equation removes one dimension: n − 1 = <b>${a}</b>.`, `The diagonal and the entries above it are free: n(n + 1)/2 = <b>${a}</b>.`][v]);
  });

  /* ---------- Systems, LU, determinants ---------- */
  def('l-sys', 'lsys-param', 2, () => {
    let r1, r2; do { r1 = [1, ri(1, 3), ri(1, 3)]; r2 = [1, ri(1, 4), ri(1, 5)]; } while (r1[1] === r2[1] || r2[2] === 1);
    const b1 = ri(3, 12), b2 = ri(5, 20), c = r2[2], v = ri(0, 1);
    const eq = (r, b) => `${lin(r, ['x', 'y', 'z'])} = ${b}`;
    const O = [`λ = ${c} and μ = ${b2}`, `λ = ${c} and μ ≠ ${b2}`, `λ ≠ ${c}, for any μ`, `λ ≠ ${c} and μ = ${b2}`];
    const ask = v ? 'has infinitely many solutions' : 'has no solution';
    return X(`The system<br>${eq(r1, b1)}<br>${eq(r2, b2)}<br>${lin([1, r2[1]], ['x', 'y'])} + λz = μ<br>${ask} when`, O[v ? 0 : 1], O.filter((_, i) => i !== (v ? 0 : 1)), `Subtract the second equation from the third: (λ − ${c})z = μ − ${b2}. If λ ≠ ${c}, z is fixed and the system has a unique solution (the first two equations are independent). If λ = ${c}, the equation reads 0 = μ − ${b2}: no solution when μ ≠ ${b2}, and infinitely many when μ = ${b2}. So the answer is <b>${O[v ? 0 : 1]}</b>.`);
  });
  def('l-sys', 'lsys-solve', 2, () => {
    let A, d; do { A = rnd(3, 3, -2, 3); d = det(A); } while (!d || Math.abs(d) > 30);
    const x = [ri(-3, 4), ri(-3, 4), ri(-3, 4)], b = A.map(r => r.reduce((s, a, i) => s + a * x[i], 0)), k = ri(0, 2), V = ['x', 'y', 'z'], Ak = A.map((r, i) => r.map((a, j) => j === k ? b[i] : a));
    return NT(`Solve the system and give the value of ${V[k]}:<br>${A.map((r, i) => `${lin(r, V)} = ${b[i]}`).join('<br>')}`, x[k], `Cramer's rule: det A = ${d}. Replacing column ${k + 1} with the right-hand side gives a determinant of ${det(Ak)}. ${V[k]} = ${det(Ak)}/${d} = <b>${x[k]}</b>. (The full solution is ${vec(x)}; Gaussian elimination gives the same.)`);
  });
  def('l-sys', 'lsys-lu', 1, () => {
    const l = [ri(-2, 3), ri(-2, 3), ri(-2, 3)], L = [[1, 0, 0], [l[0], 1, 0], [l[1], l[2], 1]], U = [[pick([1, 2, 3, -1, -2]), ri(-3, 3), ri(-3, 3)], [0, pick([1, 2, 3, -1, -2]), ri(-3, 3)], [0, 0, pick([1, 2, 3, 4, -1, -2, -3])]], A = mul(L, U), v = ri(0, 2);
    const ask = [['u₃₃ (the last pivot of U)', U[2][2]], ['l₃₂ (the multiplier in row 3, column 2 of L)', L[2][1]], ['u₂₂', U[1][1]]][v];
    return NT(`In the Doolittle LU decomposition A = LU (L unit lower-triangular, U upper-triangular) of ${mat(A)}, what is ${ask[0]}?`, ask[1], `Eliminate: l₂₁ = ${A[1][0]}/${A[0][0]} = ${L[1][0]}, l₃₁ = ${A[2][0]}/${A[0][0]} = ${L[2][0]}. Row 2 becomes ${vec(U[1])}. Then l₃₂ = ${L[2][1]}, and row 3 becomes ${vec(U[2])}. So L = ${mat(L)}, U = ${mat(U)}, and the answer is <b>${ask[1]}</b>. Check: det A = ${U[0][0]} × ${U[1][1]} × ${U[2][2]} = ${det(A)}.`);
  });
  def('l-sys', 'lsys-det', 1, () => {
    const n = ri(2, 4), a = pick([-3, -2, 2, 3, 4, 5, 6]), b = pick([1, 2, 4, -2]), k = pick([2, 3, -1, -2]), v = R() < .5, val = v ? k ** n * a / b : k ** n * a * b;
    const e = v ? `${k}Aᵀ B<sup>−1</sup>` : `${k}AB<sup>T</sup>`;
    return NT(`A and B are ${n} × ${n} matrices with det(A) = ${a} and det(B) = ${b}. What is det(${e})?`, val, `det(kM) = kⁿ det(M) for an ${n} × ${n} matrix, det(Aᵀ) = det(A), det(B<sup>−1</sup>) = 1/det(B), and det of a product is the product. So det = (${k})<sup>${n}</sup> × ${a} ${v ? '/ ' + b : '× ' + b} = ${k ** n} × ${a} ${v ? '/' : '×'} ${b} = <b>${num(val, 2)}</b>.`, { dp: Number.isInteger(val) ? 0 : 2, tol: Number.isInteger(val) ? 0 : .001 });
  });

  /* ---------- Eigenvalues ---------- */
  const CAT = ['A complex conjugate pair (not real)', 'Real, one positive and one negative', 'Real, and one of them is zero', 'Real, and both positive', 'Real, and both negative'];
  const cat = (t, d) => t * t - 4 * d < 0 ? 0 : d < 0 ? 1 : d === 0 ? 2 : t > 0 ? 3 : 4;
  def('l-eig', 'le-2x2', 1, () => {
    const want = ri(0, 4); let M, t, d; do { M = rnd(2, 2, -4, 4); t = M[0][0] + M[1][1]; d = det(M); } while (cat(t, d) !== want || (want === 2 && !t));
    const D = t * t - 4 * d;
    return X(`What can be said about the eigenvalues of ${mat(M)}?`, CAT[want], shuf(CAT.filter((_, i) => i !== want)).slice(0, 3), `For a 2 × 2 matrix, λ² − (trace)λ + det = 0. Here trace = ${t} and det = ${d}, so λ² ${sg(-t)}λ ${sg(d)} = 0, with discriminant ${t}² − 4(${d}) = ${D}. ${D < 0 ? 'Negative discriminant: complex conjugate eigenvalues.' : d < 0 ? 'The product of the eigenvalues (det) is negative, so their signs differ.' : d === 0 ? 'det = 0, so one eigenvalue is 0 and the other equals the trace.' : `det > 0 means the same sign; trace ${t > 0 ? '> 0 means both positive' : '< 0 means both negative'}.`} Answer: <b>${CAT[want]}</b>.`);
  });
  def('l-eig', 'le-tri', 2, () => {
    let d, p, q, f; do { d = [ri(-3, 4), ri(-3, 4), ri(-3, 4)]; p = ri(-3, 3); q = ri(-3, 4); f = d.map(x => x * x + p * x + q); } while (f.some(x => !x));
    const M = [[d[0], ri(-5, 5), ri(-5, 5)], [0, d[1], ri(-5, 5)], [0, 0, d[2]]], t = R() < .5, a = t ? f.reduce((s, x) => s + x) : f.reduce((s, x) => s * x), poly = `A²${p ? (p > 0 ? ' + ' : ' − ') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + 'A' : ''}${q ? sg(q) + 'I' : ''}`;
    return NT(`A = ${mat(M)}. What is ${t ? 'the trace' : 'the determinant'} of ${poly}?`, a, `A is triangular, so its eigenvalues are its diagonal entries ${d.join(', ')}. If λ is an eigenvalue of A, then f(λ) = λ²${p ? sg(p) + 'λ' : ''}${q ? sg(q) : ''} is an eigenvalue of ${poly}. These are ${f.join(', ')}. ${t ? 'Trace = sum' : 'Determinant = product'} = <b>${a}</b>.`);
  });
  def('l-eig', 'le-J', 1, () => {
    const n = ri(3, 6), p = ri(1, 5), q = pick([-1, 1, 2, 3]), v = R() < .5, big = p + (n - 1) * q, sm = p - q, a = v ? big * sm ** (n - 1) : Math.max(big, sm);
    return NT(`A is the ${n} × ${n} matrix with every diagonal entry ${p} and every off-diagonal entry ${q}. What is ${v ? 'det(A)' : 'the largest eigenvalue of A'}?`, a, `A = ${p - q}I + ${q}J, where J is the all-ones matrix. J has eigenvalues ${n} (once) and 0 (${n - 1} times), so A has eigenvalues ${p - q} + ${q} × ${n} = ${big} (once) and ${sm} (${n - 1} times). ${v ? `det = ${big} × ${sm}<sup>${n - 1}</sup> = <b>${a}</b>.` : `Largest = <b>${a}</b>.`}`);
  });
  def('l-eig', 'le-rank1', 1, () => {
    let u, v; do { u = [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; v = [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; } while (!u.reduce((s, x, i) => s + x * v[i], 0));
    const a = u.reduce((s, x, i) => s + x * v[i], 0);
    return NT(`u = ${vec(u)} and v = ${vec(v)}. What is the non-zero eigenvalue of the 3 × 3 matrix uvᵀ?`, a, `(uvᵀ)u = u(vᵀu), so u is an eigenvector with eigenvalue vᵀu = ${u.map((x, i) => `(${x})(${v[i]})`).join(' + ')} = <b>${a}</b>. The matrix has rank 1, so its other two eigenvalues are 0, and its trace is also ${a}.`);
  });
  def('l-eig', 'le-cayley', 2, () => {
    let A; do A = rnd(2, 2, -3, 3); while (!det(A));
    const t = A[0][0] + A[1][1], d = det(A), A2 = mul(A, A), A3 = mul(A2, A), i = ri(0, 1), j = ri(0, 1);
    return NT(`A = ${mat(A)}. What is the (${i + 1}, ${j + 1}) entry of A³?`, A3[i][j], `Cayley–Hamilton: A² = (tr A)A − (det A)I = ${t}A ${sg(-d)}I = ${mat(A2)}. Then A³ = A·A² = ${mat(A3)}. The (${i + 1}, ${j + 1}) entry is <b>${A3[i][j]}</b>.`);
  });

  /* ---------- Special matrices ---------- */
  const PY = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [2, 1, 2, 3]];
  def('l-spec', 'lsp-proj', 2, () => {
    const [x, y, z, n] = pick(PY), a = shuf([x, y, z]).map(v => R() < .3 ? -v : v), b = [ri(-4, 6), ri(-4, 6), ri(-4, 6)], ab = a.reduce((s, v, i) => s + v * b[i], 0), V = ri(0, 2);
    if (V === 0) return NT(`What is the length of the orthogonal projection of b = ${vec(b)} onto a = ${vec(a)}?`, Math.abs(ab) / n, `‖a‖ = √${n * n} = ${n}. Length = |aᵀb|/‖a‖ = |${ab}|/${n} = <b>${num(Math.abs(ab) / n, 3)}</b>.`, { dp: 3, tol: .002 });
    if (V === 1) { const i = ri(0, 2), j = ri(0, 2), v = a[i] * a[j] / (n * n); return NT(`P is the matrix of orthogonal projection onto the line spanned by a = ${vec(a)}. What is the (${i + 1}, ${j + 1}) entry of P?`, v, `P = aaᵀ/(aᵀa) with aᵀa = ${n * n}. Entry (${i + 1}, ${j + 1}) = a<sub>${i + 1}</sub>a<sub>${j + 1}</sub>/${n * n} = (${a[i]})(${a[j]})/${n * n} = <b>${num(v, 4)}</b>. P is symmetric, idempotent, and has trace 1.`, { dp: 4, tol: .0005 }); }
    const i = ri(0, 2), v = ab / (n * n) * a[i];
    return NT(`What is component ${i + 1} of the orthogonal projection of b = ${vec(b)} onto a = ${vec(a)}?`, v, `proj = (aᵀb/aᵀa) a = (${ab}/${n * n}) a. Component ${i + 1} = ${ab} × ${a[i]}/${n * n} = <b>${num(v, 3)}</b>.`, { dp: 3, tol: .002 });
  });
  def('l-spec', 'lsp-idem', 1, () => {
    const n = ri(3, 7), r = ri(1, n - 1), k = ri(1, 3), v = ri(0, 2), a = [(1 + k) ** r * k ** (n - r), n - r, r][v];
    return NT(`A is an idempotent ${n} × ${n} matrix (A² = A) with trace ${r}. What is ${['det(A + ' + (k === 1 ? '' : k) + 'I)', 'the rank of I − A', 'the rank of A'][v]}?`, a, `An idempotent matrix has eigenvalues 0 and 1 only, and rank = trace. So A has eigenvalue 1 ${r} times and 0 ${n - r} times. ${[`A + ${k}I has eigenvalues ${1 + k} (${r} times) and ${k} (${n - r} times); det = ${1 + k}<sup>${r}</sup> × ${k}<sup>${n - r}</sup> = <b>${a}</b>.`, `I − A is idempotent with trace ${n} − ${r}, so its rank is <b>${a}</b>.`, `rank = trace = <b>${a}</b>.`][v]}`);
  });
  const QF = ['Positive definite', 'Negative definite', 'Indefinite', 'Positive semi-definite but not positive definite', 'Negative semi-definite but not negative definite'];
  def('l-spec', 'lsp-quad', 1, () => {
    const want = ri(0, 4); let a, b, c, d; do { a = ri(-5, 5); b = ri(-4, 4); c = ri(-5, 5); d = a * c - b * b; } while (!b || (want === 0 ? !(a > 0 && d > 0) : want === 1 ? !(a < 0 && d > 0) : want === 2 ? !(d < 0) : want === 3 ? !(d === 0 && a + c > 0) : !(d === 0 && a + c < 0)));
    const f = `${lin([a, 2 * b, c], ['x²', 'xy', 'y²'])}`;
    return X(`The quadratic form Q(x, y) = ${f} is`, QF[want], shuf(QF.filter((_, i) => i !== want)).slice(0, 3), `Q = [x y] ${mat([[a, b], [b, c]])} [x y]ᵀ. Leading minors: ${a} and det = ${a}(${c}) − ${b}² = ${d}. ${d > 0 ? (a > 0 ? 'Both eigenvalues are positive.' : 'det > 0 with a negative first entry: both eigenvalues negative.') : d < 0 ? 'det < 0: the eigenvalues have opposite signs.' : `det = 0: one eigenvalue is 0 and the other is the trace, ${a + c}.`} So Q is <b>${QF[want].toLowerCase()}</b>.`);
  });
  def('l-spec', 'lsp-block', 2, () => {
    let A, D; do { A = rnd(2, 2, -3, 4); D = rnd(2, 2, -3, 4); } while (!det(A) || !det(D));
    const B = rnd(2, 2, -5, 5), lower = R() < .5, M = lower ? [[...A[0], 0, 0], [...A[1], 0, 0], [...B[0], ...D[0]], [...B[1], ...D[1]]] : [[...A[0], ...B[0]], [...A[1], ...B[1]], [0, 0, ...D[0]], [0, 0, ...D[1]]], a = det(A) * det(D);
    return NT(`What is the determinant of ${mat(M)}?`, a, `This is block ${lower ? 'lower' : 'upper'}-triangular: [A ${lower ? '0; B D' : 'B; 0 D'}] with 2 × 2 blocks. Its determinant is det(A) × det(D) = ${det(A)} × ${det(D)} = <b>${a}</b>. The off-diagonal block does not matter.`);
  });

  /* ---------- SVD ---------- */
  def('l-svd', 'lsv-2x2', 2, () => {
    let A; do A = rnd(2, 2, -4, 5); while (!det(A) || A.flat().filter(x => !x).length > 1);
    const Fs = A.flat().reduce((s, x) => s + x * x, 0), d = det(A), l1 = (Fs + Math.sqrt(Fs * Fs - 4 * d * d)) / 2, s1 = Math.sqrt(l1), AtA = mul([[A[0][0], A[1][0]], [A[0][1], A[1][1]]], A);
    return NT(`What is the largest singular value of ${mat(A)}?`, s1, `Singular values are square roots of the eigenvalues of AᵀA = ${mat(AtA)}. Its trace is ${Fs} and its determinant is (det A)² = ${d * d}. So λ = (${Fs} ± √(${Fs}² − 4 × ${d * d}))/2, and the largest is ${num(l1, 4)}. σ₁ = √${num(l1, 4)} = <b>${num(s1, 3)}</b>. Check: σ₁σ₂ = |det A| = ${Math.abs(d)}.`, { dp: 3, tol: .002 });
  });
  def('l-svd', 'lsv-norms', 1, () => {
    const s = [ri(6, 12), ri(3, 5), ri(1, 2), 0].slice(0, ri(3, 4)), v = ri(0, 3), k = ri(1, 2);
    const ans = [Math.sqrt(s.reduce((a, x) => a + x * x, 0)), s.filter(x => x).length, s[k], Math.sqrt(s.slice(k).reduce((a, x) => a + x * x, 0))][v];
    return NT(`A matrix A has singular values ${s.join(', ')}. What is ${['‖A‖<sub>F</sub> (the Frobenius norm)', 'the rank of A', `‖A − A<sub>${k}</sub>‖₂, where A<sub>${k}</sub> is the best rank-${k} approximation of A`, `‖A − A<sub>${k}</sub>‖<sub>F</sub>, where A<sub>${k}</sub> is the best rank-${k} approximation of A`][v]}?`, ans, [`‖A‖<sub>F</sub> = √(Σσᵢ²) = √${s.reduce((a, x) => a + x * x, 0)} = <b>${num(ans, 3)}</b>.`, `The rank is the number of non-zero singular values: <b>${ans}</b>.`, `Eckart–Young: the best rank-${k} approximation keeps the top ${k} singular values, and the 2-norm error is the next one, σ<sub>${k + 1}</sub> = <b>${ans}</b>.`, `The Frobenius error is √(sum of the squares of the discarded singular values) = √(${s.slice(k).map(x => x + '²').join(' + ')}) = <b>${num(ans, 3)}</b>.`][v], { dp: Number.isInteger(ans) ? 0 : 3, tol: Number.isInteger(ans) ? 0 : .002 });
  });
  def('l-svd', 'lsv-outer', 2, () => {
    const [x, y, z, n] = pick(PY), [p, q, m] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]), u = shuf([x, y, z]), v = [p, q], A = u.map(a => v.map(b => a * b)), t = R() < .5;
    return NT(`A = ${mat(A)}. What is ${t ? 'the largest singular value of A' : 'the sum of the singular values of A'}?`, n * m, `Every column is a multiple of u = ${vec(u)}, so A = uvᵀ with v = ${vec(v)} and rank 1. A rank-1 matrix has one non-zero singular value, σ₁ = ‖u‖ ‖v‖ = ${n} × ${m} = <b>${n * m}</b>${t ? '' : ', and the others are 0'}.`);
  });
})(typeof self !== 'undefined' ? self : this);
