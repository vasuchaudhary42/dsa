// Sliding window, part 3: windows of fixed size, and "exactly k = at most k minus at most k − 1".
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/sw-3.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : ['Nothing changes']; };
// The array with the window left..right marked. left may be one past right (an empty window).
const win = (nums, left, right) => A('nums', nums, {
  cls: x => (x === right ? 'on' : x >= left && x < right ? 'sel' : x < left ? 'out' : ''),
  ptrs: (left < nums.length && left >= 0 ? [{ n: 'left', i: left, c: 'p2' }] : []).concat(right >= 0 && right < nums.length ? [{ n: 'right', i: right, c: 'p1' }] : []),
});

// ---- A problem that reuses an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 239, anim: 'wmax',
  ask: 'A window of size k moves over an array from left to right, one step at a time. Return the largest value inside the window at every position.',
  signals: ['You need the maximum or minimum of every window of a fixed size.', 'A running sum does not help: when the maximum leaves, you must know the next largest value.'],
  hints: ['When a big value enters the window, can a smaller value that entered before it ever be the maximum again?', 'No. The smaller value also leaves first. So you can throw it away the moment the bigger one arrives.', 'Keep indexes in a deque with values going down. Pop smaller values from the back, push i, drop the front when it is outside the window. The front is the maximum.'],
  idea: 'A value that is older and not larger than a new value can never win again, so it is removed. What stays is in decreasing order, and the front is the largest value still inside the window.',
  steps: ['Keep a deque of indexes. Their values decrease from front to back.', 'For each i: pop from the back while the value there is ≤ a[i].', 'Push i at the back.', 'If the front index is ≤ i − k, it left the window. Move the head forward.', 'From i = k − 1 on, the value at the front is the answer for this window.'],
  cx: 'O(n) time: each index is pushed once and popped at most once. The deque holds at most k indexes at a time, so O(k) space with a real deque. With a head index, the array behind it can grow to O(n).',
  traps: ['Storing values instead of indexes. Then you cannot tell when the front has left the window.', 'Using shift on an array to remove the front. It costs O(n) each time, so keep a head index.', 'Writing the first answer at i = k instead of i = k − 1.'],
  follow: 'A max heap of pairs also works in O(n log n): pop the top while its index is outside the window. They may ask why the deque is O(n): each index enters and leaves once.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 643,
  ask: 'Look at every block of exactly k neighbouring values in an array. Return the largest average that any such block has.',
  signals: ['The words "subarray of length k": the size never changes.', 'Two neighbouring windows share k − 1 values, so most of the work can be reused.'],
  hints: ['The length k is fixed. Which is easier to compare between windows: the average or the sum?', 'The next window loses one value on the left and gains one on the right. Everything between stays.', 'Add up the first k values. Then for each next index, add the new value and subtract the value k places back. Keep the largest sum and divide it by k at the end.'],
  idea: 'Every window has the same length, so the largest sum gives the largest average. Moving the window by one changes the sum by two values only, so each window costs one step.',
  steps: ['Add up the first k values. That is the first window.', 'Set best to this sum.', 'For i from k to the end: add nums[i] and subtract nums[i − k].', 'If the sum is larger than best, keep it.', 'Return best divided by k.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Starting best at 0. All values can be negative, so start with the sum of the first window.', 'Subtracting nums[i − k + 1] instead of nums[i − k]: the value that leaves is k places behind the new one.', 'Dividing inside the loop. It is slower and adds rounding errors; divide once at the end.'],
  follow: 'Maximum Average Subarray II allows any length of at least k. That needs binary search on the answer with prefix sums.',
  fn: 'findMaxAverage',
  code: [
    'function findMaxAverage(nums, k) {',
    '  let sum = 0;',
    '  for (let i = 0; i < k; i++) sum += nums[i];     // the first window',
    '  let best = sum;',
    '  for (let i = k; i < nums.length; i++) {',
    '    sum += nums[i] - nums[i - k];                 // one comes in, one goes out',
    '    if (sum > best) best = sum;',
    '  }',
    '  return best / k;',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [1, 12, -5, -6, 50, 3], k: 4 }, { nums: [4, 2, 1, 7, 3], k: 2 }, { nums: [-3, -1, -4], k: 1 }],
  gen: () => { const n = 4 + Math.floor(Math.random() * 6); return { nums: R(n, -5, 9), k: 1 + Math.floor(Math.random() * n) }; },
  tests: [[{ nums: [1, 12, -5, -6, 50, 3], k: 4 }, 12.75], [{ nums: [5], k: 1 }, 5], [{ nums: [-3, -1, -4], k: 1 }, -1], [{ nums: [-1, -2, -3], k: 3 }, -2], [{ nums: [4, 2, 1, 7, 3], k: 2 }, 5]],
  brute: d => { let best = -Infinity; for (let st = 0; st + d.k <= d.nums.length; st++) best = Math.max(best, d.nums.slice(st, st + d.k).reduce((x, y) => x + y, 0)); return best / d.k; },
  same: DSA.same.approx,
  run(d) {
    const a = d.nums, k = d.k, F = [], s = rec(F), n = v => (v < 0 ? `(${v})` : String(v)); let sum = 0, best, bestAt = 0;
    const show = (i, out) => [A('nums', a, { cls: x => (x === out ? 'bad' : x === i && i >= k ? 'on' : x > i - k && x <= i ? 'sel' : ''), ptrs: [{ n: 'i', i, c: 'p1' }].concat(out >= 0 ? [{ n: 'i − k', i: out, c: 'p2' }] : []) }), A('best window so far', a.slice(bestAt, bestAt + k), { cls: () => 'hit' })];
    for (let i = 0; i < k; i++) sum += a[i];
    best = sum;
    s(3, k === 1 ? `k is 1, so the first window is the single value ${a[0]}: sum = ${sum}.` : `Add the first ${k} values: ${a.slice(0, k).map(n).join(' + ')} = ${sum}. This is the first window.`, show(k - 1, -1), [['k', k], ['sum', sum]]);
    s(4, `It is the only window seen so far, so best = ${best}. Sums are compared, because every window has the same length.`, show(k - 1, -1), [['sum', sum], ['best', best]]);
    for (let i = k; i < a.length; i++) {
      const old = sum; sum += a[i] - a[i - k];
      s(6, `${a[i]} comes in and ${a[i - k]} goes out: ${n(old)} + ${n(a[i])} − ${n(a[i - k])} = ${sum}.`, show(i, i - k), [['i', i], ['sum', sum], ['best', best]],
        i < k + 3 ? { ask: { q: `The window moves one step. ${a[i]} enters and ${a[i - k]} leaves. The old sum is ${old}. What is the new sum?`, right: String(sum), wrong: others(sum, [old + a[i], old - a[i - k], old + a[i] + a[i - k], sum + 1]) } } : {});
      const better = sum > best, was = best;
      if (better) { best = sum; bestAt = i - k + 1; }
      s(7, better ? `${sum} is larger than ${was}, so best = ${sum}.` : `${sum} is not larger than ${best}, so best stays.`, show(i, -1), [['i', i], ['sum', sum], ['best', best]]);
    }
    s(9, `The largest sum is ${best}. Divide by k = ${k}: the answer is ${+(best / k).toFixed(5)}.`, [A('nums', a, { cls: x => (x >= bestAt && x < bestAt + k ? 'hit' : '') })], [['best', best], ['k', k]], { end: true });
    F.res = best / k; return F;
  },
});

DSA.problem({
  num: 1456,
  ask: 'Given a string of small letters and a number k, look at every piece of k letters in a row. Return the largest number of vowels (a, e, i, o, u) that one piece holds.',
  signals: ['Every substring has the same given length k.', 'The thing to count changes by at most one when a letter enters or leaves.'],
  hints: ['Counting the vowels of every piece from the start repeats a lot of work. What do two neighbouring pieces share?', 'They share all letters but two. Only the letter that enters and the letter that leaves can change the count.', 'Count the vowels in the first k letters. Then slide: add 1 if the new letter is a vowel, subtract 1 if the letter k places back is a vowel. Keep the largest count.'],
  idea: 'The count for a window depends only on its letters. The next window differs by one letter in and one letter out, so two small checks keep the count exact for every window.',
  steps: ['Count the vowels in the first k letters.', 'Set best to that count.', 'For i from k to the end: if s[i] is a vowel, add 1.', 'If s[i − k] is a vowel, subtract 1.', 'Keep the larger of best and the count.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Updating best after the new letter comes in but before the old letter goes out. At that moment the count covers k + 1 letters.', 'Removing s[i − k + 1] instead of s[i − k].', 'Forgetting to count the first window before the sliding loop starts.'],
  follow: 'You can stop early when best reaches k, because no window can hold more. Finding anagrams (438) uses the same window with 26 counts in place of one.',
  fn: 'maxVowels',
  code: [
    'function maxVowels(s, k) {',
    "  const isVowel = c => 'aeiou'.includes(c);",
    '  let count = 0;',
    '  for (let i = 0; i < k; i++) if (isVowel(s[i])) count++;   // the first window',
    '  let best = count;',
    '  for (let i = k; i < s.length; i++) {',
    '    if (isVowel(s[i])) count++;          // the letter that comes in',
    '    if (isVowel(s[i - k])) count--;      // the letter that goes out',
    '    best = Math.max(best, count);',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.s, d.k),
  presets: [{ s: 'abciiidef', k: 3 }, { s: 'leetcode', k: 3 }, { s: 'rhythms', k: 4 }],
  gen: () => { const n = 4 + Math.floor(Math.random() * 6); return { s: Array.from({ length: n }, () => pick(['a', 'e', 'i', 'o', 'u', 'b', 'c', 'd', 't', 'r', 's'])).join(''), k: 1 + Math.floor(Math.random() * Math.min(n, 5)) }; },
  tests: [[{ s: 'abciiidef', k: 3 }, 3], [{ s: 'aeiou', k: 2 }, 2], [{ s: 'leetcode', k: 3 }, 2], [{ s: 'rhythms', k: 4 }, 0], [{ s: 'a', k: 1 }, 1], [{ s: 'z', k: 1 }, 0], [{ s: 'abe', k: 3 }, 2], [{ s: 'tryhard', k: 4 }, 1]],
  brute: d => { let best = 0; for (let st = 0; st + d.k <= d.s.length; st++) best = Math.max(best, (d.s.substr(st, d.k).match(/[aeiou]/g) || []).length); return best; },
  run(d) {
    const str = d.s, k = d.k, F = [], s = rec(F), isV = c => 'aeiou'.includes(c); let count = 0, best, bestAt = 0;
    const show = (i, out) => [A('s (vowels are marked)', str.split(''), { cls: x => (x === out ? 'bad' : x > i - k && x <= i ? (isV(str[x]) ? 'hit' : 'sel') : isV(str[x]) ? 'r2' : ''), ptrs: [{ n: 'i', i, c: 'p1' }].concat(out >= 0 ? [{ n: 'i − k', i: out, c: 'p2' }] : []) })];
    for (let i = 0; i < k; i++) if (isV(str[i])) count++;
    s(4, `The first window is "${str.slice(0, k)}". It holds ${plural(count, 'vowel')}.`, show(k - 1, -1), [['k', k], ['count', count]]);
    best = count;
    s(5, `It is the only window seen so far, so best = ${best}.`, show(k - 1, -1), [['count', count], ['best', best]]);
    for (let i = k; i < str.length; i++) {
      const inV = isV(str[i]), outV = isV(str[i - k]), after = count + (inV ? 1 : 0) - (outV ? 1 : 0);
      if (inV) count++;
      const ask = i < k + 3 ? { ask: { q: `"${str[i]}" came in and count is ${count}. Now "${str[i - k]}" at index ${i - k} leaves the window. What is count after that?`, right: String(after), wrong: others(after, [count, count + 1, count - 1].filter(x => x >= 0)) } } : {};
      s(7, inV ? `"${str[i]}" comes in and is a vowel: count = ${count}.` : `"${str[i]}" comes in. It is not a vowel, so count stays ${count}.`, show(i, -1), [['i', i], ['count', count], ['best', best]]);
      if (outV) count--;
      s(8, outV ? `"${str[i - k]}" at index ${i - k} goes out and is a vowel: count = ${count}.` : `"${str[i - k]}" at index ${i - k} goes out. It is not a vowel, so count stays ${count}.`, show(i, i - k), [['i', i], ['count', count], ['best', best]], ask);
      const was = best; if (count > best) { best = count; bestAt = i - k + 1; }
      s(9, best > was ? `The window "${str.slice(i - k + 1, i + 1)}" has ${plural(count, 'vowel')}. That beats ${was}, so best = ${best}.` : `The window "${str.slice(i - k + 1, i + 1)}" has ${plural(count, 'vowel')}. best stays ${best}.`, show(i, -1), [['i', i], ['count', count], ['best', best]]);
    }
    s(11, best ? `The best window is "${str.slice(bestAt, bestAt + k)}" with ${plural(best, 'vowel')}. Return ${best}.` : 'No window holds a vowel. Return 0.', [A('s', str.split(''), { cls: x => (best && x >= bestAt && x < bestAt + k ? 'hit' : '') })], [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 992,
  ask: 'Count the subarrays of an array that hold exactly k different values. A subarray is a block of neighbours, and the same value may appear in it many times.',
  signals: ['Count subarrays with "exactly k" of something.', 'The "at most k" version is easy with a window, because shrinking a valid window keeps it valid.'],
  hints: ['A window for "exactly k" has no safe rule for when to shrink. Which easier question does have one?', 'With "at most k different values", every shorter window is also fine. And exactly k means at most k, but not at most k − 1.', 'Write a function that counts windows with at most a given limit: for each right end, shrink until valid, then add right − left + 1. Call it with k and k − 1 and subtract.'],
  idea: 'Removing values from the front never adds a different value. So for one right end, the good starts under "at most" are exactly left to right: right − left + 1 of them. A window with at most k different values has either exactly k or at most k − 1. So subtracting the second count leaves exactly k.',
  steps: ['Write atMost with a limit: a map of counts, left = 0, total = 0.', 'For each right: add nums[right] to the map.', 'While the map holds more than limit values, remove nums[left] and move left.', 'Add right − left + 1 to total: one subarray for each start from left to right.', 'The answer is atMost for k minus atMost for k − 1.'],
  cx: 'O(n) time: two passes, and each pointer only moves forward. O(k) space: the map never holds more than k + 1 different values.',
  traps: ['Lowering a count to 0 but leaving the key in the map. The size then counts a value that is gone.', 'Adding 1 per right end instead of right − left + 1. That counts only the longest window.', 'Using one window for "exactly k" and adding 1 for it. For one right end, many starts can be valid, and a single left pointer finds only one of them.'],
  follow: 'A one-pass version keeps two left pointers, one for each limit, and adds the gap between them. They may also ask the same question for exactly k odd numbers (1248).',
  fn: 'subarraysWithKDistinct',
  code: [
    'function subarraysWithKDistinct(nums, k) {',
    '  const atMost = limit => {',
    '    const count = new Map();',
    '    let left = 0, total = 0;',
    '    for (let right = 0; right < nums.length; right++) {',
    '      count.set(nums[right], (count.get(nums[right]) || 0) + 1);',
    '      while (count.size > limit) {              // too many different values',
    '        const v = nums[left++];',
    '        if (count.get(v) === 1) count.delete(v);',
    '        else count.set(v, count.get(v) - 1);',
    '      }',
    '      total += right - left + 1;                // every start from left to right',
    '    }',
    '    return total;',
    '  };',
    '  return atMost(k) - atMost(k - 1);',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [1, 2, 1, 2, 3], k: 2 }, { nums: [1, 2, 1, 3, 4], k: 3 }, { nums: [2, 2, 2], k: 1 }],
  gen: () => ({ nums: R(4 + Math.floor(Math.random() * 4), 1, 4), k: 1 + Math.floor(Math.random() * 3) }),
  tests: [[{ nums: [1, 2, 1, 2, 3], k: 2 }, 7], [{ nums: [1, 2, 1, 3, 4], k: 3 }, 3], [{ nums: [1], k: 1 }, 1], [{ nums: [1, 1, 1], k: 1 }, 6], [{ nums: [1, 2], k: 2 }, 1], [{ nums: [1, 2, 3], k: 1 }, 3], [{ nums: [1, 1], k: 2 }, 0]],
  brute: d => { let c = 0; for (let i = 0; i < d.nums.length; i++) for (let j = i; j < d.nums.length; j++) if (new Set(d.nums.slice(i, j + 1)).size === d.k) c++; return c; },
  run(d) {
    const a = d.nums, k = d.k, F = [], s = rec(F), done = [];
    const atMost = (limit, asks) => {
      const count = new Map(); let left = 0, total = 0, right = -1, pending = null;
      const what = `at most ${limit} different`;
      const show = () => [win(a, left, right), L('count (value: how many in the window)', [...count].map(([v, c]) => `${v}: ${c}`)), L('results', done.concat([`${what}: ${total} so far`]))];
      const vars = () => [['limit', limit], ['left', left], ['right', Math.max(right, 0)], ['total', total]];
      const take = () => { const x = pending ? { ask: pending } : {}; pending = null; return x; };
      s(4, `Pass with limit ${limit}: count the subarrays that hold ${what} ${limit === 1 ? 'value' : 'values'}. The window is empty and total = 0.`, show(), vars());
      for (right = 0; right < a.length; right++) {
        count.set(a[right], (count.get(a[right]) || 0) + 1);
        s(6, `${a[right]} at index ${right} joins the window. It now holds ${plural(count.size, 'different value')}: ${[...count.keys()].join(', ')}.`, show(), vars());
        if (asks && right < 5) pending = { q: `The window holds ${plural(count.size, 'different value')} and the limit is ${limit}. What happens next?`, right: count.size > limit ? 'Remove the value at left' : `Add ${right - left + 1} to total`, wrong: [count.size > limit ? `Add ${right - left + 1} to total` : 'Remove the value at left', 'Start a new window at right'] };
        while (count.size > limit) {
          const v = a[left++];
          if (count.get(v) === 1) { count.delete(v); s(9, `${count.size + 1} is more than ${limit}. Remove ${v} at index ${left - 1}. It was the last ${v}, so its key is deleted. Now ${count.size} different.`, show(), vars(), take()); }
          else { count.set(v, count.get(v) - 1); s(10, `${count.size} is more than ${limit}. Remove ${v} at index ${left - 1}. Another ${v} is still inside, so the window still holds ${count.size} different.`, show(), vars(), take()); }
        }
        const add = right - left + 1; total += add;
        s(12, add ? `The window is valid: ${count.size} different, limit ${limit}. Every start from ${left} to ${right} gives a good subarray ending at index ${right}: add ${add}. total = ${total}.` : `The window is empty, so no subarray ends at index ${right}. total stays ${total}.`, show(), vars(), take());
      }
      right = a.length - 1;
      s(14, `The pass is over. ${total} ${total === 1 ? 'subarray holds' : 'subarrays hold'} ${what} ${limit === 1 ? 'value' : 'values'}.`, [A('nums', a, { cls: () => 'pre' }), L('results', done.concat([`${what}: ${total}`]))], [['limit', limit], ['total', total]]);
      done.push(`${what}: ${total}`);
      return total;
    };
    const hi = atMost(k, true), lo = atMost(k - 1, false), res = hi - lo;
    s(16, `Exactly ${k} = at most ${k} minus at most ${k - 1}: ${hi} − ${lo} = ${res}.`, [A('nums', a, { cls: () => 'pre' }), L('results', done.concat([`exactly ${k} different: ${res}`]))], [['k', k], ['answer', res]], { end: true, ask: { q: `At most ${k} gave ${hi}. At most ${k - 1} gave ${lo}. How many subarrays hold exactly ${plural(k, 'different value')}?`, right: String(res), wrong: others(res, [hi + lo, hi, lo, res + 1]) } });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 1248,
  ask: 'Count the subarrays of an array that contain exactly k odd numbers. A subarray is a block of neighbouring values.',
  signals: ['Count subarrays with "exactly k" odd numbers.', 'Only odd or even matters, so each value acts like a 1 or a 0.'],
  hints: ['Even numbers at the two ends of a window do not change its odd count, so many windows share one count. Can a single window find them all?', 'Count an easier thing: windows with at most some limit of odd numbers. A shorter window never has more odd numbers.', 'For each right end, move left until the window has at most limit odd numbers, then add right − left + 1. Do this for k and for k − 1 and subtract the totals.'],
  idea: 'Removing values from the front never adds an odd number. So for one right end, the good starts under "at most" are exactly left to right: right − left + 1 of them. A window with at most k odd numbers has either exactly k or at most k − 1. So subtracting the second count leaves exactly k.',
  steps: ['Write atMost with a limit: left = 0, odd = 0, total = 0.', 'For each right: if nums[right] is odd, add 1 to odd.', 'While odd is above the limit: if nums[left] is odd, subtract 1. Move left.', 'Add right − left + 1 to total.', 'The answer is atMost for k minus atMost for k − 1.'],
  cx: 'O(n) time: two passes, and left only moves forward. O(1) space.',
  traps: ['Stopping the shrink at the first odd number without stepping past it. left must move one place beyond it.', 'Adding 1 per right end instead of right − left + 1.', 'Using one window for "exactly k" and adding 1 for it. Even values at both ends give many windows with the same odd count, and one left pointer finds only one.'],
  follow: 'Another O(n) way: turn odd into 1 and even into 0, then count subarrays with sum k using prefix sums and a map (560). It needs O(n) space.',
  fn: 'numberOfSubarrays',
  code: [
    'function numberOfSubarrays(nums, k) {',
    '  const atMost = limit => {',
    '    let left = 0, odd = 0, total = 0;',
    '    for (let right = 0; right < nums.length; right++) {',
    '      if (nums[right] % 2 === 1) odd++;',
    '      while (odd > limit) {                     // too many odd numbers',
    '        if (nums[left] % 2 === 1) odd--;',
    '        left++;',
    '      }',
    '      total += right - left + 1;                // every start from left to right',
    '    }',
    '    return total;',
    '  };',
    '  return atMost(k) - atMost(k - 1);',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [1, 1, 2, 1, 1], k: 3 }, { nums: [2, 1, 2, 2, 1, 2], k: 1 }, { nums: [2, 4, 6], k: 1 }],
  gen: () => ({ nums: R(4 + Math.floor(Math.random() * 5), 1, 9), k: 1 + Math.floor(Math.random() * 3) }),
  tests: [[{ nums: [1, 1, 2, 1, 1], k: 3 }, 2], [{ nums: [2, 4, 6], k: 1 }, 0], [{ nums: [2, 2, 2, 1, 2, 2, 1, 2, 2, 2], k: 2 }, 16], [{ nums: [1], k: 1 }, 1], [{ nums: [2], k: 1 }, 0], [{ nums: [2, 1, 2, 2, 1, 2], k: 1 }, 12], [{ nums: [1, 2, 1], k: 3 }, 0]],
  brute: d => { let c = 0; for (let i = 0; i < d.nums.length; i++) for (let j = i; j < d.nums.length; j++) if (d.nums.slice(i, j + 1).filter(x => x & 1).length === d.k) c++; return c; },
  run(d) {
    const a = d.nums, k = d.k, F = [], s = rec(F), done = [], quiet = a.length > 7;
    const atMost = (limit, asks) => {
      let left = 0, odd = 0, total = 0, right = -1, pending = null;
      const what = `at most ${limit} odd`;
      const show = () => [win(a, left, right), A('odd or even', a.map(x => (x % 2 ? 'odd' : 'even')), { cls: x => (x >= left && x <= right ? (a[x] % 2 ? 'hit' : 'sel') : x < left ? 'out' : '') }), L('results', done.concat([`${what}: ${total} so far`]))];
      const vars = () => [['limit', limit], ['left', left], ['right', Math.max(right, 0)], ['odd', odd], ['total', total]];
      const take = () => { const x = pending ? { ask: pending } : {}; pending = null; return x; };
      s(3, `Pass with limit ${limit}: count the subarrays with ${what} ${limit === 1 ? 'number' : 'numbers'}. The window is empty and total = 0.`, show(), vars());
      for (right = 0; right < a.length; right++) {
        const isOdd = a[right] % 2 === 1;
        if (isOdd) odd++;
        if (isOdd || !quiet) s(5, isOdd ? `${a[right]} at index ${right} is odd: odd = ${odd}.` : `${a[right]} at index ${right} is even, so odd stays ${odd}.`, show(), vars());
        if (asks && right < 5 && (isOdd || !quiet)) pending = { q: `The window has ${plural(odd, 'odd number')} and the limit is ${limit}. What happens next?`, right: odd > limit ? 'Move left forward' : `Add ${right - left + 1} to total`, wrong: [odd > limit ? `Add ${right - left + 1} to total` : 'Move left forward', 'Set odd back to 0'] };
        while (odd > limit) {
          const v = a[left], was = odd;
          if (v % 2 === 1) odd--;
          left++;
          s(8, v % 2 === 1 ? `${was} is more than ${limit}. ${v} at index ${left - 1} is odd and leaves: odd = ${odd}.` : `${was} is more than ${limit}. ${v} at index ${left - 1} is even and leaves, so odd is still ${odd}.`, show(), vars(), take());
        }
        const add = right - left + 1; total += add;
        s(10, add ? `The window is valid: ${odd} odd, limit ${limit}. Every start from ${left} to ${right} gives a good subarray ending at index ${right}: add ${add}. total = ${total}.` : `The window is empty, so no subarray ends at index ${right}. total stays ${total}.`, show(), vars(), take());
      }
      right = a.length - 1;
      s(12, `The pass is over. ${total} ${total === 1 ? 'subarray has' : 'subarrays have'} ${what} ${limit === 1 ? 'number' : 'numbers'}.`, [A('nums', a, { cls: () => 'pre' }), L('results', done.concat([`${what}: ${total}`]))], [['limit', limit], ['total', total]]);
      done.push(`${what}: ${total}`);
      return total;
    };
    const hi = atMost(k, true), lo = atMost(k - 1, false), res = hi - lo;
    s(14, `Exactly ${k} = at most ${k} minus at most ${k - 1}: ${hi} − ${lo} = ${res}.`, [A('nums', a, { cls: () => 'pre' }), L('results', done.concat([`exactly ${k} odd: ${res}`]))], [['k', k], ['answer', res]], { end: true, ask: { q: `At most ${k} gave ${hi}. At most ${k - 1} gave ${lo}. How many subarrays have exactly ${plural(k, 'odd number')}?`, right: String(res), wrong: others(res, [hi + lo, hi, lo, res + 1]) } });
    F.res = res; return F;
  },
});
})();
