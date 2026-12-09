# Section 3 — Calculus & Optimization (single variable)

---

## 3.1 Limits

lim_{x→a} f(x) = L means that f(x) gets arbitrarily close to L as x approaches a. The limit **exists** only if the left-hand limit (LHL) equals the right-hand limit (RHL).

**Standard limits:**
| Limit | Value |
|---|---|
| sin x / x (x→0) | 1 |
| tan x / x | 1 |
| (1 − cos x)/x² | 1/2 |
| (eˣ − 1)/x | 1 |
| (aˣ − 1)/x | ln a |
| ln(1+x)/x | 1 |
| (1 + x)^{1/x} (x→0) | e |
| (1 + a/x)^x (x→∞) | e^a |
| xⁿ/eˣ (x→∞) | 0 (exponential beats polynomial) |
| ln x / x^p (x→∞, p>0) | 0 (polynomial beats log) |
| x ln x (x→0⁺) | 0 |
| x^x (x→0⁺) | 1 |

**Indeterminate forms:** 0/0, ∞/∞, 0·∞, ∞ − ∞, 0⁰, 1^∞, ∞⁰.
- **L'Hôpital's rule:** for 0/0 or ∞/∞, lim f/g = lim f′/g′.
- **1^∞ form:** lim f^g = e^{lim g(f − 1)}.
- **0⁰ and ∞⁰ forms:** take logs first.
- **Taylor-series method:** this is usually the fastest for limits as x → 0.

---

## 3.2 Continuity and differentiability

**Continuous at a** means lim_{x→a} f(x) = f(a), that is, LHL = RHL = f(a).

Types of discontinuity:
- **Removable:** the limit exists but is not equal to f(a)
- **Jump:** LHL ≠ RHL
- **Infinite:** the function blows up near a
- **Oscillatory:** for example sin(1/x) at 0

**Differentiable at a** means f′(a) = lim_{h→0} (f(a+h) − f(a))/h exists, so the left derivative equals the right derivative.
- **Differentiable ⇒ continuous. The converse is false.** For example, |x| is continuous at 0 but not differentiable there.
- Classic GATE functions:
  - f(x) = x sin(1/x), f(0) = 0: continuous at 0 but **not** differentiable.
  - f(x) = x² sin(1/x), f(0) = 0: differentiable at 0 with f′(0) = 0, but f′ is **not continuous** at 0.
- |x − a| creates a "corner" at x = a.
- ⌊x⌋ is discontinuous at every integer.

**Intermediate Value Theorem:** if f is continuous on [a,b], then f takes every value between f(a) and f(b). A common use: if f(a) and f(b) have opposite signs, then f has a root in (a,b).

**Rolle's theorem:** if f is continuous on [a,b], differentiable on (a,b) and f(a) = f(b), then there is some c ∈ (a,b) with f′(c) = 0.

**Lagrange Mean Value Theorem (LMVT):** there is some c ∈ (a,b) with f′(c) = (f(b) − f(a))/(b − a).

**Cauchy MVT:** f′(c)/g′(c) = (f(b) − f(a))/(g(b) − g(a)).

---

## 3.3 Derivatives you must know

| f | f′ |
|---|---|
| xⁿ | nxⁿ⁻¹ |
| eˣ, aˣ | eˣ, aˣ ln a |
| ln x | 1/x |
| sin x, cos x, tan x | cos x, −sin x, sec²x |
| sigmoid σ(x) = 1/(1+e^{−x}) | σ(x)(1 − σ(x)) |
| tanh x | 1 − tanh²x |
| ReLU max(0, x) | 0 for x < 0, 1 for x > 0 (not differentiable at 0) |

Rules:
- Product rule: (uv)′ = u′v + uv′
- Quotient rule: (u/v)′ = (u′v − uv′)/v²
- Chain rule: d/dx f(g(x)) = f′(g(x))·g′(x). This is the basis of backpropagation.

---

## 3.4 Taylor series

Around x = a:
  f(x) = f(a) + f′(a)(x − a) + f″(a)(x − a)²/2! + … + f⁽ⁿ⁾(a)(x − a)ⁿ/n! + …

A **Maclaurin series** is the Taylor series at a = 0:
| Function | Series | Valid for |
|---|---|---|
| eˣ | 1 + x + x²/2! + x³/3! + … | all x |
| sin x | x − x³/3! + x⁵/5! − … | all x |
| cos x | 1 − x²/2! + x⁴/4! − … | all x |
| ln(1 + x) | x − x²/2 + x³/3 − … | −1 < x ≤ 1 |
| 1/(1 − x) | 1 + x + x² + … | \|x\| < 1 |
| (1 + x)ⁿ | 1 + nx + n(n−1)x²/2! + … | \|x\| < 1 |
| tan x | x + x³/3 + 2x⁵/15 + … | \|x\| < π/2 |

**Uses:**
- Approximating values of functions
- Evaluating limits
- Optimisation: f(x + h) ≈ f(x) + f′(x)h + ½ f″(x)h². This is the idea behind **gradient descent** (first order) and **Newton's method** (second order).

The **coefficient of xⁿ** in a Maclaurin series is f⁽ⁿ⁾(0)/n!. So **f⁽ⁿ⁾(0) = n! × (coefficient of xⁿ)**.

---

## 3.5 Maxima and minima

- **Critical points:** points where f′(x) = 0 or where f′ does not exist.
- **First-derivative test:** if f′ changes from + to −, the point is a local max. If it changes from − to +, it is a local min. If the sign does not change, the point is neither (for example x³ at 0).
- **Second-derivative test:** at a point with f′(c) = 0, f″(c) < 0 means a local max and f″(c) > 0 means a local min. If f″(c) = 0, use a higher derivative: if the first non-zero derivative has **even** order n, the point is an extremum. If it has odd order, the point is an **inflection point**.
- **Global extrema on [a,b]:** evaluate f at every critical point and at both endpoints, then compare.
- **Convex function:** f″ ≥ 0 everywhere. **A local min of a convex function is a global min.** Examples: x², eˣ, |x|, −ln x. Concave means f″ ≤ 0.
- **Inflection point:** a point where f″ changes sign.

**Optimisation in one variable.** Write the objective as a function of one variable using the constraint, then set its derivative to zero, then check that the point is really a max/min and check the endpoints.

**Gradient descent:** x_{k+1} = x_k − η f′(x_k).
- If η is too large, the iterates oscillate or diverge.
- For f(x) = ax²/2, gradient descent converges when 0 < η < 2/a.

**Newton's method for optimisation:** x_{k+1} = x_k − f′(x_k)/f″(x_k). For a quadratic it converges in one step.

---

## 3.6 Worked examples

**Example 1.** lim_{x→∞} (1 + 2/x)^x = **e²**.

**Example 2.** lim_{x→0} (sin x − x)/x³.
*Solution.* sin x − x = −x³/6 + …, so the limit is **−1/6**.

**Example 3.** lim_{x→0} (eˣ − 1 − x)/x².
*Solution.* eˣ − 1 − x = x²/2 + …, so the limit is **1/2**.

**Example 4.** lim_{x→0} (1 + sin x)^{1/x}.
*Solution.* This is a 1^∞ form, so the limit is e^{lim sin x / x} = **e**.

**Example 5.** lim_{x→0⁺} x^x.
*Solution.* ln y = x ln x → 0, so y → **1**.

**Example 6 (continuity).** f(x) = sin(3x)/x for x ≠ 0 and f(0) = k. Find k so that f is continuous.
*Solution.* sin(3x)/x = 3 · sin(3x)/(3x) → 3, so **k = 3**.

**Example 7 (differentiability).** Is f(x) = |x − 1| + |x − 2| differentiable everywhere? Find its minimum.
*Solution.* It has corners at x = 1 and x = 2, so it is not differentiable there. For x in [1, 2], f = (x − 1) + (2 − x) = 1. So the **minimum is 1**, attained on the whole interval [1, 2].
In general, Σ|x − aᵢ| is minimised at the **median** of the aᵢ. (Similarly, Σ(x − aᵢ)² is minimised at the **mean**.)

**Example 8 (global extrema).** f(x) = x³ − 6x² + 9x + 1 on [0, 4].
*Solution.* f′ = 3x² − 12x + 9 = 3(x − 1)(x − 3), so the critical points are x = 1 and x = 3.
f(0) = 1, f(1) = 5, f(3) = 1, f(4) = 64 − 96 + 36 + 1 = 5.
**Global max = 5** (at x = 1 and x = 4). **Global min = 1** (at x = 0 and x = 3).
Note that x = 1 is a local max (f″(1) = −6 < 0) and x = 3 is a local min (f″(3) = 6 > 0).

**Example 9.** Maximise f(x) = x e^{−x}.
*Solution.* f′ = e^{−x}(1 − x) = 0 gives x = 1. Then f″(1) = e^{−1}(1 − 2) < 0, so this is a max. The **maximum value is 1/e ≈ 0.3679**.

**Example 10 (box problem).** Squares of side x are cut from the corners of a 12×12 sheet, and the sides are folded up to make a box. Find the maximum volume.
*Solution.* V = x(12 − 2x)².
V′ = (12 − 2x)² − 4x(12 − 2x) = (12 − 2x)(12 − 6x) = 0 gives x = 2 (x = 6 gives V = 0).
**V_max = 2·64 = 128.**

**Example 11 (Taylor approximation).** Estimate ln(1.1) using the first three terms.
*Solution.* 0.1 − 0.005 + 0.000333 = **0.09533**. The true value is 0.09531.

**Example 12 (n-th derivative from the series).** f(x) = x² eˣ. Find f⁽⁵⁾(0).
*Solution.* x² eˣ = Σ x^{n+2}/n!, so the coefficient of x⁵ is 1/3! = 1/6. Then f⁽⁵⁾(0) = 5!/6 = **20**.

**Example 13 (LMVT).** For f(x) = x² on [1, 3], find c.
*Solution.* 2c = (9 − 1)/2 = 4, so **c = 2**.

**Example 14 (gradient descent).** f(x) = (x − 3)², x₀ = 0, η = 0.25. Find x₂.
*Solution.* f′ = 2(x − 3).
x₁ = 0 − 0.25·(−6) = 1.5.
x₂ = 1.5 − 0.25·(−3) = **2.25**.
Each step halves the distance to 3.

**Example 15 (higher-order test).** Classify x = 0 for f(x) = x⁴ and for g(x) = x³.
*Solution.* For f, the first non-zero derivative at 0 is f⁽⁴⁾ = 24 > 0, which has even order, so x = 0 is a **local min**. For g, the first non-zero derivative is g‴ = 6, which has odd order, so x = 0 is a **point of inflection**.

---

## 3.7 PYQ-pattern practice questions

**Q1 (NAT).** lim_{x→0} (1 − cos 2x)/x².

**Q2 (NAT).** lim_{x→∞} (√(x² + 4x) − x).

**Q3 (MCQ).** f(x) = x|x|. At x = 0, f is
(A) not continuous (B) continuous but not differentiable (C) differentiable and f′(0) = 0 (D) differentiable and f′(0) = 1

**Q4 (NAT).** The maximum value of f(x) = 2x³ − 9x² + 12x + 5 on [0, 3].

**Q5 (NAT).** The coefficient of x³ in the Maclaurin series of e^{2x}.

**Q6 (MSQ).** Which functions are convex on ℝ?
(A) eˣ (B) x³ (C) |x| (D) x⁴ − x²

**Q7 (NAT).** The minimum of f(x) = Σ_{i=1}^{5} (x − i)².

**Q8 (NAT).** The value of x at which x^{1/x} (x > 0) attains its maximum. Give it to 3 decimal places.

**Q9 (MCQ).** Gradient descent on f(x) = 5x² converges for any starting point if the learning rate η satisfies
(A) η < 0.4 (B) η < 0.2 (C) η < 1 (D) η < 2

**Q10 (NAT).** lim_{x→0} (tan x − sin x)/x³.

---

### Answer key with solutions

1. **2.** 1 − cos 2x ≈ (2x)²/2 = 2x².
2. **2.** Multiply and divide by the conjugate: 4x/(√(x² + 4x) + x) → 4/2 = 2.
3. **(C).** f = x² for x ≥ 0 and −x² for x < 0. The derivative from both sides is 0.
4. **14.** f′ = 6(x − 1)(x − 2). f(0) = 5, f(1) = 10, f(2) = 9, f(3) = 54 − 81 + 36 + 5 = 14.
5. **4/3 ≈ 1.333.** 2³/3! = 8/6.
6. **(A), (C).** For x³, f″ = 6x < 0 when x < 0. For x⁴ − x², f″ = 12x² − 2 < 0 near 0.
7. **10.** The minimum is at the mean, x = 3: 4 + 1 + 0 + 1 + 4 = 10.
8. **e ≈ 2.718.** Let y = (ln x)/x. Then y′ = (1 − ln x)/x² = 0 gives x = e.
9. **(B).** f″ = 10, so we need η < 2/10.
10. **0.5.** tan x − sin x = x³/3 + x³/6 + … = x³/2 + ….
