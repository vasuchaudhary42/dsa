// Heaps and priority queues, part 1: a heap of size k, two heaps for the median, merging k sorted lists.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/heap-1.js
(() => {
// The same heap as the tested Heap template, kept here so the animation pops in the same order as the code.
const miniHeap = (cmp = (x, y) => x - y) => {
  const a = [];
  return {
    a,
    get size() { return a.length; },
    peek: () => a[0],
    push(x) { a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (cmp(a[i], a[p]) >= 0) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } },
    pop() { const top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && cmp(a[l], a[m]) < 0) m = l; if (r < a.length && cmp(a[r], a[m]) < 0) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return top; },
    sorted: () => a.slice().sort(cmp),
  };
};
// 1-based number of the first code line that contains `part`. 0 (which the check rejects) if there is none.
const lineOf = (code, part) => code.findIndex(l => l.includes(part)) + 1;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const rnd = n => Math.floor(Math.random() * n);
const byNum = (x, y) => x - y;
// A number for a note: a real minus sign, and brackets when it is squared.
const num = v => (v < 0 ? '−' + -v : String(v));
const sq = v => (v < 0 ? `(${num(v)})²` : `${v}²`);
// Wrong answers for a Predict question: all different, none equal to the right one, never empty.
const others = (right, list, spare) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : [spare]; };

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 215, anim: 'qsel',
  ask: 'Return the k-th largest value of an unsorted array. Equal values count separately: it is the value at place k when the array is sorted from large to small.',
  signals: ['Only one place of the sorted order is needed, not the whole order.', 'The words "k-th largest" or "top k" with no need for the other values in order.'],
  hints: ['Sorting gives the answer in O(n log n). Which part of that work is wasted?', 'In sorted order the answer sits at index n − k. One partition step puts one pivot at its final index.', 'Partition around a pivot. If the pivot lands on index n − k, return it. Otherwise repeat only on the side that holds that index.'],
  idea: 'After a partition the pivot is at its final sorted index. Smaller values are on its left and all others on its right. So index n − k lies on one known side, and the other side can be dropped without sorting it.',
  steps: ['Set target = n − k, the index of the answer in sorted order.', 'Take the last value of the current range as the pivot.', 'Move every smaller value to the front of the range. w counts them.', 'Swap the pivot to index w. That is its final place.', 'If w is the target, return the pivot. Otherwise keep only the side that holds the target and repeat.'],
  cx: 'O(n) time on average, O(n²) in the worst case. O(1) extra space.',
  traps: ['Always taking the last value as the pivot is O(n²) on sorted input. Swap a random value to the end first.', 'Mixing up k-th largest and k-th smallest. The target index is n − k, not k − 1.', 'The array is reordered. Copy it first if the caller still needs the old order.'],
  follow: 'The other standard answer is a min-heap of size k. Push each value and pop when the size passes k. It costs O(n log k) and also works when values arrive one by one. Problem 703 shows it.',
});
DSA.problem({
  num: 703, anim: 'heapk',
  ask: 'Values arrive one at a time. After each new value, report the k-th largest value seen so far.',
  signals: ['The k-th largest is asked again and again while new values keep coming.', 'Only the k biggest values matter. Everything smaller can be forgotten for good.'],
  hints: ['A new value arrives. Which of the old values can still be the k-th largest later?', 'Only the k largest values seen so far matter. Among those k, the answer is the smallest one.', 'Keep a min-heap with at most k values. Push each new value. When the size passes k, pop the smallest. The top is the answer.'],
  idea: 'The heap holds the k largest values seen so far. A popped value has k values above it, and later values cannot change that. So it can never be the k-th largest again. The smallest kept value, on top of the min-heap, is the answer.',
  steps: ['Make an empty min-heap.', 'Push each new value.', 'If the heap now has more than k values, pop the smallest.', 'The top of the heap is the k-th largest.'],
  cx: 'O(log k) time for each value, so O(n log k) for n values. O(k) space.',
  traps: ['Using a max-heap of all values. Reading the k-th largest then needs k pops every time.', 'Popping when the size equals k, not when it is above k. The heap then keeps only k − 1 values.', 'On LeetCode this is a class. The constructor gets k and the first values, and add returns the top after each push. The animation shows the same loop as one function.'],
  follow: 'Why a min-heap for the largest values? The value to throw away is the smallest of the kept ones. A min-heap has exactly that value on top.',
});
DSA.problem({
  num: 295, anim: 'median',
  ask: 'Design a structure that takes numbers one at a time and can return the median of all numbers so far. With an even count, the median is the average of the two middle numbers.',
  signals: ['The middle value is asked while values keep arriving.', 'Only the one or two middle values are needed, never the full sorted order.'],
  hints: ['A sorted array gives the median at once, but each insert costs O(n). Which values does the median really need?', 'Split the numbers into a smaller half and a larger half. The median needs only the largest of the first and the smallest of the second.', 'Keep the smaller half in a max-heap and the larger half in a min-heap. After each insert, move one value across so the sizes differ by at most one.'],
  idea: 'Every value in lo is at most every value in hi, and lo has the same size as hi or one more. Then the middle of the sorted order is exactly at the two tops. Passing each new value through lo and then to hi keeps the halves in order.',
  steps: ['lo is a max-heap for the smaller half. hi is a min-heap for the larger half.', 'To add x: push x into lo.', 'Move the largest value of lo into hi.', 'If hi is now bigger than lo, move the smallest value of hi back into lo.', 'Median: the top of lo if lo is bigger, otherwise the average of the two tops.'],
  cx: 'O(log n) time for each insert, O(1) for each median. O(n) space.',
  traps: ['Pushing x into the smaller heap only to fix the sizes. A big value can then land in the smaller half.', 'Forgetting to rebalance, so hi grows bigger than lo and the top of lo is no longer the middle.', 'Dividing with integer division in other languages. The average of 2 and 3 is 2.5.'],
  follow: 'If all values are between 0 and 100, keep 101 counters and walk them to the middle. For a sliding window median (480), the two heaps also need lazy deletion of values that left the window.',
});
DSA.problem({
  num: 23, anim: 'kmerge',
  ask: 'You get k linked lists, each sorted from small to large. Merge them into one sorted list.',
  signals: ['Many sorted inputs must become one sorted output.', 'At any moment, the next value of the answer is the front of one of the lists.'],
  hints: ['With two lists you compare the two front nodes. With k lists, where can the smallest remaining value be?', 'It is always one of the k front nodes. You need a fast way to find the smallest of k values again and again.', 'Put the front node of every list in a min-heap. Pop the smallest, add it to the answer, and push the node after it.'],
  idea: 'Each list is sorted, so its smallest unused value is its front node. The smallest unused value overall is the smallest of the k front nodes. The heap holds exactly those nodes, so each pop gives the next value of the answer.',
  steps: ['Push the head of every list that is not empty into a min-heap ordered by value.', 'Pop the smallest node and add its value to the answer.', 'If that node has a next node, push it.', 'Repeat until the heap is empty.'],
  cx: 'O(N log k) time for N nodes in total. O(k) space for the heap.',
  traps: ['Pushing every node of every list at the start. That is a plain sort, O(N log N), and ignores that the lists are sorted.', 'Pushing an empty list. Check that the head is not null first.', 'On LeetCode the answer is a linked list, not an array. Use a dummy head and a tail pointer, and attach each popped node after the tail.'],
  follow: 'Without a heap: merge the lists in pairs, then merge the results in pairs, until one is left. That is also O(N log k), with O(1) extra space.',
});

// ---- Problems with their own code and animation.
const closestCode = [
  'function kClosest(points, k) {',
  '  const dist = p => p[0] * p[0] + p[1] * p[1];           // squared: no square root needed',
  '  const heap = new Heap((a, b) => dist(b) - dist(a));    // max-heap: farthest on top',
  '  for (const p of points) {',
  '    heap.push(p);',
  '    if (heap.size > k) heap.pop();      // the farthest of k + 1 points is not needed',
  '  }',
  '  const out = [];',
  '  while (heap.size) out.push(heap.pop());',
  '  return out;',
  '}',
];
const dist2 = p => p[0] * p[0] + p[1] * p[1];
// Any order is right, and points at the same distance can replace each other.
const sameClosest = (got, want, d) => {
  if (!Array.isArray(got) || !Array.isArray(want) || got.length !== want.length) return false;
  const pool = d.points.map(p => p.join(','));
  for (const p of got) { if (!Array.isArray(p)) return false; const at = pool.indexOf(p.join(',')); if (at < 0) return false; pool.splice(at, 1); }
  return JSON.stringify(got.map(dist2).sort(byNum)) === JSON.stringify(want.map(dist2).sort(byNum));
};
DSA.problem({
  num: 973,
  ask: 'You get points on a plane and a number k. Return the k points nearest to the origin (0, 0), in any order.',
  signals: ['The k smallest or k nearest items are asked, in any order.', 'k can be much smaller than n, so a full sort does more work than needed.'],
  hints: ['You hold k points and one more arrives. Which single point can you throw away safely?', 'It is the farthest of the k + 1 points. So you need fast access to the farthest point you keep, not the nearest.', 'Keep a max-heap ordered by squared distance. Push each point, and pop the top when the heap holds more than k points.'],
  idea: 'The heap always holds the k nearest points seen so far. A popped point has k points that are at least as near, so it is never needed in the answer. The max-heap puts the point to throw away on top.',
  steps: ['Compare points by x² + y². The square root is not needed to compare.', 'Make a max-heap ordered by that squared distance.', 'Push each point.', 'If the heap now holds more than k points, pop the farthest.', 'The points left in the heap are the answer.'],
  cx: 'O(n log k) time, O(k) space.',
  traps: ['Using a min-heap of size k. It would throw away the nearest point each time. For the k smallest, keep a max-heap.', 'Calling Math.sqrt. It is slower and can give rounding errors. Squared distances keep the same order.', 'Sorting all points. It is correct but O(n log n), and the interviewer will ask for better.'],
  follow: 'Quickselect on the squared distance gives O(n) on average. The heap is better when points arrive as a stream, because it never needs all points at once.',
  fn: 'kClosest', uses: ['Heap'], code: closestCode,
  call: (f, d) => f(d.points, d.k),
  same: sameClosest,
  presets: [{ points: [[3, 3], [1, 2], [5, -1], [-2, 0], [0, 1]], k: 2 }, { points: [[1, 3], [-2, 2]], k: 1 }, { points: [[2, 2], [-1, 1], [4, 0], [0, -3], [1, 0], [-3, 3]], k: 3 }],
  gen: () => { const n = 1 + rnd(7); return { points: Array.from({ length: n }, () => [rnd(9) - 4, rnd(9) - 4]), k: 1 + rnd(n) }; },
  tests: [[{ points: [[1, 3], [-2, 2]], k: 1 }, [[-2, 2]]], [{ points: [[3, 3], [5, -1], [-2, 4]], k: 2 }, [[3, 3], [-2, 4]]], [{ points: [[0, 0]], k: 1 }, [[0, 0]]], [{ points: [[1, 0], [0, 1], [2, 2]], k: 3 }, [[2, 2], [1, 0], [0, 1]]]],
  brute: d => d.points.slice().sort((p, q) => dist2(p) - dist2(q)).slice(0, d.k),
  run(d) {
    const P = d.points, k = d.k, D = P.map(dist2), F = [], s = rec(F), gone = new Set(), C = closestCode;
    const heap = miniHeap((x, y) => D[y] - D[x]);       // holds point indexes
    const name = i => `(${num(P[i][0])}, ${num(P[i][1])})`;
    let cur = -1;
    const cls = i => (i === cur ? 'on' : gone.has(i) ? 'out' : heap.a.includes(i) ? 'sel' : '');
    const show = () => [A('points', P.map((_, i) => name(i)), { cls, ptrs: cur >= 0 && cur < P.length ? [{ n: 'p', i: cur, c: 'p1' }] : [] }), A('squared distance x² + y²', D, { cls }), L(`max-heap: at most ${k} kept, farthest first`, heap.sorted().map(i => `${name(i)} dist ${D[i]}`))];
    s(lineOf(C, 'const heap'), `The heap will keep the ${k} nearest ${k === 1 ? 'point' : 'points'} seen so far. It is a max-heap by squared distance, so the farthest kept point is on top.`, show(), [['k', k]]);
    for (let i = 0; i < P.length; i++) {
      cur = i; heap.push(i);
      s(lineOf(C, 'heap.push(p);'), `Push ${name(i)}. Its squared distance is ${sq(P[i][0])} + ${sq(P[i][1])} = ${D[i]}.`, show(), [['k', k], ['heap size', heap.size]]);
      if (heap.size > k) {
        const top = heap.peek(), right = `${name(top)}, dist ${D[top]}`;
        const ask = { q: `The heap holds ${heap.size} points but k is ${k}. Which point is removed?`, right, wrong: others(right, heap.a.filter(x => D[x] !== D[top]).sort((x, y) => D[x] - D[y]).map(x => `${name(x)}, dist ${D[x]}`), 'No point: the heap may grow') };
        heap.pop(); gone.add(top);
        s(lineOf(C, 'if (heap.size > k)'), `Size ${heap.size + 1} is above k = ${k}. Pop the farthest point ${name(top)}, dist ${D[top]}. ${top === i ? 'The new point itself was the farthest.' : `${plural(k, 'point')} at least as near ${k === 1 ? 'remains' : 'remain'}, so it cannot be in the answer.`}`, show(), [['k', k], ['heap size', heap.size]], { ask });
      } else s(lineOf(C, 'if (heap.size > k)'), `The heap holds ${plural(heap.size, 'point')}. That is not above k = ${k}, so nothing is removed.`, show(), [['k', k], ['heap size', heap.size]]);
    }
    cur = P.length;
    const kept = heap.sorted(), out = [];
    while (heap.size) out.push(P[heap.pop()]);
    s(lineOf(C, 'out.push(heap.pop())'), `All points are read. Empty the heap into out, farthest first: ${out.map(p => `(${num(p[0])}, ${num(p[1])})`).join(', ')}.`, [A('points', P.map((_, i) => name(i)), { cls: i => (kept.includes(i) ? 'hit' : 'out') }), A('squared distance x² + y²', D, { cls: i => (kept.includes(i) ? 'hit' : 'out') }), L('out', out.map(p => `(${num(p[0])}, ${num(p[1])})`))], [['k', k]]);
    s(lineOf(C, 'return out'), `Return the ${k} nearest ${k === 1 ? 'point' : 'points'}: ${out.map(p => `(${num(p[0])}, ${num(p[1])})`).join(', ')}. Any order is accepted.`, [A('points', P.map((_, i) => name(i)), { cls: i => (kept.includes(i) ? 'hit' : 'out') }), A('squared distance x² + y²', D, { cls: i => (kept.includes(i) ? 'hit' : 'out') }), L('out', out.map(p => `(${num(p[0])}, ${num(p[1])})`))], [], { end: true });
    F.res = out; return F;
  },
});

const buildingCode = [
  'function furthestBuilding(heights, bricks, ladders) {',
  '  const heap = new Heap();                 // min-heap: the climbs that use a ladder now',
  '  for (let i = 0; i + 1 < heights.length; i++) {',
  '    const climb = heights[i + 1] - heights[i];',
  '    if (climb <= 0) continue;              // going down or staying level is free',
  '    heap.push(climb);                      // give every climb a ladder first',
  '    if (heap.size > ladders) bricks -= heap.pop();   // too many: smallest climb gets bricks',
  '    if (bricks < 0) return i;              // building i + 1 cannot be reached',
  '  }',
  '  return heights.length - 1;',
  '}',
];
DSA.problem({
  num: 1642,
  ask: 'You walk over buildings from left to right. A step down or level is free. A step up of h costs h bricks or one ladder. Given the bricks and ladders you have, return the index of the furthest building you can reach.',
  signals: ['A few free passes exist, and they should go to the most expensive steps.', 'You do not know the later steps yet, so earlier choices must be changeable.'],
  hints: ['A ladder covers a climb of any size. For which climbs is a ladder worth the most?', 'Ladders belong on the biggest climbs seen so far. When a bigger climb arrives, an earlier ladder can be traded for bricks.', 'Keep the climbs that use ladders in a min-heap. When it holds more climbs than ladders, pop the smallest and pay it with bricks.'],
  idea: 'To get past a set of climbs, the best plan puts ladders on the largest ones and bricks on the rest. The heap keeps exactly the largest climbs so far, as many as there are ladders. So bricks always pays the smallest possible total.',
  steps: ['Make an empty min-heap for the climbs that use a ladder.', 'For each step, compute the climb. Skip it if it is not above 0.', 'Push the climb into the heap.', 'If the heap holds more climbs than ladders, pop the smallest and subtract it from bricks.', 'If bricks is below 0, return the current index.', 'If the loop ends, return the last index.'],
  cx: 'O(n log L) time and O(L) space, where L is the number of ladders.',
  traps: ['Using bricks first and a ladder only when bricks run out. A ladder may then be spent on a small climb.', 'Using a max-heap. The climb to move from a ladder to bricks is the smallest one, so it must be on top.', 'Returning i + 1 when bricks go below 0. Building i + 1 was not reached, so the answer is i.'],
  follow: 'The mirror version keeps the climbs paid with bricks in a max-heap. When bricks run out, it gives a ladder to the largest of them. Binary search on the answer also works, in O(n log² n).',
  fn: 'furthestBuilding', uses: ['Heap'], code: buildingCode,
  call: (f, d) => f(d.heights, d.bricks, d.ladders),
  presets: [{ heights: [4, 2, 7, 6, 9, 14, 12], bricks: 5, ladders: 1 }, { heights: [1, 5, 6, 12, 13, 20], bricks: 6, ladders: 2 }, { heights: [3, 9, 4, 6], bricks: 2, ladders: 0 }],
  gen: () => ({ heights: R(1 + rnd(8), 1, 9), bricks: rnd(9), ladders: rnd(3) }),
  tests: [[{ heights: [4, 2, 7, 6, 9, 14, 12], bricks: 5, ladders: 1 }, 4], [{ heights: [4, 12, 2, 7, 3, 18, 20, 3, 19], bricks: 10, ladders: 2 }, 7], [{ heights: [14, 3, 19, 3], bricks: 17, ladders: 0 }, 3], [{ heights: [5], bricks: 0, ladders: 0 }, 0], [{ heights: [1, 2], bricks: 0, ladders: 0 }, 0]],
  // Independent: at every climb try both choices, bricks and a ladder, and keep the better result.
  brute: d => { const h = d.heights, go = (i, b, l) => { if (i === h.length - 1) return i; const c = h[i + 1] - h[i]; if (c <= 0) return go(i + 1, b, l); let best = i; if (b >= c) best = Math.max(best, go(i + 1, b - c, l)); if (l > 0) best = Math.max(best, go(i + 1, b, l - 1)); return best; }; return go(0, d.bricks, d.ladders); },
  run(d) {
    const h = d.heights, n = h.length, ladders = d.ladders, F = [], s = rec(F), heap = miniHeap(), paid = [], C = buildingCode;
    let bricks = d.bricks, at = 0, res = n - 1, stopped = false;
    const show = () => [B('heights', h, { cls: x => (x === at ? 'on' : x === at + 1 && !stopped ? 'r2' : x < at ? 'pre' : ''), ptrs: [{ n: 'i', i: Math.min(at, n - 1), c: 'p1' }] }), L(`min-heap: climbs on a ladder (${plural(ladders, 'ladder')}), smallest first`, heap.sorted()), L('climbs paid with bricks', paid)];
    const vars = extra => [['bricks', bricks], ['ladders', ladders]].concat(extra || []);
    s(lineOf(C, 'const heap'), `Start on building 0 with ${plural(bricks, 'brick')} and ${plural(ladders, 'ladder')}. The heap will hold the climbs that use a ladder, smallest on top.`, show(), vars());
    for (let i = 0; i + 1 < n; i++) {
      at = i;
      const climb = h[i + 1] - h[i];
      s(lineOf(C, 'const climb'), `From building ${i} to ${i + 1}: ${h[i + 1]} − ${h[i]} = ${num(climb)}.`, show(), vars([['climb', climb]]));
      if (climb <= 0) { s(lineOf(C, 'continue;'), `${num(climb)} is not above 0, so this step is free. Move on.`, show(), vars([['climb', climb]])); continue; }
      heap.push(climb);
      s(lineOf(C, 'heap.push(climb)'), `Give the climb of ${climb} a ladder for now: push it into the heap.`, show(), vars([['climb', climb]]));
      if (heap.size > ladders) {
        const small = heap.peek(), big = Math.max(...heap.a), right = `The smallest climb, ${small}`;
        const ask = { q: `The heap holds ${plural(heap.size, 'climb')} but there ${ladders === 1 ? 'is 1 ladder' : `are ${ladders} ladders`}. Which climb is paid with bricks?`, right, wrong: others(right, [climb !== small ? `The newest climb, ${climb}` : right, big !== small && big !== climb ? `The largest climb, ${big}` : right], 'None: one more ladder is used') };
        heap.pop(); bricks -= small; paid.push(small);
        s(lineOf(C, 'bricks -= heap.pop()'), `${plural(heap.size + 1, 'climb')} for ${plural(ladders, 'ladder')}. Pop the smallest climb, ${small}, and pay it with bricks: ${bricks + small} − ${small} = ${num(bricks)}.`, show(), vars([['climb', climb]]), { ask });
      } else s(lineOf(C, 'bricks -= heap.pop()'), `The heap holds ${plural(heap.size, 'climb')}. That is not above ${plural(ladders, 'ladder')}, so no bricks are needed.`, show(), vars([['climb', climb]]));
      if (bricks < 0) { res = i; stopped = true; s(lineOf(C, 'return i;'), `bricks is ${num(bricks)}, below 0. Even the best plan cannot pay for building ${i + 1}. Return ${i}.`, show(), vars(), { end: true }); break; }
    }
    if (!stopped) { at = n - 1; s(lineOf(C, 'return heights.length - 1'), n === 1 ? 'There is only one building, so the answer is index 0.' : `Every step was paid for. Return the last index, ${n - 1}.`, show(), vars(), { end: true }); }
    F.res = res; return F;
  },
});

const scoreCode = [
  'function maxScore(nums1, nums2, k) {',
  '  const order = nums1.map((_, i) => i);',
  '  order.sort((a, b) => nums2[b] - nums2[a]);    // indexes, biggest nums2 first',
  '  const heap = new Heap();                      // min-heap of the nums1 values we keep',
  '  let sum = 0, best = 0;',
  '  for (const i of order) {                      // nums2[i] is the smallest nums2 so far',
  '    heap.push(nums1[i]);',
  '    sum += nums1[i];',
  '    if (heap.size > k) sum -= heap.pop();       // drop the smallest nums1 value',
  '    if (heap.size === k) best = Math.max(best, sum * nums2[i]);',
  '  }',
  '  return best;',
  '}',
];
DSA.problem({
  num: 2542,
  ask: 'Two arrays have the same length. Choose k indexes. The score is the sum of the chosen nums1 values times the smallest chosen nums2 value. Return the largest score.',
  signals: ['The score is a sum times a minimum, taken over the same chosen items.', 'Fixing the minimum turns the rest into "take the k largest", which is a heap of size k.'],
  hints: ['Two things change at once, the sum and the minimum. What if you fix which index gives the minimum?', 'Sort the indexes by nums2 from large to small. Then the current index always has the smallest nums2 among those read so far.', 'Read in that order. Keep the k largest nums1 values so far in a min-heap, with their sum. With k values, try sum times the current nums2.'],
  idea: 'Take each index as the one with the smallest nums2. The other k − 1 indexes must have nums2 at least as large, so they come earlier in the sorted order. Among those, the largest nums1 values give the best sum. The heap keeps them.',
  steps: ['Sort the indexes by nums2, largest first.', 'For each index in that order, push its nums1 value into a min-heap and add it to sum.', 'If the heap holds more than k values, pop the smallest and subtract it from sum.', 'If the heap holds exactly k values, compare sum × nums2 of the current index with best.', 'Return best.'],
  cx: 'O(n log n) time for the sort and the heap, O(n) space.',
  traps: ['Sorting each array on its own. The two values of one index must stay together, so sort the indexes.', 'Scoring before the heap holds k values. A choice of fewer than k indexes is not allowed.', 'Adding a special case for when the current value was just popped. It is not needed. The kept values then have a larger minimum, so this score is too low and cannot win wrongly.'],
  follow: 'The same pattern solves 1383 Maximum Performance of a Team: sort by efficiency from large to small and keep the k largest speeds in a min-heap.',
  fn: 'maxScore', uses: ['Heap'], code: scoreCode,
  call: (f, d) => f(d.nums1, d.nums2, d.k),
  presets: [{ nums1: [1, 3, 3, 2], nums2: [2, 1, 3, 4], k: 3 }, { nums1: [4, 2, 3, 1, 1], nums2: [7, 5, 10, 9, 6], k: 1 }, { nums1: [2, 1, 14, 12], nums2: [11, 7, 13, 6], k: 2 }],
  gen: () => { const n = 1 + rnd(7); return { nums1: R(n, 0, 9), nums2: R(n, 0, 9), k: 1 + rnd(n) }; },
  tests: [[{ nums1: [1, 3, 3, 2], nums2: [2, 1, 3, 4], k: 3 }, 12], [{ nums1: [4, 2, 3, 1, 1], nums2: [7, 5, 10, 9, 6], k: 1 }, 30], [{ nums1: [5], nums2: [3], k: 1 }, 15], [{ nums1: [2, 1, 14, 12], nums2: [11, 7, 13, 6], k: 3 }, 168]],
  // Independent: try every set of exactly k indexes.
  brute: d => { const n = d.nums1.length; let best = 0; for (let m = 1; m < (1 << n); m++) { let cnt = 0, sum = 0, low = Infinity; for (let i = 0; i < n; i++) if (m >> i & 1) { cnt++; sum += d.nums1[i]; low = Math.min(low, d.nums2[i]); } if (cnt === d.k) best = Math.max(best, sum * low); } return best; },
  run(d) {
    const a = d.nums1, b = d.nums2, k = d.k, F = [], s = rec(F), C = scoreCode, dropped = new Set();
    const heap = miniHeap((x, y) => a[x] - a[y]);       // holds indexes, ordered by nums1
    const order = a.map((_, i) => i);
    order.sort((x, y) => b[y] - b[x]);
    let pos = -1, sum = 0, best = 0, sorted = false;
    const cols = () => (sorted ? order : a.map((_, i) => i));
    const cc = (i, p) => (p === pos ? 'on' : dropped.has(i) ? 'out' : heap.a.includes(i) ? 'sel' : '');
    const show = () => { const c = cols(); return [G(sorted ? 'indexes sorted by nums2, biggest first' : 'the input', [c.map((i, p) => ({ v: i, c: cc(i, p) })), c.map((i, p) => ({ v: a[i], c: cc(i, p) })), c.map((i, p) => ({ v: b[i], c: cc(i, p) }))], { rh: ['index i', 'nums1[i]', 'nums2[i]'] }), L(`min-heap of kept nums1 values (at most ${k}), smallest first`, heap.sorted().map(i => a[i]))]; };
    const vars = extra => [['k', k], ['sum', sum], ['best', best]].concat(extra || []);
    s(lineOf(C, 'const order'), `Choose ${k} ${k === 1 ? 'index' : 'indexes'}. The score is the sum of their nums1 values times their smallest nums2 value. order starts as the list of all indexes.`, show(), [['k', k]]);
    sorted = true;
    s(lineOf(C, 'order.sort'), `Sort the indexes by nums2, biggest first: [${order.join(', ')}]. Reading in this order, the current index always has the smallest nums2 so far.`, show(), [['k', k]]);
    s(lineOf(C, 'let sum = 0'), 'The heap is empty. sum is the total of the values in the heap, and best is the best score so far.', show(), vars());
    for (let p = 0; p < order.length; p++) {
      const i = order[p]; pos = p;
      heap.push(i); sum += a[i];
      s(lineOf(C, 'sum += nums1[i]'), `Index ${i}: nums1 = ${a[i]}, nums2 = ${b[i]}. Push ${a[i]} into the heap and add it: sum = ${sum}.`, show(), vars());
      if (heap.size > k) {
        const top = heap.peek(), right = `${a[top]}, the smallest`, big = Math.max(...heap.a.map(x => a[x]));
        const ask = { q: `The heap holds ${heap.size} values but k is ${k}. Which nums1 value leaves?`, right, wrong: others(right, [big !== a[top] ? `${big}, the largest` : right, a[i] !== a[top] && a[i] !== big ? `${a[i]}, the newest` : right], 'None: the heap may grow') };
        heap.pop(); sum -= a[top]; dropped.add(top);
        s(lineOf(C, 'sum -= heap.pop()'), `Size ${heap.size + 1} is above k = ${k}. Pop the smallest value, ${a[top]}${top === i ? ', which is the one just pushed' : ` (index ${top})`}: sum = ${sum + a[top]} − ${a[top]} = ${sum}.`, show(), vars(), { ask });
      }
      if (heap.size === k) {
        const score = sum * b[i], better = score > best, self = dropped.has(i);
        const ask = p < 5 ? { ask: { q: `sum is ${sum} and nums2 of index ${i} is ${b[i]}. best is ${best}. What is best after this line?`, right: String(Math.max(best, score)), wrong: others(String(Math.max(best, score)), [String(better ? best : score), String(sum + b[i]), String(best + score)], String(Math.max(best, score) + 1)) } } : {};
        if (better) best = score;
        s(lineOf(C, 'best = Math.max'), `The heap holds exactly ${k}. ${self ? `Index ${i} itself was popped, so the real minimum is at least ${b[i]}` : `Score with nums2 = ${b[i]} as the minimum`}: ${sum} × ${b[i]} = ${score}. ${better ? `That beats the old best, so best = ${best}.` : `Not above best = ${best}.`}`, show(), vars([['score', score]]), ask);
      } else s(lineOf(C, 'best = Math.max'), `The heap holds ${plural(heap.size, 'value')}, fewer than k = ${k}. No score yet.`, show(), vars());
    }
    pos = -1;
    s(lineOf(C, 'return best'), `Every index was tried as the one with the smallest nums2. The largest score is ${best}.`, show(), vars(), { end: true });
    F.res = best; return F;
  },
});

const twitterCode = [
  'class Twitter {',
  '  constructor() {',
  '    this.time = 0;',
  '    this.tweets = new Map();       // user -> list of [time, tweetId], oldest first',
  '    this.follows = new Map();      // user -> set of the users they follow',
  '  }',
  '  postTweet(userId, tweetId) {',
  '    if (!this.tweets.has(userId)) this.tweets.set(userId, []);',
  '    this.tweets.get(userId).push([this.time++, tweetId]);',
  '  }',
  '  getNewsFeed(userId) {',
  '    const heap = new Heap((a, b) => b[0] - a[0]);          // newest tweet on top',
  '    const users = new Set(this.follows.get(userId) || []).add(userId);',
  '    for (const u of users) {                               // one sorted list per user',
  '      const list = this.tweets.get(u) || [];',
  '      if (list.length) heap.push([...list[list.length - 1], u, list.length - 1]);',
  '    }',
  '    const feed = [];',
  '    while (heap.size && feed.length < 10) {',
  '      const [, tweetId, u, at] = heap.pop();               // newest tweet not used yet',
  '      feed.push(tweetId);',
  '      if (at > 0) heap.push([...this.tweets.get(u)[at - 1], u, at - 1]);   // next older one',
  '    }',
  '    return feed;',
  '  }',
  '  follow(followerId, followeeId) {',
  '    if (!this.follows.has(followerId)) this.follows.set(followerId, new Set());',
  '    this.follows.get(followerId).add(followeeId);',
  '  }',
  '  unfollow(followerId, followeeId) {',
  '    if (this.follows.has(followerId)) this.follows.get(followerId).delete(followeeId);',
  '  }',
  '}',
];
const tweetOps = n => ({ init: [], ops: Array.from({ length: n }, (_, i) => ['postTweet', 1, 100 + i]).concat([['getNewsFeed', 1]]) });
DSA.problem({
  num: 355,
  ask: 'Design a small Twitter. Users post tweets, follow and unfollow other users. The news feed of a user returns the 10 newest tweet ids from that user and the users they follow, newest first.',
  signals: ['Each user has a list of tweets that is already sorted by time.', 'The feed needs only the 10 newest items across several sorted lists.'],
  hints: ['The tweets of one user are already in time order. How many such lists does one feed read from?', 'One list for the user and one for each followed user. The newest tweet overall is the last tweet of one of these lists.', 'Push the newest tweet of each list into a max-heap by time. Pop one, add it to the feed, and push the next older tweet of the same user. Stop at 10.'],
  idea: 'Every list is sorted by time, so its newest unused tweet is at its end. The newest unused tweet overall is the newest among those list ends. The heap holds exactly those, so each pop gives the next tweet of the feed.',
  steps: ['Keep a counter as the clock. Store each tweet as a pair of time and id in the list of its user.', 'Store for each user the set of users they follow.', 'For a feed, collect the user and the followed users.', 'Push the newest tweet of each of them into a max-heap ordered by time, with the user and the position in the list.', 'Pop a tweet, add its id to the feed, and push the tweet just before it from the same list.', 'Stop when the feed has 10 ids or the heap is empty.'],
  cx: 'Post, follow and unfollow are O(1). A feed is O(f log f) for f followed users: f pushes, then at most 10 pops with one push each.',
  traps: ['Leaving the user out of their own feed. Add the user to the set of lists.', 'Collecting all tweets of all followed users and sorting them. That grows with every tweet ever posted.', 'Ordering by tweet id. Ids say nothing about time, so keep your own counter.', 'Unfollowing someone who was never followed. Check that the set exists first.'],
  follow: 'How would it scale? Keep only the 10 newest tweets per user, since no feed needs more. Real systems also build feeds at post time for users with few followers.',
  fn: 'Twitter', uses: ['Heap'], code: twitterCode,
  call: (C, d) => DSA.ops(C, d),
  presets: [
    { init: [], ops: [['postTweet', 1, 5], ['postTweet', 2, 6], ['postTweet', 1, 7], ['follow', 1, 2], ['getNewsFeed', 1], ['unfollow', 1, 2], ['getNewsFeed', 1]] },
    { init: [], ops: [['postTweet', 1, 11], ['postTweet', 2, 12], ['postTweet', 3, 13], ['postTweet', 2, 14], ['postTweet', 1, 15], ['follow', 3, 1], ['follow', 3, 2], ['getNewsFeed', 3], ['getNewsFeed', 2]] },
    { init: [], ops: [['follow', 1, 2], ['getNewsFeed', 1], ['postTweet', 2, 8], ['getNewsFeed', 1]] },
  ],
  gen: () => { const n = 3 + rnd(6), ops = []; let id = 10; for (let x = 0; x < n; x++) { const r = Math.random(), a = 1 + rnd(3), c = Math.random() < 0.5 ? a % 3 + 1 : (a + 1) % 3 + 1; ops.push(r < 0.45 ? ['postTweet', a, id++] : r < 0.7 ? ['follow', a, c] : r < 0.8 ? ['unfollow', a, c] : ['getNewsFeed', a]); } ops.push(['getNewsFeed', 1 + rnd(3)]); return { init: [], ops }; },
  tests: [
    [{ init: [], ops: [['getNewsFeed', 1]] }, [[]]],
    [{ init: [], ops: [['postTweet', 1, 5], ['getNewsFeed', 1], ['follow', 1, 2], ['postTweet', 2, 6], ['getNewsFeed', 1], ['unfollow', 1, 2], ['getNewsFeed', 1]] }, [null, [5], null, null, [6, 5], null, [5]]],
    [tweetOps(12), [null, null, null, null, null, null, null, null, null, null, null, null, [111, 110, 109, 108, 107, 106, 105, 104, 103, 102]]],
    [{ init: [], ops: Array.from({ length: 12 }, (_, i) => ['postTweet', 1 + i % 2, 200 + i]).concat([['follow', 1, 2], ['getNewsFeed', 1], ['getNewsFeed', 2]]) }, [null, null, null, null, null, null, null, null, null, null, null, null, null, [211, 210, 209, 208, 207, 206, 205, 204, 203, 202], [211, 209, 207, 205, 203, 201]]],
    [{ init: [], ops: [['unfollow', 1, 2], ['postTweet', 2, 9], ['postTweet', 1, 3], ['follow', 2, 1], ['follow', 2, 1], ['getNewsFeed', 2], ['getNewsFeed', 1]] }, [null, null, null, null, null, [3, 9], [3]]],
  ],
  // Independent: one log of all tweets and a flat list of follow pairs. A feed scans the log from the newest end.
  brute: d => { const log = [], pairs = []; return d.ops.map(([m, x, y]) => { if (m === 'postTweet') { log.push([x, y]); return null; } if (m === 'follow') { if (!pairs.includes(x + '>' + y)) pairs.push(x + '>' + y); return null; } if (m === 'unfollow') { const at = pairs.indexOf(x + '>' + y); if (at >= 0) pairs.splice(at, 1); return null; } const feed = []; for (let i = log.length - 1; i >= 0 && feed.length < 10; i--) if (log[i][0] === x || pairs.includes(x + '>' + log[i][0])) feed.push(log[i][1]); return feed; }); },
  run(d) {
    const ops = d.ops, F = [], s = rec(F), C = twitterCode, tweets = new Map(), follows = new Map(), res = [];
    const short = { postTweet: 'post', getNewsFeed: 'feed', follow: 'follow', unfollow: 'unfollow' };
    const ids = [...new Set(ops.flatMap(o => (o[0] === 'postTweet' ? [o[1]] : o.slice(1))))].sort(byNum);
    let time = 0, now = -1, heap = null, feed = null, asked = 0;
    const show = () => [
      A('operations', ops.map(o => `${short[o[0]]}(${o.slice(1).join(', ')})`), { cls: i => (i === now ? 'on' : i < now ? 'pre' : ''), ptrs: now >= 0 ? [{ n: 'now', i: now, c: 'p1' }] : [] }),
      G('what the class stores', ids.map(u => [{ v: 'user ' + u, c: '' }, { v: follows.has(u) && follows.get(u).size ? [...follows.get(u)].join(', ') : '–', c: '' }, { v: (tweets.get(u) || []).map(t => `${t[1]} (t${t[0]})`).join(', ') || '–', c: '' }]), { ch: ['user', 'follows', 'tweets, oldest first: id (time)'] }),
    ].concat(heap ? [L('heap: one tweet per user, newest first', heap.sorted().map(e => `tweet ${e[1]} (t${e[0]}, user ${e[2]})`)), L('feed', feed)] : [], [L('results so far', res.map(r => (r === null ? 'null' : `[${r.join(', ')}]`)))]);
    const vars = () => [['time', time]];
    // The last frame of the last operation ends the animation.
    const fin = (line, note, last) => s(line, last ? `${note} All operations are done.` : note, show(), vars(), last ? { end: true } : {});
    s(lineOf(C, 'this.follows = new Map()'), 'An empty Twitter. time is a counter that stamps each tweet. Each user gets a list of tweets and a set of followed users.', show(), vars());
    ops.forEach((op, x) => {
      const [m, u, v] = op, last = x === ops.length - 1;
      now = x;
      if (m === 'postTweet') {
        if (!tweets.has(u)) tweets.set(u, []);
        tweets.get(u).push([time++, v]); res.push(null);
        fin(lineOf(C, 'push([this.time++, tweetId])'), `User ${u} posts tweet ${v}. It is stored at the end of the list of user ${u} with time ${time - 1}. The clock moves to ${time}.`, last);
      } else if (m === 'follow') {
        if (!follows.has(u)) follows.set(u, new Set());
        follows.get(u).add(v); res.push(null);
        fin(lineOf(C, 'add(followeeId)'), `User ${u} now follows user ${v}. The set of user ${u} is [${[...follows.get(u)].join(', ')}].`, last);
      } else if (m === 'unfollow') {
        const had = follows.has(u) && follows.get(u).has(v);
        if (had) follows.get(u).delete(v);
        res.push(null);
        fin(lineOf(C, 'delete(followeeId)'), had ? `User ${u} stops following user ${v}. Tweets of user ${v} no longer reach this feed.` : `User ${u} was not following user ${v}, so nothing changes.`, last);
      } else {
        heap = miniHeap((p, q) => q[0] - p[0]); feed = [];
        const users = new Set(follows.get(u) || []).add(u), fl = [...users].filter(w => w !== u);
        s(lineOf(C, 'const users'), `Feed for user ${u}. It reads the tweets of user ${u}${fl.length ? ` and of the followed ${fl.length === 1 ? 'user' : 'users'} ${fl.join(', ')}` : ' only, because nobody is followed'}. That is ${plural(users.size, 'sorted list')}.`, show(), vars());
        for (const w of users) {
          const list = tweets.get(w) || [];
          if (list.length) { heap.push([...list[list.length - 1], w, list.length - 1]); s(lineOf(C, 'if (list.length) heap.push'), `The newest tweet of user ${w} is ${list[list.length - 1][1]}, posted at time ${list[list.length - 1][0]}. Push it. Older tweets of user ${w} wait.`, show(), vars()); }
          else s(lineOf(C, 'if (list.length) heap.push'), `User ${w} has no tweets, so nothing is pushed for this list.`, show(), vars());
        }
        while (heap.size && feed.length < 10) {
          const top = heap.peek(), right = `Tweet ${top[1]}, time ${top[0]}`;
          const ask = heap.size > 1 && asked < 4 ? { ask: { q: `The heap holds ${plural(heap.size, 'tweet')}. Which one goes into the feed next?`, right, wrong: others(right, heap.a.filter(e => e !== top).map(e => `Tweet ${e[1]}, time ${e[0]}`), 'None') } } : {};
          if (ask.ask) asked++;
          const [t, id, w, at] = heap.pop();
          feed.push(id);
          s(lineOf(C, 'feed.push(tweetId)'), `Pop the newest tweet in the heap: tweet ${id} of user ${w}, time ${t}. Add ${id} to the feed.`, show(), vars(), ask);
          if (at > 0) { const older = tweets.get(w)[at - 1]; heap.push([...older, w, at - 1]); s(lineOf(C, 'if (at > 0) heap.push'), `User ${w} has an older tweet, ${older[1]} at time ${older[0]}. It joins the heap as the new end of that list.`, show(), vars()); }
          else s(lineOf(C, 'if (at > 0) heap.push'), `Tweet ${id} was the oldest tweet of user ${w}. That list is finished, so nothing is pushed.`, show(), vars());
        }
        res.push(feed.slice());
        const why = feed.length >= 10 ? 'The feed has 10 tweets, so the loop stops.' : feed.length ? 'The heap is empty, so every list is used up.' : 'The heap is empty: there are no tweets to show.';
        fin(lineOf(C, 'return feed'), `${why} Return [${feed.join(', ')}].`, last);
        heap = null; feed = null;
      }
    });
    F.res = res; return F;
  },
});

const pairsCode = [
  'function kSmallestPairs(nums1, nums2, k) {',
  '  const heap = new Heap((a, b) => a[0] - b[0]);      // [sum, i, j], smallest sum on top',
  '  for (let i = 0; i < nums1.length && i < k; i++) {',
  '    heap.push([nums1[i] + nums2[0], i, 0]);          // row i starts at its first pair',
  '  }',
  '  const out = [];',
  '  while (heap.size && out.length < k) {',
  '    const [, i, j] = heap.pop();                     // smallest sum not used yet',
  '    out.push([nums1[i], nums2[j]]);',
  '    if (j + 1 < nums2.length) heap.push([nums1[i] + nums2[j + 1], i, j + 1]);   // next pair',
  '  }',
  '  return out;',
  '}',
];
// Pairs with equal sums can replace each other, so compare the sums and check that each pair really exists.
const samePairs = (got, want, d) => {
  if (!Array.isArray(got) || !Array.isArray(want) || got.length !== want.length) return false;
  const left = {};
  for (const u of d.nums1) for (const v of d.nums2) left[u + ',' + v] = (left[u + ',' + v] || 0) + 1;
  for (const p of got) { if (!Array.isArray(p) || p.length !== 2 || !left[p.join(',')]) return false; left[p.join(',')]--; }
  const sums = list => JSON.stringify(list.map(p => p[0] + p[1]).sort(byNum));
  return sums(got) === sums(want);
};
DSA.problem({
  num: 373,
  ask: 'Two arrays are sorted from small to large. A pair takes one value from each array. Return the k pairs with the smallest sums.',
  signals: ['Both inputs are sorted, and only the k smallest of n × m combinations are needed.', 'Each value of the first array gives its own sorted row of pairs.'],
  hints: ['Fix one value of nums1 and pair it with every value of nums2 in order. What can you say about those sums?', 'They only grow. So each value of nums1 gives a sorted row, and the task is to merge these rows and stop after k pairs.', 'Push the first pair of each row into a min-heap by sum. Pop the smallest, add it to the answer, and push the next pair of the same row.'],
  idea: 'Row i is nums1[i] paired with nums2 in order, so its sums only grow. The smallest unused pair overall is the first unused pair of some row. The heap holds exactly one such pair per row, so each pop is the next smallest pair.',
  steps: ['Push the pair of nums1[i] and nums2[0] for the first k values of nums1, each with its sum and its two indexes.', 'Pop the entry with the smallest sum and add its pair to the answer.', 'If the row has a next pair, the same i with j + 1, push it.', 'Stop after k pairs or when the heap is empty.'],
  cx: 'O(k log min(k, n)) time and O(min(k, n)) space, where n is the length of nums1.',
  traps: ['Building all n × m pairs and sorting them. With 100,000 values in each array that is far too many.', 'Pushing both the pair to the right and the pair below after each pop. The same pair then enters twice unless you keep a visited set.', 'Starting more than k rows. A row after the first k can never give one of the k smallest pairs.'],
  follow: 'The same idea finds the k-th smallest value in a sorted matrix (378). Each matrix row is a sorted list, and the heap merges them.',
  fn: 'kSmallestPairs', uses: ['Heap'], code: pairsCode,
  call: (f, d) => f(d.nums1, d.nums2, d.k),
  same: samePairs,
  presets: [{ nums1: [1, 2, 4], nums2: [1, 3, 5, 9], k: 5 }, { nums1: [1, 7, 11], nums2: [2, 4, 6], k: 4 }, { nums1: [1, 1, 2], nums2: [1, 2], k: 3 }],
  gen: () => { const n = 1 + rnd(4), m = 1 + rnd(4); return { nums1: R(n, 0, 9).sort(byNum), nums2: R(m, 0, 9).sort(byNum), k: 1 + rnd(Math.min(n * m, 7)) }; },
  tests: [[{ nums1: [1, 7, 11], nums2: [2, 4, 6], k: 3 }, [[1, 2], [1, 4], [1, 6]]], [{ nums1: [1, 1, 2], nums2: [1, 2, 3], k: 2 }, [[1, 1], [1, 1]]], [{ nums1: [5], nums2: [8], k: 1 }, [[5, 8]]], [{ nums1: [1, 2], nums2: [3], k: 2 }, [[1, 3], [2, 3]]], [{ nums1: [1, 2, 3], nums2: [1, 10], k: 4 }, [[1, 1], [2, 1], [3, 1], [1, 10]]]],
  // Independent: build every pair, sort all of them by sum, keep the first k.
  brute: d => { const all = []; for (const u of d.nums1) for (const v of d.nums2) all.push([u, v]); return all.sort((p, q) => p[0] + p[1] - q[0] - q[1]).slice(0, d.k); },
  run(d) {
    const a = d.nums1, b = d.nums2, k = d.k, F = [], s = rec(F), C = pairsCode, heap = miniHeap((p, q) => p[0] - q[0]), out = [], used = new Set();
    let hot = '';
    const key = (i, j) => i + ',' + j, pr = (i, j) => `(${a[i]}, ${b[j]})`;
    const show = () => { const inHeap = new Set(heap.a.map(e => key(e[1], e[2]))); return [G('sum of each pair: one row per nums1 value, one column per nums2 value', a.map((u, i) => b.map((v, j) => ({ v: u + v, c: key(i, j) === hot ? 'on' : used.has(key(i, j)) ? 'hit' : inHeap.has(key(i, j)) ? 'sel' : '' }))), { rh: a.map((u, i) => `row ${i}: ${u}`), ch: b.map(String) }), L('min-heap: one waiting pair per row, smallest sum first', heap.sorted().map(e => `${pr(e[1], e[2])} sum ${e[0]}`)), L('out', out.map(p => `(${num(p[0])}, ${num(p[1])})`))]; };
    const vars = extra => [['k', k], ['pairs found', out.length]].concat(extra || []);
    s(lineOf(C, 'const heap'), `Each nums1 value makes a row of pairs, and the sums in a row only grow. So the ${k} smallest ${k === 1 ? 'pair comes' : 'pairs come'} from merging sorted rows with a min-heap.`, show(), vars());
    const rows = Math.min(a.length, k);
    for (let i = 0; i < rows; i++) {
      heap.push([a[i] + b[0], i, 0]); hot = key(i, 0);
      s(lineOf(C, 'heap.push([nums1[i] + nums2[0]'), `Row ${i} starts with its first pair ${pr(i, 0)}, sum ${a[i] + b[0]}. Push it.${i === rows - 1 && rows < a.length ? ` Only ${plural(k, 'row')} can matter for k = ${k}, so the other rows are skipped.` : ''}`, show(), vars([['i', i]]));
    }
    hot = '';
    while (heap.size && out.length < k) {
      const top = heap.peek(), right = `${pr(top[1], top[2])}, sum ${top[0]}`;
      const ask = out.length < 4 ? { ask: { q: `The heap holds ${plural(heap.size, 'pair')}. Which pair is taken next?`, right, wrong: others(right, heap.sorted().filter(e => e[0] !== top[0]).map(e => `${pr(e[1], e[2])}, sum ${e[0]}`), 'No pair: the loop stops') } } : {};
      const [sum, i, j] = heap.pop();
      out.push([a[i], b[j]]); used.add(key(i, j)); hot = key(i, j);
      s(lineOf(C, 'out.push([nums1[i], nums2[j]])'), `Pop the smallest sum, ${sum}: the pair ${pr(i, j)} from row ${i}. It is pair number ${out.length} of the answer.`, show(), vars([['i', i], ['j', j]]), ask);
      hot = '';
      if (j + 1 < b.length) { heap.push([a[i] + b[j + 1], i, j + 1]); hot = key(i, j + 1); s(lineOf(C, 'if (j + 1 < nums2.length)'), `The next pair of row ${i} is ${pr(i, j + 1)}, sum ${a[i] + b[j + 1]}. Push it, so row ${i} still has one pair waiting.`, show(), vars([['i', i], ['j', j]])); hot = ''; }
      else s(lineOf(C, 'if (j + 1 < nums2.length)'), `Row ${i} has no pair after ${pr(i, j)}. Nothing is pushed.`, show(), vars([['i', i], ['j', j]]));
    }
    s(lineOf(C, 'return out'), `${out.length === k ? `out holds ${plural(k, 'pair')}, so the loop stops.` : 'The heap is empty: every pair was used.'} Return ${out.map(p => `(${num(p[0])}, ${num(p[1])})`).join(', ')}.`, show(), vars(), { end: true });
    F.res = out; return F;
  },
});
})();
