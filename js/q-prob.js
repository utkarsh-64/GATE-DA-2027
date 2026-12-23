/* Probability and statistics templates */
(function (root) {
  const G = typeof module !== 'undefined' ? require('./gen.js') : root.Gen;
  const { def, N, X, Q, NT, ri, R, pick, shuf, C, F, fr, num, round, lcm } = G;
  const PHI = { 0: .5, .5: .6915, 1: .8413, 1.5: .9332, 2: .9772, 2.5: .9938, 3: .9987 };
  const Phi = z => z >= 0 ? PHI[z] : 1 - PHI[-z];

  /* ---------- Counting ---------- */
  const WORDS = ['STATISTICS', 'PROBABILITY', 'MATRIX', 'ALGEBRA', 'VECTOR', 'DATABASE', 'TENSOR', 'BAYESIAN', 'SAMPLE', 'CLASSIFIER', 'REGRESSION', 'GRADIENT', 'ENTROPY', 'COVARIANCE'];
  const mult = w => { const c = {}; [...w].forEach(x => c[x] = (c[x] || 0) + 1); return c; };
  def('p-count', 'pc-word', 1, () => {
    const w = pick(WORDS), c = mult(w), rep = Object.entries(c).filter(([, k]) => k > 1), d = rep.reduce((p, [, k]) => p * F(k), 1), a = F(w.length) / d;
    return NT(`In how many distinct ways can the letters of the word ${w} be arranged?`, a, `${w.length} letters give ${w.length}! = ${num(F(w.length))} orders. ${rep.length ? `Divide by the factorial of each repeat (${rep.map(([l, k]) => `${l} × ${k}`).join(', ')}): ${num(F(w.length))}/${d} = <b>${num(a)}</b>.` : `No letter repeats, so the answer is <b>${num(a)}</b>.`}`);
  });
  def('p-count', 'pc-balls', 1, () => {
    const n = ri(6, 14), k = ri(3, 5), v = ri(0, 2), r = 2;
    const a = v === 0 ? C(n + k - 1, k - 1) : v === 1 ? C(n - 1, k - 1) : C(n - k * r + k - 1, k - 1);
    const cond = ['', ' so that every box gets at least one ball', ` so that every box gets at least ${r} balls`][v];
    const why = v === 0 ? `Stars and bars: C(n + k − 1, k − 1) = C(${n + k - 1}, ${k - 1}) = <b>${a}</b>.` : v === 1 ? `Put one ball in each box first, then share the remaining ${n - k} freely: C(${n - k} + ${k} − 1, ${k} − 1) = C(${n - 1}, ${k - 1}) = <b>${a}</b>.` : `Put ${r} balls in each box first (${k * r} balls), then share the remaining ${n - k * r} freely: C(${n - k * r + k - 1}, ${k - 1}) = <b>${a}</b>.`;
    return NT(`In how many ways can ${n} identical balls be placed into ${k} distinct boxes${cond}?`, a, why);
  });
  def('p-count', 'pc-div3', 2, () => {
    let ds, k, good;
    do {
      ds = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ri(5, 6)).sort((a, b) => a - b); k = ri(3, 4);
      good = []; const rec = (i, s) => { if (s.length === k) { if (s.reduce((a, b) => a + b) % 3 === 0) good.push(s); return; } for (let j = i; j < ds.length; j++) rec(j + 1, s.concat(ds[j])); }; rec(0, []);
    } while (!good.length);
    const a = good.length * F(k);
    return NT(`How many ${k}-digit positive integers divisible by 3 can be formed using only the digits {${ds.join(', ')}}, with no digit used more than once?`, a, `A number is divisible by 3 exactly when its digit sum is. The sets of ${k} digits whose sum is a multiple of 3 are ${good.map(s => `{${s.join(', ')}}`).join(', ')}: that is ${good.length} set${good.length > 1 ? 's' : ''}. No digit is 0, so each set gives ${k}! = ${F(k)} numbers. Total = ${good.length} × ${F(k)} = <b>${a}</b>.`);
  });
  def('p-count', 'pc-incl', 2, () => {
    const s = shuf([2, 3, 5, 7]).slice(0, ri(2, 3)).sort((a, b) => a - b), n = ri(10, 99) * 10;
    let terms = [], tot = 0;
    const subs = []; for (let b = 1; b < 1 << s.length; b++) subs.push(s.filter((_, i) => b >> i & 1));
    subs.forEach(z => { const l = z.reduce(lcm), c = Math.floor(n / l), sg = z.length % 2 ? 1 : -1; tot += sg * c; terms.push(`${sg > 0 ? '+' : '−'} ⌊${n}/${l}⌋`); });
    const a = n - tot;
    return NT(`How many integers from 1 to ${n} are divisible by none of ${s.join(', ')}?`, a, `Inclusion–exclusion counts those divisible by at least one: ${terms.join(' ').replace(/^\+ /, '')} = ${tot}. So none: ${n} − ${tot} = <b>${a}</b>.`);
  });
  def('p-count', 'pc-circle', 1, () => {
    const n = ri(5, 9), t = R() < .5, a = t ? 2 * F(n - 2) : F(n - 1) - 2 * F(n - 2);
    return NT(`${n} people sit around a round table. In how many arrangements do two particular people, P and Q, sit ${t ? 'next to each other' : 'not next to each other'}? (Rotations of the same seating count once.)`, a, `Circular arrangements of n people: (n − 1)!. Glue P and Q into one block: (${n - 1} − 1)! = ${F(n - 2)} seatings, times 2 for the order inside the block = ${2 * F(n - 2)}. ${t ? `Answer: <b>${a}</b>.` : `Not together = ${F(n - 1)} − ${2 * F(n - 2)} = <b>${a}</b>.`}`);
  });

  /* ---------- Conditional probability and Bayes ---------- */
  def('p-bayes', 'pb-test', 2, () => {
    const p = pick([.5, 1, 2, 5]), s = pick([90, 95, 98, 99]), f = pick([2, 5, 10]), A = s * p, B = f * (100 - p), a = A / (A + B);
    return NT(`A disease affects ${p}% of a population. A test detects it in ${s}% of people who have it, and gives a false positive for ${f}% of people who do not. A randomly chosen person tests positive. What is the probability that they have the disease?`, a, `P(+) = ${s / 100} × ${p / 100} + ${f / 100} × ${(100 - p) / 100} = ${num(A / 1e4, 5)} + ${num(B / 1e4, 5)} = ${num((A + B) / 1e4, 5)}. Bayes: P(D | +) = ${num(A / 1e4, 5)}/${num((A + B) / 1e4, 5)} = <b>${num(a, 3)}</b>. The disease is rare, so most positives are false positives.`, { dp: 3, tol: .002 });
  });
  def('p-bayes', 'pb-urn', 2, () => {
    const r1 = ri(2, 6), b1 = ri(1, 6), r2 = ri(1, 6), b2 = ri(2, 6), w = pick([[1, 2, 'a fair coin shows heads'], [1, 3, 'a fair die shows 1 or 2'], [2, 3, 'a fair die shows 1, 2, 3 or 4']]);
    const p1 = w[0] / w[1], A = p1 * r1 / (r1 + b1), B = (1 - p1) * r2 / (r2 + b2), a = A / (A + B);
    return NT(`Urn I has ${r1} red and ${b1} blue balls. Urn II has ${r2} red and ${b2} blue balls. Urn I is chosen if ${w[2]}; otherwise urn II is chosen. One ball is drawn and it is red. What is the probability that it came from urn I?`, a, `P(I) = ${fr(w[0], w[1])}, P(red | I) = ${fr(r1, r1 + b1)}; P(II) = ${fr(w[1] - w[0], w[1])}, P(red | II) = ${fr(r2, r2 + b2)}. P(I | red) = ${num(A, 4)}/(${num(A, 4)} + ${num(B, 4)}) = <b>${num(a, 3)}</b>.`, { dp: 3, tol: .002 });
  });
  def('p-bayes', 'pb-union', 1, () => {
    const a = ri(1, 8) / 10, b = ri(1, 8) / 10, v = ri(0, 2), ans = [a + b - a * b, a + b - 2 * a * b, (1 - a) * (1 - b)][v];
    return NT(`A and B are independent events with P(A) = ${a} and P(B) = ${b}. What is ${['P(A ∪ B)', 'the probability that exactly one of them occurs', 'the probability that neither occurs'][v]}?`, ans, [`P(A ∪ B) = P(A) + P(B) − P(A)P(B) = ${a} + ${b} − ${num(a * b, 2)} = <b>${num(ans, 2)}</b>.`, `P(exactly one) = P(A) + P(B) − 2P(A)P(B) = ${a} + ${b} − ${num(2 * a * b, 2)} = <b>${num(ans, 2)}</b>.`, `P(neither) = (1 − ${a})(1 − ${b}) = <b>${num(ans, 2)}</b>. Complements of independent events are independent.`][v], { dp: 2, tol: .001 });
  });
  def('p-bayes', 'pb-dice', 1, () => {
    let s, k, nu, de;
    do { s = ri(4, 10); k = ri(1, 6); nu = 0; de = 0; for (let i = 1; i < 7; i++) for (let j = 1; j < 7; j++) if (i === k || j === k) { de++; if (i + j === s) nu++; } } while (!nu);
    return Q(`Two fair dice are rolled. Given that at least one die shows ${k}, what is the probability that the sum is ${s}?`, nu, de, [[nu, 36], [1, 6], [nu, de + 1], [2 * nu, de]], `Outcomes with at least one ${k}: 6 + 6 − 1 = 11. Of these, ${nu} have sum ${s} (${s - k >= 1 && s - k <= 6 ? `(${k}, ${s - k})${s - k !== k ? ` and (${s - k}, ${k})` : ''}` : 'none'}). P = <b>${fr(nu, de)}</b>.`);
  });
  def('p-bayes', 'pb-mach', 2, () => {
    let sh; do sh = [ri(2, 6), ri(2, 5), 0].map(x => x * 10); while (sh[0] + sh[1] >= 100); sh[2] = 100 - sh[0] - sh[1];
    const d = [ri(1, 4), ri(1, 4), ri(2, 6)], j = ri(0, 2), tot = sh.reduce((s, x, i) => s + x * d[i], 0), a = sh[j] * d[j] / tot;
    return NT(`Machines M1, M2 and M3 make ${sh[0]}%, ${sh[1]}% and ${sh[2]}% of a factory's items. Their defect rates are ${d[0]}%, ${d[1]}% and ${d[2]}%. A randomly chosen item is defective. What is the probability that it was made by M${j + 1}?`, a, `Total probability: P(D) = ${sh.map((x, i) => `${x / 100} × ${d[i] / 100}`).join(' + ')} = ${num(tot / 1e4, 4)}. Bayes: P(M${j + 1} | D) = ${num(sh[j] * d[j] / 1e4, 4)}/${num(tot / 1e4, 4)} = <b>${num(a, 3)}</b>.`, { dp: 3, tol: .002 });
  });

  /* ---------- Random variables ---------- */
  const comp = (n, k) => { let p; do { p = Array.from({ length: k }, () => 1); for (let i = k; i < n; i++) p[ri(0, k - 1)]++; } while (false); return p; };
  def('p-rv', 'pr-pmf', 2, () => {
    const p = comp(10, 4).map(x => x / 10), xs = [0, 1, 2, 3], E = xs.reduce((s, x, i) => s + x * p[i], 0), E2 = xs.reduce((s, x, i) => s + x * x * p[i], 0), v = E2 - E * E;
    return NT(`A random variable X takes the values 0, 1, 2, 3 with probabilities ${p.join(', ')}. What is Var(X)?`, v, `E[X] = ${xs.map((x, i) => `${x}(${p[i]})`).join(' + ')} = ${num(E, 2)}. E[X²] = ${xs.map((x, i) => `${x * x}(${p[i]})`).join(' + ')} = ${num(E2, 2)}. Var(X) = E[X²] − (E[X])² = ${num(E2, 2)} − ${num(E * E, 4)} = <b>${num(v, 2)}</b>.`, { dp: 2, tol: .001 });
  });
  def('p-rv', 'pr-lin', 1, () => {
    const a = ri(1, 4), b = ri(1, 4), c = ri(1, 9), vx = ri(1, 6), vy = ri(1, 6), cov = R() < .5 ? 0 : ri(-2, 2), ans = a * a * vx + b * b * vy - 2 * a * b * cov;
    return NT(`Var(X) = ${vx}, Var(Y) = ${vy}${cov ? ` and Cov(X, Y) = ${cov}` : ', and X and Y are independent'}. What is Var(${a === 1 ? '' : a}X − ${b === 1 ? '' : b}Y + ${c})?`, ans, `Var(aX − bY + c) = a²Var(X) + b²Var(Y) − 2ab Cov(X, Y). The constant ${c} does not change the spread. = ${a * a}(${vx}) + ${b * b}(${vy}) − 2(${a})(${b})(${cov}) = <b>${ans}</b>.${cov ? '' : ' Independence makes the covariance 0, and the variances still add even though Y is subtracted.'}`);
  });
  def('p-rv', 'pr-cov', 2, () => {
    let p; do p = comp(20, 4).map(x => x * 5); while (p[3] * 100 === (p[2] + p[3]) * (p[1] + p[3]));
    const [p00, p01, p10, p11] = p.map(x => x / 100), px = p10 + p11, py = p01 + p11, cov = p11 - px * py;
    return NT(`X and Y each take values 0 or 1, with joint probabilities P(0,0) = ${p00}, P(0,1) = ${p01}, P(1,0) = ${p10}, P(1,1) = ${p11}, written as P(X, Y). What is Cov(X, Y)?`, cov, `E[XY] = P(1,1) = ${p11}. E[X] = P(X = 1) = ${num(px, 2)}, E[Y] = P(Y = 1) = ${num(py, 2)}. Cov = ${p11} − ${num(px, 2)} × ${num(py, 2)} = <b>${num(cov, 4)}</b>.`, { dp: 4, tol: .0001 });
  });
  def('p-rv', 'pr-cexp', 2, () => {
    const k = pick([4, 6, 8, 10, 12]), p = pick([[1, 2], [1, 4], [1, 5], [3, 4]]), a = (k + 1) / 2 * p[0] / p[1];
    return NT(`A fair ${k}-sided die (faces 1 to ${k}) is rolled. A coin with P(heads) = ${fr(p[0], p[1])} is then tossed as many times as the number shown. What is the expected number of heads?`, a, `Given the roll N, the heads are Binomial(N, ${fr(p[0], p[1])}), so E[H | N] = ${fr(p[0], p[1])}N. Law of total expectation: E[H] = ${fr(p[0], p[1])} × E[N] = ${fr(p[0], p[1])} × ${num((k + 1) / 2)} = <b>${num(a, 3)}</b>.`, { dp: 3, tol: .001 });
  });
  def('p-rv', 'pr-var', 1, () => {
    let x, m; do { x = Array.from({ length: ri(5, 7) }, () => ri(1, 15)); m = x.reduce((a, b) => a + b) / x.length; } while (!Number.isInteger(m));
    const v = x.reduce((s, y) => s + (y - m) ** 2, 0) / x.length;
    return NT(`What is the population variance (divide by n) of the data ${x.join(', ')}?`, v, `Mean = ${x.reduce((a, b) => a + b)}/${x.length} = ${m}. Squared deviations: ${x.map(y => (y - m) ** 2).join(', ')}, which sum to ${x.reduce((s, y) => s + (y - m) ** 2, 0)}. Variance = ${x.reduce((s, y) => s + (y - m) ** 2, 0)}/${x.length} = <b>${num(v, 2)}</b>. The sample variance would divide by ${x.length - 1} instead.`, { dp: 2, tol: .01 });
  });
  def('p-rv', 'pr-joint', 2, () => {
    const c = pick([[1, 'x + y', 1, x => x + .5], [2, '2x', 1, x => 2 * x]]), lim = pick([.25, .5, .75]);
    const ans = c[0] === 1 ? lim * lim / 2 + lim / 2 : lim * lim;
    return NT(`X and Y have joint density f(x, y) = ${c[1]} for 0 ≤ x ≤ 1 and 0 ≤ y ≤ 1 (zero elsewhere). What is P(X ≤ ${lim})?`, ans, `Marginal of X: f<sub>X</sub>(x) = ∫₀¹ f(x, y) dy = ${c[0] === 1 ? 'x + 1/2' : '2x'}. P(X ≤ ${lim}) = ∫₀<sup>${lim}</sup> ${c[0] === 1 ? '(x + 1/2)' : '2x'} dx = ${c[0] === 1 ? `${lim}²/2 + ${lim}/2` : `${lim}²`} = <b>${num(ans, 4)}</b>.`, { dp: 4, tol: .0005 });
  });

  /* ---------- Distributions ---------- */
  def('p-dist', 'pd-binom', 1, () => {
    const n = ri(4, 8), p = pick([.5, .2, .3, .4]), k = ri(1, n - 1), a = C(n, k) * p ** k * (1 - p) ** (n - k);
    return NT(`X ~ Binomial(n = ${n}, p = ${p}). What is P(X = ${k})?`, a, `P(X = k) = C(n, k) p<sup>k</sup> (1 − p)<sup>n−k</sup> = C(${n}, ${k}) × ${p}<sup>${k}</sup> × ${num(1 - p, 1)}<sup>${n - k}</sup> = ${C(n, k)} × ${num(p ** k, 5)} × ${num((1 - p) ** (n - k), 5)} = <b>${num(a, 4)}</b>.`, { dp: 4, tol: .0005 });
  });
  def('p-dist', 'pd-pois', 2, () => {
    const l = pick([1, 1.5, 2, 2.5, 3]), v = ri(0, 2), e = Math.exp(-l), a = [1 - e * (1 + l), e * (1 + l), e * l * l / 2][v];
    return NT(`The number of requests arriving at a server in one second is Poisson with mean ${l}. What is the probability of ${['at least 2 requests', 'at most 1 request', 'exactly 2 requests'][v]} in a given second?`, a, `P(X = k) = e<sup>−λ</sup>λ<sup>k</sup>/k!, with e<sup>−${l}</sup> = ${num(e, 4)}. ${['P(X ≥ 2) = 1 − P(0) − P(1) = 1 − e<sup>−λ</sup>(1 + λ)', 'P(X ≤ 1) = P(0) + P(1) = e<sup>−λ</sup>(1 + λ)', 'P(X = 2) = e<sup>−λ</sup>λ²/2'][v]} = <b>${num(a, 4)}</b>.`, { dp: 4, tol: .0005 });
  });
  def('p-dist', 'pd-exp', 1, () => {
    const m = pick([2, 4, 5, 10]), s = ri(1, 6), t = ri(1, 4) * m / 2, a = Math.exp(-t / m);
    return NT(`The lifetime of a component is exponential with mean ${m} years. The component has already worked for ${s} year${s > 1 ? "s" : ""}. What is the probability that it works for at least ${num(t)} more years?`, a, `The exponential distribution is memoryless: P(X > ${s} + ${num(t)} | X > ${s}) = P(X > ${num(t)}) = e<sup>−${num(t)}/${m}</sup> = <b>${num(a, 4)}</b>. The ${s} year${s > 1 ? "s" : ""} already worked do not matter.`, { dp: 4, tol: .0005 });
  });
  def('p-dist', 'pd-norm', 2, () => {
    const Z = [-2, -1.5, -1, -.5, 0, .5, 1, 1.5, 2]; let a, b; do { a = pick(Z); b = pick(Z); } while (a >= b);
    const mu = ri(5, 20) * 10, sg = pick([4, 5, 8, 10, 15]), lo = mu + a * sg, hi = mu + b * sg, ans = Phi(b) - Phi(a), need = [...new Set([Math.abs(a), Math.abs(b)].filter(z => z))].sort();
    return NT(`X is normally distributed with mean ${mu} and standard deviation ${sg}. What is P(${num(lo)} &lt; X &lt; ${num(hi)})? Use ${need.map(z => `Φ(${z}) = ${PHI[z]}`).join(', ')}.`, ans, `Standardise: z = (x − ${mu})/${sg}, so the interval is ${a} &lt; Z &lt; ${b}. P = Φ(${b}) − Φ(${a}) = ${num(Phi(b), 4)} − ${num(Phi(a), 4)} = <b>${num(ans, 4)}</b>. Use Φ(−z) = 1 − Φ(z).`, { dp: 4, tol: .0005 });
  });
  def('p-dist', 'pd-unif', 1, () => {
    const a = ri(0, 5), b = a + pick([2, 4, 6, 8, 10, 12]), v = R() < .5;
    if (v) return NT(`X is uniformly distributed on [${a}, ${b}]. What is Var(X)?`, (b - a) ** 2 / 12, `Var = (b − a)²/12 = ${(b - a) ** 2}/12 = <b>${num((b - a) ** 2 / 12, 2)}</b>.`, { dp: 2, tol: .01 });
    const d = a + 1, c = ri(d + 1, b - 1), ans = (b - c) / (b - d);
    return NT(`X is uniformly distributed on [${a}, ${b}]. What is P(X > ${c} | X > ${d})?`, ans, `Given X > ${d}, X is uniform on [${d}, ${b}]. P = (${b} − ${c})/(${b} − ${d}) = <b>${num(ans, 3)}</b>.`, { dp: 3, tol: .002 });
  });
  def('p-dist', 'pd-order', 2, () => {
    const n = ri(2, 6), v = ri(0, 2), t = pick([.5, .8, .9]), a = [n / (n + 1), 1 / (n + 1), t ** n][v];
    return NT(`X₁, …, X<sub>${n}</sub> are independent and uniform on [0, 1]. What is ${['E[max(X₁, …, X<sub>' + n + '</sub>)]', 'E[min(X₁, …, X<sub>' + n + '</sub>)]', `P(max(X₁, …, X<sub>${n}</sub>) ≤ ${t})`][v]}?`, a, [`P(max ≤ m) = m<sup>${n}</sup>, so the density is ${n}m<sup>${n - 1}</sup> and E[max] = ∫₀¹ ${n}m<sup>${n}</sup> dm = ${n}/${n + 1} = <b>${num(a, 4)}</b>.`, `P(min > m) = (1 − m)<sup>${n}</sup>, so E[min] = ∫₀¹ (1 − m)<sup>${n}</sup> dm = 1/${n + 1} = <b>${num(a, 4)}</b>.`, `The max is at most ${t} only if every X<sub>i</sub> is: ${t}<sup>${n}</sup> = <b>${num(a, 4)}</b>.`][v], { dp: 4, tol: .0005 });
  });

  /* ---------- Inference ---------- */
  def('p-inf', 'pi-clt', 2, () => {
    const se = pick([1, 2, 2.5, 3, 4, 5]), n = pick([25, 36, 49, 64, 100]), sg = se * Math.sqrt(n), mu = ri(4, 20) * 10, z = pick([1, 1.5, 2, 2.5]), gt = R() < .5, x = mu + z * se, a = gt ? 1 - PHI[z] : PHI[z];
    return NT(`A population has mean ${mu} and standard deviation ${num(sg)}. A random sample of size ${n} is drawn. Using the central limit theorem, what is P(X̄ ${gt ? '&gt;' : '&lt;'} ${num(x)})? Use Φ(${z}) = ${PHI[z]}.`, a, `Standard error = σ/√n = ${num(sg)}/${Math.sqrt(n)} = ${se}. z = (${num(x)} − ${mu})/${se} = ${z}. P = ${gt ? `1 − Φ(${z})` : `Φ(${z})`} = <b>${num(a, 4)}</b>.`, { dp: 4, tol: .0005 });
  });
  def('p-inf', 'pi-ci', 1, () => {
    const n = pick([16, 25, 36, 49, 64, 100]), se = pick([1, 1.5, 2, 2.5, 3]), sg = se * Math.sqrt(n), m = ri(20, 200), up = R() < .5, z = pick([[1.96, 95], [2.576, 99], [1.645, 90]]), a = up ? m + z[0] * se : m - z[0] * se;
    return NT(`A sample of ${n} items has mean ${m}. The population standard deviation is known to be ${num(sg)}. What is the ${up ? 'upper' : 'lower'} limit of the ${z[1]}% confidence interval for the population mean? (z = ${z[0]})`, a, `Standard error = ${num(sg)}/√${n} = ${se}. Margin = ${z[0]} × ${se} = ${num(z[0] * se, 3)}. ${up ? 'Upper' : 'Lower'} limit = ${m} ${up ? '+' : '−'} ${num(z[0] * se, 3)} = <b>${num(a, 2)}</b>.`, { dp: 2, tol: .01 });
  });
  def('p-inf', 'pi-t', 2, () => {
    const n = pick([9, 16, 25, 36]), s = ri(2, 10), mu = ri(20, 80), d = ri(-6, 6) || 3, x = mu + d, t = d / (s / Math.sqrt(n));
    return NT(`A sample of ${n} observations has mean ${x} and sample standard deviation ${s}. What is the t-statistic for testing H₀: μ = ${mu}?`, t, `t = (x̄ − μ₀)/(s/√n) = (${x} − ${mu})/(${s}/${Math.sqrt(n)}) = ${d}/${num(s / Math.sqrt(n), 4)} = <b>${num(t, 2)}</b>, with ${n - 1} degrees of freedom.`, { dp: 2, tol: .01 });
  });
  def('p-inf', 'pi-chi', 2, () => {
    const E = pick([10, 20, 30]); let o; do { o = Array.from({ length: 6 }, () => E + ri(-6, 6)); const d = 6 * E - o.reduce((a, b) => a + b); o[5] += d; } while (o.some(x => x < 1));
    const c = o.reduce((s, x) => s + (x - E) ** 2 / E, 0);
    return NT(`A die is rolled ${6 * E} times, and the faces 1 to 6 come up ${o.join(', ')} times. What is the χ² goodness-of-fit statistic for the hypothesis that the die is fair?`, c, `Each expected count is ${6 * E}/6 = ${E}. χ² = Σ(O − E)²/E = (${o.map(x => (x - E) ** 2).join(' + ')})/${E} = <b>${num(c, 2)}</b>, with 6 − 1 = 5 degrees of freedom.`, { dp: 2, tol: .01 });
  });
  def('p-inf', 'pi-size', 1, () => {
    const sg = pick([5, 8, 10, 12, 15, 20]), E = pick([1, 2, 2.5, 3, 4]), z = pick([[1.96, 95], [2.576, 99]]), a = Math.ceil((z[0] * sg / E) ** 2 - 1e-9);
    return NT(`The population standard deviation is ${sg}. What is the smallest sample size for which the ${z[1]}% confidence interval for the mean has a margin of error of at most ${E}? (z = ${z[0]})`, a, `Need z σ/√n ≤ E, so n ≥ (zσ/E)² = (${z[0]} × ${sg}/${E})² = ${num((z[0] * sg / E) ** 2, 3)}. Round up: <b>${a}</b>.`);
  });
})(typeof self !== 'undefined' ? self : this);
