// Dynamic programming, part 3: a table over two strings, and paths in a grid.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/dp-3.js
(() => {
const tf = b => (b ? 'T' : 'F');
const word = b => (b ? 'true' : 'false');
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : ['Nothing is written']; };
// A table whose cells appear as they are filled. done is a set of "i,j" keys, src a list of [i, j] cells that were read.
const table = (label, dp, done, rh, ch, ci, cj, src, good) => G(label, dp.map((row, i) => row.map((v, j) => ({
  v: done.has(i + ',' + j) ? (typeof v === 'boolean' ? tf(v) : v) : '',
  c: i === ci && j === cj ? 'on' : src && src.some(([a, b]) => a === i && b === j) ? 'sel' : done.has(i + ',' + j) && good && good(v) ? 'hit' : '',
}))), { rh, ch });
const heads = str => ['∅'].concat(str.split(''));

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 72, anim: 'edit',
  ask: 'You may insert a letter, delete a letter or replace a letter. Each of these costs one step. Return the smallest number of steps that turns the first word into the second word.',
  signals: ['Two strings, and the question is about the cheapest way to turn one into the other.', 'The choice at one letter changes what is left to solve for both strings.'],
  hints: ['Look only at the last letter of each word. If they are equal, what is left to solve?', 'If the last letters differ, there are three ways to fix that. Each one leaves a shorter pair of words.', 'Fill a table where dp[i][j] is the cost for the first i letters of s and the first j letters of t. Equal letters copy the diagonal. Otherwise take 1 plus the smallest of diagonal, above and left.'],
  idea: 'Every way to edit ends with one of four moves at the last letters: keep, replace, delete or insert. Each move leaves a smaller pair of prefixes whose best cost is already in the table. Taking the cheapest of them gives the best cost for this pair.',
  steps: ['Make a table with one extra row and one extra column for the empty prefix.', 'Row 0 holds 0, 1, 2 and so on: only inserts. Column 0 holds the same: only deletes.', 'If the two letters are equal, copy the diagonal cell.', 'Otherwise take 1 plus the smallest of the diagonal (replace), the cell above (delete) and the cell on the left (insert).', 'The answer is the bottom right cell.'],
  cx: 'O(m × n) time and space. Two rows are enough, which gives O(n) space.',
  traps: ['Reading s[i] in place of s[i − 1]. Row i stands for the first i letters, so its last letter is at index i − 1.', 'Leaving row 0 and column 0 at zero. An empty word needs j inserts to become j letters.', 'Adding 1 when the letters are equal. A kept letter costs nothing.'],
  follow: 'They may ask for the list of edits, not only the count. Walk back from the bottom right cell and at each cell follow the neighbour that gave its value.',
});
DSA.problem({
  num: 1143, anim: 'lcs',
  ask: 'A subsequence keeps some letters of a string in their original order. Return the length of the longest subsequence that two given strings share. Return 0 if they share nothing.',
  signals: ['Two strings, and letters may be skipped but never reordered.', 'Trying every subsequence is 2ⁿ, yet the answer for two prefixes depends only on shorter prefixes.'],
  hints: ['Look at the last letter of each string. If they are equal, can that letter be part of the answer?', 'If the last letters differ, at least one of them is not used. Drop one and solve the rest. Try both.', 'Let dp[i][j] be the answer for the first i letters of s and the first j of t. Equal letters give diagonal plus 1. Otherwise take the larger of the cells above and on the left.'],
  idea: 'When the last letters are equal, pairing them never hurts, so the answer is one more than the answer without them. When they differ, one of the two is useless for this pair of prefixes. The better of the two smaller answers is then the answer here.',
  steps: ['Make a table with one extra row and column of zeroes for the empty prefix.', 'Go through the cells row by row.', 'If s[i − 1] equals t[j − 1], write the diagonal cell plus 1.', 'Otherwise write the larger of the cell above and the cell on the left.', 'The answer is the bottom right cell.'],
  cx: 'O(m × n) time and space. Two rows are enough, which gives O(n) space.',
  traps: ['Mixing this up with the longest common substring. A substring has no gaps, so a mismatch there resets the cell to 0.', 'Taking the diagonal plus 1 when the letters differ.', 'Off by one: row i uses the letter s[i − 1].'],
  follow: 'To print the subsequence itself, walk back from the bottom right cell. On equal letters take the letter and go diagonally. Otherwise go to the larger neighbour.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 10,
  ask: 'Decide whether a pattern matches a whole string. In the pattern, a dot stands for any one letter. A star means zero or more copies of the item just before it.',
  signals: ['A pattern with a "zero or more" item must cover the whole string.', 'A star can take many letters, so one left-to-right pass cannot decide how many.'],
  hints: ['A star never stands alone. Treat the letter and its star as one item. How many letters of the string can that item take?', 'The item can take nothing, and then it is as if the item were not in the pattern. Or it takes one letter that fits, and stays ready to take more.', 'Let dp[i][j] say whether i letters of s match the first j characters of p. A star cell is true if the cell two to the left is true, or the letter fits and the cell above is true.'],
  idea: 'A star item either matches nothing, or it matches one more letter and stays in the pattern. "Nothing" is the cell two columns to the left. "One more" is the cell above, because the string loses a letter and the pattern stays the same. These two cases cover every count.',
  steps: ['Make a table of false with one extra row and column for the empty prefix. Set dp[0][0] to true.', 'Row 0: a star cell copies the cell two columns to the left, since the item can match nothing.', 'A plain letter or a dot: the cell is true when it fits s[i − 1] and the diagonal cell is true.', 'A star: the cell is true when the cell two to the left is true.', 'A star is also true when the item before it fits s[i − 1] and the cell above is true.', 'Return the bottom right cell.'],
  cx: 'O(m × n) time and space. m and n are the lengths of the string and the pattern.',
  traps: ['Leaving row 0 all false. The pattern "a*b*" matches the empty string.', 'For a star, comparing s[i − 1] with p[j − 1]. That is the star itself. The letter to compare is p[j − 2].', 'For "one more letter", looking at the diagonal cell. The star item stays, so the right cell is the one above.', 'Checking only whether the pattern is found somewhere inside. The whole string must be covered.'],
  follow: 'Wildcard Matching (44) is close: there the star alone stands for any run of letters. Its star cell looks left by one column, not two.',
  fn: 'isMatch',
  code: [
    'function isMatch(s, p) {',
    '  const m = s.length, n = p.length;',
    '  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));',
    '  dp[0][0] = true;                                  // empty matches empty',
    '  for (let j = 2; j <= n; j++)',
    "    if (p[j - 1] === '*') dp[0][j] = dp[0][j - 2];   // x* can match nothing",
    '  for (let i = 1; i <= m; i++) {',
    '    for (let j = 1; j <= n; j++) {',
    "      if (p[j - 1] === '*') {",
    "        const fits = p[j - 2] === '.' || p[j - 2] === s[i - 1];",
    '        dp[i][j] = dp[i][j - 2] || (fits && dp[i - 1][j]);   // none, or one more',
    '      } else {',
    "        const fits = p[j - 1] === '.' || p[j - 1] === s[i - 1];",
    '        dp[i][j] = fits && dp[i - 1][j - 1];               // both move on',
    '      }',
    '    }',
    '  }',
    '  return dp[m][n];',
    '}',
  ],
  call: (f, d) => f(d.s, d.p),
  presets: [{ s: 'aab', p: 'c*a*b' }, { s: 'ab', p: '.*' }, { s: 'aa', p: 'a' }],
  gen: () => {
    const k = 1 + Math.floor(Math.random() * 3), items = [];
    for (let x = 0; x < k; x++) items.push([pick(['a', 'b', 'a', 'b', '.']), Math.random() < 0.5]);
    const p = items.map(([c, star]) => c + (star ? '*' : '')).join('');
    let s = '';
    if (Math.random() < 0.6) items.forEach(([c, star]) => { const times = star ? Math.floor(Math.random() * 3) : 1; for (let x = 0; x < times; x++) s += c === '.' ? pick(['a', 'b']) : c; });
    else s = Array.from({ length: Math.floor(Math.random() * 5) }, () => pick(['a', 'b'])).join('');
    return { s: s.slice(0, 5), p };
  },
  tests: [[{ s: 'aa', p: 'a' }, false], [{ s: 'aa', p: 'a*' }, true], [{ s: 'ab', p: '.*' }, true], [{ s: 'aab', p: 'c*a*b' }, true], [{ s: 'mississippi', p: 'mis*is*p*.' }, false], [{ s: '', p: 'a*' }, true], [{ s: '', p: 'a' }, false], [{ s: 'ab', p: '.*c' }, false], [{ s: 'aaa', p: 'ab*a*c*a' }, true], [{ s: '', p: '' }, true], [{ s: 'a', p: '' }, false], [{ s: 'aaa', p: 'a*a' }, true], [{ s: 'a', p: 'ab*' }, true], [{ s: 'abcd', p: 'd*' }, false]],
  // Independent: the pattern uses a part of JavaScript's own regular expression language.
  brute: d => new RegExp('^(?:' + d.p + ')$').test(d.s),
  run(d) {
    const S = d.s, P = d.p, m = S.length, n = P.length, F = [], s = rec(F), done = new Set();
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));
    const show = (ci, cj, src) => [table('dp[i][j]: do the first i letters of s match the first j characters of p?', dp, done, heads(S), heads(P), ci, cj, src, v => v)];
    let asked = 0, asks = 0;
    for (let i = 0; i <= m; i++) done.add(i + ',0'); for (let j = 0; j <= n; j++) done.add('0,' + j);
    s(3, `The table has ${m + 1} rows and ${n + 1} columns. Row 0 and column 0 stand for the empty prefix. Every cell starts as false.`, show(), [['m', m], ['n', n]]);
    dp[0][0] = true;
    s(4, 'An empty pattern matches an empty string, so dp[0][0] is true.', show(0, 0), []);
    for (let j = 2; j <= n; j++) if (P[j - 1] === '*') {
      dp[0][j] = dp[0][j - 2];
      s(6, `Row 0 is the empty string. "${P[j - 2]}*" can match nothing, so dp[0][${j}] copies dp[0][${j - 2}]: ${word(dp[0][j])}.`, show(0, j, [[0, j - 2]]), [['j', j]], asks++ < 1 ? { ask: { q: `The string is empty. The pattern so far ends with "${P[j - 2]}*", and dp[0][${j - 2}] is ${word(dp[0][j - 2])}. What is dp[0][${j}]?`, right: word(dp[0][j]), wrong: [word(!dp[0][j])] } } : {});
    }
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const c = S[i - 1];
      if (P[j - 1] === '*') {
        const x = P[j - 2], fits = x === '.' || x === c, none = dp[i][j - 2], more = fits && dp[i - 1][j];
        dp[i][j] = none || more; done.add(i + ',' + j);
        const ask = asked++ < 3 ? { ask: { q: `Cell (${i}, ${j}): the item is "${x}*" and the letter is '${c}'. Two to the left is ${word(none)}. The cell above is ${word(dp[i - 1][j])}. What goes in?`, right: word(dp[i][j]), wrong: [word(!dp[i][j])] } } : {};
        s(11, `If "${x}*" takes nothing, look two to the left: dp[${i}][${j - 2}] is ${word(none)}. ` + (fits ? `"${x}" fits '${c}', so one more letter is allowed if the cell above is true. It is ${word(dp[i - 1][j])}.` : `"${x}" does not fit '${c}', so it cannot take this letter.`) + ` dp[${i}][${j}] = ${word(dp[i][j])}.`, show(i, j, fits ? [[i, j - 2], [i - 1, j]] : [[i, j - 2]]), [['i', i], ['j', j], ['fits', word(fits)]], ask);
      } else {
        const x = P[j - 1], fits = x === '.' || x === c;
        dp[i][j] = fits && dp[i - 1][j - 1]; done.add(i + ',' + j);
        const ask = asks++ < 2 ? { ask: { q: `Cell (${i}, ${j}): the pattern item is "${x}" and the letter is '${c}'. The diagonal cell is ${word(dp[i - 1][j - 1])}. What goes in?`, right: word(dp[i][j]), wrong: [word(!dp[i][j])] } } : {};
        s(14, (fits ? `"${x}" fits '${c}'. Both move back one place, so copy the diagonal dp[${i - 1}][${j - 1}]: ${word(dp[i][j])}.` : `"${x}" does not fit '${c}', so dp[${i}][${j}] is false.`), show(i, j, fits ? [[i - 1, j - 1]] : []), [['i', i], ['j', j], ['fits', word(fits)]], ask);
      }
    }
    const res = dp[m][n];
    s(18, `The bottom right cell is ${word(res)}. "${P}" ${res ? 'matches' : 'does not match'} the whole of "${S}".`, show(m, n), [['answer', word(res)]], Object.assign({ end: true }, asked + asks === 0 ? { ask: { q: 'The table is full. What is returned?', right: word(res), wrong: [word(!res)] } } : {}));
    F.res = res; return F;
  },
});

DSA.problem({
  num: 97,
  ask: 'Two strings are mixed into a third one. The letters of each string keep their own order, but the two strings may take turns in any way. Decide whether s3 can be built like this from s1 and s2.',
  signals: ['Two strings are consumed from the left, and a third string says which letter must come next.', 'When both strings offer the same next letter, a greedy choice can be wrong.'],
  hints: ['Suppose you have used i letters of s1 and j letters of s2. How many letters of s3 are built? Does the order of the earlier turns matter?', 'It does not matter. So the state is only the pair i and j, and the next letter needed is s3 at position i + j.', 'Let dp[i][j] be true if i letters of s1 and j of s2 build the start of s3. It needs a true cell above with a fitting s1 letter, or a true left cell with a fitting s2 letter.'],
  idea: 'The last letter of the built part came from s1 or from s2. If it came from s1, the part before it was built from one letter less of s1, which is the cell above. If it came from s2, it is the cell on the left. Checking both covers every way to take turns.',
  steps: ['If the lengths do not add up to the length of s3, return false.', 'Make a table of false with one extra row and column. Set dp[0][0] to true.', 'For each cell, read the letter c = s3[i + j − 1].', 'The cell is true if the cell above is true and s1[i − 1] is c.', 'It is also true if the cell on the left is true and s2[j − 1] is c.', 'Return the bottom right cell.'],
  cx: 'O(m × n) time and space. One row is enough, which gives O(n) space.',
  traps: ['Skipping the length check. Then s3 can be longer than the table covers, and the answer is wrong.', 'Two pointers that always take from s1 first. When both letters fit, the wrong choice blocks a valid answer.', 'Reading s3[i + j]. With i + j letters used, the last one sits at index i + j − 1.', 'Looking above when i is 0, or left when j is 0. Those cells do not exist.'],
  follow: 'They ask for O(n) space. Keep one row: before the update, dp[j] is the cell above, and dp[j − 1] is the cell on the left.',
  fn: 'isInterleave',
  code: [
    'function isInterleave(s1, s2, s3) {',
    '  const m = s1.length, n = s2.length;',
    '  if (m + n !== s3.length) return false;',
    '  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));',
    '  dp[0][0] = true;                       // nothing builds nothing',
    '  for (let i = 0; i <= m; i++) {',
    '    for (let j = 0; j <= n; j++) {',
    '      if (i === 0 && j === 0) continue;',
    '      const c = s3[i + j - 1];           // the letter that must come last',
    '      const fromS1 = i > 0 && dp[i - 1][j] && s1[i - 1] === c;',
    '      const fromS2 = j > 0 && dp[i][j - 1] && s2[j - 1] === c;',
    '      dp[i][j] = fromS1 || fromS2;',
    '    }',
    '  }',
    '  return dp[m][n];',
    '}',
  ],
  call: (f, d) => f(d.s1, d.s2, d.s3),
  presets: [{ s1: 'aab', s2: 'abc', s3: 'aaabbc' }, { s1: 'ab', s2: 'cd', s3: 'cabd' }, { s1: 'ab', s2: 'ba', s3: 'aabb' }],
  gen: () => {
    const str = k => Array.from({ length: k }, () => pick(['a', 'b', 'c'])).join('');
    const s1 = str(Math.floor(Math.random() * 5)), s2 = str(Math.floor(Math.random() * 5));
    let i = 0, j = 0, s3 = '';
    while (i < s1.length || j < s2.length) { if (j >= s2.length || (i < s1.length && Math.random() < 0.5)) s3 += s1[i++]; else s3 += s2[j++]; }
    const r = Math.random();
    if (r < 0.3 && s3.length > 1) { const a = s3.split(''), x = Math.floor(Math.random() * (a.length - 1)); [a[x], a[x + 1]] = [a[x + 1], a[x]]; s3 = a.join(''); }
    else if (r < 0.4 && s3.length) { const x = Math.floor(Math.random() * s3.length); s3 = s3.slice(0, x) + pick(['a', 'b', 'c']) + s3.slice(x + 1); }
    else if (r < 0.45) s3 += 'a';
    return { s1, s2, s3 };
  },
  tests: [[{ s1: 'aabcc', s2: 'dbbca', s3: 'aadbbcbcac' }, true], [{ s1: 'aabcc', s2: 'dbbca', s3: 'aadbbbaccc' }, false], [{ s1: '', s2: '', s3: '' }, true], [{ s1: 'a', s2: '', s3: 'a' }, true], [{ s1: '', s2: 'b', s3: 'a' }, false], [{ s1: 'a', s2: 'b', s3: 'abc' }, false], [{ s1: 'ab', s2: 'ba', s3: 'abab' }, true], [{ s1: 'ab', s2: 'ba', s3: 'bbaa' }, false]],
  // Slow and independent: try both choices at every letter of s3, with no table.
  brute: d => { const { s1, s2, s3 } = d; if (s1.length + s2.length !== s3.length) return false; const go = (i, j) => i + j === s3.length || (i < s1.length && s1[i] === s3[i + j] && go(i + 1, j)) || (j < s2.length && s2[j] === s3[i + j] && go(i, j + 1)); return go(0, 0); },
  run(d) {
    const { s1, s2, s3 } = d, m = s1.length, n = s2.length, F = [], s = rec(F), done = new Set();
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));
    const show = (ci, cj, src) => {
      const k = ci === undefined ? -1 : ci + cj - 1;
      const panels = [table('dp[i][j]: do i letters of s1 (rows) and j letters of s2 (columns) build the first i + j of s3?', dp, done, heads(s1), heads(s2), ci, cj, src, v => v)];
      if (s3.length) panels.push(A('s3', s3.split(''), { cls: x => (x === k ? 'on' : x < k ? 'pre' : ''), ptrs: k >= 0 && k < s3.length ? [{ n: 'i+j−1', i: k, c: 'p1' }] : [] }));
      return panels;
    };
    if (m + n !== s3.length) {
      s(3, `s1 and s2 have ${m} + ${n} = ${m + n} letters, but s3 has ${s3.length}. The lengths do not fit, so the answer is false.`, [L('s1', s1.split('')), L('s2', s2.split('')), L('s3', s3.split(''))], [['m', m], ['n', n]], { end: true, ask: { q: `s1 has ${m} letters, s2 has ${n} and s3 has ${s3.length}. What happens first?`, right: 'Return false at once', wrong: ['Fill the whole table'] } });
      F.res = false; return F;
    }
    s(3, `The lengths fit: ${m} + ${n} = ${s3.length}. So the table can decide.`, show(), [['m', m], ['n', n]]);
    dp[0][0] = true; done.add('0,0');
    s(5, 'Zero letters of s1 and zero of s2 build the empty start of s3. dp[0][0] is true.', show(0, 0), []);
    let asked = 0;
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      if (i === 0 && j === 0) continue;
      const c = s3[i + j - 1];
      const up = i > 0 && dp[i - 1][j], left = j > 0 && dp[i][j - 1];
      const fromS1 = up && s1[i - 1] === c, fromS2 = left && s2[j - 1] === c;
      dp[i][j] = fromS1 || fromS2; done.add(i + ',' + j);
      const a = i === 0 ? 'Row 0 has no cell above.' : !dp[i - 1][j] ? 'The cell above is false.' : `The cell above is true and s1 gives '${s1[i - 1]}': ${fromS1 ? 'it fits' : 'it does not fit'}.`;
      const b = j === 0 ? 'Column 0 has no cell on the left.' : !dp[i][j - 1] ? 'The cell on the left is false.' : `The left cell is true and s2 gives '${s2[j - 1]}': ${fromS2 ? 'it fits' : 'it does not fit'}.`;
      const ask = i > 0 && j > 0 && (up || left) && asked++ < 4 ? { ask: { q: `Cell (${i}, ${j}) needs '${c}'. Above is ${word(up)} and s1 gives '${s1[i - 1]}'. Left is ${word(left)} and s2 gives '${s2[j - 1]}'. What goes in?`, right: word(dp[i][j]), wrong: [word(!dp[i][j])] } } : {};
      s(12, `s3[${i + j - 1}] is '${c}'. ${a} ${b} dp[${i}][${j}] = ${word(dp[i][j])}.`, show(i, j, [].concat(up ? [[i - 1, j]] : [], left ? [[i, j - 1]] : [])), [['i', i], ['j', j], ['c', c], ['fromS1', word(fromS1)], ['fromS2', word(fromS2)]], ask);
    }
    const res = dp[m][n];
    s(15, `The bottom right cell is ${word(res)}. s3 ${res ? 'can' : 'cannot'} be built from s1 and s2.`, show(m, n), [['answer', word(res)]], Object.assign({ end: true }, asked === 0 ? { ask: { q: 'The table is full. What is returned?', right: word(res), wrong: [word(!res)] } } : {}));
    F.res = res; return F;
  },
});

DSA.problem({
  num: 115,
  ask: 'Count the ways to get the string t out of the string s by deleting some letters of s. The letters that stay keep their order. Two ways differ if they keep different positions of s.',
  signals: ['The question is "how many ways", not "is it possible".', 'Letters of one string are picked in order to form the other string.'],
  hints: ['Look at the last letter of s. Every way either uses that letter or does not use it. Can you count the two groups apart?', 'Not using it leaves the same t and a shorter s. Using it is allowed only if it equals the last letter of t, and then both get shorter.', 'Fill a table where dp[i][j] counts the ways to form the first j letters of t from the first i letters of s. Start with the cell above. If the two letters are equal, add the diagonal cell.'],
  idea: 'Split all ways by what happens to the last letter of s. Ways that skip it are counted in the cell above. Ways that use it must pair it with the last letter of t, and they are counted in the diagonal cell. No way is in both groups, so the two counts add up.',
  steps: ['Make a table of zeroes with one extra row and column for the empty prefix.', 'Set column 0 to 1: there is one way to form the empty string, which is to delete everything.', 'For each cell, copy the cell above. That counts the ways that skip s[i − 1].', 'If s[i − 1] equals t[j − 1], add the diagonal cell. That counts the ways that use it.', 'Return the bottom right cell.'],
  cx: 'O(m × n) time and space. One row filled from right to left gives O(n) space.',
  traps: ['Writing only the diagonal when the letters match. The ways that skip the letter must still be added.', 'Setting row 0 to 1 in place of column 0. An empty s cannot form a non-empty t.', 'Swapping the roles of s and t. Letters are deleted from s only.', 'In a language with fixed-size integers, the middle cells can overflow even when the answer fits.'],
  follow: 'They ask for one row. Loop j from right to left, so that dp[j − 1] still holds the value of the row above when you add it.',
  fn: 'numDistinct',
  code: [
    'function numDistinct(s, t) {',
    '  const m = s.length, n = t.length;',
    '  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));',
    '  for (let i = 0; i <= m; i++) dp[i][0] = 1;       // one way to form the empty string',
    '  for (let i = 1; i <= m; i++) {',
    '    for (let j = 1; j <= n; j++) {',
    '      dp[i][j] = dp[i - 1][j];                                    // skip s[i - 1]',
    '      if (s[i - 1] === t[j - 1]) dp[i][j] += dp[i - 1][j - 1];    // or use it',
    '    }',
    '  }',
    '  return dp[m][n];',
    '}',
  ],
  call: (f, d) => f(d.s, d.t),
  presets: [{ s: 'babgbag', t: 'bag' }, { s: 'rabbbit', t: 'rabbit' }, { s: 'aaa', t: 'aa' }],
  gen: () => { const str = (k, ab) => Array.from({ length: k }, () => pick(ab)).join(''); return { s: str(1 + Math.floor(Math.random() * 7), ['a', 'b']), t: str(1 + Math.floor(Math.random() * 3), ['a', 'b', 'a', 'b', 'c']) }; },
  tests: [[{ s: 'rabbbit', t: 'rabbit' }, 3], [{ s: 'babgbag', t: 'bag' }, 5], [{ s: 'a', t: 'a' }, 1], [{ s: 'a', t: 'b' }, 0], [{ s: 'a', t: 'aa' }, 0], [{ s: 'aaa', t: 'aa' }, 3], [{ s: 'aaaa', t: 'a' }, 4], [{ s: 'abc', t: '' }, 1], [{ s: '', t: 'a' }, 0], [{ s: '', t: '' }, 1]],
  // Slow and independent: try every set of positions of s and count the sets that spell t.
  brute: d => { const { s, t } = d; let count = 0; for (let mask = 0; mask < (1 << s.length); mask++) { let w = ''; for (let b = 0; b < s.length; b++) if (mask & (1 << b)) w += s[b]; if (w === t) count++; } return count; },
  run(d) {
    const S = d.s, T = d.t, m = S.length, n = T.length, F = [], s = rec(F), done = new Set();
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    const show = (ci, cj, src) => [table('dp[i][j]: ways to form the first j letters of t from the first i letters of s', dp, done, heads(S), heads(T), ci, cj, src)];
    for (let j = 0; j <= n; j++) done.add('0,' + j);
    s(3, `The table has ${m + 1} rows for s and ${n + 1} columns for t. Every cell starts at 0. In row 0, s is empty, and an empty s cannot form any letter of t.`, show(), [['m', m], ['n', n]]);
    for (let i = 0; i <= m; i++) { dp[i][0] = 1; done.add(i + ',0'); }
    s(4, 'Column 0 is the empty t. There is one way to form it from any prefix of s: delete every letter. So column 0 is all 1.', show(), []);
    let asked = 0;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const up = dp[i - 1][j], diag = dp[i - 1][j - 1], eq = S[i - 1] === T[j - 1];
      dp[i][j] = up + (eq ? diag : 0); done.add(i + ',' + j);
      const ask = eq && up + diag > 0 && asked++ < 4 ? { ask: { q: `Cell (${i}, ${j}): s gives '${S[i - 1]}' and t needs '${T[j - 1]}'. The cell above is ${up} and the diagonal cell is ${diag}. What goes in?`, right: String(dp[i][j]), wrong: others(dp[i][j], [up + diag, up, diag, up + 1, 0, up + diag + 1]) } } : {};
      if (eq) s(8, `'${S[i - 1]}' equals '${T[j - 1]}'. Skip this letter of s: ${up} way${up === 1 ? '' : 's'} from above. Use it: ${diag} more from the diagonal. dp[${i}][${j}] = ${dp[i][j]}.`, show(i, j, [[i - 1, j], [i - 1, j - 1]]), [['i', i], ['j', j]], ask);
      else s(7, `'${S[i - 1]}' is not '${T[j - 1]}', so this letter of s can only be skipped. Copy the cell above: dp[${i}][${j}] = ${up}.`, show(i, j, [[i - 1, j]]), [['i', i], ['j', j]], ask);
    }
    const res = dp[m][n];
    s(11, `The bottom right cell is ${res}. "${T}" can be formed from "${S}" in ${res} way${res === 1 ? '' : 's'}.`, show(m, n), [['answer', res]], Object.assign({ end: true }, asked === 0 ? { ask: { q: 'The table is full. What is returned?', right: String(res), wrong: others(res, [res + 1, 1, 0]) } } : {}));
    F.res = res; return F;
  },
});

DSA.problem({
  num: 62,
  ask: 'A robot stands in the top left cell of a grid with m rows and n columns. It can only step right or down. Count the different routes that reach the bottom right cell.',
  signals: ['Moves go only right or down, so a cell can be entered from just two cells.', 'The question is "how many routes", which means adding counts, not listing routes.'],
  hints: ['Stand on any cell. From which cells could the robot have come in its last step?', 'Only from the cell above or the cell on the left. Every route to this cell is a route to one of those two, plus one step.', 'Fill a table of route counts. The first row and first column are all 1. Every other cell is the cell above plus the cell on the left.'],
  idea: 'The last step into a cell comes from above or from the left. Routes that end with a down step and routes that end with a right step are two separate groups. So the count for a cell is the sum of the counts of those two cells.',
  steps: ['Make an m × n table filled with 1. The first row and first column stay 1: there is only one straight route to each of those cells.', 'Go through the other cells row by row.', 'Write the cell above plus the cell on the left.', 'Return the bottom right cell.'],
  cx: 'O(m × n) time and space. One row is enough, which gives O(n) space.',
  traps: ['Starting the first row and column at 0. Then every sum is 0.', 'Plain recursion without a table. It walks every route one by one, which is exponential.', 'Counting steps in place of routes. Every route has the same m + n − 2 steps.'],
  follow: 'There is a formula: choose which m − 1 of the m + n − 2 steps go down. With blocked cells (63), a blocked cell counts 0 and the same table works.',
  fn: 'uniquePaths',
  code: [
    'function uniquePaths(m, n) {',
    '  const dp = Array.from({ length: m }, () => new Array(n).fill(1));   // edges: 1 route',
    '  for (let i = 1; i < m; i++)',
    '    for (let j = 1; j < n; j++)',
    '      dp[i][j] = dp[i - 1][j] + dp[i][j - 1];     // from above + from the left',
    '  return dp[m - 1][n - 1];',
    '}',
  ],
  call: (f, d) => f(d.m, d.n),
  presets: [{ m: 3, n: 4 }, { m: 3, n: 2 }, { m: 1, n: 5 }],
  gen: () => ({ m: 1 + Math.floor(Math.random() * 4), n: 1 + Math.floor(Math.random() * 5) }),
  tests: [[{ m: 1, n: 1 }, 1], [{ m: 3, n: 7 }, 28], [{ m: 3, n: 2 }, 3], [{ m: 1, n: 6 }, 1], [{ m: 5, n: 1 }, 1], [{ m: 3, n: 3 }, 6], [{ m: 4, n: 5 }, 35]],
  // Slow and independent: walk every route one step at a time and count the ones that arrive.
  brute: d => { const go = (r, c) => (r === d.m - 1 && c === d.n - 1 ? 1 : (r + 1 < d.m ? go(r + 1, c) : 0) + (c + 1 < d.n ? go(r, c + 1) : 0)); return go(0, 0); },
  run(d) {
    const { m, n } = d, F = [], s = rec(F), done = new Set();
    const dp = Array.from({ length: m }, () => new Array(n).fill(1));
    const show = (ci, cj, src) => [table('dp[i][j]: routes from the top left cell to cell (i, j)', dp, done, undefined, undefined, ci, cj, src)];
    for (let i = 0; i < m; i++) done.add(i + ',0'); for (let j = 0; j < n; j++) done.add('0,' + j);
    s(2, `A ${m} × ${n} table filled with 1. The first row is reached only by going right, and the first column only by going down. One route each.`, show(), [['m', m], ['n', n]]);
    let asked = 0;
    for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) {
      const up = dp[i - 1][j], left = dp[i][j - 1];
      dp[i][j] = up + left; done.add(i + ',' + j);
      const ask = (asked++ < 3 || (i === m - 1 && j === n - 1)) ? { ask: { q: `Cell (${i}, ${j}): the cell above has ${up} route${up === 1 ? '' : 's'} and the cell on the left has ${left}. How many routes reach this cell?`, right: String(up + left), wrong: others(up + left, [Math.max(up, left), up * left, up + left + 1, up + left - 1]) } } : {};
      s(5, `Cell (${i}, ${j}): ${up} from above plus ${left} from the left. dp[${i}][${j}] = ${up} + ${left} = ${up + left}.`, show(i, j, [[i - 1, j], [i, j - 1]]), [['i', i], ['j', j]], ask);
    }
    const res = dp[m - 1][n - 1];
    s(6, res === 1 ? 'The grid is a single row or column, so there is exactly 1 route.' : `The bottom right cell holds ${res}. There are ${res} routes.`, show(m - 1, n - 1), [['answer', res]], Object.assign({ end: true }, asked === 0 ? { ask: { q: `The grid is ${m} × ${n}, a single line of cells. How many routes are there?`, right: '1', wrong: ['0', String(m + n)] } } : {}));
    F.res = res; return F;
  },
});
})();
