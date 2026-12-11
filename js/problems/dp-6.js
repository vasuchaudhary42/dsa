// Dynamic programming, part 6: Kadane on a circle, cutting a prefix, jobs sorted by end, and growing palindromes.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/dp-6.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// A negative number after + or − is easier to read in brackets: 5 + (-3).
const sg = v => (v < 0 ? `(${v})` : v);
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list, spare) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : [spare]; };

DSA.problem({
  num: 918,
  ask: 'The array is a circle: after the last value comes the first one again. Find the largest sum of a run of neighbours. The run must hold at least one value and may use each value only once.',
  signals: ['The best sum of a run of neighbours, which is the Kadane problem.', 'The word "circular": a run may leave at the right end and come back at the left end.'],
  hints: ['A run either stays inside the array or wraps around the end. The first kind is the normal best-run problem. What does the second kind leave out?', 'A wrapping run leaves out one plain run in the middle. To make the wrapping run large, the part left out must be as small as possible.', 'In one pass keep the largest run sum, the smallest run sum and the total. Return the larger of largest and total minus smallest. If every value is negative, return largest.'],
  idea: 'A wrapping run is the whole circle minus one plain run in the middle. Its sum is total minus that run, so the best wrap removes the smallest run. Kadane finds the largest and the smallest run in the same pass.',
  steps: ['Keep curMax and curMin: the largest and the smallest run that ends at the current value.', 'For each value x: curMax = max(curMax + x, x) and curMin = min(curMin + x, x).', 'Update best with curMax and worst with curMin. Add x to total.', 'If best is below 0, every value is negative: return best.', 'Otherwise return max(best, total − worst).'],
  cx: 'O(n) time, O(1) space.',
  traps: ['All values negative: worst is then the whole array, and total − worst is 0 for an empty run. Return best in that case.', 'Starting best at 0. It must start at the first value, or an all-negative array gives 0.', 'Running Kadane on the array written twice. A run could then be longer than n and use values twice.'],
  follow: 'The plain version is 53 Maximum Subarray: the same loop without curMin and total. A second way here uses prefix sums of the doubled array with a deque, but it needs O(n) space.',
  fn: 'maxSubarraySumCircular',
  code: [
    'function maxSubarraySumCircular(nums) {',
    '  let total = 0;',
    '  let curMax = 0, best = nums[0];        // best: largest plain run',
    '  let curMin = 0, worst = nums[0];       // worst: smallest plain run',
    '  for (const x of nums) {',
    '    curMax = Math.max(curMax + x, x);    // extend the run or restart at x',
    '    best = Math.max(best, curMax);',
    '    curMin = Math.min(curMin + x, x);',
    '    worst = Math.min(worst, curMin);',
    '    total += x;',
    '  }',
    '  if (best < 0) return best;             // all negative: a wrap would be empty',
    '  return Math.max(best, total - worst);  // plain run, or all minus the worst run',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [5, -3, 5] }, { nums: [1, -2, 3, -2] }, { nums: [-3, -2, -3] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 7), -5, 6) }),
  tests: [[{ nums: [1, -2, 3, -2] }, 3], [{ nums: [5, -3, 5] }, 10], [{ nums: [-3, -2, -3] }, -2], [{ nums: [7] }, 7], [{ nums: [3, -1, 2, -1] }, 4], [{ nums: [0, -1] }, 0]],
  // Independent: try every start and every length from 1 to n, walking around the circle.
  brute: d => { const a = d.nums, n = a.length; let best = -Infinity; for (let i = 0; i < n; i++) { let sum = 0; for (let len = 1; len <= n; len++) { sum += a[(i + len - 1) % n]; best = Math.max(best, sum); } } return best; },
  run(d) {
    const a = d.nums, n = a.length, F = [], s = rec(F);
    let total = 0, curMax = 0, best = a[0], curMin = 0, worst = a[0], maxS = 0, minS = 0, bestR = [0, 0], worstR = [0, 0], asks = 0;
    const show = (i, lo, c) => [A('nums (a circle: the last value touches the first)', a, { cls: x => (x >= lo && x <= i ? c : x < i ? 'pre' : ''), ptrs: i >= 0 && i < n ? [{ n: 'x', i, c: 'p1' }] : [] })];
    const vars = () => [['curMax', curMax], ['best', best], ['curMin', curMin], ['worst', worst], ['total', total]];
    s(4, `best and worst both start at the first value, ${a[0]}. curMax and curMin hold the largest and smallest run that ends at the current value.`, show(-1, 0, ''), vars());
    for (let i = 0; i < n; i++) {
      const x = a[i], prev = curMax, ext = curMax + x, extend = ext > x;
      const ask = i > 0 && prev !== 0 && asks++ < 5 ? { ask: { q: `The largest run that ends just before index ${i} sums to ${prev}. The value here is ${x}. Extend that run or restart?`, right: extend ? `Extend: ${prev} + ${sg(x)} = ${ext}` : `Restart at ${x}`, wrong: [extend ? `Restart at ${x}` : `Extend: ${prev} + ${sg(x)} = ${ext}`] } } : {};
      curMax = Math.max(ext, x); if (!extend) maxS = i;
      if (curMax > best) { best = curMax; bestR = [maxS, i]; }
      s(7, (i === 0 ? `Index 0: the run is only ${x}, so curMax = ${x}.` : extend ? `Extend: ${prev} + ${sg(x)} = ${ext} is more than ${x} alone. curMax = ${curMax}.` : `Restart: the run before sums to ${prev}, which does not help. curMax = ${x}.`) + ` best = ${best}.`, show(i, maxS, 'sel'), vars(), ask);
      const pm = curMin, extMin = curMin + x;
      if (!(extMin < x)) minS = i;
      curMin = Math.min(extMin, x);
      if (curMin < worst) { worst = curMin; worstR = [minS, i]; }
      total += x;
      s(10, `Smallest run ending here: min(${pm} + ${sg(x)}, ${x}) = ${curMin}. worst = ${worst}. total = ${total}.`, show(i, minS, 'r2'), vars());
    }
    const wrap = total - worst, inR = (x, r) => x >= r[0] && x <= r[1];
    if (best < 0) {
      s(12, `best is ${best}, below 0, so every value is negative. total − worst would stand for an empty run. Return ${best}.`, [A('nums', a, { cls: x => (inR(x, bestR) ? 'hit' : '') })], vars(), { end: true, ask: { q: `Every value is negative. best = ${best}, total = ${total}, worst = ${worst}. What is returned?`, right: String(best), wrong: others(best, [0, total, worst], String(best + 1)) } });
      F.res = best; return F;
    }
    const res = Math.max(best, wrap);
    const ask = { q: `best = ${best}, total = ${total}, worst = ${worst}. What is returned?`, right: String(res), wrong: others(res, [Math.min(best, wrap), total, best - worst, total + worst], String(res + 1)) };
    s(13, wrap > best ? `The wrap wins: total − worst = ${total} − ${sg(worst)} = ${wrap}, more than the plain best ${best}. The answer is every value outside the worst run.` : `The plain best ${best} is not below total − worst = ${total} − ${sg(worst)} = ${wrap}. Return ${best}.`, [A(wrap > best ? 'nums: the worst run is left out' : 'nums: the best plain run', a, { cls: x => (wrap > best ? (inR(x, worstR) ? 'out' : 'hit') : inR(x, bestR) ? 'hit' : '') })], vars(), { end: true, ask });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 139,
  ask: 'Given a string and a list of words, decide whether the string can be cut into pieces so that every piece is a word from the list. A word may be used many times.',
  signals: ['A yes or no question about splitting one string into known words.', 'What comes after a cut does not depend on how the part before it was cut.'],
  hints: ['Suppose the first 4 letters can be cut into words. Does it matter which words were used when you look at the rest?', 'Keep one true or false value for each prefix length. A prefix can be cut if a shorter prefix can be cut and the letters after it form a word.', 'Set dp[0] = true. For each i from 1 to n, try every j below i. If dp[j] is true and s.slice(j, i) is a word, set dp[i] = true and stop.'],
  idea: 'Any valid cut of the first i letters ends with one last word. In front of that word stands a shorter prefix that is itself cut into words. So dp[i] needs only the answers for shorter prefixes, and each is computed once.',
  steps: ['Put the words into a set.', 'dp[0] = true: the empty prefix needs no words.', 'For each length i, try each cut point j before it.', 'If dp[j] is true and the letters from j to i are a word, set dp[i] = true and stop trying.', 'Return dp[n].'],
  cx: 'O(n³) time in the worst case: n² pairs of i and j, and each slice copies up to n letters. O(n) space for dp, besides the word set.',
  traps: ['Greedy: always taking the longest word that fits. "aaaaaaa" with the words aaaa and aaa fails that way.', 'Plain recursion without remembering answers. It tries the same rest of the string again and again and becomes exponential.', 'Making dp only n long. There are n + 1 prefix lengths, from 0 to n.'],
  follow: 'To make it faster, let j go back only as far as the longest word. Word Break II (140) asks for every sentence: use the same table, then build the sentences with backtracking.',
  fn: 'wordBreak',
  code: [
    'function wordBreak(s, wordDict) {',
    '  const words = new Set(wordDict);',
    '  const dp = new Array(s.length + 1).fill(false);   // dp[i]: can i letters be cut?',
    '  dp[0] = true;                                     // the empty prefix needs no words',
    '  for (let i = 1; i <= s.length; i++) {',
    '    for (let j = 0; j < i; j++) {',
    '      if (dp[j] && words.has(s.slice(j, i))) {      // a good prefix, then one word',
    '        dp[i] = true;',
    '        break;',
    '      }',
    '    }',
    '  }',
    '  return dp[s.length];',
    '}',
  ],
  call: (f, d) => f(d.s, d.words),
  presets: [{ s: 'leetcode', words: ['leet', 'code'] }, { s: 'catsandog', words: ['cats', 'dog', 'sand', 'and', 'cat'] }, { s: 'aaab', words: ['aa', 'ab', 'b'] }],
  gen: () => { const str = n => Array.from({ length: n }, () => pick(['a', 'b'])).join(''); const words = [...new Set(Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => str(1 + Math.floor(Math.random() * 3))))]; let s = ''; if (Math.random() < 0.6) { const k = 1 + Math.floor(Math.random() * 4); for (let x = 0; x < k; x++) s += pick(words); s = s.slice(0, 8); } else s = str(1 + Math.floor(Math.random() * 7)); return { s, words }; },
  tests: [[{ s: 'leetcode', words: ['leet', 'code'] }, true], [{ s: 'applepenapple', words: ['apple', 'pen'] }, true], [{ s: 'catsandog', words: ['cats', 'dog', 'sand', 'and', 'cat'] }, false], [{ s: 'a', words: ['a'] }, true], [{ s: 'aaaaaaa', words: ['aaaa', 'aaa'] }, true], [{ s: 'ab', words: ['a'] }, false]],
  // Independent: plain recursion from the front. Take any word that starts the rest, then solve what is left.
  brute: d => { const can = rest => rest === '' || d.words.some(w => rest.startsWith(w) && can(rest.slice(w.length))); return can(d.s); },
  run(d) {
    const str = d.s, n = str.length, words = new Set(d.words), dp = new Array(n + 1).fill(false), F = [], s = rec(F); let asks = 0;
    const show = (i, j) => [A('s', str.split(''), { cls: x => (j >= 0 && x >= j && x < i ? 'sel' : j >= 0 && x < j ? 'pre' : '') }), A('dp (index = how many letters of s)', dp.map(v => (v ? 'T' : 'F')), { cls: x => (dp[x] ? 'hit' : x > i ? '' : 'out'), ptrs: [].concat(j >= 0 ? [{ n: 'j', i: j, c: 'p2' }] : [], i >= 0 ? [{ n: 'i', i, c: 'p1' }] : []) }), L('words', d.words)];
    dp[0] = true;
    s(4, 'dp[0] = true: zero letters need no words. Every other entry starts as false.', show(-1, -1), []);
    for (let i = 1; i <= n; i++) {
      const cuts = []; for (let j = 0; j < i; j++) if (dp[j]) cuts.push(j);
      for (let c = 0; c < cuts.length; c++) {
        const j = cuts[c], piece = str.slice(j, i), hit = words.has(piece), last = c === cuts.length - 1;
        const ask = asks++ < 6 ? { ask: { q: `i = ${i}, j = ${j}. dp[${j}] is true. Is "${piece}" in the word list?`, right: hit ? `Yes: dp[${i}] becomes true` : 'No: this cut does not work', wrong: [hit ? 'No: this cut does not work' : `Yes: dp[${i}] becomes true`] } } : {};
        s(7, hit ? `i = ${i}, j = ${j}: dp[${j}] is true and "${piece}" is a word. This cut works.` : `i = ${i}, j = ${j}: dp[${j}] is true, but "${piece}" is not a word.${last ? ` No other true dp[j] is left, so dp[${i}] stays false.` : ''}`, show(i, j), [['i', i], ['j', j], ['piece', piece]], ask);
        if (hit) { dp[i] = true; s(9, `dp[${i}] = true: the first ${plural(i, 'letter')} can be cut, ending with "${piece}". Stop trying other j.`, show(i, j), [['i', i], ['j', j]]); break; }
      }
    }
    s(13, dp[n] ? `dp[${n}] is true: the whole string can be cut into words.` : `dp[${n}] is false: no cut of the whole string uses only words from the list.`, show(n, -1), [['answer', dp[n]]], { end: true });
    F.res = dp[n]; return F;
  },
});

DSA.problem({
  num: 1235,
  ask: 'Each job has a start time, an end time and a profit. Two chosen jobs may not overlap, but one may start exactly when another ends. Return the largest total profit.',
  signals: ['Pick intervals that do not overlap, and each one has its own value.', 'Greedy by end time is not enough, because a long job may pay more than several short ones.'],
  hints: ['Put the jobs in order of end time. For the last job there are only two choices: leave it out or take it. What is left to solve in each case?', 'If you take a job, only jobs that end at or before its start can join it. In the sorted order those jobs form a prefix.', 'dp[i] is the best profit from the first i sorted jobs. dp[i] = max(dp[i − 1], profit + dp[k]). Binary search finds k, the number of earlier jobs that end by the start.'],
  idea: 'After sorting by end time, the jobs that fit in front of a job are always the first k jobs. So "the best of everything that fits in front" is one table entry, dp[k]. Each job is then one choice between skipping it and taking it.',
  steps: ['Build [start, end, profit] triples and sort them by end time.', 'dp[0] = 0. dp[i] is the best profit using only the first i jobs.', 'For job i, binary search the earlier jobs for lo: how many of them end at or before its start.', 'dp[i] = max(dp[i − 1], dp[lo] + profit).', 'Return dp[n].'],
  cx: 'O(n log n) time for the sort and the n binary searches. O(n) space.',
  traps: ['Searching for jobs that end strictly before the start. A job that ends at 3 fits in front of a job that starts at 3.', 'Sorting the three input arrays one by one. Build triples first, or each job loses its own profit.', 'Looking back with a plain loop to find the last job that fits. That is O(n²) and too slow for 50,000 jobs.'],
  follow: 'A second well-known version sorts by start time and uses a heap of finished jobs ordered by end time. If every profit is 1, it becomes 435 and greedy by end time is enough.',
  fn: 'jobScheduling',
  code: [
    'function jobScheduling(startTime, endTime, profit) {',
    '  const jobs = startTime.map((s, i) => [s, endTime[i], profit[i]]);',
    '  jobs.sort((a, b) => a[1] - b[1]);               // by end time',
    '  const n = jobs.length;',
    '  const dp = new Array(n + 1).fill(0);            // dp[i]: best with the first i jobs',
    '  for (let i = 1; i <= n; i++) {',
    '    const [start, , gain] = jobs[i - 1];',
    '    let lo = 0, hi = i - 1;                       // count earlier jobs that end by start',
    '    while (lo < hi) {',
    '      const mid = (lo + hi) >> 1;',
    '      if (jobs[mid][1] <= start) lo = mid + 1;    // job mid fits in front',
    '      else hi = mid;',
    '    }',
    '    dp[i] = Math.max(dp[i - 1], dp[lo] + gain);   // skip this job, or take it',
    '  }',
    '  return dp[n];',
    '}',
  ],
  call: (f, d) => f(d.start, d.end, d.profit),
  presets: [{ start: [1, 2, 3, 3], end: [3, 4, 5, 6], profit: [50, 10, 40, 70] }, { start: [1, 2, 3, 4, 6], end: [3, 5, 10, 6, 9], profit: [20, 20, 100, 70, 60] }, { start: [1, 1, 1], end: [2, 3, 4], profit: [5, 6, 4] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 6), start = R(n, 1, 8); return { start, end: start.map(v => v + 1 + Math.floor(Math.random() * 4)), profit: R(n, 1, 9) }; },
  tests: [[{ start: [1, 2, 3, 3], end: [3, 4, 5, 6], profit: [50, 10, 40, 70] }, 120], [{ start: [1, 2, 3, 4, 6], end: [3, 5, 10, 6, 9], profit: [20, 20, 100, 70, 60] }, 150], [{ start: [1, 1, 1], end: [2, 3, 4], profit: [5, 6, 4] }, 6], [{ start: [1], end: [2], profit: [5] }, 5], [{ start: [4, 1], end: [6, 4], profit: [3, 2] }, 5], [{ start: [1, 1], end: [2, 2], profit: [3, 4] }, 4]],
  // Independent: try every set of jobs, keep the sets where no two jobs overlap, and take the best total.
  brute: d => { const n = d.start.length; let best = 0; for (let mask = 0; mask < (1 << n); mask++) { const ids = []; for (let i = 0; i < n; i++) if (mask & (1 << i)) ids.push(i); let ok = true, sum = 0; for (const a of ids) { sum += d.profit[a]; for (const b of ids) if (a < b && d.start[a] < d.end[b] && d.start[b] < d.end[a]) ok = false; } if (ok) best = Math.max(best, sum); } return best; },
  run(d) {
    const jobs = d.start.map((st, i) => [st, d.end[i], d.profit[i]]), F = [], s = rec(F);
    jobs.sort((a, b) => a[1] - b[1]);
    const n = jobs.length, dp = new Array(n + 1).fill(0), t0 = Math.min(...d.start), t1 = Math.max(...d.end);
    let filled = -1, asks = 0;
    const show = (i, lo, hi, mid, done) => [
      TM('jobs sorted by end time (# = position, + = profit)', jobs.map((j, x) => ({ a: j[0], b: j[1], c: x === i - 1 ? 'on' : i < 1 || x > i - 1 ? '' : x === mid ? 'r2' : x < lo ? 'hit' : x >= hi ? 'out' : '', lab: `#${x}: ${j[0]}–${j[1]}, +${j[2]}` })), t0, t1, i >= 1 ? jobs[i - 1][0] : null),
      A('dp (index = how many sorted jobs are allowed)', dp.map((v, x) => (x <= filled ? v : '?')), { cls: x => (x === i && x <= filled ? 'on' : x <= filled ? 'pre' : ''), ptrs: i >= 1 ? [{ n: 'i', i, c: 'p1' }].concat(done ? [{ n: 'lo', i: lo, c: 'p2' }] : []) : [] })];
    s(3, `The ${plural(n, 'job')} ${n === 1 ? 'is' : 'are'} sorted by end time. Now the jobs that fit in front of any job are always the first few.`, show(0, 0, 0, -1), [['n', n]]);
    filled = 0;
    s(5, 'dp[0] = 0: with no jobs allowed the profit is 0. dp[i] will be the best profit from the first i jobs.', show(0, 0, 0, -1), [['n', n]]);
    for (let i = 1; i <= n; i++) {
      const [start, end, gain] = jobs[i - 1]; let lo = 0, hi = i - 1;
      s(8, `Job #${i - 1} runs ${start}–${end} and pays ${gain}. ${i === 1 ? 'No job comes before it, so lo = hi = 0 and there is nothing to search.' : `${i === 2 ? 'Only job #0 comes before it. Does it end' : `Search jobs #0 to #${i - 2}: how many end`} at or before ${start}? lo = 0, hi = ${hi}.`}`, show(i, lo, hi, -1), [['i', i], ['start', start], ['gain', gain], ['lo', lo], ['hi', hi]]);
      while (lo < hi) {
        const mid = (lo + hi) >> 1, e = jobs[mid][1];
        if (e <= start) { lo = mid + 1; s(11, `mid = ${mid}. Job #${mid} ends at ${e}, not after ${start}. It fits in front, and so does every job before it. lo = ${lo}.`, show(i, lo, hi, mid), [['i', i], ['start', start], ['mid', mid], ['lo', lo], ['hi', hi]]); }
        else { hi = mid; s(12, `mid = ${mid}. Job #${mid} ends at ${e}, after ${start}. It overlaps, and so does every later job. hi = ${hi}.`, show(i, lo, hi, mid), [['i', i], ['start', start], ['mid', mid], ['lo', lo], ['hi', hi]]); }
      }
      const skip = dp[i - 1], take = dp[lo] + gain; dp[i] = Math.max(skip, take); filled = i;
      const ask = asks++ < 5 ? { ask: { q: `Skip job #${i - 1}: dp[${i - 1}] = ${skip}. Take it: dp[${lo}] + ${gain} = ${take}. What is dp[${i}]?`, right: String(dp[i]), wrong: others(dp[i], [Math.min(skip, take), skip + gain, skip + take], String(dp[i] + 1)) } } : {};
      s(14, `lo = ${lo}: ${plural(lo, 'earlier job')} can stand in front. Skip: dp[${i - 1}] = ${skip}. Take: dp[${lo}] + ${gain} = ${take}. dp[${i}] = ${dp[i]}.`, show(i, lo, lo, -1, true), [['i', i], ['lo', lo], ['skip', skip], ['take', take]], ask);
    }
    s(16, `dp[${n}] = ${dp[n]} is the best profit when all ${plural(n, 'job')} are allowed.`, show(0, 0, 0, -1), [['answer', dp[n]]], { end: true });
    F.res = dp[n]; return F;
  },
});

DSA.problem({
  num: 5,
  ask: 'Return the longest part of a string that reads the same forwards and backwards. The part must be one unbroken piece of the string. If several have the same length, any one is accepted.',
  signals: ['A palindrome that must be one unbroken piece of the string.', 'A palindrome is fixed by its middle, and a string has only 2n − 1 possible middles.'],
  hints: ['Checking every piece of the string costs O(n³). What do all palindromes have in common that could reduce the work?', 'Every palindrome has a middle. If you remove its first and last letter, a palindrome with the same middle is left.', 'For each index, grow outwards from the letter itself and from the gap after it. Move both ends while the two letters are equal. Keep the longest result.'],
  idea: 'A palindrome stays a palindrome when its two outer letters are removed. So every palindrome can be reached by growing from its middle, one equal pair at a time. Trying all 2n − 1 middles reaches every palindrome, also the longest one.',
  steps: ['Keep start and len of the best palindrome found.', 'For each index i, grow from (i, i) for odd lengths and from (i, i + 1) for even lengths.', 'Growing: while both ends are inside and the two letters are equal, move l left and r right.', 'After the loop the palindrome is s[l + 1 .. r − 1], with length r − l − 1.', 'If that is longer than len, save its start and length.'],
  cx: 'O(n²) time: 2n − 1 centres, each grows at most n steps. O(1) extra space.',
  traps: ['Trying only single letters as the middle. Then "abba" is never found: even lengths have their middle between two letters.', 'Wrong length after the loop. l and r stand one step outside the palindrome, so the length is r − l − 1.', 'Reversing the string and taking the longest common substring. It fails for strings such as "abcdxydcba".'],
  follow: 'The table version sets dp[i][j] true when the ends match and dp[i + 1][j − 1] is true. It is also O(n²) but needs O(n²) space. Manacher’s algorithm is O(n); naming it is usually enough.',
  fn: 'longestPalindrome',
  code: [
    'function longestPalindrome(s) {',
    '  let start = 0, len = 0;',
    '  const grow = (l, r) => {                 // l and r begin on the centre',
    '    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }',
    '    if (r - l - 1 > len) { start = l + 1; len = r - l - 1; }',
    '  };',
    '  for (let i = 0; i < s.length; i++) {',
    '    grow(i, i);          // odd length: the centre is one letter',
    '    grow(i, i + 1);      // even length: the centre is between two letters',
    '  }',
    '  return s.slice(start, start + len);',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'babad' }, { s: 'cbbd' }, { s: 'aacabb' }],
  gen: () => ({ s: Array.from({ length: 1 + Math.floor(Math.random() * 8) }, () => pick(['a', 'b', 'c'])).join('') }),
  tests: [[{ s: 'babad' }, 'bab'], [{ s: 'cbbd' }, 'bb'], [{ s: 'a' }, 'a'], [{ s: 'ac' }, 'a'], [{ s: 'abba' }, 'abba'], [{ s: 'abb' }, 'bb'], [{ s: 'aaaa' }, 'aaaa']],
  // Independent: look at every piece of the string, longest first, and return the first that equals its reverse.
  brute: d => { const str = d.s; for (let len = str.length; len >= 1; len--) for (let i = 0; i + len <= str.length; i++) { const piece = str.slice(i, i + len); if (piece === piece.split('').reverse().join('')) return piece; } return ''; },
  // Several answers can be right: accept any palindrome of the same length that is a piece of s.
  same: (got, want, d) => typeof got === 'string' && typeof want === 'string' && got.length === want.length && got === got.split('').reverse().join('') && (d ? d.s.includes(got) : true),
  run(d) {
    const str = d.s, n = str.length, F = [], s = rec(F); let start = 0, len = 0, asks = 0;
    const show = (lo, hi, l, r) => [A('s', str.split(''), { cls: x => (x >= lo && x <= hi ? 'sel' : len && x >= start && x < start + len ? 'hit' : ''), ptrs: [{ n: 'l', i: l, c: 'p1' }, { n: 'r', i: r, c: 'p2' }].filter(p => p.i >= 0 && p.i < n) }), L('longest so far', len ? [str.slice(start, start + len)] : [])];
    s(2, 'len = 0: no palindrome found yet. Every index will be tried as a centre twice: on the letter, and in the gap after it.', show(1, 0, -1, -1), [['start', start], ['len', len]]);
    for (let i = 0; i < n; i++) {
      for (const even of [false, true]) {
        let l = i, r = even ? i + 1 : i;
        if (r >= n) continue;                       // the gap after the last letter: the loop stops at once
        while (l >= 0 && r < n && str[l] === str[r]) { l--; r++; }
        const got = r - l - 1, pal = str.slice(l + 1, r);
        const where = even ? `Centre in the gap between index ${i} and ${i + 1}` : `Centre on "${str[i]}" at index ${i}`;
        const why = l < 0 ? 'l left the string' : r >= n ? 'r left the string' : `"${str[l]}" at index ${l} is not "${str[r]}" at index ${r}`;
        const ask = asks++ < 8 ? { ask: { q: `${where}. How long is the palindrome that grows from it?`, right: String(got), wrong: [String(got + 2), String(got >= 2 ? got - 2 : got + 4)] } } : {};
        s(4, `${where}. ${got ? `Grew to "${pal}", length ${got}. Stopped: ${why}.` : `Stopped at once: ${why}.`}${got > len ? '' : ` Not longer than len = ${len}.`}`, show(l + 1, r - 1, l, r), [['l', l], ['r', r], ['r − l − 1', got], ['len', len]], ask);
        if (got > len) { const old = len; start = l + 1; len = got; s(5, `${got} is more than ${old}, so "${pal}" is the new best: start = ${start}, len = ${len}.`, show(1, 0, l, r), [['start', start], ['len', len]]); }
      }
    }
    const res = str.slice(start, start + len);
    s(11, `All centres are done. Return s.slice(${start}, ${start + len}) = "${res}".`, show(1, 0, -1, -1), [['start', start], ['len', len]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 647,
  ask: 'Count the pieces of a string that are palindromes. A piece is an unbroken run of letters. Two pieces at different positions count separately, even when they hold the same letters.',
  signals: ['Count all palindromes that are unbroken pieces of one string.', 'Each palindrome has exactly one middle, so counting per middle counts nothing twice.'],
  hints: ['A single letter is a palindrome. When does it become a longer one if you add a letter on each side?', 'Grow from a middle while the two new outer letters are equal. Every step that works is one more palindrome with that middle.', 'Number the centres from 0 to 2n − 2. An even number is a letter, an odd number is a gap. Grow from each, and add 1 for every equal pair.'],
  idea: 'Every palindrome has exactly one centre, and growing from that centre passes through it exactly once. So adding 1 for each step that works, over all 2n − 1 centres, counts every palindrome once and nothing else.',
  steps: ['Loop c from 0 to 2n − 2.', 'Set l to c divided by 2, rounded down. Set r = l for an even c and r = l + 1 for an odd c.', 'While l and r are inside and s[l] equals s[r]: count one palindrome, then move l left and r right.', 'Return the count.'],
  cx: 'O(n²) time, O(1) space.',
  traps: ['Using only the n letter centres. Palindromes of even length such as "aa" are then missed.', 'Counting different palindromes with a set. The question counts positions, so "aaa" gives 6, not 3.', 'Testing s[l] === s[r] before the range checks. With l = −1 both sides can be undefined and the loop goes on.'],
  follow: 'Longest Palindromic Substring (5) uses the same growth and keeps the longest piece. The table dp[i][j] also counts them in O(n²), but it needs O(n²) space.',
  fn: 'countSubstrings',
  code: [
    'function countSubstrings(s) {',
    '  let count = 0;',
    '  for (let c = 0; c < 2 * s.length - 1; c++) {   // 2n − 1 centres',
    '    let l = Math.floor(c / 2), r = l + (c % 2);  // odd c: a gap between two letters',
    '    while (l >= 0 && r < s.length && s[l] === s[r]) {',
    '      count++;                                   // s[l..r] is a palindrome',
    '      l--; r++;',
    '    }',
    '  }',
    '  return count;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'abba' }, { s: 'aaa' }, { s: 'abc' }],
  gen: () => ({ s: Array.from({ length: 1 + Math.floor(Math.random() * 7) }, () => pick(['a', 'b'])).join('') }),
  tests: [[{ s: 'abc' }, 3], [{ s: 'aaa' }, 6], [{ s: 'a' }, 1], [{ s: 'abba' }, 6], [{ s: 'racecar' }, 10]],
  // Independent: cut out every piece and compare it with its reverse.
  brute: d => { const str = d.s; let count = 0; for (let i = 0; i < str.length; i++) for (let j = i + 1; j <= str.length; j++) { const piece = str.slice(i, j); if (piece === piece.split('').reverse().join('')) count++; } return count; },
  run(d) {
    const str = d.s, n = str.length, F = [], s = rec(F); let count = 0, asks = 0;
    const show = (lo, hi, l, r, c) => [A('s', str.split(''), { cls: x => (x >= lo && x <= hi ? c : ''), ptrs: (l === r ? [{ n: 'l, r', i: l, c: 'p1' }] : [{ n: 'l', i: l, c: 'p1' }, { n: 'r', i: r, c: 'p2' }]).filter(p => p.i >= 0 && p.i < n) })];
    s(2, `count = 0. There are 2 × ${n} − 1 = ${2 * n - 1} centre${n === 1 ? '' : 's'}: each letter, and each gap between two letters.`, show(1, 0, -1, -1, ''), [['count', count]]);
    for (let c = 0; c < 2 * n - 1; c++) {
      let l = Math.floor(c / 2), r = l + (c % 2);
      s(4, c % 2 ? `Centre ${c} is odd: the gap between index ${l} and ${r}. l = ${l}, r = ${r}.` : `Centre ${c} is even: the letter "${str[l]}" at index ${l}. l = r = ${l}.`, show(l, r, l, r, 'on'), [['c', c], ['l', l], ['r', r], ['count', count]]);
      while (true) {
        const inside = l >= 0 && r < n, ok = inside && str[l] === str[r];
        const ask = inside && l !== r && asks++ < 6 ? { ask: { q: `l is on "${str[l]}" at index ${l} and r is on "${str[r]}" at index ${r}. What happens?`, right: ok ? 'Equal: count one more palindrome' : 'Not equal: this centre is finished', wrong: [ok ? 'Not equal: this centre is finished' : 'Equal: count one more palindrome'] } } : {};
        if (!ok) { s(5, `${l < 0 ? 'l left the string' : r >= n ? 'r left the string' : `"${str[l]}" at index ${l} is not "${str[r]}" at index ${r}`}, so centre ${c} is finished.`, show(l + 1, r - 1, l, r, 'pre'), [['c', c], ['l', l], ['r', r], ['count', count]], ask); break; }
        count++; const lo = l, hi = r; l--; r++;
        s(7, `${lo === hi ? `One letter, "${str[lo]}",` : `"${str[lo]}" at index ${lo} equals "${str[hi]}" at index ${hi}, so "${str.slice(lo, hi + 1)}"`} is a palindrome: count = ${count}. Then l and r move outwards to ${l} and ${r}.`, show(lo, hi, l, r, 'hit'), [['c', c], ['l', l], ['r', r], ['count', count]], ask);
      }
    }
    s(10, `${n === 1 ? 'The only centre is' : `All ${2 * n - 1} centres are`} done. ${plural(count, 'piece')} of the string ${count === 1 ? 'is a palindrome' : 'are palindromes'}, so return ${count}.`, show(1, 0, -1, -1, ''), [['count', count]], Object.assign({ end: true }, asks ? {} : { ask: { q: 'No two neighbouring letters were ever compared. What is returned?', right: String(count), wrong: [String(count + 1), String(count - 1)] } }));
    F.res = count; return F;
  },
});
})();
