# Section 6 — Machine Learning

---

## 6.1 The setup

- **Supervised learning:** learn f: x → y from labelled pairs. **Regression** has continuous y. **Classification** has discrete y.
- **Unsupervised learning:** find structure in unlabelled data (clustering, dimensionality reduction).
- **Parametric models** (linear/logistic regression, naive Bayes, LDA) have a fixed number of parameters. **Non-parametric models** (kNN, decision trees) grow with the data.
- **Generative models** (naive Bayes, LDA) model p(x, y). **Discriminative models** (logistic regression, SVM) model p(y | x) or the decision boundary directly.

**Evaluation metrics:**
- Regression: MSE, RMSE, MAE, R² = 1 − SSE/SST.
- Classification: build the confusion matrix (TP, FP, FN, TN).
  - Accuracy = (TP + TN)/N
  - **Precision** = TP/(TP + FP)
  - **Recall (sensitivity, TPR)** = TP/(TP + FN)
  - Specificity = TN/(TN + FP)
  - FPR = 1 − specificity
  - **F1** = 2PR/(P + R)
  - The ROC curve plots TPR against FPR. AUC = 0.5 means random guessing.

---

## 6.2 Simple linear regression

Model: y = β₀ + β₁x + ε. **Least squares** minimises Σ(yᵢ − β₀ − β₁xᵢ)².

  **β₁ = Sxy / Sxx = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)²,  β₀ = ȳ − β₁ x̄**

- The fitted line passes through (x̄, ȳ). The residuals sum to 0 and are uncorrelated with x.
- β₁ = r · (s_y / s_x), where r is the correlation coefficient. In simple linear regression, **R² = r²**.
- SST = SSR + SSE, where SST = Σ(y − ȳ)², SSR = Σ(ŷ − ȳ)² = β₁² Sxx, and SSE = Σ(y − ŷ)².
- Assumptions: linearity, independent errors, constant error variance (homoscedasticity), and normally distributed errors (needed for inference).
- The unbiased estimate of the error variance is σ̂² = SSE/(n − 2).

## 6.3 Multiple linear regression

y = Xβ + ε, where X is n × (p + 1) and includes a column of ones.
  **Normal equations: XᵀXβ̂ = Xᵀy, so β̂ = (XᵀX)⁻¹Xᵀy**
- ŷ = X β̂ = Hy, where **H = X(XᵀX)⁻¹Xᵀ** is the "hat" matrix. It is a projection matrix (Section 2): symmetric, idempotent, with trace = p + 1.
- **Multicollinearity** makes XᵀX nearly singular, which gives β̂ a high variance.
- Adjusted R² = 1 − (1 − R²)(n − 1)/(n − p − 1). It penalises adding useless features.
- Adding a feature never decreases the training R².

## 6.4 Ridge regression (L2 regularisation)

Minimise ‖y − Xβ‖² + λ‖β‖². The intercept is usually not penalised.
  **β̂_ridge = (XᵀX + λI)⁻¹Xᵀy**
- This is always invertible when λ > 0, so it fixes multicollinearity.
- It shrinks the coefficients towards 0 but **never makes them exactly 0**. (Lasso, which uses L1, does give sparse solutions.)
- As λ → 0 you get OLS. As λ → ∞, β → 0.
- Increasing λ **increases bias and decreases variance**.
- In one dimension with no intercept: β̂ = Σxy / (Σx² + λ).
- In terms of the SVD, each component is scaled by σᵢ²/(σᵢ² + λ).
- Equivalent to MAP estimation with a Gaussian prior on β.
- Standardise the features before applying ridge.

---

## 6.5 Logistic regression

  P(y = 1 | x) = σ(wᵀx + b) = 1/(1 + e^{−(wᵀx + b)})
- **Log-odds** (logit): ln(p/(1 − p)) = wᵀx + b, which is linear in x.
  - Increasing xⱼ by 1 multiplies the odds by e^{wⱼ}.
- The **decision boundary** wᵀx + b = 0 is **linear** (a hyperplane).
- The loss is the **binary cross-entropy** (negative log-likelihood): L = −Σ[y ln p + (1 − y) ln(1 − p)]. It is convex, but there is no closed-form solution, so you use gradient descent or Newton's method.
- **Gradient:** ∂L/∂w = Σ(pᵢ − yᵢ)xᵢ. This has the same form as the gradient for linear regression.
- If the data is perfectly separable, the weights grow without bound (‖w‖ → ∞) unless you regularise.
- Multi-class version: softmax regression.

---

## 6.6 k-Nearest Neighbours (kNN)

- It is a lazy learner: there is no training step, and every prediction costs O(nd).
- Classification uses a majority vote of the k nearest points. Regression uses their average.
- Distances:
  - Euclidean: √Σ(xᵢ − yᵢ)²
  - Manhattan: Σ|xᵢ − yᵢ|
  - Minkowski: (Σ|xᵢ − yᵢ|^p)^{1/p}
  - Chebyshev: max|xᵢ − yᵢ|
- **Small k → low bias, high variance (overfitting).** With k = 1 the training error is 0. **Large k → high bias.** When k = n, every prediction is the majority class.
- **Feature scaling** is essential. kNN suffers from the curse of dimensionality.
- As n → ∞, the error of 1-NN is at most twice the Bayes error.

---

## 6.7 Naive Bayes classifier

  ŷ = argmax_c P(c) Π_j P(xⱼ | c)
- **Assumption:** the features are **conditionally independent given the class**.
- Gaussian NB uses P(xⱼ | c) = N(μ_{jc}, σ²_{jc}). Multinomial and Bernoulli NB are used for text.
- **Laplace (add-one) smoothing:** P(xⱼ = v | c) = (count(v, c) + 1)/(count(c) + |V|), where |V| is the number of possible values. This avoids zero probabilities.
- Naive Bayes is fast and works well for text. The probabilities it outputs are poorly calibrated, but the class decisions are often still good.
- For computation, use log probabilities.

---

## 6.8 Linear Discriminant Analysis (LDA)

- **Generative view:** each class has p(x | c) = N(μ_c, **Σ**), with the **same covariance for all classes**. The resulting decision boundary is **linear**.
  - The discriminant is δ_c(x) = xᵀΣ⁻¹μ_c − ½ μ_cᵀΣ⁻¹μ_c + ln π_c.
  - **QDA** gives each class its own Σ_c, which makes the boundary **quadratic**.
- **One-dimensional, two classes, shared variance σ²:** predict class 2 when
  x > (μ₁ + μ₂)/2 + σ² ln(π₁/π₂)/(μ₂ − μ₁)   (assuming μ₂ > μ₁)
- **Fisher's LDA** (for dimensionality reduction): find the w that maximises the between-class scatter divided by the within-class scatter.
  - J(w) = (wᵀS_B w)/(wᵀS_W w), and the maximiser is w ∝ **S_W⁻¹(μ₁ − μ₂)**.
  - With C classes, LDA can project to **at most C − 1** dimensions.
- LDA is supervised and maximises class separation. PCA is unsupervised and maximises variance.

---

## 6.9 Support Vector Machine (SVM)

- **Hard margin:** minimise ½‖w‖² subject to yᵢ(wᵀxᵢ + b) ≥ 1.
  - The **margin width is 2/‖w‖**, and the distance from a point to the hyperplane is |wᵀx + b|/‖w‖.
  - **Support vectors** are the points with yᵢ(wᵀxᵢ + b) = 1. Only these points determine the boundary.
  - Removing a point that is not a support vector does not change the solution.
- **Soft margin:** minimise ½‖w‖² + C Σξᵢ, where ξᵢ ≥ 0 are slack variables.
  - Large C means less tolerance for errors: a narrow margin and a risk of overfitting. Small C gives a wider margin and more bias.
- **Hinge loss:** max(0, 1 − y f(x)).
- **Dual form:** w = Σ αᵢyᵢxᵢ, with αᵢ > 0 only for support vectors, and Σαᵢyᵢ = 0. The data enters only through dot products xᵢᵀxⱼ.
- **The kernel trick** replaces xᵢᵀxⱼ by K(xᵢ, xⱼ):
  - Polynomial kernel: (xᵀz + c)^d
  - RBF kernel: exp(−γ‖x − z‖²), which corresponds to an infinite-dimensional feature space
  - A valid kernel has a positive semi-definite Gram matrix (Mercer's condition).
- The XOR pattern is not linearly separable, but it becomes separable with the polynomial feature x₁x₂.

---

## 6.10 Decision trees

- Each node splits on the feature that gives the largest **impurity reduction**.
- **Entropy:** H(S) = −Σ pᵢ log₂ pᵢ. For two classes it ranges from 0 to 1, and equals 1 when p = 0.5.
- **Information gain:** IG = H(S) − Σ_v (|S_v|/|S|) H(S_v). This is used by ID3. **The gain ratio** (used by C4.5) divides IG by the split information, to penalise features with many values.
- **Gini index:** G = 1 − Σpᵢ². For two classes it ranges from 0 to 0.5. Used by CART.
- **Misclassification error:** 1 − max pᵢ.
- Deep trees have low bias and high variance. Control this with pruning, max_depth and min_samples_leaf.
- Decision boundaries are **axis-parallel**. Trees don't need feature scaling and they handle mixed feature types.
- **Ensembles:**
  - Bagging and random forests reduce variance.
  - Boosting reduces bias.

---

## 6.11 Bias–variance trade-off

  E[(y − f̂(x))²] = **Bias²[f̂(x)] + Var[f̂(x)] + σ²** (irreducible noise)

| | High bias (underfitting) | High variance (overfitting) |
|---|---|---|
| Training error | high | low |
| Test error | high | high, with a large gap to training error |
| Fixes | more complex model, more features, less regularisation | more data, regularisation, simpler model, bagging |

| Model or setting | Bias | Variance |
|---|---|---|
| kNN with small k | low | high |
| Ridge with large λ | high | low |
| Deep decision tree | low | high |
| Linear model fitted to non-linear data | high | low |
| High-degree polynomial | low | high |

---

## 6.12 Cross-validation

- **Hold-out:** one train/test split. The estimate has high variance.
- **k-fold CV:** split the data into k folds. Train on k − 1 folds and test on the remaining one, rotating k times, and average the results. **This fits k models.** Common choices are k = 5 or 10.
- **Leave-one-out CV (LOOCV):** k = n, so you **fit n models**.
  - Its estimate is nearly unbiased but can have high variance, and it is expensive.
  - For linear regression there is a shortcut: CV = (1/n) Σ((yᵢ − ŷᵢ)/(1 − hᵢᵢ))², where hᵢᵢ is the leverage.
- **Stratified k-fold** keeps the class proportions in each fold.
- Use CV to choose **hyperparameters** (k in kNN, λ in ridge, C in SVM, tree depth). The test set should be used only once, at the end.
- Leakage: preprocessing (for example scaling) must be fitted inside each fold.

---

## 6.13 Neural networks: perceptron, MLP and feed-forward networks

- **Perceptron:** ŷ = sign(wᵀx + b). The update rule on a mistake is w ← w + η y x.
  - It converges if the data is linearly separable. **It cannot learn XOR.**
- **MLP / feed-forward network:** the layers are h⁽ˡ⁾ = g(W⁽ˡ⁾h⁽ˡ⁻¹⁾ + b⁽ˡ⁾).
  - The connections form a DAG: there are no cycles.
  - **Universal approximation:** one hidden layer with enough units can approximate any continuous function.
  - Without non-linear activations, a deep network collapses to a single linear map.
- **Activations:**
  | g(z) | Range | Derivative |
  |---|---|---|
  | sigmoid | (0, 1) | σ(1 − σ), at most 0.25, which leads to **vanishing gradients** |
  | tanh | (−1, 1) | 1 − tanh², at most 1 |
  | ReLU | [0, ∞) | 0 or 1 (units can "die") |
  | softmax | a probability vector | used at the output layer |
- **Number of parameters** in a dense layer with n_in inputs and n_out outputs: n_in·n_out + n_out (the biases).
- **Backpropagation** applies the chain rule from the output back to the input. With sigmoid or softmax outputs and cross-entropy loss, the gradient with respect to the pre-activation of the output layer is **ŷ − y**.
  - δ⁽ˡ⁾ = (W⁽ˡ⁺¹⁾ᵀ δ⁽ˡ⁺¹⁾) ⊙ g′(z⁽ˡ⁾), and ∂L/∂W⁽ˡ⁾ = δ⁽ˡ⁾ h⁽ˡ⁻¹⁾ᵀ.
- **Training:** SGD or mini-batch gradient descent, with momentum or Adam. Regularise with L2 (weight decay), dropout and early stopping.
- **Initialisation:** don't set all the weights to zero, because the hidden units would then stay identical (symmetry is never broken).

---

## 6.14 Clustering

**k-means.**
1. Initialise k centroids.
2. Assign each point to its nearest centroid.
3. Recompute each centroid as the **mean** of its cluster.
4. Repeat until the assignments stop changing.

- It minimises the within-cluster sum of squares (SSE) = Σ_k Σ_{x ∈ C_k} ‖x − μ_k‖².
- The SSE never increases from one iteration to the next. The algorithm converges, but **only to a local minimum** that depends on the initialisation. Use k-means++ and several restarts.
- Each iteration costs O(nkd).
- It assumes spherical clusters of similar size and is sensitive to outliers and to feature scale.
- Choose k with the elbow method or the silhouette score. The SSE always decreases as k increases.

**k-medoids (PAM).**
- The cluster centres must be **actual data points** (medoids).
- It minimises the sum of dissimilarities, so it works with any distance.
- It is **more robust to outliers** than k-means. It is also more expensive: O(k(n − k)²) per iteration.

**Hierarchical clustering.**
- **Agglomerative (bottom-up):** start with n singleton clusters and repeatedly merge the closest pair. **Divisive (top-down):** start with one cluster and split recursively (for example with DIANA, or by bisecting with k-means).
- **Linkage** (the distance between clusters A and B):
  - **Single:** min d(a, b). It produces long "chaining" clusters. It is the same as building an MST.
  - **Complete (maximum):** max d(a, b). It produces compact clusters.
  - **Average:** the mean of all pairwise distances (UPGMA).
  - Centroid, and Ward's method (minimum increase in SSE).
- The result is a **dendrogram**. Cut it at a chosen height to get clusters. You don't need to choose k in advance.
- The cost is O(n²) memory and O(n³) time (naively), or O(n² log n).

---

## 6.15 Principal Component Analysis (PCA)

1. Centre the data (and standardise it if the features use different units): X̃ = X − mean.
2. Compute the covariance matrix S = X̃ᵀX̃/(n − 1).
3. Eigen-decompose S. The **principal components** are the eigenvectors, ordered by eigenvalue.
4. Project onto the top k components: Z = X̃ V_k.

**Facts:**
- PC1 is the direction of maximum variance. Its variance is λ₁.
- The PCs are orthogonal and the projected coordinates are uncorrelated.
- **Proportion of variance explained** by the first k PCs = Σ_{i≤k} λᵢ / Σλᵢ. The total variance is trace(S) = Σλᵢ.
- **Via the SVD:** X̃ = UΣVᵀ. The PCs are the columns of V, and λᵢ = σᵢ²/(n − 1).
- PCA minimises the reconstruction error (the squared distance from each point to its projection).
- It is unsupervised and linear, and it is sensitive to the scale of the features.
- The number of PCs is at most min(n − 1, d).

---

## 6.16 Worked examples

**Example 1 (simple linear regression).** x = 1, 2, 3, 4, 5 and y = 2, 4, 5, 4, 5.
*Solution.*
- x̄ = 3 and ȳ = 4.
- Sxy = (−2)(−2) + (−1)(0) + 0 + (1)(0) + (2)(1) = 6.
- Sxx = 10.

**β₁ = 0.6, β₀ = 4 − 1.8 = 2.2**, so ŷ = 2.2 + 0.6x. At x = 6, ŷ = 5.8.
SST = 4 + 0 + 1 + 0 + 1 = 6 and SSR = 0.36·10 = 3.6, so **R² = 0.6**. SSE = 2.4.

---

**Example 2 (normal equations).** Fit y = β₀ + β₁x to (0, 1), (1, 3), (2, 5).
*Solution.* XᵀX = [3 3; 3 5] and Xᵀy = [9; 13].
det = 6, so (XᵀX)⁻¹ = (1/6)[5 −3; −3 3].
β = (1/6)[45 − 39; −27 + 39] = **[1; 2]**, so y = 1 + 2x, which fits the points exactly.

---

**Example 3 (ridge in one dimension).** x = (1, 2), y = (1, 3), no intercept. Compare OLS with ridge for λ = 2.
*Solution.* OLS gives 7/5 = **1.4**. Ridge gives 7/(5 + 2) = **1.0**. The coefficient has shrunk.

---

**Example 4 (logistic regression).** w = (2, −1) and b = −1.
*Solution.*
- At x = (1, 1): z = 0, so p = **0.5**. The point lies on the boundary.
- At x = (2, 1): z = 2, so p = 1/(1 + e^{−2}) = **0.881**.
- The odds ratio for x₁ is e² ≈ 7.39.

---

**Example 5 (one gradient step).** One sigmoid neuron with cross-entropy loss: x = 2, y = 1, w = 0.5, b = 0, learning rate η = 0.1.
*Solution.*
- z = 1 and a = σ(1) = 0.7311.
- ∂L/∂w = (a − y)x = (−0.2689)(2) = −0.5379.
- w_new = 0.5 + 0.1·0.5379 = **0.5538**.

---

**Example 6 (naive Bayes).** P(spam) = 0.4. P(free | spam) = 0.6, P(free | ham) = 0.1, P(win | spam) = 0.5, P(win | ham) = 0.2. An email contains both "free" and "win".
*Solution.*
- Spam score: 0.4·0.6·0.5 = 0.12
- Ham score: 0.6·0.1·0.2 = 0.012

P(spam | email) = 0.12/0.132 = **0.909**.

---

**Example 7 (Laplace smoothing).** The word "lottery" appears 0 times in the 50 ham words, and the vocabulary has 20 words.
*Solution.* P(lottery | ham) = (0 + 1)/(50 + 20) = **1/70**, instead of 0.

---

**Example 8 (decision tree).** There are 14 samples, 9 positive and 5 negative. Attribute A splits them into (6+, 2−) and (3+, 3−).
*Solution.*
- H(root) = −(9/14)log₂(9/14) − (5/14)log₂(5/14) = **0.940**
- H(left) = 0.811 and H(right) = 1.0
- Weighted entropy = (8/14)(0.811) + (6/14)(1) = 0.892
- **IG = 0.048**

Gini at the root = 1 − (81 + 25)/196 = **0.459**.

---

**Example 9 (kNN, k = 1 vs k = 3).** Class A: (1, 1), (2, 1), (1, 2). Class B: (2, 2.5), (4, 4). Query: (2, 2).
*Solution.* The distances are (2, 2.5) → 0.5, (2, 1) → 1, (1, 2) → 1, (1, 1) → 1.414, (4, 4) → 2.83.
- **k = 1 → B**
- **k = 3 → {B, A, A} → A**

This shows how sensitive kNN can be to the choice of k.

---

**Example 10 (LDA threshold in one dimension).** μ₁ = 2, μ₂ = 6, σ² = 1.
*Solution.*
- With equal priors the threshold is **4**.
- With π₁ = 0.8 and π₂ = 0.2: 4 + ln(4)/4 = **4.347**. The threshold moves towards class 2, which enlarges the region assigned to the more likely class 1.

---

**Example 11 (SVM in one dimension).** The positives are at x = 3, 4 and the negatives at x = 0, 1.
*Solution.* The support vectors are x = 1 and x = 3. Solve w·3 + b = 1 and w·1 + b = −1, which gives **w = 1, b = −2**.
The boundary is x = 2 and the **margin is 2/|w| = 2**.

---

**Example 12 (k-means).** One-dimensional data 1, 2, 3, 8, 9, 10, 25 with k = 2 and initial centroids 1 and 10.
*Solution.*
- Iteration 1: the clusters are {1, 2, 3} and {8, 9, 10, 25}, so the centroids become 2 and 13.
- Iteration 2: 8 is 6 from 2 and 5 from 13, so it stays in cluster 2. The assignments don't change, so the algorithm has **converged**.
- SSE = 2 + (25 + 16 + 9 + 144) = **196**.

The outlier 25 pulls the centroid to 13. A k-medoids medoid for cluster 2 would be 9 or 10, because their total absolute distances are 18 each, compared with 20 for 8.

---

**Example 13 (hierarchical clustering).** Points on a line: 0, 1, 3, 7, 8.
*Solution.*
- **Single linkage:** {0, 1} at 1, {7, 8} at 1, {0, 1, 3} at 2, then everything at 7 − 3 = **4**.
- **Complete linkage:** {0, 1} at 1, {7, 8} at 1, {0, 1, 3} at 3 (because 3 − 0 = 3), then everything at 8 − 0 = **8**.

The dendrograms have the same shape but different merge heights.

---

**Example 14 (PCA).** The covariance matrix is [2 1; 1 2].
*Solution.*
- λ = 3, 1, and PC1 = (1, 1)/√2.
- PC1 explains **3/4 = 75%** of the variance.
- The centred point (2, 0) projects onto PC1 at 2/√2 = **√2 ≈ 1.414**.

---

**Example 15 (counting parameters).** A network has layers 10 → 20 → 5.
*Solution.* (10·20 + 20) + (20·5 + 5) = 220 + 105 = **325**.

---

**Example 16 (XOR with a two-layer network).** Use step activations:
- h₁ = step(x₁ + x₂ − 0.5), which computes OR
- h₂ = step(x₁ + x₂ − 1.5), which computes AND
- y = step(h₁ − h₂ − 0.5)

Check: (0, 0) → 0; (1, 0) → h = (1, 0) → 1; (0, 1) → 1; (1, 1) → h = (1, 1) → step(−0.5) = 0. ✓

---

**Example 17 (metrics).** TP = 40, FP = 10, FN = 20, TN = 30.
*Solution.* Precision = **0.8**, recall = **0.667**, F1 = **0.727**, accuracy = **0.7**.

---

**Example 18 (cross-validation cost).** n = 1000, with 5 candidate values of λ.
*Solution.* 10-fold CV fits 5·10 = **50** models. LOOCV fits 5·1000 = **5000** models.

---

## 6.17 PYQ-pattern practice questions

**Q1 (MSQ).** Which statements about ridge regression are true?
(A) It can set coefficients exactly to zero (B) Increasing λ increases bias (C) XᵀX + λI is invertible for λ > 0 (D) It is equivalent to MAP estimation with a Gaussian prior

**Q2 (NAT).** For the points (1, 1), (2, 2), (3, 2), find the least-squares slope.

**Q3 (MCQ).** The decision boundary of logistic regression with the raw features is
(A) quadratic (B) linear (C) piecewise linear (D) circular

**Q4 (NAT).** Find the entropy (base 2) of a node with 4 positive and 4 negative examples.

**Q5 (MCQ).** As k increases in kNN,
(A) bias decreases, variance increases (B) bias increases, variance decreases (C) both increase (D) both decrease

**Q6 (NAT).** An SVM has w = (3, 4). Find the margin width 2/‖w‖.

**Q7 (MSQ).** Which statements about k-means are true?
(A) It always reaches the global optimum (B) Its objective is non-increasing across iterations (C) The centroids must be data points (D) It is sensitive to the initialisation

**Q8 (NAT).** A covariance matrix has eigenvalues 5, 3, 1, 1. Find the fraction of variance explained by the first two principal components.

**Q9 (MCQ).** The Gini index of a pure node is
(A) 0 (B) 0.5 (C) 1 (D) undefined

**Q10 (NAT).** Find the number of trainable parameters in an MLP with layers 4 → 8 → 8 → 3, including biases.

**Q11 (MCQ).** Which of these cannot be solved by a single perceptron?
(A) AND (B) OR (C) NAND (D) XOR

**Q12 (NAT).** A Gaussian naive Bayes classifier works with 10 features and 3 classes. How many mean and variance parameters does it have, not counting the priors?

**Q13 (MCQ).** Single linkage tends to produce
(A) compact spherical clusters (B) elongated, chained clusters (C) clusters of equal size (D) exactly k clusters

**Q14 (NAT).** σ(z) = 0.8. Find σ′(z).

**Q15 (MSQ).** Which of these reduce overfitting?
(A) more training data (B) increasing the tree depth (C) dropout (D) L2 regularisation

**Q16 (NAT).** Fisher's LDA with S_W = I, μ₁ = (1, 2) and μ₂ = (3, 6). Find the slope (w₂/w₁) of the direction w.

---

### Answer key with solutions

1. **(B), (C), (D).** Lasso is the method that sets coefficients exactly to zero.
2. **0.5.** x̄ = 2 and ȳ = 5/3. Sxy = (−1)(−2/3) + 0 + (1)(1/3) = 1 and Sxx = 2.
3. **(B).**
4. **1.**
5. **(B).**
6. **0.4.** ‖w‖ = 5.
7. **(B), (D).**
8. **0.8.** 8/10.
9. **(A).**
10. **139.** (4·8 + 8) + (8·8 + 8) + (8·3 + 3) = 40 + 72 + 27.
11. **(D).**
12. **60.** 10·3 means + 10·3 variances.
13. **(B).**
14. **0.16.** 0.8·0.2.
15. **(A), (C), (D).**
16. **2.** w ∝ μ₁ − μ₂ = (−2, −4), so w₂/w₁ = 2.
