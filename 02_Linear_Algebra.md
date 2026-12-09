# Section 2 — Linear Algebra

---

## 2.1 Vector spaces and subspaces

A **vector space** V over ℝ is a set that is closed under addition and scalar multiplication and satisfies the 8 axioms (it contains a zero vector, has additive inverses, and so on).

**Subspace test:** W ⊆ V is a subspace if and only if
(i) 0 ∈ W, and
(ii) u, v ∈ W ⇒ u + v ∈ W, and
(iii) c ∈ ℝ, u ∈ W ⇒ cu ∈ W.

These sets are typical **non-subspaces**:
- {(x,y) : xy = 0}, the union of the two axes (not closed under addition)
- {(x,y) : x + y = 1}, which does not contain 0
- {(x,y) : x ≥ 0}, which is not closed under multiplication by −1

The intersection of two subspaces is a subspace. Their union is a subspace **only** if one contains the other.

**Span, basis and dimension:**
- Span{v₁,…,vₖ} is the set of all linear combinations of the vᵢ.
- The vectors are **linearly independent** if c₁v₁ + … + cₖvₖ = 0 ⇒ all cᵢ = 0.
- A **basis** is a linearly independent spanning set. The **dimension** is the number of vectors in a basis.
- In ℝⁿ, more than n vectors are always dependent.
- n vectors in ℝⁿ are independent if and only if det[v₁ … vₙ] ≠ 0.
- dim(U + W) = dim U + dim W − dim(U ∩ W)
- dim(n×n matrices) = n², dim(symmetric n×n) = n(n+1)/2, dim(skew-symmetric) = n(n−1)/2, dim(polynomials of degree ≤ n) = n+1.

---

## 2.2 The four fundamental subspaces, rank and nullity

For an m×n matrix A of rank r:

| Subspace | Lives in | Dimension |
|---|---|---|
| Column space C(A) | ℝᵐ | r |
| Row space C(Aᵀ) | ℝⁿ | r |
| Null space N(A) | ℝⁿ | n − r |
| Left null space N(Aᵀ) | ℝᵐ | m − r |

**Rank–nullity theorem:** rank(A) + nullity(A) = n (the number of columns).

**Facts about rank:**
- rank(A) = rank(Aᵀ) = rank(AᵀA) = rank(AAᵀ)
- rank(AB) ≤ min(rank A, rank B)
- rank(A + B) ≤ rank A + rank B
- Multiplying by an invertible matrix does not change the rank.
- A rank-1 matrix can be written as uvᵀ.

To find the rank, row-reduce to echelon form and count the non-zero rows (pivots).

---

## 2.3 Systems of linear equations: Ax = b

**Consistency (Rouché–Capelli):** for the augmented matrix [A | b], with n unknowns,
- rank A ≠ rank [A|b] → **no solution**
- rank A = rank [A|b] = n → **unique solution**
- rank A = rank [A|b] < n → **infinitely many solutions**, with n − r free parameters

A homogeneous system Ax = 0 always has the trivial solution. It has a non-trivial solution if and only if rank < n, which for a square A is the same as det A = 0.

**Gaussian elimination:** use row operations to reach upper-triangular (echelon) form, then back-substitute. It takes about **n³/3** multiplications. Gauss–Jordan goes on to reduced row echelon form (RREF).

**General solution** = particular solution + any vector in N(A).

---

## 2.4 Determinants

- det(AB) = det A · det B
- det(Aᵀ) = det A
- det(A⁻¹) = 1/det A
- det(kA) = kⁿ det A for an n×n matrix
- Swapping two rows flips the sign. Adding a multiple of one row to another changes nothing.
- The determinant of a triangular or diagonal matrix is the product of its diagonal entries.
- det A = product of the eigenvalues
- det(adj A) = (det A)^{n−1}

---

## 2.5 Eigenvalues and eigenvectors

Av = λv with v ≠ 0. The **characteristic equation** is det(A − λI) = 0.

**Properties:**
- Σλᵢ = trace(A) and Πλᵢ = det(A)
- A and Aᵀ have the same eigenvalues.
- Eigenvalues of A^k, A⁻¹, A + cI and cA are λ^k, 1/λ, λ + c and cλ, with the **same** eigenvectors.
- The eigenvalues of a triangular matrix are its diagonal entries.
- A is singular if and only if 0 is an eigenvalue.
- Eigenvectors for distinct eigenvalues are linearly independent.
- **Real symmetric matrices** have real eigenvalues, orthogonal eigenvectors and are always diagonalisable: A = QΛQᵀ (the spectral theorem).
- **Similar matrices** (B = P⁻¹AP) have the same eigenvalues, trace, determinant and rank.
- **Diagonalisable** if and only if there are n independent eigenvectors, which means the geometric multiplicity equals the algebraic multiplicity for every eigenvalue.
- 1 ≤ geometric multiplicity ≤ algebraic multiplicity
- **Cayley–Hamilton:** A satisfies its own characteristic polynomial. You can use this to compute A⁻¹ or A^k.
- For a 2×2 matrix: λ² − (tr A)λ + det A = 0
- Rank-one matrix uvᵀ (n×n): its eigenvalues are vᵀu (once) and 0 (n−1 times).
- The all-ones matrix J (n×n) has eigenvalues n, 0, …, 0. So aI + bJ has eigenvalues a + nb, a, …, a.

---

## 2.6 Special matrices

**Orthogonal matrix Q:** QᵀQ = QQᵀ = I, so Q⁻¹ = Qᵀ.
- Its columns (and rows) are orthonormal.
- det Q = ±1, and every eigenvalue has |λ| = 1.
- It preserves lengths and angles: ‖Qx‖ = ‖x‖. Rotations and reflections are examples.
- A product of orthogonal matrices is orthogonal.

**Idempotent matrix:** A² = A.
- Its eigenvalues are only 0 or 1, and **rank = trace**.
- I − A is also idempotent.
- The only invertible idempotent matrix is I.
- It is always diagonalisable.

**Projection matrix** (orthogonal projection onto C(A), where A has full column rank):
  **P = A(AᵀA)⁻¹Aᵀ**
- P² = P (idempotent) and Pᵀ = P (symmetric).
- Its eigenvalues are 0 and 1, and rank P = trace P = dim C(A).
- Projection onto a single vector a: P = aaᵀ / (aᵀa), and proj_a(b) = (aᵀb / aᵀa) a.
- I − P projects onto the orthogonal complement (the left null space).
- **Least squares:** the solution of Ax ≈ b is x̂ = (AᵀA)⁻¹Aᵀb, and Ax̂ = Pb. This is the link to linear regression in Section 6.

**Nilpotent matrix:** A^k = 0 for some k. All its eigenvalues are 0 and its trace is 0.

**Symmetric (Aᵀ = A) and skew-symmetric (Aᵀ = −A):** a skew-symmetric matrix has 0 or purely imaginary eigenvalues. For odd n, det(skew) = 0.

---

## 2.7 Partitioned (block) matrices

You can multiply block matrices by treating each block as a single entry, as long as the sizes match.

M = [A B; C D] with A invertible:
- **det M = det A · det(D − CA⁻¹B)**. The matrix D − CA⁻¹B is called the **Schur complement** of A.
- A block-diagonal matrix has det M = det A · det D, and its eigenvalues are those of A together with those of D.
- A block upper-triangular matrix [A B; 0 D] also has det = det A · det D.
- Inverse of a block-diagonal matrix: diag(A⁻¹, D⁻¹).

---

## 2.8 Quadratic forms

Q(x) = xᵀAx, where A is symmetric. For example, ax² + 2bxy + cy² corresponds to A = [a b; b c].

**Classification:**
| Type | Eigenvalues | Leading principal minors |
|---|---|---|
| Positive definite | all > 0 | all > 0 |
| Positive semi-definite | all ≥ 0 | (check **all** principal minors ≥ 0) |
| Negative definite | all < 0 | signs alternate: −, +, −, … |
| Indefinite | mixed signs | — |

AᵀA is always PSD. It is PD if and only if A has full column rank. **Covariance matrices are PSD.**
Max of xᵀAx over ‖x‖ = 1 is λ_max, and min is λ_min (the Rayleigh quotient).

---

## 2.9 LU decomposition

A = LU, where L is unit lower-triangular (the multipliers from Gaussian elimination) and U is upper-triangular (the echelon form).
- If a zero pivot appears you must swap rows, and you get PA = LU.
- To solve Ax = b: first solve Ly = b (forward substitution), then Ux = y (back substitution).
- Factorising once costs O(n³). Each extra right-hand side costs only O(n²).
- det A = product of the diagonal entries of U (when no row swaps are needed).

---

## 2.10 Singular value decomposition (SVD)

**Every** m×n matrix can be written as A = UΣVᵀ, where
- U (m×m) is orthogonal. Its columns are eigenvectors of AAᵀ (the left singular vectors).
- V (n×n) is orthogonal. Its columns are eigenvectors of AᵀA (the right singular vectors).
- Σ (m×n) is diagonal with σ₁ ≥ σ₂ ≥ … ≥ 0, where **σᵢ = √(eigenvalues of AᵀA)**.

**Facts:**
- rank A = the number of non-zero singular values.
- ‖A‖₂ = σ₁, and ‖A‖_F = √(Σσᵢ²) = √(trace(AᵀA)).
- |det A| = Πσᵢ for a square A.
- For a symmetric PSD matrix, σᵢ = λᵢ. For a general symmetric matrix, σᵢ = |λᵢ|.
- **Eckart–Young:** the best rank-k approximation is A_k = Σ_{i≤k} σᵢ uᵢ vᵢᵀ, with error ‖A − A_k‖₂ = σ_{k+1}.
- **Pseudo-inverse:** A⁺ = VΣ⁺Uᵀ. It gives the minimum-norm least-squares solution.
- PCA is the SVD of the centred data matrix (see Section 6).

---

## 2.11 Worked examples

**Example 1.** Find the eigenvalues and eigenvectors of A = [2 1; 1 2].

*Solution.* tr = 4 and det = 3, so λ² − 4λ + 3 = 0 and **λ = 3, 1**.
- For λ = 3: (A − 3I)v = 0 gives v = (1, 1).
- For λ = 1: v = (1, −1).

The two eigenvectors are orthogonal, as expected for a symmetric matrix.

---

**Example 2.** Find the rank and nullity of A = [1 2 3; 2 4 6; 1 1 1].

*Solution.* R₂ − 2R₁ gives a zero row. R₃ − R₁ gives (0, −1, −2). That leaves 2 pivots, so **rank = 2** and **nullity = 3 − 2 = 1**.

---

**Example 3 (projection).** Project b = (3, 0, 3) onto a = (1, 2, 2).

*Solution.* aᵀb = 3 + 0 + 6 = 9 and aᵀa = 9, so proj = (9/9)a = **(1, 2, 2)**. The projection matrix is P = aaᵀ/9, with rank 1 and trace (1 + 4 + 4)/9 = 1.

---

**Example 4 (LU).** Factorise A = [2 1; 4 5].

*Solution.* The multiplier is l₂₁ = 4/2 = 2, and R₂ − 2R₁ = (0, 3).
**L = [1 0; 2 1], U = [2 1; 0 3]**. Check: det A = 2·3 = 6 = 10 − 4 ✓.

---

**Example 5 (SVD).** Find the singular values of A = [3 0; 4 5].

*Solution.* AᵀA = [3 4; 0 5][3 0; 4 5] = [25 20; 20 25]. Its eigenvalues are 25 ± 20, which gives 45 and 5.
**σ₁ = √45 = 3√5 ≈ 6.708 and σ₂ = √5 ≈ 2.236.**
Check: σ₁σ₂ = 15 = |det A| ✓. Also σ₁² + σ₂² = 50 = 9 + 16 + 25 = ‖A‖_F² ✓.

---

**Example 6 (system with parameters).** Consider
  x + y + z = 6, x + 2y + 3z = 10, x + 2y + λz = μ.

*Solution.* Row reduction gives the rows [1 1 1 | 6], [0 1 2 | 4], [0 0 λ−3 | μ−10].
- λ ≠ 3 → **unique solution**
- λ = 3 and μ ≠ 10 → **no solution**
- λ = 3 and μ = 10 → **infinitely many solutions**

---

**Example 7 (Gaussian elimination).** Solve x + y + z = 6, 2x + y − z = 1, x − y + 2z = 5.

*Solution.*
- R₂ − 2R₁ gives −y − 3z = −11.
- R₃ − R₁ gives −2y + z = −1.
- From the first: y = 11 − 3z. Substituting into the second: −22 + 6z + z = −1, so 7z = 21 and z = 3.
- Then y = 2 and x = 1.

**The solution is (1, 2, 3).**

---

**Example 8 (all-ones matrix).** A is the 4×4 matrix with every entry equal to 1. Find the eigenvalues of A and of A + 2I, and det(A + 2I).

*Solution.* A = J has eigenvalues 4, 0, 0, 0. Adding 2I shifts them to 6, 2, 2, 2. So det(A + 2I) = 6·8 = **48**.

---

**Example 9 (idempotent).** A is a 5×5 idempotent matrix with trace 3. Find rank A and det(A + I).

*Solution.* The eigenvalues are 1 (three times) and 0 (twice). So rank = trace = **3**. The eigenvalues of A + I are 2, 2, 2, 1, 1, so det = **8**.

---

**Example 10 (Cayley–Hamilton).** A = [1 2; 3 4]. Find A⁻¹ using Cayley–Hamilton.

*Solution.* The characteristic polynomial is λ² − 5λ − 2 = 0, so A² − 5A − 2I = 0.
Multiplying by A⁻¹: A − 5I − 2A⁻¹ = 0, so A⁻¹ = (A − 5I)/2 = **[−2 1; 1.5 −0.5]**.

---

**Example 11 (quadratic form).** Classify Q = 2x² + 2xy + 2y² and Q₂ = x² + 4xy + y².

*Solution.*
- Q corresponds to [2 1; 1 2], with eigenvalues 3 and 1 → **positive definite**.
- Q₂ corresponds to [1 2; 2 1], with eigenvalues 3 and −1 → **indefinite**.

---

**Example 12 (block determinant).** M = [A 0; C D], where A = [1 2; 0 3] and D = [2 0; 5 4]. Find det M.

*Solution.* The matrix is block lower-triangular, so det M = det A · det D = 3·8 = **24**.

---

## 2.12 PYQ-pattern practice questions

**Q1 (NAT).** A is 3×3 with eigenvalues 1, 2, 3. Find det(A² − A + I).

**Q2 (MSQ).** P is a non-zero, non-identity orthogonal projection matrix. Which statements are true?
(A) P² = P (B) P is invertible (C) the eigenvalues of P are 0 and 1 (D) I − P is also a projection matrix

**Q3 (NAT).** Find the dimension of the null space of the 4×6 matrix A whose rank is 3.

**Q4 (MCQ).** The vectors (1, 2, 3), (4, 5, 6) and (7, 8, k) are linearly dependent when k is
(A) 9 (B) 8 (C) 10 (D) 0

**Q5 (NAT).** Q is a 3×3 orthogonal matrix and x = (1, 2, 2). Find ‖Qx‖₂.

**Q6 (NAT).** A = [4 0; 3 −5]. Find the largest singular value.

**Q7 (MCQ).** Ax = b, where A is 3×4 with rank 3. The system
(A) has no solution for some b (B) has a unique solution (C) has infinitely many solutions for every b (D) has infinitely many solutions only for b = 0

**Q8 (NAT).** u = (1, 2) and v = (3, 1). Find the non-zero eigenvalue of uvᵀ.

**Q9 (MSQ).** Which of these are subspaces of ℝ³?
(A) {x : x₁ + x₂ + x₃ = 0} (B) {x : x₁ = x₂²} (C) {x : x₁ = 2x₂, x₃ = 0} (D) {x : x₁x₂ = 0}

**Q10 (NAT).** In the LU decomposition of A = [1 2 0; 2 5 1; 0 3 4] (with unit diagonal in L), find u₃₃.

**Q11 (MCQ).** A is a real symmetric 3×3 matrix with eigenvalues 2, 0, −1. The quadratic form xᵀAx is
(A) PD (B) PSD (C) indefinite (D) ND

**Q12 (NAT).** Find the trace of the projection matrix onto the column space of A = [1 0; 0 1; 1 1].

---

### Answer key with solutions

1. **21.** For each λ, compute λ² − λ + 1: 1, 3, 7. The product is 21.
2. **(A), (C), (D).** P is singular because 0 is an eigenvalue.
3. **3.** 6 − 3 = 3.
4. **(A).** The determinant is 1(5k − 48) − 2(4k − 42) + 3(32 − 35) = 5k − 48 − 8k + 84 − 9 = −3k + 27, which is 0 when k = 9.
5. **3.** Orthogonal matrices preserve length, and ‖x‖ = √9.
6. **2√10 ≈ 6.325.** AᵀA = [25 −15; −15 25] has eigenvalues 40 and 10, so σ₁ = √40.
7. **(C).** rank = 3 = m, so the column space is all of ℝ³ and there is always a solution. There are 4 − 3 = 1 free variables.
8. **5.** vᵀu = 3 + 2 = 5.
9. **(A), (C).** (B) is not closed under addition. (D) is a union of two planes.
10. **u₃₃ = 1.** R₂ − 2R₁ gives (0, 1, 1). R₃ − 3R₂ gives (0, 0, 4 − 3) = (0, 0, 1).
11. **(C).**
12. **2.** trace = rank = 2, because the columns are independent.
