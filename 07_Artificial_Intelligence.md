# Section 7 — Artificial Intelligence

---

## 7.1 Search: problem formulation

A search problem is defined by:
- an initial state
- the actions available in each state
- a transition model
- a goal test
- a path cost

The **state space** forms a graph. **Tree search** may revisit states. **Graph search** keeps an explored (closed) set so that each state is expanded at most once.

Notation:
- **b** = branching factor
- **d** = depth of the shallowest goal
- **m** = maximum depth of the search space
- **C\*** = cost of the optimal solution
- **ε** = the minimum edge cost

---

## 7.2 Uninformed (blind) search

| Strategy | Frontier | Complete? | Optimal? | Time | Space |
|---|---|---|---|---|---|
| BFS | FIFO queue | Yes (finite b) | Yes, **if all step costs are equal** | O(b^d) | **O(b^d)** |
| Uniform-cost search (UCS) | priority queue ordered by g(n) | Yes (ε > 0) | **Yes** | O(b^{1+⌊C\*/ε⌋}) | same as time |
| DFS | LIFO stack | No (infinite paths or loops in tree search) | No | O(b^m) | **O(bm)** |
| Depth-limited (limit l) | stack | No, if l < d | No | O(b^l) | O(bl) |
| **Iterative deepening (IDS)** | repeated DLS with l = 0, 1, 2, … | Yes | Yes (equal costs) | O(b^d) | **O(bd)** |
| Bidirectional | two BFS searches | Yes | Yes (equal costs) | O(b^{d/2}) | O(b^{d/2}) |

- IDS combines the low memory use of DFS with the completeness and optimality of BFS. The nodes at depth d are generated once, those at depth d − 1 twice, and so on. The total is (d)b + (d−1)b² + … + 1·b^d.
- UCS is Dijkstra's algorithm applied to the implicit state graph. It applies the **goal test when a node is expanded**, not when it is generated.

---

## 7.3 Informed (heuristic) search

Here h(n) is an estimate of the cost from n to the goal, g(n) is the path cost so far, and f(n) = g(n) + h(n).

- **Greedy best-first search:** expand the node with the smallest h(n). It is fast but **not optimal**, and it is incomplete in tree search.
- **A\*:** expand the node with the smallest f(n) = g(n) + h(n).
  - **Admissible:** h(n) ≤ h\*(n), the true cost, for every n. An admissible heuristic never overestimates. **A\* tree search is optimal when h is admissible.**
  - **Consistent (monotone):** h(n) ≤ c(n, n′) + h(n′) for every edge, and h(goal) = 0. A consistent h is admissible. With a consistent h, f never decreases along a path, and **A\* graph search is optimal**.
  - h = 0 turns A\* into UCS. A perfect h (h = h\*) means A\* expands only nodes on an optimal path.
  - **Dominance:** if h₂(n) ≥ h₁(n) for all n, and both are admissible, then h₂ is better because A\* expands fewer nodes with it.
  - max(h₁, h₂) of two admissible heuristics is admissible. h₁ + h₂ may not be.
  - Example (8-puzzle): h₁ = the number of misplaced tiles, h₂ = the total Manhattan distance. Both are admissible and h₂ dominates h₁.
  - A\* is optimally efficient, but its space complexity is exponential. IDA\* and SMA\* use less memory.
- **Weighted A\*:** f = g + w·h with w > 1. It is faster but not optimal.
- **Local search:** hill climbing (can get stuck in local maxima, plateaus or ridges), simulated annealing, and genetic algorithms.

---

## 7.4 Adversarial search (games)

**Minimax:** MAX picks the move with the highest value and MIN picks the move with the lowest value. Values are passed up from the leaves.
- It is complete (for finite trees) and optimal against an optimal opponent.
- Time O(b^m), space O(bm).

**Alpha–beta pruning:**
- α is the best value that **MAX** can already guarantee along the current path (a lower bound).
- β is the best value that **MIN** can already guarantee (an upper bound).
- **Prune** as soon as α ≥ β.
- At a MAX node: v = max(v, child) and α = max(α, v). If v ≥ β, prune the remaining children.
- At a MIN node: v = min(v, child) and β = min(β, v). If v ≤ α, prune the remaining children.
- **The root value is the same as with plain minimax.** Pruning only skips work.
- **Move ordering matters:**
  - With the best ordering the time is O(b^{m/2}), so you can search about twice as deep.
  - With random ordering it is about O(b^{3m/4}).
  - With the worst ordering there is no pruning at all: O(b^m).

**Expectimax:** chance nodes take the **expected value** of their children. It is used for games with dice and similar randomness. Chance nodes cannot be pruned in the usual way.

---

## 7.5 Propositional logic

- **Syntax:** ¬, ∧, ∨, → (implication), ↔ (biconditional).
- p → q is false **only when p is true and q is false**.
- **Kinds of formula:**
  - **Valid (tautology):** true under every assignment
  - **Satisfiable:** true under at least one assignment
  - **Unsatisfiable (contradiction):** true under no assignment
- **KB ⊨ α** (KB entails α) holds if and only if (KB → α) is valid, which is the same as (KB ∧ ¬α) being unsatisfiable. This is the basis of refutation proofs.

**Key equivalences:**
- p → q ≡ ¬p ∨ q ≡ ¬q → ¬p (the contrapositive)
- The converse (q → p) and the inverse (¬p → ¬q) are **not** equivalent to p → q.
- De Morgan: ¬(p ∧ q) ≡ ¬p ∨ ¬q, and ¬(p ∨ q) ≡ ¬p ∧ ¬q
- p ↔ q ≡ (p → q) ∧ (q → p)
- Exportation: (p ∧ q) → r ≡ p → (q → r)
- (p → r) ∧ (q → r) ≡ (p ∨ q) → r
- Distributivity: p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)

**Inference rules:**
- **Modus ponens:** from p → q and p, infer q.
- **Modus tollens:** from p → q and ¬q, infer ¬p.
- **Hypothetical syllogism:** from p → q and q → r, infer p → r.
- **Disjunctive syllogism:** from p ∨ q and ¬p, infer q.
- **Resolution:** from (p ∨ q) and (¬p ∨ r), infer (q ∨ r).
- Resolution is **refutation-complete** for formulas in CNF.

**Converting to CNF:**
1. Eliminate ↔ and →.
2. Push ¬ inwards (De Morgan, double negation).
3. Distribute ∨ over ∧.

**Horn clauses** have at most one positive literal. With Horn clauses, forward and backward chaining are complete and run in linear time.

**Counting:**
- A formula with n variables has 2ⁿ rows in its truth table.
- There are **2^{2ⁿ}** distinct Boolean functions of n variables.

**Common fallacies:**
- Affirming the consequent: from p → q and q, concluding p ✗
- Denying the antecedent: from p → q and ¬p, concluding ¬q ✗

---

## 7.6 Predicate (first-order) logic

The building blocks are objects, predicates, functions, variables and quantifiers (∀, ∃).

**Translation patterns (very frequently tested):**
| English | FOL |
|---|---|
| All A are B | ∀x (A(x) **→** B(x)) |
| Some A are B | ∃x (A(x) **∧** B(x)) |
| No A is B | ∀x (A(x) → ¬B(x)) ≡ ¬∃x (A(x) ∧ B(x)) |
| Not all A are B | ∃x (A(x) ∧ ¬B(x)) |
| Every student likes some course | ∀x (S(x) → ∃y (C(y) ∧ L(x,y))) |
| There is a course every student likes | ∃y (C(y) ∧ ∀x (S(x) → L(x,y))) |

Typical mistakes:
- ∀x (A(x) ∧ B(x)) says that *everything* is both A and B. That is not "all A are B".
- ∃x (A(x) → B(x)) is true as soon as some x is not A, so it is almost always true. That is not "some A are B".

**Quantifier rules:**
- ¬∀x P ≡ ∃x ¬P, and ¬∃x P ≡ ∀x ¬P
- ∀x∀y ≡ ∀y∀x and ∃x∃y ≡ ∃y∃x
- **∃y∀x P(x, y) ⇒ ∀x∃y P(x, y), but not the other way round.**
- ∀ distributes over ∧: ∀x(P ∧ Q) ≡ ∀xP ∧ ∀xQ. ∃ distributes over ∨.
- ∀xP ∨ ∀xQ ⇒ ∀x(P ∨ Q), but not conversely.
- ∃x(P ∧ Q) ⇒ ∃xP ∧ ∃xQ, but not conversely.

**Inference in FOL:**
- **Universal instantiation:** from ∀x P(x), infer P(a) for any a.
- **Existential instantiation:** from ∃x P(x), infer P(C) for a fresh constant C (a **Skolem constant**).
- **Skolemisation:** ∀x∃y P(x, y) becomes ∀x P(x, f(x)), where f is a Skolem function.
- **Unification:** find the most general unifier (MGU). For example, Knows(John, x) and Knows(y, Mother(y)) unify with {y/John, x/Mother(John)}. The occurs check rejects bindings like x/f(x).
- **Resolution in FOL:** convert to CNF (eliminate →, push ¬ in, standardise variables apart, Skolemise, drop the ∀ quantifiers, distribute), then resolve using unification.
- FOL is **semi-decidable**. If KB ⊨ α, resolution will eventually find a proof, but if KB does not entail α, it may run forever.

---

## 7.7 Reasoning under uncertainty: Bayesian networks

**Basics:**
- Joint: P(X₁, …, Xₙ) = Π P(Xᵢ | X₁ … Xᵢ₋₁) (the chain rule)
- **Independence:** P(X, Y) = P(X)P(Y)
- **Conditional independence:** X ⊥ Y | Z ⇔ P(X, Y | Z) = P(X | Z)P(Y | Z) ⇔ P(X | Y, Z) = P(X | Z)

**A Bayesian network** is a DAG with one node per random variable. Each node has a conditional probability table (CPT) P(Xᵢ | Parents(Xᵢ)).
  **P(x₁, …, xₙ) = Π P(xᵢ | parents(Xᵢ))**
- **Local Markov property:** each node is conditionally independent of its non-descendants given its parents.
- **Markov blanket:** a node's parents, its children, and its children's other parents. Given its Markov blanket, a node is independent of every other node.
- **Number of parameters:** a Boolean node with k Boolean parents needs 2^k independent numbers. A full joint distribution over n Boolean variables needs 2ⁿ − 1.

**d-separation.** Look at each triple along a path:
| Structure | Path when Z is **unobserved** | Path when Z is **observed** |
|---|---|---|
| Chain X → Z → Y | open (dependent) | **blocked** |
| Fork X ← Z → Y (common cause) | open | **blocked** |
| Collider X → Z ← Y (common effect, "v-structure") | **blocked** | open (explaining away) |

For a collider, observing **Z or any descendant of Z** opens the path.
X ⊥ Y | E if **every** path between X and Y is blocked.

**Exact inference by enumeration:** P(X | e) = α Σ_hidden P(X, e, hidden). This takes exponential time.

**Variable elimination (VE):**
1. Write the query as a sum over products of CPT factors.
2. Push each sum as far inwards as possible.
3. Eliminate the hidden variables one at a time: multiply the factors that mention the variable, then sum the variable out to produce a new factor.
4. Normalise the result.

Notes:
- The cost depends on the **largest factor created**. This is determined by the elimination order (more precisely, by the treewidth). Finding the best order is NP-hard.
- On polytrees (singly connected networks) the cost is linear. In general, exact inference is #P-hard.
- **Irrelevant variables** (those that are neither ancestors of the query variable nor of the evidence) can be removed before you start.

**Approximate inference by sampling:**
| Method | Idea | Notes |
|---|---|---|
| **Prior (direct) sampling** | sample each variable in topological order from P(Xᵢ \| parents) | estimates the joint; P(x) ≈ count/N |
| **Rejection sampling** | prior sampling, but **throw away samples that disagree with the evidence** | consistent, but **wasteful when the evidence is unlikely** |
| **Likelihood weighting** | **fix** the evidence variables and sample the rest; weight each sample by Π P(eᵢ \| parents) | no samples are rejected; it struggles when the evidence is downstream of the variables being sampled |
| **Gibbs sampling (MCMC)** | start from any state consistent with the evidence; repeatedly resample one non-evidence variable from P(Xᵢ \| Markov blanket) | the samples are correlated; it converges to the true posterior |

All of these estimates are **consistent**: they converge to the true value as the number of samples N → ∞. The error shrinks like O(1/√N).

---

## 7.8 Worked examples

**Example 1 (A\* vs greedy).** The edges are S→A (1), S→B (4), A→B (2), A→G (12), B→G (5). The heuristic values are h(S) = 5, h(A) = 4, h(B) = 2, h(G) = 0.

*Check the heuristic.* The true costs are h\*(B) = 5, h\*(A) = 7, h\*(S) = 8, so h is admissible. Every edge satisfies h(n) ≤ c + h(n′); for example h(S) = 5 ≤ 1 + 4, so h is also **consistent**.

*A\* trace:*
| Step | Expand | Frontier (f = g + h) after expansion |
|---|---|---|
| 1 | S (f = 5) | A(1 + 4 = 5), B(4 + 2 = 6) |
| 2 | A (f = 5) | B updated to g = 3, f = 5; G(13 + 0 = 13) |
| 3 | B (f = 5) | G updated to g = 8, f = 8 |
| 4 | G (f = 8) | goal |

**Path S → A → B → G with cost 8 (optimal).**

*Greedy best-first:* from S it chooses B (h = 2 < 4), then G. This gives the path **S → B → G with cost 9, which is not optimal**.

---

**Example 2 (minimax with alpha–beta).** The root is a MAX node with three MIN children. The leaves, from left to right, are [3, 12, 8], [2, 4, 6], [14, 5, 2].
*Solution.*
- The MIN values are 3, 2 and 2, so the **root value is 3**.
- After the first child, α = 3.
- In the second child, the first leaf gives 2 ≤ α = 3, so the leaves **4 and 6 are pruned**.
- In the third child, the leaves give 14 (β = 14), then 5 (β = 5), then 2. None of these is ≤ 3 until the last leaf, so nothing is pruned.

**2 leaves are pruned in total.** If the third child's leaves were ordered [2, 5, 14], two more leaves would be pruned.

---

**Example 3 (BFS vs DFS vs IDS).** A tree has b = 2 and the goal is at depth d = 3.
*Solution.*
- BFS generates up to 2 + 4 + 8 = 14 nodes below the root.
- IDS generates 3·2 + 2·4 + 1·8 = 22 nodes, which is not much more, and it uses only O(bd) memory.

---

**Example 4 (tautology check).** Is ((p → q) ∧ (q → r)) → (p → r) valid?
*Solution.* Yes, it is hypothetical syllogism. To check: for the formula to be false, p → r must be false, so p = T and r = F. Then p → q needs q = T, and q → r then fails. So the formula can never be false.

---

**Example 5 (resolution proof).** KB = {P → Q, Q → R, P}. Prove R.
*Solution.* The clauses are (¬P ∨ Q), (¬Q ∨ R), (P), and the negated goal (¬R).
1. ¬Q ∨ R and ¬R give ¬Q.
2. ¬P ∨ Q and ¬Q give ¬P.
3. ¬P and P give □, the empty clause.

**Since we derived a contradiction, KB ⊨ R.**

---

**Example 6 (FOL translation).**
- "Every student who studies passes": ∀x ((Student(x) ∧ Studies(x)) → Passes(x))
- "Not every bird can fly": ¬∀x (Bird(x) → Fly(x)) ≡ ∃x (Bird(x) ∧ ¬Fly(x))
- "Everyone loves someone": ∀x ∃y Loves(x, y)
- "Someone is loved by everyone": ∃y ∀x Loves(x, y). This is the stronger statement.

---

**Example 7 (factorising a Bayesian network).** The network is Burglary (B) → Alarm (A) ← Earthquake (E), with A → JohnCalls (J) and A → MaryCalls (M).
The CPTs are:
- P(B) = 0.001, P(E) = 0.002
- P(a | ¬b, ¬e) = 0.001
- P(j | a) = 0.9, P(m | a) = 0.7

*Solution.* P(j, m, a, ¬b, ¬e) = P(j|a)P(m|a)P(a|¬b,¬e)P(¬b)P(¬e) = 0.9 × 0.7 × 0.001 × 0.999 × 0.998 = **0.000628**.

The network needs 1 + 1 + 4 + 2 + 2 = **10** parameters, whereas the full joint distribution needs 2⁵ − 1 = 31.

Conditional independence facts for this network:
- J ⊥ M | A (fork)
- B ⊥ E, but they become dependent given A, and also given J (collider, explaining away)
- J ⊥ B | A (chain)

---

**Example 8 (variable elimination on a chain).** The network is A → B → C, with P(A = 1) = 0.3, P(B = 1 | A = 1) = 0.8, P(B = 1 | A = 0) = 0.1, P(C = 1 | B = 1) = 0.9, P(C = 1 | B = 0) = 0.2.

*Find P(C = 1).*
- Eliminate A: f(B = 1) = 0.3·0.8 + 0.7·0.1 = 0.31, so f(B = 0) = 0.69.
- Eliminate B: P(C = 1) = 0.31·0.9 + 0.69·0.2 = 0.279 + 0.138 = **0.417**.

*Find P(A = 1 | C = 1).*
- P(A = 1, C = 1) = 0.3·(0.8·0.9 + 0.2·0.2) = 0.3·0.76 = 0.228.
- P(A = 1 | C = 1) = 0.228/0.417 = **0.5468**.

---

**Example 9 (rejection sampling).** 1000 prior samples are drawn from the chain above. 417 of them have C = 1, and 228 of those have A = 1.
*Solution.* The estimate is P(A = 1 | C = 1) ≈ 228/417 ≈ 0.547. **583 samples were wasted.**

---

**Example 10 (likelihood weighting).** The evidence is C = 1. One sample draws A = 1 and then B = 0.
*Solution.* The weight is P(C = 1 | B = 0) = **0.2**. The sample contributes 0.2 to the weighted count for A = 1.

---

**Example 11 (d-separation).** The network has the edges X → Y → Z and X → W ← Z.
- Is X ⊥ Z given Y? The path X–Y–Z is blocked because Y is observed. The path X–W–Z goes through the collider W, which is unobserved, so it is also blocked. **Yes.**
- Is X ⊥ Z given {Y, W}? Observing W opens the collider, so **no**.

---

## 7.9 PYQ-pattern practice questions

**Q1 (MCQ).** Which search strategy is complete and optimal (with unit step costs) and uses O(bd) memory?
(A) BFS (B) DFS (C) IDS (D) greedy best-first

**Q2 (MSQ).** h₁ and h₂ are both admissible. Which of these are guaranteed to be admissible?
(A) max(h₁, h₂) (B) h₁ + h₂ (C) (h₁ + h₂)/2 (D) min(h₁, h₂)

**Q3 (NAT).** How many distinct Boolean functions are there of 3 variables?

**Q4 (MCQ).** Which of these is equivalent to ¬∀x (P(x) → Q(x))?
(A) ∀x (P(x) ∧ ¬Q(x)) (B) ∃x (P(x) ∧ ¬Q(x)) (C) ∃x (¬P(x) → Q(x)) (D) ∀x (¬P(x) ∨ Q(x))

**Q5 (NAT).** In a Bayesian network, a Boolean node has 3 Boolean parents. How many independent parameters does its CPT need?

**Q6 (MCQ).** In the v-structure A → C ← B, with nothing observed, A and B are
(A) dependent (B) independent (C) conditionally independent given C (D) cannot say

**Q7 (NAT).** A MIN node has the leaf children 7, 3, 9, and its parent MAX node already has α = 5. After the first leaf (7) and the second leaf (3), how many leaves of this MIN node are pruned?

**Q8 (MSQ).** Which sampling methods never discard samples?
(A) rejection sampling (B) likelihood weighting (C) Gibbs sampling (D) prior sampling used to estimate a conditional probability

**Q9 (MCQ).** Which of these is a tautology?
(A) p → (p ∧ q) (B) (p ∧ q) → p (C) p ∨ q → p (D) (p → q) → (q → p)

**Q10 (NAT).** P(A) = 0.5, P(B | A) = 0.6 and P(B | ¬A) = 0.2. Find P(A | B).

**Q11 (MCQ).** A\* with a consistent heuristic in graph search is
(A) complete but not optimal (B) optimal (C) not complete (D) the same as greedy search

**Q12 (NAT).** Uniform-cost search runs on the edges S→A (2), S→B (5), A→B (1), B→G (2), A→G (6). Find the cost of the path it returns.

---

### Answer key with solutions

1. **(C).**
2. **(A), (C), (D).** h₁ + h₂ may overestimate.
3. **256.** 2^{2³}.
4. **(B).**
5. **8.** 2³.
6. **(B).** The path is blocked at the unobserved collider.
7. **1.** After 3 the MIN value is ≤ 3 < α = 5, so the remaining leaf 9 is pruned.
8. **(B), (C).**
9. **(B).**
10. **0.75.** 0.3/(0.3 + 0.1).
11. **(B).**
12. **5.** The best path is S → A → B → G, with cost 2 + 1 + 2 = 5. The alternatives cost 8 (S → A → G) and 7 (S → B → G).
