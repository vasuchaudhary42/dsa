// Two pointers, part 3: a read pointer and a write pointer that move the same way.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tp-3.js
(() => {
// The array with a write pointer w and a read pointer r. Cells before w are kept (green),
// cells between w and r get the class `mid`, the cell at r is the current one.
const win = (a, w, r, mid) => A('nums', a, { cls: x => (x < w ? 'hit' : x === r ? 'on' : x < r ? mid : ''), ptrs: [{ n: 'w', i: w, c: 'p2' }, { n: 'r', i: r, c: 'p1' }].filter(p => p.i >= 0 && p.i < a.length) });
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : ['Nothing moves']; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sortedArr = (n, lo, hi) => R(n, lo, hi).sort((x, y) => x - y);

DSA.problem({
  num: 26,
  ask: 'A sorted array has repeated values. Keep one copy of each value at the front of the same array, in the same order. Return how many values you kept.',
  signals: ['The array is sorted, so equal values sit next to each other.', 'The result must be packed at the front of the same array, with no second array.'],
  hints: ['In a sorted array, where are all the copies of one value? What does that tell you about finding a new value?', 'A value is new exactly when it differs from the value you kept last. You need one place to read from and one place to write to.', 'Let r read every value. Let w be the next free place at the front. When nums[r] differs from nums[w − 1], copy it to nums[w] and move w.'],
  idea: 'The part before w always holds each value seen so far once, in sorted order. Copies are neighbours, so a value is new exactly when it differs from the last kept one. w never passes r, so no unread value is overwritten.',
  steps: ['Keep the first value. Set w = 1.', 'Let r go from index 1 to the end.', 'If nums[r] differs from nums[w − 1], write it at nums[w] and add 1 to w.', 'Otherwise it is a copy, so do nothing.', 'Return w.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Comparing nums[r] with nums[r − 1] works here, but it breaks in the "at most twice" version. Compare with the kept part.', 'Returning w − 1 or the last index. w is already the count of kept values.', 'The judge returns only the count and then reads the first w places of nums. This page returns those places as a list.'],
  follow: 'Next they ask to allow each value twice (80). Only the comparison changes: look two places back in the kept part.',
  fn: 'removeDuplicates',
  code: [
    'function removeDuplicates(nums) {',
    '  let w = 1;                            // next place to write; nums[0] is kept',
    '  for (let r = 1; r < nums.length; r++) {',
    '    if (nums[r] !== nums[w - 1]) {      // differs from the value kept last',
    '      nums[w] = nums[r];',
    '      w++;',
    '    }',
    '  }',
    '  return w;',
    '}',
  ],
  call: (f, d) => { const a = d.nums.slice(), k = f(a); return a.slice(0, k); },
  presets: [{ nums: [0, 0, 1, 1, 1, 2, 2, 3] }, { nums: [1, 1, 2] }, { nums: [4, 5, 6] }],
  gen: () => ({ nums: sortedArr(1 + Math.floor(Math.random() * 8), 0, 4) }),
  tests: [[{ nums: [1, 1, 2] }, [1, 2]], [{ nums: [0, 0, 1, 1, 1, 2, 2, 3, 3, 4] }, [0, 1, 2, 3, 4]], [{ nums: [7] }, [7]], [{ nums: [2, 2, 2] }, [2]], [{ nums: [-3, -1, -1, 0] }, [-3, -1, 0]]],
  brute: d => [...new Set(d.nums)],
  run(d) {
    const a = d.nums.slice(), n = a.length, F = [], s = rec(F); let w = 1;
    s(2, `The first value, ${a[0]}, is always kept. w = 1 is the next place to write.`, [win(a, w, 0, 'out')], [['w', w]]);
    for (let r = 1; r < n; r++) {
      const isNew = a[r] !== a[w - 1];
      const ask = r <= 5 ? { ask: { q: `nums[${r}] is ${a[r]}. The value kept last is ${a[w - 1]}. What happens?`, right: isNew ? 'It is new: copy it to index w' : 'It is a copy: skip it', wrong: [isNew ? 'It is a copy: skip it' : 'It is new: copy it to index w'] } } : {};
      if (isNew) {
        s(4, `nums[${r}] = ${a[r]} differs from nums[${w - 1}] = ${a[w - 1]}, the value kept last. So ${a[r]} is a new value.`, [win(a, w, r, 'out')], [['r', r], ['w', w]], ask);
        a[w] = a[r]; w++;
        s(6, `Wrote ${a[w - 1]} at index ${w - 1}${w - 1 === r ? ', the place it was already in' : ''}. w moves to ${w}.`, [win(a, w, r, 'out')], [['r', r], ['w', w]]);
      } else s(4, `nums[${r}] = ${a[r]} equals nums[${w - 1}] = ${a[w - 1]}, the value kept last. It is a copy, so skip it.`, [win(a, w, r, 'out')], [['r', r], ['w', w]], ask);
    }
    s(9, `Return w = ${w}. The first ${w === 1 ? 'place holds' : w + ' places hold'} each value once: [${a.slice(0, w).join(', ')}].`, [win(a, w, n, 'out'), L('kept', a.slice(0, w))], [['w', w]], { end: true });
    F.res = a.slice(0, w); return F;
  },
});

DSA.problem({
  num: 27,
  ask: 'Remove every copy of the value val from an array, inside the same array. Pack the values that stay at the front and return how many there are.',
  signals: ['Some values must be dropped and the rest packed at the front of the same array.', 'What lies after the kept part does not matter.'],
  hints: ['If you were allowed a second array, you would copy over every value that stays. Where could those copies go in the same array?', 'The kept values can go to the front. You never write more values than you have read, so nothing unread is lost.', 'Let r read every value and let w start at 0. When nums[r] is not val, copy it to nums[w] and move w. Return w.'],
  idea: 'The part before w holds exactly the values read so far that are not val, in their order. Each step either adds one value to that part or skips a copy of val. w is never ahead of r, so every write lands on a place already read.',
  steps: ['Set w = 0.', 'Let r go over every index.', 'If nums[r] is not val, write it at nums[w] and add 1 to w.', 'If it is val, do nothing.', 'Return w.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Deleting with splice inside the loop. Each delete shifts the rest, so the loop skips values and the time becomes O(n²).', 'Moving w for every value, also for val. Then w is only a second copy of r.', 'The judge returns only the count and accepts the kept values in any order. This page returns the first w places as a list.'],
  follow: 'If val is rare, they may ask for fewer writes. Swap each val with the last value and shrink the array from the right; the order changes.',
  fn: 'removeElement',
  code: [
    'function removeElement(nums, val) {',
    '  let w = 0;                            // next place to write',
    '  for (let r = 0; r < nums.length; r++) {',
    '    if (nums[r] !== val) {              // this value stays',
    '      nums[w] = nums[r];',
    '      w++;',
    '    }',
    '  }',
    '  return w;',
    '}',
  ],
  call: (f, d) => { const a = d.nums.slice(), k = f(a, d.val); return a.slice(0, k); },
  presets: [{ nums: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 }, { nums: [3, 2, 2, 3], val: 3 }, { nums: [5, 5], val: 5 }],
  gen: () => ({ nums: R(Math.floor(Math.random() * 9), 0, 3), val: Math.floor(Math.random() * 4) }),
  tests: [[{ nums: [3, 2, 2, 3], val: 3 }, [2, 2]], [{ nums: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 }, [0, 1, 3, 0, 4]], [{ nums: [], val: 1 }, []], [{ nums: [1], val: 1 }, []], [{ nums: [4, 5], val: 9 }, [4, 5]]],
  brute: d => d.nums.filter(x => x !== d.val),
  run(d) {
    const a = d.nums.slice(), n = a.length, val = d.val, F = [], s = rec(F); let w = 0;
    s(2, `w = 0 is the next place to write. Every value that is not ${val} will be copied to the front.`, [win(a, w, -1, 'out')], [['val', val], ['w', w]]);
    for (let r = 0; r < n; r++) {
      const stay = a[r] !== val;
      const ask = r <= 5 ? { ask: { q: `nums[${r}] is ${a[r]} and val is ${val}. What happens?`, right: stay ? 'Copy it to index w, then move w' : 'Skip it, w stays', wrong: [stay ? 'Skip it, w stays' : 'Copy it to index w, then move w'] } } : {};
      if (stay) {
        s(4, `nums[${r}] = ${a[r]} is not ${val}, so it stays.`, [win(a, w, r, 'out')], [['val', val], ['r', r], ['w', w]], ask);
        a[w] = a[r]; w++;
        s(6, `Wrote ${a[w - 1]} at index ${w - 1}${w - 1 === r ? ', the place it was already in' : ''}. w moves to ${w}.`, [win(a, w, r, 'out')], [['val', val], ['r', r], ['w', w]]);
      } else s(4, `nums[${r}] = ${a[r]} is val. Skip it. w stays at ${w}, so the next value that stays is written there.`, [win(a, w, r, 'out')], [['val', val], ['r', r], ['w', w]], ask);
    }
    s(9, w ? `Return w = ${w}. The first ${w === 1 ? 'place holds the one value that stays' : w + ' places hold the values that stay'}: [${a.slice(0, w).join(', ')}].` : `Return w = 0. No value other than ${val} was found.`, [win(a, w, n, 'out'), L('kept', a.slice(0, w))], [['w', w]], { end: true });
    F.res = a.slice(0, w); return F;
  },
});

DSA.problem({
  num: 75,
  ask: 'An array holds only the values 0, 1 and 2. Sort it inside the same array, in one pass, without calling a sort function.',
  signals: ['Only three different values exist, so the sorted array is three blocks.', 'They ask for one pass and no extra space.'],
  hints: ['The sorted array is a block of 0s, then 1s, then 2s. Where does a 0 belong, and where does a 2 belong?', 'Keep a border for the end of the 0 block and a border for the start of the 2 block. A third pointer reads the unknown values between them.', 'Read nums[mid]. A 0 is swapped to low, and both low and mid move. A 1 only moves mid. A 2 is swapped to high and high moves left, but mid stays.'],
  idea: 'Four zones are kept true all the time: 0s before low, 1s from low to mid − 1, unknown values from mid to high, 2s after high. Each step makes the unknown zone one smaller. When it is empty, the array is sorted.',
  steps: ['Set low = 0, mid = 0 and high = the last index.', 'While mid ≤ high, look at nums[mid].', 'If it is 0: swap it with nums[low], then move low and mid right.', 'If it is 1: move mid right.', 'If it is 2: swap it with nums[high] and move high left. Do not move mid.'],
  cx: 'O(n) time in one pass, O(1) extra space.',
  traps: ['Moving mid after a swap with high. The value that came from the right has not been checked yet.', 'Looping while mid < high. The value at high is still unknown, so the test must be mid ≤ high.', 'Thinking the swap with low also needs a second look. The value that comes back from low is always a 1, or mid and low are the same place.'],
  follow: 'The easier answer counts the 0s, 1s and 2s and writes them back in two passes. Say it first, then give this one-pass version, known as the Dutch national flag.',
  fn: 'sortColors',
  code: [
    'function sortColors(nums) {',
    '  let low = 0, mid = 0, high = nums.length - 1;',
    '  while (mid <= high) {                 // mid..high is still unknown',
    '    if (nums[mid] === 0) {',
    '      [nums[low], nums[mid]] = [nums[mid], nums[low]];',
    '      low++; mid++;',
    '    } else if (nums[mid] === 1) {',
    '      mid++;',
    '    } else {',
    '      [nums[mid], nums[high]] = [nums[high], nums[mid]];',
    '      high--;                           // mid stays: the new value is unchecked',
    '    }',
    '  }',
    '  return nums;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [2, 0, 2, 1, 1, 0] }, { nums: [2, 0, 1] }, { nums: [1, 2, 0, 0, 2, 1, 0] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 8), 0, 2) }),
  tests: [[{ nums: [2, 0, 2, 1, 1, 0] }, [0, 0, 1, 1, 2, 2]], [{ nums: [2, 0, 1] }, [0, 1, 2]], [{ nums: [0] }, [0]], [{ nums: [2, 2, 1] }, [1, 2, 2]], [{ nums: [1, 0] }, [0, 1]], [{ nums: [1, 1] }, [1, 1]], [{ nums: [2, 1, 2, 0] }, [0, 1, 2, 2]]],
  brute: d => { const c = [0, 0, 0]; d.nums.forEach(x => c[x]++); return [].concat(Array(c[0]).fill(0), Array(c[1]).fill(1), Array(c[2]).fill(2)); },
  run(d) {
    const a = d.nums.slice(), n = a.length, F = [], s = rec(F); let low = 0, mid = 0, high = n - 1;
    const show = () => [A('nums', a, { cls: x => (x < low ? 'hit' : x > high ? 'r2' : x < mid ? 'sel' : x === mid ? 'on' : ''), ptrs: [{ n: 'low', i: low, c: 'p2' }, { n: 'mid', i: mid, c: 'p1' }, { n: 'high', i: high, c: 'p3' }].filter(p => p.i >= 0 && p.i < n) }), L('zones', [`0s: ${low}`, `1s: ${mid - low}`, `unknown: ${high - mid + 1}`, `2s: ${n - 1 - high}`])];
    const vars = () => [['low', low], ['mid', mid], ['high', high]];
    const opts = ['Swap with low, then move low and mid', 'Only move mid', 'Swap with high, then move high only'];
    s(2, `Every value is unknown at the start. 0s will go before low, 2s after high. mid reads the unknown values.`, show(), vars());
    let step = 0;
    while (mid <= high) {
      const v = a[mid], ask = step++ < 6 ? { ask: { q: `nums[mid] = nums[${mid}] is ${v}. What happens?`, right: opts[v], wrong: opts.filter((_, k) => k !== v) } } : {};
      if (v === 0) {
        const other = a[low], at = mid, to = low;
        [a[low], a[mid]] = [a[mid], a[low]]; low++; mid++;
        s(6, at === to ? `nums[${at}] is 0 and already sits at low. It joins the 0 block. low and mid both move right.` : `nums[${at}] is 0. Swap it with the ${other} at low = ${to}. That ${other} was checked before, so low and mid both move right.`, show(), vars(), ask);
      } else if (v === 1) {
        mid++;
        s(8, `nums[${mid - 1}] is 1. It is already in the middle zone, so only mid moves right.`, show(), vars(), ask);
      } else {
        const other = a[high], at = high;
        [a[mid], a[high]] = [a[high], a[mid]]; high--;
        s(11, mid === at ? `nums[${mid}] is 2 and already sits at high. It joins the 2 block and high moves left.` : `nums[${mid}] is 2. Swap it with the ${other} at high = ${at}, then high moves left. mid stays: that ${other} is not checked yet.`, show(), vars(), ask);
      }
    }
    s(14, `mid passed high, so no unknown value is left. Sorted: [${a.join(', ')}].`, show(), vars(), { end: true });
    F.res = a; return F;
  },
});

DSA.problem({
  num: 80,
  ask: 'A sorted array has repeated values. Keep at most two copies of each value at the front of the same array, in the same order. Return how many values you kept.',
  signals: ['Sorted input, a limit on copies of each value, and the result in the same array.', 'It is the "remove duplicates" problem with the limit raised from one to two.'],
  hints: ['With a limit of one copy, you compare with the value kept last. Which kept value should you look at when two copies are allowed?', 'The kept part is sorted. If the value two places before the write place equals the new value, two copies are already kept.', 'Let r read every value and let w start at 0. Keep nums[r] when w < 2 or when nums[r] differs from nums[w − 2]. Copy it to nums[w] and move w.'],
  idea: 'The kept part is sorted, so equal values in it are neighbours. If nums[w − 2] equals the new value, then nums[w − 1] equals it too, and a third copy must be dropped. If it differs, at most one copy is kept so far.',
  steps: ['Set w = 0.', 'Let r go over every index.', 'If w < 2, or nums[r] differs from nums[w − 2], write nums[r] at nums[w] and add 1 to w.', 'Otherwise two copies are already kept, so skip it.', 'Return w.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Comparing with nums[r − 2] instead of nums[w − 2]. Places behind r may already be overwritten, so the test reads the wrong value.', 'Keeping a separate counter per value. It works, but one comparison with the kept part is enough.', 'The judge returns only the count and then reads the first w places of nums. This page returns those places as a list.'],
  follow: 'For "at most k copies", replace 2 with k: keep nums[r] when w < k or when it differs from nums[w − k].',
  fn: 'removeDuplicates',
  code: [
    'function removeDuplicates(nums) {',
    '  let w = 0;                            // next place to write',
    '  for (let r = 0; r < nums.length; r++) {',
    '    if (w < 2 || nums[r] !== nums[w - 2]) {   // fewer than two copies kept',
    '      nums[w] = nums[r];',
    '      w++;',
    '    }',
    '  }',
    '  return w;',
    '}',
  ],
  call: (f, d) => { const a = d.nums.slice(), k = f(a); return a.slice(0, k); },
  presets: [{ nums: [1, 1, 1, 2, 2, 3] }, { nums: [0, 0, 1, 1, 1, 1, 2, 3, 3] }, { nums: [5, 5, 5, 5] }],
  gen: () => ({ nums: sortedArr(1 + Math.floor(Math.random() * 9), 0, 3) }),
  tests: [[{ nums: [1, 1, 1, 2, 2, 3] }, [1, 1, 2, 2, 3]], [{ nums: [0, 0, 1, 1, 1, 1, 2, 3, 3] }, [0, 0, 1, 1, 2, 3, 3]], [{ nums: [4] }, [4]], [{ nums: [2, 2] }, [2, 2]], [{ nums: [6, 6, 6, 6] }, [6, 6]], [{ nums: [-2, -2, -2, 0, 0, 0, 0] }, [-2, -2, 0, 0]], [{ nums: [1, 2, 3] }, [1, 2, 3]]],
  // Independent: count the copies of each value, then write each value at most twice.
  brute: d => { const cnt = new Map(); d.nums.forEach(x => cnt.set(x, (cnt.get(x) || 0) + 1)); const out = []; [...cnt.keys()].sort((x, y) => x - y).forEach(x => { for (let k = 0; k < Math.min(2, cnt.get(x)); k++) out.push(x); }); return out; },
  run(d) {
    const a = d.nums.slice(), n = a.length, F = [], s = rec(F); let w = 0;
    s(2, 'w = 0 is the next place to write. The part before w will hold at most two copies of each value.', [win(a, w, -1, 'out')], [['w', w]]);
    for (let r = 0; r < n; r++) {
      const keep = w < 2 || a[r] !== a[w - 2];
      const ask = r >= 2 && r <= 7 ? { ask: { q: `nums[${r}] is ${a[r]}. ${w < 2 ? 'Fewer than two values are kept' : 'Two places before w is the value ' + a[w - 2]}. What happens?`, right: keep ? 'Keep it: copy to index w' : 'Skip it: two copies are kept', wrong: [keep ? 'Skip it: two copies are kept' : 'Keep it: copy to index w'] } } : {};
      if (keep) {
        s(4, w < 2 ? `w is ${w}, so fewer than two values are kept. nums[${r}] = ${a[r]} cannot be a third copy. Keep it.` : `nums[${r}] = ${a[r]} differs from nums[w − 2] = nums[${w - 2}] = ${a[w - 2]}. At most one ${a[r]} is kept, so keep this one.`, [win(a, w, r, 'out')], [['r', r], ['w', w]], ask);
        a[w] = a[r]; w++;
        s(6, `Wrote ${a[w - 1]} at index ${w - 1}${w - 1 === r ? ', the place it was already in' : ''}. w moves to ${w}.`, [win(a, w, r, 'out')], [['r', r], ['w', w]]);
      } else s(4, `nums[${r}] = ${a[r]} equals nums[w − 2] = nums[${w - 2}] = ${a[w - 2]}. Two copies of ${a[r]} are already kept, so skip it.`, [win(a, w, r, 'out')], [['r', r], ['w', w]], ask);
    }
    s(9, `Return w = ${w}. The first ${w === 1 ? 'place holds' : w + ' places hold'} [${a.slice(0, w).join(', ')}].`, [win(a, w, n, 'out'), L('kept', a.slice(0, w))], [['w', w]], { end: true });
    F.res = a.slice(0, w); return F;
  },
});

DSA.problem({
  num: 283,
  ask: 'Move every 0 of an array to the end. The other values keep their order. Change the array itself; do not make a copy.',
  signals: ['One kind of value goes to the end while the rest keep their order.', 'It must happen in place, so the kept values are packed at the front.'],
  hints: ['Forget the zeroes for a moment. Where should the first value that is not zero end up? And the second one?', 'The values that are not zero go to places 0, 1, 2 and so on, in the order you meet them. Keep a pointer on the next such place.', 'Let r read every value and let w start at 0. When nums[r] is not zero, swap nums[w] with nums[r] and move w. The swap carries a zero to the right.'],
  idea: 'Before w are the non-zero values read so far, in their order. From w to just before r there are only zeroes. Swapping a new non-zero value with nums[w] adds it to the front part and pushes one zero to the right end of the zero block.',
  steps: ['Set w = 0.', 'Let r go over every index.', 'If nums[r] is not 0, swap nums[w] and nums[r], then add 1 to w.', 'If it is 0, do nothing.', 'When r reaches the end, all zeroes are behind the other values.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Swapping each zero with the last value. The zeroes reach the end, but the order of the other values is lost.', 'Copying instead of swapping and forgetting the second loop that fills the tail with zeroes.', 'Removing zeroes with splice and pushing them at the end. Each splice shifts the array, so the time becomes O(n²).'],
  follow: 'They may ask for the fewest writes. Then copy non-zero values forward only when w and r differ, and fill the tail with zeroes in a second loop.',
  fn: 'moveZeroes',
  code: [
    'function moveZeroes(nums) {',
    '  let w = 0;                            // where the next non-zero value goes',
    '  for (let r = 0; r < nums.length; r++) {',
    '    if (nums[r] !== 0) {',
    '      [nums[w], nums[r]] = [nums[r], nums[w]];   // a zero moves right',
    '      w++;',
    '    }',
    '  }',
    '  return nums;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [0, 1, 0, 3, 12] }, { nums: [4, 0, 0, 2, 5, 0] }, { nums: [1, 2] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 8), 0, 9).map(x => (x < 4 ? 0 : x - 3)) }),
  tests: [[{ nums: [0, 1, 0, 3, 12] }, [1, 3, 12, 0, 0]], [{ nums: [0] }, [0]], [{ nums: [1] }, [1]], [{ nums: [0, 0, 1] }, [1, 0, 0]], [{ nums: [2, 1] }, [2, 1]], [{ nums: [-1, 0, 0, 3] }, [-1, 3, 0, 0]]],
  brute: d => d.nums.filter(x => x !== 0).concat(d.nums.filter(x => x === 0)),
  run(d) {
    const a = d.nums.slice(), n = a.length, F = [], s = rec(F); let w = 0;
    s(2, 'w = 0 is where the next non-zero value goes. Between w and r there will be only zeroes.', [win(a, w, -1, 'r2')], [['w', w]]);
    for (let r = 0; r < n; r++) {
      const right = a[r] === 0 ? 'Nothing: w stays where it is' : w === r ? 'It stays in place, w moves' : `Swap it with the 0 at index ${w}`;
      const ask = r <= 5 ? { ask: { q: `nums[${r}] is ${a[r]} and w is ${w}. What happens?`, right, wrong: others(right, ['Nothing: w stays where it is', a[r] === 0 || w === r ? 'Swap it with the last value' : 'It stays in place, w moves']) } } : {};
      if (a[r] !== 0) {
        s(4, `nums[${r}] = ${a[r]} is not 0. It belongs at index w = ${w}.`, [win(a, w, r, 'r2')], [['r', r], ['w', w]], ask);
        const v = a[r]; [a[w], a[r]] = [a[r], a[w]]; w++;
        s(6, w - 1 === r ? `w and r are the same place, so the swap changes nothing. w moves to ${w}.` : `Swapped: ${v} is now at index ${w - 1} and a 0 is at index ${r}. w moves to ${w}.`, [win(a, w, r, 'r2')], [['r', r], ['w', w]]);
      } else s(4, `nums[${r}] is 0. Do nothing. w stays at ${w}, on the first zero of the block.`, [win(a, w, r, 'r2')], [['r', r], ['w', w]], ask);
    }
    s(9, `Done: [${a.join(', ')}]. ${w === 0 ? 'Every value is 0, so nothing moved' : (w === 1 ? 'The one non-zero value is at the front' : 'The ' + w + ' non-zero values kept their order') + ', and ' + (n - w === 1 ? 'the zero is at the end' : n - w ? 'the ' + (n - w) + ' zeroes are at the end' : 'there were no zeroes')}.`, [win(a, w, n, 'r2')], [['w', w]], { end: true });
    F.res = a; return F;
  },
});

DSA.problem({
  num: 287,
  ask: 'An array of n + 1 numbers holds only values from 1 to n, so one value appears more than once. Find that value without changing the array and without extra memory.',
  signals: ['n + 1 values in the range 1 to n: every value is also a valid index.', 'The array may not be changed and no extra space is allowed, so sorting, marking and sets are out.'],
  hints: ['Every value is a valid index. What do you get if you read each value as "go to this index next"?', 'Starting at index 0 you walk a chain of indexes that must run into a loop. Two different indexes hold the repeated value, so two links enter one place.', 'That place is where the loop begins. Find it as in a linked list: slow and fast pointers until they meet, then one pointer back at index 0 and both one step at a time.'],
  idea: 'Read nums[i] as a link from index i to index nums[i]. No value is 0, so index 0 lies outside every loop and the walk from it must enter one. The entrance has two links coming in, so its index is the repeated value. Floyd’s method finds the entrance.',
  steps: ['Start at index 0: slow takes one step, fast takes two.', 'Move slow one step and fast two steps until they stand on the same index.', 'Put slow back on index 0.', 'Move both one step at a time until they meet again.', 'That index is the repeated value.'],
  cx: 'O(n) time, O(1) extra space. The array is not changed.',
  traps: ['Starting both pointers equal and testing slow !== fast first: the loop never runs. Take the first steps before the test.', 'Stopping at the first meeting. That index is only somewhere inside the loop, not always the answer.', 'Moving fast two steps in the second phase as well. There both pointers move one step.'],
  follow: 'A second answer is binary search on the value: count how many numbers are ≤ mid. If the count is above mid, the repeated value is ≤ mid. It needs O(n log n) time.',
  fn: 'findDuplicate',
  code: [
    'function findDuplicate(nums) {',
    '  let slow = nums[0], fast = nums[nums[0]];   // one step and two steps from index 0',
    '  while (slow !== fast) {                     // phase 1: meet inside the loop',
    '    slow = nums[slow];',
    '    fast = nums[nums[fast]];',
    '  }',
    '  slow = 0;                                   // phase 2: one pointer restarts',
    '  while (slow !== fast) {',
    '    slow = nums[slow];',
    '    fast = nums[fast];',
    '  }',
    '  return slow;                                // the entrance of the loop',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 3, 4, 2, 2] }, { nums: [3, 1, 3, 4, 2] }, { nums: [2, 5, 1, 1, 4, 3] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 6), dup = 1 + Math.floor(Math.random() * n), copies = 2 + Math.floor(Math.random() * Math.min(2, n)); const rest = shuffle(Array.from({ length: n }, (_, i) => i + 1).filter(x => x !== dup)).slice(0, Math.max(0, n + 1 - copies)); const nums = rest.slice(); while (nums.length < n + 1) nums.push(dup); return { nums: shuffle(nums) }; },
  tests: [[{ nums: [1, 3, 4, 2, 2] }, 2], [{ nums: [3, 1, 3, 4, 2] }, 3], [{ nums: [1, 1] }, 1], [{ nums: [3, 3, 3, 3, 3] }, 3], [{ nums: [2, 2, 2] }, 2], [{ nums: [1, 2, 3, 4, 4] }, 4]],
  brute: d => { const b = d.nums.slice().sort((x, y) => x - y); for (let i = 1; i < b.length; i++) if (b[i] === b[i - 1]) return b[i]; return -1; },
  run(d) {
    const a = d.nums, F = [], s = rec(F);
    // The chain of indexes from index 0, up to the first index that is reached a second time.
    const path = [0], seen = new Set(); let p = 0; while (!seen.has(p)) { seen.add(p); p = a[p]; path.push(p); }
    const chain = path.map((x, k) => (k === path.length - 1 ? x + ' again' : String(x)));
    let slow = a[0], fast = a[a[0]];
    const show = () => [A('nums (value = next index)', a, { cls: x => (x === slow && x === fast ? 'hit' : x === slow ? 'on' : x === fast ? 'r2' : ''), ptrs: [{ n: 'slow', i: slow, c: 'p1' }, { n: 'fast', i: fast, c: 'p2' }] }), L('walk from index 0', chain)];
    const vars = () => [['slow', slow], ['fast', fast]];
    s(2, `Read each value as "go to that index". From index 0, slow takes one step to ${slow}. fast takes two steps, 0 → ${a[0]} → ${fast}.`, show(), vars());
    let first = true;
    while (slow !== fast) {
      const ps = slow, pf = fast, ask = first ? { ask: { q: `slow is on index ${ps} and fast is on index ${pf}. Where is fast after its two steps?`, right: `Index ${a[a[pf]]}`, wrong: others(`Index ${a[a[pf]]}`, [`Index ${a[pf]}`, `Index ${a[ps]}`, `Index ${pf}`, 'Index 0']) } } : {};
      first = false;
      slow = a[slow]; fast = a[a[fast]];
      s(5, `slow: ${ps} → ${slow}. fast: ${pf} → ${a[pf]} → ${fast}.${slow === fast ? ' They are on the same index, so both are inside the loop.' : ' Not the same index yet.'}`, show(), vars(), ask);
    }
    const meet = fast;
    slow = 0;
    s(7, `They met on index ${meet}. Put slow back on index 0. The same number of single steps takes both pointers to the entrance of the loop.`, show(), vars(), { ask: { q: `Both pointers stand on index ${meet}. What is the next move?`, right: 'slow goes back to index 0', wrong: ['Stop: they always meet on the answer', 'Both go back to index 0'] } });
    while (slow !== fast) {
      const ps = slow, pf = fast;
      slow = a[slow]; fast = a[fast];
      s(10, `One step each. slow: ${ps} → ${slow}. fast: ${pf} → ${fast}.${slow === fast ? ` Two different indexes, ${ps} and ${pf}, both lead to ${slow}.` : ' Not the same index yet.'}`, show(), vars());
    }
    const at = a.map((v, i) => (v === slow ? i : -1)).filter(i => i >= 0);
    s(12, `Return ${slow}. The value ${slow} is stored at indexes ${at.join(', ')}, so ${at.length} links enter index ${slow}.`, [A('nums (value = next index)', a, { cls: x => (a[x] === slow ? 'hit' : '') }), L('walk from index 0', chain)], [['answer', slow]], { end: true });
    F.res = slow; return F;
  },
});
})();
