/* Calculus and optimisation templates */
(function (root) {
  const G = typeof module !== 'undefined' ? require('./gen.js') : root.Gen;
  const { def, NT, ri, R, pick, C, F, fr, num } = G;
  const c = (k, s) => k === 1 ? s : k + s;

  /* ---------- Limits, continuity ---------- */
  def('c-lim', 'cl-std', 1, () => {
    const a = ri(2, 6), b = ri(2, 7), v = ri(0, 4);
    const L = [['(1 − cos ' + a + 'x)/x²', a * a / 2, `1 − cos u ≈ u²/2, so the limit is ${a}²/2 = <b>${num(a * a / 2, 3)}</b>.`], [`sin ${a}x / sin ${b}x`, a / b, `sin u ≈ u near 0: ${a}x/${b}x = <b>${fr(a, b)}</b>.`], [`(e<sup>${a}x</sup> − 1)/(${b}x)`, a / b, `e<sup>u</sup> − 1 ≈ u: ${a}x/(${b}x) = <b>${fr(a, b)}</b>.`], [`ln(1 + ${a}x)/x`, a, `ln(1 + u) ≈ u: ${a}x/x = <b>${a}</b>.`], [`(${a}<sup>x</sup> − 1)/x`, Math.log(a), `(a<sup>x</sup> − 1)/x → ln a = ln ${a} = <b>${num(Math.log(a), 3)}</b>.`]][v];
    return NT(`What is lim<sub>x→0</sub> ${L[0]}?`, L[1], L[2], { dp: Number.isInteger(L[1]) ? 0 : 3, tol: Number.isInteger(L[1]) ? 0 : .002 });
  });
  def('c-lim', 'cl-1inf', 2, () => {
    const a = pick([1, 2, 3, -1, -2]), b = pick([1, 2, 3]), v = ri(0, 2), e = a * b, ans = Math.exp(e);
    const q = [`lim<sub>x→∞</sub> (1 + ${a}/x)<sup>${c(b, 'x')}</sup>`, `lim<sub>x→0</sub> (1 + ${c(a, 'x')})<sup>${b}/x</sup>`, `lim<sub>x→0</sub> (1 + sin ${c(a, 'x')})<sup>${b}/x</sup>`][v];
    return NT(`What is ${q}?`, ans, `This is a 1<sup>∞</sup> form: lim f<sup>g</sup> = e<sup>lim g(f − 1)</sup>. Here g(f − 1) → ${b} × ${a} = ${e}${v === 2 ? ' (because sin u ≈ u)' : ''}, so the limit is e<sup>${e}</sup> = <b>${num(ans, 3)}</b>.`, { dp: 3, rel: .002 });
  });
  def('c-lim', 'cl-cont', 1, () => {
    const k = ri(2, 6), v = ri(0, 3), a = ri(2, 7), b = ri(2, 5);
    const L = [[`(x² − ${k * k})/(x − ${k})`, k, 2 * k, `Factor: (x − ${k})(x + ${k})/(x − ${k}) = x + ${k} → ${2 * k}`], [`(x³ − ${k ** 3})/(x − ${k})`, k, 3 * k * k, `x³ − a³ = (x − a)(x² + ax + a²), so the limit is 3a² = ${3 * k * k}`], [`sin(${a}x)/(${b}x)`, 0, a / b, `sin(${a}x) ≈ ${a}x, so the limit is ${fr(a, b)}`], [`(√(x + ${k * k}) − ${k})/x`, 0, 1 / (2 * k), `Multiply by the conjugate: 1/(√(x + ${k * k}) + ${k}) → 1/${2 * k}`]][v];
    return NT(`f(x) = ${L[0]} for x ≠ ${L[1]}, and f(${L[1]}) = K. For what value of K is f continuous at x = ${L[1]}?`, L[2], `Continuity needs K = lim<sub>x→${L[1]}</sub> f(x). ${L[3]}, so K = <b>${num(L[2], 4)}</b>.`, { dp: Number.isInteger(L[2]) ? 0 : 4, tol: Number.isInteger(L[2]) ? 0 : .0005 });
  });
  def('c-lim', 'cl-root', 2, () => {
    const a = ri(-6, 8) || 4, b = ri(-6, 8), v = R() < .5, ans = v ? a / 2 : (a - b) / 2;
    if (!v && a === b) return NT(`What is lim<sub>x→∞</sub> (√(x² + ${a}x + 1) − x)?`, a / 2, `Multiply and divide by the conjugate: (${a}x + 1)/(√(x² + ${a}x + 1) + x) → ${a}/2 = <b>${num(a / 2, 2)}</b>.`, { dp: Number.isInteger(a / 2) ? 0 : 1, tol: 0 });
    const q = v ? `√(x² ${a < 0 ? '− ' + -a : '+ ' + a}x) − x` : `√(x² ${a < 0 ? '− ' + -a : '+ ' + a}x) − √(x² ${b < 0 ? '− ' + -b : '+ ' + b}x)`;
    return NT(`What is lim<sub>x→∞</sub> (${q})?`, ans, `Multiply and divide by the conjugate. The numerator becomes ${v ? `${a}x` : `(${a} − ${b})x`}, and the denominator behaves like 2x. Limit = ${v ? a : a - b}/2 = <b>${num(ans, 2)}</b>.`, { dp: Number.isInteger(ans) ? 0 : 1, tol: 0 });
  });
  def('c-lim', 'cl-series', 2, () => {
    const a = ri(1, 4), v = ri(0, 3);
    const L = [[`(${c(a, 'x')} − sin ${c(a, 'x')})/x³`, a ** 3 / 6, `sin u = u − u³/6 + …, so the numerator ≈ (${a}x)³/6 and the limit is ${a ** 3}/6`], [`(tan ${c(a, 'x')} − ${c(a, 'x')})/x³`, a ** 3 / 3, `tan u = u + u³/3 + …, so the limit is ${a ** 3}/3`], [`(e<sup>${c(a, 'x')}</sup> − 1 − ${c(a, 'x')})/x²`, a * a / 2, `e<sup>u</sup> = 1 + u + u²/2 + …, so the limit is ${a * a}/2`], [`(ln(1 + ${c(a, 'x')}) − ${c(a, 'x')})/x²`, -a * a / 2, `ln(1 + u) = u − u²/2 + …, so the limit is −${a * a}/2`]][v];
    return NT(`What is lim<sub>x→0</sub> ${L[0]}?`, L[1], `Use the Taylor series (faster than repeated L'Hôpital): ${L[2]} = <b>${num(L[1], 4)}</b>.`, { dp: Number.isInteger(L[1]) ? 0 : 3, tol: Number.isInteger(L[1]) ? 0 : .002 });
  });

  /* ---------- Taylor series ---------- */
  def('c-taylor', 'ct-coef', 1, () => {
    const n = ri(2, 5), a = pick([2, 3, -2, -1]), m = ri(4, 8), v = ri(0, 3);
    const L = [[`e<sup>${c(a, 'x')}</sup>`, a ** n / F(n), `e<sup>u</sup> = Σ uᵏ/k!, so the coefficient of x<sup>${n}</sup> is (${a})<sup>${n}</sup>/${n}! = ${a ** n}/${F(n)}`], [`ln(1 + ${c(a, 'x')})`, (n % 2 ? 1 : -1) * a ** n / n, `ln(1 + u) = u − u²/2 + u³/3 − …, so the coefficient is (−1)<sup>${n + 1}</sup>(${a})<sup>${n}</sup>/${n}`], [`1/(1 − ${c(a, 'x')})`, a ** n, `1/(1 − u) = 1 + u + u² + …, so the coefficient is (${a})<sup>${n}</sup>`], [`(1 + x)<sup>${m}</sup>`, C(m, n), `Binomial theorem: C(${m}, ${n})`]][v];
    return NT(`What is the coefficient of x<sup>${n}</sup> in the Maclaurin series of ${L[0]}?`, L[1], `${L[2]} = <b>${num(L[1], 4)}</b>.`, { dp: Number.isInteger(L[1]) ? 0 : 4, tol: Number.isInteger(L[1]) ? 0 : .0005 });
  });
  def('c-taylor', 'ct-deriv', 2, () => {
    const k = ri(1, 3), n = k + ri(1, 4), a = pick([1, 2, -1]), ans = F(n) * a ** (n - k) / F(n - k);
    return NT(`f(x) = x<sup>${k}</sup>e<sup>${c(a, 'x')}</sup>. What is f<sup>(${n})</sup>(0), the ${n}th derivative at 0?`, ans, `f(x) = x<sup>${k}</sup> Σ (${a}x)<sup>j</sup>/j!. The coefficient of x<sup>${n}</sup> comes from j = ${n - k}: (${a})<sup>${n - k}</sup>/${n - k}!. Then f<sup>(${n})</sup>(0) = ${n}! × coefficient = ${F(n)} × ${a ** (n - k)}/${F(n - k)} = <b>${ans}</b>.`);
  });
  def('c-taylor', 'ct-approx', 2, () => {
    const h = pick([.1, .2, .05, -.1, .3]), v = ri(0, 4);
    const L = [[`√(1 + x)`, `1 + x/2 − x²/8`, 1 + h / 2 - h * h / 8], [`e<sup>x</sup>`, `1 + x + x²/2`, 1 + h + h * h / 2], [`ln(1 + x)`, `x − x²/2`, h - h * h / 2], [`1/(1 − x)`, `1 + x + x²`, 1 + h + h * h], [`∛(1 + x)`, `1 + x/3 − x²/9`, 1 + h / 3 - h * h / 9]][v];
    return NT(`Using the Maclaurin series of ${L[0]} up to the x² term, what is the approximate value at x = ${h}?`, L[2], `The second-order polynomial is ${L[1]}. At x = ${h}: <b>${num(L[2], 4)}</b>.`, { dp: 4, tol: .00015 });
  });
  def('c-taylor', 'ct-lin', 1, () => {
    const a = ri(1, 4), n = ri(2, 4), h = pick([.1, .2, -.1, .05]), f = a ** n, d = n * a ** (n - 1), ans = f + d * h;
    return NT(`Using the linear (first-order) Taylor approximation of f(x) = x<sup>${n}</sup> around x = ${a}, what is the approximate value of f(${num(a + h)})?`, ans, `f(a + h) ≈ f(a) + f′(a)h = ${f} + ${n}(${a})<sup>${n - 1}</sup>(${h}) = ${f} + ${num(d * h, 3)} = <b>${num(ans, 3)}</b>. The exact value is ${num((a + h) ** n, 4)}; the gap is the ignored second-order term.`, { dp: 3, tol: .001 });
  });

  /* ---------- Optimisation ---------- */
  def('c-opt', 'co-cubic', 2, () => {
    const p = ri(-2, 2), q = p + ri(1, 3), k = ri(-5, 9), lo = p - ri(1, 2), hi = q + ri(1, 2), f = x => 2 * x ** 3 - 3 * (p + q) * x * x + 6 * p * q * x + k, mx = R() < .5;
    const pts = [lo, p, q, hi], vals = pts.map(f), a = mx ? Math.max(...vals) : Math.min(...vals), fx = `2x³ ${(-3 * (p + q)) ? (-3 * (p + q) < 0 ? '− ' + 3 * (p + q) : '+ ' + -3 * (p + q)) + 'x²' : ''} ${6 * p * q ? (6 * p * q < 0 ? '− ' + -6 * p * q : '+ ' + 6 * p * q) + 'x' : ''} ${k < 0 ? '− ' + -k : '+ ' + k}`.replace(/\s+/g, ' ');
    return NT(`What is the global ${mx ? 'maximum' : 'minimum'} value of f(x) = ${fx} on [${lo}, ${hi}]?`, a, `f′(x) = 6x² − ${6 * (p + q)}x + ${6 * p * q} = 6(x ${p < 0 ? '+ ' + -p : '− ' + p})(x − ${q}), so the critical points are ${p} and ${q}. Compare all candidates: ${pts.map((x, i) => `f(${x}) = ${vals[i]}`).join(', ')}. The global ${mx ? 'maximum' : 'minimum'} is <b>${a}</b>. Always check the endpoints.`);
  });
  def('c-opt', 'co-exp', 1, () => {
    const n = ri(1, 3), a = pick([1, 2, .5]), x = n / a, ans = x ** n * Math.exp(-n);
    return NT(`What is the maximum value of f(x) = x${n > 1 ? '<sup>' + n + '</sup>' : ''}e<sup>−${a === 1 ? '' : a}x</sup> for x > 0?`, ans, `f′(x) = x<sup>${n - 1}</sup>e<sup>−${a === 1 ? '' : a}x</sup>(${n} − ${a === 1 ? '' : a}x) = 0 gives x = ${num(x)}. f′ changes from + to −, so it is a maximum: f(${num(x)}) = ${num(x)}<sup>${n}</sup>e<sup>−${n}</sup> = <b>${num(ans, 4)}</b>.`, { dp: 4, tol: .0005 });
  });
  def('c-opt', 'co-box', 2, () => {
    const s = pick([6, 12, 18, 24, 30]), x = s / 6, V = x * (s - 2 * x) ** 2;
    return NT(`Equal squares of side x are cut from the four corners of a ${s} cm × ${s} cm sheet, and the sides are folded up to form an open box. What is the maximum possible volume (in cm³)?`, V, `V(x) = x(${s} − 2x)². V′(x) = (${s} − 2x)(${s} − 6x) = 0 gives x = ${x} (x = ${s / 2} gives zero volume). V(${x}) = ${x} × ${s - 2 * x}² = <b>${V}</b>.`);
  });
  def('c-opt', 'co-gd', 1, () => {
    const a = pick([1, 2, .5]), b = ri(-3, 5), x0 = ri(-4, 4), e = pick([.1, .2, .25, .4]), k = ri(2, 3), r = 1 - 2 * a * e, ans = b + r ** k * (x0 - b);
    return NT(`Gradient descent minimises f(x) = ${a === 1 ? '' : a}(x ${b < 0 ? '+ ' + -b : '− ' + b})² with learning rate ${e}, starting from x₀ = ${x0}. What is x<sub>${k}</sub>?`, ans, `f′(x) = ${2 * a}(x − ${b}), so x<sub>t+1</sub> = x<sub>t</sub> − ${e} × ${2 * a}(x<sub>t</sub> − ${b}). The distance to ${b} is multiplied by ${num(r, 3)} each step: x<sub>${k}</sub> = ${b} + (${num(r, 3)})<sup>${k}</sup>(${x0} − ${b}) = <b>${num(ans, 3)}</b>.`, { dp: 3, tol: .001 });
  });
  def('c-opt', 'co-abs', 1, () => {
    const n = pick([3, 5, 7]), xs = Array.from({ length: n }, () => ri(-5, 15)).sort((p, q) => p - q), md = xs[(n - 1) / 2], sq = R() < .5;
    if (!sq) { const v = xs.reduce((s, x) => s + Math.abs(x - md), 0); return NT(`What is the minimum value of f(x) = ${xs.map(x => `|x ${x < 0 ? '+ ' + -x : '− ' + x}|`).join(' + ')} over all real x?`, v, `A sum of absolute distances is minimised at the median of the points, here ${md}. f(${md}) = ${xs.map(x => Math.abs(x - md)).join(' + ')} = <b>${v}</b>.`); }
    let ys; do ys = Array.from({ length: n }, () => ri(-5, 12)); while (ys.reduce((s, x) => s + x) % n);
    const m = ys.reduce((s, x) => s + x) / n, v = ys.reduce((s, x) => s + (x - m) ** 2, 0);
    return NT(`What is the minimum value of f(x) = ${ys.map(x => `(x ${x < 0 ? '+ ' + -x : '− ' + x})²`).join(' + ')}?`, v, `f′(x) = 2Σ(x − aᵢ) = 0 at the mean, ${m}. f(${m}) = ${ys.map(x => (x - m) ** 2).join(' + ')} = <b>${v}</b>.`);
  });
})(typeof self !== 'undefined' ? self : this);
