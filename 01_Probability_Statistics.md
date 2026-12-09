# Section 1 — Probability & Statistics

---

## 1.1 Counting

| Situation | Formula |
|---|---|
| Arrange r out of n distinct objects (order matters) | nPr = n! / (n−r)! |
| Choose r out of n (order does not matter) | nCr = n! / (r!(n−r)!) |
| Arrangements of n objects with repeats n₁, n₂, … | n! / (n₁! n₂! …) |
| Circular arrangements of n distinct objects | (n−1)! |
| Choose r from n **with repetition** (multisets) | C(n+r−1, r) |
| Put n identical balls into k distinct boxes | C(n+k−1, k−1) |
| … with every box non-empty | C(n−1, k−1) |
| Onto functions from an n-set to a k-set | Σᵢ (−1)ⁱ C(k,i)(k−i)ⁿ |
| Derangements (no element in its own place) | Dₙ = n! Σ (−1)ⁱ / i! ≈ n!/e |

**Inclusion–exclusion:** |A ∪ B ∪ C| = |A|+|B|+|C| − |A∩B| − |B∩C| − |A∩C| + |A∩B∩C|

---

## 1.2 Probability basics

**Axioms (Kolmogorov):** (i) P(A) ≥ 0, (ii) P(S) = 1, (iii) for mutually exclusive events, P(∪Aᵢ) = Σ P(Aᵢ).

Results that follow from the axioms:
- P(Aᶜ) = 1 − P(A)
- P(A ∪ B) = P(A) + P(B) − P(A ∩ B)
- If A ⊆ B then P(A) ≤ P(B)

**Conditional probability:** P(A | B) = P(A ∩ B) / P(B), when P(B) > 0

**Multiplication rule:** P(A ∩ B) = P(A | B) P(B)

**Independence:** P(A ∩ B) = P(A)P(B), which is the same as P(A|B) = P(A).
- Mutual independence of A, B, C needs **all** pairwise conditions **and** P(A∩B∩C) = P(A)P(B)P(C).
- If A and B are independent, then so are A and Bᶜ, Aᶜ and B, and Aᶜ and Bᶜ.

**Mutually exclusive vs independent (frequently tested):** if A and B are mutually exclusive and both have positive probability, they **cannot** be independent, because P(A∩B) = 0 ≠ P(A)P(B).

**Law of total probability:** P(B) = Σᵢ P(B | Aᵢ) P(Aᵢ), where {Aᵢ} is a partition of S

**Bayes' theorem:** P(Aⱼ | B) = P(B | Aⱼ) P(Aⱼ) / Σᵢ P(B | Aᵢ) P(Aᵢ)

**Joint, marginal and conditional distributions:**
- Discrete: p_X(x) = Σ_y p(x,y), and p(y|x) = p(x,y)/p_X(x)
- Continuous: f_X(x) = ∫ f(x,y) dy, and f(y|x) = f(x,y)/f_X(x) (this is the **conditional PDF**)

---

## 1.3 Random variables, expectation and variance

- **PMF** (discrete): p(x) = P(X = x), with Σ p(x) = 1
- **PDF** (continuous): f(x) ≥ 0 and ∫ f = 1. For a continuous X, P(X = a) = 0.
- **CDF**: F(x) = P(X ≤ x). It is non-decreasing, right-continuous, F(−∞) = 0, F(∞) = 1, and f = F′.

**Expectation:** E[X] = Σ x p(x) or ∫ x f(x) dx. In general E[g(X)] = Σ g(x)p(x).

**Properties:**
- E[aX + b] = aE[X] + b
- E[X + Y] = E[X] + E[Y] **always**, even when X and Y are dependent
- E[XY] = E[X]E[Y] when X and Y are independent
- Var(X) = E[X²] − (E[X])²
- Var(aX + b) = a² Var(X)
- Var(X + Y) = Var X + Var Y + 2 Cov(X,Y)
- For a non-negative integer random variable: E[X] = Σ_{k≥1} P(X ≥ k)

**Covariance and correlation:**
- Cov(X,Y) = E[XY] − E[X]E[Y]
- ρ = Cov(X,Y) / (σ_X σ_Y), and −1 ≤ ρ ≤ 1
- Cov(aX+b, cY+d) = ac Cov(X,Y). Correlation does not change under a positive linear transformation.
- Independent ⇒ Cov = 0. **The converse is false.** (Worked example 5 shows why.)

**Measures of central tendency:**
- **Mean** = Σxᵢ / n
- **Median** = the middle value of the sorted data (the average of the two middle values when n is even). For a continuous random variable, F(m) = 0.5.
- **Mode** = the most frequent value, or the value where the PDF peaks
- Empirical relation for moderately skewed data: Mode ≈ 3 Median − 2 Mean
- Sample standard deviation: s = √( Σ(xᵢ − x̄)² / (n−1) ). The population version divides by n.

**Conditional expectation and variance:**
- E[X | Y = y] = Σ x p(x|y)
- **Law of total expectation:** E[X] = E[ E[X | Y] ]
- **Law of total variance:** Var(X) = E[ Var(X|Y) ] + Var( E[X|Y] )

---

## 1.4 Standard distributions (memorise this table)

| Distribution | PMF / PDF | Mean | Variance |
|---|---|---|---|
| Bernoulli(p) | pˣ(1−p)^{1−x}, x ∈ {0,1} | p | p(1−p) |
| Binomial(n,p) | C(n,x) pˣ(1−p)^{n−x} | np | np(1−p) |
| Discrete uniform{1..n} | 1/n | (n+1)/2 | (n²−1)/12 |
| Geometric(p) (trials until first success) | (1−p)^{x−1} p | 1/p | (1−p)/p² |
| Poisson(λ) | e^{−λ} λˣ / x! | λ | λ |
| Continuous uniform(a,b) | 1/(b−a) | (a+b)/2 | (b−a)²/12 |
| Exponential(λ) | λe^{−λx}, x ≥ 0 | 1/λ | 1/λ² |
| Normal(μ, σ²) | (1/(σ√2π)) e^{−(x−μ)²/2σ²} | μ | σ² |
| Standard normal Z | N(0,1) | 0 | 1 |
| Chi-squared χ²ₖ | sum of k independent Z² | k | 2k |
| Student's t with ν df | Z / √(χ²_ν/ν) | 0 (ν>1) | ν/(ν−2) (ν>2) |

**Key facts:**
- **Exponential** CDF: F(x) = 1 − e^{−λx}. It is **memoryless**: P(X > s+t | X > s) = P(X > t). It is the only continuous distribution with this property. The geometric distribution is its discrete counterpart.
- **Poisson** is the limit of Binomial when n → ∞ and p → 0 with np = λ fixed. The sum of independent Poissons is Poisson(λ₁ + λ₂).
- If events arrive as a Poisson process with rate λ, the time between arrivals is Exponential(λ).
- **Normal:** Z = (X − μ)/σ. The 68–95–99.7 rule applies. aX + b ~ N(aμ+b, a²σ²). A sum of independent normals is normal.
- Values of Φ to remember: Φ(1) = 0.8413, Φ(1.645) = 0.95, Φ(1.96) = 0.975, Φ(2) = 0.9772, Φ(2.576) = 0.995, Φ(3) = 0.9987
- **t-distribution:** symmetric with heavier tails than the normal. As ν → ∞, t → N(0,1).
- **χ²:** right-skewed and non-negative. A sum of independent χ² variables is χ² with the degrees of freedom added.
- For X, Y iid Uniform(0,1): E[max] = 2/3 and E[min] = 1/3. In general, for n iid U(0,1), E[max] = n/(n+1).
- The minimum of independent Exp(λ₁), Exp(λ₂) is Exp(λ₁ + λ₂).

---

## 1.5 Sampling, CLT and inference

**Central Limit Theorem:** if X₁,…,Xₙ are iid with mean μ and variance σ², then for large n (rule of thumb n ≥ 30)

  X̄ ≈ N(μ, σ²/n),  which means Z = (X̄ − μ)/(σ/√n) ≈ N(0,1).

The **standard error** of X̄ is σ/√n.

**Confidence intervals (CI):**
| Case | CI for μ |
|---|---|
| σ known (or n large) | x̄ ± z_{α/2} · σ/√n |
| σ unknown, small n, normal population | x̄ ± t_{α/2, n−1} · s/√n |
| Proportion | p̂ ± z_{α/2} √(p̂(1−p̂)/n) |

z values: 90% → 1.645, 95% → 1.96, 99% → 2.576.
The width of the interval is proportional to 1/√n. **To halve the width, you need 4 times the sample size.**

**Hypothesis testing framework:**
- H₀ is the null hypothesis and H₁ is the alternative.
- **Type I error (α):** rejecting H₀ when it is true. **Type II error (β):** failing to reject H₀ when it is false. Power = 1 − β.
- **p-value:** the probability of getting a result at least as extreme as the one observed, assuming H₀ is true. Reject H₀ if p-value < α.

| Test | Statistic | Used when |
|---|---|---|
| z-test | z = (x̄ − μ₀)/(σ/√n) | σ known, or n large |
| One-sample t-test | t = (x̄ − μ₀)/(s/√n), df = n−1 | σ unknown, small sample |
| Two-sample t (pooled) | t = (x̄₁ − x̄₂)/(s_p √(1/n₁ + 1/n₂)), df = n₁+n₂−2 | equal variances |
| Paired t-test | t = d̄/(s_d/√n), df = n−1 | before/after measurements on the same subjects |
| χ² goodness of fit | χ² = Σ (O − E)² / E, df = k − 1 − (number of estimated parameters) | does the data fit a distribution? |
| χ² independence | same formula, E = (row total × column total)/N, df = (r−1)(c−1) | are two categorical variables independent? |

Two-tailed vs one-tailed: for α = 0.05, the critical z is 1.96 for a two-tailed test and 1.645 for a one-tailed test.

---

## 1.6 Traps that GATE likes to set

- "Independent" vs "mutually exclusive" (see the note in 1.2)
- Pairwise independence does **not** imply mutual independence. Example: two coin tosses, with A = first toss heads, B = second toss heads, C = both tosses the same.
- Correlation 0 does **not** imply independence. It only means there is no *linear* relationship.
- Using n−1 vs n when computing the standard deviation. Read the question carefully.
- For a continuous random variable, P(X ≤ a) = P(X < a).
- Var(X − Y) = Var X + Var Y − 2Cov. For independent X and Y it is a **sum**, not a difference.

---

## 1.7 Worked examples

**Example 1 (Bayes: medical test).** 1% of a population has a disease. A test detects it with probability 0.99, and it gives a false positive for 5% of healthy people. If a person tests positive, what is the probability they have the disease?

*Solution.*
- P(D) = 0.01, P(+|D) = 0.99, P(+|Dᶜ) = 0.05
- P(+) = 0.99(0.01) + 0.05(0.99) = 0.0099 + 0.0495 = 0.0594
- P(D|+) = 0.0099 / 0.0594 = **0.1667**

The answer is only about 17% because the disease is rare. This is called the base-rate fallacy.

---

**Example 2 (memoryless property).** The lifetime X of a bulb is Exponential with λ = 2 per year. Given that the bulb has lasted 1 year, find P(X > 3).

*Solution.* By the memoryless property, P(X > 3 | X > 1) = P(X > 2) = e^{−2·2} = e^{−4} = **0.0183**.

---

**Example 3 (Binomial).** A fair coin is tossed 5 times. Find P(at least 4 heads).

*Solution.* [C(5,4) + C(5,5)] / 2⁵ = (5 + 1)/32 = **0.1875**.

---

**Example 4 (two uniforms).** X and Y are iid U(0,1). Find P(X + Y ≤ 1), P(XY ≤ 1/2) and E[max(X,Y)].

*Solution.*
- P(X + Y ≤ 1) is the area of the triangle under the line x + y = 1, which is **1/2**.
- P(XY ≤ 1/2) = 1 − P(XY > 1/2). We have P(XY > 1/2) = ∫_{1/2}^{1} (1 − 1/(2x)) dx = [x − ½ ln x]_{1/2}^{1} = 1/2 − ½ ln 2 = 0.1534. So P(XY ≤ 1/2) = **0.8466**.
- Let M = max(X,Y). Then P(M ≤ m) = m², so f(m) = 2m and E[M] = ∫₀¹ 2m² dm = **2/3**.

---

**Example 5 (zero covariance but dependent).** X is uniform on {−1, 0, 1} and Y = X². Find Cov(X,Y).

*Solution.* E[X] = 0 and E[XY] = E[X³] = 0, so Cov = 0 − 0 = **0**. But Y is completely determined by X, so X and Y are not independent. For example, P(Y = 0 | X = 0) = 1, while P(Y = 0) = 1/3.

---

**Example 6 (joint PDF, marginal and conditional).** f(x,y) = c(x + y) for 0 ≤ x, y ≤ 1. Find c, f_X(x), P(X < 1/2) and f(y | x).

*Solution.*
- The total integral is ∫∫ (x+y) dx dy = 1/2 + 1/2 = 1, so **c = 1**.
- f_X(x) = ∫₀¹ (x + y) dy = **x + 1/2**
- P(X < 1/2) = ∫₀^{1/2} (x + ½) dx = 1/8 + 1/4 = **3/8**
- f(y | x) = (x + y)/(x + 1/2) for 0 ≤ y ≤ 1

---

**Example 7 (CLT).** The population has mean 50 and standard deviation 10, and the sample size is n = 100. Find P(X̄ > 52).

*Solution.* The standard error is 10/√100 = 1, so z = (52 − 50)/1 = 2. P(Z > 2) = 1 − 0.9772 = **0.0228**.

---

**Example 8 (confidence interval).** n = 36, x̄ = 100, σ = 12. Find the 95% CI.

*Solution.* The standard error is 12/6 = 2. The CI is 100 ± 1.96 × 2 = 100 ± 3.92 = **(96.08, 103.92)**.

---

**Example 9 (t-test).** n = 16, x̄ = 52, s = 8. Test H₀: μ = 50 against H₁: μ ≠ 50 at α = 0.05 (t₀.₀₂₅,₁₅ = 2.131).

*Solution.* t = (52 − 50)/(8/4) = **1.0**. Since |1.0| < 2.131, we **do not reject H₀**.

---

**Example 10 (χ² goodness of fit).** A die is rolled 60 times and gives the counts 8, 12, 9, 11, 6, 14. Is it fair at α = 0.05 (χ²₀.₀₅,₅ = 11.07)?

*Solution.* Each expected count is 10.
χ² = (4 + 4 + 1 + 1 + 16 + 16)/10 = **4.2**, with df = 5. Since 4.2 < 11.07, the data is consistent with a fair die.

---

**Example 11 (χ² test of independence).**

| | Likes ML | Doesn't | Total |
|---|---|---|---|
| CS | 30 | 10 | 40 |
| Non-CS | 20 | 40 | 60 |
| Total | 50 | 50 | 100 |

*Solution.* The expected counts are E₁₁ = 40·50/100 = 20, E₁₂ = 20, E₂₁ = 30, E₂₂ = 30.
χ² = (10²/20) + (10²/20) + (10²/30) + (10²/30) = 5 + 5 + 3.33 + 3.33 = **16.67**, with df = (2−1)(2−1) = 1.
The critical value is 3.84, so we **reject independence**.

---

**Example 12 (counting).** In how many ways can 10 identical chocolates be distributed among 4 children? What if every child must get at least one?

*Solution.* With no restriction: C(10+3, 3) = C(13,3) = **286**. If every child gets at least one: C(9,3) = **84**.

---

**Example 13 (law of total expectation).** N ~ Poisson(λ) customers arrive, and each one buys something with probability p, independently. Find E[number of buyers].

*Solution.* Let B be the number of buyers. Given N, B ~ Bin(N, p), so E[B | N] = Np. Then E[B] = E[Np] = **λp**. In fact B ~ Poisson(λp). This is called "thinning" a Poisson.

---

**Example 14 (expected number of trials).** A fair die is rolled until a 6 appears. Find the expected number of rolls.

*Solution.* The number of rolls is Geometric(1/6), so E = **6**.

---

**Example 15 (law of total variance).** Y ~ U(0,1), and given Y, X ~ U(0, Y). Find E[X] and Var(X).

*Solution.*
- E[X | Y] = Y/2, so E[X] = 1/4.
- Var(X | Y) = Y²/12, so E[Var(X|Y)] = (1/12)(1/3) = 1/36.
- Var(E[X|Y]) = Var(Y/2) = (1/4)(1/12) = 1/48.
- Var(X) = 1/36 + 1/48 = (4 + 3)/144 = **7/144**.

---

## 1.8 PYQ-pattern practice questions

**Q1 (MCQ).** A and B are events with P(A) = 0.4, P(B) = 0.5 and P(A ∪ B) = 0.7. Which of these is true?
(A) A and B are mutually exclusive (B) A and B are independent (C) P(A|B) = 0.4 (D) both (B) and (C)

**Q2 (NAT).** Two fair dice are rolled. Find the probability that the sum is 8, given that at least one die shows 3.

**Q3 (NAT).** X ~ Poisson(2). Find P(X ≥ 2) to 3 decimal places.

**Q4 (MSQ).** Which statements are always true?
(A) Var(X+Y) = Var X + Var Y (B) E[X+Y] = E X + E Y (C) If Cov(X,Y) = 0 then X and Y are independent (D) Var(2X+3) = 4 Var X

**Q5 (NAT).** The PDF is f(x) = kx² on [0, 3]. Find P(1 ≤ X ≤ 2).

**Q6 (NAT).** X ~ N(10, 4). Find P(8 < X < 12), using Φ(1) = 0.8413.

**Q7 (MCQ).** An urn has 3 red and 5 blue balls. Two balls are drawn without replacement. Given that the second ball is red, what is the probability that the first was red?
(A) 2/7 (B) 3/8 (C) 3/7 (D) 1/4

**Q8 (NAT).** X has CDF F(x) = 1 − e^{−x/2} for x ≥ 0. Find the median.

**Q9 (MCQ).** In a 95% confidence interval, the sample size goes from 100 to 400. The width of the interval
(A) halves (B) becomes a quarter (C) doubles (D) stays the same

**Q10 (NAT).** Data: 2, 4, 4, 4, 5, 5, 7, 9. Find the population standard deviation.

**Q11 (MCQ).** X and Y are independent, each Exponential(1). The distribution of min(X,Y) is
(A) Exp(1) (B) Exp(2) (C) Exp(1/2) (D) Uniform

**Q12 (NAT).** Three machines produce 50%, 30% and 20% of the items. Their defect rates are 1%, 2% and 3%. An item is found to be defective. Find the probability that it came from machine 3.

**Q13 (NAT).** Find the correlation coefficient between X and Y = 3 − 2X, where Var(X) = 5.

**Q14 (MCQ).** Which test would you use to check whether gender and preference for a product are independent?
(A) z-test (B) paired t-test (C) χ² test (D) one-sample t-test

**Q15 (NAT).** How many 5-letter arrangements can be made from the letters of "LEVEL"?

---

### Answer key with solutions

1. **(D).** P(A∩B) = 0.4 + 0.5 − 0.7 = 0.2, which equals P(A)P(B) = 0.2, so A and B are independent. Then P(A|B) = 0.2/0.5 = 0.4.
2. **2/11 ≈ 0.1818.** 11 outcomes have at least one 3. Of these, the ones with sum 8 are (3,5) and (5,3).
3. **0.594.** 1 − e^{−2}(1 + 2) = 1 − 3(0.1353) = 0.5940.
4. **(B), (D).** (A) needs Cov = 0. (C) is false in general.
5. **7/27 ≈ 0.2593.** k·27/3 = 1 gives k = 1/9. Then (1/9)(8 − 1)/3 = 7/27.
6. **0.6826.** σ = 2, so the interval is from z = −1 to z = 1: 2(0.8413) − 1.
7. **(A).** By symmetry P(2nd red) = 3/8. P(1st red ∩ 2nd red) = (3/8)(2/7). Dividing gives 2/7.
8. **2 ln 2 ≈ 1.386.** Solve e^{−m/2} = 1/2.
9. **(A).** The width is proportional to 1/√n, and √4 = 2.
10. **2.** The mean is 5. The squared deviations are 9, 1, 1, 1, 0, 0, 4, 16, which sum to 32. 32/8 = 4, and √4 = 2.
11. **(B).** The rates add.
12. **0.3529.** P(D) = 0.005 + 0.006 + 0.006 = 0.017. Then 0.006/0.017 = 0.3529.
13. **−1.** Y is an exact linear function of X with a negative slope.
14. **(C).**
15. **30.** 5!/(2!·2!·1!) = 120/4 = 30 (L repeated twice, E repeated twice).
