// Two pointers, part 4: read-and-write compaction, pairs with a gap, and pointers on two lists.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tp-4.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// An array panel that also works for an empty array, and drops pointers that are outside it.
const row = (label, vals, o = {}) => (vals.length
  ? A(label, vals, { cls: o.cls, ptrs: (o.ptrs || []).filter(p => p.i >= 0 && p.i < vals.length) })
  : L(label, ['empty']));

DSA.problem({
  num: 443,
  ask: 'Shorten an array of characters in place. Each group of equal neighbours becomes the character, followed by the group size when the size is above 1. Write the result at the front of the same array and return its new length.',
  signals: ['The result is written into the same array that is being read.', 'The output is never longer than the input, so writing cannot overtake reading.'],
  hints: ['The answer is shorter than the input or equal to it. What does that allow you to do with the same array?', 'Use one pointer to read a whole group and another to write. The write pointer can never pass the read pointer.', 'Read a group and count it. Write its character at w. If the count is above 1, write each digit of the count. Return w at the end.'],
  idea: 'A group of size 1 takes one cell, and a bigger group takes at most as many cells as it has. So the write pointer is never ahead of the read pointer. Nothing is overwritten before it has been read.',
  steps: ['Set w = 0 for writing and r = 0 for reading.', 'Remember the character at r. Move r right while it sees the same character, and count.', 'Write the character at w and move w.', 'If the count is above 1, write its digits one by one.', 'Repeat until r reaches the end. Return w.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Writing a count of 1. A single character stays alone: "a", not "a1".', 'Writing a count such as 12 into one cell. Each digit needs its own cell.', 'Returning the array. The judge wants the new length and then reads that many cells. This page shows those cells as a string.'],
  follow: 'They may ask for the opposite direction: decode "a2b12" back to the long form. That cannot be done in place, because the output is longer than the input.',
  fn: 'compress',
  code: [
    'function compress(chars) {',
    '  let w = 0, r = 0;',
    '  while (r < chars.length) {',
    '    const ch = chars[r];',
    '    let count = 0;',
    '    while (r < chars.length && chars[r] === ch) { r++; count++; }   // read one group',
    '    chars[w++] = ch;                                               // write its letter',
    '    if (count > 1) {',
    '      for (const digit of String(count)) chars[w++] = digit;       // then its size',
    '    }',
    '  }',
    '  return w;',
    '}',
  ],
  // The real function returns only the length. The test also keeps the cells in front of it.
  call: (f, d) => { const c = d.chars.slice(), n = f(c); return c.slice(0, n).join(''); },
  presets: [{ chars: ['a', 'a', 'b', 'b', 'b', 'c'] }, { chars: ['a', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b'] }, { chars: ['x', 'y', 'z'] }],
  gen: () => { const out = [], groups = 1 + Math.floor(Math.random() * 4); for (let g = 0; g < groups; g++) { const c = pick(['a', 'b', 'c']), len = Math.random() < 0.08 ? 10 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 3); for (let k = 0; k < len; k++) out.push(c); } return { chars: out }; },
  tests: [[{ chars: ['a'] }, 'a'], [{ chars: ['a', 'a', 'b', 'b', 'c', 'c', 'c'] }, 'a2b2c3'], [{ chars: ['a', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b'] }, 'ab12'], [{ chars: ['a', 'b', 'c'] }, 'abc'], [{ chars: ['a', 'a', 'a', 'b', 'a', 'a'] }, 'a3ba2'], [{ chars: ['z', 'z', 'z', 'z', 'z', 'z', 'z', 'z', 'z', 'z'] }, 'z10']],
  brute: d => d.chars.join('').replace(/(.)\1*/g, (group, c) => c + (group.length > 1 ? group.length : '')),
  run(d) {
    const c = d.chars.slice(), n = c.length, F = [], s = rec(F); let w = 0, r = 0, lo = 0;
    const show = () => [row('chars', c, { cls: x => (x < w ? 'hit' : x >= lo && x < r ? 'sel' : ''), ptrs: [{ n: 'w', i: w, c: 'p2' }, { n: 'r', i: r, c: 'p1' }] })];
    s(2, 'w writes and r reads. Both start at index 0. Cells in front of w are the finished answer.', show(), [['w', w], ['r', r]]);
    while (r < n) {
      const ch = c[r]; let count = 0; lo = r;
      while (r < n && c[r] === ch) { r++; count++; }
      const cells = count > 1 ? 1 + String(count).length : 1;
      s(6, `The group of "${ch}" runs from index ${lo} to ${r - 1}. count = ${count}. r is now ${r < n ? 'on index ' + r : 'past the end'}.`, show(), [['ch', ch], ['count', count], ['w', w], ['r', r]]);
      c[w++] = ch;
      s(7, `Write "${ch}" at index ${w - 1}. w moves to ${w}.`, show(), [['ch', ch], ['count', count], ['w', w], ['r', r]], { ask: { q: `The group of "${ch}" has size ${count}. How many cells does it take in the answer, with its letter?`, right: plural(cells, 'cell'), wrong: [plural(cells + 1, 'cell'), plural(cells + 2, 'cell')] } });
      if (count > 1) {
        for (const digit of String(count)) { c[w++] = digit; s(9, `count is ${count}, so write the digit "${digit}" at index ${w - 1}. w moves to ${w}.`, show(), [['ch', ch], ['count', count], ['w', w], ['r', r]]); }
      } else s(8, 'count is 1, so no number is written. A single letter stays alone.', show(), [['ch', ch], ['count', count], ['w', w], ['r', r]]);
    }
    lo = r;
    s(12, `r reached the end. Return w = ${w}. The answer is the first ${plural(w, 'cell')}: "${c.slice(0, w).join('')}".`, show(), [['w', w]], { end: true });
    F.res = c.slice(0, w).join(''); return F;
  },
});

DSA.problem({
  num: 532,
  ask: 'Count the different pairs of values in an array whose difference is exactly k. A pair of values counts once, even if the array holds many copies of them.',
  signals: ['Pairs with a fixed difference, and the order of the array does not matter.', 'Equal pairs must be counted once, so copies need care.'],
  hints: ['The positions do not matter here. What becomes easy if the values are in sorted order?', 'After sorting, keep two pointers with i behind j. A gap that is too small needs a bigger right value.', 'Sort. If the gap is below k, move j. If it is above k, move i. If it equals k, count one pair and move i past all copies of its value.'],
  idea: 'In sorted order, a later j gives a bigger gap and a later i gives a smaller one. If the gap is too small, no earlier j can fit this i, so j moves. If it is too big, no later j can fit this i, so i moves. After a match, i skips its copies, so each value starts one pair only.',
  steps: ['Sort the array.', 'Set i = 0 and j = 1.', 'If i and j are the same index, or the gap is below k, move j.', 'If the gap is above k, move i.', 'If the gap equals k, count it. Then move i until its value changes.', 'Stop when a pointer leaves the array.'],
  cx: 'O(n log n) time for the sort. The two pointers add O(n). Extra space is O(1) besides the sort.',
  traps: ['Letting i and j stand on the same index when k is 0. One value alone is not a pair.', 'Counting the same pair again for every copy. Skip the copies of nums[i] after a match.', 'Using the opposite-ends pattern. Here both pointers move right, because the target is a gap and not a sum.'],
  follow: 'The O(n) version counts every value in a map. For k = 0, count the values seen twice or more. For k > 0, count the values v where v + k is also a key.',
  fn: 'findPairs',
  code: [
    'function findPairs(nums, k) {',
    '  nums.sort((a, b) => a - b);',
    '  let i = 0, j = 1, count = 0;',
    '  while (i < nums.length && j < nums.length) {',
    '    const gap = nums[j] - nums[i];',
    '    if (i === j || gap < k) j++;          // gap too small: bigger right value',
    '    else if (gap > k) i++;                // gap too big: bigger left value',
    '    else {',
    '      count++;',
    '      i++;',
    '      while (i < nums.length && nums[i] === nums[i - 1]) i++;   // skip copies',
    '    }',
    '  }',
    '  return count;',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [3, 1, 4, 1, 5], k: 2 }, { nums: [1, 3, 1, 5, 4], k: 0 }, { nums: [1, 2, 3, 4, 5], k: 1 }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 7), 1, 7), k: Math.floor(Math.random() * 4) }),
  tests: [[{ nums: [3, 1, 4, 1, 5], k: 2 }, 2], [{ nums: [1, 2, 3, 4, 5], k: 1 }, 4], [{ nums: [1, 3, 1, 5, 4], k: 0 }, 1], [{ nums: [7], k: 0 }, 0], [{ nums: [1, 1, 1, 2, 2], k: 0 }, 2], [{ nums: [-1, -2, -3], k: 1 }, 2], [{ nums: [1, 1, 3, 3], k: 2 }, 1], [{ nums: [1, 2], k: 5 }, 0]],
  brute: d => { const seen = new Set(); for (let x = 0; x < d.nums.length; x++) for (let y = x + 1; y < d.nums.length; y++) if (Math.abs(d.nums[x] - d.nums[y]) === d.k) seen.add(Math.min(d.nums[x], d.nums[y]) + ',' + Math.max(d.nums[x], d.nums[y])); return seen.size; },
  run(d) {
    const a = d.nums.slice(), k = d.k, n = a.length, F = [], s = rec(F), pairs = []; let i = 0, j = 1, count = 0, shown = 0;
    const show = () => [row('nums (sorted)', a, { cls: x => (x === i || x === j ? 'on' : x < Math.min(i, j) ? 'pre' : ''), ptrs: [{ n: 'i', i, c: 'p1' }, { n: 'j', i: j, c: 'p2' }] }), L('pairs found', pairs)];
    const vars = () => [['i', i], ['j', j], ['k', k], ['count', count]];
    a.sort((x, y) => x - y);
    s(2, `Sort first: [${a.join(', ')}]. Now a bigger index never has a smaller value.`, [row('nums (sorted)', a), L('pairs found', pairs)], [['k', k]]);
    s(3, n > 1 ? `i starts at index 0 and j at index 1. The target gap is k = ${k}.` : 'i starts at index 0 and j at index 1. The array has one value, so j is already outside it.', show(), vars());
    while (i < n && j < n) {
      const gap = a[j] - a[i], same = i === j;
      const right = same || gap < k ? 'j moves right' : gap > k ? 'i moves right' : 'Count a pair';
      const ask = shown++ < 6 ? { ask: { q: same ? `i and j are both on index ${i}. What happens?` : j < i ? `j is behind i, so the gap ${a[j]} − ${a[i]} is below k = ${k}. What happens?` : `nums[j] − nums[i] = ${a[j]} − ${a[i]} = ${gap}, and k = ${k}. What happens?`, right, wrong: ['j moves right', 'i moves right', 'Count a pair'].filter(x => x !== right) } } : {};
      if (same || gap < k) { j++; s(6, same ? `i and j were on the same index ${i}. One value alone is not a pair, so j moves ${j < n ? 'to index ' + j : 'past the end'}.` : j - 1 < i ? `j was behind i after the skip, so the gap ${a[j - 1]} − ${a[i]} is below ${k}. j moves ${j < n ? 'to index ' + j : 'past the end'} to catch up.` : `Gap ${a[j - 1]} − ${a[i]} = ${gap} is below ${k}, so a bigger right value is needed. j moves ${j < n ? 'to index ' + j : 'past the end'}.`, show(), vars(), ask); }
      else if (gap > k) { i++; s(7, `Gap ${a[j]} − ${a[i - 1]} = ${gap} is above ${k}. i moves to index ${i} to make the gap smaller.`, show(), vars(), ask); }
      else {
        count++; pairs.push(`(${a[i]}, ${a[j]})`);
        s(9, `Gap ${a[j]} − ${a[i]} = ${gap} equals k. Count the pair (${a[i]}, ${a[j]}). count = ${count}.`, show(), vars(), ask);
        const from = i, v = a[i]; i++;
        while (i < n && a[i] === a[i - 1]) i++;
        s(11, `i leaves the value ${v}: it moves from index ${from} ${i < n ? 'to index ' + i : 'past the end'}${i - from > 1 ? ', over ' + plural(i - from - 1, 'copy').replace('copys', 'copies') : ''}. So ${v} cannot start the same pair again.`, show(), vars());
      }
    }
    s(14, `A pointer left the array. ${count ? (count === 1 ? 'There is ' : 'There are ') + plural(count, 'pair') + ' with gap ' + k + ': ' + pairs.join(', ') + '.' : 'No pair has gap ' + k + ', so the answer is 0.'}`, show(), [['count', count]], { end: true });
    F.res = count; return F;
  },
});

DSA.problem({
  num: 31,
  ask: 'Change an array of numbers into the next arrangement in dictionary order, in place. If the array is already the largest arrangement, change it into the smallest one, which is sorted going up.',
  signals: ['The words "next permutation" or "next larger arrangement of the same digits".', 'The change must be as small as possible, so it happens as far right as possible.'],
  hints: ['To grow by the smallest amount, should you change a position near the left or near the right?', 'Scan from the right. As long as values keep rising toward the left, that tail is already at its largest. The first value that dips can grow.', 'Find the first dip from the right, at i. Swap it with the rightmost value bigger than it. Then reverse everything after i.'],
  idea: 'The tail after the dip never rises from left to right, so it is already at its largest. The dip must grow, by as little as possible: swap it with the smallest bigger value in the tail. The tail still never rises after the swap, so reversing it gives its smallest order.',
  steps: ['Move i left from the second last index while nums[i] ≥ nums[i + 1].', 'If i is still inside the array, move j left from the end until nums[j] > nums[i]. Swap the two.', 'Reverse the part after index i with two pointers that move inward.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Using > in place of ≥ in the first scan. With equal neighbours the scan stops too early and the result is not larger.', 'Sorting the tail. It already goes from large to small, so a reversal is enough and is O(n).', 'Forgetting the case with no dip. Then the swap is skipped and the whole array is reversed.'],
  follow: 'They may ask for the previous permutation. Flip every comparison: find the first rise from the right, swap with the rightmost smaller value, then reverse the tail.',
  fn: 'nextPermutation',
  code: [
    'function nextPermutation(nums) {',
    '  let i = nums.length - 2;',
    '  while (i >= 0 && nums[i] >= nums[i + 1]) i--;     // find the first dip from the right',
    '  if (i >= 0) {',
    '    let j = nums.length - 1;',
    '    while (nums[j] <= nums[i]) j--;                 // rightmost value bigger than the dip',
    '    [nums[i], nums[j]] = [nums[j], nums[i]];',
    '  }',
    '  let lo = i + 1, hi = nums.length - 1;',
    '  while (lo < hi) {                                 // reverse the tail',
    '    [nums[lo], nums[hi]] = [nums[hi], nums[lo]];',
    '    lo++; hi--;',
    '  }',
    '  return nums;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 3, 5, 4, 2] }, { nums: [3, 2, 1] }, { nums: [1, 5, 1] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 6), 1, 5) }),
  tests: [[{ nums: [1, 2, 3] }, [1, 3, 2]], [{ nums: [3, 2, 1] }, [1, 2, 3]], [{ nums: [1, 1, 5] }, [1, 5, 1]], [{ nums: [1] }, [1]], [{ nums: [1, 3, 5, 4, 2] }, [1, 4, 2, 3, 5]], [{ nums: [2, 3, 1, 3, 3] }, [2, 3, 3, 1, 3]], [{ nums: [2, 2] }, [2, 2]]],
  // Slow and independent: build every arrangement, sort them, and take the one after the input.
  brute: d => { const all = new Set(), go = (rest, cur) => { if (!rest.length) { all.add(JSON.stringify(cur)); return; } rest.forEach((v, x) => go(rest.filter((_, y) => y !== x), cur.concat(v))); }; go(d.nums, []); const cmp = (p, q) => { for (let x = 0; x < p.length; x++) if (p[x] !== q[x]) return p[x] - q[x]; return 0; }; const list = [...all].map(t => JSON.parse(t)).sort(cmp), at = list.findIndex(p => cmp(p, d.nums) === 0); return list[(at + 1) % list.length]; },
  run(d) {
    const a = d.nums.slice(), n = a.length, F = [], s = rec(F); let i = n - 2, j = -1, lo = -1, hi = -1, stage = 0;
    const show = () => [row('nums', a, { cls: x => (stage === 2 ? (x === lo || x === hi ? 'on' : x > i ? 'r2' : 'pre') : x === i ? 'on' : x === j ? 'sel' : x > i ? 'r2' : ''), ptrs: stage === 2 ? [{ n: 'lo', i: lo, c: 'p1' }, { n: 'hi', i: hi, c: 'p2' }] : [{ n: 'i', i, c: 'p1' }, { n: 'j', i: j, c: 'p2' }] })];
    s(2, n < 2 ? 'i starts at −1: one value has no second last index.' : `i starts at index ${i}, the second last one. The marked tail after i cannot grow on its own.`, show(), [['i', i]]);
    while (i >= 0 && a[i] >= a[i + 1]) { i--; s(3, `${a[i + 1]} is not smaller than ${a[i + 2]} on its right, so there is no dip here. i moves to ${i >= 0 ? 'index ' + i : '−1'}.`, show(), [['i', i]]); }
    if (i >= 0) {
      const tail = a.slice(i + 1);
      s(4, `${a[i]} at index ${i} is smaller than ${a[i + 1]}. This is the first dip from the right. ${tail.length > 1 ? 'The tail [' + tail.join(', ') + '] never rises from left to right.' : 'The tail is only [' + tail[0] + '].'}`, show(), [['i', i]]);
      j = n - 1;
      let want = n - 1; while (a[want] <= a[i]) want--;
      const opts = [...new Set([n - 1, i + 1].filter(x => x !== want).map(x => `${a[x]} at index ${x}`))];
      s(5, `j starts at the last index, ${j}. It looks for the first value from the right that is bigger than ${a[i]}.`, show(), [['i', i], ['j', j]], { ask: { q: `The dip is ${a[i]} at index ${i}. Which value of the tail [${tail.join(', ')}] will be swapped with it?`, right: `${a[want]} at index ${want}`, wrong: opts.concat(['None: no swap is needed']) } });
      while (a[j] <= a[i]) { j--; s(6, `${a[j + 1]} at index ${j + 1} is not bigger than ${a[i]}, so j moves to index ${j}.`, show(), [['i', i], ['j', j]]); }
      const vi = a[i], vj = a[j];
      [a[i], a[j]] = [a[j], a[i]];
      s(7, `${vj} at index ${j} is the smallest value in the tail that is bigger than ${vi}. Swap them.${tail.length > 1 ? ' The tail still never rises.' : ''}`, show(), [['i', i], ['j', j]]);
    } else s(4, 'i went past the left end, so there is no dip. The array never rises from left to right: it is the largest arrangement. No swap.', show(), [['i', i]], { ask: { q: 'No dip was found. What does the code do next?', right: 'Reverse the whole array', wrong: ['Return the array unchanged', 'Swap the first and last value only'] } });
    j = -1; stage = 2; lo = i + 1; hi = n - 1;
    s(9, lo < hi ? `Reverse ${i < 0 ? 'the whole array' : 'the tail'}, from index ${lo} to ${hi}. It never rises from left to right, so reversed it is in its smallest order.` : `The tail from index ${lo} has ${lo > hi ? 'no values' : 'one value'}, so there is nothing to reverse.`, show(), [['lo', lo], ['hi', hi]]);
    while (lo < hi) {
      [a[lo], a[hi]] = [a[hi], a[lo]];
      const p = lo, q = hi; lo++; hi--;
      s(12, `Swapped index ${p} and index ${q}: now ${a[p]} and ${a[q]}. lo = ${lo}, hi = ${hi}.`, show(), [['lo', lo], ['hi', hi]]);
    }
    stage = 3; i = -1;
    s(14, `The next arrangement is [${a.join(', ')}].`, [row('nums', a, { cls: () => 'hit' })], [], { end: true });
    F.res = a; return F;
  },
});

DSA.problem({
  num: 88,
  ask: 'Two arrays are sorted going up. The first has m real values and then n empty places at its end. Merge the n values of the second array into the first, so that it is sorted.',
  signals: ['Two sorted inputs, and the output must go into one of them.', 'The free space is at the end, which points to filling from the back.'],
  hints: ['Merging from the front would overwrite values of nums1 that you still need. Where is the free space?', 'The largest value of all is at the end of one of the two arrays. Its final place is the last cell of nums1.', 'Use three pointers from the right: i on the real part of nums1, j on nums2 and w on the cell to fill. Write the larger value at w.'],
  idea: 'The free cells are at the back, so the merge runs from the largest value down. The write pointer w is always j + 1 places after i, so it never passes an unread value of nums1. When nums2 is used up, the rest of nums1 is already in place.',
  steps: ['Set i = m − 1, j = n − 1 and w = m + n − 1.', 'While j ≥ 0: if i ≥ 0 and nums1[i] is bigger than nums2[j], copy nums1[i] to w and move i left.', 'Otherwise copy nums2[j] to w and move j left.', 'Move w left after every copy.'],
  cx: 'O(m + n) time, O(1) extra space.',
  traps: ['Merging from the front. It overwrites values of nums1 before they are read.', 'Looping while i ≥ 0. The loop must run until nums2 is empty; what is left of nums1 is already in place.', 'Reading nums1[i] when i is −1. Check i ≥ 0 first.'],
  follow: 'On LeetCode the function returns nothing and the judge reads nums1. A common next question is 21, the same merge on linked lists, which runs from the front with a dummy head.',
  fn: 'merge',
  code: [
    'function merge(nums1, m, nums2, n) {',
    '  let i = m - 1, j = n - 1, w = m + n - 1;',
    '  while (j >= 0) {',
    '    if (i >= 0 && nums1[i] > nums2[j]) nums1[w--] = nums1[i--];   // larger is in nums1',
    '    else nums1[w--] = nums2[j--];                                 // larger is in nums2',
    '  }',
    '  return nums1;',
    '}',
  ],
  call: (f, d) => f(d.nums1, d.m, d.nums2, d.n),
  presets: [{ nums1: [1, 2, 3, 0, 0, 0], m: 3, nums2: [2, 5, 6], n: 3 }, { nums1: [4, 5, 6, 0, 0], m: 3, nums2: [1, 2], n: 2 }, { nums1: [0], m: 0, nums2: [1], n: 1 }],
  gen: () => { const m = Math.floor(Math.random() * 5), n = Math.floor(Math.random() * 4) + (m ? 0 : 1), up = k => R(k, 1, 9).sort((x, y) => x - y); return { nums1: up(m).concat(Array(n).fill(0)), m, nums2: up(n), n }; },
  tests: [[{ nums1: [1, 2, 3, 0, 0, 0], m: 3, nums2: [2, 5, 6], n: 3 }, [1, 2, 2, 3, 5, 6]], [{ nums1: [1], m: 1, nums2: [], n: 0 }, [1]], [{ nums1: [0], m: 0, nums2: [1], n: 1 }, [1]], [{ nums1: [4, 5, 6, 0, 0], m: 3, nums2: [1, 2], n: 2 }, [1, 2, 4, 5, 6]], [{ nums1: [-3, -1, 0, 0], m: 2, nums2: [-2, 0], n: 2 }, [-3, -2, -1, 0]], [{ nums1: [2, 2, 0, 0], m: 2, nums2: [2, 2], n: 2 }, [2, 2, 2, 2]], [{ nums1: [0, 0, 0], m: 0, nums2: [1, 3, 5], n: 3 }, [1, 3, 5]]],
  brute: d => d.nums1.slice(0, d.m).concat(d.nums2.slice(0, d.n)).sort((x, y) => x - y),
  run(d) {
    const a = d.nums1.slice(), b = d.nums2, m = d.m, n = d.n, F = [], s = rec(F); let i = m - 1, j = n - 1, w = m + n - 1;
    const show = () => [row('nums1', a, { cls: x => (x > w ? 'hit' : x === i ? 'on' : x > i ? 'out' : ''), ptrs: [{ n: 'i', i, c: 'p1' }, { n: 'w', i: w, c: 'p3' }] }), row('nums2', b, { cls: x => (x === j ? 'on' : x > j ? 'pre' : ''), ptrs: [{ n: 'j', i: j, c: 'p2' }] })];
    const vars = () => [['i', i], ['j', j], ['w', w]];
    s(2, `${m ? 'i is on the last real value of nums1' : 'nums1 has no real values, so i is −1'}. ${n ? 'j is on the last value of nums2' : 'nums2 has no values, so j is −1'}. w is on the last cell of nums1.${m && n ? ' The marked cells after i are free.' : ''}`, show(), vars());
    if (j < 0) s(3, 'nums2 is empty, so j is −1 and the loop does not run. nums1 is already the answer.', show(), vars(), { ask: { q: 'nums2 has no values. What must change in nums1?', right: 'Nothing', wrong: ['It must be sorted again', 'Its values move one cell right'] } });
    let shown = 0;
    while (j >= 0) {
      const fromA = i >= 0 && a[i] > b[j];
      const tie = i >= 0 && a[i] === b[j];
      const ask = shown++ >= 6 ? {} : tie ? { ask: { q: `nums1[i] and nums2[j] are both ${b[j]}. The code takes from nums1 only when its value is bigger. Which pointers move?`, right: 'j and w', wrong: ['i and w', 'i, j and w'] } } : { ask: { q: i >= 0 ? `nums1[i] = ${a[i]} and nums2[j] = ${b[j]}. Which value is written at index ${w}?` : `nums1 has no unread values left. nums2[j] = ${b[j]}. What is written at index ${w}?`, right: fromA ? `${a[i]} from nums1` : `${b[j]} from nums2`, wrong: i >= 0 ? [fromA ? `${b[j]} from nums2` : `${a[i]} from nums1`] : ['Nothing: the loop stops'] } };
      if (fromA) { const v = a[i]; a[w--] = a[i--]; s(4, `${v} is bigger than ${b[j]}, so ${v} goes to index ${w + 1}. i and w move left.`, show(), vars(), ask); }
      else { const v = b[j], why = i < 0 ? 'nums1 has no unread values left' : a[i] === v ? `Both values are ${v}, and ${v} is not bigger than ${v}` : `${a[i]} is not bigger than ${v}`; a[w--] = b[j--]; s(5, `${why}, so ${v} from nums2 goes to index ${w + 1}. j and w move left.`, show(), vars(), ask); }
    }
    s(7, `nums2 is used up${i >= 0 ? '. The ' + plural(i + 1, 'value') + ' left in nums1 already ' + (i ? 'stand' : 'stands') + ' in the right place' : ''}. Result: [${a.join(', ')}].`, [row('nums1', a, { cls: () => 'hit' }), row('nums2', b, { cls: () => 'pre' })], [], { end: true });
    F.res = a; return F;
  },
});

DSA.problem({
  num: 392,
  ask: 'Decide whether the string s can be made from the string t by deleting some letters of t, without changing the order of the letters that stay.',
  signals: ['The word "subsequence": same order, but gaps are allowed.', 'One string is walked once while the other waits for its next match.'],
  hints: ['Suppose the first letter of s appears many times in t. Which of those places is the safest one to use?', 'The earliest one. It leaves the most letters of t for the rest of s. So no choice ever needs to be undone.', 'Keep i on s and j on t. Move j on every step. Move i only when the two letters are equal. The answer is yes if i reaches the end of s.'],
  idea: 'Taking the earliest match is never worse than taking a later one. Any answer that uses a later place also works with the earlier place. So one greedy walk finds a match if one exists.',
  steps: ['Set i = 0 on s and j = 0 on t.', 'While both pointers are inside their strings: if s[i] equals t[j], move i.', 'Move j in every round.', 'Return whether i reached the end of s.'],
  cx: 'O(n) time, O(1) space, where n is the length of t. Each round moves j one step.',
  traps: ['Moving i when the letters differ. Only j may skip letters, because only t may lose letters.', 'Returning whether j reached the end. The test is that every letter of s was matched.', 'Forgetting the empty s. It is a subsequence of every string.'],
  follow: 'With one long t and very many s strings: store the list of positions of each letter of t. For each letter of s, binary search the first position after the last one used.',
  fn: 'isSubsequence',
  code: [
    'function isSubsequence(s, t) {',
    '  let i = 0, j = 0;',
    '  while (i < s.length && j < t.length) {',
    '    if (s[i] === t[j]) i++;      // matched: look for the next letter of s',
    '    j++;                         // t moves on in every round',
    '  }',
    '  return i === s.length;',
    '}',
  ],
  call: (f, d) => f(d.s, d.t),
  presets: [{ s: 'ace', t: 'abcde' }, { s: 'axc', t: 'ahbgdc' }, { s: 'bb', t: 'abcb' }],
  gen: () => { const str = n => Array.from({ length: n }, () => pick(['a', 'b', 'c'])).join(''); return { s: str(Math.floor(Math.random() * 4)), t: str(Math.floor(Math.random() * 9)) }; },
  tests: [[{ s: 'abc', t: 'ahbgdc' }, true], [{ s: 'axc', t: 'ahbgdc' }, false], [{ s: '', t: 'abc' }, true], [{ s: 'a', t: '' }, false], [{ s: '', t: '' }, true], [{ s: 'aab', t: 'ab' }, false], [{ s: 'acb', t: 'abc' }, false]],
  // Slow and independent: for each letter of t, try both keeping it and deleting it.
  brute: d => { const go = (i, j) => (i === d.s.length ? true : j === d.t.length ? false : (d.s[i] === d.t[j] && go(i + 1, j + 1)) || go(i, j + 1)); return go(0, 0); },
  run(d) {
    const a = d.s, b = d.t, F = [], s = rec(F), used = []; let i = 0, j = 0;
    const show = () => [row('s', a.split(''), { cls: x => (x < i ? 'hit' : x === i ? 'on' : ''), ptrs: [{ n: 'i', i, c: 'p1' }] }), row('t', b.split(''), { cls: x => (used.includes(x) ? 'hit' : x === j ? 'on' : x < j ? 'out' : ''), ptrs: [{ n: 'j', i: j, c: 'p2' }] })];
    const vars = () => [['i', i], ['j', j]];
    s(2, 'i waits on the letter of s that is needed next. j walks over t.', show(), vars());
    if (!a.length) s(3, 's is empty, so i is already at its end and the loop does not run.', show(), vars(), { ask: { q: 's has no letters. Is it a subsequence of t?', right: 'Yes: delete every letter of t', wrong: ['No: nothing can match', 'Only when t is empty too'] } });
    else if (!b.length) s(3, 't is empty, so there is nothing to walk and the loop does not run.', show(), vars(), { ask: { q: `t has no letters, and s still needs "${a[0]}". What is the answer?`, right: 'false', wrong: ['true'] } });
    while (i < a.length && j < b.length) {
      const hit = a[i] === b[j], ask = { ask: { q: `s[${i}] is "${a[i]}" and t[${j}] is "${b[j]}". Which pointers move?`, right: hit ? 'Both i and j' : 'Only j', wrong: [hit ? 'Only j' : 'Both i and j', 'Only i'] } };
      if (hit) {
        used.push(j); i++;
        s(4, `s[${i - 1}] and t[${j}] are both "${b[j]}". Matched, so i moves to ${i < a.length ? 'index ' + i : 'the end of s'}.`, show(), vars(), ask);
        j++;
        s(5, `j moves on to ${j < b.length ? 'index ' + j : 'the end of t'}. A letter of t is used once.`, show(), vars());
      } else { j++; s(5, `"${b[j - 1]}" at index ${j - 1} of t is not "${a[i]}". Delete it: only j moves, to ${j < b.length ? 'index ' + j : 'the end of t'}.`, show(), vars(), ask); }
    }
    const ok = i === a.length;
    s(7, ok ? `i reached the end of s, so every letter of s was found in order. Return true.` : `t ran out while s still needs "${a[i]}" at index ${i}. Return false.`, show(), vars(), { end: true });
    F.res = ok; return F;
  },
});

DSA.problem({
  num: 1768,
  ask: 'Build one string from two words by taking letters in turn: first from word1, then from word2, and so on. When one word runs out, add the rest of the other word.',
  signals: ['Two inputs are read side by side, one item from each in turn.', 'The inputs can have different lengths, so one of them ends first.'],
  hints: ['What must the loop do when one word is finished but the other still has letters?', 'Keep one pointer for each word. In each round, a word gives a letter only if its pointer is still inside it.', 'Loop while either pointer is inside its word. In each round, add a letter of word1 if one is left. Then do the same for word2.'],
  idea: 'Each round takes at most one letter from each word, with word1 first, which is the order asked for. The two checks inside the loop also handle the leftover: the longer word keeps giving letters alone.',
  steps: ['Set i = 0 on word1 and j = 0 on word2, and start an empty list.', 'While i or j is still inside its word:', 'If i is inside word1, add word1[i] and move i.', 'If j is inside word2, add word2[j] and move j.', 'Join the list into a string.'],
  cx: 'O(m + n) time, O(m + n) space for the answer.',
  traps: ['Looping while both pointers are inside. That stops at the shorter word and loses the leftover.', 'Adding to a string with + in a language where strings cannot change, such as Java. Use a list or a builder there.', 'Reading past the end of the shorter word, which adds "undefined" in JavaScript.'],
  follow: 'With k words in place of two, loop over a column index and take that letter from every word that is long enough. The same idea zips k lists.',
  fn: 'mergeAlternately',
  code: [
    'function mergeAlternately(word1, word2) {',
    '  const out = [];',
    '  let i = 0, j = 0;',
    '  while (i < word1.length || j < word2.length) {',
    '    if (i < word1.length) out.push(word1[i++]);    // one letter from word1, if any is left',
    '    if (j < word2.length) out.push(word2[j++]);    // then one from word2',
    '  }',
    "  return out.join('');",
    '}',
  ],
  call: (f, d) => f(d.word1, d.word2),
  presets: [{ word1: 'abc', word2: 'pqrst' }, { word1: 'abcd', word2: 'pq' }, { word1: 'ab', word2: 'xy' }],
  gen: () => { const str = (n, set) => Array.from({ length: n }, () => pick(set)).join(''); return { word1: str(1 + Math.floor(Math.random() * 5), ['a', 'b', 'c', 'd']), word2: str(1 + Math.floor(Math.random() * 5), ['p', 'q', 'r', 's']) }; },
  tests: [[{ word1: 'abc', word2: 'pqr' }, 'apbqcr'], [{ word1: 'ab', word2: 'pqrs' }, 'apbqrs'], [{ word1: 'abcd', word2: 'pq' }, 'apbqcd'], [{ word1: 'a', word2: 'b' }, 'ab'], [{ word1: '', word2: 'xy' }, 'xy'], [{ word1: 'xyz', word2: '' }, 'xyz'], [{ word1: '', word2: '' }, '']],
  brute: d => Array.from({ length: Math.max(d.word1.length, d.word2.length) }, (_, k) => d.word1.charAt(k) + d.word2.charAt(k)).join(''),
  run(d) {
    const a = d.word1, b = d.word2, F = [], s = rec(F), out = []; let i = 0, j = 0;
    const show = () => [row('word1', a.split(''), { cls: x => (x < i ? 'pre' : x === i ? 'on' : ''), ptrs: [{ n: 'i', i, c: 'p1' }] }), row('word2', b.split(''), { cls: x => (x < j ? 'pre' : x === j ? 'on' : ''), ptrs: [{ n: 'j', i: j, c: 'p2' }] }), L('out', out)];
    const vars = () => [['i', i], ['j', j]];
    s(3, 'i reads word1 and j reads word2. out is empty.', show(), vars());
    while (i < a.length || j < b.length) {
      const x = i < a.length ? a[i] : null, y = j < b.length ? b[j] : null;
      const ask = { ask: x !== null && y !== null
        ? { q: `A new round: word1[${i}] is "${x}" and word2[${j}] is "${y}". What is added to out in this round?`, right: `"${x}" and then "${y}"`, wrong: x === y ? [`"${x}" alone`, 'Nothing: the loop has stopped'] : [`"${y}" and then "${x}", the other way`, `"${x}" alone`] }
        : { q: `${x === null ? 'word1' : 'word2'} has no letters left. ${x === null ? 'word2' : 'word1'} still has "${x === null ? y : x}". What happens in this round?`, right: `"${x === null ? y : x}" alone is added`, wrong: ['Nothing: the loop has stopped', 'An error: one word is used up'] } };
      if (x !== null) { out.push(a[i++]); s(5, `word1 still has letters. Add "${x}" and move i to ${i}.${i === a.length ? ' word1 is used up now.' : ''}`, show(), vars(), ask); }
      if (y !== null) { out.push(b[j++]); s(6, `${x === null ? 'word1 is used up, so it gave nothing. ' : ''}word2 still has letters. Add "${y}" and move j to ${j}.${j === b.length ? ' word2 is used up now.' : ''}`, show(), vars(), x === null ? ask : {}); }
    }
    s(8, `Both words are used up. Join out: "${out.join('')}".`, show(), [], { end: true });
    F.res = out.join(''); return F;
  },
});
})();
