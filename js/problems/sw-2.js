// Sliding window, part 2: the shortest window that becomes valid, and windows of a fixed size.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/sw-2.js
(() => {
const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const word = (n, abc) => Array.from({ length: n }, () => pick(abc.split(''))).join('');
const sorted = t => t.split('').sort().join('');
const inRange = (ptrs, n) => ptrs.filter(q => q.i >= 0 && q.i < n);

DSA.problem({
  num: 209,
  ask: 'You get an array of positive numbers and a target. Find the shortest run of neighbours whose sum is at least the target. Return its length, or 0 if no run reaches the target.',
  signals: ['The words "shortest subarray" with a rule like "sum at least target".', 'All numbers are positive, so a longer window always has a bigger sum.'],
  hints: ['All numbers are positive. What happens to the sum when the window gets one value longer, or one value shorter?', 'Once a window reaches the target, a longer window with the same left end is never better. Try to make it shorter instead.', 'Move right one step at a time and add the value. While the sum is at least the target, record the length, remove the left value and move left.'],
  idea: 'With positive numbers, growing a window raises its sum and shrinking lowers it. So for each right end, shrinking finds the shortest valid window that ends there. Neither pointer ever needs to move back, and every candidate window is checked.',
  steps: ['Start with left = 0, sum = 0 and best = Infinity.', 'Move right over the array and add nums[right] to sum.', 'While sum ≥ target: record right − left + 1, subtract nums[left], move left.', 'Return best, or 0 if best was never set.'],
  cx: 'O(n) time, O(1) space. Each value is added once and removed at most once.',
  traps: ['Using "if" in place of "while" for the shrinking. One new value can allow several steps from the left.', 'Recording the length after shrinking has stopped. That window is already below the target.', 'Returning Infinity when no window works. The answer must be 0 then.'],
  follow: 'They may ask for O(n log n): build prefix sums and binary search the end for each start. With negative numbers the window fails, and 862 needs a deque.',
  fn: 'minSubArrayLen',
  code: [
    'function minSubArrayLen(target, nums) {',
    '  let left = 0, sum = 0, best = Infinity;',
    '  for (let right = 0; right < nums.length; right++) {',
    '    sum += nums[right];                          // grow the window',
    '    while (sum >= target) {                      // valid: record, then shrink',
    '      best = Math.min(best, right - left + 1);',
    '      sum -= nums[left];',
    '      left++;',
    '    }',
    '  }',
    '  return best === Infinity ? 0 : best;',
    '}',
  ],
  call: (f, d) => f(d.target, d.nums),
  presets: [{ target: 7, nums: [2, 3, 1, 2, 4, 3] }, { target: 11, nums: [1, 1, 1, 1, 1, 1] }, { target: 4, nums: [1, 4, 4] }],
  gen: () => ({ target: rnd(3, 15), nums: R(rnd(1, 8), 1, 6) }),
  tests: [[{ target: 7, nums: [2, 3, 1, 2, 4, 3] }, 2], [{ target: 4, nums: [1, 4, 4] }, 1], [{ target: 11, nums: [1, 1, 1, 1, 1, 1, 1, 1] }, 0], [{ target: 1, nums: [1] }, 1], [{ target: 15, nums: [1, 2, 3, 4, 5] }, 5], [{ target: 5, nums: [3] }, 0], [{ target: 6, nums: [1, 1, 1, 9, 1] }, 1]],
  brute: d => { const a = d.nums; let best = 0; for (let i = 0; i < a.length; i++) { let sum = 0; for (let j = i; j < a.length; j++) { sum += a[j]; if (sum >= d.target) { if (!best || j - i + 1 < best) best = j - i + 1; break; } } } return best; },
  run(d) {
    const a = d.nums, t = d.target, n = a.length, F = [], s = rec(F); let left = 0, sum = 0, best = Infinity, bl = -1;
    const show = right => [A('nums', a, { cls: x => (x >= left && x <= right ? 'sel' : bl >= 0 && x >= bl && x < bl + best ? 'hit' : x < left ? 'pre' : ''), ptrs: inRange([{ n: 'left', i: left, c: 'p1' }, { n: 'right', i: right, c: 'p2' }], n) })];
    const vars = right => [['target', t], ['left', left], ['right', right], ['sum', sum], ['best', best === Infinity ? '∞' : best]];
    s(2, `The window is empty: sum = 0. best = ∞ means no window has reached the target ${t} yet.`, show(-1), vars('–'));
    for (let right = 0; right < n; right++) {
      sum += a[right];
      const ok = sum >= t;
      s(4, `Add nums[${right}] = ${a[right]}. sum = ${sum}. ${ok ? `That is at least ${t}, so the window is valid.` : `That is below ${t}, so keep growing.`}`, show(right), vars(right), { ask: { q: `nums[${right}] = ${a[right]} joins the window and the sum becomes ${sum}. The target is ${t}. What comes next?`, right: ok ? 'Record the length, then shrink from the left' : 'Grow: move right one more step', wrong: [ok ? 'Grow: move right one more step' : 'Record the length, then shrink from the left', 'Move left back to index 0'] } });
      while (sum >= t) {
        const size = right - left + 1, better = size < best;
        if (better) { best = size; bl = left; }
        s(6, `Window [${left}..${right}] has sum ${sum} and length ${size}. ${better ? `That is the shortest so far: best = ${best}.` : `Not shorter than best = ${best}.`}`, show(right), vars(right));
        const gone = a[left]; sum -= gone; left++;
        s(8, `Remove nums[${left - 1}] = ${gone} from the left. sum = ${sum}. ${sum >= t ? 'Still valid, so shrink again.' : `Now below ${t}, so stop shrinking.`}`, show(right), vars(right));
      }
    }
    const res = best === Infinity ? 0 : best;
    s(11, res ? `The shortest valid window is [${a.slice(bl, bl + best).join(', ')}], so the answer is ${res}.` : `No window reached ${t}, so the answer is 0.`, [A('nums', a, { cls: x => (bl >= 0 && x >= bl && x < bl + best ? 'hit' : 'pre') })], [['best', res]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 30,
  ask: 'All words in a list have the same length. Find every index of s where a substring starts that is made of all the words, each used once, in any order, with nothing between them.',
  signals: ['Every word has the same length, so s can be cut into equal pieces.', 'The substring you look for always has the same total length: a window of fixed size, counted in words.'],
  hints: ['Every match has the same length. If s is cut into pieces of one word length, what does a match look like?', 'A match is a run of pieces that holds each word as often as the list does. A cut can begin at index 0, 1 and so on, up to the word length minus 1.', 'For each cut, slide a window one piece at a time with a count map. A piece outside the list empties the window. Too many copies of a word: drop pieces from the left.'],
  idea: 'Any match lines up with exactly one of the cuts, so trying every cut finds all matches. Inside one cut, the window never holds more copies of a word than the list has. When it holds as many pieces as the list has words, it must hold exactly the list.',
  steps: ['Count how often each word is in the list.', 'For each start from 0 to word length − 1, begin with an empty window at that start.', 'Read the next piece. If it is not in the list, empty the window and restart after the piece.', 'Otherwise add it. While the window has too many copies of it, drop the leftmost piece.', 'If the window now holds as many pieces as there are words, record its left index.'],
  cx: 'O(n × L) time, where n is the length of s and L is the word length. O(m × L) space for m words.',
  traps: ['Trying only the cut that starts at index 0. A match can start at any index, so every cut is needed.', 'Using a set of words. The list can hold the same word twice, so counts are needed.', 'Emptying the whole window when a word appears too often. Only the pieces up to its first copy must go.'],
  follow: 'The plain version checks every start index with a fresh map: O(n × m × L). Say it first, then explain that sliding by one word reuses the counts.',
  fn: 'findSubstring',
  code: [
    'function findSubstring(s, words) {',
    '  const len = words[0].length, k = words.length, out = [];',
    '  const need = new Map();',
    '  for (const w of words) need.set(w, (need.get(w) || 0) + 1);',
    '  for (let start = 0; start < len; start++) {       // each way to cut s into pieces',
    '    const have = new Map();',
    '    let left = start, used = 0;',
    '    for (let r = start; r + len <= s.length; r += len) {',
    '      const w = s.slice(r, r + len);',
    '      if (!need.has(w)) {                            // not a word of the list',
    '        have.clear(); used = 0; left = r + len;      // start again after it',
    '        continue;',
    '      }',
    '      have.set(w, (have.get(w) || 0) + 1); used++;',
    '      while (have.get(w) > need.get(w)) {            // too many copies of w',
    '        const old = s.slice(left, left + len);       // drop the leftmost piece',
    '        have.set(old, have.get(old) - 1); used--; left += len;',
    '      }',
    '      if (used === k) out.push(left);                // the window holds every word',
    '    }',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.s, d.words),
  same: DSA.same.unordered,
  presets: [{ s: 'barfoothefoobarman', words: ['foo', 'bar'] }, { s: 'ababbaab', words: ['ab', 'ba'] }, { s: 'aaaaa', words: ['a', 'a'] }],
  gen: () => { const len = rnd(1, 2); return { s: word(rnd(2, 10), 'ab'), words: Array.from({ length: rnd(1, 3) }, () => word(len, 'ab')) }; },
  tests: [[{ s: 'barfoothefoobarman', words: ['foo', 'bar'] }, [0, 9]], [{ s: 'wordgoodgoodgoodbestword', words: ['word', 'good', 'best', 'word'] }, []], [{ s: 'barfoofoobarthefoobarman', words: ['bar', 'foo', 'the'] }, [6, 9, 12]], [{ s: 'a', words: ['a'] }, [0]], [{ s: 'aaaa', words: ['a', 'a'] }, [0, 1, 2]], [{ s: 'ab', words: ['ab', 'cd'] }, []]],
  brute: d => { const len = d.words[0].length, total = len * d.words.length, want = d.words.slice().sort().join(','), out = []; for (let i = 0; i + total <= d.s.length; i++) { const parts = []; for (let j = i; j < i + total; j += len) parts.push(d.s.slice(j, j + len)); if (parts.sort().join(',') === want) out.push(i); } return out; },
  run(d) {
    const str = d.s, words = d.words, len = words[0].length, k = words.length, n = str.length, F = [], s = rec(F), out = [], need = new Map();
    for (const w of words) need.set(w, (need.get(w) || 0) + 1);
    let have = new Map(), left = 0, used = 0, start = 0;
    // r is where the piece just read starts (−1: none yet). The window is s[left .. r + len − 1].
    const show = (r, pc, win) => [
      A('s', str.split(''), { cls: x => (x < start ? 'out' : r >= 0 && x >= r && x < r + len && pc ? pc : r >= 0 && x >= left && x < r + len ? win || 'sel' : ''), ptrs: inRange([{ n: 'left', i: left, c: 'p1' }, { n: 'r', i: r, c: 'p2' }], n) }),
      L('words in the window (have of need)', [...need].map(([w, c]) => `${w}: ${have.get(w) || 0} of ${c}`)),
      L('out', out),
    ];
    const vars = r => [['start', start], ['left', left], ['r', r < 0 ? '–' : r], ['used', used], ['k', k]];
    s(4, `Count the words of the list. Each piece of s is ${len} long, and a match needs ${k} piece${k === 1 ? '' : 's'}.`, show(-1), [['len', len], ['k', k]]);
    for (start = 0; start < len; start++) {
      have = new Map(); left = start; used = 0;
      s(7, `Cut number ${start + 1} of ${len}: pieces begin at index ${start}. The window is empty and left = ${left}.`, show(-1), vars(-1));
      for (let r = start; r + len <= n; r += len) {
        const w = str.slice(r, r + len), foreign = !need.has(w), over = !foreign && (have.get(w) || 0) + 1 > need.get(w);
        const opts = ['Empty the window and restart after it', 'Add it and drop nothing', 'Add it, then drop pieces from the left'], right = opts[foreign ? 0 : over ? 2 : 1];
        const ask = start > 0 && foreign && used === 0 ? {} : { ask: { q: `The next piece is "${w}" at index ${r}. The window holds ${used} piece${used === 1 ? '' : 's'}. What happens?`, right, wrong: opts.filter(o => o !== right) } };
        if (foreign) {
          have.clear(); used = 0; left = r + len;
          s(11, `"${w}" is not in the list, so no match can contain it. Empty the window and set left = ${left}.`, show(r, 'bad'), vars(r), ask);
          continue;
        }
        have.set(w, (have.get(w) || 0) + 1); used++;
        s(14, `Add "${w}": the window has ${have.get(w)} of it and the list has ${need.get(w)}. used = ${used}.${over ? ' That is one too many.' : ''}`, show(r, 'on'), vars(r), ask);
        while (have.get(w) > need.get(w)) {
          const old = str.slice(left, left + len);
          have.set(old, have.get(old) - 1); used--; left += len;
          s(17, `Drop the leftmost piece "${old}". left = ${left}, used = ${used}. ${have.get(w) > need.get(w) ? `Still too many "${w}".` : `The count of "${w}" is fine now.`}`, show(r, 'on'), vars(r));
        }
        if (used === k) {
          out.push(left);
          s(19, `used is ${k}, the number of words, and no word is over its count. So s[${left}..${r + len - 1}] is a match: add ${left}.`, show(r, 'hit', 'hit'), vars(r));
        }
      }
    }
    start = 0;
    s(22, out.length ? `Matches start at ${out.join(', ')}.` : 'No window ever held every word, so the answer is an empty list.', [A('s', str.split(''), { cls: x => (out.some(o => x >= o && x < o + len * k) ? 'hit' : 'pre') }), L('out', out)], [], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 438,
  ask: 'Given two strings s and p, return every index of s where a substring starts that is an anagram of p. An anagram has the same letters with the same counts, in any order.',
  signals: ['Every answer has the same length as p: a window of fixed size.', 'Order inside the window does not matter, only the letter counts.'],
  hints: ['How long is every anagram of p? What does that say about the windows you must check?', 'Two neighbouring windows differ by one letter that comes in and one that goes out. You do not need to count the whole window again.', 'Keep for each letter how many the window still lacks, and one total called missing. Update both for the letter that enters and the one that leaves. A full window with missing 0 is an answer.'],
  idea: 'need holds, for each letter, the count in p minus the count in the window. missing is the sum of the positive values. A window as long as p with missing 0 has every letter of p, and it has no room for anything else.',
  steps: ['Fill need with the letter counts of p, and set missing to the length of p.', 'For each index i: if the window still lacks s[i], lower missing. Then lower need for s[i].', 'If the window is now too long, raise need for the letter at i − p.length. If that need is above 0, raise missing.', 'If missing is 0, record the start i − p.length + 1.'],
  cx: 'O(n) time for a string of length n. O(1) space, because there are at most 26 letters.',
  traps: ['Sorting every window. With k as the length of p, that costs O(n × k log k) and misses the point of the window.', 'Lowering missing for every letter that enters. An extra copy does not help, so check that need is above 0 first.', 'Recording the index i. The answer is the start of the window, i − p.length + 1.'],
  follow: 'Another well-known version keeps two arrays of 26 counts and compares them after every step. It is O(26 × n) and easier to write. Permutation in String (567) is the same task with a yes or no answer.',
  fn: 'findAnagrams',
  code: [
    'function findAnagrams(s, p) {',
    '  const need = new Map(), out = [];',
    '  for (const c of p) need.set(c, (need.get(c) || 0) + 1);',
    '  let missing = p.length;                        // letters of p the window still lacks',
    '  for (let i = 0; i < s.length; i++) {',
    '    const enter = s[i];',
    '    if ((need.get(enter) || 0) > 0) missing--;   // this letter was wanted',
    '    need.set(enter, (need.get(enter) || 0) - 1);',
    '    if (i >= p.length) {                         // too long: the left letter leaves',
    '      const leave = s[i - p.length];',
    '      need.set(leave, need.get(leave) + 1);',
    '      if (need.get(leave) > 0) missing++;        // the window lacks it again',
    '    }',
    '    if (missing === 0) out.push(i - p.length + 1);',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.s, d.p),
  presets: [{ s: 'cbaebabacd', p: 'abc' }, { s: 'abab', p: 'ab' }, { s: 'aabaa', p: 'aa' }],
  gen: () => ({ s: word(rnd(1, 9), 'abc'), p: word(rnd(1, 3), 'abc') }),
  tests: [[{ s: 'cbaebabacd', p: 'abc' }, [0, 6]], [{ s: 'abab', p: 'ab' }, [0, 1, 2]], [{ s: 'a', p: 'a' }, [0]], [{ s: 'ab', p: 'abc' }, []], [{ s: 'aabaa', p: 'aa' }, [0, 3]], [{ s: 'baa', p: 'aa' }, [1]], [{ s: 'abc', p: 'd' }, []]],
  brute: d => { const k = d.p.length, want = sorted(d.p), out = []; for (let i = 0; i + k <= d.s.length; i++) if (sorted(d.s.slice(i, i + k)) === want) out.push(i); return out; },
  run(d) {
    const str = d.s, p = d.p, k = p.length, n = str.length, F = [], s = rec(F), need = new Map(), out = [];
    for (const c of p) need.set(c, (need.get(c) || 0) + 1);
    let missing = k, lo = 0;
    const show = (i, cur, win) => [
      A('s', str.split(''), { cls: x => (x === i && cur ? cur : x >= lo && x <= i ? win || 'sel' : x < lo ? 'pre' : ''), ptrs: inRange([{ n: 'i', i, c: 'p1' }], n) }),
      L(`need for p = "${p}" (letter: how many the window lacks)`, [...need].map(([c, v]) => `${c}: ${v}`)),
      L('out', out),
    ];
    const vars = i => [['i', i], ['missing', missing], ['window', i < 0 ? '""' : `"${str.slice(lo, i + 1)}"`]];
    s(4, `p has ${k} letter${k === 1 ? '' : 's'}. need says how many of each letter the window still lacks. The window is empty, so missing = ${k}.`, show(-1), vars(-1));
    for (let i = 0; i < n; i++) {
      const enter = str[i], before = need.get(enter) || 0;
      if (before > 0) missing--;
      need.set(enter, before - 1);
      s(8, before > 0 ? `"${enter}" enters. The window lacked ${before} of it, so missing falls to ${missing}.` : `"${enter}" enters, but the window did not lack it. Its need goes to −${1 - before}: the window has more of it than p needs. missing stays ${missing}.`, show(i, 'on'), vars(i),
        { ask: { q: `"${enter}" at index ${i} enters the window. Its need count is ${before}. What happens to missing?`, right: before > 0 ? 'It falls by 1' : 'It stays the same', wrong: [before > 0 ? 'It stays the same' : 'It falls by 1', 'It rises by 1'] } });
      if (i >= k) {
        const leave = str[i - k];
        need.set(leave, need.get(leave) + 1); lo = i - k + 1;
        const after = need.get(leave);
        if (after > 0) missing++;
        s(12, after > 0 ? `The window is too long, so "${leave}" at index ${i - k} leaves. The window lacks it again: missing rises to ${missing}.` : `The window is too long, so "${leave}" at index ${i - k} leaves. The window had more of it than p needs (need is now ${after}), so missing stays ${missing}.`, show(i), vars(i));
      }
      if (i >= k - 1) {
        const win = str.slice(i - k + 1, i + 1);
        if (missing === 0) { out.push(i - k + 1); s(14, `missing is 0, so "${win}" has exactly the letters of p. Add its start index, ${i - k + 1}.`, show(i, 'hit', 'hit'), vars(i)); }
        else s(14, `missing is ${missing}, so "${win}" is not an anagram of p. Nothing is added.`, show(i), vars(i));
      }
    }
    s(16, out.length ? `Anagrams of "${p}" start at ${out.join(', ')}.` : `No window is an anagram of "${p}", so the answer is an empty list.`, [A('s', str.split(''), { cls: x => (out.some(o => x >= o && x < o + k) ? 'hit' : 'pre') }), L('out', out)], [], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 567,
  ask: 'Given two strings of lowercase letters, s1 and s2, say whether some substring of s2 is a rearrangement of s1. Return true or false.',
  signals: ['"Permutation of s1 inside s2": the letters must be next to each other, in any order.', 'The window always has the length of s1, so it has a fixed size.'],
  hints: ['A rearrangement of s1 has the same length and the same letter counts as s1. Which windows of s2 can match?', 'Slide a window of that length over s2. One letter enters and one leaves, so only two counts change per step.', 'Keep 26 counts for s1 and 26 for the window, plus how many of the 26 letters have equal counts. Update that number for the two changed letters. At 26, return true.'],
  idea: 'A window is a rearrangement of s1 exactly when all 26 letter counts are equal. matches is the number of letters with equal counts. A step changes two counts only, so matches can be corrected in O(1) and is always right.',
  steps: ['If s1 is longer than s2, return false.', 'Count the letters of s1 into want and the first window of s2 into have.', 'Set matches to the number of letters where want and have are equal.', 'For each next index: add the new letter and fix matches, then remove the old letter and fix matches.', 'Return true as soon as matches is 26. Check once more after the loop.'],
  cx: 'O(n) time for s2 of length n, after 26 steps of setup. O(1) space: two arrays of 26.',
  traps: ['Checking only inside the loop. The last window is finished after the loop, so it needs its own check.', 'Raising matches when a count becomes equal but not lowering it when an equal count breaks.', 'Forgetting the case where s1 is longer than s2. Reading past the end gives NaN indexes.'],
  follow: 'The shorter version compares the two arrays of 26 after every step. It is O(26 × n) and fine to say first. Find All Anagrams (438) asks for every start index instead of true or false.',
  fn: 'checkInclusion',
  code: [
    'function checkInclusion(s1, s2) {',
    '  if (s1.length > s2.length) return false;',
    '  const k = s1.length, A = 97;                    // 97 is the code of "a"',
    '  const want = new Array(26).fill(0), have = new Array(26).fill(0);',
    '  for (let i = 0; i < k; i++) {',
    '    want[s1.charCodeAt(i) - A]++;',
    '    have[s2.charCodeAt(i) - A]++;                 // the first window',
    '  }',
    '  let matches = 0;                                // letters with equal counts',
    '  for (let c = 0; c < 26; c++) if (want[c] === have[c]) matches++;',
    '  for (let i = k; i < s2.length; i++) {',
    '    if (matches === 26) return true;',
    '    const add = s2.charCodeAt(i) - A, drop = s2.charCodeAt(i - k) - A;',
    '    have[add]++;                                  // one letter enters',
    '    if (have[add] === want[add]) matches++;',
    '    else if (have[add] === want[add] + 1) matches--;',
    '    have[drop]--;                                 // one letter leaves',
    '    if (have[drop] === want[drop]) matches++;',
    '    else if (have[drop] === want[drop] - 1) matches--;',
    '  }',
    '  return matches === 26;',
    '}',
  ],
  call: (f, d) => f(d.s1, d.s2),
  presets: [{ s1: 'ab', s2: 'eidbaooo' }, { s1: 'ab', s2: 'eidboaoo' }, { s1: 'abc', s2: 'ccabcb' }],
  gen: () => ({ s1: word(rnd(1, 3), 'abc'), s2: word(rnd(1, 8), 'abc') }),
  tests: [[{ s1: 'ab', s2: 'eidbaooo' }, true], [{ s1: 'ab', s2: 'eidboaoo' }, false], [{ s1: 'a', s2: 'a' }, true], [{ s1: 'abc', s2: 'ab' }, false], [{ s1: 'adc', s2: 'dcda' }, true], [{ s1: 'ab', s2: 'ccba' }, true], [{ s1: 'aa', s2: 'aba' }, false], [{ s1: 'aab', s2: 'cbaab' }, true]],
  brute: d => { const k = d.s1.length, want = sorted(d.s1); for (let i = 0; i + k <= d.s2.length; i++) if (sorted(d.s2.slice(i, i + k)) === want) return true; return false; },
  run(d) {
    const s1 = d.s1, s2 = d.s2, k = s1.length, n = s2.length, F = [], s = rec(F), code = t => t.charCodeAt(0) - 97;
    const letters = [...new Set((s1 + s2).split(''))].sort();
    const want = new Array(26).fill(0), have = new Array(26).fill(0); let matches = 0, lo = 0;
    const table = () => G('letter counts (letters not shown are 0 in both rows)', [letters.map(c => ({ v: want[code(c)], c: '' })), letters.map(c => ({ v: have[code(c)], c: have[code(c)] === want[code(c)] ? 'hit' : 'bad' }))], { rh: ['want (s1)', 'have (window)'], ch: letters });
    const show = (hi, mark, win) => [A('s2', s2.split(''), { cls: x => (x === mark ? 'on' : x >= lo && x <= hi ? win || 'sel' : x < lo ? 'pre' : ''), ptrs: inRange([{ n: 'i', i: hi, c: 'p1' }], n) }), A('s1', s1.split('')), table()];
    const vars = hi => [['k', k], ['matches', matches], ['window', `"${s2.slice(lo, hi + 1)}"`]];
    if (k > n) {
      s(2, `s1 has ${k} letters and s2 has only ${n}. No window of s2 is long enough, so return false.`, [A('s2', s2.split('')), A('s1', s1.split(''))], [['k', k]], { end: true });
      F.res = false; return F;
    }
    for (let i = 0; i < k; i++) { want[code(s1[i])]++; have[code(s2[i])]++; }
    s(7, `Count the letters of s1 into want. Count the first ${k} letter${k === 1 ? '' : 's'} of s2, "${s2.slice(0, k)}", into have.`, show(k - 1, -1), [['k', k]]);
    for (let c = 0; c < 26; c++) if (want[c] === have[c]) matches++;
    s(10, `${matches} of the 26 letters have equal counts. A letter that is in neither string is 0 in both rows, so it matches too.`, show(k - 1, -1), vars(k - 1));
    let res = null;
    for (let i = k; i < n; i++) {
      if (matches === 26) { res = true; s(12, `matches is 26, so every count is equal. The window "${s2.slice(lo, lo + k)}" is a rearrangement of s1. Return true.`, show(i - 1, -1, 'hit'), vars(i - 1), { end: true }); break; }
      const add = code(s2[i]), drop = code(s2[i - k]), wasEq = have[add] === want[add];
      have[add]++;
      const up = have[add] === want[add];
      if (up) matches++; else if (wasEq) matches--;
      s(up ? 15 : 16, `"${s2[i]}" at index ${i} enters: have is ${have[add]}, want is ${want[add]}. ${up ? `They are equal now, so matches rises to ${matches}.` : wasEq ? `They were equal before, so matches falls to ${matches}.` : `They were different before and still are, so matches stays ${matches}.`}`, show(i, i), vars(i),
        { ask: { q: `"${s2[i]}" at index ${i} enters the window. Its have count goes from ${have[add] - 1} to ${have[add]}, and want is ${want[add]}. What happens to matches?`, right: up ? 'It rises by 1' : wasEq ? 'It falls by 1' : 'It stays the same', wrong: ['It rises by 1', 'It falls by 1', 'It stays the same'].filter(o => o !== (up ? 'It rises by 1' : wasEq ? 'It falls by 1' : 'It stays the same')) } });
      const wasEq2 = have[drop] === want[drop];
      have[drop]--; lo = i - k + 1;
      const up2 = have[drop] === want[drop];
      if (up2) matches++; else if (wasEq2) matches--;
      s(up2 ? 18 : 19, `"${s2[i - k]}" at index ${i - k} leaves: have is ${have[drop]}, want is ${want[drop]}. ${up2 ? `They are equal now, so matches rises to ${matches}.` : wasEq2 ? `They were equal before, so matches falls to ${matches}.` : `They were different before and still are, so matches stays ${matches}.`}`, show(i, -1), vars(i));
    }
    if (res === null) {
      res = matches === 26;
      s(21, res ? `The loop is over and matches is 26. The last window "${s2.slice(lo, lo + k)}" is a rearrangement of s1, so return true.` : `The loop is over and matches is ${matches}, not 26. No window had the letters of s1, so return false.`, show(n - 1, -1, res ? 'hit' : 'pre'), vars(n - 1), { end: true });
    }
    F.res = res; return F;
  },
});
})();
