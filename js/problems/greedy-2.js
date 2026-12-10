// Greedy, part 2: a small running state, cutting at the last occurrence, and a range of possible values.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/greedy-2.js
(() => {
const inf = v => (v === Infinity ? '∞' : String(v));
const neg = v => (v < 0 ? '−' + -v : String(v));
const listed = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

DSA.problem({
  num: 334,
  ask: 'Say whether an array has three values that grow from left to right. They need not be next to each other: you need indexes i < j < k with nums[i] < nums[j] < nums[k].',
  signals: ['You only need to know if a rising chain of a fixed, small length exists.', 'They ask for O(n) time and O(1) space, so you cannot store much about the past.'],
  hints: ['When you read a new value, what is the least you must know about the values before it?', 'A smaller "first" value is always better. A smaller "second" value that has some smaller value before it is always better too.', 'Keep first and second, both starting at infinity. A value at most first replaces first. Else a value at most second replaces second. Else it is the third: return true.'],
  idea: 'second is only set when a smaller value came before it. So second always stands for a real rising pair, even after first drops lower. Any later value above second finishes a triplet. Keeping both numbers as small as possible makes that as easy as it can be.',
  steps: ['Set first and second to infinity.', 'Read each value x from left to right.', 'If x ≤ first, set first = x.', 'Else if x ≤ second, set second = x.', 'Else x is above both, so return true.', 'If the loop ends, return false.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Using < instead of ≤. Then an equal value falls through to the next branch, and [1, 1, 1] returns true.', 'Thinking first, second and x are the triplet. first may have moved after second was set. The answer is still right, because an older smaller value sits before second.', 'Resetting second when first drops. That throws away a real pair.'],
  follow: 'For a rising chain of any length k, keep k − 1 such numbers and place each value by binary search. That is the O(n log n) method of Longest Increasing Subsequence (300).',
  fn: 'increasingTriplet',
  code: [
    'function increasingTriplet(nums) {',
    '  let first = Infinity, second = Infinity;',
    '  for (const x of nums) {',
    '    if (x <= first) first = x;           // a new smallest value',
    '    else if (x <= second) second = x;    // above first: a better middle value',
    '    else return true;                    // above both: the triplet is complete',
    '  }',
    '  return false;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [2, 1, 5, 0, 4, 6] }, { nums: [5, 4, 3, 2, 1] }, { nums: [2, 6, 1, 1, 6] }],
  gen: () => ({ nums: Math.random() < 0.3 ? R(1 + Math.floor(Math.random() * 8), 1, 3) : R(1 + Math.floor(Math.random() * 8), 1, 9) }),
  tests: [[{ nums: [1, 2, 3, 4, 5] }, true], [{ nums: [5, 4, 3, 2, 1] }, false], [{ nums: [2, 1, 5, 0, 4, 6] }, true], [{ nums: [1, 1, 1] }, false], [{ nums: [7] }, false], [{ nums: [1, 2] }, false], [{ nums: [2, 6, 1, 1, 6] }, false], [{ nums: [5, 1, 6, 0, 7] }, true]],
  brute: d => { const a = d.nums; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) if (a[i] < a[j] && a[j] < a[k]) return true; return false; },
  run(d) {
    const a = d.nums, F = [], s = rec(F); let first = Infinity, second = Infinity, fa = -1, sa = -1, under = -1, res = false;
    const show = (i, done) => [A('nums', a, { cls: x => (done && (x === under || x === sa || x === i) ? 'hit' : x === i ? 'on' : x === fa ? 'sel' : x === sa ? 'r2' : x < i ? 'pre' : ''), ptrs: (fa >= 0 ? [{ n: 'first', i: fa, c: 'p2' }] : []).concat(sa >= 0 ? [{ n: 'second', i: sa, c: 'p3' }] : [], i >= 0 && i < a.length ? [{ n: 'x', i, c: 'p1' }] : []) })];
    const vars = () => [['first', inf(first)], ['second', inf(second)]];
    const opts = ['x becomes first', 'x becomes second', 'Return true'];
    s(2, 'first and second start at infinity. They will hold the smallest value, and the smallest value that has a smaller one before it.', show(-1), vars());
    for (let i = 0; i < a.length; i++) {
      const x = a[i], k = x <= first ? 0 : x <= second ? 1 : 2;
      const ask = i <= 5 ? { ask: { q: `x = ${x} at index ${i}. first = ${inf(first)}, second = ${inf(second)}. What happens?`, right: opts[k], wrong: opts.filter((_, j) => j !== k) } } : {};
      if (k === 0) {
        const old = first; first = x; fa = i;
        s(4, `${x} is not bigger than first (${inf(old)}), so first = ${x}.${sa >= 0 ? ` second stays ${second}: the smaller value ${a[under]} at index ${under} still comes before it.` : ''}`, show(i), vars(), ask);
      } else if (k === 1) {
        const old = second; second = x; sa = i; under = fa;
        s(5, `${x} is bigger than first (${first}) but not bigger than second (${inf(old)}). second = ${x}. A rising pair ${first} < ${x} exists.`, show(i), vars(), ask);
      } else {
        res = true;
        s(6, `${x} is bigger than second (${second}). The triplet is ${a[under]} < ${second} < ${x}, at indexes ${under}, ${sa} and ${i}. Return true.`, show(i, true), vars(), Object.assign({ end: true }, ask));
        break;
      }
    }
    if (!res) s(8, `No value was bigger than second (${inf(second)}), so no rising triplet exists. Return false.`, show(a.length), vars(), { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 605,
  ask: 'A row of plots holds 0 for empty and 1 for a flower. No two flowers may sit in plots next to each other. Say whether n more flowers can be planted without breaking that rule.',
  signals: ['Items go into a row, and two chosen places may not touch.', 'You only need to know if a count is reachable, not which places are used.'],
  hints: ['Walk the row from the left. When you meet an empty plot that can take a flower, is there any reason to wait?', 'Planting at the earliest free plot blocks only the plot after it. Waiting can never give more flowers.', 'For each empty plot, check that the left and right plots are empty or outside the row. If so, plant there and lower n. Return whether n reached 0.'],
  idea: 'Take any best plan and look at its first flower. Moving that flower left to the earliest plot that can take one breaks no rule and blocks nothing new. So planting as early as possible gives as many flowers as any plan. The row itself is the only state you keep.',
  steps: ['Walk the plots from left to right while flowers are still to be planted.', 'Skip a plot that already has a flower.', 'A plot can take a flower if its left side and right side are both empty. The edge of the row counts as empty.', 'If it can, write 1 into the plot and lower n.', 'Return true if n reached 0.'],
  cx: 'O(length of the row) time, O(1) extra space.',
  traps: ['Reading bed[i − 1] or bed[i + 1] outside the row. Check for the first and last plot before reading.', 'Not writing the 1 into the row after planting. The next plot then looks free, and you plant two flowers side by side.', 'Forgetting n = 0. The answer is true even when the row is full.'],
  follow: 'If you may not change the input, keep one variable for "the plot before has a flower". Another way counts each run of zeros: a run of z zeros between two flowers holds (z − 1) / 2 flowers, rounded down.',
  fn: 'canPlaceFlowers',
  code: [
    'function canPlaceFlowers(bed, n) {',
    '  for (let i = 0; i < bed.length && n > 0; i++) {',
    '    if (bed[i] === 1) continue;                 // taken',
    '    const leftFree = i === 0 || bed[i - 1] === 0;',
    '    const rightFree = i === bed.length - 1 || bed[i + 1] === 0;',
    '    if (leftFree && rightFree) {',
    '      bed[i] = 1;                               // plant here, as early as possible',
    '      n--;',
    '    }',
    '  }',
    '  return n === 0;',
    '}',
  ],
  call: (f, d) => f(d.bed, d.n),
  presets: [{ bed: [1, 0, 0, 0, 0, 0, 1, 0, 0], n: 3 }, { bed: [1, 0, 0, 0, 1], n: 2 }, { bed: [0, 0, 1, 0, 0], n: 2 }],
  gen: () => { const len = 1 + Math.floor(Math.random() * 9), bed = []; for (let i = 0; i < len; i++) bed.push(bed[i - 1] !== 1 && Math.random() < 0.3 ? 1 : 0); return { bed, n: Math.floor(Math.random() * 4) }; },
  tests: [[{ bed: [1, 0, 0, 0, 1], n: 1 }, true], [{ bed: [1, 0, 0, 0, 1], n: 2 }, false], [{ bed: [0], n: 1 }, true], [{ bed: [1], n: 0 }, true], [{ bed: [0], n: 2 }, false], [{ bed: [0, 0, 1, 0, 0], n: 2 }, true], [{ bed: [1, 0, 1, 0, 1], n: 1 }, false], [{ bed: [0, 0, 0, 0, 0], n: 3 }, true], [{ bed: [0, 1, 0], n: 1 }, false], [{ bed: [0, 0], n: 2 }, false]],
  // Slow and independent: try every set of plots and keep the largest set that breaks no rule.
  brute: d => { const b = d.bed, m = b.length; let best = 0; for (let mask = 0; mask < (1 << m); mask++) { let ok = true, cnt = 0; const row = b.slice(); for (let i = 0; i < m && ok; i++) if (mask & (1 << i)) { if (b[i] === 1) ok = false; row[i] = 1; cnt++; } for (let i = 1; i < m && ok; i++) if (row[i] === 1 && row[i - 1] === 1) ok = false; if (ok) best = Math.max(best, cnt); } return best >= d.n; },
  run(d) {
    const bed = d.bed.slice(), m = bed.length, F = [], s = rec(F), planted = []; let n = d.n, i = 0;
    const show = at => [A('bed', bed, { cls: x => (x === at ? 'on' : planted[x] ? 'hit' : bed[x] === 1 ? 'sel' : x < at ? 'pre' : ''), ptrs: at >= 0 && at < m ? [{ n: 'i', i: at, c: 'p1' }] : [] }), L('planted at', planted.map((p, x) => (p ? x : -1)).filter(x => x >= 0))];
    s(2, n === 0 ? 'n is 0, so there is nothing to plant. The loop does not start.' : `${plural(n, 'flower')} to plant. Walk the plots from the left and plant as early as possible.`, show(-1), [['n', n]]);
    for (; i < m && n > 0; i++) {
      if (bed[i] === 1) { s(3, `Plot ${i} already has a flower. Skip it.`, show(i), [['i', i], ['n', n]]); continue; }
      const leftFree = i === 0 || bed[i - 1] === 0, rightFree = i === m - 1 || bed[i + 1] === 0;
      const lt = i === 0 ? 'there is no plot on the left' : leftFree ? 'the left plot is empty' : 'the left plot has a flower';
      const rt = i === m - 1 ? 'there is no plot on the right' : rightFree ? 'the right plot is empty' : 'the right plot has a flower';
      const yes = leftFree && rightFree;
      s(6, `Plot ${i} is empty, ${lt} and ${rt}. ${yes ? 'Both sides are free, so a flower fits.' : 'A neighbour has a flower, so nothing can go here.'}`, show(i), [['i', i], ['leftFree', leftFree], ['rightFree', rightFree], ['n', n]], { ask: { q: `Plot ${i} is empty. Look at its two neighbours. Can a flower go here?`, right: yes ? 'Yes, both sides are free' : 'No, a neighbour has a flower', wrong: [yes ? 'No, a neighbour has a flower' : 'Yes, both sides are free'] } });
      if (yes) {
        bed[i] = 1; planted[i] = true; n--;
        s(8, `Plant at plot ${i} and write 1 there${i + 1 < m ? ', so plot ' + (i + 1) + ' sees a flower on its left' : ''}. n = ${n}.`, show(i), [['i', i], ['n', n]]);
      }
    }
    if (d.n > 0 && n === 0 && i < m) s(2, 'n is 0: every flower has a place. The loop stops early.', show(i), [['i', i], ['n', n]]);
    s(11, d.n === 0 ? 'Nothing had to be planted, so the answer is true.' : n === 0 ? (d.n === 1 ? 'The flower has a place. Return true.' : `All ${d.n} flowers have a place. Return true.`) : `The row ended and ${plural(n, 'flower')} still ${n === 1 ? 'has' : 'have'} no place. Return false.`, show(m), [['n', n]], { end: true });
    F.res = n === 0; return F;
  },
});

DSA.problem({
  num: 1899,
  ask: 'You have a list of triplets and a target triplet. Merging two triplets keeps the larger value in each of the three positions. Say whether merging some of the triplets, in any order, can give exactly the target.',
  signals: ['The merge is a maximum per position, so values can only grow.', 'You must hit a target exactly, so anything above the target can never be used.'],
  hints: ['A merge never makes a value smaller. Which triplets can you never use?', 'A triplet with any value above the target would push the result past the target. All other triplets are safe to merge together.', 'Skip every triplet that is above the target in some position. For the rest, mark each position where the triplet equals the target. Return true if all three positions are marked.'],
  idea: 'A triplet with a value above the target spoils any merge it joins. Merging all the other triplets can never go above the target. So the target is reachable exactly when, for each position, some safe triplet already holds the target value there. Three yes or no marks are the whole state.',
  steps: ['Keep three marks, one per position, all false.', 'For each triplet: skip it if any of its values is above the target.', 'Otherwise mark each position where its value equals the target.', 'Return true if all three marks are set.'],
  cx: 'O(number of triplets) time, O(1) space.',
  traps: ['Marking a position before checking the whole triplet. [5, 9, 1] matches a target of [5, 2, 3] in position 0, but its 9 makes it unusable.', 'Looking for one triplet that equals the target. The three values may come from three different triplets.', 'Skipping a triplet that equals the target in some position. Only a value above the target spoils a merge, so the test is >, not ≥.'],
  follow: 'The same idea works for tuples of any length: skip a tuple that is above the target anywhere, and mark matches. They may ask you to prove that merging every safe triplet is never worse than choosing some of them.',
  fn: 'mergeTriplets',
  code: [
    'function mergeTriplets(triplets, target) {',
    '  const got = [false, false, false];      // got[k]: position k can reach the target',
    '  for (const t of triplets) {',
    '    if (t[0] > target[0] || t[1] > target[1] || t[2] > target[2]) continue;   // too big',
    '    for (let k = 0; k < 3; k++) {',
    '      if (t[k] === target[k]) got[k] = true;',
    '    }',
    '  }',
    '  return got[0] && got[1] && got[2];',
    '}',
  ],
  call: (f, d) => f(d.triplets, d.target),
  presets: [{ triplets: [[2, 5, 3], [1, 8, 4], [1, 7, 5], [2, 3, 5]], target: [2, 7, 5] }, { triplets: [[3, 4, 5], [4, 5, 6]], target: [3, 2, 5] }, { triplets: [[2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]], target: [5, 5, 5] }],
  gen: () => { const m = 1 + Math.floor(Math.random() * 5), triplets = Array.from({ length: m }, () => R(3, 1, 4)); let target = R(3, 1, 4); if (Math.random() < 0.5) { target = [0, 0, 0]; triplets.filter(() => Math.random() < 0.6).concat([triplets[0]]).forEach(t => t.forEach((v, k) => { target[k] = Math.max(target[k], v); })); } return { triplets, target }; },
  tests: [[{ triplets: [[2, 5, 3], [1, 8, 4], [1, 7, 5]], target: [2, 7, 5] }, true], [{ triplets: [[3, 4, 5], [4, 5, 6]], target: [3, 2, 5] }, false], [{ triplets: [[2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]], target: [5, 5, 5] }, true], [{ triplets: [[1, 1, 1]], target: [1, 1, 1] }, true], [{ triplets: [[1, 1, 1]], target: [1, 1, 2] }, false], [{ triplets: [[5, 9, 1], [1, 2, 3]], target: [5, 2, 3] }, false]],
  // Slow and independent: really merge every non-empty set of triplets and compare with the target.
  brute: d => { const ts = d.triplets, m = ts.length; for (let mask = 1; mask < (1 << m); mask++) { const cur = [0, 0, 0]; for (let i = 0; i < m; i++) if (mask & (1 << i)) for (let k = 0; k < 3; k++) cur[k] = Math.max(cur[k], ts[i][k]); if (cur.join() === d.target.join()) return true; } return false; },
  run(d) {
    const ts = d.triplets, tg = d.target, F = [], s = rec(F), got = [false, false, false], state = [];
    const show = at => [
      G('triplets', ts.map((t, i) => t.map((v, k) => ({ v, c: state[i] === 'out' ? (v > tg[k] ? 'bad' : 'out') : state[i] === 'ok' ? (v === tg[k] ? 'hit' : 'pre') : i === at ? 'on' : '' }))), { rh: ts.map((_, i) => 'triplet ' + i), ch: ['pos 0', 'pos 1', 'pos 2'] }),
      A('target', tg, { cls: k => (got[k] ? 'hit' : '') }),
      A('got', got.map(g => (g ? 'yes' : 'no')), { cls: k => (got[k] ? 'hit' : '') }),
    ];
    const vars = () => [['got', got.map(g => (g ? 'T' : 'F')).join(' ')]];
    s(2, `Target is [${tg.join(', ')}]. got has one mark per position, all false. A mark means a usable triplet holds the target value there.`, show(-1), vars());
    ts.forEach((t, i) => {
      const big = [0, 1, 2].filter(k => t[k] > tg[k]);
      const ask = i <= 4 ? { ask: { q: `Triplet ${i} is [${t.join(', ')}]. The target is [${tg.join(', ')}]. Can this triplet be used?`, right: big.length ? 'No, it has a value above the target' : 'Yes, no value is above the target', wrong: [big.length ? 'Yes, no value is above the target' : 'No, it has a value above the target'] } } : {};
      if (big.length) {
        state[i] = 'out';
        s(4, `Triplet ${i} is [${t.join(', ')}]. Its ${t[big[0]]} in position ${big[0]} is above the target's ${tg[big[0]]}. A merge can never lower it, so skip the whole triplet.`, show(i), vars(), ask);
        return;
      }
      s(4, `Triplet ${i} is [${t.join(', ')}]. No value is above the target, so it is safe to merge.`, show(i), vars(), ask);
      const eq = [0, 1, 2].filter(k => t[k] === tg[k]);
      eq.forEach(k => { got[k] = true; }); state[i] = 'ok';
      s(6, eq.length ? `It equals the target in position${eq.length > 1 ? 's' : ''} ${listed(eq)}. got is now [${got.map(g => (g ? 'yes' : 'no')).join(', ')}].` : 'It equals the target in no position, so got does not change.', show(i), vars());
    });
    const res = got[0] && got[1] && got[2], miss = [0, 1, 2].filter(k => !got[k]);
    s(9, res ? 'All three positions are marked. Merging the usable triplets gives the target. Return true.' : `Position${miss.length === 1 ? '' : 's'} ${listed(miss)} ${miss.length === 1 ? 'is' : 'are'} not marked: no usable triplet holds the target value there. Return false.`, show(-1), vars(), { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 763,
  ask: 'Cut a string into as many parts as possible so that each letter appears in only one part. Return the sizes of the parts, in order.',
  signals: ['A sequence must be cut into the largest number of parts.', 'Every copy of a letter must stay inside one part.'],
  hints: ['If a part holds the letter a, how far must that part reach at least?', 'It must reach the last a. On the way there you meet other letters, and each of them may push the end further.', 'Record the last index of every letter. Walk the string and keep end as the furthest last index seen in this part. When i equals end, cut.'],
  idea: 'A part that holds a letter must reach the last copy of that letter. end is the furthest such position for all letters seen in the part. When the index reaches end, no letter of the part appears later. Cutting at that first chance makes each part as short as possible, which gives the most parts.',
  steps: ['Record the last index of each letter.', 'Set start = 0 and end = 0.', 'For each index i, set end to the larger of end and the last index of s[i].', 'If i equals end, the part is start to end. Save its size and set start = i + 1.', 'Return the sizes.'],
  cx: 'O(n) time. O(1) extra space, because the table has at most 26 letters.',
  traps: ['Cutting when the current letter is at its own last index. An earlier letter of the part may still appear later, so compare i with end.', 'Forgetting to move start after a cut. Every later size is then too large.', 'Recording the first index of each letter instead of the last one.'],
  follow: 'It is Merge Intervals (56) in disguise: each letter is an interval from its first to its last index, and the parts are the merged intervals.',
  fn: 'partitionLabels',
  code: [
    'function partitionLabels(s) {',
    '  const last = {};',
    '  for (let i = 0; i < s.length; i++) last[s[i]] = i;   // last index of each letter',
    '  const sizes = [];',
    '  let start = 0, end = 0;',
    '  for (let i = 0; i < s.length; i++) {',
    '    end = Math.max(end, last[s[i]]);     // the part must reach this far',
    '    if (i === end) {                     // no letter of the part appears later',
    '      sizes.push(end - start + 1);',
    '      start = i + 1;',
    '    }',
    '  }',
    '  return sizes;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'ababcbacadefegde' }, { s: 'eccbbbbdec' }, { s: 'abcab' }],
  gen: () => { const str = (n, pool) => Array.from({ length: n }, () => pick(pool.split(''))).join(''); if (Math.random() < 0.4) return { s: str(1 + Math.floor(Math.random() * 9), 'abcd') }; const pools = ['ab', 'cd', 'e', 'fg'].slice(0, 1 + Math.floor(Math.random() * 4)); return { s: pools.map(p => str(1 + Math.floor(Math.random() * 3), p)).join('').slice(0, 9) }; },
  tests: [[{ s: 'ababcbacadefegdehijhklij' }, [9, 7, 8]], [{ s: 'eccbbbbdec' }, [10]], [{ s: 'a' }, [1]], [{ s: 'abc' }, [1, 1, 1]], [{ s: 'abab' }, [4]], [{ s: 'aabbb' }, [2, 3]], [{ s: 'abcab' }, [5]]],
  // Slow and independent: a cut between two indexes is allowed when no letter is on both sides. Cut everywhere it is allowed.
  brute: d => { const s0 = d.s, out = []; let from = 0; for (let c = 1; c <= s0.length; c++) { const left = s0.slice(0, c), right = s0.slice(c); if (!left.split('').some(ch => right.includes(ch))) { out.push(c - from); from = c; } } return out; },
  run(d) {
    const str = d.s, n = str.length, F = [], s = rec(F), last = {}, sizes = [], cuts = [];
    for (let i = 0; i < n; i++) last[str[i]] = i;
    let start = 0, end = 0;
    const table = () => Object.keys(last).map(c => `${c}: ${last[c]}`);
    const show = (i, on) => [A('s', str.split(''), { cls: x => (x < start ? 'pre' : x === i ? 'on' : on && x <= end ? 'sel' : ''), ptrs: !on || !n ? [] : (start < n ? [{ n: 'start', i: start, c: 'p3' }] : []).concat([{ n: 'end', i: end, c: 'p2' }], i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : []) }), L('last index of each letter', table()), L('sizes', sizes)];
    s(3, n ? `One pass records the last index of each letter. For example "${str[0]}" last appears at index ${last[str[0]]}.` : 'The string is empty, so the table is empty too.', show(-1, false), []);
    s(5, 'The first part starts at index 0. end is how far the current part must reach; so far that is 0.', show(-1, true), [['start', start], ['end', end]]);
    let asked = 0;
    for (let i = 0; i < n; i++) {
      const c = str[i], old = end; end = Math.max(end, last[c]);
      const cut = i === end, quiet = !cut && asked >= 2 && end === old;
      s(quiet ? 8 : 7, end > old ? `"${c}" last appears at index ${last[c]}, which is past end = ${old}. The part must grow: end = ${end}.` : `"${c}" last appears at index ${last[c]}. That is not past end = ${end}, so end stays.${quiet ? ` i = ${i} is still before end, so no cut.` : ''}`, show(i, true), [['i', i], ['start', start], ['end', end]]);
      if (quiet) continue;
      const ask = cut || asked < 2 ? { ask: { q: `i = ${i} and end = ${end}. Can the part be cut after index ${i}?`, right: cut ? 'Yes, i has reached end' : 'No, a letter of the part appears later', wrong: [cut ? 'No, a letter of the part appears later' : 'Yes, i has reached end'] } } : {};
      if (!cut) asked++;
      if (!cut) { s(8, `i = ${i} is before end = ${end}. Some letter of this part appears again later, so no cut here.`, show(i, true), [['i', i], ['start', start], ['end', end]], ask); continue; }
      s(8, `i = ${i} equals end. No letter of this part appears after index ${i}, so the part can end here.`, show(i, true), [['i', i], ['start', start], ['end', end]], ask);
      sizes.push(end - start + 1); cuts.push(str.slice(start, end + 1)); const from = start; start = i + 1;
      s(10, `The part "${cuts[cuts.length - 1]}" runs from index ${from} to ${end}: size ${end - from + 1}. ${start < n ? 'The next part starts at index ' + start + '.' : 'That was the last letter.'}`, show(i, true), [['i', i], ['start', start], ['end', end]]);
    }
    s(13, n ? `${cuts.length === 1 ? 'The whole string is one part' : 'The parts are ' + cuts.map(c => '"' + c + '"').join(', ')}. Return [${sizes.join(', ')}].` : 'Nothing to cut. Return an empty list.', show(n, false), [], { end: true });
    F.res = sizes; return F;
  },
});

DSA.problem({
  num: 678,
  ask: 'A string holds "(", ")" and "*". Each star may act as an opening bracket, a closing bracket or nothing. Say whether some choice for the stars makes the brackets balanced.',
  signals: ['A wildcard can stand for several things, and you only need to know if any choice works.', 'Plain bracket matching needs one counter. Here the counter is not one known number.'],
  hints: ['Without stars, one counter of open brackets is enough. With stars, how many different counts are possible after each character?', 'The possible counts are always a whole range without gaps. So two numbers describe them: the smallest and the largest.', 'Keep lo and hi. An opening bracket raises both, a closing one lowers both, a star lowers lo and raises hi. Fail if hi drops below 0. Raise lo back to 0 if needed.'],
  idea: 'After each character, every count from lo to hi is reachable by some choice of stars. If hi is below 0, even the best choice has a closing bracket with no partner. A count below 0 is never allowed, so lo is cut off at 0. At the end the string works if 0 is in the range.',
  steps: ['Set lo = 0 and hi = 0: the fewest and the most open brackets possible.', 'For "(" add 1 to both. For ")" subtract 1 from both.', 'For "*" subtract 1 from lo and add 1 to hi.', 'If hi is below 0, return false.', 'If lo is below 0, set it to 0.', 'At the end, return true if lo is 0.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Letting lo stay negative. A negative count means a closing bracket came before its partner, which no choice may do. Without the reset, "*(" wrongly passes.', 'Only counting that stars plus opening brackets cover the closing ones. Order matters: in "*(" the star comes too early to close anything.', 'Testing hi at the end. For "(*" hi ends at 2, but the star can close the bracket. The right test is whether lo is 0.'],
  follow: 'A second accepted way uses two stacks of indexes, one for "(" and one for "*", and pairs each leftover "(" with a later star. It needs O(n) space. Trying all three meanings of every star is O(3^n).',
  fn: 'checkValidString',
  code: [
    'function checkValidString(s) {',
    '  let lo = 0, hi = 0;             // fewest and most open brackets possible so far',
    '  for (const c of s) {',
    "    if (c === '(') { lo++; hi++; }",
    "    else if (c === ')') { lo--; hi--; }",
    '    else { lo--; hi++; }          // star: closes, opens or is nothing',
    '    if (hi < 0) return false;     // too many closing brackets even in the best case',
    '    if (lo < 0) lo = 0;           // an open count can never be negative',
    '  }',
    '  return lo === 0;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: '(*))' }, { s: '(()*(' }, { s: '*))(*' }],
  gen: () => ({ s: Array.from({ length: Math.floor(Math.random() * 9) }, () => pick(['(', '(', ')', ')', '*', '*', '*'])).join('') }),
  tests: [[{ s: '()' }, true], [{ s: '(*)' }, true], [{ s: '(*))' }, true], [{ s: '' }, true], [{ s: '*' }, true], [{ s: '(' }, false], [{ s: '*(' }, false], [{ s: ')*' }, false], [{ s: '(()*(' }, false], [{ s: '**((' }, false], [{ s: '((**' }, true]],
  // Slow and independent: try all three meanings of every star and check each result with a plain counter.
  brute: d => { const go = (i, open) => { if (open < 0) return false; if (i === d.s.length) return open === 0; const c = d.s[i]; if (c === '(') return go(i + 1, open + 1); if (c === ')') return go(i + 1, open - 1); return go(i + 1, open + 1) || go(i + 1, open - 1) || go(i + 1, open); }; return go(0, 0); },
  run(d) {
    const str = d.s, n = str.length, F = [], s = rec(F); let lo = 0, hi = 0, res = null;
    const counts = Array.from({ length: n + 1 }, (_, x) => x), rng = () => `${neg(lo)} to ${neg(hi)}`;
    const show = i => [A('s', str.split(''), { cls: x => (x === i ? 'on' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < n ? [{ n: 'c', i, c: 'p1' }] : [] }), A('possible numbers of open brackets (marked)', counts, { cls: x => (x >= lo && x <= hi ? 'sel' : '') })];
    const vars = () => [['lo', neg(lo)], ['hi', neg(hi)]];
    s(2, 'Nothing is read yet, so the number of open brackets can only be 0. lo and hi are the two ends of the range of possible numbers.', show(-1), vars());
    for (let i = 0; i < n; i++) {
      const c = str[i], was = rng(), opt = [`${neg(lo + 1)} to ${neg(hi + 1)}`, `${neg(lo - 1)} to ${neg(hi - 1)}`, `${neg(lo - 1)} to ${neg(hi + 1)}`], k = c === '(' ? 0 : c === ')' ? 1 : 2;
      const ask = i <= 5 ? { ask: { q: `The range is ${was}. The next character is "${c}". What is the range right after it, before any check?`, right: opt[k], wrong: opt.filter((_, j) => j !== k) } } : {};
      if (k === 0) { lo++; hi++; s(4, `"(" opens a bracket in every case, so both ends go up by 1. The range was ${was} and is now ${rng()}.`, show(i), vars(), ask); }
      else if (k === 1) { lo--; hi--; s(5, `")" closes a bracket in every case, so both ends go down by 1. The range was ${was} and is now ${rng()}.`, show(i), vars(), ask); }
      else { lo--; hi++; s(6, `A star may close (lo − 1), open (hi + 1) or be nothing. The range was ${was} and grows to ${rng()}.`, show(i), vars(), ask); }
      if (hi < 0) { res = false; s(7, `hi is ${neg(hi)}. Even with every star used as "(", this ")" has no partner. Return false.`, show(i), vars(), { end: true }); break; }
      if (lo < 0) { lo = 0; s(8, `lo was −1, but a count below 0 is never allowed. Drop that case: lo = 0. The range is now ${rng()}.`, show(i), vars()); }
    }
    if (res === null) {
      res = lo === 0;
      s(10, res ? `lo is 0, so some choice of stars leaves no bracket open. Return true.` : `lo is ${lo}. Even with stars closing as much as they can, ${plural(lo, 'bracket')} would stay open. Return false.`, show(n), vars(), { end: true });
    }
    F.res = res; return F;
  },
});
})();
