// Sorting and selection, part 1: sort first, a correct comparator, merge sort, and buckets.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/sort-1.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const shown = c => (c === ' ' ? '␣' : c);

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 274, anim: 'hidx',
  ask: 'Each number is how many times one paper was cited. Find the largest h such that at least h papers have h or more citations each.',
  signals: ['The answer depends on how many values are at least some size, not on their positions.', 'The order of the input does not matter, so you are free to sort it.'],
  hints: ['The order of the papers does not matter. Which order would make "how many papers have at least this many citations" easy to read?', 'Sort from most cited to least cited. Then the paper at place k, counting from 1, tells you something about the first k papers.', 'After that sort, walk from the left. While the paper at place h + 1 has at least h + 1 citations, add 1 to h. Stop at the first paper that fails.'],
  idea: 'After sorting from most cited to least, the first k papers are the k best ones. If the paper at place k has at least k citations, all k of them do. The values never rise while k grows, so once the test fails it never passes again.',
  steps: ['Sort the citations from largest to smallest.', 'Start with h = 0.', 'While index h is inside the array and its value is at least h + 1, add 1 to h.', 'Return h.'],
  cx: 'O(n log n) time for the sort. O(1) extra space besides the sort.',
  traps: ['Comparing with h instead of h + 1. Index h is paper number h + 1, so it needs h + 1 citations.', 'Calling sort with no comparator. JavaScript then sorts numbers as text, and 10 comes before 9.', 'Returning a citation count. The answer is a number of papers.'],
  follow: 'They ask for O(n): count papers per citation number, with every count above n placed in bucket n. Then walk from n down and add the counts. If the input is already sorted (275), use binary search.',
});
DSA.problem({
  num: 179, anim: 'largestnum',
  ask: 'Arrange a list of non-negative whole numbers so that, written one after another, they form the largest possible number. Return it as a string.',
  signals: ['You must put items in the best order, and the usual "bigger first" rule gives a wrong answer.', 'The result is built by joining the items, so only the order between two neighbours matters.'],
  hints: ['Sorting from largest to smallest fails for 3 and 30. Which of the two should come first, and how can you tell?', 'For two numbers there are only two ways to join them. Write both and see which text is larger.', 'Turn the numbers into strings. Sort so that a comes before b when a + b is larger than b + a. Join the result. If it starts with 0, return "0".'],
  idea: 'For two neighbours, the better order is the one whose joined text is larger. This rule is consistent: if a goes before b and b goes before c, then a goes before c. So sorting with it gives an order in which no swap of neighbours can help.',
  steps: ['Turn every number into a string.', 'Sort with a comparator: a goes first when a + b is larger than b + a.', 'Join the strings.', 'If the first character is 0, all numbers were 0, so return "0".'],
  cx: 'O(n log n) comparisons, and each comparison joins two short strings.',
  traps: ['Sorting by numeric value or by plain text order, largest first. Both put 30 before 3, but 330 is larger than 303.', 'Returning "00" when the input is all zeroes. The answer must be "0".', 'A comparator that returns only true or false. sort needs a negative number, zero or a positive number.'],
  follow: 'They ask why the comparator is safe. The short answer: it is transitive, so the sort cannot be confused. Both joined strings have the same length, so comparing them as text is the same as comparing them as numbers.',
});
DSA.problem({
  num: 912, anim: 'msort',
  ask: 'Sort an array of whole numbers from smallest to largest. Do not call the built-in sort. The method must take O(n log n) time in every case.',
  signals: ['You must write the sort yourself, with a promised O(n log n) worst case.', 'Two sorted parts can be joined in one pass. That is the merge step.'],
  hints: ['One value alone is already sorted. How can two sorted pieces become one sorted piece quickly?', 'Look only at the front of each piece. The smaller of the two fronts is the smallest value left. Take it and repeat.', 'Start with runs of width 1. Merge neighbouring runs into runs of width 2, then 4, then 8. Stop when one run covers the whole array.'],
  idea: 'Merging two sorted runs gives one sorted run, because the smallest value left is always at the front of one of them. Each pass doubles the run length. After about log n passes, one run covers the whole array.',
  steps: ['Set the run width w to 1.', 'For each pair of neighbouring runs of width w, merge them.', 'To merge: copy both runs, then write back the smaller front value each time.', 'When one copy is used up, write back the rest of the other.', 'Double w and repeat while w is smaller than n.'],
  cx: 'O(n log n) time in every case, O(n) extra space for the copies.',
  traps: ['Taking from the right run when the two fronts are equal. The sort still works but is no longer stable.', 'Forgetting to copy the rest of a run after the other one is used up.', 'Letting the last run go past the end of the array. Its end must be cut at n.'],
  follow: 'They ask why not quicksort: a bad pivot makes it O(n²), and the tests include such inputs. The top-down version with recursion is equally good. Heap sort gives O(n log n) with O(1) extra space.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 164,
  ask: 'Imagine the array sorted. Return the largest difference between two values that are next to each other in that order. Return 0 for fewer than two values. Use linear time and linear extra space.',
  signals: ['A question about sorted order, but sorting is not allowed because the time must be O(n).', 'Only the largest gap is wanted, not the sorted array itself.'],
  hints: ['There are n values between the smallest and the largest. Can all the gaps between neighbours be small at the same time?', 'The n − 1 gaps add up to largest minus smallest, so the biggest gap is at least the average gap. Two values closer than that can never be the answer.', 'Make buckets narrower than the average gap. Keep only the smallest and largest value of each bucket. The answer is a gap from the largest of one bucket to the smallest of the next bucket that has values.'],
  idea: 'The largest gap is at least the average gap, (hi − lo) / (n − 1). Each bucket is narrower than that, so two values in one bucket are too close to be the answer. The answer must lie between two buckets, and for that only each bucket’s smallest and largest value matter.',
  steps: ['Find the smallest value lo and the largest value hi. If they are equal, return 0.', 'Set the bucket width to (hi − lo) / (n − 1), rounded down, and at least 1.', 'Put each value x into bucket (x − lo) / width, rounded down. Keep only the smallest and largest value of each bucket.', 'Walk the buckets in order and skip the empty ones.', 'For each bucket with values, compare its smallest value minus the largest value of the bucket before. Keep the biggest result.'],
  cx: 'O(n) time, O(n) extra space. There are at most about 2n buckets.',
  traps: ['Looking for the gap inside one bucket. The answer is between buckets, so only min and max of each bucket are needed.', 'Not skipping empty buckets. The largest gap often jumps over one or more of them.', 'A bucket width of 0 when the values are close together. That divides by zero, so use at least 1.', 'Forgetting the cases with one value, or with all values equal.'],
  follow: 'The other accepted answer is radix sort: sort by each digit with counting sort, then scan neighbours. That is O(n × digits). Say why buckets win here: the full sorted order is never needed.',
  fn: 'maximumGap',
  code: [
    'function maximumGap(nums) {',
    '  const n = nums.length;',
    '  if (n < 2) return 0;',
    '  const lo = Math.min(...nums), hi = Math.max(...nums);',
    '  if (lo === hi) return 0;',
    '  const size = Math.max(1, Math.floor((hi - lo) / (n - 1)));   // width of one bucket',
    '  const count = Math.floor((hi - lo) / size) + 1;              // number of buckets',
    '  const mins = new Array(count).fill(Infinity);',
    '  const maxs = new Array(count).fill(-Infinity);',
    '  for (const x of nums) {',
    '    const b = Math.floor((x - lo) / size);     // the bucket of x',
    '    mins[b] = Math.min(mins[b], x);',
    '    maxs[b] = Math.max(maxs[b], x);',
    '  }',
    '  let best = 0, prev = maxs[0];',
    '  for (let b = 1; b < count; b++) {',
    '    if (mins[b] === Infinity) continue;        // empty bucket: skip it',
    '    best = Math.max(best, mins[b] - prev);     // gap between two buckets',
    '    prev = maxs[b];',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [3, 6, 9, 1] }, { nums: [1, 20, 3, 18, 7] }, { nums: [5, 5, 5] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 7), 1, pick([4, 9, 15, 30])) }),
  tests: [[{ nums: [3, 6, 9, 1] }, 3], [{ nums: [10] }, 0], [{ nums: [1, 10000000] }, 9999999], [{ nums: [5, 5, 5] }, 0], [{ nums: [1, 1, 1, 5] }, 4], [{ nums: [1, 3, 100] }, 97], [{ nums: [0, 2, 4, 6] }, 2], [{ nums: [7, 2] }, 5], [{ nums: [] }, 0], [{ nums: [1, 2, 3, 4, 5, 6, 8] }, 2], [{ nums: [100, 3, 2, 1] }, 97]],
  brute: d => { const a = d.nums.slice().sort((x, y) => x - y); let best = 0; for (let i = 1; i < a.length; i++) if (a[i] - a[i - 1] > best) best = a[i] - a[i - 1]; return best; },
  run(d) {
    const nums = d.nums.slice(), n = nums.length, F = [], s = rec(F);
    const arr = (cur, done) => A('nums', nums, { cls: i => (i === cur ? 'on' : i < done ? 'pre' : ''), ptrs: cur >= 0 && cur < n ? [{ n: 'x', i: cur, c: 'p1' }] : [] });
    if (n < 2) { s(3, `There ${n === 1 ? 'is only one value' : 'are no values'}, so there is no pair of neighbours. Return 0.`, [arr(-1, 0)], [['n', n]], { end: true }); F.res = 0; return F; }
    const lo = Math.min(...nums), hi = Math.max(...nums);
    s(4, `The smallest value is ${lo} and the largest is ${hi}. The ${plural(n - 1, 'gap')} between sorted neighbours add up to ${hi - lo}.`, [A('nums', nums, { cls: (i, v) => (v === lo || v === hi ? 'sel' : '') })], [['n', n], ['lo', lo], ['hi', hi]]);
    if (lo === hi) { s(5, `lo and hi are both ${lo}, so all values are equal. Every gap is 0.`, [arr(-1, n)], [['lo', lo], ['hi', hi]], { end: true }); F.res = 0; return F; }
    const size = Math.max(1, Math.floor((hi - lo) / (n - 1))), count = Math.floor((hi - lo) / size) + 1;
    const mins = new Array(count).fill(Infinity), maxs = new Array(count).fill(-Infinity);
    const cell = v => (v === Infinity || v === -Infinity ? '·' : v);
    const range = k => (size === 1 ? String(lo + k) : `${lo + k * size}–${lo + (k + 1) * size - 1}`);
    // on: the bucket being used now. from: the bucket whose max is prev. upto: buckets before it are done.
    const table = (on, from, upto) => G('buckets (the heading is the range of values; · means empty)', [
      mins.map((v, k) => ({ v: cell(v), c: k === on ? 'on' : k < upto ? 'pre' : '' })),
      maxs.map((v, k) => ({ v: cell(v), c: k === from ? 'r2' : k === on ? 'on' : k < upto ? 'pre' : '' })),
    ], { rh: ['min', 'max'], ch: mins.map((_, k) => `${k}: ${range(k)}`) });
    const avg = (hi - lo) / (n - 1), avgTxt = Number.isInteger(avg) ? String(avg) : avg.toFixed(2);
    s(6, `The average gap is ${hi - lo} / ${n - 1} = ${avgTxt}, so the largest gap is at least that. Bucket width ${size} keeps two values of one bucket closer than that.`, [arr(-1, 0)], [['lo', lo], ['hi', hi], ['size', size]]);
    s(9, `${count} buckets of width ${size} cover ${lo} to ${hi}. Each bucket remembers only its smallest and its largest value.`, [arr(-1, 0), table(-1, -1, 0)], [['size', size], ['count', count]]);
    let bAsked = 0;
    nums.forEach((x, i) => {
      const b = Math.floor((x - lo) / size);
      const wrong = [b + 1, b - 1, b + 2].filter(k => k >= 0).slice(0, 2).map(String);
      const ask = bAsked < 2 && nums.indexOf(x) === i && bAsked++ >= 0 ? { ask: { q: `x = ${x}. The smallest value is ${lo} and a bucket is ${size} wide. Which bucket gets ${x}?`, right: String(b), wrong } } : {};
      const first = mins[b] === Infinity;
      mins[b] = Math.min(mins[b], x); maxs[b] = Math.max(maxs[b], x);
      s(13, `(${x} − ${lo}) / ${size}, rounded down, is ${b}. ${first ? `Bucket ${b} was empty, so ${x} is its min and its max.` : `Bucket ${b} now has min ${mins[b]} and max ${maxs[b]}.`}`, [arr(i, i), table(b, -1, 0)], [['x', x], ['b', b]], ask);
    });
    let best = 0, prev = maxs[0], from = 0, asked = 0, pair = null;
    s(15, `Now walk the buckets from left to right. Bucket 0 always holds the smallest value, ${lo}. prev is its largest value, ${prev}.`, [arr(-1, n), table(-1, 0, 1)], [['best', best], ['prev', prev]]);
    for (let b = 1; b < count; b++) {
      if (mins[b] === Infinity) {
        s(17, `Bucket ${b} is empty, so skip it. prev stays ${prev}. The gap grows across this bucket.`, [arr(-1, n), table(b, from, b)], [['b', b], ['best', best], ['prev', prev]], asked++ < 4 ? { ask: { q: `Bucket ${b} has no values. What happens?`, right: `Skip it; prev stays ${prev}`, wrong: ['Return best now', 'Set prev to 0'] } } : {});
        continue;
      }
      const gap = mins[b] - prev, was = best, inside = `${maxs[b]} − ${mins[b]} = ${maxs[b] - mins[b]}`;
      const ask = asked++ < 4 ? { ask: { q: `Bucket ${b} has min ${mins[b]} and max ${maxs[b]}. prev is ${prev}. Which gap is checked?`, right: `${mins[b]} − ${prev} = ${gap}`, wrong: [inside, `${maxs[b]} − ${prev} = ${maxs[b] - prev}`].filter((w, k, all) => all.indexOf(w) === k && w !== `${mins[b]} − ${prev} = ${gap}`).concat('No gap is checked').slice(0, 2) } } : {};
      best = Math.max(best, gap);
      if (best > was) pair = [prev, mins[b]];
      const p0 = prev; prev = maxs[b];
      s(19, `Gap between buckets: ${mins[b]} − ${p0} = ${gap}. ${best > was ? `That is the best so far.` : `Not bigger than ${best}.`} prev moves to ${prev}, the max of bucket ${b}.`, [arr(-1, n), table(b, from, b)], [['b', b], ['best', best], ['prev', prev]], ask);
      from = b;
    }
    s(21, `The largest gap is ${best}, between ${pair[0]} and ${pair[1]}. No value was ever sorted.`, [A('nums', nums, { cls: (i, v) => (v === pair[0] || v === pair[1] ? 'hit' : 'pre') }), table(-1, -1, count)], [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 451,
  ask: 'Reorder the characters of a string so that the most frequent character comes first, then the next most frequent, and so on. Equal characters must stay together. Any order is fine between characters with the same count.',
  signals: ['The order depends on how often each character appears, not on the character itself.', 'A count can never be larger than the length of the string, so counts fit in a small range.'],
  hints: ['You need two facts: how often each character appears, and which characters appear most. Which one do you find first?', 'A count is a whole number from 1 to n. With keys in such a small range, you can place items by their key and never compare two of them.', 'Count every character with a map. Make n + 1 buckets and put each character into the bucket of its count. Read the buckets from n down to 1 and write each character as many times as its count.'],
  idea: 'Every count is between 1 and n, so a bucket per count holds each character in the right group. Reading the buckets from the largest count down gives the characters in the wanted order. No two characters are ever compared.',
  steps: ['Count every character with a map.', 'Make n + 1 empty buckets. Bucket f is for characters that appear f times.', 'Put each character into the bucket of its count.', 'Walk f from n down to 1.', 'For each character in bucket f, add it f times to the answer.'],
  cx: 'O(n) time, O(n) extra space.',
  traps: ['Treating "A" and "a" as the same character. They are different and are counted apart.', 'Writing each character once. It must be written as many times as it appears.', 'Sorting the characters of the string by count only. Different characters with the same count can then stay mixed, as in "abab".', 'Making only n buckets. A string of one repeated character needs bucket n.'],
  follow: 'Sorting the map entries by count is also accepted: O(n + k log k) for k different characters. For "top k frequent" (347) the same buckets stop early after k items.',
  fn: 'frequencySort',
  code: [
    'function frequencySort(s) {',
    '  const count = new Map();',
    '  for (const ch of s) count.set(ch, (count.get(ch) || 0) + 1);',
    '  // buckets[f] holds the characters that appear exactly f times',
    '  const buckets = Array.from({ length: s.length + 1 }, () => []);',
    '  for (const [ch, f] of count) buckets[f].push(ch);',
    "  let out = '';",
    '  for (let f = s.length; f >= 1; f--) {',
    '    for (const ch of buckets[f]) out += ch.repeat(f);',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'tree' }, { s: 'cccaaa' }, { s: 'Aabbbc' }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 8), letters = pick([['a', 'b'], ['a', 'b', 'c'], ['x', 'y', 'z', 'A', 'a']]); return { s: Array.from({ length: n }, () => pick(letters)).join('') }; },
  tests: [[{ s: 'tree' }, 'eetr'], [{ s: 'a' }, 'a'], [{ s: 'cccaaa' }, 'aaaccc'], [{ s: 'Aabb' }, 'bbAa'], [{ s: 'zzzz' }, 'zzzz'], [{ s: 'abab' }, 'aabb'], [{ s: 'a1a1b' }, 'aa11b'], [{ s: 'bbaAaA' }, 'bbaaAA'], [{ s: 'loveleetcode' }, 'eeeeoollvtcd']],
  // Slow and independent: again and again, find the character that is most frequent in what is left, write all its copies, remove them.
  brute: d => { let rest = d.s, out = ''; while (rest.length) { let top = rest[0], most = 0; for (const c of rest) { const k = rest.split(c).length - 1; if (k > most) { most = k; top = c; } } out += top.repeat(most); rest = rest.split(top).join(''); } return out; },
  // Many answers are right. A valid answer uses the same characters, keeps equal ones together, and its group sizes never grow.
  same: (got, want, d) => {
    if (typeof got !== 'string' || got.length !== d.s.length || got.split('').sort().join('') !== d.s.split('').sort().join('')) return false;
    const seen = new Set(); let last = Infinity;
    for (let i = 0; i < got.length;) { let j = i; while (j < got.length && got[j] === got[i]) j++; if (seen.has(got[i]) || j - i > last) return false; seen.add(got[i]); last = j - i; i = j; }
    return true;
  },
  run(d) {
    const str = d.s, n = str.length, F = [], s = rec(F), count = new Map(), buckets = Array.from({ length: n + 1 }, () => []);
    let out = '', placed = 0;
    const text = (cur, done) => A('s', str.split('').map(shown), { cls: i => (i === cur ? 'on' : i < done ? 'pre' : ''), ptrs: cur >= 0 && cur < n ? [{ n: 'ch', i: cur, c: 'p1' }] : [] });
    const counts = on => { const e = [...count]; return G('count', [e.map(([c, k], i) => ({ v: k, c: c === on ? 'on' : i < placed ? 'pre' : '' }))], { ch: e.map(([c]) => shown(c)) }); };
    const bk = (onF, doneAbove) => { const rows = [], rh = []; for (let f = n; f >= 1; f--) { rh.push('f = ' + f); rows.push([{ v: buckets[f].length ? buckets[f].map(shown).join(' ') : '·', c: f === onF ? 'on' : f > doneAbove ? 'pre' : '' }]); } return G('buckets (· means empty)', rows, { rh }); };
    const result = () => L('out', out.split('').map(shown));
    s(2, 'First count how often each character appears. The map starts empty.', [text(-1, 0)], []);
    str.split('').forEach((ch, i) => {
      count.set(ch, (count.get(ch) || 0) + 1);
      if (n <= 12 || i === n - 1) s(3, count.get(ch) === 1 ? `"${shown(ch)}" at index ${i} is new: its count is 1.` : `"${shown(ch)}" at index ${i} was seen before: its count is now ${count.get(ch)}.`, [text(i, i), counts(ch)], [['ch', shown(ch)], ['count', count.get(ch)]]);
    });
    s(5, `A count is at least 1 and at most ${n}, the length of s. So make buckets 0 to ${n}, one for each possible count. Bucket 0 is never used.`, [text(-1, n), counts(null), bk(-1, n)], [['n', n]]);
    [...count].forEach(([ch, f], i) => {
      const ask = i < 2 ? { ask: { q: `"${shown(ch)}" appears ${plural(f, 'time')}. Which bucket gets it?`, right: `Bucket ${f}`, wrong: [`Bucket ${f + 1}`, i > 0 ? `Bucket ${i}` === `Bucket ${f}` ? 'Bucket 0' : `Bucket ${i}` : 'Bucket 0'] } } : {};
      buckets[f].push(ch); placed = i + 1;
      s(6, `"${shown(ch)}" appears ${plural(f, 'time')}, so it goes into bucket ${f}.${buckets[f].length > 1 ? ` It shares the bucket with ${plural(buckets[f].length - 1, 'other character')}.` : ''}`, [counts(ch), bk(f, n)], [['ch', shown(ch)], ['f', f]], ask);
    });
    s(7, 'Every character is in the bucket of its count. Start with an empty answer.', [counts(null), bk(-1, n), result()], [['out', '""']]);
    let emptyFrom = -1, asked = 0;
    for (let f = n; f >= 1; f--) {
      if (!buckets[f].length) {
        if (emptyFrom < 0) emptyFrom = f;
        if (f === 1 || buckets[f - 1].length) { s(8, emptyFrom === f ? `Bucket ${f} is empty: no character appears ${plural(f, 'time')}. Nothing is written.` : `Buckets ${emptyFrom} down to ${f} are empty. No character has one of these counts, so nothing is written.`, [bk(f, f), result()], [['f', f], ['out', `"${out}"`]]); emptyFrom = -1; }
        continue;
      }
      for (const ch of buckets[f]) {
        const others = [...count].filter(([c, k]) => c !== ch && !out.includes(c) && k !== f).map(([c, k]) => `"${shown(c)}" ${plural(k, 'time')}`).slice(0, 1);
        const right = `"${shown(ch)}" ${plural(f, 'time')}`;
        const ask = asked++ < 2 ? { ask: { q: `f = ${f}. The next character in bucket ${f} is "${shown(ch)}". What is added to out?`, right, wrong: [`"${shown(ch)}" ${plural(f === 1 ? 2 : 1, 'time')}`].concat(others.length ? others : [`Nothing: bucket ${f} is skipped`]) } } : {};
        out += ch.repeat(f);
        s(9, `Take "${shown(ch)}" from bucket ${f}. Write it ${plural(f, 'time')}: out is now "${out}".`, [bk(f, f), result()], [['f', f], ['ch', shown(ch)], ['out', `"${out}"`]], ask);
      }
    }
    s(11, `All buckets are read from the largest count down. The answer is "${out}".`, [text(-1, n), counts(null), result()], [['out', `"${out}"`]], { end: true });
    F.res = out; return F;
  },
});
})();
