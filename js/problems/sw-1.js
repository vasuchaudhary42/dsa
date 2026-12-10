// Sliding window, part 1: the longest window that stays valid, and the shortest window that becomes valid.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/sw-1.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : ['Nothing changes']; };
// One row of cells with the window [left..r] coloured, the best window so far marked, and both pointers.
const win = (label, vals, left, r, best) => A(label, vals, {
  cls: x => (x >= left && x <= r ? 'sel' : best && x >= best[0] && x <= best[1] ? 'hit' : x < left ? 'out' : ''),
  ptrs: [{ n: 'left', i: left, c: 'p1' }, { n: 'r', i: r, c: 'p2' }].filter(p => p.i >= 0 && p.i < vals.length),
});

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 3, anim: 'lsub',
  ask: 'Find the longest part of a string in which no character appears twice. The part must be one unbroken piece. Return its length.',
  signals: ['The words "longest substring" with a rule about what the substring may contain.', 'If a window breaks the rule, every longer window with the same start breaks it too.'],
  hints: ['Checking every substring is O(n²) or worse. What do two substrings that end at the same place share?', 'Keep one window with no repeat. When the new character is already inside it, the start must move past that earlier copy.', 'Store the last index of every character in a map. If the new character was last seen inside the window, set left to that index plus 1. Then record the window length.'],
  idea: 'For each end index, the window is the longest repeat-free piece that ends there. Adding one character can break the rule in one way only: that character is already inside. Moving left past the earlier copy repairs it, and left never needs to go back.',
  steps: ['Set left = 0, best = 0 and an empty map from character to last index.', 'For each index i: if s[i] was last seen at or after left, set left to that index + 1.', 'Store i as the last index of s[i].', 'Set best to the larger of best and i − left + 1.', 'Return best.'],
  cx: 'O(n) time. O(size of the alphabet) space for the map.',
  traps: ['Jumping left without the check "last index ≥ left". An old copy from before the window would pull left backwards, as in "abba".', 'Recording the length before moving left. The window still holds the repeat then.', 'Computing the length as i − left. Both ends are inside the window, so it is i − left + 1.'],
  follow: 'A second version keeps a set and moves left one step at a time until the repeat is gone. It is also O(n). They may also ask for the substring itself: remember left when best improves.',
});
DSA.problem({
  num: 76, anim: 'minwin',
  ask: 'Given strings s and t, find the shortest piece of s that holds every character of t, counting copies. Return that piece, or an empty string when none exists.',
  signals: ['The words "minimum window" or "shortest substring that contains all of".', 'A window that is valid stays valid when it grows, so the work is to shrink it.'],
  hints: ['A valid window stays valid when you add characters. So when is the right moment to try a shorter one?', 'Grow the right end until the window covers t. Then drop characters from the left for as long as it still covers t.', 'Keep a map of how many copies of each letter are still needed, and a number of letters not yet covered. When that number is 0, record the window and shrink from the left.'],
  idea: 'For each right end, the loop shrinks to the shortest valid window that ends there. Every valid window is at least as long as the shortest one with the same right end. So the best over all right ends is the answer.',
  steps: ['Count the letters of t in a map called need. Set missing to the number of different letters.', 'For each r: if s[r] is needed, lower its count. If the count reaches 0, lower missing.', 'While missing is 0: record the window [l, r] if it is the shortest so far.', 'Then give s[l] back: raise its count, and raise missing if the count goes above 0. Move l forward.', 'Return the recorded window, or an empty string if none was recorded.'],
  cx: 'O(n + m) time, where n and m are the lengths of s and t. O(m) space for the map.',
  traps: ['Recording the window when it grows and not inside the shrinking loop. The recorded windows are then too long.', 'Stopping the count at 0. A count must go negative for extra copies, so that dropping one of them keeps the window valid.', 'Comparing two whole maps at every step. That costs the size of the alphabet each time; the missing counter makes it one step.'],
  follow: 'Shortest subarray with sum at least target (209) is the same loop with a sum in place of the map. They may also ask why it is O(n): l and r each move forward at most n times.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 424,
  ask: 'A string has capital letters only. You may change at most k letters into any other letter. Return the length of the longest piece that can become one repeated letter.',
  signals: ['The longest substring where at most k positions may be "wrong".', 'A window is valid when its length minus its most common letter count is at most k.'],
  hints: ['Take any window. Which letter would you keep, and how many letters must change then?', 'Keep the most common letter. The window is fine when its length minus that count is at most k.', 'Grow the right end each step and count letters. When length minus the highest count goes above k, drop letters from the left. Record the length each step.'],
  idea: 'The cheapest way to make a window one letter is to keep its most common letter and change the rest. So a window is valid when length − maxFreq ≤ k. The answer can only grow when a higher count appears, so maxFreq does not need to go down when the window shrinks.',
  steps: ['Set left = 0, maxFreq = 0, best = 0 and an empty count table.', 'For each r: add 1 to the count of s[r] and raise maxFreq if this count is higher.', 'While (r − left + 1) − maxFreq > k: lower the count of s[left] and move left forward.', 'Set best to the larger of best and r − left + 1.', 'Return best.'],
  cx: 'O(n) time. O(26) space for the counts, which is O(1).',
  traps: ['Scanning all 26 counts to find the real maximum after every shrink. It works, but it is not needed and hides the idea.', 'Thinking a stale maxFreq gives a wrong answer. It can only keep the window at the best length already reached, never make best too large.', 'Forgetting to lower the count of the letter that leaves the window.'],
  follow: 'Max Consecutive Ones III (1004) is the same problem with two letters where only zeros may change. They may also ask you to prove the stale maxFreq is safe: best only improves when maxFreq does.',
  fn: 'characterReplacement',
  code: [
    'function characterReplacement(s, k) {',
    '  const count = {};',
    '  let left = 0, maxFreq = 0, best = 0;',
    '  for (let r = 0; r < s.length; r++) {',
    '    count[s[r]] = (count[s[r]] || 0) + 1;',
    '    maxFreq = Math.max(maxFreq, count[s[r]]);     // highest count seen so far',
    '    while (r - left + 1 - maxFreq > k) {          // more than k letters to change',
    '      count[s[left]]--;',
    '      left++;',
    '    }',
    '    best = Math.max(best, r - left + 1);',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.s, d.k),
  presets: [{ s: 'AABABBA', k: 1 }, { s: 'ABAB', k: 2 }, { s: 'ABCDE', k: 1 }],
  gen: () => ({ s: R(3 + Math.floor(Math.random() * 6), 0, 2).map(x => 'ABC'[x]).join(''), k: Math.floor(Math.random() * 3) }),
  tests: [[{ s: 'ABAB', k: 2 }, 4], [{ s: 'AABABBA', k: 1 }, 4], [{ s: 'A', k: 0 }, 1], [{ s: 'ABCDE', k: 1 }, 2], [{ s: 'AAAB', k: 0 }, 3], [{ s: '', k: 2 }, 0], [{ s: 'AB', k: 5 }, 2], [{ s: 'BAAAB', k: 2 }, 5], [{ s: 'ABBBCA', k: 1 }, 4]],
  // Slow and independent: for every substring, count each letter from scratch and keep the best valid length.
  brute: d => { let best = 0; for (let i = 0; i < d.s.length; i++) for (let j = i; j < d.s.length; j++) { const part = d.s.slice(i, j + 1), top = Math.max(...[...new Set(part)].map(c => part.split(c).length - 1)); if (part.length - top <= d.k) best = Math.max(best, part.length); } return best; },
  run(d) {
    const str = d.s, k = d.k, n = str.length, F = [], s = rec(F), count = {}; let left = 0, maxFreq = 0, best = 0, bw = null;
    const show = r => [win('s', str.split(''), left, r, bw), L('count inside the window', Object.keys(count).filter(c => count[c] > 0).map(c => `${c} → ${count[c]}`))];
    const vars = r => [['left', left], ['r', r], ['maxFreq', maxFreq], ['k', k], ['best', best]];
    s(3, `The window is s[left..r]. It is valid when its length minus maxFreq is at most k = ${k}.`, [win('s', str.split(''), 0, -1, null), L('count inside the window', [])], [['left', 0], ['maxFreq', 0], ['k', k], ['best', 0]]);
    for (let r = 0; r < n; r++) {
      const c = str[r]; count[c] = (count[c] || 0) + 1; const old = maxFreq; maxFreq = Math.max(maxFreq, count[c]);
      s(6, `"${c}" at index ${r} enters. Its count is ${count[c]}. ${maxFreq > old ? 'That is a new highest count: maxFreq = ' + maxFreq + '.' : 'maxFreq stays ' + maxFreq + '.'}`, show(r), vars(r));
      const len = r - left + 1, over = len - maxFreq > k;
      let ask = len - maxFreq >= k && r <= 8 ? { ask: { q: `Length ${len}, maxFreq ${maxFreq}, k = ${k}. Is the window still allowed?`, right: over ? `No: ${len} − ${maxFreq} is more than ${k}, so shrink` : `Yes: ${len} − ${maxFreq} is at most ${k}`, wrong: [over ? `Yes: ${len} − ${maxFreq} is at most ${k}` : `No: ${len} − ${maxFreq} is more than ${k}, so shrink`] } } : {};
      while (r - left + 1 - maxFreq > k) {
        const need = r - left + 1 - maxFreq, out = str[left]; count[out]--; left++;
        s(9, `Length ${r - left + 2} − maxFreq ${maxFreq} = ${need}, more than k = ${k}. Drop "${out}" at index ${left - 1}: its count is now ${count[out]} and left = ${left}.`, show(r), vars(r), ask); ask = {};
      }
      const now = r - left + 1, isNew = now > best, real = Math.max(0, ...Object.values(count)); if (isNew) { best = now; bw = [left, r]; }
      // After a shrink maxFreq can be higher than any count in the window. Say so, or the arithmetic looks wrong.
      s(11, `Window "${str.slice(left, r + 1)}": length ${now} − maxFreq ${maxFreq} = ${now - maxFreq}, at most k = ${k}. ${isNew ? 'New best = ' + best + '.' : maxFreq > real ? `maxFreq is an old value here: the highest count is now ${real}. That is safe, because this window is not longer than best = ${best}.` : 'best stays ' + best + '.'}`, show(r), vars(r), ask);
    }
    s(13, n ? `Return ${best}. The piece "${str.slice(bw[0], bw[1] + 1)}" becomes one letter with at most ${plural(k, 'change')}.` : 'The string is empty, so the answer is 0.', [win('s', str.split(''), n, n, bw)], [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 713,
  ask: 'Given positive whole numbers and a number k, count the unbroken pieces of the array whose product is smaller than k.',
  signals: ['Count subarrays under a limit, and all values are positive.', 'With positive values, a longer window never has a smaller product.'],
  hints: ['All values are at least 1. What happens to a product when the window grows, and when it shrinks?', 'Fix the right end. Find the furthest left start that keeps the product below k. Every start after it works too.', 'Keep a running product. Multiply in nums[r], then divide out values from the left while the product is k or more. Add r − left + 1 to the count.'],
  idea: 'For a fixed right end r, the window is the longest one with product below k. Each start from left to r gives a shorter piece, and a shorter piece of positive numbers has a product that is not larger. So exactly r − left + 1 good pieces end at r.',
  steps: ['If k ≤ 1, return 0: no product of positive whole numbers is below 1.', 'Set left = 0, prod = 1 and count = 0.', 'For each r: multiply prod by nums[r].', 'While prod ≥ k: divide prod by nums[left] and move left forward.', 'Add r − left + 1 to count.', 'Return count.'],
  cx: 'O(n) time, O(1) space. Each index enters the window once and leaves at most once.',
  traps: ['No check for k ≤ 1. The shrinking loop then runs past r, because even an empty product of 1 is not below k.', 'Adding 1 per step instead of r − left + 1. That counts windows, not all the pieces that end at r.', 'Using this with zeros or negative numbers. The product no longer grows with the window, so the method breaks.'],
  follow: 'They may ask why prefix sums of logarithms with binary search also work: it is O(n log n) and has rounding problems. The same counting rule solves "subarrays with sum less than k" for positive numbers.',
  fn: 'numSubarrayProductLessThanK',
  code: [
    'function numSubarrayProductLessThanK(nums, k) {',
    '  if (k <= 1) return 0;                 // no product of positive numbers is below 1',
    '  let left = 0, prod = 1, count = 0;',
    '  for (let r = 0; r < nums.length; r++) {',
    '    prod *= nums[r];',
    '    while (prod >= k) {                 // too big: drop values from the left',
    '      prod /= nums[left];',
    '      left++;',
    '    }',
    '    count += r - left + 1;              // every start from left to r works',
    '  }',
    '  return count;',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [10, 5, 2, 6], k: 100 }, { nums: [2, 3, 4, 1, 5], k: 12 }, { nums: [1, 2, 3], k: 0 }],
  gen: () => ({ nums: R(3 + Math.floor(Math.random() * 5), 1, 6), k: Math.floor(Math.random() * 40) }),
  tests: [[{ nums: [10, 5, 2, 6], k: 100 }, 8], [{ nums: [1, 2, 3], k: 0 }, 0], [{ nums: [1, 1, 1], k: 1 }, 0], [{ nums: [5], k: 6 }, 1], [{ nums: [1, 1, 1], k: 2 }, 6], [{ nums: [7], k: 7 }, 0], [{ nums: [3, 9, 2], k: 5 }, 2]],
  // Slow and independent: multiply out every subarray from its start.
  brute: d => { let c = 0; for (let i = 0; i < d.nums.length; i++) for (let j = i; j < d.nums.length; j++) if (d.nums.slice(i, j + 1).reduce((p, v) => p * v, 1) < d.k) c++; return c; },
  run(d) {
    const a = d.nums, k = d.k, n = a.length, F = [], s = rec(F); let left = 0, prod = 1, count = 0;
    const pieces = r => { const out = []; for (let i = left; i <= r; i++) out.push(`[${a.slice(i, r + 1).join(', ')}]`); return out; };
    const show = (r, list) => [win('nums', a, left, r, null), L('pieces counted in this step', list || [])];
    const vars = r => [['left', left], ['r', r], ['prod', prod], ['k', k], ['count', count]];
    if (k <= 1) {
      s(2, `k is ${k}. Every product of positive whole numbers is at least 1, so no piece is below k. Return 0.`, [A('nums', a, { cls: () => 'out' })], [['k', k]], { end: true, ask: { q: `k = ${k} and every value is 1 or more. How many pieces have a product below k?`, right: '0', wrong: [String(n || 1), String(n * (n + 1) / 2 + 2)] } });
      F.res = 0; return F;
    }
    s(3, `The window is nums[left..r] and prod is its product. It is valid while prod is below k = ${k}.`, show(-1), [['left', 0], ['prod', 1], ['k', k], ['count', 0]]);
    for (let r = 0; r < n; r++) {
      const before = prod; prod *= a[r];
      s(5, `${a[r]} at index ${r} enters: prod = ${before} × ${a[r]} = ${prod}.`, show(r), vars(r));
      const shrink = prod >= k, yes = 'Divide out the value at left', no = `Add ${r - left + 1} to count`;
      let ask = r <= 6 ? { ask: { q: `prod is ${prod} and k is ${k}. What happens next?`, right: shrink ? yes : no, wrong: [shrink ? no : yes] } } : {};
      while (prod >= k) {
        const was = prod, out = a[left]; prod /= out; left++;
        s(8, `${was} is not below ${k}. Divide out ${out} at index ${left - 1}: prod = ${prod}, left = ${left}.`, show(r), vars(r), ask); ask = {};
      }
      const add = r - left + 1; count += add;
      s(10, add ? `Product ${prod} is below ${k}. Each start from ${left} to ${r} gives a good piece that ends at index ${r}: add ${add}. count = ${count}.` : `${a[r]} alone is not below ${k}, so the window is empty. Add 0. count = ${count}.`, show(r, pieces(r)), vars(r), ask);
    }
    s(12, `Return ${count}: that many pieces have a product below ${k}.`, [A('nums', a, { cls: () => 'pre' })], [['count', count]], { end: true });
    F.res = count; return F;
  },
});

DSA.problem({
  num: 1004,
  ask: 'An array holds only 0 and 1. You may turn at most k zeros into ones. Return the length of the longest run of ones you can get.',
  signals: ['Longest run after at most k changes.', 'Say it another way: the longest window that holds at most k zeros.'],
  hints: ['Do you need to choose which zeros to flip? Try to describe a good window without the word "flip".', 'A window can become all ones exactly when it holds at most k zeros. So count the zeros inside the window.', 'Grow the right end each step and count zeros. While the count is above k, move left forward and uncount a zero that leaves. Record the length.'],
  idea: 'Flipping is never done for real. A window can become all ones exactly when it holds at most k zeros. For each right end the loop keeps the longest such window, and left never needs to move back because a window that grows cannot lose zeros.',
  steps: ['Set left = 0, zeros = 0 and best = 0.', 'For each r: if nums[r] is 0, add 1 to zeros.', 'While zeros > k: if nums[left] is 0, subtract 1 from zeros. Move left forward.', 'Set best to the larger of best and r − left + 1.', 'Return best.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Changing the array to "flip" zeros. Nothing needs to change; only the count matters.', 'Moving left forward without checking whether the value that leaves is a zero. The count then stays too high.', 'Recording the length before the shrinking loop, while the window still has too many zeros.'],
  follow: 'With k = 1 and one forced deletion it is 1493. For a stream too large to store, keep the indexes of the last k + 1 zeros in a queue instead of reading nums[left] again.',
  fn: 'longestOnes',
  code: [
    'function longestOnes(nums, k) {',
    '  let left = 0, zeros = 0, best = 0;',
    '  for (let r = 0; r < nums.length; r++) {',
    '    if (nums[r] === 0) zeros++;',
    '    while (zeros > k) {                   // too many zeros to flip',
    '      if (nums[left] === 0) zeros--;',
    '      left++;',
    '    }',
    '    best = Math.max(best, r - left + 1);',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [1, 1, 0, 0, 1, 1, 1, 0, 1], k: 1 }, { nums: [1, 0, 0, 1, 0, 1, 1, 0], k: 2 }, { nums: [0, 0, 1, 1], k: 0 }],
  gen: () => ({ nums: R(3 + Math.floor(Math.random() * 7), 0, 1), k: Math.floor(Math.random() * 3) }),
  tests: [[{ nums: [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k: 2 }, 6], [{ nums: [0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], k: 3 }, 10], [{ nums: [0], k: 0 }, 0], [{ nums: [1], k: 0 }, 1], [{ nums: [0, 0], k: 1 }, 1], [{ nums: [1, 1, 0, 0, 1, 1, 1, 0, 1], k: 1 }, 5]],
  // Slow and independent: try every start, walk right and stop when the zeros run out.
  brute: d => { let best = 0; for (let i = 0; i < d.nums.length; i++) { let left = d.k; for (let j = i; j < d.nums.length; j++) { if (d.nums[j] === 0 && left-- === 0) break; best = Math.max(best, j - i + 1); } } return best; },
  run(d) {
    const a = d.nums, k = d.k, n = a.length, F = [], s = rec(F); let left = 0, zeros = 0, best = 0, bw = null;
    const show = r => [win('nums', a, left, r, bw)];
    const vars = r => [['left', left], ['r', r], ['zeros', zeros], ['k', k], ['best', best]];
    s(2, `The window is nums[left..r]. It is valid while it holds at most k zeros, because those can all be flipped. Here k = ${k}.`, show(-1), [['left', 0], ['zeros', 0], ['k', k], ['best', 0]]);
    for (let r = 0; r < n; r++) {
      if (a[r] === 0) zeros++;
      s(4, a[r] === 0 ? `Index ${r} holds 0, so zeros goes up to ${zeros}.` : `Index ${r} holds 1. Nothing to flip: zeros stays ${zeros}.`, show(r), vars(r));
      const over = zeros > k, yes = 'Move left forward until a zero leaves', no = 'Keep the window and record its length';
      let ask = a[r] === 0 && r <= 9 ? { ask: { q: `The window now holds ${plural(zeros, 'zero')} and k = ${k}. What happens next?`, right: over ? yes : no, wrong: [over ? no : yes] } } : {};
      while (zeros > k) {
        const was = zeros, out = a[left]; if (out === 0) zeros--; left++;
        s(7, `${plural(was, 'zero')} is more than k = ${k}. Index ${left - 1} leaves. It holds ${out}, so zeros ${out === 0 ? 'drops to ' + zeros : 'stays ' + zeros}. left = ${left}.`, show(r), vars(r), ask); ask = {};
      }
      const len = r - left + 1; let isNew = false; if (len > best) { best = len; bw = [left, r]; isNew = true; }
      s(9, len ? `Window [${left}..${r}] has length ${len} and ${plural(zeros, 'zero')}, at most k = ${k}. ${isNew ? 'New best = ' + best + '.' : 'best stays ' + best + '.'}` : `The window is empty: with k = 0 a zero cannot stay. best stays ${best}.`, show(r), vars(r), ask);
    }
    s(11, bw ? `Return ${best}: the window from index ${bw[0]} to ${bw[1]} becomes all ones with at most ${plural(k, 'flip')}.` : 'No window could hold a single value, so the answer is 0.', [win('nums', a, n, n, bw)], [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 1493,
  ask: 'An array holds only 0 and 1. You must delete exactly one element. Return the length of the longest run of ones in what is left.',
  signals: ['Longest run of ones when one element may be skipped.', 'Say it another way: the longest window with at most one zero, minus the one deleted element.'],
  hints: ['Which element is best to delete: a zero between two runs of ones, or something else?', 'A window with at most one zero becomes a clean run of ones after one deletion. Its length drops by exactly 1.', 'Remember the index of the last zero. When a new zero arrives, move left to just after the older zero. Record r − left each step.'],
  idea: 'A window that holds at most one zero turns into a run of ones after one deletion, and it loses one element either way. So the answer is the longest such window minus 1. When a second zero arrives, the window must start right after the older zero, so left can jump there in one step.',
  steps: ['Set left = 0, lastZero = −1 and best = 0.', 'For each r: if nums[r] is 0, set left = lastZero + 1 and then lastZero = r.', 'Set best to the larger of best and r − left.', 'Return best.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Returning the window length r − left + 1. One element is always deleted, so the count of ones is r − left.', 'An array of only ones: you still must delete one, so the answer is n − 1 and not n.', 'Updating lastZero before using it for the jump. Left then lands after the new zero and the window loses everything.'],
  follow: 'The usual template also works: count zeros and move left one step at a time while the count is above 1. With k deletions allowed it becomes 1004; keep a zero count or a queue of zero indexes.',
  fn: 'longestSubarray',
  code: [
    'function longestSubarray(nums) {',
    '  let left = 0, lastZero = -1, best = 0;',
    '  for (let r = 0; r < nums.length; r++) {',
    '    if (nums[r] === 0) {',
    '      left = lastZero + 1;            // jump past the older zero',
    '      lastZero = r;                   // the window keeps this zero only',
    '    }',
    '    best = Math.max(best, r - left);  // window length minus the deleted element',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [0, 1, 1, 1, 0, 1, 1, 0, 1] }, { nums: [1, 1, 0, 1] }, { nums: [1, 1, 1] }],
  gen: () => ({ nums: R(2 + Math.floor(Math.random() * 8), 0, 3).map(x => (x ? 1 : 0)) }),
  tests: [[{ nums: [1, 1, 0, 1] }, 3], [{ nums: [0, 1, 1, 1, 0, 1, 1, 0, 1] }, 5], [{ nums: [1, 1, 1] }, 2], [{ nums: [0] }, 0], [{ nums: [1] }, 0], [{ nums: [0, 0] }, 0], [{ nums: [1, 0, 0, 1, 1] }, 2]],
  // Slow and independent: really delete each element in turn and measure the longest run of ones that is left.
  brute: d => { let best = 0; for (let i = 0; i < d.nums.length; i++) { const rest = d.nums.filter((v, x) => x !== i); best = Math.max(best, ...rest.join('').split('0').map(run => run.length)); } return best; },
  run(d) {
    const a = d.nums, n = a.length, F = [], s = rec(F); let left = 0, lastZero = -1, best = 0, bw = null;
    const show = r => [A('nums', a, { cls: x => (x === lastZero && x >= left && x <= r ? 'bad' : x >= left && x <= r ? 'sel' : bw && x >= bw[0] && x <= bw[1] ? 'hit' : x < left ? 'out' : ''), ptrs: [{ n: 'left', i: left, c: 'p1' }, { n: 'r', i: r, c: 'p2' }].filter(p => p.i >= 0 && p.i < n) })];
    const vars = r => [['left', left], ['r', r], ['lastZero', lastZero], ['best', best]];
    s(2, 'The window nums[left..r] may hold at most one zero. Deleting one element from it leaves r − left ones.', show(-1), [['left', 0], ['lastZero', -1], ['best', 0]]);
    for (let r = 0; r < n; r++) {
      if (a[r] === 0) {
        const old = lastZero, oldLeft = left, right = String(old + 1);
        left = lastZero + 1; lastZero = r;
        s(6, old === -1 ? `Index ${r} holds 0. It is the first zero, so left = −1 + 1 = 0 and the window keeps it. lastZero = ${r}.` : `Index ${r} holds 0. The older zero at index ${old} must leave, so left jumps to ${left}. lastZero = ${r}.`, show(r), vars(r),
          { ask: { q: `Index ${r} holds 0. ${old === -1 ? 'No zero was seen before' : 'The last zero was at index ' + old}, and left is ${oldLeft}. Where is left after this step?`, right, wrong: others(right, [String(r + 1), String(r), String(oldLeft + 1), String(Math.max(old, 0))]) } });
      }
      const len = r - left; let isNew = false; if (len > best) { best = len; bw = [left, r]; isNew = true; }
      s(8, `${a[r] === 1 ? 'Index ' + r + ' holds 1. ' : ''}Window [${left}..${r}] has ${r - left + 1} ${r === left ? 'element' : 'elements'}. One is deleted, so r − left = ${len} ${len === 1 ? 'one stays' : 'ones stay'}. ${isNew ? 'New best = ' + best + '.' : 'best stays ' + best + '.'}`, show(r), vars(r));
    }
    const z = bw ? a.slice(bw[0], bw[1] + 1).indexOf(0) : -1;
    s(10, bw ? `Return ${best}. The best window is indexes ${bw[0]} to ${bw[1]}. ${z >= 0 ? 'Delete its 0 at index ' + (bw[0] + z) : 'It has no zero, so delete a 1 at one end'} and ${best === 1 ? '1 one stays' : best + ' ones stay in a row'}.` : 'No window leaves a single 1 after the deletion, so the answer is 0.', [A('nums', a, { cls: x => (bw && x >= bw[0] && x <= bw[1] ? 'hit' : 'pre') })], [['best', best]], { end: true });
    F.res = best; return F;
  },
});
})();
