import { q } from '../schema.js';

const S = 'dsa_trees_graphs';

export const TREES_GRAPHS_QS = [
  q(
    'tg-01',
    S,
    'Invert Binary Tree',
    'Easy',
    'DFS / Recursion',
    'Mirror every node’s left and right subtrees.',
    'Swap left and right at each node then recurse.',
    'Base null -> null; swap children and invert both subtrees.',
    'Time O(n) | Space O(h)',
    `function invertTree(root) {
  if (!root) return null;

  const left = invertTree(root.right);
  const right = invertTree(root.left);
  root.left = left;
  root.right = right;

  return root;
}`
  ),
  q(
    'tg-02',
    S,
    'Maximum Depth of Binary Tree',
    'Easy',
    'DFS',
    'Return the height (max root-to-leaf node count).',
    'Depth = 1 + max(left depth, right depth).',
    'Recursively return `node ? 1 + max(dfs(l), dfs(r)) : 0`.',
    'Time O(n) | Space O(h)',
    `function maxDepth(root) {
  if (!root) return 0;

  const leftDepth = maxDepth(root.left);
  const rightDepth = maxDepth(root.right);

  return 1 + Math.max(leftDepth, rightDepth);
}`
  ),
  q(
    'tg-03',
    S,
    'Diameter of Binary Tree',
    'Easy',
    'Post-Order DFS',
    'Longest path in edges between any two nodes in a tree.',
    'At each node candidate diameter is `leftH + rightH`.',
    'Return subtree height upward while updating a global max with `l + r`.',
    'Time O(n) | Space O(h)',
    `function diameterOfBinaryTree(root) {
  let best = 0;

  function height(node) {
    if (!node) return 0;
    const left = height(node.left);
    const right = height(node.right);
    best = Math.max(best, left + right);
    return 1 + Math.max(left, right);
  }

  height(root);
  return best;
}`
  ),
  q(
    'tg-04',
    S,
    'Balanced Binary Tree',
    'Easy',
    'Post-Order DFS',
    'Verify every node’s left and right heights differ by at most 1.',
    'Propagate `-1` sentinel on imbalance to avoid O(n²).',
    'Post-order returns height or `-1` if either subtree imbalanced or `|l-r| > 1`.',
    'Time O(n) | Space O(h)',
    `function isBalanced(root) {
  function checkHeight(node) {
    if (!node) return 0;

    const left = checkHeight(node.left);
    if (left === -1) return -1;

    const right = checkHeight(node.right);
    if (right === -1) return -1;

    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  }

  return checkHeight(root) !== -1;
}`
  ),
  q(
    'tg-05',
    S,
    'Lowest Common Ancestor (Binary Tree)',
    'Medium',
    'Post-Order DFS',
    'Find lowest node having both p and q as descendants.',
    'If both subtrees return non-null, current node is LCA.',
    'Return node if null/p/q; recurse left & right; return node if both found else whichever is non-null.',
    'Time O(n) | Space O(h)',
    `function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) {
    return root;
  }

  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);

  if (left && right) {
    return root;
  }

  return left || right;
}`
  ),
  q(
    'tg-06',
    S,
    'Binary Tree Level Order Traversal',
    'Medium',
    'BFS Queue',
    'Return node values grouped level by level.',
    'Freeze `levelSize = queue.length` at the start of each level.',
    'Dequeue levelSize nodes, collect values, enqueue non-null children.',
    'Time O(n) | Space O(n)',
    `function levelOrder(root) {
  if (!root) return [];

  const queue = [root];
  const levels = [];

  while (queue.length > 0) {
    const levelSize = queue.length;
    const currentLevel = [];

    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift();
      currentLevel.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }

    levels.push(currentLevel);
  }

  return levels;
}`
  ),
  q(
    'tg-07',
    S,
    'Binary Tree Right Side View',
    'Medium',
    'BFS / DFS',
    'Return nodes visible when viewing tree from the right.',
    'Take the last node of each BFS level (or DFS right-first).',
    'Level-order BFS collecting the value where `i === levelSize - 1`.',
    'Time O(n) | Space O(n)',
    `function rightSideView(root) {
  const result = [];

  function dfs(node, depth) {
    if (!node) return;

    if (depth === result.length) {
      result.push(node.val);
    }

    dfs(node.right, depth + 1);
    dfs(node.left, depth + 1);
  }

  dfs(root, 0);
  return result;
}`
  ),
  q(
    'tg-08',
    S,
    'Validate Binary Search Tree',
    'Medium',
    'DFS Bounds',
    'Verify tree satisfies global BST ordering.',
    'Pass `(min, max)` bounds down — checking parent alone fails!',
    'Recurse left with `(min, node.val)` and right with `(node.val, max)` using strict `<`/`>`.',
    'Time O(n) | Space O(h)',
    `function isValidBST(root, min = -Infinity, max = Infinity) {
  if (!root) return true;

  if (root.val <= min || root.val >= max) {
    return false;
  }

  return (
    isValidBST(root.left, min, root.val) &&
    isValidBST(root.right, root.val, max)
  );
}`
  ),
  q(
    'tg-09',
    S,
    'Kth Smallest Element in BST',
    'Medium',
    'In-Order Traversal',
    'Return the kth smallest value in a BST.',
    'In-order traversal of BST yields sorted ascending values.',
    'Iterative stack in-order; decrement k on pop, return node.val when k === 0.',
    'Time O(h + k) | Space O(h)',
    `function kthSmallest(root, k) {
  const stack = [];
  let current = root;
  let remaining = k;

  while (current || stack.length > 0) {
    while (current) {
      stack.push(current);
      current = current.left;
    }

    current = stack.pop();
    remaining -= 1;
    if (remaining === 0) {
      return current.val;
    }

    current = current.right;
  }

  return -1;
}`
  ),
  q(
    'tg-10',
    S,
    'Construct Tree from Preorder & Inorder',
    'Medium',
    'Divide & Conquer',
    'Rebuild unique binary tree from preorder and inorder arrays.',
    'Preorder[0] is always root; inorder splits left vs right subtrees.',
    'Map inorder val->idx for O(1) splits; recursively build left then right advancing preorder index.',
    'Time O(n) | Space O(n)',
    `function buildTree(preorder, inorder) {
  const inorderIndex = new Map();
  inorder.forEach((val, idx) => inorderIndex.set(val, idx));

  let preIdx = 0;

  function build(inLeft, inRight) {
    if (inLeft > inRight) return null;

    const rootVal = preorder[preIdx++];
    const root = { val: rootVal, left: null, right: null };
    const split = inorderIndex.get(rootVal);

    root.left = build(inLeft, split - 1);
    root.right = build(split + 1, inRight);
    return root;
  }

  return build(0, inorder.length - 1);
}`
  ),
  q(
    'tg-11',
    S,
    'Binary Tree Maximum Path Sum',
    'Hard',
    'Post-Order DFS',
    'Find max sum of any non-empty path (need not pass through root).',
    'Clamp negative child gains to 0.',
    'Update `ans = max(ans, n.val + l + r)` where `l=max(0, dfs(left))`; return `n.val + max(l, r)`.',
    'Time O(n) | Space O(h)',
    `function maxPathSum(root) {
  let best = -Infinity;

  function maxGain(node) {
    if (!node) return 0;

    const leftGain = Math.max(0, maxGain(node.left));
    const rightGain = Math.max(0, maxGain(node.right));

    best = Math.max(best, node.val + leftGain + rightGain);
    return node.val + Math.max(leftGain, rightGain);
  }

  maxGain(root);
  return best;
}`
  ),
  q(
    'tg-12',
    S,
    'Serialize and Deserialize Binary Tree',
    'Hard',
    'Pre-Order + Null Marker',
    'Convert binary tree to string and reconstruct it identically.',
    'Emit explicit marker (e.g. `#`) for null children.',
    'Pre-order DFS writes values and `#`; deserializer shifts tokens recursively.',
    'Time O(n) | Space O(n)',
    `function serialize(root) {
  const tokens = [];

  function write(node) {
    if (!node) {
      tokens.push('#');
      return;
    }
    tokens.push(String(node.val));
    write(node.left);
    write(node.right);
  }

  write(root);
  return tokens.join(',');
}

function deserialize(data) {
  const tokens = data.split(',');
  let idx = 0;

  function read() {
    const token = tokens[idx++];
    if (token === '#') return null;
    return {
      val: Number(token),
      left: read(),
      right: read(),
    };
  }

  return read();
}`
  ),
  q(
    'tg-13',
    S,
    'Implement Trie (Prefix Tree)',
    'Medium',
    'Trie',
    'Support insert, search, and startsWith in word-length time.',
    'Each node holds children map and `isEnd` boolean.',
    'Walk/create child nodes per char; search checks `node.isEnd`, startsWith returns true if path exists.',
    'Time O(L) | Space O(total chars)',
    `class Trie {
  constructor() {
    this.root = { children: {}, isEnd: false };
  }

  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children[ch]) {
        node.children[ch] = { children: {}, isEnd: false };
      }
      node = node.children[ch];
    }
    node.isEnd = true;
  }

  findNode(prefix) {
    let node = this.root;
    for (const ch of prefix) {
      if (!node.children[ch]) return null;
      node = node.children[ch];
    }
    return node;
  }

  search(word) {
    const node = this.findNode(word);
    return Boolean(node && node.isEnd);
  }

  startsWith(prefix) {
    return Boolean(this.findNode(prefix));
  }
}`
  ),
  q(
    'tg-14',
    S,
    'Number of Islands',
    'Medium',
    'Grid DFS / BFS',
    'Count connected components of `1`s in a 2D grid.',
    'Sink visited land cells to `0` (or track visited).',
    'Scan grid; each unvisited `1` increments count and floods all 4-directional neighbors.',
    'Time O(m·n) | Space O(m·n)',
    `function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  let islands = 0;

  function flood(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] === '0') {
      return;
    }
    grid[r][c] = '0';
    flood(r + 1, c);
    flood(r - 1, c);
    flood(r, c + 1);
    flood(r, c - 1);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        islands += 1;
        flood(r, c);
      }
    }
  }

  return islands;
}`
  ),
  q(
    'tg-15',
    S,
    'Max Area of Island',
    'Medium',
    'Grid DFS',
    'Find largest connected component area of `1`s.',
    'DFS returns 1 + sum of neighbor island areas.',
    'Track max across all DFS calls flooding each unvisited land cell.',
    'Time O(m·n) | Space O(m·n)',
    `function maxAreaOfIsland(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  let maxArea = 0;

  function dfs(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] === 0) {
      return 0;
    }
    grid[r][c] = 0;
    return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) {
        maxArea = Math.max(maxArea, dfs(r, c));
      }
    }
  }

  return maxArea;
}`
  ),
  q(
    'tg-16',
    S,
    'Rotting Oranges',
    'Medium',
    'Multi-Source BFS',
    'Minimum minutes until all fresh oranges rot (adjacent every minute).',
    'Enqueue ALL initially rotten oranges together at minute 0.',
    'Run level-by-level BFS rotting neighbors, tracking remaining fresh count and minutes.',
    'Time O(m·n) | Space O(m·n)',
    `function orangesRotting(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue = [];
  let fresh = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      if (grid[r][c] === 1) fresh += 1;
    }
  }

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let minutes = 0;

  while (queue.length > 0 && fresh > 0) {
    const size = queue.length;
    for (let i = 0; i < size; i++) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === 1) {
          grid[nr][nc] = 2;
          fresh -= 1;
          queue.push([nr, nc]);
        }
      }
    }
    minutes += 1;
  }

  return fresh === 0 ? minutes : -1;
}`
  ),
  q(
    'tg-17',
    S,
    'Clone Graph',
    'Medium',
    'DFS/BFS + Map',
    'Deep copy an undirected connected graph with cycles.',
    'Map original node -> cloned node before recursing.',
    'If map has node return clone; else create clone, store in map, clone all neighbors.',
    'Time O(V+E) | Space O(V)',
    `function cloneGraph(node) {
  if (!node) return null;
  const clones = new Map();

  function dfs(current) {
    if (clones.has(current)) {
      return clones.get(current);
    }

    const copy = { val: current.val, neighbors: [] };
    clones.set(current, copy);

    for (const neighbor of current.neighbors) {
      copy.neighbors.push(dfs(neighbor));
    }

    return copy;
  }

  return dfs(node);
}`
  ),
  q(
    'tg-18',
    S,
    'Course Schedule (Cycle Detection)',
    'Medium',
    'Topological Sort',
    'Check if all courses can be finished given prerequisites.',
    'Model as directed graph; cycle means impossible.',
    'Kahn’s algorithm: enqueue indegree-0 nodes, decrement neighbor indegrees, verify `visited === n`.',
    'Time O(V+E) | Space O(V+E)',
    `function canFinish(numCourses, prerequisites) {
  const graph = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);

  for (const [course, prereq] of prerequisites) {
    graph[prereq].push(course);
    indegree[course] += 1;
  }

  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (indegree[i] === 0) queue.push(i);
  }

  let visited = 0;
  while (queue.length > 0) {
    const node = queue.shift();
    visited += 1;

    for (const next of graph[node]) {
      indegree[next] -= 1;
      if (indegree[next] === 0) {
        queue.push(next);
      }
    }
  }

  return visited === numCourses;
}`
  ),
  q(
    'tg-19',
    S,
    'Course Schedule II (Ordering)',
    'Medium',
    'Topological Sort',
    'Return a valid course completion ordering (or [] if impossible).',
    'Same Kahn’s algorithm, recording popped nodes.',
    'Collect popped nodes into order array; return `order.length === n ? order : []`.',
    'Time O(V+E) | Space O(V+E)',
    `function findOrder(numCourses, prerequisites) {
  const graph = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);

  for (const [course, prereq] of prerequisites) {
    graph[prereq].push(course);
    indegree[course] += 1;
  }

  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (indegree[i] === 0) queue.push(i);
  }

  const order = [];
  while (queue.length > 0) {
    const node = queue.shift();
    order.push(node);

    for (const next of graph[node]) {
      indegree[next] -= 1;
      if (indegree[next] === 0) {
        queue.push(next);
      }
    }
  }

  return order.length === numCourses ? order : [];
}`
  ),
  q(
    'tg-20',
    S,
    'Pacific Atlantic Water Flow',
    'Medium',
    'Reverse Multi-Source BFS/DFS',
    'Find cells able to drain to both Pacific and Atlantic oceans.',
    'Flow uphill from ocean borders inward instead of from every cell.',
    'Run DFS/BFS from Pacific edges and Atlantic edges separately; return intersection.',
    'Time O(m·n) | Space O(m·n)',
    `function pacificAtlantic(heights) {
  const rows = heights.length;
  const cols = heights[0].length;
  const pacific = new Set();
  const atlantic = new Set();
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function dfs(r, c, visited) {
    const key = \`\${r},\${c}\`;
    if (visited.has(key)) return;
    visited.add(key);

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 &&
        nc >= 0 &&
        nr < rows &&
        nc < cols &&
        heights[nr][nc] >= heights[r][c]
      ) {
        dfs(nr, nc, visited);
      }
    }
  }

  for (let r = 0; r < rows; r++) {
    dfs(r, 0, pacific);
    dfs(r, cols - 1, atlantic);
  }
  for (let c = 0; c < cols; c++) {
    dfs(0, c, pacific);
    dfs(rows - 1, c, atlantic);
  }

  const result = [];
  for (const key of pacific) {
    if (atlantic.has(key)) {
      result.push(key.split(',').map(Number));
    }
  }

  return result;
}`
  ),
  q(
    'tg-21',
    S,
    'Word Ladder',
    'Hard',
    'BFS Shortest Path',
    'Shortest single-letter transformation from beginWord to endWord.',
    'Each word is a node; wildcards like `h*t` group neighbors.',
    'Pre-index wildcard patterns -> words; BFS tracking visited words returns shortest step count.',
    'Time O(N·L²) | Space O(N·L²)',
    `function ladderLength(beginWord, endWord, wordList) {
  if (!wordList.includes(endWord)) return 0;

  const patterns = new Map();
  for (const word of [beginWord, ...wordList]) {
    for (let i = 0; i < word.length; i++) {
      const pattern = word.slice(0, i) + '*' + word.slice(i + 1);
      if (!patterns.has(pattern)) patterns.set(pattern, []);
      patterns.get(pattern).push(word);
    }
  }

  const queue = [[beginWord, 1]];
  const visited = new Set([beginWord]);

  while (queue.length > 0) {
    const [word, steps] = queue.shift();
    if (word === endWord) return steps;

    for (let i = 0; i < word.length; i++) {
      const pattern = word.slice(0, i) + '*' + word.slice(i + 1);
      for (const next of patterns.get(pattern) || []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push([next, steps + 1]);
        }
      }
    }
  }

  return 0;
}`
  ),
  q(
    'tg-22',
    S,
    'Number of Connected Components',
    'Medium',
    'Union-Find',
    'Count connected components in an undirected graph of n nodes.',
    'Start `components = n` and decrement on every successful union.',
    'Path compression + union by rank across all edges.',
    'Time O(E·α(V)) | Space O(V)',
    `function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(1);
  let components = n;

  function find(x) {
    if (parent[x] !== x) {
      parent[x] = find(parent[x]);
    }
    return parent[x];
  }

  function union(a, b) {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA === rootB) return false;

    if (rank[rootA] < rank[rootB]) {
      parent[rootA] = rootB;
    } else if (rank[rootA] > rank[rootB]) {
      parent[rootB] = rootA;
    } else {
      parent[rootB] = rootA;
      rank[rootA] += 1;
    }
    return true;
  }

  for (const [u, v] of edges) {
    if (union(u, v)) {
      components -= 1;
    }
  }

  return components;
}`
  ),
  q(
    'tg-23',
    S,
    'Redundant Connection',
    'Medium',
    'Union-Find',
    'Return the edge that creates a cycle in a tree + 1 extra edge.',
    'First edge whose endpoints already share a root creates the cycle.',
    'Iterate edges calling `union(u, v)`; return the first edge returning false.',
    'Time O(E·α(V)) | Space O(V)',
    `function findRedundantConnection(edges) {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);

  function find(x) {
    if (parent[x] !== x) {
      parent[x] = find(parent[x]);
    }
    return parent[x];
  }

  function union(a, b) {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA === rootB) return false;
    parent[rootB] = rootA;
    return true;
  }

  for (const [u, v] of edges) {
    if (!union(u, v)) {
      return [u, v];
    }
  }

  return [];
}`
  ),
  q(
    'tg-24',
    S,
    'Network Delay Time (Dijkstra)',
    'Medium',
    'Dijkstra Min-Heap',
    'Shortest time for a signal from k to reach all n nodes (non-negative weights).',
    'Use a min-priority queue keyed by cumulative distance.',
    'Pop smallest dist node (skip if stale), relax outgoing edges; answer is max dist if all reached.',
    'Time O(E log V) | Space O(V+E)',
    `function networkDelayTime(times, n, k) {
  const graph = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) {
    graph[u].push([v, w]);
  }

  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;

  // Replace sort with a binary min-heap for large graphs.
  const heap = [[0, k]];

  while (heap.length > 0) {
    heap.sort((a, b) => a[0] - b[0]);
    const [time, node] = heap.shift();
    if (time > dist[node]) continue;

    for (const [next, weight] of graph[node]) {
      const candidate = time + weight;
      if (candidate < dist[next]) {
        dist[next] = candidate;
        heap.push([candidate, next]);
      }
    }
  }

  const maxTime = Math.max(...dist.slice(1));
  return maxTime === Infinity ? -1 : maxTime;
}`
  ),
  q(
    'tg-25',
    S,
    'Cheapest Flights Within K Stops',
    'Medium',
    'Bellman-Ford',
    'Cheapest path from src to dst using at most k stops.',
    'Run exactly `k + 1` relaxation rounds using a copy of `dist`.',
    'Clone `tmp = [...dist]` per round so paths cannot exceed the current stop limit.',
    'Time O(k·E) | Space O(V)',
    `function findCheapestPrice(n, flights, src, dst, k) {
  let dist = new Array(n).fill(Infinity);
  dist[src] = 0;

  for (let round = 0; round <= k; round++) {
    const nextDist = [...dist];

    for (const [from, to, price] of flights) {
      if (dist[from] !== Infinity && dist[from] + price < nextDist[to]) {
        nextDist[to] = dist[from] + price;
      }
    }

    dist = nextDist;
  }

  return dist[dst] === Infinity ? -1 : dist[dst];
}`
  ),
  q(
    'tg-26',
    S,
    'Reverse Linked List',
    'Easy',
    'Pointer Rewiring',
    'Reverse a singly linked list iteratively in O(1) space.',
    'Save `next` before pointing `curr.next = prev`.',
    'Loop advancing `prev = curr; curr = next` until curr is null.',
    'Time O(n) | Space O(1)',
    `function reverseList(head) {
  let prev = null;
  let current = head;

  while (current) {
    const nextNode = current.next;
    current.next = prev;
    prev = current;
    current = nextNode;
  }

  return prev;
}`
  ),
  q(
    'tg-27',
    S,
    'Linked List Cycle (Floyd)',
    'Easy',
    'Slow / Fast Pointers',
    'Detect if a linked list contains a cycle in O(1) memory.',
    'Fast moves 2 steps, slow moves 1 — they meet iff cyclic.',
    'Loop while `fast && fast.next`; return true when `slow === fast`.',
    'Time O(n) | Space O(1)',
    `function hasCycle(head) {
  let slow = head;
  let fast = head;

  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      return true;
    }
  }

  return false;
}`
  ),
  q(
    'tg-28',
    S,
    'LRU Cache',
    'Medium',
    'HashMap + Doubly Linked List',
    'Design O(1) get/put cache evicting the least recently used key.',
    'JS Map preserves insertion order — or wire a DLL + Map.',
    'On access move node to head (most recent); on overflow evict tail and delete from map.',
    'Time O(1) | Space O(capacity)',
    `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return -1;

    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }

    this.cache.set(key, value);
  }
}`
  ),
  q(
    'tg-29',
    S,
    'Merge K Sorted Lists',
    'Hard',
    'Min-Heap / Divide & Conquer',
    'Merge k sorted linked lists into one sorted list.',
    'Either push heads into min-heap or pairwise merge.',
    'Divide & conquer merges pairs in log k rounds using O(1) extra space per merge.',
    'Time O(N log k) | Space O(log k)',
    `function mergeKLists(lists) {
  if (lists.length === 0) return null;

  function mergeTwo(a, b) {
    const dummy = { val: 0, next: null };
    let tail = dummy;

    while (a && b) {
      if (a.val <= b.val) {
        tail.next = a;
        a = a.next;
      } else {
        tail.next = b;
        b = b.next;
      }
      tail = tail.next;
    }

    tail.next = a || b;
    return dummy.next;
  }

  let current = lists;
  while (current.length > 1) {
    const merged = [];
    for (let i = 0; i < current.length; i += 2) {
      merged.push(mergeTwo(current[i], current[i + 1] || null));
    }
    current = merged;
  }

  return current[0];
}`
  ),
  q(
    'tg-30',
    S,
    'Find Median from Data Stream',
    'Hard',
    'Two Heaps',
    'Support addNum and findMedian in streaming fashion.',
    'Max-heap for lower half, min-heap for upper half.',
    'Rebalance so `0 <= maxHeap.size - minHeap.size <= 1`; median is top or avg of both tops.',
    'Add O(log n) | Median O(1)',
    `class MedianFinder {
  constructor() {
    this.sorted = [];
  }

  addNum(num) {
    // Use lowerMaxHeap + upperMinHeap for O(log n) inserts at scale.
    let lo = 0;
    let hi = this.sorted.length;

    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.sorted[mid] < num) lo = mid + 1;
      else hi = mid;
    }

    this.sorted.splice(lo, 0, num);
  }

  findMedian() {
    const n = this.sorted.length;
    const mid = Math.floor(n / 2);

    if (n % 2 === 1) {
      return this.sorted[mid];
    }

    return (this.sorted[mid - 1] + this.sorted[mid]) / 2;
  }
}`
  ),
];
