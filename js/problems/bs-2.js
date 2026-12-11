// Binary search, part 2: boundaries, searching over the answers, rotated arrays and neighbours.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/bs-2.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Smallest largest-sum when `a` is cut into at most `parts` pieces in a row. Tries every cut: slow, used by brute only.
const bestCut = (a, from, parts) => {
  if (from === a.length) return 0;
  if (parts === 0) return Infinity;
  let best = Infinity, sum = 0;
  for (let j = from; j < a.length; j++) { sum += a[j]; best = Math.min(best, Math.max(sum, bestCut(a, j + 1, parts - 1))); }
  return best;
};

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 875, anim: 'koko',
  ask: 'Koko eats bananas at a fixed speed of k per hour. Each hour she eats from one pile only. If fewer than k bananas are left there, the hour is still used up. Find the smallest k that finishes all piles within h hours.',
  signals: ['They ask for the smallest value that still works, and checking one value is easy.', 'If a speed works, every faster speed works too. So the answers form a row of "no" followed by "yes".'],
  hints: ['Suppose someone gives you a speed. How would you check whether it is fast enough?', 'A pile of size p takes p divided by the speed, rounded up. If one speed is fast enough, so is every higher speed.', 'Binary search the speed between 1 and the largest pile. If the hours at mid fit in h, keep mid and try slower. Otherwise go faster.'],
  idea: 'The hours needed never go up when the speed goes up. So the speeds split into a slow part that fails and a fast part that works. Binary search finds the first speed of the fast part.',
  steps: ['Set lo = 1 and hi = the largest pile. At that speed every pile takes one hour.', 'Take mid and add up the hours: each pile needs its size divided by mid, rounded up.', 'If the hours are at most h, mid works: set hi = mid.', 'Otherwise mid is too slow: set lo = mid + 1.', 'When lo meets hi, that speed is the answer.'],
  cx: 'O(n log m) time, O(1) space. n is the number of piles and m is the largest pile.',
  traps: ['Starting lo at 0. A speed of 0 divides by zero.', 'Rounding down the hours for a pile. The last few bananas of a pile still take a full hour, so round up.', 'Writing hi = mid − 1 when mid works. That throws away a speed that may be the answer.'],
  follow: 'The shown code calls hoursAt(mid); be ready to write it as one loop that adds Math.ceil(pile / mid). The same pattern solves 1011 and 410.',
});
DSA.problem({
  num: 33, anim: 'rotated',
  ask: 'A sorted array of different values was cut at some point, and the two pieces were swapped. Find the index of a target value in O(log n) time, or return −1 if it is missing.',
  signals: ['The array is sorted but rotated, and they ask for O(log n).', 'Any cut in the middle leaves at least one half fully sorted.'],
  hints: ['Cut the array at the middle. Can both halves contain the place where the values drop?', 'Only one half can hold the drop, so the other half is sorted. Compare the first value of the range with the middle value to see which one.', 'In the sorted half, check whether the target lies between its two end values. If yes, search there. If not, search the other half.'],
  idea: 'The drop sits in one half only, so the other half is a normal sorted range. Its two end values tell for certain whether the target is inside. Each step removes half of the range with no guess.',
  steps: ['Keep lo and hi around the range that can still hold the target.', 'Take the middle. If it holds the target, return its index.', 'If a[lo] ≤ a[m], the left half is sorted. Go left when a[lo] ≤ x < a[m], otherwise go right.', 'Otherwise the right half is sorted. Go right when a[m] < x ≤ a[hi], otherwise go left.', 'If the range becomes empty, return −1.'],
  cx: 'O(log n) time, O(1) space.',
  traps: ['Writing a[lo] < a[m] without the equals sign. When lo equals m, the left half has one value and must count as sorted.', 'Checking the target against the half that is not sorted. Its end values tell you nothing.', 'Mixing strict and loose comparisons. The middle value is already ruled out, but the two ends of the range are not.'],
  follow: 'With repeated values (81), a[lo] = a[m] = a[hi] hides which half is sorted. Then move lo and hi one step inward, and the worst case becomes O(n).',
});
DSA.problem({
  num: 162, anim: 'peak',
  ask: 'A peak is a value larger than both of its neighbours. Outside the array counts as lower than everything, and neighbours are never equal. Return the index of any peak in O(log n) time.',
  signals: ['The array is not sorted, but they still ask for O(log n).', 'Any one valid answer is accepted, so you only need a side that surely contains one.'],
  hints: ['Stand on any index and look at the value to its right. Are you walking uphill or downhill?', 'If the right neighbour is higher, keep walking right. The values must come down at some point, because the edge counts as lowest. A peak is there.', 'Binary search: compare a[mid] with a[mid + 1]. If a[mid] is smaller, set lo = mid + 1. Otherwise set hi = mid. Stop when lo meets hi.'],
  idea: 'The range always keeps a peak inside. Going uphill to the right, a peak must exist on the right, because the far edge is lower than everything. Going downhill, mid or something on its left is a peak.',
  steps: ['Set lo = 0 and hi = the last index.', 'Take mid and compare a[mid] with a[mid + 1].', 'If a[mid] is smaller, a peak lies to the right: lo = mid + 1.', 'Otherwise a peak is at mid or to its left: hi = mid.', 'When lo equals hi, return it.'],
  cx: 'O(log n) time, O(1) space.',
  traps: ['Using lo ≤ hi as the loop test. Then mid can be the last index and a[mid + 1] is outside the array.', 'Writing hi = mid − 1 on the downhill side. mid itself may be the peak.', 'Thinking binary search needs a sorted array. It only needs a rule that tells which half to keep.'],
  follow: 'The same code solves 852 Peak Index in a Mountain Array. A 2D version (1901) takes the largest value of the middle column and compares it with its left and right neighbours.',
});
DSA.problem({
  num: 4, anim: 'median2',
  ask: 'Given two sorted arrays, return the median of all their values together. The time must be O(log (m + n)), so merging the arrays is too slow.',
  signals: ['Two sorted arrays and a required time with a logarithm in it.', 'The median only needs a correct left half. The order inside each half does not matter.'],
  hints: ['The median splits all values into a left half and a right half. How many values does the left half hold?', 'If the left half takes i values from A, the count from B is fixed. So there is only one number to search for.', 'Binary search i in the shorter array, with j = half − i. The cut is right when A[i − 1] ≤ B[j] and B[j − 1] ≤ A[i]. If A[i − 1] is too big, take fewer from A.'],
  idea: 'A cut is correct when every value on the left is at most every value on the right. Both arrays are sorted, so only the four values next to the cut need checking. Taking more from A makes its left edge bigger, so the right cut can be binary searched.',
  steps: ['Swap the arrays so that A is the shorter one.', 'Set half = (m + n + 1) >> 1, the size of the left half.', 'Binary search i from 0 to m, with j = half − i.', 'Read the four values next to the cut. Use −∞ and ∞ where a side is empty.', 'If Al ≤ Br and Bl ≤ Ar, the cut is right. The median is the largest left value, or the mean of that and the smallest right value.', 'If Al > Br, take fewer from A: hi = i − 1. Otherwise take more: lo = i + 1.'],
  cx: 'O(log min(m, n)) time, O(1) space.',
  traps: ['Searching the longer array. Then j = half − i can be negative or larger than the other array.', 'Forgetting −∞ and ∞ when the cut is at the very start or end of an array.', 'For an even total, returning only the largest left value. The answer is the mean of the two middle values.'],
  follow: 'A simpler O(m + n) answer walks both arrays like a merge and stops at the middle. Say it first, then explain why the cut search is faster.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 2300,
  ask: 'Each spell and each potion has a strength. A pair works when spell × potion is at least a given number called success. For every spell, count the potions that work with it.',
  signals: ['For each item of one list, count the items of a second list that pass a limit.', 'After sorting the second list, the items that pass form one block at the end.'],
  hints: ['If a potion works with a spell, what about every stronger potion?', 'Sort the potions. For one spell, the potions that fail are all on the left and the ones that work are all on the right.', 'For each spell, binary search the first potion with spell × potion ≥ success. The count is the number of potions from that index to the end.'],
  idea: 'In sorted order, the test "spell × potion ≥ success" is false, then true, and never false again. So one index marks the boundary. Binary search finds that boundary, and everything from it to the end is counted without looking at it.',
  steps: ['Sort the potions from weak to strong.', 'For each spell, set lo = 0 and hi = m, where m is the number of potions.', 'While lo < hi: take mid. If spell × potions[mid] ≥ success, set hi = mid. Otherwise set lo = mid + 1.', 'lo is now the first potion that works. Add m − lo to the answer list.'],
  cx: 'O((n + m) log m) time for n spells and m potions. O(1) extra space besides the answer and the sort.',
  traps: ['Starting hi at m − 1. When no potion works, the boundary is m, and the range must be able to reach it.', 'Sorting the spells too. The answers must stay in the order of the input spells.', 'In Java or C++, spell × potion does not fit in 32 bits. Use a 64-bit type there.'],
  follow: 'A second way sorts the spells as well and moves one pointer through the potions from the strong end. It is O(n log n + m log m), but you must put each answer back at its original index.',
  fn: 'successfulPairs',
  code: [
    'function successfulPairs(spells, potions, success) {',
    '  potions.sort((a, b) => a - b);',
    '  const m = potions.length, out = [];',
    '  for (const spell of spells) {',
    '    let lo = 0, hi = m;                    // hi = m means "no potion works"',
    '    while (lo < hi) {',
    '      const mid = (lo + hi) >> 1;',
    '      if (spell * potions[mid] >= success) hi = mid;   // works: boundary is here or left',
    '      else lo = mid + 1;                               // too weak: boundary is to the right',
    '    }',
    '    out.push(m - lo);                      // potions lo .. m - 1 all work',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.spells, d.potions, d.success),
  presets: [{ spells: [5, 1, 3], potions: [1, 2, 3, 4, 5], success: 7 }, { spells: [3, 1, 2], potions: [8, 5, 8], success: 16 }, { spells: [2, 9], potions: [4, 1, 6, 2], success: 12 }],
  gen: () => ({ spells: R(1 + Math.floor(Math.random() * 4), 1, 6), potions: R(1 + Math.floor(Math.random() * 6), 1, 9), success: 1 + Math.floor(Math.random() * 30) }),
  tests: [[{ spells: [5, 1, 3], potions: [1, 2, 3, 4, 5], success: 7 }, [4, 0, 3]], [{ spells: [3, 1, 2], potions: [8, 5, 8], success: 16 }, [2, 0, 2]], [{ spells: [1], potions: [1], success: 1 }, [1]], [{ spells: [1], potions: [1], success: 2 }, [0]], [{ spells: [4, 4], potions: [3, 3, 3], success: 12 }, [3, 3]], [{ spells: [2, 9], potions: [4, 1, 6, 2], success: 12 }, [1, 3]]],
  brute: d => d.spells.map(sp => d.potions.filter(p => sp * p >= d.success).length),
  run(d) {
    const sp = d.spells, po = d.potions.slice().sort((a, b) => a - b), m = po.length, need = d.success, F = [], s = rec(F), out = [];
    const cells = po.concat(['end']);
    const show = (k, lo, hi, mid) => [
      A('spells', sp, { cls: x => (x === k ? 'on' : x < k ? 'pre' : ''), ptrs: k >= 0 && k < sp.length ? [{ n: 'spell', i: k, c: 'p3' }] : [] }),
      A('potions, sorted ("end" is index m)', cells, { cls: x => (lo === undefined ? '' : x === mid ? 'on' : x < lo ? 'out' : x >= hi && x < m ? 'hit' : ''), ptrs: lo === undefined ? [] : [{ n: 'lo', i: lo, c: 'p1' }, { n: 'hi', i: hi, c: 'p2' }].concat(mid !== undefined ? [{ n: 'mid', i: mid, c: 'p3' }] : []) }),
      L('out', out)];
    s(3, `Sort the potions: [${po.join(', ')}]. Weak ones are on the left, strong ones on the right. m = ${m}.`, show(-1), [['m', m], ['success', need]]);
    sp.forEach((spell, k) => {
      let lo = 0, hi = m;
      s(5, `Spell ${spell}: find the first potion with ${spell} × potion ≥ ${need}. The boundary is somewhere from index 0 to ${m}.`, show(k, lo, hi), [['spell', spell], ['lo', lo], ['hi', hi]]);
      while (lo < hi) {
        const mid = (lo + hi) >> 1, prod = spell * po[mid], ok = prod >= need;
        s(7, `mid = ${mid}. The potion there is ${po[mid]}, and ${spell} × ${po[mid]} = ${prod}.`, show(k, lo, hi, mid), [['spell', spell], ['lo', lo], ['hi', hi], ['mid', mid]]);
        const ask = { q: `${spell} × ${po[mid]} = ${prod} and success is ${need}. What moves?`, right: ok ? 'hi = mid: this potion works' : 'lo = mid + 1: this potion is too weak', wrong: [ok ? 'lo = mid + 1: this potion is too weak' : 'hi = mid: this potion works', 'Stop: the boundary is found'] };
        if (ok) { hi = mid; s(8, `${prod} ≥ ${need}: this potion works, and so does every potion to its right. The boundary is at index ${mid} or left of it. hi = ${hi}.`, show(k, lo, hi, mid), [['spell', spell], ['lo', lo], ['hi', hi]], { ask }); }
        else { lo = mid + 1; s(9, `${prod} < ${need}: this potion is too weak, and so is every potion to its left. lo = ${lo}.`, show(k, lo, hi, mid), [['spell', spell], ['lo', lo], ['hi', hi]], { ask }); }
      }
      out.push(m - lo);
      s(11, lo === m ? `lo reached ${m}, the end: no potion works for spell ${spell}. Add 0 to out.` : `lo = ${lo} is the first potion that works. ${m} − ${lo} = ${plural(m - lo, 'potion')} for spell ${spell}.`, show(k, lo, hi), [['spell', spell], ['lo', lo], ['count', m - lo]]);
    });
    s(13, `Every spell has its count: [${out.join(', ')}].`, show(sp.length), [], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 410,
  ask: 'Cut an array of numbers that are not negative into exactly k parts. Each part is a run of neighbours and is not empty. Make the largest part sum as small as possible, and return that sum.',
  signals: ['The words "minimize the largest" or "maximize the smallest".', 'Guessing the answer is hard, but checking one guess takes a single pass.'],
  hints: ['Suppose someone gives you a limit for every part sum. How would you check whether k parts are enough?', 'Fill each part from the left until the next number would break the limit. That uses the fewest parts. A bigger limit never needs more parts.', 'Binary search the limit between the largest number and the total sum. If the greedy cut needs at most k parts, try a smaller limit. Otherwise try a bigger one.'],
  idea: 'The parts needed never go up when the limit goes up. So the limits are a row of "too small" followed by "works", and binary search finds the first that works. Filling each part as full as possible gives the fewest parts for a limit.',
  steps: ['Set lo to the largest number and hi to the total sum. The answer is between them.', 'Take mid as the limit for every part sum.', 'Count parts: add numbers to the current part, and start a new part when the sum would pass the limit.', 'If the count is at most k, mid works: hi = mid.', 'Otherwise mid is too small: lo = mid + 1.', 'When lo meets hi, return it.'],
  cx: 'O(n log S) time, O(1) space. S is the total sum of the array.',
  traps: ['Starting lo at 0 or 1. A limit below the largest number can never hold that number.', 'Asking for exactly k parts in the check. Fewer parts is fine: any part with two numbers can be cut again without raising the largest sum.', 'After starting a new part, setting sum to 0 and losing the current number. The new part starts with it.'],
  follow: 'A dynamic programming answer also exists: best[i][j] for the first i numbers in j parts, in O(n² × k) time. Explain why the search over limits is faster.',
  fn: 'splitArray',
  code: [
    'function splitArray(nums, k) {',
    '  let lo = Math.max(...nums), hi = nums.reduce((s, x) => s + x, 0);',
    '  while (lo < hi) {',
    '    const mid = (lo + hi) >> 1;                 // try mid as the limit for every part',
    '    if (partsNeeded(nums, mid) <= k) hi = mid;  // works: try a smaller limit',
    '    else lo = mid + 1;                          // too many parts: the limit must grow',
    '  }',
    '  return lo;',
    '}',
    '',
    'function partsNeeded(nums, limit) {',
    '  let parts = 1, sum = 0;',
    '  for (const x of nums) {',
    '    if (sum + x > limit) { parts++; sum = x; }  // x does not fit: it starts a new part',
    '    else sum += x;',
    '  }',
    '  return parts;',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [7, 2, 5, 10, 8], k: 2 }, { nums: [1, 2, 3, 4, 5], k: 2 }, { nums: [1, 4, 4], k: 3 }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 7); return { nums: R(n, 0, 9), k: 1 + Math.floor(Math.random() * n) }; },
  tests: [[{ nums: [7, 2, 5, 10, 8], k: 2 }, 18], [{ nums: [1, 2, 3, 4, 5], k: 2 }, 9], [{ nums: [1, 4, 4], k: 3 }, 4], [{ nums: [5], k: 1 }, 5], [{ nums: [0, 0], k: 2 }, 0], [{ nums: [2, 3, 1, 2, 4, 3], k: 5 }, 4], [{ nums: [1, 2, 3], k: 1 }, 6], [{ nums: [10, 1, 1, 1], k: 2 }, 10]],
  brute: d => bestCut(d.nums, 0, d.k),
  run(d) {
    const a = d.nums, k = d.k, F = [], s = rec(F), tried = [];
    let lo = Math.max(...a), hi = a.reduce((t, x) => t + x, 0);
    // partOf[i] = number of the part that holds index i, for the indexes placed so far.
    const show = (limit, partOf, cur) => {
      const groups = []; partOf.forEach((p, i) => { (groups[p - 1] = groups[p - 1] || []).push(a[i]); });
      return [A('nums', a, { cls: i => (i === cur ? 'on' : partOf[i] === undefined ? '' : partOf[i] % 2 ? 'sel' : 'r2'), ptrs: cur !== undefined ? [{ n: 'x', i: cur, c: 'p1' }] : [] }),
        L(limit === undefined ? 'parts' : `parts with limit ${limit}`, groups.map(g => `[${g.join(', ')}] = ${g.reduce((t, x) => t + x, 0)}`)),
        L('limits tried', tried)];
    };
    const base = () => [['k', k], ['lo', lo], ['hi', hi]];
    s(2, `A limit below the largest number ${lo} can never work. A limit of ${hi}, the total, always works. The answer is between them.`, show(undefined, []), base());
    let first = true;
    while (lo < hi) {
      const mid = (lo + hi) >> 1, partOf = [];
      s(4, `Try mid = ${mid}. Question: can the array be cut into at most ${plural(k, 'part')} with every sum ≤ ${mid}?`, show(mid, []), base().concat([['mid', mid]]));
      let parts = 1, sum = 0;
      a.forEach((x, i) => {
        const fits = sum + x <= mid, was = sum;
        if (fits) sum += x; else { parts++; sum = x; }
        partOf[i] = parts;
        if (first) s(fits ? 15 : 14, fits ? `${was} + ${x} = ${sum} is within ${mid}, so ${x} joins part ${parts}.` : `${was} + ${x} = ${was + x} is over ${mid}. So ${x} starts part ${parts}, and sum = ${x}.`, show(mid, partOf, i), [['limit', mid], ['parts', parts], ['sum', sum]]);
      });
      s(17, first ? `Each part was filled as full as possible, so ${plural(parts, 'part')} is the fewest for limit ${mid}.` : `The same loop with limit ${mid} needs ${plural(parts, 'part')}.`, show(mid, partOf), [['limit', mid], ['parts', parts]]);
      first = false;
      const ok = parts <= k; tried.push(`${mid}: ${plural(parts, 'part')} ${ok ? '✓' : '✗'}`);
      const ask = { q: `Limit ${mid} needs ${plural(parts, 'part')}, and k is ${k}. What moves?`, right: ok ? 'hi = mid: the limit works, try smaller' : 'lo = mid + 1: the limit is too small', wrong: [ok ? 'lo = mid + 1: the limit is too small' : 'hi = mid: the limit works, try smaller', ok ? 'hi = mid − 1' : 'lo = mid'] };
      if (ok) { hi = mid; s(5, `${parts} ≤ ${k}: limit ${mid} works, and every bigger limit works too. Keep ${mid} and look for a smaller one. hi = ${hi}.`, show(mid, partOf), base(), { ask }); }
      else { lo = mid + 1; s(6, `${parts} > ${k}: too many parts. Every smaller limit needs at least as many, so lo = ${lo}.`, show(mid, partOf), base(), { ask }); }
    }
    const fin = []; { let parts = 1, sum = 0; a.forEach((x, i) => { if (sum + x > lo) { parts++; sum = x; } else sum += x; fin[i] = parts; }); }
    s(8, `lo and hi met at ${lo}. That is the smallest limit that works, so the answer is ${lo}.`, show(lo, fin), [['answer', lo]], { end: true });
    F.res = lo; return F;
  },
});

DSA.problem({
  num: 1011,
  ask: 'Packages on a belt must be shipped in the given order. Each day the ship takes some packages from the front, and their total weight must not pass its capacity. Find the smallest capacity that ships everything within the given number of days.',
  signals: ['They ask for the smallest capacity, speed or size that meets a deadline.', 'A bigger capacity never needs more days, so the answers are "no" up to a point and "yes" after it.'],
  hints: ['For one fixed capacity, how many days does the shipping take? That is easy to count.', 'Load each day from the front until the next package does not fit. Count the days. A bigger capacity never takes longer.', 'Binary search the capacity between the heaviest package and the total weight. If the days needed fit, try a smaller capacity. Otherwise try a bigger one.'],
  idea: 'Days needed never go up when the capacity goes up. So the capacities are a row of "too small" followed by "enough". Binary search finds the first capacity that is enough, and each check is one pass over the packages.',
  steps: ['Set lo to the heaviest package and hi to the total weight.', 'Take cap in the middle.', 'Count days: add packages to the load, and start a new day when the next package does not fit.', 'If the days needed are within the limit, cap is enough: hi = cap.', 'Otherwise cap is too small: lo = cap + 1.', 'When lo meets hi, return it.'],
  cx: 'O(n log S) time, O(1) space. S is the total weight.',
  traps: ['Starting lo at 1. A capacity below the heaviest package can never ship that package, and the count is then wrong.', 'Sorting the packages. They must go in the given order.', 'Starting the day count at 0. The first ship is already day 1.'],
  follow: 'This is the same problem as 410 Split Array Largest Sum: days are parts and the capacity is the largest part sum. 875 Koko uses the same search with a different check.',
  fn: 'shipWithinDays',
  code: [
    'function shipWithinDays(weights, days) {',
    '  let lo = Math.max(...weights), hi = weights.reduce((s, w) => s + w, 0);',
    '  while (lo < hi) {',
    '    const cap = (lo + hi) >> 1;',
    '    let need = 1, load = 0;                       // days needed with this capacity',
    '    for (const w of weights) {',
    '      if (load + w > cap) { need++; load = 0; }   // does not fit: next day, empty ship',
    '      load += w;',
    '    }',
    '    if (need <= days) hi = cap;                   // enough: try a smaller ship',
    '    else lo = cap + 1;                            // too small',
    '  }',
    '  return lo;',
    '}',
  ],
  call: (f, d) => f(d.weights, d.days),
  presets: [{ weights: [3, 2, 2, 4, 1, 4], days: 3 }, { weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 }, { weights: [1, 2, 3, 1, 1], days: 4 }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 7); return { weights: R(n, 1, 9), days: 1 + Math.floor(Math.random() * (n + 1)) }; },
  tests: [[{ weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 }, 15], [{ weights: [3, 2, 2, 4, 1, 4], days: 3 }, 6], [{ weights: [1, 2, 3, 1, 1], days: 4 }, 3], [{ weights: [7], days: 1 }, 7], [{ weights: [2, 5], days: 9 }, 5], [{ weights: [4, 4, 4], days: 1 }, 12]],
  brute: d => bestCut(d.weights, 0, d.days),
  run(d) {
    const w = d.weights, days = d.days, F = [], s = rec(F), tried = [];
    let lo = Math.max(...w), hi = w.reduce((t, x) => t + x, 0);
    // dayOf[i] = the day on which package i is shipped, for the packages loaded so far.
    const show = (cap, dayOf, cur) => {
      const groups = []; dayOf.forEach((p, i) => { (groups[p - 1] = groups[p - 1] || []).push(w[i]); });
      return [B('weights (colour changes with the day)', w, { cls: i => (i === cur ? 'on' : dayOf[i] === undefined ? '' : dayOf[i] % 2 ? 'sel' : 'r2'), ptrs: cur !== undefined ? [{ n: 'w', i: cur, c: 'p1' }] : [] }),
        L(cap === undefined ? 'days' : `days with capacity ${cap}`, groups.map((g, i) => `day ${i + 1}: ${g.join(' + ')} = ${g.reduce((t, x) => t + x, 0)}`)),
        L('capacities tried', tried)];
    };
    const base = () => [['days', days], ['lo', lo], ['hi', hi]];
    s(2, `The ship must hold the heaviest package, ${lo}. With capacity ${hi}, the total, one day is enough. The answer is between them.`, show(undefined, []), base());
    let first = true;
    while (lo < hi) {
      const cap = (lo + hi) >> 1, dayOf = [];
      let need = 1, load = 0;
      s(5, `Try cap = ${cap}, the middle of ${lo} and ${hi}. Start counting: day 1, empty ship.`, show(cap, []), base().concat([['cap', cap], ['need', need], ['load', load]]));
      w.forEach((x, i) => {
        const was = load, full = load + x > cap;
        if (full) { need++; load = 0; }
        load += x; dayOf[i] = need;
        if (first) s(8, full ? `${was} + ${x} = ${was + x} is over ${cap}. Package ${x} waits for day ${need}, so load = ${x}.` : `${was} + ${x} = ${load} fits in ${cap}. Package ${x} goes on day ${need}.`, show(cap, dayOf, i), [['cap', cap], ['need', need], ['load', load]]);
      });
      if (!first) s(8, `The same loading loop with capacity ${cap} ends on day ${need}.`, show(cap, dayOf), [['cap', cap], ['need', need]]);
      first = false;
      const ok = need <= days; tried.push(`${cap}: ${plural(need, 'day')} ${ok ? '✓' : '✗'}`);
      const ask = { q: `Capacity ${cap} needs ${plural(need, 'day')}, and the limit is ${plural(days, 'day')}. What moves?`, right: ok ? 'hi = cap: enough, try a smaller ship' : 'lo = cap + 1: the ship is too small', wrong: [ok ? 'lo = cap + 1: the ship is too small' : 'hi = cap: enough, try a smaller ship', ok ? 'hi = cap − 1' : 'lo = cap'] };
      if (ok) { hi = cap; s(10, `${need} ≤ ${days}: capacity ${cap} is enough, and so is every bigger one. Keep ${cap} and look for a smaller one. hi = ${hi}.`, show(cap, dayOf), base(), { ask }); }
      else { lo = cap + 1; s(11, `${need} > ${days}: capacity ${cap} is too small, and so is every smaller one. lo = ${lo}.`, show(cap, dayOf), base(), { ask }); }
    }
    const fin = []; { let need = 1, load = 0; w.forEach((x, i) => { if (load + x > lo) { need++; load = 0; } load += x; fin[i] = need; }); }
    s(13, `lo and hi met at ${lo}. It is the smallest capacity that ships everything within ${plural(days, 'day')}.`, show(lo, fin), [['answer', lo]], { end: true });
    F.res = lo; return F;
  },
});

DSA.problem({
  num: 153,
  ask: 'A sorted array of different values was rotated: a block from the front was moved to the back. Return the smallest value in O(log n) time.',
  signals: ['Sorted, then rotated, and O(log n) is required.', 'You are not looking for a given value. You are looking for the place where the values drop.'],
  hints: ['In a rotated array the values rise, drop once, and rise again. The smallest value sits right after the drop.', 'Compare the middle value with the last value of the range. If the middle is larger, the drop must be to its right.', 'If nums[mid] > nums[hi], set lo = mid + 1. Otherwise mid to hi is sorted, so set hi = mid. When lo meets hi, it is on the smallest value.'],
  idea: 'If the middle value is larger than the last value, the drop lies between them, so the minimum is right of mid. Otherwise mid to hi is sorted, and nothing right of mid can be the minimum. The range always keeps the minimum inside.',
  steps: ['Set lo = 0 and hi = the last index.', 'Take mid and compare nums[mid] with nums[hi].', 'If nums[mid] is larger, the minimum is right of mid: lo = mid + 1.', 'Otherwise the minimum is at mid or left of it: hi = mid.', 'When lo equals hi, return nums[lo].'],
  cx: 'O(log n) time, O(1) space.',
  traps: ['Comparing with nums[lo] instead of nums[hi]. A range that is fully sorted then sends the search to the wrong side.', 'Writing hi = mid − 1. mid itself may hold the minimum.', 'Using lo ≤ hi as the loop test with hi = mid. The loop then never ends.'],
  follow: 'With repeated values (154), nums[mid] can equal nums[hi] and the side is unknown. Then do hi−− and continue; the worst case becomes O(n).',
  fn: 'findMin',
  code: [
    'function findMin(nums) {',
    '  let lo = 0, hi = nums.length - 1;',
    '  while (lo < hi) {',
    '    const mid = (lo + hi) >> 1;',
    '    if (nums[mid] > nums[hi]) lo = mid + 1;   // the drop is to the right of mid',
    '    else hi = mid;                            // mid..hi is sorted: minimum is mid or left',
    '  }',
    '  return nums[lo];',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [4, 5, 6, 7, 0, 1, 2] }, { nums: [3, 4, 5, 1, 2] }, { nums: [11, 13, 15, 17] }],
  gen: () => { const u = [...new Set(R(1 + Math.floor(Math.random() * 9), 0, 20))].sort((p, q) => p - q), r = Math.floor(Math.random() * u.length); return { nums: u.slice(r).concat(u.slice(0, r)) }; },
  tests: [[{ nums: [3, 4, 5, 1, 2] }, 1], [{ nums: [4, 5, 6, 7, 0, 1, 2] }, 0], [{ nums: [11, 13, 15, 17] }, 11], [{ nums: [1] }, 1], [{ nums: [2, 1] }, 1], [{ nums: [5, 1, 2, 3, 4] }, 1], [{ nums: [2, 3, 1] }, 1], [{ nums: [1, 2] }, 1]],
  brute: d => d.nums.slice().sort((p, q) => p - q)[0],
  run(d) {
    const a = d.nums, F = [], s = rec(F); let lo = 0, hi = a.length - 1;
    const show = (mid, done) => [B('nums (sorted, then rotated)', a, { cls: i => (done && i === lo ? 'hit' : i < lo || i > hi ? 'out' : i === mid ? 'on' : 'sel'), ptrs: [{ n: 'lo', i: lo, c: 'p1' }, { n: 'hi', i: hi, c: 'p2' }].concat(mid !== undefined ? [{ n: 'mid', i: mid, c: 'p3' }] : []) })];
    s(2, a.length === 1 ? 'There is only one value, so the range is already one index wide.' : `The minimum is somewhere from index 0 to ${hi}. The last value of the range, nums[hi], is the guide.`, show(), [['lo', lo], ['hi', hi]]);
    while (lo < hi) {
      const mid = (lo + hi) >> 1, right = a[mid] > a[hi];
      s(4, `mid = ${mid}. Compare nums[mid] = ${a[mid]} with nums[hi] = ${a[hi]}.`, show(mid), [['lo', lo], ['hi', hi], ['mid', mid]]);
      const goR = 'lo = mid + 1: the minimum is right of mid', goL = 'hi = mid: the minimum is at mid or left of it';
      const ask = { q: `nums[mid] = ${a[mid]} and nums[hi] = ${a[hi]}. Which step is correct?`, right: right ? goR : goL, wrong: [right ? goL : goR, right ? 'Return nums[mid]: it is the minimum' : 'Return nums[hi]: it is the minimum'] };
      if (right) { lo = mid + 1; s(5, `${a[mid]} > ${a[hi]}: the values drop somewhere after index ${mid}. The minimum is right of mid, so lo = ${lo}.`, show(mid), [['lo', lo], ['hi', hi]], { ask }); }
      else { const oh = hi; hi = mid; s(6, `${a[mid]} ≤ ${a[oh]}: index ${mid} to ${oh} is sorted, so nothing right of mid is smaller than ${a[mid]}. hi = ${hi}.`, show(mid), [['lo', lo], ['hi', hi]], { ask }); }
    }
    s(8, `lo and hi met at index ${lo}. The minimum is ${a[lo]}.`, show(undefined, true), [['answer', a[lo]]], { end: true });
    F.res = a[lo]; return F;
  },
});

DSA.problem({
  num: 540,
  ask: 'In a sorted array every value appears exactly twice, except one value that appears once. Find that single value in O(log n) time and O(1) space.',
  signals: ['Sorted input, pairs, and a required O(log n). XOR over everything would be O(n).', 'One odd item shifts the pattern of everything after it.'],
  hints: ['Before the single value, at which indexes does each pair start: even or odd? And after it?', 'Before the single value, a pair starts at an even index. After it, every pair is shifted by one and starts at an odd index.', 'Binary search with mid made even. If nums[mid] equals nums[mid + 1], the single value is further right: lo = mid + 2. Otherwise hi = mid.'],
  idea: 'Left of the single value, pairs sit at indexes (0, 1), (2, 3) and so on. The single value shifts every later pair by one. So one look at an even index and its right neighbour tells on which side the single value is.',
  steps: ['Set lo = 0 and hi = the last index.', 'Take mid. If it is odd, subtract 1 so that it is even.', 'If nums[mid] equals nums[mid + 1], the pairs are still in step: lo = mid + 2.', 'Otherwise the single value is at mid or left of it: hi = mid.', 'When lo equals hi, return nums[lo].'],
  cx: 'O(log n) time, O(1) space.',
  traps: ['Not making mid even. Then the same comparison means opposite things for even and odd mid.', 'Writing lo = mid + 1 after a matching pair. lo must stay even, so skip the whole pair.', 'Using lo ≤ hi as the loop test. Then nums[mid + 1] can be read outside the array, and the loop never ends.'],
  follow: 'A short form compares nums[mid] with nums[mid ^ 1], which is the pair partner of mid. If asked about unsorted input, XOR of all values gives the answer in O(n).',
  fn: 'singleNonDuplicate',
  code: [
    'function singleNonDuplicate(nums) {',
    '  let lo = 0, hi = nums.length - 1;',
    '  while (lo < hi) {',
    '    let mid = (lo + hi) >> 1;',
    '    if (mid % 2 === 1) mid--;                        // make mid even: a pair starts here',
    '    if (nums[mid] === nums[mid + 1]) lo = mid + 2;   // pairs still in step: single is right',
    '    else hi = mid;                                   // out of step: single is mid or left',
    '  }',
    '  return nums[lo];',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 1, 2, 3, 3, 4, 4, 8, 8] }, { nums: [3, 3, 7, 7, 10, 11, 11] }, { nums: [5] }],
  gen: () => { const pairs = Math.floor(Math.random() * 5), u = [...new Set(R(12, 1, 30))].sort((p, q) => p - q).slice(0, pairs + 1), one = Math.floor(Math.random() * u.length); return { nums: u.flatMap((v, i) => (i === one ? [v] : [v, v])) }; },
  tests: [[{ nums: [1, 1, 2, 3, 3, 4, 4, 8, 8] }, 2], [{ nums: [3, 3, 7, 7, 10, 11, 11] }, 10], [{ nums: [5] }, 5], [{ nums: [1, 2, 2] }, 1], [{ nums: [1, 1, 2] }, 2], [{ nums: [0, 0, 4, 4, 6] }, 6], [{ nums: [1, 1, 2, 2, 3, 4, 4] }, 3]],
  brute: d => d.nums.find(v => d.nums.filter(x => x === v).length === 1),
  run(d) {
    const a = d.nums, F = [], s = rec(F); let lo = 0, hi = a.length - 1;
    const show = (mid, done) => [A('nums', a, { cls: i => (done && i === lo ? 'hit' : i < lo || i > hi ? 'out' : i === mid ? 'on' : i === mid + 1 ? 'r2' : ''), ptrs: [{ n: 'lo', i: lo, c: 'p1' }, { n: 'hi', i: hi, c: 'p2' }].concat(mid !== undefined ? [{ n: 'mid', i: mid, c: 'p3' }] : []) })];
    s(2, a.length === 1 ? 'There is only one value, so it is the single one.' : `The single value is somewhere from index 0 to ${hi}. Before it, every pair starts at an even index.`, show(), [['lo', lo], ['hi', hi]]);
    while (lo < hi) {
      const raw = (lo + hi) >> 1, mid = raw % 2 === 1 ? raw - 1 : raw, pair = a[mid] === a[mid + 1];
      s(5, raw === mid ? `mid = ${mid}. It is already even, so a pair should start here.` : `The middle is ${raw}, which is odd. Step back to mid = ${mid}, an even index where a pair should start.`, show(mid), [['lo', lo], ['hi', hi], ['mid', mid]]);
      const goR = 'lo = mid + 2: the single value is right of this pair', goL = 'hi = mid: the single value is at mid or left of it';
      const ask = { q: `nums[${mid}] = ${a[mid]} and nums[${mid + 1}] = ${a[mid + 1]}, and ${mid} is even. Which step is correct?`, right: pair ? goR : goL, wrong: [pair ? goL : goR, pair ? 'hi = mid − 1: the single value is left of mid' : 'lo = mid + 1: the single value is right of mid'] };
      if (pair) { lo = mid + 2; s(6, `nums[${mid}] and nums[${mid + 1}] are both ${a[mid]}. Pairs are still in step up to here, so the single value is further right. lo = ${lo}.`, show(mid), [['lo', lo], ['hi', hi]], { ask }); }
      else { hi = mid; s(7, `${a[mid]} is not ${a[mid + 1]}: the pairs are out of step at index ${mid}. The single value is here or to the left. hi = ${hi}.`, show(mid), [['lo', lo], ['hi', hi]], { ask }); }
    }
    s(9, `lo and hi met at index ${lo}. The single value is ${a[lo]}.`, show(undefined, true), [['answer', a[lo]]], { end: true });
    F.res = a[lo]; return F;
  },
});
})();
