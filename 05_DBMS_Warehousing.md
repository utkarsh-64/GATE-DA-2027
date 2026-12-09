# Section 5 — Database Management & Data Warehousing

---

## 5.1 ER model

- **Entity:** a real-world object. **Entity set:** a collection of entities of the same type.
- **Attributes:**
  - Simple or composite (for example, name = first + last)
  - Single-valued or **multivalued** (for example, phone numbers; drawn as a double ellipse)
  - Stored or **derived** (for example, age derived from date of birth; drawn as a dashed ellipse)
  - Key attribute (underlined)
- **Relationship:** an association between entities. Its **degree** is the number of entity sets it involves (unary, binary, ternary).
- **Cardinality ratio:** 1:1, 1:N, M:N.
- **Participation:** **total** (double line, every entity must take part) or partial.
- **Weak entity** (double rectangle): it has no key of its own and is identified through its **owner** via an identifying relationship (double diamond). It always has total participation. Its key is the owner's key plus its partial key (discriminator).
- **Specialisation and generalisation** (ISA hierarchies).

**ER → relational mapping (how many tables do you need?):**
| Construct | Tables |
|---|---|
| Strong entity | 1 table |
| Weak entity | 1 table, whose primary key is the owner's PK + the partial key |
| 1:1 relationship | Merge into either side by adding an FK to the side with **total** participation. If both sides are total, everything can go into **one table** |
| 1:N relationship | Add the FK on the **N side**. No separate table is needed |
| M:N relationship | A **separate table**, whose PK = PK₁ + PK₂ |
| Multivalued attribute | A separate table (entity PK, attribute value) |
| n-ary relationship | A separate table |

Example: E1 —(M:N)— E2 needs a **minimum of 3 tables**. E1 —(1:N)— E2 needs **2 tables**.

---

## 5.2 Relational model and keys

- A **relation** is a set of tuples. It has no duplicate tuples, and the order of tuples does not matter. The **degree** is the number of attributes and the **cardinality** is the number of tuples.
- **Super key:** any set of attributes that uniquely identifies a tuple.
- **Candidate key:** a *minimal* super key.
- **Primary key:** the candidate key chosen to identify tuples. It cannot be NULL.
- **Foreign key:** a set of attributes that refers to the PK (or a unique key) of another relation.
- **Prime attribute:** an attribute that belongs to some candidate key.
- If R has n attributes and A is a candidate key on its own, the number of super keys containing A is 2^{n−1}.

**Integrity constraints:**
- **Domain constraint:** every value must come from the attribute's domain.
- **Entity integrity:** the PK cannot be NULL.
- **Referential integrity:** an FK value must match an existing PK value, or be NULL.
  - When a referenced tuple is deleted or updated, the options are `ON DELETE CASCADE`, `SET NULL`, `SET DEFAULT`, and `RESTRICT`/`NO ACTION`.
- **Key (uniqueness) constraint**, `NOT NULL`, `CHECK`, and general assertions.

---

## 5.3 Relational algebra

| Operation | Symbol | Notes |
|---|---|---|
| Select | σ_cond(R) | picks rows. It is commutative: σ_a(σ_b R) = σ_b(σ_a R) |
| Project | π_attrs(R) | picks columns and **removes duplicates** |
| Union / Intersection / Difference | ∪ ∩ − | the relations must be union-compatible |
| Cartesian product | R × S | gives \|R\|·\|S\| tuples |
| Rename | ρ | |
| Natural join | R ⋈ S | equality on the common attributes, which are kept once |
| Theta join | R ⋈_θ S | σ_θ(R × S) |
| Left/right/full outer join | ⟕ ⟖ ⟗ | non-matching tuples are kept and padded with NULLs |
| Division | R ÷ S | the "**for all**" queries |

- The basic (complete) set of operators is {σ, π, ∪, −, ×, ρ}. Intersection can be derived: R ∩ S = R − (R − S).
- **Division:** R(A, B) ÷ S(B) gives the A-values that are paired with **every** B in S.
  R ÷ S = π_A(R) − π_A( (π_A(R) × S) − R )
- **Join sizes:**
  - If R and S have no common attributes, R ⋈ S = R × S.
  - If the common attribute is a key of S and a foreign key in R (not null), then |R ⋈ S| = |R|.
  - In general, 0 ≤ |R ⋈ S| ≤ |R|·|S|.

---

## 5.4 Tuple relational calculus (TRC)

A query has the form {t | P(t)}. For example, "names of employees earning more than 50000":
  { t.name | t ∈ Emp ∧ t.salary > 50000 }

"Students enrolled in **all** courses":
  { s | s ∈ Student ∧ ∀c ( c ∈ Course → ∃e ( e ∈ Enrolled ∧ e.sid = s.sid ∧ e.cid = c.cid ) ) }

- **Safe expressions** are those whose results are guaranteed to be finite. {t | ¬(t ∈ R)} is **unsafe**.
- Safe TRC, safe domain relational calculus and basic relational algebra all have **the same expressive power** (relational completeness).
- Equivalences: ∀x P(x) ≡ ¬∃x ¬P(x), and (P → Q) ≡ (¬P ∨ Q).

---

## 5.5 SQL

```sql
SELECT [DISTINCT] cols, agg(...)
FROM   t1 JOIN t2 ON ...
WHERE  row_condition          -- applied before grouping, aggregates not allowed here
GROUP BY cols
HAVING group_condition        -- applied after grouping, can use aggregates
ORDER BY cols [ASC|DESC]
LIMIT  n;
```
**Logical order of evaluation:** FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.

**NULL semantics (very frequently tested):**
- Any comparison with NULL gives **UNKNOWN**. `NULL = NULL` is UNKNOWN. Use `IS NULL` instead.
- WHERE keeps only rows where the condition is **TRUE**.
- Three-valued logic: TRUE AND UNKNOWN = UNKNOWN, FALSE AND UNKNOWN = FALSE, TRUE OR UNKNOWN = TRUE.
- Aggregates **ignore NULLs**, except `COUNT(*)`. AVG = SUM/COUNT(col) over the non-null values.
- `x NOT IN (subquery that contains a NULL)` → **no rows** are returned.
- GROUP BY puts all NULLs into one group.

**Subqueries:**
- `IN` and `NOT IN`; `EXISTS` and `NOT EXISTS` (a correlated subquery is evaluated once per outer row)
- `> ALL(...)` means greater than the max. `> ANY(...)` means greater than the min.
- `> ALL(empty set)` is TRUE. `> ANY(empty set)` is FALSE.
- Set operations: `UNION` removes duplicates, `UNION ALL` keeps them; also `INTERSECT` and `EXCEPT`.
- Views, `CREATE TABLE`, `PRIMARY KEY`, `FOREIGN KEY ... REFERENCES`, `CHECK`, `UNIQUE`.

**SQL data types:** INT, SMALLINT, BIGINT, DECIMAL(p,s)/NUMERIC, FLOAT/REAL, CHAR(n) (fixed length), VARCHAR(n) (variable length), TEXT, DATE, TIME, TIMESTAMP, BOOLEAN, BLOB/CLOB.

**"Second highest salary":**
```sql
SELECT MAX(salary) FROM Emp WHERE salary < (SELECT MAX(salary) FROM Emp);
```

---

## 5.6 Functional dependencies and normalisation

**FD:** X → Y means that any two tuples that agree on X also agree on Y.

**Armstrong's axioms:** reflexivity (Y ⊆ X ⇒ X → Y), augmentation (X → Y ⇒ XZ → YZ), transitivity. The derived rules are union, decomposition and pseudo-transitivity.

**Attribute closure X⁺:** start with X and keep adding the right-hand side of any FD whose left-hand side is already contained in the set. X is a super key if and only if X⁺ contains every attribute.

**Finding the candidate keys:**
1. Attributes that **never appear on any right-hand side** must be in **every** key.
2. Attributes that appear only on right-hand sides are in **no** key.
3. Try the core set of attributes from step 1 first, then extend it.

**Minimal (canonical) cover:**
1. Split every right-hand side into single attributes.
2. Remove extraneous attributes from the left-hand sides.
3. Remove redundant FDs.

**Normal forms:**
| NF | Condition |
|---|---|
| 1NF | every attribute value is atomic |
| 2NF | 1NF, and **no partial dependency**: no non-prime attribute depends on a proper subset of a candidate key |
| 3NF | for every non-trivial X → A: **X is a super key OR A is prime** |
| BCNF | for every non-trivial X → A: **X is a super key** |

- BCNF ⇒ 3NF ⇒ 2NF ⇒ 1NF.
- A relation with **only two attributes is always in BCNF**.
- If every candidate key is a single attribute, the relation is automatically in 2NF.
- If every attribute is prime, the relation is automatically in 3NF.

**Decomposition properties:**
- **Lossless join:** R into R₁ and R₂ is lossless if and only if (R₁ ∩ R₂) → R₁ or (R₁ ∩ R₂) → R₂ holds, meaning the common attributes form a key of one side.
- **Dependency preserving:** (F₁ ∪ F₂)⁺ = F⁺.
- **3NF synthesis** always achieves **both** lossless join and dependency preservation. **BCNF** always achieves a lossless join but may **lose dependencies**.

---

## 5.7 File organisation and indexing

- **Blocking factor:** bfr = ⌊block size / record size⌋ (for unspanned records). The number of blocks is ⌈r / bfr⌉.
- **File organisations:**
  - Heap (unordered): insertion is O(1); search is a linear scan, b/2 blocks on average.
  - Sorted/sequential: binary search takes ⌈log₂ b⌉ block accesses.
  - Hashed: about 1 block access for an equality search. Not good for range queries.
- **Kinds of index:**
  - **Primary index:** on the ordering **key** field. It is **sparse**, with one entry per **block**.
  - **Clustering index:** on an ordering **non-key** field. One entry per distinct value.
  - **Secondary index:** on a non-ordering field. It is **dense**, with one entry per record (or per value, with indirection).
  - **Dense** indexes have an entry for every search-key value or record. **Sparse** indexes have entries for only some of them.
  - A file can have at most **one** primary or clustering index, but many secondary indexes.
- **Multilevel index:** the fan-out is fo = index bfr. The number of levels is ⌈log_fo(number of first-level entries)⌉. A search costs (levels + 1) block accesses.
- **B-tree / B⁺-tree:**
  - B⁺-trees store the data pointers only in the leaves. The leaves are linked, which makes range queries efficient. All leaves are at the same depth.
  - **Order of an internal node of a B⁺-tree:** p·P_block + (p − 1)·K ≤ B, where K is the key size and P_block the block-pointer size.
  - **Order of a leaf:** q·(K + P_record) + P_block ≤ B.
  - Each node except the root is at least half full.

---

## 5.8 Data preprocessing and transformation

**Data (attribute) types:**
- **Nominal:** categories with no order (colour)
- **Binary:** symmetric or asymmetric
- **Ordinal:** ordered categories (low/medium/high)
- **Numeric interval:** no true zero (°C)
- **Numeric ratio:** has a true zero (kg, income)
- Discrete vs continuous

**Normalisation (scaling):**
| Method | Formula |
|---|---|
| Min–max to [new_min, new_max] | v′ = (v − min)/(max − min) · (new_max − new_min) + new_min |
| z-score | v′ = (v − μ)/σ |
| Decimal scaling | v′ = v / 10^j, where j is the smallest integer with max\|v′\| < 1 |

**Discretisation and binning:**
- **Equal-width** bins have width (max − min)/k. Outliers distort them.
- **Equal-frequency (equal-depth)** bins each hold the same number of points.
- Smoothing replaces each value by the bin mean, the bin median, or the **nearest bin boundary**.
- Other discretisation methods: histogram analysis, clustering-based, entropy-based (supervised), and concept-hierarchy generation.

**Sampling:**
- **SRSWOR / SRSWR:** simple random sampling without / with replacement
- **Stratified:** sample from each stratum. Good for skewed classes.
- **Cluster:** pick whole groups at random.
- **Systematic:** take every k-th item.

**Data reduction and compression:**
- Dimensionality reduction: PCA, wavelet transforms, attribute subset selection
- Numerosity reduction: regression models, histograms, clustering, sampling
- **Lossless compression** (for example run-length or Huffman coding) can be reversed exactly. **Lossy** compression (for example PCA or wavelet truncation) loses some information.

---

## 5.9 Data warehousing

**OLTP vs OLAP:**
| | OLTP | OLAP |
|---|---|---|
| Purpose | day-to-day transactions | analysis and decision support |
| Data | current, detailed | historical, summarised |
| Design | normalised ER | star or snowflake schema |
| Queries | short reads/writes | complex aggregations, mostly reads |

**Data warehouse** (Inmon's definition): **subject-oriented, integrated, time-variant, non-volatile.**
Data is loaded through ETL (Extract → Transform → Load). A **data mart** is a subset for one department.

**Multidimensional models and schemas:**
- **Fact table:** holds the numeric **measures** (for example sales_amount) and foreign keys to the dimensions. It is large.
- **Dimension tables:** hold descriptive attributes (time, item, location, …).
- **Star schema:** one fact table with **denormalised** dimension tables. It needs few joins and is fast.
- **Snowflake schema:** the dimension tables are **normalised** into further tables. It has less redundancy but needs more joins.
- **Fact constellation (galaxy):** several fact tables share dimension tables.

**Data cube and OLAP operations:**
- **Roll-up (drill-up):** aggregate by climbing a concept hierarchy (city → country) or by dropping a dimension.
- **Drill-down:** the reverse (quarter → month), or adding a dimension.
- **Slice:** select on **one** dimension (time = Q1). The result is a sub-cube.
- **Dice:** select on **two or more** dimensions.
- **Pivot (rotate):** reorient the axes of the cube.

**Number of cuboids:**
- With n dimensions and no hierarchies: **2ⁿ** (including the apex cuboid "all" and the base cuboid).
- If dimension i has a hierarchy of Lᵢ levels (not counting "all"): **Π (Lᵢ + 1)**.

**Concept hierarchies:**
- Schema hierarchy: street < city < state < country
- Set-grouping hierarchy: price ranges
- A total order (a chain) or a partial order (a lattice), for example day < {month, week} < year

**Kinds of measure (by how they can be computed):**
| Type | Definition | Examples |
|---|---|---|
| **Distributive** | can be computed from partition results with the same function | count, sum, min, max |
| **Algebraic** | can be computed from a bounded number of distributive measures | avg = sum/count, std dev, min_N, centre of mass |
| **Holistic** | no constant-size summary works | median, mode, rank, quantiles |

---

## 5.10 Worked examples

**Example 1 (candidate keys and normal form).** R(A, B, C, D) with F = {AB → C, C → D, D → A}.
*Solution.*
- B never appears on a right-hand side, so it is in every key.
- B⁺ = {B}, which is not enough.
- AB⁺ = {A, B, C, D} ✓. BC⁺ = {B, C, D, A} ✓. BD⁺ = {B, D, A, C} ✓.

The **candidate keys are AB, BC and BD**. Every attribute is prime, so R is in **3NF**. But C → D and D → A have left-hand sides that are not super keys, so R is **not in BCNF**.

---

**Example 2 (highest normal form).** R(A, B, C, D) with F = {AB → C, B → D}.
*Solution.* The key is AB. B → D is a partial dependency of the non-prime attribute D on part of the key, so R is **only in 1NF**.
Decomposing into R₁(A, B, C) and R₂(B, D) gives two BCNF relations, and the decomposition is lossless because B is the key of R₂.

---

**Example 3 (lossless test).** R(A, B, C, D) with F = {A → B, C → D}, decomposed into R₁(A, B) and R₂(C, D).
*Solution.* R₁ ∩ R₂ = ∅, so the decomposition is **lossy**.
The decomposition {R₁(A, B), R₂(A, C, D)} is lossless, because A → B makes A a key of R₁.

---

**Example 4 (SQL with NULLs).** T(x) contains the values 1, 2, NULL, 2.
- `COUNT(*)` = **4**, `COUNT(x)` = **3**, `COUNT(DISTINCT x)` = **2**
- `SUM(x)` = 5, `AVG(x)` = 5/3 ≈ **1.667** (not 5/4)
- `SELECT * FROM T WHERE x <> 2` → only **1**. The NULL row is excluded.
- `SELECT 5 WHERE 3 NOT IN (SELECT x FROM T)` → **empty**, because `3 <> NULL` is UNKNOWN.

---

**Example 5 (GROUP BY / HAVING).** Emp(name, dept, sal): (a, D1, 100), (b, D1, 200), (c, D2, 300), (d, D2, 100), (e, D3, 50).
```sql
SELECT dept, AVG(sal) FROM Emp WHERE sal > 60 GROUP BY dept HAVING COUNT(*) >= 2;
```
*Solution.* The WHERE clause removes e. The groups are D1 = {100, 200} with average 150, and D2 = {300, 100} with average 200. **The output is (D1, 150), (D2, 200).**

---

**Example 6 (division).** Find the students enrolled in all courses.
**π_{sid,cid}(Enrolled) ÷ π_{cid}(Course).**
In SQL this is written as a double `NOT EXISTS`: "there is no course that the student is not enrolled in".

---

**Example 7 (B⁺-tree order).** The block size is 1024 B, keys are 10 B, block pointers are 8 B and record pointers are 8 B.
*Solution.*
- Internal nodes: 8p + 10(p − 1) ≤ 1024, so 18p ≤ 1034 and **p = 57**.
- Leaves: 18q + 8 ≤ 1024, so 18q ≤ 1016 and **q = 56**.

---

**Example 8 (index block accesses).** There are 30,000 records of 100 B each. The block size is 1024 B. The primary-index entries are 15 B (9 B key + 6 B pointer).
*Solution.*
- Data: bfr = 10, so there are 3000 blocks. Binary search on the data file takes ⌈log₂ 3000⌉ = **12** block accesses.
- Index: bfr = ⌊1024/15⌋ = 68, and there are 3000 entries (sparse, one per block), so the index has ⌈3000/68⌉ = 45 blocks.
- A binary search on the index takes ⌈log₂ 45⌉ = 6 accesses, plus 1 for the data block, which is **7** in total.
- With a multilevel index: level 1 has 45 blocks, and level 2 has ⌈45/68⌉ = 1 block. That makes 2 levels, so 2 + 1 = **3** accesses.

---

**Example 9 (normalisation).** Income ranges over [12000, 98000] with mean 54000 and standard deviation 16000. Normalise v = 73600.
*Solution.*
- Min–max to [0, 1]: 61600/86000 = **0.716**
- z-score: 19600/16000 = **1.225**
- Decimal scaling: the maximum is 98000, so j = 5 and v′ = **0.736**

---

**Example 10 (binning).** The data is 4, 8, 15, 21, 21, 24, 25, 28, 34. Use 3 equal-frequency bins.
*Solution.* The bins are [4, 8, 15], [21, 21, 24] and [25, 28, 34].
- Smoothing by bin means gives 9, 9, 9 | 22, 22, 22 | 29, 29, 29.
- Smoothing by bin boundaries gives 4, 4, 15 | 21, 21, 24 | 25, 25, 34. (8 is closer to 4 than to 15, and 28 is closer to 25 than to 34.)

Equal-width with k = 3 gives width (34 − 4)/3 = 10, so the bins are [4, 14), [14, 24), [24, 34].

---

**Example 11 (cuboids).** A cube has the dimensions time (day < month < quarter < year, 4 levels), item (item < brand < type, 3 levels) and location (city < country, 2 levels).
*Solution.* (4 + 1)(3 + 1)(2 + 1) = **60 cuboids**. Without hierarchies there would be 2³ = 8.

---

**Example 12 (OLAP operations).**
- "Sales by country instead of by city" → **roll-up**
- "Show only Q1 2026" → **slice**
- "Q1–Q2, for the cities Chennai and Delhi, for the items TV and phone" → **dice**

---

**Example 13 (minimum number of tables).** Student(sid) —M:N— Course(cid). Also, Teacher(tid) —1:N— Student: each teacher advises many students, and each student has one advisor.
*Solution.* Student, Course and Teacher each get a table, and Enrolled (M:N) gets its own table. The advisor relationship becomes an FK in Student. That gives **4 tables**.

---

## 5.11 PYQ-pattern practice questions

**Q1 (NAT).** R(A, B, C, D, E) with F = {A → B, B → C, C → D, D → E}. Find the number of candidate keys.

**Q2 (MCQ).** R(A, B, C) with F = {A → B, B → C}. The highest normal form of R is
(A) 1NF (B) 2NF (C) 3NF (D) BCNF

**Q3 (NAT).** R has 100 tuples and S has 40 tuples. R(a, b) and S(b, c), where b is the PK of S and a non-null FK in R. Find |R ⋈ S|.

**Q4 (MSQ).** Which of these are holistic measures?
(A) sum (B) median (C) average (D) mode

**Q5 (NAT).** Emp(sal) contains 10, 20, NULL, 30, NULL. Find the result of `SELECT COUNT(*) - COUNT(sal) FROM Emp`.

**Q6 (MCQ).** A star schema differs from a snowflake schema in that a star schema's dimension tables are
(A) normalised (B) denormalised (C) absent (D) fact tables

**Q7 (NAT).** A data cube has 5 dimensions and no hierarchies. Find the number of cuboids.

**Q8 (MCQ).** Which decomposition is always possible to make both lossless and dependency preserving?
(A) BCNF (B) 3NF (C) 4NF (D) none of these

**Q9 (NAT).** The B⁺-tree internal-node order, with a 512 B block, 8 B keys and 4 B block pointers.

**Q10 (MCQ).** "Find suppliers who supply every part" is best expressed using
(A) union (B) division (C) outer join (D) projection only

**Q11 (NAT).** Min–max normalise 600 from the range [200, 1000] to the range [−1, 1].

**Q12 (MCQ).** What does this return when R(x) = {1, 2, 3} and S(y) = {} (empty)?
```sql
SELECT x FROM R WHERE x > ALL (SELECT y FROM S);
```
(A) empty (B) {3} (C) {1, 2, 3} (D) error

---

### Answer key with solutions

1. **1.** The key is A, because A⁺ = ABCDE, and A is needed because it never appears on a right-hand side.
2. **(B).** The key is A, so there is no partial dependency. But B → C is transitive and C is non-prime, so R is not in 3NF.
3. **100.** Every tuple of R matches exactly one tuple of S.
4. **(B), (D).**
5. **2.**
6. **(B).**
7. **32.**
8. **(B).**
9. **43.** 4p + 8(p − 1) ≤ 512, so 12p ≤ 520 and p = 43.
10. **(B).**
11. **0.** (600 − 200)/800 · 2 − 1 = 0.
12. **(C).** `> ALL` over an empty set is TRUE.
