/* Machine learning templates */
(function (root) {
  const G = typeof module !== 'undefined' ? require('./gen.js') : root.Gen;
  const { def, N, X, MS, NT, ri, R, pick, shuf, num, fr } = G;
  const sig = z => 1 / (1 + Math.exp(-z)), lg = x => x ? Math.log2(x) : 0, H = (...c) => { const t = c.reduce((a, b) => a + b); return -c.reduce((s, x) => s + (x ? x / t * lg(x / t) : 0), 0); };
  const pts = p => p.map(([x, y]) => `(${x}, ${y})`).join(', ');

  /* ---------- Regression ---------- */
  const data = () => { let x, y; do { x = shuf([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5).sort((a, b) => a - b); const a = ri(-3, 5), b = pick([-2, -1, 1, 2, 3]); y = x.map(v => a + b * v + ri(-2, 2)); } while (new Set(y).size < 3); return [x, y]; };
  const fit = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n, sxy = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0), sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0), b = sxy / sxx; return { mx, my, sxy, sxx, b, a: my - b * mx, sst: y.reduce((s, v) => s + (v - my) ** 2, 0) }; };
  def('m-reg', 'mr-slr', 2, () => {
    const [x, y] = data(), f = fit(x, y), v = ri(0, 2), x0 = ri(6, 10), ans = [f.b, f.a, f.a + f.b * x0][v];
    return NT(`Least-squares simple linear regression y = β₀ + β₁x is fitted to the points ${pts(x.map((v, i) => [v, y[i]]))}. What is ${['the slope β₁', 'the intercept β₀', `the predicted y at x = ${x0}`][v]}?`, ans, `x̄ = ${num(f.mx, 3)}, ȳ = ${num(f.my, 3)}. S<sub>xy</sub> = Σ(x − x̄)(y − ȳ) = ${num(f.sxy, 3)}, S<sub>xx</sub> = ${num(f.sxx, 3)}. β₁ = S<sub>xy</sub>/S<sub>xx</sub> = ${num(f.b, 4)}; β₀ = ȳ − β₁x̄ = ${num(f.a, 4)}. ${v === 2 ? `ŷ(${x0}) = ${num(f.a, 4)} + ${num(f.b, 4)} × ${x0} = ` : 'Answer: '}<b>${num(ans, 2)}</b>.`, { dp: 2, tol: .01 });
  });
  def('m-reg', 'mr-r2', 2, () => {
    const [x, y] = data(), f = fit(x, y), ssr = f.b * f.b * f.sxx, r2 = ssr / f.sst;
    return NT(`A least-squares line is fitted to ${pts(x.map((v, i) => [v, y[i]]))}. What is the coefficient of determination R²?`, r2, `ȳ = ${num(f.my, 3)}, SST = Σ(y − ȳ)² = ${num(f.sst, 3)}. β₁ = ${num(f.sxy, 3)}/${num(f.sxx, 3)} = ${num(f.b, 4)}, and the explained sum of squares is β₁²S<sub>xx</sub> = ${num(ssr, 3)}. R² = ${num(ssr, 3)}/${num(f.sst, 3)} = <b>${num(r2, 3)}</b>. In simple regression this equals r², the squared correlation.`, { dp: 3, tol: .002 });
  });
  def('m-reg', 'mr-ridge', 1, () => {
    const x = Array.from({ length: 3 }, () => ri(1, 4)), y = x.map(v => v * pick([1, 2]) + ri(-1, 2)), l = pick([0, 1, 2, 5, 10]), sxy = x.reduce((s, v, i) => s + v * y[i], 0), sxx = x.reduce((s, v) => s + v * v, 0), b = sxy / (sxx + l);
    return NT(`Ridge regression without an intercept, y = βx, minimises Σ(yᵢ − βxᵢ)² + λβ² with λ = ${l}. The data are ${pts(x.map((v, i) => [v, y[i]]))}. What is β̂?`, b, `Setting the derivative to 0: β̂ = Σxy/(Σx² + λ) = ${sxy}/(${sxx} + ${l}) = <b>${num(b, 3)}</b>.${l ? ` Ordinary least squares would give ${num(sxy / sxx, 3)}: ridge shrinks it towards 0.` : ' With λ = 0 this is ordinary least squares.'}`, { dp: 3, tol: .002 });
  });

  /* ---------- Classifiers ---------- */
  def('m-cls', 'mc-logit', 1, () => {
    const w = [ri(-3, 3), ri(-3, 3)], b = ri(-3, 3), x = [ri(-2, 3), ri(-2, 3)], z = w[0] * x[0] + w[1] * x[1] + b, v = R() < .7;
    if (!v) { const j = ri(0, 1); return NT(`In a logistic regression model with weights w = (${w.join(', ')}) and bias ${b}, feature x<sub>${j + 1}</sub> increases by 1 while the other feature is fixed. By what factor do the odds P(y = 1)/P(y = 0) get multiplied?`, Math.exp(w[j]), `The log-odds are wᵀx + b, so they rise by w<sub>${j + 1}</sub> = ${w[j]}. The odds are multiplied by e<sup>${w[j]}</sup> = <b>${num(Math.exp(w[j]), 3)}</b>.`, { dp: 3, rel: .002 }); }
    return NT(`A logistic regression model has weights w = (${w.join(', ')}) and bias b = ${b}. What is P(y = 1 | x) for x = (${x.join(', ')})?`, sig(z), `z = wᵀx + b = (${w[0]})(${x[0]}) + (${w[1]})(${x[1]}) + (${b}) = ${z}. P = σ(z) = 1/(1 + e<sup>${-z}</sup>) = <b>${num(sig(z), 3)}</b>.`, { dp: 3, tol: .002 });
  });
  def('m-cls', 'mc-nb', 2, () => {
    const O = ['Sunny', 'Rainy'], W = ['Weak', 'Strong']; let rows, qo, qw, cy, cn, a; do {
      rows = Array.from({ length: ri(8, 10) }, () => [pick(O), pick(W), pick(['Yes', 'No'])]); qo = pick(O); qw = pick(W);
      const Y = rows.filter(r => r[2] === 'Yes'), Nn = rows.filter(r => r[2] === 'No'); cy = [Y.length, Y.filter(r => r[0] === qo).length, Y.filter(r => r[1] === qw).length]; cn = [Nn.length, Nn.filter(r => r[0] === qo).length, Nn.filter(r => r[1] === qw).length];
    } while (cy.some(x => !x) || cn.some(x => !x));
    const n = rows.length, sy = cy[0] / n * cy[1] / cy[0] * cy[2] / cy[0], sn = cn[0] / n * cn[1] / cn[0] * cn[2] / cn[0]; a = sy / (sy + sn);
    return NT(`A naive Bayes classifier (no smoothing) is trained on this data:<table><tr><th>Outlook</th><th>Wind</th><th>Play</th></tr>${rows.map(r => `<tr><td>${r.join('</td><td>')}</td></tr>`).join('')}</table>What is P(Play = Yes | Outlook = ${qo}, Wind = ${qw})?`, a, `Yes: P(Yes) = ${cy[0]}/${n}, P(${qo} | Yes) = ${cy[1]}/${cy[0]}, P(${qw} | Yes) = ${cy[2]}/${cy[0]}; score = ${num(sy, 4)}. No: P(No) = ${cn[0]}/${n}, P(${qo} | No) = ${cn[1]}/${cn[0]}, P(${qw} | No) = ${cn[2]}/${cn[0]}; score = ${num(sn, 4)}. Normalise: ${num(sy, 4)}/(${num(sy, 4)} + ${num(sn, 4)}) = <b>${num(a, 3)}</b>.`, { dp: 3, tol: .002 });
  });
  def('m-cls', 'mc-knn', 2, () => {
    let P, q, d, srt; do {
      P = []; while (P.length < 7) { const p = [ri(0, 8), ri(0, 8), pick(['A', 'B'])]; if (!P.some(x => x[0] === p[0] && x[1] === p[1])) P.push(p); } q = [ri(1, 7), ri(1, 7)];
      d = P.map(p => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2); srt = d.slice().sort((a, b) => a - b);
    } while (srt[0] === 0 || new Set(srt.slice(0, 6)).size < 6);
    const ord = d.map((x, i) => i).sort((i, j) => d[i] - d[j]), vote = k => { const c = ord.slice(0, k).filter(i => P[i][2] === 'A').length; return c * 2 > k ? 'A' : 'B'; };
    const r = `k = 1: ${vote(1)}; k = 3: ${vote(3)}; k = 5: ${vote(5)}`, all = []; ['A', 'B'].forEach(a => ['A', 'B'].forEach(b => ['A', 'B'].forEach(c => all.push(`k = 1: ${a}; k = 3: ${b}; k = 5: ${c}`))));
    return X(`Training points: ${P.map(p => `(${p[0]}, ${p[1]}) class ${p[2]}`).join('; ')}. A k-nearest-neighbour classifier with Euclidean distance and majority vote classifies the query (${q.join(', ')}). What are its predictions for k = 1, 3 and 5?`, r, shuf(all.filter(x => x !== r)), `Squared distances from (${q.join(', ')}), nearest first: ${ord.slice(0, 5).map(i => `(${P[i][0]}, ${P[i][1]}) ${P[i][2]}: ${d[i]}`).join('; ')}. Majority votes: <b>${r}</b>. Small k follows the closest point; larger k smooths the decision.`);
  });
  def('m-cls', 'mc-lda', 2, () => {
    const m1 = ri(0, 4), m2 = m1 + ri(2, 6), s2 = pick([1, 2, 4]), p1 = pick([.5, .6, .7, .8, .9]), t = (m1 + m2) / 2 + s2 * Math.log(p1 / (1 - p1)) / (m2 - m1);
    return NT(`In one dimension, class 1 is N(${m1}, ${s2}) and class 2 is N(${m2}, ${s2}) (mean, variance), with priors P(class 1) = ${p1} and P(class 2) = ${num(1 - p1, 1)}. LDA assigns x to class 2 when x exceeds a threshold. What is that threshold?`, t, `Set the two discriminants equal: threshold = (μ₁ + μ₂)/2 + σ² ln(π₁/π₂)/(μ₂ − μ₁) = ${num((m1 + m2) / 2)} + ${s2} × ln(${p1}/${num(1 - p1, 1)})/${m2 - m1} = <b>${num(t, 3)}</b>.${p1 !== .5 ? ' The larger prior of class 1 pushes the threshold towards class 2.' : ' With equal priors it is just the midpoint.'}`, { dp: 3, tol: .002 });
  });

  /* ---------- SVM ---------- */
  const PY2 = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [1, 0, 1], [0, 2, 2]];
  def('m-svm', 'msv-margin', 1, () => {
    const [a, b, n] = pick(PY2), w = [R() < .5 ? -a : a, b], c = ri(-6, 6), v = R() < .5, x = [ri(-3, 4), ri(-3, 4)], ds = Math.abs(w[0] * x[0] + w[1] * x[1] + c) / n;
    return v ? NT(`A hard-margin linear SVM has w = (${w.join(', ')}) and b = ${c}. What is the width of the margin?`, 2 / n, `The margin is 2/‖w‖ = 2/√(${w[0] * w[0]} + ${w[1] * w[1]}) = 2/${n} = <b>${num(2 / n, 3)}</b>.`, { dp: 3, tol: .002 }) : NT(`What is the distance of the point (${x.join(', ')}) from the hyperplane ${w[0]}x₁ + ${w[1]}x₂ + ${c} = 0?`, ds, `Distance = |wᵀx + b|/‖w‖ = |${w[0] * x[0] + w[1] * x[1] + c}|/${n} = <b>${num(ds, 3)}</b>.`, { dp: 3, tol: .002 });
  });
  def('m-svm', 'msv-1d', 2, () => {
    const neg = shuf([-6, -5, -4, -3, -2, -1, 0, 1]).slice(0, 3).sort((a, b) => a - b), gap = pick([2, 4, 6]), pos = [neg[2] + gap, neg[2] + gap + ri(1, 3), neg[2] + gap + ri(4, 6)], c = neg[2] + gap / 2, w = 2 / gap, v = ri(0, 2);
    const ans = [c, gap, w][v];
    return NT(`One-dimensional data: negatives at ${neg.join(', ')} and positives at ${pos.join(', ')}. A hard-margin linear SVM f(x) = wx + b (w > 0) is trained. What is ${['the decision boundary (the x where f(x) = 0)', 'the full margin width', 'w'][v]}?`, ans, `Only the closest opposite points matter: ${neg[2]} and ${pos[0]} are the support vectors. The boundary is their midpoint, ${num(c)}. They lie on f = ±1, so w(${pos[0]} − ${neg[2]}) = 2 and w = ${num(w, 3)}, b = ${num(-w * c, 3)}. Margin width = 2/w = ${gap}. Answer: <b>${num(ans, 3)}</b>.`, { dp: Number.isInteger(ans) ? 0 : 3, tol: Number.isInteger(ans) ? 0 : .002 });
  });

  /* ---------- Decision trees ---------- */
  def('m-tree', 'mt-ent', 1, () => {
    const c = Array.from({ length: pick([2, 2, 3]) }, () => ri(1, 9)), g = R() < .4, v = g ? 1 - c.reduce((s, x) => s + (x / c.reduce((a, b) => a + b)) ** 2, 0) : H(...c);
    return NT(`A node holds ${c.map((x, i) => `${x} examples of class ${'PQR'[i]}`).join(', ')}. What is its ${g ? 'Gini index' : 'entropy (base 2)'}?`, v, g ? `Gini = 1 − Σpᵢ² = 1 − (${c.map(x => `(${x}/${c.reduce((a, b) => a + b)})²`).join(' + ')}) = <b>${num(v, 3)}</b>.` : `H = −Σ pᵢ log₂ pᵢ with pᵢ = ${c.map(x => fr(x, c.reduce((a, b) => a + b))).join(', ')}: <b>${num(v, 3)}</b> bits.`, { dp: 3, tol: .002 });
  });
  def('m-tree', 'mt-ig', 2, () => {
    let a, b, c, d; do { a = ri(0, 8); b = ri(0, 8); c = ri(0, 8); d = ri(0, 8); } while (a + b === 0 || c + d === 0 || (a + c) * (b + d) === 0 || a * d === b * c);
    const n = a + b + c + d, g = R() < .3, imp = g ? (...x) => { const t = x.reduce((p, q) => p + q); return 1 - x.reduce((s, y) => s + (y / t) ** 2, 0); } : H;
    const p0 = imp(a + c, b + d), l = imp(a, b), r = imp(c, d), w = (a + b) / n * l + (c + d) / n * r, ig = p0 - w;
    return NT(`A node has ${a + c} positive and ${b + d} negative examples. A split sends (${a}+, ${b}−) to the left child and (${c}+, ${d}−) to the right child. What is the ${g ? 'reduction in Gini impurity' : 'information gain (entropy in bits)'} of this split?`, ig, `Parent ${g ? 'Gini' : 'entropy'} = ${num(p0, 4)}. Left = ${num(l, 4)}, right = ${num(r, 4)}. Weighted = ${a + b}/${n} × ${num(l, 4)} + ${c + d}/${n} × ${num(r, 4)} = ${num(w, 4)}. Gain = ${num(p0, 4)} − ${num(w, 4)} = <b>${num(ig, 3)}</b>.`, { dp: 3, tol: .002 });
  });

  /* ---------- Evaluation, bias–variance ---------- */
  def('m-bv', 'mb-metrics', 1, () => {
    const tp = ri(10, 60), fp = ri(2, 30), fn = ri(2, 30), tn = ri(10, 80), v = ri(0, 4), p = tp / (tp + fp), r = tp / (tp + fn), ans = [p, r, 2 * p * r / (p + r), (tp + tn) / (tp + fp + fn + tn), tn / (tn + fp)][v];
    return NT(`A classifier gives TP = ${tp}, FP = ${fp}, FN = ${fn}, TN = ${tn}. What is its ${['precision', 'recall', 'F1 score', 'accuracy', 'specificity'][v]}?`, ans, `${['Precision = TP/(TP + FP) = ' + tp + '/' + (tp + fp), 'Recall = TP/(TP + FN) = ' + tp + '/' + (tp + fn), `F1 = 2PR/(P + R) with P = ${num(p, 4)}, R = ${num(r, 4)}`, `Accuracy = (TP + TN)/total = ${tp + tn}/${tp + fp + fn + tn}`, `Specificity = TN/(TN + FP) = ${tn}/${tn + fp}`][v]} = <b>${num(ans, 3)}</b>.`, { dp: 3, tol: .002 });
  });
  def('m-bv', 'mb-cv', 1, () => {
    const n = pick([100, 200, 500, 1000]), k = pick([5, 10]), g = ri(2, 6), v = R() < .5;
    return NT(`A dataset has ${n} examples. ${g} candidate values of a hyperparameter are compared using ${v ? k + '-fold cross-validation' : 'leave-one-out cross-validation'}. How many models are trained in total (not counting a final refit)?`, g * (v ? k : n), `${v ? `k-fold trains one model per fold: ${k}` : `LOOCV trains one model per example: ${n}`}, for each of ${g} values: <b>${g * (v ? k : n)}</b>.`);
  });

  /* ---------- Neural networks ---------- */
  def('m-nn', 'mn-params', 1, () => {
    const L = Array.from({ length: ri(3, 4) }, () => ri(2, 12)), p = L.slice(1).reduce((s, x, i) => s + L[i] * x + x, 0);
    return NT(`A fully connected feed-forward network has layer sizes ${L.join(' → ')} (input to output), with a bias for every non-input neuron. How many trainable parameters does it have?`, p, `Each layer contributes (inputs × outputs) weights + outputs biases: ${L.slice(1).map((x, i) => `${L[i]} × ${x} + ${x}`).join(' + ')} = <b>${p}</b>.`);
  });
  def('m-nn', 'mn-fwd', 2, () => {
    const W = [[ri(-2, 2), ri(-2, 2)], [ri(-2, 2), ri(-2, 2)]], b = [ri(-2, 2), ri(-2, 2)], v = [ri(-2, 3), ri(-2, 3)], c = ri(-2, 2), x = [ri(-2, 3), ri(-2, 3)];
    const z = W.map((r, i) => r[0] * x[0] + r[1] * x[1] + b[i]), h = z.map(t => Math.max(0, t)), y = v[0] * h[0] + v[1] * h[1] + c;
    return NT(`A network has two ReLU hidden units and a linear output. h₁ = ReLU(${W[0][0]}x₁ + ${W[0][1]}x₂ + ${b[0]}), h₂ = ReLU(${W[1][0]}x₁ + ${W[1][1]}x₂ + ${b[1]}), y = ${v[0]}h₁ + ${v[1]}h₂ + ${c}. What is y for x = (${x.join(', ')})?`, y, `Pre-activations: ${z.join(' and ')}. ReLU keeps positives and zeroes negatives: h = (${h.join(', ')}). y = ${v[0]}(${h[0]}) + ${v[1]}(${h[1]}) + ${c} = <b>${y}</b>.`);
  });
  def('m-nn', 'mn-grad', 2, () => {
    const w = pick([.5, -.5, 1, .2]), x = pick([1, 2, -1, 1.5]), y = ri(0, 1), b = 0, e = pick([.1, .5, 1]), a = sig(w * x + b), g = (a - y) * x, wn = w - e * g;
    return NT(`A single sigmoid neuron a = σ(wx + b) is trained with binary cross-entropy loss. Currently w = ${w}, b = ${b}. One gradient-descent step with learning rate ${e} is taken on the example x = ${x}, y = ${y}. What is the new w?`, wn, `z = ${num(w * x, 3)}, a = σ(z) = ${num(a, 4)}. For sigmoid + cross-entropy, ∂L/∂w = (a − y)x = (${num(a, 4)} − ${y})(${x}) = ${num(g, 4)}. w ← ${w} − ${e} × ${num(g, 4)} = <b>${num(wn, 4)}</b>.`, { dp: 4, tol: .0005 });
  });
  def('m-nn', 'mn-act', 1, () => {
    const v = ri(0, 2), p = pick([.2, .3, .6, .8, .9]), t = pick([.5, .2, -.6, .8]);
    const L = [[`If σ(z) = ${p} for the sigmoid σ, what is σ′(z)?`, p * (1 - p), `σ′ = σ(1 − σ) = ${p} × ${num(1 - p, 1)}`], [`If tanh(z) = ${t}, what is the derivative of tanh at z?`, 1 - t * t, `tanh′ = 1 − tanh² = 1 − ${num(t * t, 2)}`], [`What is the maximum value of the derivative of the sigmoid function?`, .25, `σ′ = σ(1 − σ) peaks at σ = 0.5, giving 0.25. This is why deep sigmoid networks suffer vanishing gradients`]][v];
    return NT(L[0], L[1], `${L[2]} = <b>${num(L[1], 4)}</b>.`, { dp: 4, tol: .0005 });
  });

  /* ---------- Clustering ---------- */
  def('m-clu', 'mk-means', 2, () => {
    let x, c, c0, it, asg, steps; do {
      x = []; while (x.length < 7) { const v = ri(0, 30); if (!x.includes(v)) x.push(v); } x.sort((a, b) => a - b); c = [x[ri(0, 2)], x[ri(4, 6)]]; c0 = c.slice(); it = 0; steps = [];
      for (; it < 10; it++) {
        asg = x.map(v => Math.abs(v - c[0]) <= Math.abs(v - c[1]) ? 0 : 1); if (x.some(v => Math.abs(v - c[0]) === Math.abs(v - c[1]))) { it = 99; break; }
        const nc = [0, 1].map(k => { const m = x.filter((_, i) => asg[i] === k); return m.length ? m.reduce((a, b) => a + b) / m.length : c[k]; });
        steps.push(`{${x.filter((_, i) => !asg[i]).join(', ')}} and {${x.filter((_, i) => asg[i]).join(', ')}} → centroids ${nc.map(v => num(v, 3)).join(', ')}`);
        if (nc[0] === c[0] && nc[1] === c[1]) break; c = nc;
      }
    } while (it >= 10 || asg.every(a => a === asg[0]));
    const v = R() < .5, sse = x.reduce((s, v2, i) => s + (v2 - c[asg[i]]) ** 2, 0), ans = v ? Math.max(...c) : sse;
    return NT(`k-means with k = 2 is run on the one-dimensional points ${x.join(', ')}, starting from centroids ${c0[0]} and ${c0[1]}. ${v ? 'What is the larger centroid at convergence?' : 'What is the within-cluster sum of squared distances at convergence?'}`, ans, `Alternate assignment and update: ${steps.join('; ')}. The assignment no longer changes, so it has converged. ${v ? `The larger centroid is <b>${num(ans, 2)}</b>.` : `SSE = Σ(x − its centroid)² = <b>${num(sse, 2)}</b>.`}`, { dp: 2, tol: .01 });
  });
  const link = (x, single) => { let cl = x.map(v => [v]), hs = []; while (cl.length > 1) { let best = null; for (let i = 0; i < cl.length; i++) for (let j = i + 1; j < cl.length; j++) { let d = single ? Infinity : -Infinity; cl[i].forEach(a => cl[j].forEach(b => { const e = Math.abs(a - b); d = single ? Math.min(d, e) : Math.max(d, e); })); if (!best || d < best[0]) best = [d, i, j]; } hs.push(best[0]); cl[best[1]] = cl[best[1]].concat(cl[best[2]]); cl.splice(best[2], 1); } return hs; };
  def('m-clu', 'mk-link', 2, () => {
    let x, s; do { x = []; while (x.length < ri(5, 6)) { const v = ri(0, 25); if (!x.includes(v)) x.push(v); } x.sort((a, b) => a - b); s = R() < .5; } while (new Set(x.slice(1).map((v, i) => v - x[i])).size < x.length - 1);
    const hs = link(x, s), ask = R() < .5, ans = ask ? hs[hs.length - 1] : hs[hs.length - 2];
    return NT(`Agglomerative hierarchical clustering with ${s ? 'single' : 'complete'} linkage and distance |a − b| is applied to the points ${x.join(', ')}. At what height ${ask ? 'does the final merge (into one cluster) happen' : 'are the last two clusters formed (the second-to-last merge)'}?`, ans, `${s ? 'Single linkage uses the closest pair between clusters' : 'Complete linkage uses the farthest pair between clusters'}. The merge heights, in order, are ${hs.join(', ')}. Answer: <b>${ans}</b>.`);
  });
  def('m-clu', 'mk-medoid', 1, () => {
    const x = []; while (x.length < pick([5, 7])) { const v = ri(0, 30); if (!x.includes(v)) x.push(v); } x.push(ri(60, 99)); x.sort((a, b) => a - b);
    const cost = m => x.reduce((s, v) => s + Math.abs(v - m), 0), best = x.slice().sort((a, b) => cost(a) - cost(b) || a - b)[0], cs = x.filter(v => cost(v) === cost(best));
    if (cs.length > 1) return NT(`For the cluster ${x.join(', ')}, what is the mean (the k-means centroid)?`, x.reduce((a, b) => a + b) / x.length, `Mean = ${x.reduce((a, b) => a + b)}/${x.length} = <b>${num(x.reduce((a, b) => a + b) / x.length, 2)}</b>. The outlier ${x[x.length - 1]} pulls it up; a medoid would not move as much.`, { dp: 2, tol: .01 });
    return NT(`k-medoids chooses as the cluster centre the data point that minimises the total absolute distance to the other points. What is the medoid of the cluster ${x.join(', ')}?`, best, `Total |distance| for each candidate: ${x.map(v => `${v}: ${cost(v)}`).join(', ')}. The smallest is at <b>${best}</b>. The mean, ${num(x.reduce((a, b) => a + b) / x.length, 2)}, is dragged towards the outlier ${x[x.length - 1]}, which is why k-medoids is more robust.`);
  });

  /* ---------- PCA ---------- */
  def('m-pca', 'mp-var', 1, () => {
    const ev = Array.from({ length: ri(4, 5) }, () => ri(1, 20)).sort((a, b) => b - a), t = ev.reduce((a, b) => a + b), v = R() < .5, k = ri(1, 2);
    if (v) return NT(`The covariance matrix of some data has eigenvalues ${ev.join(', ')}. What fraction of the total variance do the first ${k} principal components explain?`, ev.slice(0, k).reduce((a, b) => a + b) / t, `Total variance = trace = ${t}. The first ${k}: ${ev.slice(0, k).join(' + ')} = ${ev.slice(0, k).reduce((a, b) => a + b)}. Fraction = <b>${num(ev.slice(0, k).reduce((a, b) => a + b) / t, 3)}</b>.`, { dp: 3, tol: .002 });
    const th = pick([.8, .9, .95]); let s = 0, m = 0; while (s / t < th - 1e-12) s += ev[m++];
    return NT(`The covariance matrix of some data has eigenvalues ${ev.join(', ')}. What is the smallest number of principal components that keeps at least ${th * 100}% of the variance?`, m, `Total = ${t}. Cumulative: ${ev.map((_, i) => num(ev.slice(0, i + 1).reduce((a, b) => a + b) / t * 100, 1) + '%').join(', ')}. The first to reach ${th * 100}% is <b>${m}</b> components.`);
  });
  def('m-pca', 'mp-2x2', 2, () => {
    const a = ri(1, 9), c = ri(1, 9), b = pick([-3, -2, -1, 1, 2, 3, 4]), l1 = (a + c) / 2 + Math.sqrt(((a - c) / 2) ** 2 + b * b), v = R() < .5, ans = v ? l1 : l1 / (a + c);
    return NT(`The covariance matrix of two features is [[${a}, ${b}], [${b}, ${c}]]. What is ${v ? 'the variance along the first principal component' : 'the fraction of total variance explained by the first principal component'}?`, ans, `The eigenvalues are (a + c)/2 ± √(((a − c)/2)² + b²) = ${num((a + c) / 2)} ± √${num(((a - c) / 2) ** 2 + b * b, 2)}. The largest is λ₁ = ${num(l1, 4)}. ${v ? `Answer: <b>${num(l1, 3)}</b>.` : `Total variance = trace = ${a + c}, so the fraction is ${num(l1, 4)}/${a + c} = <b>${num(ans, 3)}</b>.`}`, { dp: 3, tol: .002 });
  });
  def('m-pca', 'mp-proj', 2, () => {
    const a = ri(2, 9), b = pick([-3, -2, -1, 1, 2, 3]), p = [ri(-4, 5), ri(-4, 5)], s = b > 0 ? 1 : -1, z = (p[0] + s * p[1]) / Math.SQRT2;
    return NT(`Centred data has covariance matrix [[${a}, ${b}], [${b}, ${a}]], so the first principal direction is u = (1, ${s})/√2. What is the projection (score) uᵀx of the centred point x = (${p.join(', ')}) on the first principal component?`, z, `For [[a, b], [b, a]] the eigenvalues are a ± b with eigenvectors (1, 1)/√2 and (1, −1)/√2. Since b ${b > 0 ? '> 0' : '< 0'}, the larger one, ${a + Math.abs(b)}, has u = (1, ${s})/√2. Score = (${p[0]} ${s > 0 ? '+' : '−'} ${p[1] < 0 ? '(' + p[1] + ')' : p[1]})/√2 = <b>${num(z, 3)}</b>.`, { dp: 3, tol: .002 });
  });
})(typeof self !== 'undefined' ? self : this);
