// Recursion and backtracking, part 1: subsets, permutations and combinations.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/bt-1.js
(() => {
const fmt = x => `[${x.join(', ')}]`;
const results = out => L('results', out.map(x => `[${x.join(',')}]`));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Order for lists of numbers: the first different value decides, like words in a dictionary.
const lex = (x, y) => { for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i]; return x.length - y.length; };
// Every different list you can make by picking some positions of `a` (kept in order) that passes `ok`.
const pickSome = (a, ok) => { const seen = new Set(), out = []; for (let m = 0; m < 1 << a.length; m++) { const p = a.filter((_, i) => (m >> i) & 1), key = p.join(','); if (ok(p) && !seen.has(key)) { seen.add(key); out.push(p); } } return out.sort(lex); };

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 78, anim: 'subsets',
  ask: 'Given an array of different numbers, return every possible subset. The empty subset and the full array both count. The order of the subsets does not matter.',
  signals: ['The words "all subsets" or "every combination of any size".', 'The array is small, about 10 to 20 values, so 2ⁿ answers are expected.'],
  hints: ['Look at one number only. How many things can a subset do with it?', 'A number is either in the subset or not in it. Making that choice for every number, one after another, builds one subset.', 'Recurse on the index i. First add a[i] to the path and go to i + 1. Then remove it and go to i + 1 again. When i reaches the end, save a copy of the path.'],
  idea: 'Every subset is one list of yes or no answers, one answer per number. The recursion tries both answers for each index, so it reaches every such list exactly once. No subset is missed and none is made twice.',
  steps: ['Keep one shared path and a list of results.', 'At index i, if i equals the length, save a copy of the path and return.', 'Add a[i] to the path and recurse on i + 1. This is the "take it" branch.', 'Remove a[i] from the path and recurse on i + 1. This is the "leave it" branch.', 'Start at index 0.'],
  cx: 'O(n × 2ⁿ) time: 2ⁿ subsets, and each copy costs up to n. O(n) extra space for the path and the call stack.',
  traps: ['Saving the path itself and not a copy. All results then point at one array, which is empty at the end.', 'Forgetting to remove the number after the first branch. The "leave it" branch then still contains it.', 'Stopping at the last index instead of one past it. The last number is then never decided.'],
  follow: 'A second well-known way uses a start index: save the path at every call, then loop over the later numbers. They may also ask for bit masks: count from 0 to 2ⁿ − 1 and read each bit as take or leave.',
});
DSA.problem({
  num: 46, anim: 'perm',
  ask: 'Given an array of different numbers, return every possible ordering of them. Each ordering uses every number exactly once.',
  signals: ['The words "all orderings" or "all arrangements".', 'Order matters: [1, 2] and [2, 1] are two different answers.', 'The array is very small, at most about 8 values, because there are n! answers.'],
  hints: ['Think about the first place of an ordering. Which numbers may stand there?', 'Any number may stand first. After that, any number not used yet may stand second. So you must remember which numbers are in use.', 'Keep a path and a used flag per index. At each level, loop over all indexes and skip the used ones. Choose one, recurse, then undo the choice.'],
  idea: 'Each level of the recursion fills one place of the ordering with a number that is still free. Trying every free number at every place reaches each ordering exactly once. Undoing the choice after the call frees the number for the next branch.',
  steps: ['Keep a path, a used flag for each index, and a list of results.', 'If the path is as long as the array, save a copy and return.', 'Loop over every index. Skip an index whose flag is set.', 'Set the flag and add the number to the path.', 'Recurse, then remove the number and clear the flag.'],
  cx: 'O(n × n!) time: n! orderings, each copied in O(n). O(n) extra space for the path, the flags and the call stack.',
  traps: ['Looping from a start index, as for subsets. Permutations must look at all indexes at every level.', 'Clearing the flag but forgetting to pop the path, or the other way round. Both must be undone.', 'Saving the path without copying it.'],
  follow: 'They may ask for a version without the used array: swap the chosen number into position k, recurse on k + 1, then swap back. The next question is 47, where the input has repeated values.',
});
DSA.problem({
  num: 39, anim: 'combsum',
  ask: 'You get different positive numbers and a target. Return every group of these numbers that adds up to the target. A number may be used many times. Two groups with the same numbers in another order count as one.',
  signals: ['All groups that reach a sum, not only the count of them.', 'The same number may be reused without limit.', 'Order inside a group does not matter, so each group must appear once.'],
  hints: ['How can you make sure that 2, 2, 3 and 3, 2, 2 are not both produced?', 'Build each group in rising order only. After you choose a number, never go back to a smaller one. And if the numbers are sorted, when can a loop stop early?', 'Sort. Recurse with a start index and the amount still needed. Loop from start, stop when a number is bigger than the amount, and recurse with the same index to allow reuse.'],
  idea: 'A start index forces every group to be built in sorted order, so each group has only one way to appear. Sorting makes the early stop safe: when one candidate is too big, every later one is too big as well.',
  steps: ['Sort the candidates.', 'Recurse with a start index and the remaining amount.', 'If the remaining amount is 0, save a copy of the path and return.', 'Loop i from start. Stop the loop when the candidate at i is bigger than the remaining amount.', 'Add the candidate, recurse with the same i and a smaller amount, then remove it.'],
  cx: 'Exponential time: about O(n^(t/m)), where t is the target and m is the smallest candidate. O(t/m) extra space for the path and the stack.',
  traps: ['Recursing with i + 1. That forbids reuse and solves a different problem.', 'Starting each loop from 0. The same group then appears in every order.', 'Stopping early without sorting first. A smaller candidate may still come later.'],
  follow: 'If only the number of groups is asked, it becomes a dynamic programming problem like Coin Change II. If each number may be used once and the input has repeats, it is 40.',
});
DSA.problem({
  num: 90, anim: 'subdup',
  ask: 'Given an array that may contain equal numbers, return every different subset. Two subsets with the same values count as one, so [1, 2] must appear only once.',
  signals: ['The input has repeated values but the answer must not have repeated results.', 'It looks like Subsets with one extra rule about duplicates.'],
  hints: ['With the input 1, 2, 2, why does the plain subsets code produce the subset 1, 2 twice?', 'One loop takes the first 2 in one turn and the second 2 in the next turn. Both branches then build the same results. If equal values sit side by side, the repeat is easy to see.', 'Sort. Save the path at every call. In the loop from start, skip index i when i > start and a[i] equals a[i − 1].'],
  idea: 'Inside one loop, every index is a different choice for the same position of the subset. Two equal values at that position lead to the same subsets, so only the first copy is tried. A deeper call may still take the second copy, which gives subsets with two equal values.',
  steps: ['Sort the array so equal values are neighbours.', 'On every call, save a copy of the path. Each call is one subset.', 'Loop i from start to the end.', 'If i is past start and a[i] equals a[i − 1], skip it.', 'Otherwise add a[i], recurse with start = i + 1, and remove it.'],
  cx: 'O(n × 2ⁿ) time in the worst case, plus O(n log n) for the sort. O(n) extra space for the path and the stack.',
  traps: ['Writing i > 0 where i > start is needed. That also blocks the second copy in deeper calls, so [2, 2] is lost.', 'Forgetting to sort. Equal values are then not neighbours and the skip misses them.', 'Removing duplicates afterwards with a set of strings. It works but does far more work than needed.'],
  follow: 'The same skip rule solves 40 Combination Sum II. They may ask you to explain the difference between i > start and i > 0 with a small example such as 1, 2, 2.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 47,
  ask: 'Given an array that may contain equal numbers, return every different ordering of it. Each ordering uses every array position once, and the same ordering must not appear twice.',
  signals: ['All orderings, but the input has repeated values.', 'The result must contain no duplicates, and a set of strings is seen as a weak answer.'],
  hints: ['With the input 1, 1, 2, how many times does the plain permutations code produce 1, 1, 2? Why?', 'It puts the first 1 in front in one branch and the second 1 in front in another. So at one place of the ordering, each value should be tried only once.', 'Sort, then keep a used flag per index. Skip an index if it is used. Also skip it if it equals the index before it and that index is not used.'],
  idea: 'Equal values are forced into the path in their index order: a copy may go in only after the copy before it. So each ordering of values can be built in one way only. A free earlier copy means this value was already tried at this place in an earlier turn of the loop.',
  steps: ['Sort the array so equal values are neighbours.', 'Keep a path and a used flag for each index.', 'If the path is full, save a copy and return.', 'Loop over all indexes. Skip a used index.', 'Skip index i if nums[i] equals nums[i − 1] and index i − 1 is not used.', 'Otherwise choose it, recurse, and undo the choice.'],
  cx: 'O(n × n!) time in the worst case, when all values differ. O(n) extra space for the path, the flags and the call stack.',
  traps: ['Forgetting to sort. The check looks only at the neighbour, so equal values must be side by side.', 'Comparing values without looking at the used flag. Then the second copy is always skipped, the path never gets full, and the result is empty.', 'Reading nums[i − 1] when i is 0. Check i > 0 first.'],
  follow: 'A second way counts each value in a map and loops over the different values, lowering the count on a choice. They may also ask how many results there are: n! divided by the factorial of each count.',
  fn: 'permuteUnique',
  code: [
    'function permuteUnique(nums) {',
    '  nums.sort((x, y) => x - y);              // equal values become neighbours',
    '  const out = [], path = [], used = new Array(nums.length).fill(false);',
    '  const go = () => {',
    '    if (path.length === nums.length) { out.push([...path]); return; }',
    '    for (let i = 0; i < nums.length; i++) {',
    '      if (used[i]) continue;',
    '      // the copy before it is free, so this value was already tried at this place',
    '      if (i > 0 && nums[i] === nums[i - 1] && !used[i - 1]) continue;',
    '      used[i] = true; path.push(nums[i]);     // choose',
    '      go();                                   // explore',
    '      path.pop(); used[i] = false;            // unchoose',
    '    }',
    '  };',
    '  go();',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 1, 2] }, { nums: [2, 1, 2, 1] }, { nums: [3, 3, 3] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 4), 1, 3) }),
  tests: [[{ nums: [1] }, [[1]]], [{ nums: [1, 1, 2] }, [[1, 1, 2], [1, 2, 1], [2, 1, 1]]], [{ nums: [2, 2] }, [[2, 2]]], [{ nums: [3, 1, 2] }, [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]], [{ nums: [0, 1, 0] }, [[0, 0, 1], [0, 1, 0], [1, 0, 0]]]],
  // Slow and independent: insert each value at every position of every shorter ordering, then drop repeats with a set.
  brute: d => { let all = [[]]; for (const v of d.nums) { const next = []; for (const p of all) for (let k = 0; k <= p.length; k++) next.push(p.slice(0, k).concat([v], p.slice(k))); all = next; } const seen = new Set(); return all.filter(p => { const key = p.join(','); if (seen.has(key)) return false; seen.add(key); return true; }).sort(lex); },
  run(d) {
    const a = d.nums.slice().sort((x, y) => x - y), n = a.length, F = [], s = rec(F), out = [], path = [], used = new Array(n).fill(false); let asks = 0;
    const show = i => [A('nums, sorted (violet = in the path)', a, { cls: k => (k === i ? 'on' : used[k] ? 'sel' : ''), ptrs: i >= 0 ? [{ n: 'i', i, c: 'p1' }] : [] }), L('path', path), results(out)];
    s(2, `Sort first: ${fmt(a)}. Equal values are neighbours now, so a repeated choice is easy to see.`, show(-1), []);
    const go = () => {
      if (path.length === n) { out.push([...path]); s(5, `The path holds all ${plural(n, 'value')}. Save a copy: ${fmt(path)}.`, show(-1), [['results', out.length]]); return; }
      for (let i = 0; i < n; i++) {
        if (used[i]) continue;
        const twin = i > 0 && a[i] === a[i - 1], skip = twin && !used[i - 1];
        const ask = twin && asks++ < 4 ? { ask: { q: `Index ${i} holds ${a[i]}, the same value as index ${i - 1}. Index ${i - 1} is ${skip ? 'not in the path' : 'in the path'}. What happens?`, right: skip ? `Skip index ${i}` : `Choose index ${i}`, wrong: [skip ? `Choose index ${i}` : `Skip index ${i}`, 'Stop the whole loop'] } } : {};
        if (skip) { s(9, `nums[${i}] = ${a[i]} equals nums[${i - 1}], and index ${i - 1} is free. So this loop already tried ${a[i]} at position ${path.length} of the path. Skip this copy.`, show(i), [['i', i], ['depth', path.length]], ask); continue; }
        used[i] = true; path.push(a[i]);
        s(10, `Choose nums[${i}] = ${a[i]} for position ${path.length - 1} of the path.${twin ? ` The copy at index ${i - 1} is already in the path, so this is not a repeat.` : ''}`, show(i), [['i', i], ['depth', path.length]], ask);
        go();
        path.pop(); used[i] = false;
        s(12, `Back from the call. Take nums[${i}] = ${a[i]} out, so position ${path.length} can get another value.`, show(i), [['i', i], ['depth', path.length]]);
      }
    };
    go();
    s(16, `${plural(out.length, 'different ordering')} found. No ordering was built twice.`, show(-1), [['results', out.length]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 77,
  ask: 'Given n and k, return every way to pick k different numbers from 1 to n. The order inside a pick does not matter, so [1, 2] and [2, 1] are the same pick.',
  signals: ['Choose k items out of n, and list all the ways.', 'Order does not matter, so each group must appear once.'],
  hints: ['How can you write each group in one fixed way, so that it cannot appear twice?', 'Write each group in rising order. After choosing a number, only larger numbers may follow. What is the largest number worth trying when you still need three more?', 'Recurse with a start value. Loop i from start, add i, recurse with i + 1, remove i. Stop the loop at n − need + 1, where need is how many numbers are still missing.'],
  idea: 'A group in rising order can be built in one way only, so the start value removes all repeats. The early stop is safe: if fewer numbers remain than are still needed, that branch can never fill the path.',
  steps: ['Keep a path and a list of results.', 'If the path has k numbers, save a copy and return.', 'Compute need = k − path length.', 'Loop i from start to n − need + 1.', 'Add i, recurse with start = i + 1, then remove i.', 'Begin with start = 1.'],
  cx: 'O(k × C(n, k)) time: every result is copied once, and the early stop means no branch is wasted. O(k) extra space for the path and the stack.',
  traps: ['Recursing with start + 1 where i + 1 is needed. Smaller numbers come back and groups repeat.', 'Looping all the way to n. It is still correct but explores many branches that cannot be completed.', 'Getting the limit wrong by one. With need numbers missing, the last useful value is n − need + 1.'],
  follow: 'They may ask what the early stop saves. Without it, the recursion visits paths that are too short to finish. 216 adds a sum rule on top of the same start-value pattern.',
  fn: 'combine',
  code: [
    'function combine(n, k) {',
    '  const out = [], path = [];',
    '  const go = start => {',
    '    if (path.length === k) { out.push([...path]); return; }',
    '    const need = k - path.length;',
    '    for (let i = start; i <= n - need + 1; i++) {   // enough numbers must remain',
    '      path.push(i);        // choose',
    '      go(i + 1);           // only larger numbers may follow',
    '      path.pop();          // unchoose',
    '    }',
    '  };',
    '  go(1);',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.n, d.k),
  presets: [{ n: 4, k: 2 }, { n: 5, k: 3 }, { n: 4, k: 4 }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 6); return { n, k: 1 + Math.floor(Math.random() * n) }; },
  tests: [[{ n: 1, k: 1 }, [[1]]], [{ n: 4, k: 2 }, [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]], [{ n: 3, k: 3 }, [[1, 2, 3]]], [{ n: 3, k: 1 }, [[1], [2], [3]]], [{ n: 5, k: 4 }, [[1, 2, 3, 4], [1, 2, 3, 5], [1, 2, 4, 5], [1, 3, 4, 5], [2, 3, 4, 5]]]],
  // Slow and independent: try every one of the 2ⁿ yes/no patterns and keep those with exactly k numbers.
  brute: d => pickSome(Array.from({ length: d.n }, (_, i) => i + 1), p => p.length === d.k),
  run(d) {
    const { n, k } = d, nums = Array.from({ length: n }, (_, i) => i + 1), F = [], s = rec(F), out = [], path = []; let asks = 0;
    const show = (i, start, last) => [A('numbers 1 to n (grey = not allowed here)', nums, { cls: x => (x + 1 === i ? 'on' : path.includes(x + 1) ? 'sel' : x + 1 < start || (last && x + 1 > last) ? 'out' : ''), ptrs: i >= 1 && i <= n ? [{ n: 'i', i: i - 1, c: 'p1' }] : [] }), L('path', path), results(out)];
    s(2, `Pick ${k} of the numbers 1 to ${n}. The path will only grow with larger numbers, so each group can appear once.`, show(0, 0, 0), [['n', n], ['k', k]]);
    const go = start => {
      if (path.length === k) { out.push([...path]); s(4, `The path has ${plural(k, 'number')}. Save a copy: ${fmt(path)}.`, show(0, start, 0), [['results', out.length]]); return; }
      const need = k - path.length, last = n - need + 1;
      const ask = asks++ < 3 ? { ask: { q: `The path is ${fmt(path)} and needs ${need} more. The numbers end at ${n}. What is the largest value worth trying next?`, right: String(last), wrong: [...new Set([n, last - 1, last + 1])].filter(x => x !== last).slice(0, 2).map(String) } } : {};
      s(5, need === 1 ? `need = ${k} − ${path.length} = 1. Only one number is missing, so ${start === n ? `${n}, the last number, may be tried` : `every number from ${start} to ${n} may be tried`}.` : `need = ${k} − ${path.length} = ${need}. The next number can be at most ${n} − ${need} + 1 = ${last}, so that ${plural(need - 1, 'larger number')} can still follow it.`, show(0, start, last), [['start', start], ['need', need]], ask);
      for (let i = start; i <= last; i++) {
        path.push(i);
        s(7, `Choose ${i}. The path is ${fmt(path)}.`, show(i, start, last), [['start', start], ['i', i], ['need', need]]);
        go(i + 1);
        path.pop();
        s(9, `Back from the call. Remove ${i}, so the path is ${fmt(path)} again.`, show(i, start, last), [['start', start], ['i', i], ['need', need]]);
      }
      s(6, last === n ? `i = ${n + 1} is past n = ${n}. This loop is finished.` : `i = ${last + 1} is past the limit ${last}. From ${last + 1} on, only ${n - last === 1 ? '1 number remains' : (n - last) + ' numbers remain'}, but ${need} are needed. Stop early.`, show(0, start, last), [['start', start], ['need', need]]);
    };
    go(1);
    s(13, `${plural(out.length, 'group')} of ${k} from 1 to ${n}.`, show(0, 0, 0), [['results', out.length]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 216,
  ask: 'Find every group of exactly k different numbers from 1 to 9 that adds up to n. Each number may be used once per group, and each group must appear once.',
  signals: ['Two rules at the same time: a fixed group size and a fixed sum.', 'The pool is tiny, only 1 to 9, so trying all groups is fine.', 'Each number is used at most once and order does not matter.'],
  hints: ['If you build each group in rising order, what do you need to remember besides the path?', 'Remember the next start value and the amount still missing. If the next number is already bigger than that amount, can any later number work?', 'Recurse with start and the remaining amount. When the path has k numbers, save it only if the amount is 0. Loop i from start while i ≤ 9 and i ≤ the amount.'],
  idea: 'Rising order makes each group appear once. The loop tries numbers from small to large, so when one number is more than the missing amount, all later ones are too. Stopping there loses no answer.',
  steps: ['Recurse with a start value and the remaining amount.', 'If the path has k numbers: save a copy when the remaining amount is 0, then return in both cases.', 'Loop i from start. Stop when i is past 9 or i is bigger than the remaining amount.', 'Add i, recurse with i + 1 and the amount minus i, then remove i.', 'Begin with start = 1 and the amount n.'],
  cx: 'At most C(9, k) groups are tried, so the work is bounded by a small constant: O(k × C(9, k)). O(k) extra space.',
  traps: ['Saving the path when the amount is 0 but the path is shorter than k. Check the size first.', 'Recursing with i, which allows the same number twice. Use i + 1.', 'Forgetting to return when the path is full. The recursion then builds groups that are too long.'],
  follow: 'They may ask for more pruning: stop when even the k largest numbers cannot reach n. With only nine numbers, a loop over all 512 bit masks is also a fair answer.',
  fn: 'combinationSum3',
  code: [
    'function combinationSum3(k, n) {',
    '  const out = [], path = [];',
    '  const go = (start, rem) => {',
    '    if (path.length === k) {',
    '      if (rem === 0) out.push([...path]);   // right size and right sum',
    '      return;',
    '    }',
    '    for (let i = start; i <= 9 && i <= rem; i++) {   // i > rem: later ones are bigger',
    '      path.push(i);            // choose',
    '      go(i + 1, rem - i);      // each number once, so continue after i',
    '      path.pop();              // unchoose',
    '    }',
    '  };',
    '  go(1, n);',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.k, d.n),
  presets: [{ k: 3, n: 7 }, { k: 3, n: 9 }, { k: 2, n: 18 }],
  gen: () => { const k = 2 + Math.floor(Math.random() * 3); return { k, n: k + Math.floor(Math.random() * 10) }; },
  tests: [[{ k: 1, n: 1 }, [[1]]], [{ k: 3, n: 7 }, [[1, 2, 4]]], [{ k: 3, n: 9 }, [[1, 2, 6], [1, 3, 5], [2, 3, 4]]], [{ k: 4, n: 1 }, []], [{ k: 2, n: 18 }, []], [{ k: 3, n: 24 }, [[7, 8, 9]]], [{ k: 2, n: 17 }, [[8, 9]]]],
  // Slow and independent: all 512 yes/no patterns over 1..9, keep those with k numbers and sum n.
  brute: d => pickSome([1, 2, 3, 4, 5, 6, 7, 8, 9], p => p.length === d.k && p.reduce((x, y) => x + y, 0) === d.n),
  run(d) {
    const { k, n } = d, nums = [1, 2, 3, 4, 5, 6, 7, 8, 9], F = [], s = rec(F), out = [], path = []; let stopAsks = 0, takeAsks = 0;
    const show = (i, start, rem) => [A('numbers 1 to 9 (grey = not allowed here)', nums, { cls: x => (x + 1 === i ? 'on' : path.includes(x + 1) ? 'sel' : x + 1 < start || x + 1 > rem ? 'out' : ''), ptrs: i >= 1 && i <= 9 ? [{ n: 'i', i: i - 1, c: 'p1' }] : [] }), L('path', path), results(out)];
    s(2, `Find ${plural(k, 'number')} from 1 to 9 with sum ${n}. The path grows in rising order, and rem is the amount still missing.`, show(0, 0, 9), [['k', k], ['n', n]]);
    const go = (start, rem) => {
      const vars = i => [['start', start], ['rem', rem]].concat(i ? [['i', i]] : []);
      if (path.length === k) {
        if (rem === 0) { out.push([...path]); s(5, `The path has ${plural(k, 'number')} and rem is 0. Save a copy: ${fmt(path)}.`, show(0, start, 9), [['results', out.length]]); }
        else s(6, `The path has ${plural(k, 'number')} but ${rem} is still missing. Dead end: return without saving.`, show(0, start, 9), vars(0));
        return;
      }
      let i = start;
      for (; i <= 9 && i <= rem; i++) {
        const ask = path.length >= 1 && takeAsks++ < 2 ? { ask: { q: `The path is ${fmt(path)} and rem is ${rem}. The next number is ${i}. What happens?`, right: `Choose ${i}`, wrong: ['Stop this loop', `Skip ${i} and try ${i + 1}`] } } : {};
        path.push(i);
        s(9, `Choose ${i}. Still missing: ${rem} − ${i} = ${rem - i}.`, show(i, start, rem), vars(i), ask);
        go(i + 1, rem - i);
        path.pop();
        s(11, `Back from the call. Remove ${i}. The path is ${fmt(path)} and rem is ${rem} again.`, show(i, start, rem), vars(i));
      }
      const ask = i <= 9 && stopAsks++ < 3 ? { ask: { q: `The path is ${fmt(path)} and rem is ${rem}. The next number is ${i}. What happens?`, right: 'Stop this loop', wrong: [`Choose ${i}`, `Skip ${i} and try ${i + 1}`] } } : {};
      s(8, i > 9 ? 'There is no number after 9. This loop is finished.' : rem === 0 ? `rem is 0, but the path has only ${path.length} of ${k} numbers. ${i} is bigger than 0, so stop this loop. This path is a dead end.` : `${i} is bigger than rem = ${rem}. Every later number is bigger too, so stop this loop.`, show(i, start, rem), vars(i <= 9 ? i : 0), ask);
    };
    go(1, n);
    s(15, out.length ? `${plural(out.length, 'group')} of ${k} with sum ${n}: ${out.map(fmt).join(', ')}.` : `No group of ${k} different numbers from 1 to 9 adds up to ${n}.`, show(0, 0, 9), [['results', out.length]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 40,
  ask: 'You get a list of positive numbers, with repeats allowed, and a target. Return every different group that adds up to the target. Each list position may be used once per group.',
  signals: ['All groups with a given sum, where each item is used at most once.', 'The input has equal values, but the output must have no equal groups.'],
  hints: ['With candidates 1, 1, 6 and target 7, the group 1, 6 can be built from either 1. How do you build it only once?', 'Sort so equal values are neighbours. Inside one loop, two equal values start the same set of groups. Only the first of them needs to be tried.', 'Recurse with start and the amount left. In the loop, skip index i when i > start and its value equals the one before. Recurse with i + 1. Stop when a value is bigger than the amount.'],
  idea: 'One loop chooses the value for one position of the group. Equal values there give the same groups, so only the first copy is tried. The second copy can still be taken one level deeper, where i equals start, so groups with two equal values are kept.',
  steps: ['Sort the candidates.', 'Recurse with a start index and the remaining amount.', 'If the remaining amount is 0, save a copy of the path and return.', 'Loop i from start. Stop when the candidate is bigger than the remaining amount.', 'Skip index i if i is past start and its value equals the value before it.', 'Add the candidate, recurse with i + 1, then remove it.'],
  cx: 'O(n × 2ⁿ) time in the worst case, plus the sort. In practice the early stop cuts most of it. O(n) extra space.',
  traps: ['Writing i > 0 where i > start is needed. Then a group such as 1, 1, 6 is never built.', 'Recursing with i, as in 39. That uses one list position many times.', 'Removing equal groups afterwards with a set. With many equal candidates this is far too slow.', 'Skipping the sort. Both the duplicate check and the early stop depend on it.'],
  follow: 'They may ask you to compare 39, 40 and 216: the only changes are i or i + 1 in the call, and the skip of equal neighbours. Explaining i > start with a small example is a common request.',
  fn: 'combinationSum2',
  code: [
    'function combinationSum2(c, target) {',
    '  c.sort((x, y) => x - y);',
    '  const out = [], path = [];',
    '  const go = (start, rem) => {',
    '    if (rem === 0) { out.push([...path]); return; }',
    '    for (let i = start; i < c.length && c[i] <= rem; i++) {   // too big: stop',
    '      if (i > start && c[i] === c[i - 1]) continue;   // same value, same branch',
    '      path.push(c[i]);             // choose',
    '      go(i + 1, rem - c[i]);       // i + 1: each position is used once',
    '      path.pop();                  // unchoose',
    '    }',
    '  };',
    '  go(0, target);',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.c, d.target),
  presets: [{ c: [2, 5, 2, 1, 2], target: 5 }, { c: [1, 1, 6, 7], target: 8 }, { c: [3, 3, 3], target: 5 }],
  gen: () => ({ c: R(2 + Math.floor(Math.random() * 5), 1, 5), target: 3 + Math.floor(Math.random() * 6) }),
  tests: [[{ c: [1], target: 1 }, [[1]]], [{ c: [2], target: 1 }, []], [{ c: [10, 1, 2, 7, 6, 1, 5], target: 8 }, [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]], [{ c: [2, 5, 2, 1, 2], target: 5 }, [[1, 2, 2], [5]]], [{ c: [1, 1, 1, 1], target: 2 }, [[1, 1]]]],
  // Slow and independent: every yes/no pattern over the sorted list, keep the right sums, drop repeats with a set.
  brute: d => pickSome(d.c.slice().sort((x, y) => x - y), p => p.length > 0 && p.reduce((x, y) => x + y, 0) === d.target),
  run(d) {
    const c = d.c.slice().sort((x, y) => x - y), n = c.length, F = [], s = rec(F), out = [], path = [], at = []; let asks = 0;
    const show = (i, start, rem) => [A('c, sorted (violet = in the path, grey = not allowed here)', c, { cls: x => (x === i ? 'on' : at.includes(x) ? 'sel' : x < start || c[x] > rem ? 'out' : ''), ptrs: i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : [] }), L('path', path), results(out)];
    s(2, `Sort first: ${fmt(c)}. Equal values are neighbours, and the loop can stop at the first value that is too big.`, show(-1, 0, d.target), [['target', d.target]]);
    const go = (start, rem) => {
      const vars = i => [['start', start], ['rem', rem]].concat(i >= 0 ? [['i', i]] : []);
      if (rem === 0) { out.push([...path]); s(5, `rem is 0, so the path adds up to ${d.target}. Save a copy: ${fmt(path)}.`, show(-1, start, rem), [['results', out.length]]); return; }
      let i = start;
      for (; i < n && c[i] <= rem; i++) {
        const twin = i > 0 && c[i] === c[i - 1], skip = twin && i > start;
        const ask = twin && asks++ < 4 ? { ask: { q: `Index ${i} holds ${c[i]}, the same value as index ${i - 1}. This loop started at index ${start}. What happens?`, right: skip ? `Skip index ${i}` : `Choose index ${i}`, wrong: [skip ? `Choose index ${i}` : `Skip index ${i}`, 'Stop this loop'] } } : {};
        if (skip) { s(7, `c[${i}] = ${c[i]} equals c[${i - 1}], and this loop already tried the value ${c[i]}. The same value at this position gives the same groups, so skip it.`, show(i, start, rem), vars(i), ask); continue; }
        path.push(c[i]); at.push(i);
        s(8, `Choose c[${i}] = ${c[i]}. Still missing: ${rem} − ${c[i]} = ${rem - c[i]}.${twin ? ` It equals c[${i - 1}], but i is start here, so this is a second copy inside one group.` : ''}`, show(i, start, rem), vars(i), ask);
        go(i + 1, rem - c[i]);
        path.pop(); at.pop();
        s(10, `Back from the call. Remove c[${i}] = ${c[i]}. The path is ${fmt(path)} and rem is ${rem} again.`, show(i, start, rem), vars(i));
      }
      s(6, i >= n ? `No candidate is left after index ${n - 1}. This loop is finished.` : `c[${i}] = ${c[i]} is bigger than rem = ${rem}. Later candidates are not smaller, so stop this loop.`, show(i, start, rem), vars(i < n ? i : -1));
    };
    go(0, d.target);
    s(14, out.length ? `${plural(out.length, 'group')} with sum ${d.target}: ${out.map(fmt).join(', ')}.` : `No group adds up to ${d.target}.`, show(-1, 0, d.target), [['results', out.length]], { end: true });
    F.res = out; return F;
  },
});
})();
