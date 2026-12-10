// Hash maps and sets, part 1: look for the partner, one key for equal things, sets, counting.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/hash-1.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// The letters that appear in the given strings, in a to z order. Only these columns of a count table are drawn.
const lettersOf = (...strs) => [...new Set(strs.join('').split(''))].sort();
// A count table: one column per letter. `on` is the letter touched in this frame.
const countTable = (label, letters, count, on, cls) => G(label, [letters.length ? letters.map(ch => ({ v: count[ch] || 0, c: ch === on ? cls || 'on' : '' })) : [{ v: '·', c: '' }]], { ch: letters.length ? letters : ['–'] });

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 1, anim: 'twosum',
  ask: 'Find two different positions in an array whose values add up to a target. Return the two indexes.',
  signals: ['You need a pair, and one member of the pair fixes what the other must be.', 'The array is not sorted, and they want better than checking every pair.'],
  hints: ['Fix one value. What exact value must its partner have?', 'The partner is target minus the value. You need to know quickly whether that number came earlier, and at which index.', 'Walk once with a map from value to index. For each value, look up target minus it. If it is there, return both indexes. Otherwise store the current value.'],
  idea: 'Every pair has a left member and a right member. When the walk reaches the right member, the left one is already in the map. So each pair is found at its right member, with one lookup.',
  steps: ['Make an empty map from value to index.', 'For each index i, compute need = target − a[i].', 'If need is in the map, return its index and i.', 'Otherwise store a[i] with index i and go on.'],
  cx: 'O(n) time, O(n) space for the map.',
  traps: ['Storing the value before the lookup. With target 6, a single 3 then pairs with itself.', 'Returning the values when the question asks for the indexes.', 'Sorting first: it loses the original indexes unless you keep them next to the values.'],
  follow: 'LeetCode promises exactly one answer, so the final "return null" of this code is never reached. If the array is already sorted (167), two pointers from both ends need only O(1) space.',
});
DSA.problem({
  num: 49, anim: 'anagrams',
  ask: 'Put words that are anagrams of each other into the same group. Two words are anagrams when they use the same letters the same number of times. Return the groups in any order.',
  signals: ['Things count as equal when their order is ignored.', 'You must group many items, not compare only two.'],
  hints: ['Comparing every word with every other word is slow. What could you compute from one word alone?', 'Compute something that is the same for every anagram of a word and different for all other words. Then equal words meet in a map.', 'For each word, count its 26 letters and join the counts into a string. Use that string as the map key and push the word into the list stored under it.'],
  idea: 'Two words are anagrams exactly when their letter counts are equal. So the counts are a fair key: anagrams get the same key and other words never do. The map then does all the grouping.',
  steps: ['Make an empty map from key to list of words.', 'For each word, count how often each of the 26 letters appears.', 'Join the 26 counts with a separator to make the key.', 'Add the word to the list under that key, making the list first if needed.', 'Return all the lists.'],
  cx: 'O(n × k) time and space, for n words of length up to k.',
  traps: ['Joining the counts with no separator. Counts 1 and 11 then look the same as 11 and 1.', 'Using the array itself as a map key. JavaScript compares arrays by identity, so every word gets its own group.'],
  follow: 'The shorter version sorts the letters of each word and uses that as the key. It costs O(n × k log k), which is fine to say first.',
});
DSA.problem({
  num: 128, anim: 'consec',
  ask: 'In an unsorted array, find the length of the longest run of numbers that follow each other, such as 1, 2, 3, 4. The numbers can be anywhere in the array. It must run in O(n) time.',
  signals: ['Consecutive values, but O(n) is demanded, so sorting is not allowed.', 'You only need to ask "is this number present?" many times.'],
  hints: ['A set answers "is x present?" in one step. Which questions would you ask it to follow a run?', 'Counting a run from every number repeats work. From which single number of a run is it enough to count?', 'Put all numbers in a set. For each x whose x − 1 is not in the set, count upward while the next number is in the set. Keep the longest count.'],
  idea: 'Each run has exactly one start: the number whose smaller neighbour is missing. Counting only from starts walks every run once. All other numbers are dropped after one lookup, so the total work is O(n).',
  steps: ['Put every number into a set.', 'For each x in the set, skip it if x − 1 is also in the set.', 'Otherwise walk y upward from x while y + 1 is in the set.', 'The run length is y − x + 1. Keep the largest.'],
  cx: 'O(n) time, O(n) space.',
  traps: ['Leaving out the check for x − 1. Every number then walks its run again, which is O(n²) on one long run.', 'Looping over the array instead of the set. Many copies of one start then walk the same run many times.', 'Sorting first. It works but it is O(n log n), which the question forbids.'],
  follow: 'They may ask why two nested loops are still O(n). The inner loop runs only from starts, so each number is stepped over once in total.',
});
DSA.problem({
  num: 347, anim: 'topk',
  ask: 'Return the k values that appear most often in an array. The order of the answer does not matter.',
  signals: ['"Most frequent" or "top k" by how often something appears.', 'They ask for better than O(n log n), so sorting all counts is not the goal.'],
  hints: ['First you need to know how often each value appears. Which structure gives that in one pass?', 'A count can never be larger than n. So the counts are small numbers, and small numbers can be array indexes.', 'Count with a map. Make n + 1 buckets and put each value into the bucket with its count as index. Read buckets from the highest index down until you have k values.'],
  idea: 'No value can appear more than n times, so an array of n + 1 buckets has a place for every count. Reading the buckets from high to low gives the values from most to least frequent without sorting.',
  steps: ['Count each value with a map.', 'Make n + 1 empty buckets. Index c holds the values that appear c times.', 'Put every distinct value into its bucket.', 'Walk the buckets from index n down and collect values until there are k.'],
  cx: 'O(n) time, O(n) space.',
  traps: ['Making only n buckets. A value that fills the whole array needs index n.', 'Indexing buckets by value instead of by count. Values can be huge or negative; counts cannot.', 'Taking a whole bucket can give more than k values when counts tie. Cut the answer to k at the end.'],
  follow: 'The other standard answer keeps a min-heap of size k over the counts: O(n log k). It is better when the data arrives as a stream.',
});
DSA.problem({
  num: 380, anim: 'rset',
  ask: 'Design a set with three operations: insert a value, remove a value, and return a random value. Each must take O(1) time on average. Every stored value must be equally likely to be returned.',
  signals: ['A design question where every operation must be O(1).', 'Random pick needs positions, but search and delete need a hash map: two structures must work together.'],
  hints: ['A hash set gives fast insert and remove. Why can it not give a fair random value in one step?', 'An array gives a random value by index. Its weak point is deleting from the middle. From which place is deleting cheap?', 'Keep the values in an array and a map from value to its index. To remove, copy the last value into the hole, update its index in the map, then pop the array.'],
  idea: 'The array has no gaps, so a random index is a fair random value. The map tells where any value sits. Removing by moving the last value into the hole keeps the array without gaps and touches only two places.',
  steps: ['Keep an array vals and a map pos from value to its index in vals.', 'insert: if the value is in pos, return false. Otherwise push it and store its index.', 'remove: if the value is not in pos, return false. Read its index i and the last value.', 'Write the last value at index i and store i for it in pos.', 'Pop the array and delete the removed value from pos.', 'getRandom: return vals at a random index.'],
  cx: 'O(1) average time for each operation, O(n) space.',
  traps: ['Deleting the removed value from the map before updating the last value. When both are the same value, the entry comes back as a stale index.', 'Using splice to remove from the middle. It shifts every later value, which is O(n).', 'Forgetting to update the moved value in the map. Its old index now points past the end.'],
  follow: 'The shown class has no constructor line; the real one starts with empty vals and pos. With duplicates allowed (381), the map holds a set of indexes for each value.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 219,
  ask: 'Decide whether an array holds two equal values whose indexes are at most k apart. Return true or false.',
  signals: ['You look for a pair of equal values with a limit on how far apart they are.', 'For each value only its nearest earlier copy can matter.'],
  hints: ['Stand on one value. Which earlier copy of it is the best partner to test?', 'The closest earlier copy is the latest one. If that one is too far, every older copy is even farther.', 'Keep a map from value to its latest index. For each value, compare the current index with the stored one. Return true if the gap is at most k, otherwise store the current index.'],
  idea: 'For the value at index i, the nearest earlier copy gives the smallest gap. The map always holds that nearest copy, because each visit overwrites the older index. So one lookup per value tests the best possible partner.',
  steps: ['Make an empty map from value to its latest index.', 'For each index i, read the value x.', 'If x is in the map and i minus its stored index is at most k, return true.', 'Otherwise store i as the latest index of x.', 'If the walk ends, return false.'],
  cx: 'O(n) time, O(n) space for the map.',
  traps: ['Keeping the first index of a value instead of the latest. Take [1, 0, 1, 1] with k = 1. The last 1 is too far from index 0, but index 2 is right next to it.', 'Writing < k instead of <= k. A gap of exactly k is allowed.', 'Comparing the values with k. The limit is on the indexes.'],
  follow: 'A second way keeps a set of only the last k values, a sliding window. It uses O(k) space, which is better when k is small.',
  fn: 'containsNearbyDuplicate',
  code: [
    'function containsNearbyDuplicate(nums, k) {',
    '  const last = new Map();                  // value -> its latest index',
    '  for (let i = 0; i < nums.length; i++) {',
    '    const x = nums[i];',
    '    if (last.has(x) && i - last.get(x) <= k) return true;',
    '    last.set(x, i);                        // the newest copy is the closest one',
    '  }',
    '  return false;',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [1, 2, 3, 1, 2, 3], k: 2 }, { nums: [1, 0, 0, 4, 1], k: 1 }, { nums: [4, 7, 5, 4], k: 3 }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 8), 1, 6), k: Math.floor(Math.random() * 4) }),
  tests: [[{ nums: [1, 2, 3, 1], k: 3 }, true], [{ nums: [1, 0, 1, 1], k: 1 }, true], [{ nums: [1, 2, 3, 1, 2, 3], k: 2 }, false], [{ nums: [1], k: 0 }, false], [{ nums: [5, 5], k: 0 }, false], [{ nums: [1, 0, 0, 1, 1], k: 1 }, true]],
  brute: d => { for (let i = 0; i < d.nums.length; i++) for (let j = i + 1; j < d.nums.length; j++) if (d.nums[i] === d.nums[j] && j - i <= d.k) return true; return false; },
  run(d) {
    const a = d.nums, k = d.k, F = [], s = rec(F), last = new Map();
    const show = (i, j, c) => [A('nums', a, { cls: x => (x === j ? c : x === i ? 'on' : x < i ? 'pre' : ''), ptrs: i < a.length ? [{ n: 'i', i, c: 'p1' }] : [] }), L('last (value → latest index)', [...last].map(([v, at]) => `${v} → ${at}`), 'map')];
    const opts = ['Return true: a close copy exists', 'The copy is too far: keep going', 'No earlier copy: keep going'];
    s(2, `The map will hold the latest index of every value. Two equal values count only if their indexes differ by at most k = ${k}.`, show(0, -1), [['k', k]]);
    for (let i = 0; i < a.length; i++) {
      const x = a[i], has = last.has(x), j = has ? last.get(x) : -1, gap = i - j, right = !has ? 2 : gap <= k ? 0 : 1;
      const ask = { ask: { q: `Index ${i} holds ${x}. The map holds ${last.size ? [...last].map(([v, at]) => `${v} → ${at}`).join(', ') : 'nothing'}, and k = ${k}. What happens?`, right: opts[right], wrong: opts.filter((_, o) => o !== right) } };
      if (has && gap <= k) {
        s(5, `${x} was last seen at index ${j}. The gap is ${i} − ${j} = ${gap}, which is at most k = ${k}. Return true.`, show(i, j, 'hit'), [['i', i], ['x', x], ['gap', gap], ['k', k]], Object.assign({ end: true }, ask));
        F.res = true; return F;
      }
      s(5, has ? `${x} was last seen at index ${j}. The gap is ${i} − ${j} = ${gap}, more than k = ${k}. Older copies are even farther.` : `${x} is not in the map, so it has no earlier copy.`, show(i, j, 'out'), [['i', i], ['x', x]].concat(has ? [['gap', gap]] : [], [['k', k]]), ask);
      last.set(x, i);
      s(6, has ? `Replace the index of ${x}: ${j} becomes ${i}. Any later copy of ${x} is closer to index ${i} than to index ${j}.` : `Store ${x} → ${i}.`, show(i, -1), [['i', i], ['x', x]]);
    }
    s(8, `The walk ended. No two equal values had indexes at most ${k} apart. Return false.`, show(a.length, -1), [['k', k]], { end: true });
    F.res = false; return F;
  },
});

DSA.problem({
  num: 242,
  ask: 'Decide whether one string is an anagram of another. That means both use the same letters, each the same number of times, in any order. The strings hold lowercase letters only.',
  signals: ['Two things are equal if you ignore the order of their parts.', 'The alphabet is small and fixed, so a count per letter fits in a short array.'],
  hints: ['Order does not matter here. What is left of a word when you ignore the order of its letters?', 'Only how many times each letter appears. Two words are anagrams when these counts are equal for all 26 letters.', 'Return false if the lengths differ. Count the letters of the first string in an array of 26. For each letter of the second, return false if its count is 0, otherwise subtract 1.'],
  idea: 'The letter counts are a key that all anagrams of a word share. The first string builds the counts and the second spends them. With equal lengths, if no letter ever runs out then every count ends at exactly zero, so the keys are equal.',
  steps: ['If the lengths differ, return false.', 'Make an array of 26 zeroes.', 'Add 1 for each letter of s.', 'For each letter of t: if its count is 0, return false. Otherwise subtract 1.', 'Return true.'],
  cx: 'O(n) time, O(1) space: the array always has 26 places.',
  traps: ['Leaving out the length check. Then "ab" and "a" pass, because no letter of the second string runs out.', 'Comparing sets of letters. "aab" and "abb" have the same letters but different counts.', 'Using the letter itself as an array index. Subtract the code of "a" first.'],
  follow: 'For any Unicode text, use a Map from character to count in place of the array of 26. Sorting both strings and comparing also works in O(n log n).',
  fn: 'isAnagram',
  code: [
    'function isAnagram(s, t) {',
    '  if (s.length !== t.length) return false;',
    '  const count = new Array(26).fill(0);       // one place per letter',
    '  for (const ch of s) count[ch.charCodeAt(0) - 97]++;',
    '  for (const ch of t) {',
    '    const i = ch.charCodeAt(0) - 97;',
    '    if (count[i] === 0) return false;        // t has a letter that s cannot cover',
    '    count[i]--;',
    '  }',
    '  return true;',
    '}',
  ],
  call: (f, d) => f(d.s, d.t),
  presets: [{ s: 'listen', t: 'silent' }, { s: 'rat', t: 'car' }, { s: 'aab', t: 'abb' }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 6), s = R(n, 0, 2).map(x => 'abc'[x]).join(''); let t = s.split('').sort(() => Math.random() - 0.5); const m = Math.random(); if (m < 0.35) t[Math.floor(Math.random() * n)] = pick(['a', 'b', 'c']); else if (m < 0.45) t = t.concat('a'); return { s, t: t.join('') }; },
  tests: [[{ s: 'anagram', t: 'nagaram' }, true], [{ s: 'rat', t: 'car' }, false], [{ s: 'a', t: 'a' }, true], [{ s: 'ab', t: 'a' }, false], [{ s: 'aab', t: 'abb' }, false], [{ s: 'a', t: 'b' }, false]],
  brute: d => d.s.split('').sort().join('') === d.t.split('').sort().join(''),
  run(d) {
    const S = d.s, T = d.t, F = [], s = rec(F), letters = lettersOf(S, T), count = {};
    const show = (si, ti, on, cls) => [A('s', S.split(''), { cls: x => (x === si ? 'on' : x < si ? 'pre' : ''), ptrs: si >= 0 && si < S.length ? [{ n: 'ch', i: si, c: 'p1' }] : [] }), A('t', T.split(''), { cls: x => (x === ti ? cls || 'on' : x < ti ? 'pre' : ''), ptrs: ti >= 0 && ti < T.length ? [{ n: 'ch', i: ti, c: 'p2' }] : [] }), countTable('count (only the letters that appear)', letters, count, on, cls)];
    if (S.length !== T.length) {
      s(2, `s has ${plural(S.length, 'letter')} and t has ${T.length}. Anagrams always have the same length. Return false.`, show(-1, -1), [['s.length', S.length], ['t.length', T.length]], { end: true, ask: { q: `s has ${plural(S.length, 'letter')} and t has ${T.length}. Can they be anagrams?`, right: 'No: return false at once', wrong: ['Maybe: count the letters first'] } });
      F.res = false; return F;
    }
    s(2, `Both strings have ${plural(S.length, 'letter')}, so they can still be anagrams.`, show(-1, -1), [['length', S.length]]);
    s(3, 'count has one place for each of the 26 letters, all 0. The table shows only the letters that appear here.', show(-1, -1), []);
    for (let x = 0; x < S.length; x++) { const ch = S[x]; count[ch] = (count[ch] || 0) + 1; s(4, `Letter "${ch}" of s: its count goes up to ${count[ch]}.`, show(x, -1, ch), [['ch', ch], ['count', count[ch]]]); }
    for (let x = 0; x < T.length; x++) {
      const ch = T[x], c = count[ch] || 0;
      const ask = x < 4 || c === 0 ? { ask: { q: `t gives the letter "${ch}". Look at its count in the table. What happens?`, right: c === 0 ? 'Return false: s has no such letter left' : 'Subtract 1 and go on', wrong: [c === 0 ? 'Subtract 1 and go on' : 'Return false: s has no such letter left'] } } : {};
      if (c === 0) {
        s(7, `Letter "${ch}" of t: its count is 0. s has no "${ch}" left to match it, so they are not anagrams. Return false.`, show(S.length, x, ch, 'bad'), [['ch', ch], ['count', 0]], Object.assign({ end: true }, ask));
        F.res = false; return F;
      }
      s(7, `Letter "${ch}" of t: its count is ${c}, not 0. s still has a copy of "${ch}" to match it.`, show(S.length, x, ch), [['ch', ch], ['count', c]], ask);
      count[ch] = c - 1;
      s(8, `Use one "${ch}": its count drops to ${count[ch]}.`, show(S.length, x, ch), [['ch', ch], ['count', count[ch]]]);
    }
    s(10, 'No letter of t ran out and the lengths are equal, so every count is back at 0. Return true.', show(S.length, T.length), [], { end: true });
    F.res = true; return F;
  },
});

DSA.problem({
  num: 2352,
  ask: 'In a square grid of numbers, count the pairs of one row and one column that hold the same values in the same order.',
  signals: ['Whole rows and columns are compared, not single cells.', 'Many rows can be equal, so each equal one must be counted.'],
  hints: ['Comparing every row with every column cell by cell is O(n³). What could you prepare from the rows first?', 'Turn each row into one value that equal rows share. Then a map can tell how many rows look like a given column.', 'Join each row into a string and count the strings in a map. Build the same string for each column and add the count stored for it.'],
  idea: 'A row and a column are equal exactly when their joined strings are equal. The map counts how many rows have each string. So one lookup per column adds all the rows that match it, with no cell by cell comparing.',
  steps: ['Make a map from row key to how many rows have that key.', 'For each row, join its values with commas and add 1 for that key.', 'For each column, collect its values from top to bottom and join them the same way.', 'Add the map count for that key to the answer, or 0 if the key is missing.'],
  cx: 'O(n²) time and O(n²) space for the keys.',
  traps: ['Joining without a separator. The values 1, 11 and 11, 1 both become "111".', 'Storing true instead of a count. Two equal rows match one column twice.', 'Building column c from grid[c][r]. That reads row c again. The column is grid[r][c] with r going from top to bottom.'],
  follow: 'Without string keys, they may ask for a trie of the rows: insert each row, then walk each column down the trie. Same O(n²) time.',
  fn: 'equalPairs',
  code: [
    'function equalPairs(grid) {',
    '  const n = grid.length, rows = new Map();   // row key -> how many rows have it',
    '  for (const row of grid) {',
    "    const key = row.join(',');",
    '    rows.set(key, (rows.get(key) || 0) + 1);',
    '  }',
    '  let pairs = 0;',
    '  for (let c = 0; c < n; c++) {',
    '    const col = [];',
    '    for (let r = 0; r < n; r++) col.push(grid[r][c]);',
    "    pairs += rows.get(col.join(',')) || 0;   // every equal row is one pair",
    '  }',
    '  return pairs;',
    '}',
  ],
  call: (f, d) => f(d.grid),
  presets: [{ grid: [[3, 2, 1], [1, 7, 6], [2, 7, 7]] }, { grid: [[3, 1, 2, 2], [1, 4, 4, 5], [2, 4, 2, 2], [2, 4, 2, 2]] }, { grid: [[1, 1], [1, 1]] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 4), g = Array.from({ length: n }, () => R(n, 1, 2)); if (Math.random() < 0.5) for (let r = 0; r < n; r++) for (let c = 0; c < r; c++) if (Math.random() < 0.8) g[r][c] = g[c][r]; return { grid: g }; },
  tests: [[{ grid: [[3, 2, 1], [1, 7, 6], [2, 7, 7]] }, 1], [{ grid: [[3, 1, 2, 2], [1, 4, 4, 5], [2, 4, 2, 2], [2, 4, 2, 2]] }, 3], [{ grid: [[5]] }, 1], [{ grid: [[1, 1], [1, 1]] }, 4], [{ grid: [[1, 11], [11, 1]] }, 2], [{ grid: [[1, 2], [3, 4]] }, 0]],
  brute: d => { const g = d.grid, n = g.length; let pairs = 0; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { let eq = true; for (let x = 0; x < n; x++) if (g[r][x] !== g[x][c]) eq = false; if (eq) pairs++; } return pairs; },
  run(d) {
    const g = d.grid, n = g.length, F = [], s = rec(F), rows = new Map(); let pairs = 0;
    const show = (cls, hitKey) => [G('grid', g.map((row, r) => row.map((v, c) => ({ v, c: cls(r, c) || '' }))), { rh: g.map((_, r) => 'row ' + r), ch: g.map((_, c) => 'col ' + c) }), L('rows (key → how many rows)', [...rows].map(([key, cnt]) => `${key === hitKey ? '▶ ' : ''}"${key}" → ${cnt}`), 'map')];
    s(2, `The grid is ${n} × ${n}. The map will count how many rows have each key.`, show(() => ''), [['n', n]]);
    for (let r = 0; r < n; r++) {
      const key = g[r].join(','), old = rows.get(key) || 0;
      rows.set(key, old + 1);
      s(5, `Row ${r} joins to the key "${key}". ${old ? `That key is already there, so its count goes from ${old} to ${old + 1}.` : 'It is a new key with count 1.'}`, show(x => (x === r ? 'on' : x < r ? 'pre' : ''), key), [['key', key], ['count', old + 1]]);
    }
    s(7, 'All rows are counted and pairs starts at 0. Now each column asks the map how many rows look the same.', show(() => ''), [['pairs', pairs]]);
    for (let c = 0; c < n; c++) {
      const col = []; for (let r = 0; r < n; r++) col.push(g[r][c]);
      const key = col.join(','), add = rows.get(key) || 0;
      s(10, `Column ${c} read from top to bottom is [${col.join(', ')}]. Its key is "${key}".`, show((_, x) => (x === c ? 'sel' : '')), [['c', c], ['col', '[' + col.join(', ') + ']'], ['pairs', pairs]]);
      pairs += add;
      s(11, add ? `${plural(add, 'row')} ${add === 1 ? 'has' : 'have'} the key "${key}", so add ${add}. pairs = ${pairs}.` : `No row has the key "${key}", so add 0. pairs = ${pairs}.`, show((r, x) => (add && g[r].join(',') === key ? (x === c ? 'on' : 'hit') : x === c ? (add ? 'hit' : 'out') : ''), key), [['c', c], ['added', add], ['pairs', pairs]], { ask: { q: `Column ${c} has the key "${key}". How much is added to pairs?`, right: String(add), wrong: [...new Set([add + 1, add === 0 ? 2 : add - 1, n + 1])].filter(x => x !== add).slice(0, 2).map(String) } });
    }
    s(13, `Every column has been looked up. The answer is ${plural(pairs, 'pair')}.`, show(() => ''), [['pairs', pairs]], { end: true });
    F.res = pairs; return F;
  },
});

DSA.problem({
  num: 217,
  ask: 'Decide whether any value appears more than once in an array. Return true if it does and false if all values are different.',
  signals: ['The only question is "have I met this value before?".', 'No order, position or count is needed, so a set is enough.'],
  hints: ['Comparing every pair is O(n²). What do you need to remember about the values you have passed?', 'Only which values they were. A set stores exactly that and answers "is it here?" in one step.', 'Walk the array with an empty set. If the current value is already in the set, return true. Otherwise add it. If the walk ends, return false.'],
  idea: 'When the walk reaches the second copy of a value, the first copy is already in the set. So a duplicate is found at its second copy with one lookup. If no lookup ever succeeds, all values were different.',
  steps: ['Make an empty set.', 'For each value, ask the set whether it is already there.', 'If yes, return true.', 'If no, add the value to the set.', 'After the last value, return false.'],
  cx: 'O(n) time, O(n) space.',
  traps: ['Adding the value before the lookup. Then every value finds itself and the answer is always true.', 'Using an array with includes in place of a set. Each lookup is then O(n) and the whole thing O(n²).'],
  follow: 'With O(1) extra space allowed only: sort, then compare neighbours, in O(n log n). The one-line version compares the size of a set of all values with the array length, but it never stops early.',
  fn: 'containsDuplicate',
  code: [
    'function containsDuplicate(nums) {',
    '  const seen = new Set();',
    '  for (const x of nums) {',
    '    if (seen.has(x)) return true;      // met this value before',
    '    seen.add(x);',
    '  }',
    '  return false;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [3, 8, 5, 1, 8, 2] }, { nums: [4, 9, 2, 7] }, { nums: [6, 6] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 7), 1, 12) }),
  tests: [[{ nums: [1, 2, 3, 1] }, true], [{ nums: [1, 2, 3, 4] }, false], [{ nums: [7] }, false], [{ nums: [] }, false], [{ nums: [2, 2] }, true], [{ nums: [1, 1, 1, 3, 3, 4, 3, 2, 4, 2] }, true]],
  brute: d => { for (let i = 0; i < d.nums.length; i++) for (let j = i + 1; j < d.nums.length; j++) if (d.nums[i] === d.nums[j]) return true; return false; },
  run(d) {
    const a = d.nums, F = [], s = rec(F), seen = new Set();
    const show = (i, j) => [A('nums', a, { cls: x => (x === j ? 'hit' : x === i ? 'on' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < a.length ? [{ n: 'x', i, c: 'p1' }] : [] }), L('seen (a set)', [...seen])];
    s(2, 'Start with an empty set. It will hold every value the walk has passed.', show(-1, -1), []);
    for (let i = 0; i < a.length; i++) {
      const x = a[i], has = seen.has(x);
      const ask = { ask: { q: `The value at index ${i} is ${x}. Is ${x} already in the set?`, right: has ? 'Yes: return true' : 'No: add it and go on', wrong: [has ? 'No: add it and go on' : 'Yes: return true'] } };
      if (has) {
        const j = a.indexOf(x);
        s(4, `${x} is already in the set: it was at index ${j}. The value at index ${i} is its second copy. Return true.`, show(i, j), [['x', x]], Object.assign({ end: true }, ask));
        F.res = true; return F;
      }
      s(4, `${x} is not in the set, so index ${i} is the first place it appears.`, show(i, -1), [['x', x]], ask);
      seen.add(x);
      s(5, `Add ${x} to the set. It now holds ${plural(seen.size, 'value')}.`, show(i, -1), [['x', x], ['size', seen.size]]);
    }
    s(7, a.length ? `All ${plural(a.length, 'value')} were new when the walk met them. Return false.` : 'The array is empty, so there is nothing to repeat. Return false.', show(a.length, -1), [], { end: true });
    F.res = false; return F;
  },
});

DSA.problem({
  num: 383,
  ask: 'Decide whether a note can be written using only letters cut from a magazine. Each letter of the magazine can be used once. Both strings hold lowercase letters only.',
  signals: ['One string must be built from the letters of another, each used at most once.', 'Only how many of each letter matters, not where they are.'],
  hints: ['The order of the letters in the magazine does not matter. What about it does matter?', 'How many copies of each letter it has. The note needs, for every letter, no more copies than the magazine holds.', 'Count the magazine letters in an array of 26. For each letter of the note, return false if its count is 0. Otherwise subtract 1.'],
  idea: 'The array is a stock with one bucket per letter. The magazine fills the buckets and the note takes letters out, one at a time. The note can be written exactly when no bucket is ever empty at the moment a letter is needed.',
  steps: ['Make an array of 26 zeroes.', 'Add 1 for each letter of the magazine.', 'For each letter of the note: if its count is 0, return false.', 'Otherwise subtract 1 and go on.', 'Return true after the last letter.'],
  cx: 'O(m + n) time for the two lengths, O(1) space: the array always has 26 places.',
  traps: ['Swapping the roles: counting the note and spending with the magazine. Any extra magazine letter then finds an empty bucket and wrongly returns false.', 'Checking only that each letter of the note exists in the magazine. "aa" needs two copies of a.', 'Adding a length check like in Valid Anagram. Here the magazine may be longer.'],
  follow: 'It is Valid Anagram (242) with one change: the stock may have letters left at the end. With words in place of letters, use a Map from word to count.',
  fn: 'canConstruct',
  code: [
    'function canConstruct(note, magazine) {',
    '  const count = new Array(26).fill(0);       // one bucket per letter',
    '  for (const ch of magazine) count[ch.charCodeAt(0) - 97]++;',
    '  for (const ch of note) {',
    '    const i = ch.charCodeAt(0) - 97;',
    '    if (count[i] === 0) return false;        // the magazine has no copy left',
    '    count[i]--;',
    '  }',
    '  return true;',
    '}',
  ],
  call: (f, d) => f(d.note, d.magazine),
  presets: [{ note: 'aab', magazine: 'baca' }, { note: 'abb', magazine: 'acab' }, { note: 'a', magazine: 'b' }],
  gen: () => { const str = n => R(n, 0, 2).map(x => 'abc'[x]).join(''); return { note: str(1 + Math.floor(Math.random() * 4)), magazine: str(1 + Math.floor(Math.random() * 7)) }; },
  tests: [[{ note: 'a', magazine: 'b' }, false], [{ note: 'aa', magazine: 'ab' }, false], [{ note: 'aa', magazine: 'aab' }, true], [{ note: 'a', magazine: 'a' }, true], [{ note: 'abc', magazine: 'ab' }, false], [{ note: 'bg', magazine: 'efjbdfbdgfjhhaiigfhbaejahgfbbgbjagbddfgdiaigdadhcfcj' }, true]],
  // Slow and independent: cross out one matching magazine letter for each letter of the note.
  brute: d => { const mag = d.magazine.split(''); for (const ch of d.note) { const at = mag.indexOf(ch); if (at < 0) return false; mag.splice(at, 1); } return true; },
  run(d) {
    const N = d.note, M = d.magazine, F = [], s = rec(F), letters = lettersOf(N, M), count = {}, long = M.length > 12;
    const show = (mi, ni, on, cls) => [A('magazine', M.split(''), { cls: x => (x === mi ? 'on' : x < mi ? 'pre' : ''), ptrs: mi >= 0 && mi < M.length ? [{ n: 'ch', i: mi, c: 'p1' }] : [] }), A('note', N.split(''), { cls: x => (x === ni ? cls || 'on' : x < ni ? 'hit' : ''), ptrs: ni >= 0 && ni < N.length ? [{ n: 'ch', i: ni, c: 'p2' }] : [] }), countTable('count (only the letters that appear)', letters, count, on, cls)];
    s(2, 'count has one bucket for each of the 26 letters, all 0. The table shows only the letters that appear here.', show(-1, -1), []);
    for (let x = 0; x < M.length; x++) { const ch = M[x]; count[ch] = (count[ch] || 0) + 1; if (!long) s(3, `Magazine letter "${ch}": its bucket goes up to ${count[ch]}.`, show(x, -1, ch), [['ch', ch], ['count', count[ch]]]); }
    if (long) s(3, `All ${M.length} magazine letters are counted. Each bucket now shows how many copies are in stock.`, show(M.length, -1), []);
    for (let x = 0; x < N.length; x++) {
      const ch = N[x], c = count[ch] || 0;
      const ask = x < 4 || c === 0 ? { ask: { q: `The note needs the letter "${ch}". Look at its bucket in the table. What happens?`, right: c === 0 ? 'Return false: no copy is left' : 'Take one copy and go on', wrong: [c === 0 ? 'Take one copy and go on' : 'Return false: no copy is left'] } } : {};
      if (c === 0) {
        s(6, `The note needs "${ch}", but its bucket holds 0. The magazine has no copy left, so the note cannot be written. Return false.`, show(M.length, x, ch, 'bad'), [['ch', ch], ['count', 0]], Object.assign({ end: true }, ask));
        F.res = false; return F;
      }
      s(6, `The note needs "${ch}". Its bucket holds ${c}, not 0, so a copy is in stock.`, show(M.length, x, ch), [['ch', ch], ['count', c]], ask);
      count[ch] = c - 1;
      s(7, `Take one "${ch}" out: its bucket drops to ${count[ch]}.`, show(M.length, x, ch), [['ch', ch], ['count', count[ch]]]);
    }
    s(9, `Every letter of the note found a copy in the magazine. Return true.`, show(M.length, N.length), [], { end: true });
    F.res = true; return F;
  },
});
})();
