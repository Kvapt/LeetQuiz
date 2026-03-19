export interface Question {
  category: string;
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
}

export const questions: Question[] = [
  // ─── Big O / Complexity ────────────────────────────────────────────────────
  {
    category: 'Complexity',
    question: 'What is the time complexity of binary search on a sorted array of n elements?',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
    answer: 1,
    explanation: 'Binary search halves the search space each step, giving O(log n).',
  },
  {
    category: 'Complexity',
    question: 'What is the worst-case time complexity of quicksort?',
    options: ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'],
    answer: 1,
    explanation: 'Worst case (already sorted + bad pivot) causes O(n²) comparisons.',
  },
  {
    category: 'Complexity',
    question: 'Accessing an element by index in a dynamic array is:',
    options: ['O(log n)', 'O(n)', 'O(1)', 'O(n log n)'],
    answer: 2,
    explanation: 'Arrays store elements contiguously; index access is always O(1).',
  },
  {
    category: 'Complexity',
    question: 'What is the space complexity of a recursive fibonacci(n)?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(2^n)'],
    answer: 2,
    explanation: 'The call stack can grow to depth n, consuming O(n) space.',
  },
  {
    category: 'Complexity',
    question: 'Inserting at the beginning of a singly linked list is:',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
    answer: 3,
    explanation: 'Just update the head pointer — constant time regardless of list size.',
  },
  {
    category: 'Complexity',
    question: 'What is the average-case time complexity of hash table lookup?',
    options: ['O(log n)', 'O(n)', 'O(1)', 'O(n²)'],
    answer: 2,
    explanation: 'With a good hash function and low load factor, lookups are O(1) on average.',
  },
  {
    category: 'Complexity',
    question: 'Which algorithm guarantees O(n log n) worst-case for sorting?',
    options: ['Bubble sort', 'Merge sort', 'Insertion sort', 'Quicksort'],
    answer: 1,
    explanation: 'Merge sort guarantees O(n log n) even in the worst case.',
  },
  {
    category: 'Complexity',
    question: 'The height of a balanced binary tree with n nodes is:',
    options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'],
    answer: 2,
    explanation: 'A balanced binary tree with n nodes has height O(log n).',
  },

  // ─── Data Structures ──────────────────────────────────────────────────────
  {
    category: 'Data Structures',
    question: 'Which data structure uses LIFO (Last In, First Out) ordering?',
    options: ['Queue', 'Heap', 'Stack', 'Deque'],
    answer: 2,
    explanation: 'A stack pops the most recently pushed element first — LIFO.',
  },
  {
    category: 'Data Structures',
    question: 'A min-heap guarantees that:',
    options: [
      'The root is the largest element',
      'The root is the smallest element',
      'All nodes are sorted',
      'Left child is always smaller than right child',
    ],
    answer: 1,
    explanation: 'In a min-heap, every parent ≤ its children, so the root is the minimum.',
  },
  {
    category: 'Data Structures',
    question: 'Which data structure is best for BFS traversal?',
    options: ['Stack', 'Queue', 'Priority Queue', 'Linked List'],
    answer: 1,
    explanation: 'BFS visits nodes level by level — a queue enforces FIFO ordering needed for this.',
  },
  {
    category: 'Data Structures',
    question: 'In a hash map using chaining, a collision results in:',
    options: [
      'The new key overwrites the old one',
      'The map resizes immediately',
      'The pair is added to a linked list at that bucket',
      'The key is rehashed to a new slot',
    ],
    answer: 2,
    explanation: 'Chaining appends colliding entries to a list (or tree) at the same bucket index.',
  },
  {
    category: 'Data Structures',
    question: 'A trie is most efficient for:',
    options: [
      'Storing integers sorted',
      'Prefix-based string search',
      'Graph shortest-path queries',
      'Priority queue operations',
    ],
    answer: 1,
    explanation: 'Tries excel at prefix lookups and autocomplete — each edge represents one character.',
  },
  {
    category: 'Data Structures',
    question: 'An adjacency matrix for a graph uses how much space?',
    options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V²)'],
    answer: 3,
    explanation: 'An adjacency matrix allocates V×V cells regardless of the number of edges.',
  },

  // ─── Algorithms ───────────────────────────────────────────────────────────
  {
    category: 'Algorithms',
    question: "Dijkstra's algorithm requires:",
    options: [
      'Negative edge weights allowed',
      'Non-negative edge weights only',
      'Only unweighted edges',
      'Only directed acyclic graphs',
    ],
    answer: 1,
    explanation: "Dijkstra's greedy approach breaks with negative weights — use Bellman-Ford instead.",
  },
  {
    category: 'Algorithms',
    question: 'Dynamic programming optimizes by:',
    options: [
      'Trying every possible solution',
      'Storing results of subproblems to avoid recomputation',
      'Dividing into non-overlapping subproblems',
      'Using greedy local choices',
    ],
    answer: 1,
    explanation: 'DP memoizes/tabulates subproblem results so each is solved only once.',
  },
  {
    category: 'Algorithms',
    question: 'DFS on a graph with V vertices and E edges runs in:',
    options: ['O(V²)', 'O(V log V)', 'O(V + E)', 'O(E log V)'],
    answer: 2,
    explanation: 'DFS visits each vertex once and each edge once, giving O(V + E).',
  },
  {
    category: 'Algorithms',
    question: "Floyd's cycle detection (tortoise & hare) uses:",
    options: [
      'A hash set to track visited nodes',
      'Two pointers moving at different speeds',
      'A stack to detect back edges',
      'Sorting the linked list first',
    ],
    answer: 1,
    explanation: 'A slow pointer (1 step) and fast pointer (2 steps) will eventually meet inside a cycle.',
  },
  {
    category: 'Algorithms',
    question: 'Two Sum with an unsorted array — optimal time complexity:',
    options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'],
    answer: 2,
    explanation: 'Store complements in a hash map — one pass suffices for O(n) time.',
  },

  // ─── Python ───────────────────────────────────────────────────────────────
  {
    category: 'Python',
    question: '`a = [1,2,3]; b = a` — modifying b also modifies a because:',
    options: [
      'Python copies lists by value',
      'Both variables reference the same list object',
      'Lists are immutable in Python',
      'Python uses copy-on-write semantics',
    ],
    answer: 1,
    explanation: 'Assignment copies the reference, not the object. Use `b = a[:]` to clone.',
  },
  {
    category: 'Python',
    question: "What does `collections.defaultdict(list)` do?",
    options: [
      'Creates a list of dictionaries',
      'Returns an empty list when a missing key is accessed',
      'Sorts the dictionary keys automatically',
      'Limits dictionary to list values only',
    ],
    answer: 1,
    explanation: '`defaultdict(list)` auto-initializes missing keys with an empty list.',
  },
  {
    category: 'Python',
    question: 'Most efficient built-in for counting element frequencies in Python:',
    options: ['dict', 'set', 'collections.Counter', 'sorted()'],
    answer: 2,
    explanation: '`Counter` is purpose-built for tallying; `Counter(iterable)` is clean and fast.',
  },
  {
    category: 'Python',
    question: 'Output of `[x**2 for x in range(4) if x % 2 == 0]`:',
    options: ['[1, 9]', '[0, 4]', '[0, 2, 4]', '[0, 1, 4, 9]'],
    answer: 1,
    explanation: 'Even numbers in range(4) are 0 and 2; squaring gives [0, 4].',
  },
  {
    category: 'Python',
    question: 'Python\'s `heapq` module implements a:',
    options: ['Max-heap', 'Min-heap', 'Balanced BST', 'Red-black tree'],
    answer: 1,
    explanation: 'Python\'s `heapq` is a min-heap. Use negation (`-x`) to simulate a max-heap.',
  },
  {
    category: 'Python',
    question: '`list.append(x)` vs `list.extend(x)` — the key difference:',
    options: [
      'append is faster',
      'append adds x as one element; extend adds each element of x',
      'extend creates a new list; append modifies in place',
      'There is no difference',
    ],
    answer: 1,
    explanation: '`append([1,2])` → [..., [1,2]]; `extend([1,2])` → [..., 1, 2].',
  },

  // ─── JavaScript / TypeScript ───────────────────────────────────────────────
  {
    category: 'JavaScript',
    question: '`typeof null` in JavaScript returns:',
    options: ['"null"', '"undefined"', '"object"', '"symbol"'],
    answer: 2,
    explanation: 'A historical JS bug: `typeof null === "object"`. Use `=== null` to check for null.',
  },
  {
    category: 'JavaScript',
    question: 'Which array method returns a NEW array without modifying the original?',
    options: ['push', 'splice', 'sort', 'map'],
    answer: 3,
    explanation: '`map` returns a new array. `push`, `splice`, and `sort` all mutate the original.',
  },
  {
    category: 'JavaScript',
    question: '`Promise.all([p1, p2, p3])` resolves when:',
    options: [
      'The first promise resolves',
      'All promises resolve; rejects on first rejection',
      'Any promise rejects',
      'All promises settle (resolve or reject)',
    ],
    answer: 1,
    explanation: '`Promise.all` resolves with all values when ALL resolve, rejects immediately if ANY rejects.',
  },
  {
    category: 'JavaScript',
    question: 'The `??` (nullish coalescing) operator returns the right side when the left is:',
    options: [
      'Any falsy value (0, "", false, null, undefined)',
      'Only null or undefined',
      'Strictly equal to false',
      'Any non-truthy value',
    ],
    answer: 1,
    explanation: '`??` only triggers for null/undefined, unlike `||` which also triggers for 0, "", false.',
  },
  {
    category: 'JavaScript',
    question: 'In TypeScript, `type` vs `interface` — a key difference is:',
    options: [
      'interface can be extended/merged; type supports union types directly',
      'They are identical',
      'interface only works with classes',
      'type cannot be used as a function parameter',
    ],
    answer: 0,
    explanation: 'Interfaces support declaration merging; types support union/intersection operators like `A | B`.',
  },

  // ─── System Design / General CS ───────────────────────────────────────────
  {
    category: 'System Design',
    question: 'CAP theorem states a distributed system can guarantee at most:',
    options: [
      'All three: Consistency, Availability, Partition tolerance',
      '2 of 3: Consistency, Availability, Partition tolerance',
      'Only Consistency or Availability',
      'All three with the right architecture',
    ],
    answer: 1,
    explanation: 'Under a network partition you must sacrifice either Consistency or Availability.',
  },
  {
    category: 'System Design',
    question: 'An LRU cache evicts:',
    options: [
      'The most recently accessed item',
      'The item accessed least frequently overall',
      'The item not accessed for the longest time',
      'A random item',
    ],
    answer: 2,
    explanation: 'LRU evicts the item not used for the longest time. Implemented with hashmap + doubly linked list.',
  },
  {
    category: 'System Design',
    question: 'Horizontal scaling means:',
    options: [
      'Adding more CPU/RAM to a single machine',
      'Adding more machines to distribute load',
      'Partitioning the database across tables',
      'Using a faster network interface',
    ],
    answer: 1,
    explanation: 'Horizontal (scale-out): more machines. Vertical (scale-up): bigger machine.',
  },
  {
    category: 'General CS',
    question: 'A deadlock requires which four conditions to hold?',
    options: [
      'Starvation, priority inversion, race condition, livelock',
      'Mutual exclusion, hold-and-wait, no preemption, circular wait',
      'Synchronization, atomicity, isolation, durability',
      'Blocking, buffering, flushing, context switching',
    ],
    answer: 1,
    explanation: "Coffman's conditions: mutual exclusion, hold-and-wait, no preemption, circular wait.",
  },
  {
    category: 'General CS',
    question: 'Memoization is:',
    options: [
      'Sorting an array before searching it',
      'Caching the return value of a function for given inputs',
      'Using a queue for BFS',
      'Pre-allocating memory for a data structure',
    ],
    answer: 1,
    explanation: 'Memoization = caching function results. If called again with same args, return the cached value.',
  },
];
