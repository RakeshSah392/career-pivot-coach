/**
 * prerequisites.js
 *
 * Essential DSA foundations: Time/Space Complexity (Big-O), input-constraint
 * algorithm cheatsheet, and 13 core problem-solving pattern templates with
 * clean multi-line JavaScript code.
 */

export const BIG_O_TABLE = [
  { complexity: 'O(1)', name: 'Constant', example: 'HashMap lookup, array index access, stack push/pop', maxN: 'Any n' },
  { complexity: 'O(log n)', name: 'Logarithmic', example: 'Binary search, balanced BST lookup, heap insert/pop', maxN: 'n <= 10^18' },
  { complexity: 'O(n)', name: 'Linear', example: 'Single pass, two pointers, sliding window, prefix sum', maxN: 'n <= 10^7' },
  { complexity: 'O(n log n)', name: 'Linearithmic', example: 'Merge sort, quick sort (avg), sort + sweep line, heap sort', maxN: 'n <= 10^5' },
  { complexity: 'O(n²)', name: 'Quadratic', example: 'Nested loops, all pairs, basic 2D DP on small grids', maxN: 'n <= 3,000' },
  { complexity: 'O(n³)', name: 'Cubic', example: 'Floyd-Warshall all-pairs shortest path, matrix multiply', maxN: 'n <= 300' },
  { complexity: 'O(2^n)', name: 'Exponential', example: 'Subsets, bitmask DP, naive Fibonacci recursion', maxN: 'n <= 20' },
  { complexity: 'O(n!)', name: 'Factorial', example: 'All permutations, brute-force TSP', maxN: 'n <= 10' },
];

export const CONSTRAINT_GUIDE = [
  { constraint: 'n <= 10', hint: 'Backtracking / Permutations (O(n!))' },
  { constraint: 'n <= 20', hint: 'Bitmask DP / Subsets / Meet-in-the-middle (O(2^n))' },
  { constraint: 'n <= 500', hint: 'O(n³) DP / Floyd-Warshall / Triple loop' },
  { constraint: 'n <= 5,000', hint: 'O(n²) 2D DP / Nested loops / Pair comparisons' },
  { constraint: 'n <= 2 × 10^5', hint: 'O(n log n) Sorting / Heap / Segment Tree / Binary Search' },
  { constraint: 'n <= 10^6+', hint: 'O(n) HashMap / Two Pointers / Sliding Window / Monotonic Stack' },
];

export const SPACE_COMPLEXITY_TIPS = [
  { concept: 'Auxiliary Space vs Input Space', note: 'Interviewers usually count extra memory allocated by your algorithm (excluding input array).' },
  { concept: 'Recursion Call Stack', note: 'A recursive DFS on a skewed tree of height n uses O(n) stack space — even with no arrays!' },
  { concept: 'HashMap / Set Trade-off', note: 'Often converts O(n²) brute force into O(n) time at the cost of O(n) extra space.' },
  { concept: 'In-Place Algorithms', note: 'Two pointers and index marking achieve O(1) extra space when modifying the input is allowed.' },
  { concept: 'DP Space Optimization', note: 'If dp[i] depends only on dp[i-1], replace the O(n) array with 2 variables for O(1) space.' },
];

export const SOLVING_PATTERNS = [
  {
    id: 'two_pointers',
    name: 'Two Pointers',
    whenToUse: 'Sorted arrays, palindromes, pair sums, removing duplicates in-place.',
    time: 'O(n)',
    space: 'O(1)',
    pitfall: 'Forgetting to sort first (when order doesn’t matter) or advancing the wrong pointer.',
    template: `function twoPointers(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const sum = nums[left] + nums[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return [-1, -1];
}`,
  },
  {
    id: 'sliding_window',
    name: 'Sliding Window',
    whenToUse: 'Contiguous subarrays or substrings with sum/length/distinct-count constraints.',
    time: 'O(n)',
    space: 'O(1) or O(k)',
    pitfall: 'Using sliding window when negative numbers break monotonicity (use Prefix Sum + HashMap instead!).',
    template: `function maxWindowLength(nums, k) {
  let left = 0;
  let sum = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum > k) {
      sum -= nums[left];
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
  },
  {
    id: 'fast_slow',
    name: 'Fast & Slow Pointers (Floyd)',
    whenToUse: 'Cycle detection in linked lists/arrays, finding middle node, happy number.',
    time: 'O(n)',
    space: 'O(1)',
    pitfall: 'Accessing fast.next.next without checking fast && fast.next first (null pointer crash).',
    template: `function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
  },
  {
    id: 'prefix_hashmap',
    name: 'Prefix Sum + HashMap',
    whenToUse: 'Subarray sum equals k with negative numbers, range sum queries, frequency matching.',
    time: 'O(n)',
    space: 'O(n)',
    pitfall: 'Forgetting to seed the map with { 0: 1 } for subarrays starting at index 0!',
    template: `function subarraySumEqualsK(nums, k) {
  const counts = new Map([[0, 1]]);
  let prefix = 0;
  let total = 0;
  for (const num of nums) {
    prefix += num;
    total += counts.get(prefix - k) || 0;
    counts.set(prefix, (counts.get(prefix) || 0) + 1);
  }
  return total;
}`,
  },
  {
    id: 'binary_search',
    name: 'Binary Search (Index or Answer)',
    whenToUse: 'Sorted arrays OR monotonic yes/no feasibility functions (min speed, min capacity).',
    time: 'O(log n) or O(n log M)',
    space: 'O(1)',
    pitfall: 'Off-by-one infinite loops with lo/hi updates — always prove the search space strictly shrinks.',
    template: `function binarySearchFirstTrue(lo, hi, isValid) {
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (isValid(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
  },
  {
    id: 'fifo_bfs',
    name: 'FIFO Queue / BFS',
    whenToUse: 'Shortest path in unweighted graphs/grids, level-order tree traversal, multi-source spread.',
    time: 'O(V + E)',
    space: 'O(V)',
    pitfall: 'Marking nodes visited when popping instead of when pushing (causes duplicate queue explosion!).',
    template: `function bfs(start, neighbors) {
  const queue = [start];
  const visited = new Set([start]);
  let head = 0;
  while (head < queue.length) {
    const node = queue[head++];
    for (const next of neighbors(node)) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
}`,
  },
  {
    id: 'lifo_dfs',
    name: 'LIFO Stack / DFS',
    whenToUse: 'Connected components, path existence, tree height, parentheses, backtracking.',
    time: 'O(V + E)',
    space: 'O(h) stack',
    pitfall: 'Stack overflow on deep graphs in recursion — switch to iterative stack for n > 10^4.',
    template: `function dfs(node, graph, visited) {
  if (visited.has(node)) return;
  visited.add(node);
  for (const next of graph[node] || []) {
    dfs(next, graph, visited);
  }
}`,
  },
  {
    id: 'monotonic_stack',
    name: 'Monotonic Stack / Deque',
    whenToUse: 'Next greater/smaller element, daily temperatures, largest histogram rectangle, window max.',
    time: 'O(n) amortized',
    space: 'O(n)',
    pitfall: 'Storing values instead of indices (indices give you both width and value!).',
    template: `function nextGreaterElement(nums) {
  const res = new Array(nums.length).fill(-1);
  const stack = []; // stores indices
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[i] > nums[stack[stack.length - 1]]) {
      res[stack.pop()] = nums[i];
    }
    stack.push(i);
  }
  return res;
}`,
  },
  {
    id: 'heap_topk',
    name: 'Heap / Priority Queue (Top-K)',
    whenToUse: 'Kth largest/smallest, merge k sorted lists, streaming median, Dijkstra shortest path.',
    time: 'O(n log k)',
    space: 'O(k)',
    pitfall: 'Using a max-heap when you want Top-K largest (a size-k min-heap is much faster!).',
    template: `// Keep a min-heap of size k:
// for each num of nums:
//   heap.push(num);
//   if (heap.size() > k) heap.pop();
// return heap.peek(); // kth largest in O(n log k)`,
  },
  {
    id: 'backtracking',
    name: 'Backtracking (Choose / Explore / Undo)',
    whenToUse: 'Subsets, permutations, combinations, N-Queens, Sudoku, word search (n <= 20).',
    time: 'O(2^n) or O(n!)',
    space: 'O(n) recursion',
    pitfall: 'Pushing the mutable path reference directly instead of cloning `[...path]`.',
    template: `function subsets(nums) {
  const res = [];
  function backtrack(start, path) {
    res.push([...path]);
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      backtrack(i + 1, path);
      path.pop();
    }
  }
  backtrack(0, []);
  return res;
}`,
  },
  {
    id: 'greedy',
    name: 'Greedy & Intervals',
    whenToUse: 'Activity selection, merge intervals, jump game, minimum coins (canonical only).',
    time: 'O(n log n) with sort',
    space: 'O(1) or O(n)',
    pitfall: 'Assuming greedy always works — verify the greedy choice property or test a counterexample!',
    template: `function mergeIntervals(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const last = merged[merged.length - 1];
    if (intervals[i][0] <= last[1]) {
      last[1] = Math.max(last[1], intervals[i][1]);
    } else {
      merged.push(intervals[i]);
    }
  }
  return merged;
}`,
  },
  {
    id: 'union_find',
    name: 'Union-Find (Disjoint Set Union)',
    whenToUse: 'Dynamic connectivity, cycle detection in undirected graphs, Kruskal MST, grouping accounts.',
    time: 'O(α(n)) ≈ O(1) amortized',
    space: 'O(n)',
    pitfall: 'Omitting path compression or union by rank (degrades to O(n) per operation!).',
    template: `class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
  }
  find(x) {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }
  union(a, b) {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    if (this.rank[ra] === this.rank[rb]) this.rank[ra]++;
    return true;
  }
}`,
  },
  {
    id: 'dynamic_programming',
    name: 'Dynamic Programming (DP)',
    whenToUse: 'Optimal substructure + overlapping subproblems (min/max cost, count ways, longest subsequence).',
    time: 'States × Transitions',
    space: 'O(n) or O(n·m)',
    pitfall: 'Coding before defining state `dp[i]` clearly in plain English and checking base cases!',
    template: `function climbStairs(n) {
  if (n <= 2) return n;
  let prev2 = 1;
  let prev1 = 2;
  for (let i = 3; i <= n; i++) {
    const curr = prev1 + prev2;
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}`,
  },
];
