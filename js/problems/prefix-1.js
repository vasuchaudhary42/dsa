// Prefix sums, part 1: the prefix array, the running sum, and prefix sums with a map.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/prefix-1.js
(() => {
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : ['Nothing changes']; };
const sumOf = list => list.reduce((p, q) => p + q, 0);
// A negative number inside a sum is shown in brackets: 1 + (-5).
const P = v => (v < 0 ? `(${v})` : String(v));

DSA.problem({
  num: 303,
  ask: 'Build a class around a fixed array of numbers. It must answer many questions of the form: what is the sum of the values from index left to index right, both included?',
  signals: ['The array never changes, but the sum of a range is asked many times.', 'Adding up each range again costs O(n) per question. That is too slow for many questions.'],
  hints: ['The array is fixed and the questions are many. What could you compute once, before the first question, so that later work is small?', 'Store the sum of the first i values for every i. A range is then one long prefix with a shorter prefix cut off its front.', 'Build pre with pre[0] = 0 and pre[i + 1] = pre[i] + nums[i]. The answer is pre[right + 1] − pre[left].'],
  idea: 'The sum of the first right + 1 values holds the wanted range plus everything in front of it. The part in front is the sum of the first left values. Subtracting one stored number from the other leaves only the range.',
  steps: ['In the constructor, start pre as [0]: the sum of zero values.', 'For each value, append the last entry of pre plus that value. pre ends with n + 1 entries.', 'For a question, return pre[right + 1] − pre[left].'],
  cx: 'O(n) time once to build. O(1) time per question. O(n) extra space.',
  traps: ['Making pre the same length as nums. Then a range that starts at index 0 needs a special case. The extra 0 at the front removes it.', 'Subtracting pre[left + 1] and losing nums[left]. Both ends of the range are included.', 'Adding the range with a loop inside sumRange. It passes small tests and is too slow for many calls.'],
  follow: 'If values can also change (307), every later prefix changes too. Then a Fenwick tree or a segment tree gives O(log n) for both an update and a sum. For a matrix (304), keep a 2D prefix table.',
  fn: 'NumArray',
  code: [
    'class NumArray {',
    '  constructor(nums) {',
    '    this.pre = [0];                      // pre[i] = sum of the first i values',
    '    for (const x of nums) this.pre.push(this.pre[this.pre.length - 1] + x);',
    '  }',
    '  sumRange(left, right) {',
    '    return this.pre[right + 1] - this.pre[left];',
    '  }',
    '}',
  ],
  call: (C, d) => DSA.ops(C, d),
  presets: [
    { init: [[-2, 0, 3, -5, 2, -1]], ops: [['sumRange', 0, 2], ['sumRange', 2, 5], ['sumRange', 0, 5]] },
    { init: [[4, 1, 6, 2]], ops: [['sumRange', 1, 2], ['sumRange', 3, 3]] },
    { init: [[7]], ops: [['sumRange', 0, 0]] },
  ],
  gen: () => { const n = 1 + Math.floor(Math.random() * 7), ops = []; for (let q = 1 + Math.floor(Math.random() * 4); q > 0; q--) { const l = Math.floor(Math.random() * n); ops.push(['sumRange', l, l + Math.floor(Math.random() * (n - l))]); } return { init: [R(n, -5, 9)], ops }; },
  tests: [
    [{ init: [[-2, 0, 3, -5, 2, -1]], ops: [['sumRange', 0, 2], ['sumRange', 2, 5], ['sumRange', 0, 5]] }, [1, -1, -3]],
    [{ init: [[5]], ops: [['sumRange', 0, 0]] }, [5]],
    [{ init: [[1, 2, 3, 4]], ops: [['sumRange', 1, 2], ['sumRange', 3, 3], ['sumRange', 0, 3]] }, [5, 4, 10]],
  ],
  brute: d => d.ops.map(([, l, r]) => { let sum = 0; for (let i = l; i <= r; i++) sum += d.init[0][i]; return sum; }),
  run(d) {
    const nums = d.init[0], F = [], s = rec(F), pre = [0], res = [];
    const show = (lo, hi, marks) => [
      A('nums', nums, { cls: x => (x >= lo && x <= hi ? 'sel' : ''), ptrs: marks && lo <= hi ? (lo === hi ? [{ n: 'left = right', i: lo, c: 'p1' }] : [{ n: 'left', i: lo, c: 'p1' }, { n: 'right', i: hi, c: 'p2' }]) : [] }),
      A('pre (pre[i] = sum of the first i values)', pre, { cls: x => (marks && x === hi + 1 ? 'on' : marks && x === lo ? 'bad' : !marks && x === pre.length - 1 ? 'on' : ''), ptrs: marks ? [{ n: 'right + 1', i: hi + 1, c: 'p2' }, { n: 'left', i: lo, c: 'p1' }] : [] }),
      L('answers', res),
    ];
    s(3, 'pre starts as [0]. pre[0] is the sum of the first 0 values, which is 0.', show(1, 0, false), [['pre', '[0]']]);
    nums.forEach((x, k) => {
      const last = pre[pre.length - 1]; pre.push(last + x);
      s(4, `Take nums[${k}] = ${x}. The last entry was ${last}, so append ${last} + ${P(x)} = ${last + x}. pre[${k + 1}] is the sum of the first ${k + 1} value${k ? 's' : ''}.`, show(0, k, false), [['x', x], ['pre.length', pre.length]]);
    });
    d.ops.forEach(([, l, r], q) => {
      const ans = pre[r + 1] - pre[l];
      const right = `pre[${r + 1}] − pre[${l}]`;
      const ask = q < 3 ? { ask: { q: `Sum of index ${l} to ${r}, both included. Which two entries of pre give it?`, right, wrong: [`pre[${r}] − pre[${l}]`, `pre[${r + 1}] − pre[${l + 1}]`] } } : {};
      res.push(ans);
      s(7, `sumRange(${l}, ${r}): pre[${r + 1}] = ${pre[r + 1]} is the sum up to index ${r}. pre[${l}] = ${pre[l]} is the part in front of index ${l}. ${pre[r + 1]} − ${P(pre[l])} = ${ans}.`, show(l, r, true), [['left', l], ['right', r], ['answer', ans]], ask);
    });
    s(7, `Every question took one subtraction. The answers are [${res.join(', ')}].`, show(1, 0, false), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 724,
  ask: 'Find the leftmost index where the sum of all values to its left equals the sum of all values to its right. The value at the index itself counts for neither side. Return −1 if no such index exists.',
  signals: ['Each index needs the sum on its left and the sum on its right.', 'Both sums change by one value when the index moves one step, so nothing must be added up again.'],
  hints: ['For one index, you could add up both sides with two loops. Which of these sums could you carry along as you move right?', 'You know the left sum from the step before. If you also know the total of the whole array, the right sum needs no loop.', 'Compute total first. Walk left to right with a running left sum. The right sum is total − left − nums[i]. Return i when both are equal, then add nums[i] to left.'],
  idea: 'The array splits into three parts: the left side, the value at i and the right side. Together they make the total. So the right sum is known as soon as the left sum is known, and the left sum grows by one value per step.',
  steps: ['Add all values to get total.', 'Set left = 0: nothing is to the left of index 0.', 'For each index i, the right sum is total − left − nums[i].', 'If left equals the right sum, return i.', 'Otherwise add nums[i] to left and go on.', 'If the loop ends, return −1.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Adding nums[i] to left before the check. Then the value at i is counted on the left side.', 'Forgetting to subtract nums[i] from the right side.', 'Stopping early because left is already bigger than the right sum. Values can be negative, so the sums can come back together.'],
  follow: 'Some people check left × 2 + nums[i] = total. It is the same test, moved around. With a full prefix array the answer is the same but uses O(n) space, so say why one running number is enough.',
  fn: 'pivotIndex',
  code: [
    'function pivotIndex(nums) {',
    '  let total = 0;',
    '  for (const x of nums) total += x;',
    '  let left = 0;                                    // sum of everything before i',
    '  for (let i = 0; i < nums.length; i++) {',
    '    if (left === total - left - nums[i]) return i; // left sum equals right sum',
    '    left += nums[i];',
    '  }',
    '  return -1;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 7, 3, 6, 5, 6] }, { nums: [2, 1, -1] }, { nums: [1, 2, 3] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 8), -2, 4) }),
  tests: [[{ nums: [1, 7, 3, 6, 5, 6] }, 3], [{ nums: [1, 2, 3] }, -1], [{ nums: [2, 1, -1] }, 0], [{ nums: [5] }, 0], [{ nums: [-1, -1, 0, 1, 1, 0] }, 5], [{ nums: [0, 0, 0] }, 0], [{ nums: [1, -1] }, -1]],
  brute: d => { for (let i = 0; i < d.nums.length; i++) if (sumOf(d.nums.slice(0, i)) === sumOf(d.nums.slice(i + 1))) return i; return -1; },
  run(d) {
    const a = d.nums, n = a.length, F = [], s = rec(F); let total = 0, left = 0, res = -1;
    const show = (i, found) => [A('nums', a, { cls: x => (i < 0 || i >= n ? '' : x === i ? (found ? 'hit' : 'on') : x < i ? 'sel' : 'r2'), ptrs: i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : [] })];
    for (const x of a) total += x;
    s(3, `Add all ${n} values: total = ${total}. After this, no step has to add up a whole side again.`, show(-1), [['total', total]]);
    s(4, 'left = 0. Nothing is to the left of index 0.', show(-1), [['total', total], ['left', left]]);
    for (let i = 0; i < n; i++) {
      const right = total - left - a[i];
      const ask = i < 3 ? { ask: { q: `Index ${i} holds ${a[i]}. The left sum is ${left} and total is ${total}. What is the sum to the right of index ${i}?`, right: String(right), wrong: others(String(right), [String(total - left), String(total - a[i]), String(right + 1), String(right - 1)]) } } : {};
      if (left === right) {
        res = i;
        s(6, `Index ${i}: right sum = ${total} − ${P(left)} − ${P(a[i])} = ${right}. It equals the left sum ${left}, so return ${i}.`, show(i, true), [['i', i], ['left', left], ['right sum', right]], Object.assign({ end: true }, ask));
        break;
      }
      s(6, `Index ${i}: right sum = ${total} − ${P(left)} − ${P(a[i])} = ${right}. The left sum is ${left}. They differ, so index ${i} is not the pivot.`, show(i), [['i', i], ['left', left], ['right sum', right]], ask);
      left += a[i];
      s(7, `Index ${i} is done. Its value ${a[i]} joins the left side: left = ${left}.`, show(i), [['i', i], ['left', left]]);
    }
    if (res < 0) s(9, 'No index had equal sums on both sides. Return −1.', show(-1), [['total', total]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 1732,
  ask: 'A biker starts a trip at altitude 0. An array gives the change in altitude between each point and the next. Return the highest altitude reached at any point, including the start.',
  signals: ['The input lists changes, and the question is about the positions those changes add up to.', 'Only the largest running total is asked, not the totals themselves.'],
  hints: ['The array holds changes, not altitudes. How do you get the altitude at a point from the changes before it?', 'The altitude at a point is the sum of all changes up to it. That is a prefix sum, and one running number can hold it.', 'Keep alt and best, both starting at 0. For each change, add it to alt. Then keep the larger of best and alt.'],
  idea: 'Each altitude is the altitude before it plus one change. So one running sum visits every altitude in order. The answer is the largest value that running sum ever takes, and the start, 0, is one of them.',
  steps: ['Set alt = 0 and best = 0. The start counts as a point.', 'For each change, add it to alt.', 'If alt is larger than best, store it in best.', 'Return best.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Returning the largest single change. The question asks for the largest sum of changes from the start.', 'Starting best at −Infinity or at the first altitude. If every change is negative, the start at 0 is the highest point.', 'Building a full prefix array and then taking its maximum. It works but uses O(n) space for no reason.'],
  follow: 'They may ask where the highest point is: store the index together with best. If they ask for the highest climb between two points, that is the best-profit idea from 121 on the running altitudes.',
  fn: 'largestAltitude',
  code: [
    'function largestAltitude(gain) {',
    '  let alt = 0, best = 0;             // the start, altitude 0, is a point too',
    '  for (const g of gain) {',
    '    alt += g;                        // altitude of the next point',
    '    best = Math.max(best, alt);',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.gain),
  presets: [{ gain: [-5, 1, 5, 0, -7] }, { gain: [-4, -3, -2, -1, 4, 3, 2] }, { gain: [2, 3, -4, 6] }],
  gen: () => ({ gain: R(1 + Math.floor(Math.random() * 8), -6, 6) }),
  tests: [[{ gain: [-5, 1, 5, 0, -7] }, 1], [{ gain: [-4, -3, -2, -1, 4, 3, 2] }, 0], [{ gain: [3] }, 3], [{ gain: [-2] }, 0], [{ gain: [2, 3, -4, 6] }, 7]],
  brute: d => Math.max(0, ...d.gain.map((_, i) => sumOf(d.gain.slice(0, i + 1)))),
  run(d) {
    const g = d.gain, F = [], s = rec(F), alts = [0]; let alt = 0, best = 0, bestAt = 0;
    const show = i => [
      A('gain (change between point i and point i + 1)', g, { cls: x => (x === i ? 'on' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < g.length ? [{ n: 'g', i, c: 'p1' }] : [] }),
      A('altitude of each point so far', alts, { cls: x => (x === bestAt ? 'hit' : x === alts.length - 1 ? 'on' : ''), ptrs: [{ n: 'best', i: bestAt, c: 'p2' }] }),
    ];
    s(2, 'The trip starts at altitude 0. That is point 0, so best = 0 already.', show(-1), [['alt', alt], ['best', best]]);
    g.forEach((x, i) => {
      const was = alt; alt += x; alts.push(alt);
      s(4, `The change is ${x}. Point ${i + 1} is at ${was} + ${P(x)} = ${alt}.`, show(i), [['g', x], ['alt', alt], ['best', best]]);
      const up = alt > best, old = best;
      const ask = i < 4 ? { ask: { q: `The altitude is now ${alt}. The best so far is ${best}. What happens to best?`, right: up ? `It becomes ${alt}` : `It stays ${best}`, wrong: [up ? `It stays ${best}` : alt === best ? `It becomes ${alt + 1}` : `It becomes ${alt}`] } } : {};
      if (up) { best = alt; bestAt = i + 1; }
      s(5, up ? `${alt} is higher than ${old}, so best = ${alt}.` : alt === old ? `${alt} equals best, so best stays ${best}.` : `${alt} is lower than ${old}, so best stays ${best}.`, show(i), [['g', x], ['alt', alt], ['best', best]], ask);
    });
    s(7, best === 0 && bestAt === 0 ? 'No point was above the start, so the answer is 0.' : `The highest point is point ${bestAt}, at altitude ${best}.`, show(g.length), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 525,
  ask: 'An array holds only 0s and 1s. Return the length of the longest contiguous part that has as many 0s as 1s.',
  signals: ['A subarray must have equal counts of two kinds of value.', 'One more value can break the balance or repair it, so a sliding window has no rule for when to shrink.'],
  hints: ['Counting 0s and 1s for every subarray is O(n²). Can one number describe how far the two counts are apart?', 'Count +1 for a 1 and −1 for a 0. If this running balance has the same value at two places, what is true of the part between them?', 'Keep a map from each balance to the first index where it appeared, starting with 0 at index −1. When a balance is seen again at i, the length is i minus the stored index.'],
  idea: 'With 1 as +1 and 0 as −1, a part has equal counts exactly when it adds up to 0. A part adds up to 0 exactly when the balance before it equals the balance at its end. Storing only the first index of each balance gives the longest such part.',
  steps: ['Make a map with balance 0 at index −1. It stands for the empty prefix.', 'Walk the array. Add 1 to the balance for a 1 and subtract 1 for a 0.', 'If the balance is in the map, the part after the stored index up to i is balanced. Compare its length with best.', 'If the balance is new, store it with index i.', 'Return best.'],
  cx: 'O(n) time, O(n) space for the map.',
  traps: ['Leaving out balance 0 at index −1. Then a balanced part that starts at index 0 is never found.', 'Storing the index again when a balance repeats. The first index gives the longest part, so never overwrite it.', 'Trying a sliding window. Growing the window can both break and repair the balance, so there is no rule for when to shrink.'],
  follow: 'The same map counts subarrays with sum k (560): there the map stores how often each prefix sum appeared. Balances lie between −n and n, so an array of size 2n + 1 can replace the map.',
  fn: 'findMaxLength',
  code: [
    'function findMaxLength(nums) {',
    '  const first = new Map([[0, -1]]);     // balance -> first index where it appeared',
    '  let bal = 0, best = 0;',
    '  for (let i = 0; i < nums.length; i++) {',
    '    bal += nums[i] === 1 ? 1 : -1;      // a 1 counts +1, a 0 counts -1',
    '    if (first.has(bal)) best = Math.max(best, i - first.get(bal));',
    '    else first.set(bal, i);',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [0, 1, 1, 0, 1, 1, 0] }, { nums: [0, 0, 1, 0, 0, 0, 1, 1] }, { nums: [1, 1, 1] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 9), 0, 1) }),
  tests: [[{ nums: [0, 1] }, 2], [{ nums: [0, 1, 0] }, 2], [{ nums: [0] }, 0], [{ nums: [0, 0, 1, 0, 0, 0, 1, 1] }, 6], [{ nums: [1, 1, 1] }, 0], [{ nums: [0, 1, 1, 0, 1, 1, 0] }, 4], [{ nums: [1, 0, 1, 0, 1] }, 4]],
  brute: d => { let best = 0; for (let i = 0; i < d.nums.length; i++) for (let j = i; j < d.nums.length; j++) { const part = d.nums.slice(i, j + 1), ones = part.filter(v => v === 1).length; if (ones * 2 === part.length) best = Math.max(best, part.length); } return best; },
  run(d) {
    const a = d.nums, n = a.length, F = [], s = rec(F), first = new Map([[0, -1]]), bals = []; let bal = 0, best = 0, lo = 1, hi = 0;
    const show = (i, wLo, wHi) => [
      A('nums', a, { cls: x => (x >= wLo && x <= wHi ? 'sel' : x === i ? 'on' : x >= lo && x <= hi && i >= n ? 'hit' : ''), ptrs: i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : [] }),
      A('balance after each index (1 is +1, 0 is −1)', bals, { cls: x => (x === i ? 'on' : '') }),
      L('first (balance → first index)', [...first].map(([k, v]) => `${k} → ${v}`), 'map'),
    ];
    const vars = () => [['bal', bal], ['best', best]];
    s(2, 'The map starts with balance 0 at index -1. It means: before the first value, the balance is 0.', show(-1, 1, 0), []);
    s(3, 'bal = 0 and best = 0. bal will be the number of 1s minus the number of 0s so far.', show(-1, 1, 0), vars());
    for (let i = 0; i < n; i++) {
      const was = bal; bal += a[i] === 1 ? 1 : -1; bals.push(bal);
      s(5, `nums[${i}] is ${a[i]}, which counts ${a[i] === 1 ? '+1' : '−1'}. bal = ${was} ${a[i] === 1 ? '+' : '−'} 1 = ${bal}.`, show(i, 1, 0), [['i', i]].concat(vars()));
      const has = first.has(bal), j = has ? first.get(bal) : 0, len = i - j;
      const ask = i < 5 ? { ask: { q: `After index ${i} the balance is ${bal}. Was this balance seen before?`, right: has ? `Yes, first at index ${j}: a balanced part of length ${len}` : `No: store ${bal} with index ${i}`, wrong: has ? [`No: store ${bal} with index ${i}`, `Yes, first at index ${j}: a balanced part of length ${len + 1}`] : ['Yes: update best'] } } : {};
      if (has) {
        const better = len > best; if (better) { best = len; lo = j + 1; hi = i; }
        s(6, `Balance ${bal} was first seen at index ${j}. So index ${j + 1} to ${i} has as many 0s as 1s: length ${i} − ${P(j)} = ${len}. ${better ? 'best = ' + best + '.' : 'best stays ' + best + '.'}`, show(i, j + 1, i), [['i', i]].concat(vars()), ask);
      } else {
        first.set(bal, i);
        s(7, `Balance ${bal} is new. Store ${bal} → ${i}. It is the earliest place with this balance, so it is never replaced.`, show(i, 1, 0), [['i', i]].concat(vars()), ask);
      }
    }
    s(9, best ? `The longest balanced part is index ${lo} to ${hi}. Its length is ${best}.` : 'No balance appeared twice, so no part has equal 0s and 1s. The answer is 0.', show(n, 1, 0), [['best', best]], { end: true });
    F.res = best; return F;
  },
});
})();
