import { q } from '../schema.js';

const S = 'dsa_dp_greedy';

export const DP_GREEDY_QS = [
  q(
    'dp-01',
    S,
    'Climbing Stairs',
    'Easy',
    '1D DP',
    'Ways to reach step n taking 1 or 2 steps at a time.',
    'Same recurrence as Fibonacci.',
    'Keep only `prev2, prev1`; step forward `cur = prev1 + prev2`.',
    'Time O(n) | Space O(1)',
    `function climbStairs(n) {
  let prev2 = 1;
  let prev1 = 1;

  for (let step = 2; step <= n; step++) {
    const current = prev1 + prev2;
    prev2 = prev1;
    prev1 = current;
  }

  return prev1;
}`
  ),
  q(
    'dp-02',
    S,
    'House Robber',
    'Medium',
    '1D DP',
    'Maximize sum of non-adjacent array elements.',
    'At house i choose skip (`prev1`) or rob (`prev2 + nums[i]`).',
    'Roll two state variables forward updating `max(prev1, prev2 + x)`.',
    'Time O(n) | Space O(1)',
    `function rob(nums) {
  let prev2 = 0;
  let prev1 = 0;

  for (const money of nums) {
    const current = Math.max(prev1, prev2 + money);
    prev2 = prev1;
    prev1 = current;
  }

  return prev1;
}`
  ),
  q(
    'dp-03',
    S,
    'House Robber II (Circular)',
    'Medium',
    '1D DP',
    'Same as House Robber except first and last houses are adjacent.',
    'You cannot rob both index 0 and index n-1.',
    'Take `max(robLinear(0..n-2), robLinear(1..n-1))` (handle n===1 edge case).',
    'Time O(n) | Space O(1)',
    `function robCircular(nums) {
  if (nums.length === 1) return nums[0];

  function robRange(start, end) {
    let prev2 = 0;
    let prev1 = 0;

    for (let i = start; i <= end; i++) {
      const current = Math.max(prev1, prev2 + nums[i]);
      prev2 = prev1;
      prev1 = current;
    }

    return prev1;
  }

  return Math.max(
    robRange(0, nums.length - 2),
    robRange(1, nums.length - 1)
  );
}`
  ),
  q(
    'dp-04',
    S,
    'Coin Change (Min Coins)',
    'Medium',
    'Unbounded Knapsack',
    'Fewest coins to form `amount` (or -1 if impossible).',
    'Greedy fails on sets like [1, 3, 4] target 6!',
    'DP array length amount+1 initialized to Infinity, `dp[0]=0`; `dp[a]=min(dp[a], 1+dp[a-c])`.',
    'Time O(amount·n) | Space O(amount)',
    `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  for (const coin of coins) {
    for (let total = coin; total <= amount; total++) {
      dp[total] = Math.min(dp[total], dp[total - coin] + 1);
    }
  }

  return dp[amount] === Infinity ? -1 : dp[amount];
}`
  ),
  q(
    'dp-05',
    S,
    'Coin Change II (Combinations)',
    'Medium',
    'Unbounded Knapsack',
    'Count unique combinations summing to amount (order does not matter).',
    'Outer loop MUST be coins so permutations aren’t double counted.',
    '`dp[0]=1`; for each coin, for a=coin..amount: `dp[a] += dp[a-coin]`.',
    'Time O(amount·n) | Space O(amount)',
    `function change(amount, coins) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;

  for (const coin of coins) {
    for (let total = coin; total <= amount; total++) {
      dp[total] += dp[total - coin];
    }
  }

  return dp[amount];
}`
  ),
  q(
    'dp-06',
    S,
    'Longest Increasing Subsequence',
    'Medium',
    'Patience Sorting / DP',
    'Length of longest strictly increasing subsequence.',
    'Binary search on `tails` array achieves O(n log n).',
    'Maintain smallest tail for each length; replace first tail >= x via binary search.',
    'Time O(n log n) | Space O(n)',
    `function lengthOfLIS(nums) {
  const tails = [];

  for (const num of nums) {
    let lo = 0;
    let hi = tails.length;

    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < num) lo = mid + 1;
      else hi = mid;
    }

    tails[lo] = num;
  }

  return tails.length;
}`
  ),
  q(
    'dp-07',
    S,
    'Word Break',
    'Medium',
    '1D DP',
    'Can string s be segmented into words from dictionary?',
    '`dp[i]` = prefix `s[0..i)` is segmentable.',
    'Seed `dp[0]=true`; for i=1..n check any j<i with `dp[j]` true and `s[j..i)` in wordSet.',
    'Time O(n²) | Space O(n)',
    `function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;

  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && words.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }

  return dp[s.length];
}`
  ),
  q(
    'dp-08',
    S,
    'Partition Equal Subset Sum',
    'Medium',
    '0/1 Knapsack',
    'Can array be split into two subsets with equal sum?',
    'Odd total sum is immediately false; target = sum / 2.',
    '1D boolean DP iterating target BACKWARDS so each element is used at most once.',
    'Time O(n·target) | Space O(target)',
    `function canPartition(nums) {
  const total = nums.reduce((sum, n) => sum + n, 0);
  if (total % 2 !== 0) return false;

  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;

  for (const num of nums) {
    for (let s = target; s >= num; s--) {
      dp[s] = dp[s] || dp[s - num];
    }
  }

  return dp[target];
}`
  ),
  q(
    'dp-09',
    S,
    'Longest Common Subsequence',
    'Medium',
    '2D DP',
    'Length of longest subsequence common to text1 and text2.',
    'Match adds 1 + diagonal; mismatch takes max(up, left).',
    'DP table `(m+1)x(n+1)` filling matches `dp[i-1][j-1]+1` else `max(dp[i-1][j], dp[i][j-1])`.',
    'Time O(m·n) | Space O(min(m,n))',
    `function longestCommonSubsequence(text1, text2) {
  const m = text1.length;
  const n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp[m][n];
}`
  ),
  q(
    'dp-10',
    S,
    'Edit Distance (Levenshtein)',
    'Hard',
    '2D DP',
    'Min insert/delete/replace operations to convert word1 to word2.',
    'Base cases: row 0 = j, col 0 = i.',
    'If chars match copy diagonal; else `1 + min(insert, delete, replace)`.',
    'Time O(m·n) | Space O(m·n)',
    `function minDistance(word1, word2) {
  const m = word1.length;
  const n = word2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (word1[i - 1] === word2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] =
          1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return dp[m][n];
}`
  ),
  q(
    'dp-11',
    S,
    'Unique Paths',
    'Medium',
    '2D DP / Combinatorics',
    'Count right/down paths from top-left to bottom-right of m×n grid.',
    'Every cell sums ways from above + left.',
    '1D row initialized to 1s; update `row[j] += row[j-1]` for m-1 rows.',
    'Time O(m·n) | Space O(n)',
    `function uniquePaths(m, n) {
  const row = new Array(n).fill(1);

  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      row[c] += row[c - 1];
    }
  }

  return row[n - 1];
}`
  ),
  q(
    'dp-12',
    S,
    'Maximum Product Subarray',
    'Medium',
    'DP Min/Max',
    'Max product of contiguous subarray (negatives flip sign).',
    'Track BOTH running max AND running min.',
    'When x is negative swap max/min; update `curMax = max(x, curMax*x)` and `curMin = min(x, curMin*x)`.',
    'Time O(n) | Space O(1)',
    `function maxProduct(nums) {
  let curMax = nums[0];
  let curMin = nums[0];
  let best = nums[0];

  for (let i = 1; i < nums.length; i++) {
    const num = nums[i];
    if (num < 0) {
      [curMax, curMin] = [curMin, curMax];
    }
    curMax = Math.max(num, curMax * num);
    curMin = Math.min(num, curMin * num);
    best = Math.max(best, curMax);
  }

  return best;
}`
  ),
  q(
    'dp-13',
    S,
    'Jump Game',
    'Medium',
    'Greedy',
    'Can you reach the last index jumping up to nums[i] steps?',
    'Track the farthest index reachable so far.',
    'Scan i; if `i > farthest` return false; update `farthest = max(farthest, i + nums[i])`.',
    'Time O(n) | Space O(1)',
    `function canJump(nums) {
  let farthest = 0;

  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) {
      return false;
    }
    farthest = Math.max(farthest, i + nums[i]);
  }

  return true;
}`
  ),
  q(
    'dp-14',
    S,
    'Jump Game II',
    'Medium',
    'Greedy BFS Levels',
    'Minimum jumps to reach the last index.',
    'Treat each jump range `[l..r]` as a BFS level.',
    'Track `currentEnd` and `farthest`; when `i === currentEnd`, increment jumps and advance `currentEnd = farthest`.',
    'Time O(n) | Space O(1)',
    `function jump(nums) {
  let jumps = 0;
  let currentEnd = 0;
  let farthest = 0;

  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === currentEnd) {
      jumps += 1;
      currentEnd = farthest;
    }
  }

  return jumps;
}`
  ),
  q(
    'dp-15',
    S,
    'Gas Station',
    'Medium',
    'Greedy',
    'Find starting station index to complete circular route (unique answer).',
    'If total gas < total cost, impossible (-1).',
    'Reset `start = i + 1` and `tank = 0` whenever running tank drops below 0.',
    'Time O(n) | Space O(1)',
    `function canCompleteCircuit(gas, cost) {
  let totalTank = 0;
  let currentTank = 0;
  let start = 0;

  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    totalTank += diff;
    currentTank += diff;

    if (currentTank < 0) {
      start = i + 1;
      currentTank = 0;
    }
  }

  return totalTank >= 0 ? start : -1;
}`
  ),
  q(
    'dp-16',
    S,
    'Non-Overlapping Intervals',
    'Medium',
    'Greedy Interval',
    'Min intervals to remove so remaining intervals don’t overlap.',
    'Sort by END time to always keep the interval freeing space earliest.',
    'Track `prevEnd`; if `start < prevEnd` increment removals, else update `prevEnd = end`.',
    'Time O(n log n) | Space O(1)',
    `function eraseOverlapIntervals(intervals) {
  intervals.sort((a, b) => a[1] - b[1]);
  let removals = 0;
  let prevEnd = -Infinity;

  for (const [start, end] of intervals) {
    if (start < prevEnd) {
      removals += 1;
    } else {
      prevEnd = end;
    }
  }

  return removals;
}`
  ),
  q(
    'dp-17',
    S,
    'Meeting Rooms II',
    'Medium',
    'Sweep Line / Min-Heap',
    'Minimum conference rooms needed for overlapping meetings.',
    'Sort starts and ends independently (or min-heap of end times).',
    'Two-pointer sweep: `+1` room on start < end, else free a room advancing end pointer.',
    'Time O(n log n) | Space O(n)',
    `function minMeetingRooms(intervals) {
  const starts = intervals.map((i) => i[0]).sort((a, b) => a - b);
  const ends = intervals.map((i) => i[1]).sort((a, b) => a - b);

  let rooms = 0;
  let endPtr = 0;

  for (let i = 0; i < starts.length; i++) {
    if (starts[i] < ends[endPtr]) {
      rooms += 1;
    } else {
      endPtr += 1;
    }
  }

  return rooms;
}`
  ),
  q(
    'dp-18',
    S,
    'Binary Search',
    'Easy',
    'Binary Search',
    'Find target index in sorted array in O(log n).',
    'Use `mid = lo + Math.floor((hi - lo) / 2)`.',
    'Loop `while (lo <= hi)` shrinking left or right strictly past mid.',
    'Time O(log n) | Space O(1)',
    `function search(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }

  return -1;
}`
  ),
  q(
    'dp-19',
    S,
    'Search in Rotated Sorted Array',
    'Medium',
    'Binary Search',
    'Search target in sorted array rotated at an unknown pivot.',
    'At least one half `[lo..mid]` or `[mid..hi]` is strictly sorted.',
    'Check which half is sorted; verify if target lies within its bounds, discard the other half.',
    'Time O(log n) | Space O(1)',
    `function searchRotated(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;

    if (nums[lo] <= nums[mid]) {
      if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }

  return -1;
}`
  ),
  q(
    'dp-20',
    S,
    'Find Minimum in Rotated Sorted Array',
    'Medium',
    'Binary Search',
    'Find min element in rotated sorted array with unique elements.',
    'Compare `nums[mid]` with `nums[hi]`.',
    'If `nums[mid] > nums[hi]`, min is right (`lo = mid + 1`); else `hi = mid`.',
    'Time O(log n) | Space O(1)',
    `function findMin(nums) {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] > nums[hi]) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }

  return nums[lo];
}`
  ),
  q(
    'dp-21',
    S,
    'Koko Eating Bananas',
    'Medium',
    'Binary Search on Answer',
    'Minimum integer eating speed k to finish piles within h hours.',
    'Total hours is monotonically decreasing as speed k increases.',
    'Binary search k in `[1, max(piles)]` summing `ceil(p / mid)` vs `h`.',
    'Time O(n log M) | Space O(1)',
    `function minEatingSpeed(piles, h) {
  let lo = 1;
  let hi = Math.max(...piles);

  while (lo < hi) {
    const speed = lo + Math.floor((hi - lo) / 2);
    let hours = 0;

    for (const pile of piles) {
      hours += Math.ceil(pile / speed);
    }

    if (hours <= h) {
      hi = speed;
    } else {
      lo = speed + 1;
    }
  }

  return lo;
}`
  ),
  q(
    'dp-22',
    S,
    'Subsets (Power Set)',
    'Medium',
    'Backtracking',
    'Return all possible subsets of distinct integers.',
    'At each index either include or exclude the element.',
    'DFS pushing current path copy; loop `j=i..n-1` push/recurse/pop.',
    'Time O(n·2ⁿ) | Space O(n)',
    `function subsets(nums) {
  const result = [];
  const path = [];

  function backtrack(start) {
    result.push([...path]);

    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      backtrack(i + 1);
      path.pop();
    }
  }

  backtrack(0);
  return result;
}`
  ),
  q(
    'dp-23',
    S,
    'Combination Sum',
    'Medium',
    'Backtracking',
    'All unique combos summing to target (elements reusable).',
    'Recurse with same index `j` to allow reuse, never earlier indices.',
    'Prune immediately when remaining target < 0; save copy at 0.',
    'Time O(n^(T/min)) | Space O(T/min)',
    `function combinationSum(candidates, target) {
  candidates.sort((a, b) => a - b);
  const result = [];
  const path = [];

  function backtrack(start, remaining) {
    if (remaining === 0) {
      result.push([...path]);
      return;
    }

    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > remaining) break;
      path.push(candidates[i]);
      backtrack(i, remaining - candidates[i]);
      path.pop();
    }
  }

  backtrack(0, target);
  return result;
}`
  ),
  q(
    'dp-24',
    S,
    'Permutations',
    'Medium',
    'Backtracking',
    'Generate all permutations of distinct integers.',
    'Track `used[]` boolean array across indices.',
    'At each slot try unused element, mark used, recurse, unmark.',
    'Time O(n·n!) | Space O(n)',
    `function permute(nums) {
  const result = [];
  const path = [];
  const used = new Array(nums.length).fill(false);

  function backtrack() {
    if (path.length === nums.length) {
      result.push([...path]);
      return;
    }

    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      backtrack();
      path.pop();
      used[i] = false;
    }
  }

  backtrack();
  return result;
}`
  ),
  q(
    'dp-25',
    S,
    'Decode Ways',
    'Medium',
    '1D DP',
    'Count ways to decode a digit string where A=1..Z=26.',
    'Careful with leading `0` — `0` cannot stand alone.',
    'DP where `dp[i]` adds `dp[i-1]` if 1-digit in 1..9 and `dp[i-2]` if 2-digit in 10..26.',
    'Time O(n) | Space O(1)',
    `function numDecodings(s) {
  if (!s || s[0] === '0') return 0;

  let prev2 = 1;
  let prev1 = 1;

  for (let i = 1; i < s.length; i++) {
    let current = 0;

    if (s[i] !== '0') {
      current += prev1;
    }

    const twoDigit = Number(s.slice(i - 1, i + 1));
    if (twoDigit >= 10 && twoDigit <= 26) {
      current += prev2;
    }

    prev2 = prev1;
    prev1 = current;
  }

  return prev1;
}`
  ),
];
