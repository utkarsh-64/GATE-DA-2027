/* Previous-year GATE DA questions, reproduced from the official papers for practice.
   Options are in the official order; answers follow the official answer keys. Solutions are our own.
   { m, src, q, o: [A, B, C, D], a: index (MCQ) or [indices] (MSQ), s }   or   { m, src, q, nat, lo, hi, s } */
(function (root) {
  const col = (...v) => `<span class="mat"><table>${v.map(x => `<tr><td>${x}</td></tr>`).join('')}</table></span>`;
  const mat = M => `<span class="mat"><table>${M.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></span>`;
  const P = {
    'l-eig': [
      { m: 1, src: 'GATE DA 2024 · Q.13', q: `Consider the matrix M = ${mat([[2, '−1'], [3, 1]])}. Which ONE of the following statements is TRUE?`, o: ['The eigenvalues of M are non-negative and real.', 'The eigenvalues of M are complex conjugate pairs.', 'One eigenvalue of M is positive and real, and another eigenvalue of M is zero.', 'One eigenvalue of M is non-negative and real, and another eigenvalue of M is negative and real.'], a: 1, s: 'For a 2 × 2 matrix, λ² − (trace)λ + det = 0. trace = 3 and det = 2 + 3 = 5, so λ² − 3λ + 5 = 0. The discriminant is 9 − 20 = −11 < 0, so the eigenvalues are <b>a complex conjugate pair</b>, (3 ± i√11)/2. Options C and D are also ruled out because det = 5 > 0 (no zero eigenvalue, no sign change).' }
    ],
    'm-svm': [
      { m: 1, src: 'GATE DA 2024 · Q.17', q: `Consider the dataset with six datapoints {(x₁, y₁), (x₂, y₂), …, (x₆, y₆)}, where x₁ = ${col(1, 0)}, x₂ = ${col(0, 1)}, x₃ = ${col(0, '−1')}, x₄ = ${col('−1', 0)}, x₅ = ${col(2, 2)}, x₆ = ${col('−2', '−2')} and the labels are given by y₁ = y₂ = y₅ = 1, and y₃ = y₄ = y₆ = −1. A hard margin linear support vector machine is trained on the above dataset. Which ONE of the following sets is a possible set of support vectors?`, o: ['{x₁, x₂, x₅}', '{x₃, x₄, x₅}', '{x₄, x₅}', '{x₁, x₂, x₃, x₄}'], a: 3, s: 'The data are symmetric about the origin (x₃ = −x₂, x₄ = −x₁, x₆ = −x₅), so the boundary passes through the origin. The closest positives x₁, x₂ lie on x + y = 1 and the closest negatives x₃, x₄ on x + y = −1; every other point is farther out. So w = (1, 1), b = 0, margin 2/‖w‖ = √2, and the points on the margin are <b>{x₁, x₂, x₃, x₄}</b>. Any set containing x₅ is wrong: y(wᵀx) = 4 for it, far outside the margin.' }
    ],
    'm-cls': [
      { m: 1, src: 'GATE DA 2024 · Q.18', q: 'Match the items in Column 1 with the items in Column 2 in the following table:<table><tr><th>Column 1</th><th>Column 2</th></tr><tr><td>(p) Principal Component Analysis</td><td>(i) Discriminative Model</td></tr><tr><td>(q) Naïve Bayes Classification</td><td>(ii) Dimensionality Reduction</td></tr><tr><td>(r) Logistic Regression</td><td>(iii) Generative Model</td></tr></table>', o: ['(p) − (iii), (q) − (i), (r) − (ii)', '(p) − (ii), (q) − (i), (r) − (iii)', '(p) − (ii), (q) − (iii), (r) − (i)', '(p) − (iii), (q) − (ii), (r) − (i)'], a: 2, s: 'PCA projects data onto the top eigenvectors of the covariance matrix: <b>dimensionality reduction</b>. Naive Bayes models P(x | y)P(y), i.e. how the data is generated: <b>generative</b>. Logistic regression models P(y | x) directly: <b>discriminative</b>. So (p)–(ii), (q)–(iii), (r)–(i).' }
    ],
    'm-clu': [
      { m: 1, src: 'GATE DA 2024 · Q.19', q: `Euclidean distance based k-means clustering algorithm was run on a dataset of 100 points with k = 3. If the points ${col(1, 1)} and ${col('−1', 1)} are both part of cluster 3, then which ONE of the following points is necessarily also part of cluster 3?`, o: [col(0, 0), col(0, 2), col(2, 0), col(0, 1)], a: 3, s: 'At convergence each point belongs to its nearest centroid, so each cluster is a Voronoi cell: an intersection of half-planes "closer to μ₃ than to μⱼ", which is convex. A convex region containing (1, 1) and (−1, 1) contains the whole segment between them, including its midpoint <b>(0, 1)</b>. None of the other points lies on that segment, so another centroid could claim them.' }
    ]
  };
  if (typeof module !== 'undefined') module.exports = P; else root.Gen.addPYQ(P);
})(typeof self !== 'undefined' ? self : this);
