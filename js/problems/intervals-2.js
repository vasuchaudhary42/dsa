// Intervals, part 2: sort by end and pick, event sweep, insert, two lists together, sorted queries with a heap.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/intervals-2.js
(() => {
const ri = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const iv2 = x => `[${x[0]}, ${x[1]}]`;
// The same heap as the tested Heap template, kept here so the animation pops in the same order as the code.
const miniHeap = cmp => {
  const a = [];
  return {
    a,
    push(x) { a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (cmp(a[i], a[p]) >= 0) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } },
    pop() { const top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && cmp(a[l], a[m]) < 0) m = l; if (r < a.length && cmp(a[r], a[m]) < 0) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return top; },
  };
};

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 253, anim: 'rooms',
  ask: 'You get the start and end time of each meeting. Two meetings that overlap need different rooms. Return the smallest number of rooms that fits all meetings. A meeting may start at the moment another one ends.',
  signals: ['They ask for the largest number of things that are active at the same moment.', 'Which meeting sits in which room does not matter. Only the count matters.'],
  hints: ['At one moment in time, how many rooms are busy? When is that number the highest?', 'The number of busy rooms changes only when a meeting starts or ends. A start adds one and an end takes one away.', 'Write every meeting as two events, +1 at the start and −1 at the end. Sort all events by time and keep a running sum. The largest sum is the answer.'],
  idea: 'At any moment you need one room for each meeting that is running. So the answer is the largest number of meetings running at once. The running sum of +1 and −1 events is exactly that number after every event.',
  steps: ['For every meeting, add the events (start, +1) and (end, −1).', 'Sort the events by time. When two times are equal, put the −1 first.', 'Walk through the events and add each +1 or −1 to cur.', 'Keep the largest value cur ever had. Return it.'],
  cx: 'O(n log n) time for the sort, O(n) space for the events.',
  traps: ['Putting a start before an end at the same time. Then [5, 10] and [10, 15] seem to need two rooms.', 'Sorting the meetings by start and only comparing neighbours. A long early meeting can overlap many later ones.'],
  follow: 'The other well-known answer sorts by start and keeps a min-heap of end times. If the earliest end is not after the new start, reuse that room. Both are O(n log n).',
});
DSA.problem({
  num: 57, anim: 'insertiv',
  ask: 'A list of intervals is sorted by start and no two of them overlap. Add one new interval. Merge whatever it overlaps, so the result is again sorted with no overlaps.',
  signals: ['The list is already sorted and free of overlaps. Only one new item arrives.', 'Sorting again would work but wastes the order you were given.'],
  hints: ['Compared with the new interval, an old interval can be in three places. Which three?', 'An old interval is fully to the left, fully to the right, or it overlaps. Because the list is sorted, these three groups come one after the other.', 'Copy the intervals that end before the new one starts. Then merge every interval that starts at or before the new end. Add the merged interval and copy the rest.'],
  idea: 'The list is sorted, so the intervals that overlap the new one form one unbroken block. Everything before the block and after it stays unchanged. The block and the new interval become one interval from the smallest start to the largest end.',
  steps: ['Copy every interval whose end is smaller than the new start.', 'While the current interval starts at or before the new end, widen the new interval to cover it.', 'Add the widened new interval to the output.', 'Copy all intervals that are left.'],
  cx: 'O(n) time, O(n) space for the output.',
  traps: ['Using < where ≤ is needed in the merge loop. Intervals that only touch, such as [1, 3] and [3, 5], must merge.', 'Forgetting to add the new interval when it overlaps nothing, for example when the list is empty.', 'Comparing with the original new interval after it has grown. Always compare with the widened one.'],
  follow: 'They may ask for a faster search. Binary search finds both ends of the block in O(log n), but building the output is still O(n).',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 452,
  ask: 'Each balloon covers a range [start, end] on a line. An arrow shot straight up at position x bursts every balloon whose range contains x, edges included. Return the smallest number of arrows that bursts all balloons.',
  signals: ['One point must hit as many overlapping intervals as possible.', 'The answer is a count, and intervals that touch at one point still count as overlapping.'],
  hints: ['Look at the balloon that ends first. An arrow must hit it somewhere. Which position inside it helps the other balloons most?', 'Its right edge is the best place. No other balloon ends before that edge. So every balloon that overlaps the first one also contains its right edge.', 'Sort by end. Shoot at the end of the first balloon. Skip each balloon that starts at or before that arrow. Shoot again at the end of the first balloon that starts after it.'],
  idea: 'The balloon with the smallest end needs some arrow. Any arrow that hits it can slide to its right edge and still hit everything it hit before, because no other balloon ends before that edge. So shooting at that edge is never worse, and the same argument repeats for the balloons that are left.',
  steps: ['Sort the balloons by end.', 'Remember x, the position of the last arrow. At first there is none.', 'For each balloon: if it starts after x, shoot a new arrow at its end and count it.', 'Otherwise the last arrow already bursts it.', 'Return the count.'],
  cx: 'O(n log n) time for the sort, O(1) extra space.',
  traps: ['Sorting by start and shooting at the end of the first balloon. A long first balloon then puts the arrow too far right.', 'Asking for start ≥ x before a new arrow. A balloon that starts exactly at x is already burst.', 'In languages with fixed-size integers, a[1] − b[1] in the comparator can overflow. Compare with < there.'],
  follow: 'Non-overlapping Intervals (435) is the same greedy with one change: intervals that only touch do not overlap there, so the test becomes start ≥ end.',
  fn: 'findMinArrowShots',
  code: [
    'function findMinArrowShots(points) {',
    '  points.sort((a, b) => a[1] - b[1]);     // the balloon that ends first comes first',
    '  let arrows = 0, x = -Infinity;          // x is where the last arrow was shot',
    '  for (const [start, end] of points) {',
    '    if (start > x) {                      // the last arrow misses this balloon',
    '      arrows++;',
    '      x = end;                            // shoot at its right edge',
    '    }',
    '  }',
    '  return arrows;',
    '}',
  ],
  call: (f, d) => f(d.points),
  presets: [{ points: [[10, 16], [2, 8], [1, 6], [7, 12]] }, { points: [[1, 2], [2, 3], [3, 4], [4, 5]] }, { points: [[1, 9], [2, 3], [5, 6], [8, 12]] }],
  gen: () => ({ points: Array.from({ length: ri(1, 6) }, () => { const a = ri(0, 12); return [a, a + ri(0, 5)]; }) }),
  tests: [[{ points: [[10, 16], [2, 8], [1, 6], [7, 12]] }, 2], [{ points: [[1, 2], [3, 4], [5, 6], [7, 8]] }, 4], [{ points: [[1, 2], [2, 3], [3, 4], [4, 5]] }, 2], [{ points: [[5, 5]] }, 1], [{ points: [[-5, -1], [-3, 2], [3, 4]] }, 2], [{ points: [[1, 10], [2, 3], [4, 5]] }, 2], [{ points: [[3, 6], [3, 6], [6, 9]] }, 1]],
  // Slow and independent: an arrow at a balloon's end is always enough, so try every set of ends, smallest sets first.
  brute: d => {
    const p = d.points, ends = [...new Set(p.map(x => x[1]))], m = ends.length; let best = m;
    for (let mask = 0; mask < (1 << m); mask++) {
      const xs = ends.filter((_, k) => mask >> k & 1);
      if (xs.length < best && p.every(([a, b]) => xs.some(x => a <= x && x <= b))) best = xs.length;
    }
    return best;
  },
  run(d) {
    const p = d.points.map(x => x.slice()), F = [], s = rec(F), by = p.map(() => -1), shots = [];
    const lo = Math.min(...p.map(x => x[0])), hi = Math.max(...p.map(x => x[1]));
    let arrows = 0, x = -Infinity;
    const xs = () => (x === -Infinity ? '−∞' : x);
    const show = cur => [TM('balloons, sorted by end', p.map((b, k) => ({ a: b[0], b: b[1], c: k === cur ? 'on' : by[k] === arrows - 1 && by[k] >= 0 ? 'hit' : by[k] >= 0 ? 'pre' : '', lab: iv2(b) + (by[k] >= 0 ? ` burst at ${shots[by[k]]}` : '') })), lo, hi, x === -Infinity ? null : x), L('arrows shot at', shots)];
    p.sort((a, b) => a[1] - b[1]);
    s(2, `Sorted by end. The balloon that ends first, ${iv2(p[0])}, must be hit by some arrow.`, show(-1), []);
    s(3, 'No arrow has been shot yet, so x starts at −∞ and arrows at 0.', show(-1), [['arrows', arrows], ['x', xs()]]);
    p.forEach(([start, end], k) => {
      const need = start > x;
      const ask = { ask: { q: `Balloon ${iv2(p[k])}. The last arrow is at ${xs()}. What happens?`, right: need ? 'Shoot a new arrow' : 'The last arrow bursts it', wrong: [need ? 'The last arrow bursts it' : 'Shoot a new arrow'] } };
      if (need) {
        s(5, `${iv2(p[k])} starts at ${start}. That is after x = ${xs()}, so the last arrow misses it.`, show(k), [['start', start], ['end', end], ['x', xs()], ['arrows', arrows]], ask);
        arrows++; x = end; shots.push(x); by[k] = arrows - 1;
        s(7, `Shoot arrow ${arrows} at ${x}, the right edge. That is the best place to catch later balloons too.`, show(k), [['x', x], ['arrows', arrows]]);
      } else {
        by[k] = arrows - 1;
        s(5, `${iv2(p[k])} starts at ${start}. That is not after x = ${x}, so the arrow at ${x} bursts it too.`, show(k), [['start', start], ['end', end], ['x', xs()], ['arrows', arrows]], ask);
      }
    });
    s(10, `All balloons are burst with ${arrows} arrow${arrows === 1 ? '' : 's'}, shot at ${shots.join(', ')}. Return ${arrows}.`, show(-1), [['arrows', arrows]], { end: true });
    F.res = arrows; return F;
  },
});

DSA.problem({
  num: 986,
  ask: 'You get two lists of closed intervals. Each list is sorted, and the intervals inside one list do not overlap. Return every range that is covered by an interval from both lists.',
  signals: ['Two inputs are sorted and you need what they share.', 'Each interval can only meet a few neighbours in the other list, so comparing all pairs is wasted work.'],
  hints: ['Take the first interval of each list. How do you find the part they share, if any?', 'The shared part runs from the later start to the earlier end. After that, one of the two intervals is of no more use. Which one?', 'Keep one pointer per list. Record the range from the larger start to the smaller end if it is valid. Then move the pointer whose interval ends first.'],
  idea: 'Two intervals share the range from the larger start to the smaller end, if that range is not empty. Now take the interval that ends first. Every later interval in the other list starts after the current interval of that list ends, so after this end too. So it can meet nothing more, and it is safe to drop it.',
  steps: ['Set i = 0 and j = 0.', 'Compute lo, the larger of the two starts, and hi, the smaller of the two ends.', 'If lo ≤ hi, add [lo, hi] to the answer.', 'Move i if the first interval ends earlier. Otherwise move j.', 'Stop when one list is used up.'],
  cx: 'O(n + m) time, O(1) extra space besides the answer. n and m are the two list lengths.',
  traps: ['Moving the pointer of the interval that starts first. The one that ends later may still overlap the next interval of the other list.', 'Using lo < hi. The intervals are closed, so a single shared point such as [5, 5] is a valid answer.', 'Moving both pointers after an overlap. One long interval can overlap several short ones.'],
  follow: 'For the union of the two lists, merge them by start as in merge sort, then join overlapping neighbours as in Merge Intervals (56).',
  fn: 'intervalIntersection',
  code: [
    'function intervalIntersection(first, second) {',
    '  const out = [];',
    '  let i = 0, j = 0;',
    '  while (i < first.length && j < second.length) {',
    '    const lo = Math.max(first[i][0], second[j][0]);     // the later start',
    '    const hi = Math.min(first[i][1], second[j][1]);     // the earlier end',
    '    if (lo <= hi) out.push([lo, hi]);                   // they share [lo, hi]',
    '    if (first[i][1] < second[j][1]) i++;                // drop the one that ends first',
    '    else j++;',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.first, d.second),
  presets: [{ first: [[0, 2], [5, 10], [13, 23]], second: [[1, 5], [8, 12], [15, 24]] }, { first: [[1, 9]], second: [[2, 3], [5, 5], [8, 12]] }, { first: [[1, 2], [7, 8]], second: [[3, 5]] }],
  gen: () => { const list = () => { const out = []; let t = ri(0, 3); for (let k = ri(0, 4); k > 0; k--) { const a = t + ri(0, 2), b = a + ri(0, 4); out.push([a, b]); t = b + ri(1, 3); } return out; }; return { first: list(), second: list() }; },
  tests: [
    [{ first: [[0, 2], [5, 10], [13, 23], [24, 25]], second: [[1, 5], [8, 12], [15, 24], [25, 26]] }, [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]],
    [{ first: [[1, 3], [5, 9]], second: [] }, []],
    [{ first: [[1, 7]], second: [[3, 10]] }, [[3, 7]]],
    [{ first: [[1, 2]], second: [[3, 4]] }, []],
    [{ first: [], second: [] }, []],
    [{ first: [[1, 9]], second: [[2, 3], [5, 5], [9, 12]] }, [[2, 3], [5, 5], [9, 9]]],
    [{ first: [[1, 4], [6, 8]], second: [[2, 4], [8, 8]] }, [[2, 4], [8, 8]]],
  ],
  // Slow and independent: compare every pair, then sort what was found.
  brute: d => { const out = []; d.first.forEach(a => d.second.forEach(b => { if (a[0] <= b[1] && b[0] <= a[1]) out.push([a[0] > b[0] ? a[0] : b[0], a[1] < b[1] ? a[1] : b[1]]); })); return out.sort((x, y) => x[0] - y[0]); },
  run(d) {
    const fa = d.first, sb = d.second, F = [], s = rec(F), out = [], all = fa.concat(sb).flat();
    const lo0 = all.length ? Math.min(...all) : 0, hi0 = all.length ? Math.max(...all) : 1;
    let i = 0, j = 0;
    const row = (list, p) => list.map((x, k) => ({ a: x[0], b: x[1], c: k === p ? 'on' : k < p ? 'pre' : '', lab: iv2(x) }));
    const show = fresh => [TM('first list (pointer i)', row(fa, i), lo0, hi0), TM('second list (pointer j)', row(sb, j), lo0, hi0), TM('answer', out.map((x, k) => ({ a: x[0], b: x[1], c: fresh && k === out.length - 1 ? 'on' : 'hit', lab: iv2(x) })), lo0, hi0)];
    s(3, 'One pointer per list, both at the first interval. The answer is empty.', show(false), [['i', i], ['j', j]]);
    let round = 0;
    while (i < fa.length && j < sb.length) {
      const a = fa[i], b = sb[j], lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]);
      const union = `[${Math.min(a[0], b[0])}, ${Math.max(a[1], b[1])}]`, right = lo <= hi ? `[${lo}, ${hi}]` : 'Nothing';
      s(6, `Compare ${iv2(a)} with ${iv2(b)}. The later start is lo = ${lo}. The earlier end is hi = ${hi}.`, show(false), [['i', i], ['j', j], ['lo', lo], ['hi', hi]]);
      const ask = { ask: { q: `${iv2(a)} and ${iv2(b)}: lo = ${lo}, hi = ${hi}. What do they share?`, right, wrong: [...new Set(['Nothing', union, lo <= hi ? `[${lo}, ${hi + 1}]` : `[${hi}, ${lo}]`])].filter(w => w !== right).slice(0, 2) } };
      if (lo <= hi) { out.push([lo, hi]); s(7, `${lo} ≤ ${hi}, so both intervals cover [${lo}, ${hi}]. Add it to the answer.`, show(true), [['lo', lo], ['hi', hi]], ask); }
      else s(7, `${lo} > ${hi}, so the two intervals share nothing. Add nothing.`, show(false), [['lo', lo], ['hi', hi]], ask);
      const moveI = a[1] < b[1];
      const ask2 = round < 3 && a[1] !== b[1] ? { ask: { q: `${iv2(a)} ends at ${a[1]} and ${iv2(b)} ends at ${b[1]}. Which pointer does the code move?`, right: moveI ? 'i, in the first list' : 'j, in the second list', wrong: [moveI ? 'j, in the second list' : 'i, in the first list', 'Both pointers'] } } : {};
      if (moveI) { i++; s(8, `${iv2(a)} ends first, at ${a[1]}. It cannot meet a later interval, so move i to ${i}.`, show(false), [['i', i], ['j', j]], ask2); }
      else { j++; s(9, `${iv2(b)} ends at ${b[1]}, which is not after ${a[1]}. It cannot meet a later interval, so move j to ${j}.`, show(false), [['i', i], ['j', j]], ask2); }
      round++;
    }
    const why = !fa.length || !sb.length ? 'One list is empty, so nothing can be shared.' : `The ${i >= fa.length ? 'first' : 'second'} list is used up.`;
    s(11, `${why} The answer has ${out.length} range${out.length === 1 ? '' : 's'}${out.length ? ': ' + out.map(iv2).join(', ') : ''}.`, show(false), [['i', i], ['j', j]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 1851,
  ask: 'You get a list of closed intervals and a list of query points. The size of [l, r] is r − l + 1. For each query, return the size of the smallest interval that contains the point, or −1 if none does.',
  signals: ['Many queries ask the same kind of question, and the answers may be computed in any order.', 'Each query needs the smallest item among those that are "active" at one point.'],
  hints: ['Checking every interval for every query is too slow. Would it help to answer the queries in another order?', 'Answer the queries from small to large. Then intervals only ever enter the set of candidates by start, and they leave it for good once they end.', 'Sort intervals by start and queries by value. For each query, push the intervals that have started into a min-heap by size. Pop tops that end before the query. The top is the answer.'],
  idea: 'With queries in rising order, an interval that has started stays started, and one that ended before a query has ended for all later queries too. So each interval is pushed once and popped at most once. The heap top is the smallest interval that has started and, after the pops, has not ended.',
  steps: ['Sort the intervals by start.', 'Sort the queries by value, and keep each original position.', 'For each query q: push [size, end] for every interval with start ≤ q.', 'Pop while the top of the heap has end < q.', 'If the heap is not empty, the size on top is the answer for this query.', 'Store it at the original position of the query.'],
  cx: 'O(n log n + q log q) time for n intervals and q queries. O(n + q) space.',
  traps: ['Writing answers in sorted order. Each answer must go back to the original position of its query.', 'Trying to remove every ended interval from the heap. Only the top matters, so remove ended intervals when they reach the top.', 'Forgetting the + 1 in the size. The interval [4, 4] has size 1.'],
  follow: 'If queries arrive one at a time, you cannot sort them. With small coordinates, compute the answer for every point first. Take intervals from small to large and paint their unpainted points. A union-find skips the painted points.',
  fn: 'minInterval',
  uses: ['Heap'],
  code: [
    'function minInterval(intervals, queries) {',
    '  intervals.sort((a, b) => a[0] - b[0]);                         // by start',
    '  const order = queries.map((q, idx) => [q, idx]).sort((a, b) => a[0] - b[0]);',
    '  const heap = new Heap((a, b) => a[0] - b[0]);      // [size, end], smallest size on top',
    '  const ans = new Array(queries.length).fill(-1);',
    '  let i = 0;',
    '  for (const [q, idx] of order) {',
    '    while (i < intervals.length && intervals[i][0] <= q) {       // started: add it',
    '      const [l, r] = intervals[i++];',
    '      heap.push([r - l + 1, r]);',
    '    }',
    '    while (heap.size && heap.peek()[1] < q) heap.pop();          // ended before q: remove',
    '    if (heap.size) ans[idx] = heap.peek()[0];',
    '  }',
    '  return ans;',
    '}',
  ],
  call: (f, d) => f(d.iv, d.qs),
  presets: [{ iv: [[1, 4], [2, 4], [3, 6], [4, 4]], qs: [2, 3, 4, 5] }, { iv: [[2, 3], [2, 5], [1, 8], [10, 12]], qs: [2, 9, 5, 11] }, { iv: [[1, 6], [2, 3]], qs: [5, 2, 7] }],
  gen: () => ({ iv: Array.from({ length: ri(1, 5) }, () => { const l = ri(1, 9); return [l, l + ri(0, 4)]; }), qs: Array.from({ length: ri(1, 4) }, () => ri(1, 13)) }),
  tests: [
    [{ iv: [[1, 4], [2, 4], [3, 6], [4, 4]], qs: [2, 3, 4, 5] }, [3, 3, 1, 4]],
    [{ iv: [[2, 3], [2, 5], [1, 8], [20, 25]], qs: [2, 19, 5, 22] }, [2, -1, 4, 6]],
    [{ iv: [[1, 1]], qs: [1] }, [1]],
    [{ iv: [[5, 6]], qs: [4, 7, 6] }, [-1, -1, 2]],
    [{ iv: [[1, 10], [2, 3]], qs: [5, 2, 5, 11] }, [10, 2, 10, -1]],
    [{ iv: [[4, 6], [1, 3], [2, 4]], qs: [3, 4, 1] }, [3, 3, 3]],
  ],
  // Slow and independent: for each query, look at every interval.
  brute: d => d.qs.map(q => { let best = -1; for (const [l, r] of d.iv) if (l <= q && q <= r && (best === -1 || r - l + 1 < best)) best = r - l + 1; return best; }),
  run(d) {
    const iv = d.iv.map(x => x.slice()), qs = d.qs, F = [], s = rec(F), st = iv.map(() => ''), done = new Set();
    const lo = Math.min(...qs, ...iv.map(x => x[0])), hi = Math.max(...qs, ...iv.map(x => x[1]));
    const heap = miniHeap((a, b) => a[0] - b[0]), ans = new Array(qs.length).fill(-1);
    let order = qs.map(q => [q, -1]), i = 0, pos = -1, sorted = false;
    const top = () => (heap.a.length ? heap.a[0] : null), fm = e => `size ${e[0]}, end ${e[1]}`, tp = () => `(${fm(top())})`;
    const show = (cur, mark) => [
      TM(sorted ? 'intervals, sorted by start' : 'intervals', iv.map((x, k) => ({ a: x[0], b: x[1], c: k === cur ? 'on' : st[k] === 'in' ? 'sel' : st[k] === 'gone' ? 'pre' : '', lab: `${iv2(x)} size ${x[1] - x[0] + 1}${st[k] === 'in' ? ', in heap' : st[k] === 'gone' ? ', removed' : ''}` })), lo, hi, mark),
      A(pos === -2 ? 'queries, as given' : 'queries, sorted', order.map(o => o[0]), { cls: x => (x === pos ? 'on' : x < pos ? 'pre' : ''), ptrs: pos >= 0 && pos < order.length ? [{ n: 'q', i: pos, c: 'p1' }] : [] }),
      L('heap, top first', heap.a.map(fm)),
      A('ans, at the original positions', ans, { cls: x => (done.has(x) ? 'hit' : '') }),
    ];
    pos = -2;
    iv.sort((a, b) => a[0] - b[0]); sorted = true;
    s(2, 'Sort the intervals by start. Then they can be added from left to right as the queries grow.', show(-1, null), []);
    order = qs.map((q, idx) => [q, idx]).sort((a, b) => a[0] - b[0]); pos = -1;
    s(3, `Sort the queries too: ${order.map(o => o[0]).join(', ')}. Each one keeps its original position for the answer.`, show(-1, null), []);
    s(6, 'The heap is empty and every answer starts at −1. i points at the first interval not yet added.', show(-1, null), [['i', i]]);
    order.forEach(([q, idx], k) => {
      pos = k;
      s(7, `Next query: q = ${q}. Its answer belongs at position ${idx} of ans.`, show(-1, q), [['q', q], ['idx', idx], ['i', i]]);
      while (i < iv.length && iv[i][0] <= q) {
        const [l, r] = iv[i]; heap.push([r - l + 1, r, i]); st[i] = 'in'; i++;
        s(10, `${iv2([l, r])} starts at ${l}, which is not after q = ${q}. Push (size ${r - l + 1}, end ${r}) into the heap.`, show(i - 1, q), [['q', q], ['i', i], ['top', top() ? fm(top()) : 'none']]);
      }
      let popped = 0;
      while (heap.a.length && top()[1] < q) {
        const t = heap.pop(); st[t[2]] = 'gone'; popped++;
        s(12, `The top (${fm(t)}) ended before q = ${q}. It cannot contain this query or any later one, so pop it.`, show(-1, q), [['q', q], ['top', top() ? fm(top()) : 'none']]);
      }
      if (!popped) s(12, top() ? `The top ${tp()} does not end before q = ${q}. Nothing to pop.` : `The heap is empty, so there is nothing to pop for q = ${q}.`, show(-1, q), [['q', q], ['top', top() ? fm(top()) : 'none']]);
      const val = top() ? top()[0] : -1, right = String(val).replace('-', '−');
      const wrong = [...new Set(['−1'].concat(iv.map(x => String(x[1] - x[0] + 1))))].filter(w => w !== right).slice(0, 2);
      const ask = { ask: { q: `Query ${q}: the heap holds ${heap.a.length ? heap.a.map(e => `(${fm(e)})`).join(', ') : 'nothing'}. What is the answer?`, right, wrong: wrong.length ? wrong : ['0'] } };
      if (top()) { ans[idx] = val; done.add(idx); s(13, `The top ${tp()} started by ${q} and has not ended, so it contains ${q}. It is the smallest such interval. Write ${val} at ans[${idx}].`, show(top()[2], q), [['q', q], ['idx', idx], ['ans[idx]', val]], ask); }
      else { done.add(idx); s(13, `The heap is empty, so no interval contains ${q}. ans[${idx}] stays −1.`, show(-1, q), [['q', q], ['idx', idx], ['ans[idx]', -1]], ask); }
    });
    pos = order.length;
    s(15, `All queries are answered. In the original order the answers are [${ans.join(', ').replace(/-/g, '−')}].`, show(-1, null), [], { end: true });
    F.res = ans; return F;
  },
});
})();
