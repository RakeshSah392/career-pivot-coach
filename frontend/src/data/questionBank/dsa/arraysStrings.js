import { q } from '../schema.js';

const S = 'dsa_arrays';

export const ARRAYS_STRINGS_QS = [
  q(
    'arr-01',
    S,
    'Two Sum',
    'Easy',
    'Hash Map',
    'Given an array of integers and a target, return indices of two numbers that add up to target.',
    'Store each visited value -> index in a map.',
    'Single pass: check if `target - num` already exists in the map; otherwise insert `num -> i`.',
    'Time O(n) | Space O(n)',
    `function twoSum(nums, target) {
  const seen = new Map();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }

  return [];
}`
  ),
  q(
    'arr-02',
    S,
    'Best Time to Buy and Sell Stock',
    'Easy',
    'Tracking Min',
    'Maximize profit from one buy followed by one sell.',
    'Track the lowest price seen so far.',
    'Update `minPrice = min(minPrice, p)` and `best = max(best, p - minPrice)` in one pass.',
    'Time O(n) | Space O(1)',
    `function maxProfit(prices) {
  let minPrice = Infinity;
  let bestProfit = 0;

  for (const price of prices) {
    minPrice = Math.min(minPrice, price);
    bestProfit = Math.max(bestProfit, price - minPrice);
  }

  return bestProfit;
}`
  ),
  q(
    'arr-03',
    S,
    'Contains Duplicate',
    'Easy',
    'Hash Set',
    'Return true if any value appears at least twice in the array.',
    'Compare set size or check membership during iteration.',
    'Insert each number into a Set; return true immediately if already present.',
    'Time O(n) | Space O(n)',
    `function containsDuplicate(nums) {
  const seen = new Set();

  for (const num of nums) {
    if (seen.has(num)) {
      return true;
    }
    seen.add(num);
  }

  return false;
}`
  ),
  q(
    'arr-04',
    S,
    'Product of Array Except Self',
    'Medium',
    'Prefix / Suffix',
    'Return array where output[i] is product of all elements except nums[i], without division.',
    'Split product into everything left of i times everything right of i.',
    'Pass 1 writes prefix products into result; Pass 2 multiplies running suffix product backwards.',
    'Time O(n) | Space O(1) extra',
    `function productExceptSelf(nums) {
  const n = nums.length;
  const result = new Array(n).fill(1);

  let prefix = 1;
  for (let i = 0; i < n; i++) {
    result[i] = prefix;
    prefix *= nums[i];
  }

  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    result[i] *= suffix;
    suffix *= nums[i];
  }

  return result;
}`
  ),
  q(
    'arr-05',
    S,
    'Maximum Subarray (Kadane)',
    'Medium',
    'Kadane / DP',
    'Find the contiguous subarray with the largest sum.',
    'Drop a running sum whenever it turns negative.',
    'Maintain `cur = max(x, cur + x)` and `best = max(best, cur)` across the array.',
    'Time O(n) | Space O(1)',
    `function maxSubArray(nums) {
  let current = nums[0];
  let best = nums[0];

  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }

  return best;
}`
  ),
  q(
    'arr-06',
    S,
    'Valid Anagram',
    'Easy',
    'Frequency Count',
    'Return true if string t is an anagram of string s.',
    'Count characters with a map or 26-slot array.',
    'Increment counts for s, decrement for t, verify every count ends at 0.',
    'Time O(n) | Space O(1)',
    `function isAnagram(s, t) {
  if (s.length !== t.length) {
    return false;
  }

  const counts = {};
  for (const ch of s) {
    counts[ch] = (counts[ch] || 0) + 1;
  }

  for (const ch of t) {
    if (!counts[ch]) {
      return false;
    }
    counts[ch] -= 1;
  }

  return true;
}`
  ),
  q(
    'arr-07',
    S,
    'Valid Palindrome',
    'Easy',
    'Two Pointers',
    'Check if a string is a palindrome ignoring non-alphanumeric chars and case.',
    'Use left and right pointers skipping punctuation.',
    'Advance l/r past non-alphanumerics and compare lowercased characters until pointers cross.',
    'Time O(n) | Space O(1)',
    `function isPalindrome(s) {
  const isAlphaNum = (ch) => /[a-z0-9]/i.test(ch);
  let left = 0;
  let right = s.length - 1;

  while (left < right) {
    while (left < right && !isAlphaNum(s[left])) left += 1;
    while (left < right && !isAlphaNum(s[right])) right -= 1;

    if (s[left].toLowerCase() !== s[right].toLowerCase()) {
      return false;
    }
    left += 1;
    right -= 1;
  }

  return true;
}`
  ),
  q(
    'arr-08',
    S,
    'Group Anagrams',
    'Medium',
    'Canonical Key',
    'Group an array of strings that are anagrams of each other.',
    'Map each word to a canonical signature.',
    'Use sorted characters or 26-count tuple string as the HashMap key; collect grouped lists.',
    'Time O(n·k) | Space O(n·k)',
    `function groupAnagrams(strs) {
  const groups = new Map();

  for (const word of strs) {
    const freq = new Array(26).fill(0);
    for (const ch of word) {
      freq[ch.charCodeAt(0) - 97] += 1;
    }
    const key = freq.join('#');
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(word);
  }

  return Array.from(groups.values());
}`
  ),
  q(
    'arr-09',
    S,
    'Top K Frequent Elements',
    'Medium',
    'Bucket Sort',
    'Return the k most frequent numbers in better than O(n log n) time.',
    'Frequencies are bounded by array length n.',
    'Count frequencies, place values in buckets indexed by count, scan buckets from n down to 1.',
    'Time O(n) | Space O(n)',
    `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const num of nums) {
    freq.set(num, (freq.get(num) || 0) + 1);
  }

  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, count] of freq.entries()) {
    buckets[count].push(num);
  }

  const result = [];
  for (let i = buckets.length - 1; i >= 1 && result.length < k; i--) {
    for (const num of buckets[i]) {
      result.push(num);
      if (result.length === k) {
        return result;
      }
    }
  }

  return result;
}`
  ),
  q(
    'arr-10',
    S,
    'Longest Consecutive Sequence',
    'Medium',
    'Hash Set',
    'Find the length of the longest consecutive integer sequence in O(n) time.',
    'Only start counting at sequence heads where `num - 1` is absent.',
    'Put all numbers in a Set; for each x without `x-1`, expand `x+1, x+2...` and track max streak.',
    'Time O(n) | Space O(n)',
    `function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;

  for (const num of set) {
    if (!set.has(num - 1)) {
      let length = 1;
      while (set.has(num + length)) {
        length += 1;
      }
      best = Math.max(best, length);
    }
  }

  return best;
}`
  ),
  q(
    'arr-11',
    S,
    '3Sum',
    'Medium',
    'Sort + Two Pointers',
    'Find all unique triplets summing to zero.',
    'Sort first so duplicates sit adjacent and two-pointer works.',
    'Fix i (skipping dupes), run l/r two pointers on (i+1..n-1) skipping duplicate matches.',
    'Time O(n²) | Space O(1) extra',
    `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const result = [];

  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;

    let left = i + 1;
    let right = nums.length - 1;

    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];
      if (sum < 0) {
        left += 1;
      } else if (sum > 0) {
        right -= 1;
      } else {
        result.push([nums[i], nums[left], nums[right]]);
        left += 1;
        right -= 1;
        while (left < right && nums[left] === nums[left - 1]) left += 1;
        while (left < right && nums[right] === nums[right + 1]) right -= 1;
      }
    }
  }

  return result;
}`
  ),
  q(
    'arr-12',
    S,
    'Container With Most Water',
    'Medium',
    'Two Pointers',
    'Pick two vertical lines maximizing trapped water area.',
    'Moving the taller wall can never increase min height.',
    'Start l=0, r=n-1; compute area, move whichever pointer has the smaller height.',
    'Time O(n) | Space O(1)',
    `function maxArea(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;

  while (left < right) {
    const area = Math.min(height[left], height[right]) * (right - left);
    best = Math.max(best, area);

    if (height[left] < height[right]) {
      left += 1;
    } else {
      right -= 1;
    }
  }

  return best;
}`
  ),
  q(
    'arr-13',
    S,
    'Trapping Rain Water',
    'Hard',
    'Two Pointers',
    'Compute total rainwater trapped between elevation bars.',
    'Water at i depends on min(maxLeft, maxRight) - height[i].',
    'Move the side with the smaller running max inward, accumulating `maxSide - h[ptr]`.',
    'Time O(n) | Space O(1)',
    `function trap(height) {
  let left = 0;
  let right = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;

  while (left < right) {
    if (height[left] <= height[right]) {
      leftMax = Math.max(leftMax, height[left]);
      water += leftMax - height[left];
      left += 1;
    } else {
      rightMax = Math.max(rightMax, height[right]);
      water += rightMax - height[right];
      right -= 1;
    }
  }

  return water;
}`
  ),
  q(
    'arr-14',
    S,
    'Longest Substring Without Repeating Chars',
    'Medium',
    'Sliding Window',
    'Length of longest substring with all unique characters.',
    'Store last seen index of each character.',
    'Advance right; if char seen inside current window, jump `left = max(left, lastIdx[c] + 1)`.',
    'Time O(n) | Space O(min(n, Σ))',
    `function lengthOfLongestSubstring(s) {
  const lastIndex = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastIndex.has(ch) && lastIndex.get(ch) >= left) {
      left = lastIndex.get(ch) + 1;
    }
    lastIndex.set(ch, right);
    best = Math.max(best, right - left + 1);
  }

  return best;
}`
  ),
  q(
    'arr-15',
    S,
    'Longest Repeating Character Replacement',
    'Medium',
    'Sliding Window',
    'Longest substring convertible to one repeated letter with ≤ k changes.',
    'Window is valid when `len - maxFreq <= k`.',
    'Track char counts and running `maxFreq`; shrink left by 1 whenever `r - l + 1 - maxFreq > k`.',
    'Time O(n) | Space O(1)',
    `function characterReplacement(s, k) {
  const counts = new Array(26).fill(0);
  let left = 0;
  let maxFreq = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const idx = s.charCodeAt(right) - 65;
    counts[idx] += 1;
    maxFreq = Math.max(maxFreq, counts[idx]);

    while (right - left + 1 - maxFreq > k) {
      counts[s.charCodeAt(left) - 65] -= 1;
      left += 1;
    }

    best = Math.max(best, right - left + 1);
  }

  return best;
}`
  ),
  q(
    'arr-16',
    S,
    'Minimum Window Substring',
    'Hard',
    'Sliding Window',
    'Smallest substring of s containing every char of t with multiplicities.',
    'Track how many unique required chars currently meet target count.',
    'Expand right until `formed === required`, then shrink left greedily recording minimum span.',
    'Time O(n + m) | Space O(n + m)',
    `function minWindow(s, t) {
  if (t.length > s.length) return '';

  const need = new Map();
  for (const ch of t) {
    need.set(ch, (need.get(ch) || 0) + 1);
  }

  const windowMap = new Map();
  const required = need.size;
  let formed = 0;
  let left = 0;
  let best = [Infinity, 0, 0];

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    windowMap.set(ch, (windowMap.get(ch) || 0) + 1);

    if (need.has(ch) && windowMap.get(ch) === need.get(ch)) {
      formed += 1;
    }

    while (formed === required) {
      if (right - left + 1 < best[0]) {
        best = [right - left + 1, left, right + 1];
      }

      const drop = s[left];
      windowMap.set(drop, windowMap.get(drop) - 1);
      if (need.has(drop) && windowMap.get(drop) < need.get(drop)) {
        formed -= 1;
      }
      left += 1;
    }
  }

  return best[0] === Infinity ? '' : s.slice(best[1], best[2]);
}`
  ),
  q(
    'arr-17',
    S,
    'Sliding Window Maximum',
    'Hard',
    'Monotonic Queue',
    'Return the max element in each contiguous window of size k.',
    'Keep indices in a deque sorted by descending value.',
    'Pop smaller values from back, drop out-of-window index from front, push i; front is window max.',
    'Time O(n) | Space O(k)',
    `function maxSlidingWindow(nums, k) {
  const deque = [];
  const result = [];

  for (let i = 0; i < nums.length; i++) {
    while (deque.length && deque[0] <= i - k) {
      deque.shift();
    }
    while (deque.length && nums[deque.at(-1)] <= nums[i]) {
      deque.pop();
    }
    deque.push(i);

    if (i >= k - 1) {
      result.push(nums[deque[0]]);
    }
  }

  return result;
}`
  ),
  q(
    'arr-18',
    S,
    'Subarray Sum Equals K',
    'Medium',
    'Prefix Sum + Map',
    'Count contiguous subarrays whose elements sum exactly to k (negatives allowed).',
    'Two-sum on prefix sums! Seed `{0: 1}`.',
    'Track running sum; add `freq.get(sum - k)` to answer, then increment `freq.get(sum)`.',
    'Time O(n) | Space O(n)',
    `function subarraySum(nums, k) {
  const freq = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;

  for (const num of nums) {
    sum += num;
    count += freq.get(sum - k) || 0;
    freq.set(sum, (freq.get(sum) || 0) + 1);
  }

  return count;
}`
  ),
  q(
    'arr-19',
    S,
    'Merge Intervals',
    'Medium',
    'Sort + Sweep',
    'Merge all overlapping [start, end] intervals.',
    'Sort intervals by start time.',
    'Iterate sorted list: if `start <= last.end`, extend `last.end = max(...)`; else push new interval.',
    'Time O(n log n) | Space O(n)',
    `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [intervals[0]];

  for (let i = 1; i < intervals.length; i++) {
    const [start, end] = intervals[i];
    const last = merged.at(-1);

    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  return merged;
}`
  ),
  q(
    'arr-20',
    S,
    'Move Zeroes',
    'Easy',
    'Slow/Fast Pointers',
    'Move all 0s to the end while keeping relative order of non-zero items.',
    'Keep a write pointer for the next non-zero slot.',
    'Scan with read pointer; whenever `nums[r] !== 0`, swap with `nums[w++]`.',
    'Time O(n) | Space O(1)',
    `function moveZeroes(nums) {
  let write = 0;

  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write += 1;
    }
  }

  return nums;
}`
  ),
  q(
    'arr-21',
    S,
    'Remove Duplicates from Sorted Array',
    'Easy',
    'Slow/Fast Pointers',
    'Deduplicate a sorted array in-place and return new logical length.',
    'Write only when current value differs from previous kept value.',
    'Start `w = 1`; if `nums[r] !== nums[w - 1]`, assign `nums[w++] = nums[r]`.',
    'Time O(n) | Space O(1)',
    `function removeDuplicates(nums) {
  if (nums.length === 0) return 0;

  let write = 1;
  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[write - 1]) {
      nums[write] = nums[read];
      write += 1;
    }
  }

  return write;
}`
  ),
  q(
    'arr-22',
    S,
    'Rotate Array by K',
    'Medium',
    'Triple Reverse',
    'Rotate array right by k steps in-place with O(1) space.',
    'Normalize `k %= n`. Reverse whole, then two halves.',
    'Reverse `[0..n-1]`, reverse `[0..k-1]`, reverse `[k..n-1]`.',
    'Time O(n) | Space O(1)',
    `function rotate(nums, k) {
  const n = nums.length;
  const steps = k % n;

  const reverse = (left, right) => {
    while (left < right) {
      [nums[left], nums[right]] = [nums[right], nums[left]];
      left += 1;
      right -= 1;
    }
  };

  reverse(0, n - 1);
  reverse(0, steps - 1);
  reverse(steps, n - 1);
}`
  ),
  q(
    'arr-23',
    S,
    'Sort Colors (Dutch National Flag)',
    'Medium',
    '3-Way Partition',
    'Sort array of 0s, 1s, and 2s in one pass with O(1) space.',
    'Maintain low (0s end), mid (cursor), high (2s start).',
    'If 0 swap with low & advance both; if 1 advance mid; if 2 swap with high & decrement high only.',
    'Time O(n) | Space O(1)',
    `function sortColors(nums) {
  let low = 0;
  let mid = 0;
  let high = nums.length - 1;

  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low += 1;
      mid += 1;
    } else if (nums[mid] === 1) {
      mid += 1;
    } else {
      // Do not advance mid until the swapped-in value is inspected.
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high -= 1;
    }
  }
}`
  ),
  q(
    'arr-24',
    S,
    'Valid Parentheses',
    'Easy',
    'Stack',
    'Check if brackets `()[]{}` are properly nested and closed.',
    'Push expected closing bracket on open.',
    'On open push matching closer; on close pop and verify exact match. Stack must end empty.',
    'Time O(n) | Space O(n)',
    `function isValid(s) {
  const stack = [];
  const pairs = {
    '(': ')',
    '{': '}',
    '[': ']',
  };

  for (const ch of s) {
    if (pairs[ch]) {
      stack.push(pairs[ch]);
    } else if (stack.pop() !== ch) {
      return false;
    }
  }

  return stack.length === 0;
}`
  ),
  q(
    'arr-25',
    S,
    'Daily Temperatures',
    'Medium',
    'Monotonic Stack',
    'For each day, find how many days until a warmer temperature.',
    'Store unresolved indices in a decreasing stack.',
    'When `T[i] > T[st.top]`, pop idx and record `ans[idx] = i - idx`. Push i.',
    'Time O(n) | Space O(n)',
    `function dailyTemperatures(temperatures) {
  const answer = new Array(temperatures.length).fill(0);
  const stack = [];

  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length && temperatures[i] > temperatures[stack.at(-1)]) {
      const prevIdx = stack.pop();
      answer[prevIdx] = i - prevIdx;
    }
    stack.push(i);
  }

  return answer;
}`
  ),
  q(
    'arr-26',
    S,
    'Largest Rectangle in Histogram',
    'Hard',
    'Monotonic Stack',
    'Find largest rectangle area formed by histogram bars.',
    'Each bar spans until the first shorter bar left and right.',
    'Maintain increasing height stack; pop when current height < top (sentinel 0 at end) computing width.',
    'Time O(n) | Space O(n)',
    `function largestRectangleArea(heights) {
  const stack = [];
  let best = 0;

  for (let i = 0; i <= heights.length; i++) {
    const currentHeight = i === heights.length ? 0 : heights[i];

    while (stack.length && currentHeight < heights[stack.at(-1)]) {
      const height = heights[stack.pop()];
      const width = stack.length ? i - stack.at(-1) - 1 : i;
      best = Math.max(best, height * width);
    }

    stack.push(i);
  }

  return best;
}`
  ),
  q(
    'arr-27',
    S,
    'Min Stack',
    'Medium',
    'Auxiliary Stack',
    'Design a stack supporting push, pop, top, and getMin in O(1).',
    'Track running minimum alongside every pushed value.',
    'Store pairs `[val, minSoFar]` or a parallel minStack synced on push/pop.',
    'Time O(1) | Space O(n)',
    `class MinStack {
  constructor() {
    this.stack = [];
  }

  push(val) {
    const minSoFar = this.stack.length
      ? Math.min(val, this.stack.at(-1)[1])
      : val;
    this.stack.push([val, minSoFar]);
  }

  pop() {
    this.stack.pop();
  }

  top() {
    return this.stack.at(-1)[0];
  }

  getMin() {
    return this.stack.at(-1)[1];
  }
}`
  ),
  q(
    'arr-28',
    S,
    'Permutation in String',
    'Medium',
    'Fixed Sliding Window',
    'Return true if s2 contains any permutation of s1.',
    'A permutation matches exact character frequencies over length `s1.length`.',
    'Slide a window of length `|s1|` over s2 updating 26-char count diff (`matches === 26`).',
    'Time O(n) | Space O(1)',
    `function checkInclusion(s1, s2) {
  if (s1.length > s2.length) return false;

  const s1Count = new Array(26).fill(0);
  const winCount = new Array(26).fill(0);

  for (let i = 0; i < s1.length; i++) {
    s1Count[s1.charCodeAt(i) - 97] += 1;
    winCount[s2.charCodeAt(i) - 97] += 1;
  }

  let matches = 0;
  for (let i = 0; i < 26; i++) {
    if (s1Count[i] === winCount[i]) matches += 1;
  }

  for (let i = s1.length; i < s2.length; i++) {
    if (matches === 26) return true;

    const add = s2.charCodeAt(i) - 97;
    winCount[add] += 1;
    if (winCount[add] === s1Count[add]) matches += 1;
    else if (winCount[add] === s1Count[add] + 1) matches -= 1;

    const rem = s2.charCodeAt(i - s1.length) - 97;
    winCount[rem] -= 1;
    if (winCount[rem] === s1Count[rem]) matches += 1;
    else if (winCount[rem] === s1Count[rem] - 1) matches -= 1;
  }

  return matches === 26;
}`
  ),
  q(
    'arr-29',
    S,
    'Majority Element (Boyer-Moore)',
    'Easy',
    'Voting Algorithm',
    'Find element appearing > n/2 times in O(1) extra space.',
    'Pair off distinct elements — majority always survives.',
    'Track candidate & count; reset candidate when count hits 0, +1 on match, -1 otherwise.',
    'Time O(n) | Space O(1)',
    `function majorityElement(nums) {
  let candidate = 0;
  let count = 0;

  for (const num of nums) {
    if (count === 0) {
      candidate = num;
    }
    count += num === candidate ? 1 : -1;
  }

  return candidate;
}`
  ),
  q(
    'arr-30',
    S,
    'Encode and Decode Strings',
    'Medium',
    'Length Prefixing',
    'Serialize a list of arbitrary strings into one string and decode losslessly.',
    'Delimiters alone break if strings contain the delimiter.',
    'Prefix each string with `<length>#<string>`. Decoder reads number up to `#` then slices exact length.',
    'Time O(N) | Space O(N)',
    `function encode(strs) {
  return strs.map((s) => \`\${s.length}#\${s}\`).join('');
}

function decode(encoded) {
  const result = [];
  let i = 0;

  while (i < encoded.length) {
    let j = i;
    while (encoded[j] !== '#') {
      j += 1;
    }
    const len = Number(encoded.slice(i, j));
    result.push(encoded.slice(j + 1, j + 1 + len));
    i = j + 1 + len;
  }

  return result;
}`
  ),
];
