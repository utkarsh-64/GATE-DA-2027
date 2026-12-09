# Section 4 — Programming (Python), Data Structures & Algorithms

---

## 4.1 Python essentials that GATE tests

### Data types and mutability
| Mutable | Immutable |
|---|---|
| list, dict, set, bytearray | int, float, bool, str, tuple, frozenset, bytes |

- **Assignment does not copy. It creates an alias.** After `b = a`, if `a` is a list then both names point to the same object.
- `a += [4]` mutates the list **in place**, so every alias sees the change. `a = a + [4]` creates a **new** list.
- `copy.copy` makes a shallow copy (the nested objects are shared). `copy.deepcopy` copies everything recursively.
- `is` checks identity (same object). `==` checks equality of values.
- **A mutable default argument is created only once**, when the function is defined (see Example 1).

### Operators and built-ins
- `7 // 2 = 3`, `-7 // 2 = -4` (floor division), `7 % 3 = 1`, `-7 % 3 = 2` (the result takes the sign of the divisor), `2 ** 3 ** 2 = 2 ** 9 = 512` (`**` is right-associative), `7 / 2 = 3.5`
- `and` / `or` return **one of their operands**, not a bool. `0 or 5` → `5`, `3 and 0` → `0`, `[] or 'x'` → `'x'`.
- Falsy values: `0, 0.0, '', [], {}, (), set(), None, False`
- Slicing: `s[start:stop:step]`. The stop index is excluded. With a negative step the slice goes backwards. `s[::-1]` reverses the sequence.
- `range(1, 10, 3)` → 1, 4, 7
- `list.sort()` sorts in place and returns `None`. `sorted(x)` returns a new list. Both are **stable** (Timsort).
- `dict` keeps insertion order (Python 3.7+). Keys must be hashable.
- `set` has no order and removes duplicates.
- Comprehensions: `[x*x for x in range(5) if x % 2]` → `[1, 9]`
- Generators (`yield`) produce values lazily. A generator can be iterated **only once**.
- `zip` stops at the shortest input. `enumerate` gives (index, value) pairs.
- **Scope (LEGB):** Local → Enclosing → Global → Built-in. Assigning to a name inside a function makes it local unless you declare it `global` or `nonlocal`. Reading the name before that assignment raises `UnboundLocalError`.
- **Closures in loops capture variables late.** `[lambda: i for i in range(3)]` → calling each lambda gives `2, 2, 2`.
- String methods return **new** strings, because strings are immutable. `"abc".upper()` does not change the original.
- `print(*[1,2,3], sep='-')` → `1-2-3`

### Recursion
- Every recursive call adds a stack frame. The default recursion limit is about 1000.
- Count the calls with a recurrence. For naive Fibonacci, C(n) = 1 + C(n−1) + C(n−2).

---

## 4.2 Complexity basics

Order of growth: O(1) < O(log n) < O(√n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!) < O(nⁿ)

**Master theorem.** For T(n) = aT(n/b) + Θ(n^k):
- If k < log_b a → Θ(n^{log_b a})
- If k = log_b a → Θ(n^k log n)
- If k > log_b a → Θ(n^k)

| Recurrence | Solution | Example algorithm |
|---|---|---|
| T(n) = T(n/2) + 1 | Θ(log n) | binary search |
| T(n) = 2T(n/2) + n | Θ(n log n) | merge sort |
| T(n) = T(n−1) + n | Θ(n²) | quicksort, worst case |
| T(n) = T(n−1) + 1 | Θ(n) | linear recursion |
| T(n) = 2T(n−1) + 1 | Θ(2ⁿ) | Tower of Hanoi (2ⁿ − 1 moves) |
| T(n) = 2T(n/2) + 1 | Θ(n) | tree traversal |

---

## 4.3 Stacks

LIFO. push, pop and peek are all O(1). In Python you can use `list.append` and `list.pop()`.

**Applications:**
- Function calls and recursion
- Checking balanced parentheses
- Undo
- **Infix → postfix conversion**
- **Evaluating postfix expressions**
- DFS

**Infix → postfix algorithm.** Scan left to right.
- An operand goes straight to the output.
- `(` is pushed.
- When you see `)`, pop operators to the output until you reach `(`.
- When you see an operator, first pop every operator on the stack with **higher precedence, or equal precedence if the operator is left-associative**, then push the new one.
- Precedence: `^` (right-associative) > `* /` > `+ -`.

**Evaluating postfix.** Push operands. When you see an operator, pop b, then pop a, and push (a op b). The order matters for − and /.

**Stack permutations.** If 1..n are pushed in order and popped at arbitrary times, the number of possible output orders is the Catalan number Cₙ = C(2n,n)/(n+1): 1, 1, 2, 5, 14, 42, …
A sequence is **impossible** if it contains the pattern "3 … 1 … 2". For n = 3, the order 3, 1, 2 cannot be produced.

---

## 4.4 Queues

FIFO. enqueue and dequeue are O(1). In Python use `collections.deque`, because `list.pop(0)` is O(n).

- **Circular queue** (array of size n): rear = (rear + 1) % n.
  - One convention: empty when front == rear, and full when (rear + 1) % n == front. With this convention the queue holds at most n − 1 items.
- **Deque:** insert and delete at both ends.
- **Priority queue:** usually implemented with a **binary heap**. Insert and extract-min are O(log n), and building a heap from n items is O(n).
- **Queue from two stacks:** amortised O(1) per operation.
- **Stack from two queues:** one operation becomes O(n).

---

## 4.5 Linked lists

| Operation | Singly linked list | Array |
|---|---|---|
| Access k-th element | O(n) | O(1) |
| Insert/delete at head | O(1) | O(n) |
| Insert at tail | O(n), or O(1) if you keep a tail pointer | O(1) amortised |
| Delete a given node (with a pointer to it) | O(n) singly, because you need the previous node; O(1) doubly | — |
| Search | O(n) | O(n), or O(log n) if sorted |

Standard techniques:
- **Reversing a list:** iterate with three pointers (prev, curr, next).
- **Finding the middle, or detecting a cycle (Floyd's algorithm):** use a slow pointer that moves 1 step and a fast pointer that moves 2 steps.
- **Merging two sorted lists:** O(m + n).
- Binary search on a linked list is **not** efficient.

---

## 4.6 Trees

**Binary tree facts.** Here height h counts edges, so a single node has height 0.
- The maximum number of nodes is 2^{h+1} − 1. The minimum height for n nodes is ⌈log₂(n+1)⌉ − 1.
- **n₀ = n₂ + 1**: the number of leaves is one more than the number of nodes with two children.
- A tree with n nodes has n − 1 edges.
- A full binary tree with i internal nodes has i + 1 leaves.
- The number of structurally different binary trees with n nodes is the Catalan number Cₙ.

**Traversals:**
- Preorder: Root, Left, Right
- Inorder: Left, Root, Right
- Postorder: Left, Right, Root
- Level order: BFS with a queue

A binary tree is uniquely determined by its **inorder together with its preorder or postorder**. Preorder plus postorder is **not** enough unless the tree is full.

**Binary search tree (BST):**
- The inorder traversal is sorted.
- Search, insert and delete are O(h): O(log n) when balanced and O(n) when skewed, for example when the keys are inserted in sorted order.
- To delete a node with two children, replace it with its **inorder successor** (the minimum of the right subtree) or its predecessor.
- The number of BSTs on n distinct keys is Cₙ.
- AVL trees keep balance factors in {−1, 0, 1} by doing rotations. Their height is O(log n).

**Binary heap:**
- A complete binary tree stored in an array. For 0-indexed storage, the children of i are at 2i+1 and 2i+2, and the parent is at ⌊(i−1)/2⌋.
- In a min-heap, every parent is ≤ its children.
- Heapsort is O(n log n), in place and not stable.

---

## 4.7 Hash tables

The hash function h(k) maps a key to a slot. The **load factor** is α = n/m.
- **Chaining:** each slot holds a linked list. An unsuccessful search costs Θ(1 + α) on average.
- **Open addressing** (requires α < 1):
  - Linear probing: h(k, i) = (h(k) + i) mod m. Suffers from primary clustering.
  - Quadratic probing: h(k) + c₁i + c₂i². Suffers from secondary clustering.
  - Double hashing: h₁(k) + i·h₂(k). The best of the three.
  - Expected probes for an unsuccessful search, assuming uniform hashing: about 1/(1 − α).
- In Python, `dict` and `set` are hash tables. Lookup, insert and delete are O(1) on average and O(n) in the worst case.

---

## 4.8 Searching

| Algorithm | Requirement | Best | Average/Worst |
|---|---|---|---|
| Linear search | none | O(1) | O(n). On average (n+1)/2 comparisons for a successful search |
| Binary search | sorted array | O(1) | O(log n). At most ⌊log₂ n⌋ + 1 comparisons |

```python
def binary_search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        elif a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1
```

---

## 4.9 Sorting

| Algorithm | Best | Average | Worst | Space | Stable | In place |
|---|---|---|---|---|---|---|
| Selection | n² | n² | n² | O(1) | No | Yes |
| Bubble (with early-exit flag) | **n** | n² | n² | O(1) | Yes | Yes |
| Insertion | **n** | n² | n² | O(1) | Yes | Yes |
| Merge sort | n log n | n log n | n log n | O(n) | Yes | No |
| Quick sort | n log n | n log n | **n²** | O(log n) stack | No | Yes |
| Heap sort | n log n | n log n | n log n | O(1) | No | Yes |

**Key counts (frequently tested):**
- **Selection sort:** always n(n−1)/2 comparisons and **at most n − 1 swaps**. It does the **fewest swaps** of these algorithms, which is why it is useful when writes are expensive.
- **Bubble sort:** after pass i, the i largest elements are in their final positions. The number of swaps equals the **number of inversions**.
- **Insertion sort:** the number of shifts equals the **number of inversions**, and the running time is O(n + inversions). It is the best choice for nearly sorted data. The worst case (reverse-sorted input) has n(n−1)/2 inversions.
- **Merge sort:** merging lists of sizes m and n takes at most m + n − 1 comparisons and at least min(m, n). Total comparisons are Θ(n log n).
- **Quicksort:** the worst case happens when the pivot is always the smallest or largest element, for example on sorted input with the first or last element as pivot. The recurrence is then T(n) = T(n−1) + n. A random pivot gives expected O(n log n).
- **Any comparison sort** needs Ω(n log n) comparisons in the worst case.

```python
def insertion_sort(a):
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j+1] = a[j]; j -= 1
        a[j+1] = key

def partition(a, lo, hi):          # Lomuto scheme, pivot = last element
    p, i = a[hi], lo - 1
    for j in range(lo, hi):
        if a[j] <= p:
            i += 1; a[i], a[j] = a[j], a[i]
    a[i+1], a[hi] = a[hi], a[i+1]
    return i + 1
```

---

## 4.10 Graph theory basics

- **Handshake lemma:** Σ deg(v) = 2|E|. So the number of odd-degree vertices is always even.
- A simple undirected graph has at most n(n−1)/2 edges. Kₙ has exactly n(n−1)/2 edges.
- **Tree:** connected and acyclic, with n − 1 edges. Any two vertices have exactly one path between them.
- A forest with k components has n − k edges.
- **Bipartite** if and only if there is **no odd cycle**, which is the same as being 2-colourable. K_{m,n} has mn edges.
- **Euler circuit** exists if and only if the graph is connected and every vertex has even degree. An **Euler path** exists if and only if exactly 0 or 2 vertices have odd degree.
- The number of labelled spanning trees of Kₙ is n^{n−2} (Cayley's formula).
- **Representations:**
  - Adjacency matrix: O(V²) space, O(1) to check whether an edge exists.
  - Adjacency list: O(V + E) space. Better for sparse graphs.
- A **DAG** (directed acyclic graph) always has a topological order.

---

## 4.11 Graph traversals

**BFS** (uses a queue): O(V + E) with adjacency lists, O(V²) with a matrix.
- It visits vertices level by level.
- It finds **shortest paths (fewest edges) in an unweighted graph**.
- In an undirected graph, the BFS tree has no forward edges. Non-tree edges join vertices on the same level or on adjacent levels.

**DFS** (uses a stack or recursion): O(V + E).
- Each vertex gets a discovery time and a finish time.
- **Edge types:** tree, back, forward and cross edges. A **back edge exists if and only if the graph has a cycle.** An undirected DFS has only tree edges and back edges.
- Applications:
  - Topological sort: sort the vertices by decreasing finish time.
  - Connected components and strongly connected components (Kosaraju's algorithm)
  - Detecting cycles
  - Finding articulation points

```python
from collections import deque
def bfs(g, s):
    seen, order, q = {s}, [], deque([s])
    while q:
        u = q.popleft(); order.append(u)
        for v in g[u]:
            if v not in seen:
                seen.add(v); q.append(v)
    return order
```

---

## 4.12 Shortest paths

| Algorithm | Handles | Time |
|---|---|---|
| BFS | unweighted graphs | O(V + E) |
| Dijkstra | **non-negative** edge weights | O((V + E) log V) with a binary heap, O(V²) with an array |
| Bellman–Ford | negative edges, and detects negative cycles | O(VE). It runs V − 1 relaxation rounds |
| Floyd–Warshall | all pairs, negative edges allowed (no negative cycles) | O(V³) |
| DAG shortest path | any weights, on a DAG | O(V + E): relax in topological order |

**Relaxation:** if d[u] + w(u, v) < d[v], then set d[v] = d[u] + w(u, v) and parent[v] = u.

**Dijkstra** is greedy. It repeatedly finalises the unvisited vertex with the smallest distance. It **can give wrong answers when there are negative edges.**

---

## 4.13 Worked examples

**Example 1 (mutable default argument).**
```python
def f(x, l=[]):
    l.append(x)
    return l
print(f(1)); print(f(2)); print(f(3, []))
```
Output: `[1]`, `[1, 2]`, `[3]`. The default list is created once and shared between calls that don't pass `l`.

---

**Example 2 (aliasing).**
```python
a = [1, 2, 3]; b = a; b += [4]; c = a; c = c + [5]
print(a, b, c)
```
Output: `[1, 2, 3, 4] [1, 2, 3, 4] [1, 2, 3, 4, 5]`. The `+=` changes the shared list in place. The `c + [5]` creates a new list, so `a` is not affected.

---

**Example 3 (slicing).** `s = "GATEDA2027"`. What is `s[::-2]`?
The indices are 0:G 1:A 2:T 3:E 4:D 5:A 6:2 7:0 8:2 9:7. Starting from index 9 and stepping by −2 gives indices 9, 7, 5, 3, 1, which are **`"70AEA"`**.
Also, `s[2:6]` = `"TEDA"` and `s[-3:]` = `"027"`.

---

**Example 4 (recursion and counting calls).**
```python
def g(n):
    return 1 if n <= 1 else g(n-1) + g(n-2)
```
g(5) = 8, because g(0..5) = 1, 1, 2, 3, 5, 8.
The number of calls satisfies C(n) = 1 + C(n−1) + C(n−2) with C(0) = C(1) = 1. That gives C(2) = 3, C(3) = 5, C(4) = 9, **C(5) = 15**.

---

**Example 5 (late-binding closures and scope).**
```python
fs = [lambda: i*i for i in range(4)]
print([f() for f in fs])          # [9, 9, 9, 9]
x = 10
def h():
    print(x); x = 5
h()                                # UnboundLocalError
```

---

**Example 6 (evaluating postfix).** Evaluate `6 2 3 + - 3 8 2 / + *`.
The stack evolves as follows:
- 6, 2, 3 → `+` gives 5 → `-` gives 6 − 5 = 1
- push 3, 8, 2 → `/` gives 4 → `+` gives 3 + 4 = 7
- `*` gives 1 × 7 = **7**

---

**Example 7 (infix → postfix).** `A + B * C - D / E` → **`A B C * + D E / -`**.
`(A + B) * (C - D) ^ E ^ F` → **`A B + C D - E F ^ ^ *`**. Here `^` is right-associative, so the ^ operators are not popped when another ^ arrives.

---

**Example 8 (BST traversals).** Insert 50, 30, 70, 20, 40, 60, 80.
- Preorder: **50 30 20 40 70 60 80**
- Inorder: 20 30 40 50 60 70 80
- Postorder: **20 40 30 60 80 70 50**

If you delete 50 using the inorder successor, 60 becomes the root.

---

**Example 9 (rebuilding a tree).** Preorder: A B D E C F. Inorder: D B E A F C. Find the postorder.
*Solution.* The root is A. The left subtree has inorder {D B E} and the right subtree has inorder {F C}.
- On the left, B is the root, with D on its left and E on its right.
- On the right, C is the root (it comes next in the preorder), and F is its left child.

**Postorder: D E B F C A.**

---

**Example 10 (linear probing).** Insert 12, 18, 13, 2, 3, 23, 5, 15 into a table of size 10 with h(k) = k mod 10.
- 12 → 2
- 18 → 8
- 13 → 3
- 2 → 2 is taken, then 3 is taken, so **4**
- 3 → 3 and 4 are taken, so **5**
- 23 → 3, 4, 5 are taken, so **6**
- 5 → 5 and 6 are taken, so **7**
- 15 → 5, 6, 7, 8 are taken, so **9**

Final table: [_, _, 12, 13, 2, 3, 23, 5, 18, 15]

---

**Example 11 (inversions).** How many swaps (shifts) does insertion sort make on [5, 2, 4, 6, 1, 3]?
*Solution.* Count the inversions:
- 5 is greater than 2, 4, 1, 3 → 4
- 2 is greater than 1 → 1
- 4 is greater than 1, 3 → 2
- 6 is greater than 1, 3 → 2

Total = **9 shifts**. Bubble sort makes the same number of swaps.

---

**Example 12 (bubble sort passes).** Show [4, 3, 2, 1] after each pass.
- Pass 1: [3, 2, 1, 4]
- Pass 2: [2, 1, 3, 4]
- Pass 3: [1, 2, 3, 4]

There are 6 swaps in total, which is C(4, 2), the number of inversions.

---

**Example 13 (binary search).** What is the maximum number of comparisons for n = 1000?
*Solution.* ⌊log₂ 1000⌋ + 1 = 9 + 1 = **10**.

---

**Example 14 (Dijkstra).** The edges are A–B 4, A–C 1, C–B 2, B–D 1, C–D 5. Find the shortest distances from A.

| Step | Finalised vertex | d(A) | d(B) | d(C) | d(D) |
|---|---|---|---|---|---|
| init | – | 0 | ∞ | ∞ | ∞ |
| 1 | A | 0 | 4 | 1 | ∞ |
| 2 | C | 0 | min(4, 1+2) = 3 | 1 | 1+5 = 6 |
| 3 | B | 0 | 3 | 1 | min(6, 3+1) = 4 |
| 4 | D | 0 | 3 | 1 | 4 |

The vertices are finalised in the order **A, C, B, D**, and the shortest path to D is A → C → B → D with cost 4.

---

**Example 15 (BFS and DFS orders).** The adjacency lists are 1: [2, 3], 2: [4], 3: [4, 5], 4: [6], 5: [6], 6: [].
- BFS from 1: **1 2 3 4 5 6**
- DFS from 1 (recursive, visiting neighbours in list order): **1 2 4 6 3 5**

---

**Example 16 (quicksort partition).** Apply the Lomuto partition to [7, 2, 1, 6, 8, 5, 3, 4], using the pivot 4.
*Solution.* The elements ≤ 4 are 2, 1 and 3, and they are moved to the front in the order they appear. The array becomes [2, 1, 3, **4**, 8, 5, 7, 6], and the pivot ends at index 3.

---

## 4.14 PYQ-pattern practice questions

**Q1 (MCQ).** What does this print?
```python
x = [1, 2, 3]
y = x[:]
y.append(4)
print(len(x), len(y))
```
(A) 3 4 (B) 4 4 (C) 3 3 (D) error

**Q2 (NAT).** What does this print?
```python
def f(n):
    if n == 0: return 0
    return n % 10 + f(n // 10)
print(f(98765))
```

**Q3 (NAT).** Evaluate the postfix expression `5 3 2 * + 4 2 / -`.

**Q4 (MSQ).** Which of these sorting algorithms are stable in their standard implementation?
(A) Insertion (B) Selection (C) Merge (D) Quick

**Q5 (NAT).** The number of distinct output orders when 1, 2, 3, 4 are pushed in order onto a stack, with pops interleaved.

**Q6 (NAT).** The minimum height of a binary tree with 100 nodes (a single node has height 0).

**Q7 (MCQ).** The worst-case running time to find an element in a BST with n nodes is
(A) O(log n) (B) O(n) (C) O(n log n) (D) O(1)

**Q8 (NAT).** A binary tree has 20 leaves, and every internal node has exactly 2 children. Find the total number of nodes.

**Q9 (MCQ).** What does this print?
```python
d = {}
for w in "abracadabra":
    d[w] = d.get(w, 0) + 1
print(max(d, key=d.get), len(d))
```
(A) a 5 (B) b 5 (C) a 11 (D) r 4

**Q10 (NAT).** Merge sort is applied to an array of 8 elements. Find the maximum total number of comparisons.

**Q11 (MCQ).** Which algorithm finds the shortest paths from a source in a graph with negative edge weights but no negative cycles?
(A) Dijkstra (B) BFS (C) Bellman–Ford (D) Prim

**Q12 (NAT).** A simple undirected graph has 8 vertices, each of degree 3. Find the number of edges.

**Q13 (MCQ).** What does this print?
```python
print([i*j for i in range(3) for j in range(i)])
```
(A) [0, 0, 2] (B) [0, 1, 2] (C) [0, 2] (D) []

**Q14 (NAT).** How many swaps does selection sort perform on [3, 1, 2]? Count only swaps where i ≠ min_index.

**Q15 (MSQ).** Which statements about DFS on a directed graph are true?
(A) A back edge implies a cycle (B) The finish times give a topological order of a DAG (in reverse) (C) DFS finds shortest paths in unweighted graphs (D) DFS runs in O(V + E) with adjacency lists

**Q16 (NAT).** A hash table has 7 slots, h(k) = k mod 7 and linear probing. Insert 10, 17, 24, 3. In which slot does 3 end up?

---

### Answer key with solutions

1. **(A).** `x[:]` makes a copy.
2. **35.** The sum of the digits: 9 + 8 + 7 + 6 + 5.
3. **9.** 3·2 = 6, then 5 + 6 = 11, then 4/2 = 2, then 11 − 2 = 9. (In Python, `/` gives 9.0.)
4. **(A), (C).**
5. **14.** The Catalan number C₄.
6. **6.** ⌈log₂ 101⌉ − 1 = 7 − 1 = 6, since a height of 6 allows up to 127 nodes.
7. **(B).** A skewed tree.
8. **39.** There are 19 internal nodes (n₀ = n₂ + 1), so 20 + 19 = 39.
9. **(A).** The counts are a:5, b:2, r:2, c:1, d:1, so there are 5 distinct keys and 'a' is the most frequent.
10. **17.** The merges cost 4·(1+1−1) + 2·(2+2−1) + (4+4−1) = 4 + 6 + 7.
11. **(C).**
12. **12.** 8·3/2.
13. **(A).** The pairs (i, j) are (1, 0), (2, 0), (2, 1), which give the products 0, 0, 2.
14. **2.** At i = 0, the minimum is 1 (index 1), so swap to get [1, 3, 2]. At i = 1, the minimum is 2 (index 2), so swap to get [1, 2, 3]. Trace it step by step rather than guessing.
15. **(A), (B), (D).**
16. **Slot 6.** 10 → 3, 17 → 3 is taken so 4, 24 → 3 and 4 are taken so 5, 3 → 3, 4 and 5 are taken so 6.
