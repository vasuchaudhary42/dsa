// Arrays and strings, part 1. The model file: every other file in js/problems follows this shape.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/arrays-1.js
(() => {
const chars = s => s.split('').map(c => (c === ' ' ? '␣' : c));

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 189, anim: 'rotate',
  ask: 'Move every value of an array k places to the right. Values that fall off the end come back at the front. Do it inside the same array.',
  signals: ['The words "rotate" and "in place" together.', 'A block from the end must move to the front without a second array.'],
  hints: ['After the rotation, which values sit at the front? Look at where they were before.', 'Reversing the whole array brings those last k values to the front, but in the wrong order.', 'Reverse the whole array, then reverse the first k values, then reverse the rest.'],
  idea: 'Reversing everything puts the last k values at the front, but backwards. Reversing each of the two parts again fixes their order. Three reversals move every value to its final place.',
  steps: ['Set k = k % n, because rotating n times changes nothing.', 'Reverse the whole array.', 'Reverse the first k values.', 'Reverse the remaining n − k values.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Forgetting k % n: k can be larger than the array.', 'Rotating left instead of right. For a left rotation, reverse the two parts first and the whole array last.'],
  follow: 'They may ask for a second way: copy into a new array at index (i + k) % n. It is easier but uses O(n) space.',
});
DSA.problem({
  num: 54, anim: 'spiral',
  ask: 'Return all values of a matrix in spiral order. Go along the top row, down the right side, back along the bottom and up the left side. Then do the same for the inner part.',
  signals: ['You must visit a grid layer by layer, from the outside in.', 'The path turns each time it reaches an edge or a visited cell.'],
  hints: ['Think of the cells not yet visited as a rectangle. What changes after you walk its top row?', 'Keep four numbers: top, bottom, left and right. Each walk along one side moves one of them inward.', 'Walk top row, right column, bottom row, left column. Before the last two walks, check that a row or column is still left.'],
  idea: 'Four borders describe the rectangle that is still unvisited. Walking one side uses it up, so that border moves inward. When the borders cross, every cell has been visited once.',
  steps: ['Set top, bottom, left and right to the edges of the matrix.', 'Walk the top row left to right, then top++.', 'Walk the right column top to bottom, then right−−.', 'If top ≤ bottom, walk the bottom row right to left, then bottom−−.', 'If left ≤ right, walk the left column bottom to top, then left++.', 'Repeat while top ≤ bottom and left ≤ right.'],
  cx: 'O(rows × columns) time. O(1) extra space besides the answer.',
  traps: ['A single row or single column gets walked twice if you skip the two checks in the middle.', 'Mixing up which border moves after which walk.'],
  follow: 'Spiral Matrix II asks you to fill a matrix in spiral order. The same four borders work.',
});
DSA.problem({
  num: 73, anim: 'zeroes',
  ask: 'If a cell of a matrix is 0, set its whole row and whole column to 0. Change the matrix itself.',
  signals: ['You must remember facts about rows and columns but may not use extra arrays.', 'Changing cells too early would create new zeroes that were not in the input.'],
  hints: ['If you set zeroes while scanning, later cells see zeroes that you created. So first remember, then change.', 'You need one mark per row and one per column. The first row and first column have exactly that many cells.', 'Use the first row and column as the marks. Keep two extra flags to remember whether they themselves had a zero.'],
  idea: 'The first cell of each row and the top cell of each column become the marks. The marks are written first and read later, so no new zero is mistaken for an original one.',
  steps: ['Remember whether the first row has a zero, and whether the first column has one.', 'For every other cell that is 0, write 0 into the start of its row and the top of its column.', 'For every other cell, set it to 0 if its row mark or column mark is 0.', 'Last, clear the first row and first column if their flags say so.'],
  cx: 'O(rows × columns) time, O(1) extra space.',
  traps: ['Clearing the first row or column before using the marks destroys the marks.', 'Using one flag for both the first row and the first column: they need one each.'],
  follow: 'A simpler version with two arrays of marks uses O(rows + columns) space. Say it first, then improve it.',
});
DSA.problem({
  num: 169, anim: 'bm',
  ask: 'Find the value that appears more than half the time in an array. Such a value always exists.',
  signals: ['One value is guaranteed to fill more than half of the array.', 'They ask for O(1) extra space, so a counting map is not enough.'],
  hints: ['A map of counts works in O(n) space. How could different values cancel each other instead?', 'Pair each copy of the majority value with a different value and remove both. Some majority copies are always left.', 'Keep one candidate and a count. Same value: count up. Different value: count down. At zero, take the current value as the new candidate.'],
  idea: 'Each step down cancels one copy of the candidate against one different value. The majority value has more copies than all other values together, so it can never be fully cancelled.',
  steps: ['Start with count = 0.', 'For each value: if count is 0, make it the candidate.', 'Add 1 to count if the value equals the candidate, otherwise subtract 1.', 'Return the candidate.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['If a majority is not guaranteed, you must count the candidate in a second pass.', 'Resetting the candidate when the count goes below zero instead of when it is zero.'],
  follow: 'Majority Element II (more than n/3 times) keeps two candidates and two counts, then checks both.',
});
DSA.problem({
  num: 448, anim: 'disap',
  ask: 'An array of length n holds values from 1 to n, some twice. Return the values from 1 to n that never appear.',
  signals: ['Values are in the range 1 to n and the array has n places.', 'They ask for no extra space, so a set is not allowed.'],
  hints: ['Each value v can point at one place in the same array. Which place?', 'Value v points at index v − 1. You can leave a mark there without losing the number stored there.', 'Make the number at index v − 1 negative. In a second pass, every index that is still positive was never pointed at.'],
  idea: 'The array is its own notebook. The sign of a place records whether its index was seen, and the size of the number is still readable with Math.abs.',
  steps: ['For each value v, take i = |v| − 1.', 'If a[i] is positive, make it negative.', 'Walk the array again: every index i with a positive a[i] gives the missing value i + 1.'],
  cx: 'O(n) time, O(1) extra space besides the answer.',
  traps: ['Reading a value without Math.abs after it has been made negative.', 'Flipping the sign twice for a value that appears twice, which removes the mark.'],
  follow: 'Find All Duplicates uses the same marks: a place that is already negative means the value was seen before.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 151,
  ask: 'Return the words of a sentence in reverse order, joined by single spaces. The input can have extra spaces at the start, at the end and between words.',
  signals: ['Word order is reversed but the letters inside each word stay the same.', 'Extra spaces must disappear from the result.'],
  hints: ['The last word of the input is the first word of the answer. From which end should you read?', 'Reading from the right, skip spaces until you hit a letter. That letter is the end of a word.', 'Keep moving left until the next space to find where the word starts. Copy the word, then repeat from there.'],
  idea: 'Reading from the right meets the words in exactly the order the answer needs. Skipping spaces before each word removes all the extra ones, so no cleanup is needed later.',
  steps: ['Start i at the last character.', 'Move i left over spaces.', 'Set j = i and move j left until a space or the start.', 'The word is s[j + 1 .. i]. Add it to the list.', 'Continue from i = j. At the end, join the list with single spaces.'],
  cx: 'O(n) time, O(n) space for the answer.',
  traps: ['Joining with a space after every word leaves one extra space at the end.', 'split(" ") keeps empty strings between double spaces. Filter them out if you use it.', 'Forgetting that the string may start or end with spaces.'],
  follow: 'With an array of characters and O(1) extra space: reverse the whole array, then reverse each word. That is the "reverse three times" idea from 189.',
  fn: 'reverseWords',
  code: [
    'function reverseWords(s) {',
    '  const out = [];',
    '  let i = s.length - 1;',
    '  while (i >= 0) {',
    "    while (i >= 0 && s[i] === ' ') i--;     // skip spaces",
    '    if (i < 0) break;',
    '    let j = i;',
    "    while (j >= 0 && s[j] !== ' ') j--;     // walk to the start of the word",
    '    out.push(s.slice(j + 1, i + 1));',
    '    i = j;',
    '  }',
    "  return out.join(' ');",
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'the sky is blue' }, { s: '  hello  world ' }, { s: 'a' }],
  gen: () => { const w = ['go', 'sun', 'a', 'code', 'is', 'fun', 'ok']; const sp = () => ' '.repeat(Math.floor(Math.random() * 3)); const n = 1 + Math.floor(Math.random() * 4); let s = sp(); for (let k = 0; k < n; k++) s += pick(w) + (k < n - 1 ? ' ' + sp() : sp()); return { s }; },
  tests: [[{ s: 'the sky is blue' }, 'blue is sky the'], [{ s: '  hello world  ' }, 'world hello'], [{ s: 'a good   example' }, 'example good a'], [{ s: 'a' }, 'a']],
  brute: d => d.s.split(' ').filter(w => w !== '').reverse().join(' '),
  run(d) {
    const s0 = d.s, F = [], s = rec(F), out = []; let i = s0.length - 1, j = i;
    const all = s0.split(' ').filter(Boolean);
    const show = (lo, hi) => [A('s', chars(s0), { cls: x => (x >= lo && x <= hi ? 'sel' : x > i ? 'pre' : ''), ptrs: [{ n: 'i', i, c: 'p1' }].concat(j >= 0 && j !== i ? [{ n: 'j', i: j, c: 'p2' }] : []).filter(p => p.i >= 0) }), L('out', out)];
    s(3, 'Start at the right end. The last word of the input must come first in the answer.', show(1, 0), [['i', i]]);
    while (i >= 0) {
      const before = i; while (i >= 0 && s0[i] === ' ') i--; j = i;
      if (before !== i) s(5, `Skipped ${before - i} space${before - i > 1 ? 's' : ''}. Extra spaces never reach the answer.`, show(1, 0), [['i', i]]);
      if (i < 0) { s(6, 'Only spaces were left, so the loop stops.', show(1, 0), [['i', i]]); break; }
      while (j >= 0 && s0[j] !== ' ') j--;
      const word = s0.slice(j + 1, i + 1), wrong = all.filter(w => w !== word).slice(0, 2);
      s(8, `j walked left to ${j < 0 ? 'before the start' : 'the space at index ' + j}. The word is s[${j + 1}..${i}].`, show(j + 1, i), [['i', i], ['j', j]], { ask: { q: 'Which word goes into out now?', right: word, wrong: wrong.length ? wrong : ['(nothing)'] } });
      out.push(word);
      s(9, `Add "${word}" to out.`, show(j + 1, i), [['i', i], ['j', j]]);
      i = j;
    }
    s(12, `Join with single spaces: "${out.join(' ')}".`, [A('s', chars(s0), { cls: () => 'pre' }), L('out', out)], [], { end: true });
    F.res = out.join(' '); return F;
  },
});

DSA.problem({
  num: 121,
  ask: 'You get the price of a stock for each day. Buy on one day and sell on a later day. Return the largest profit you can make, or 0 if no profit is possible.',
  signals: ['You need the best pair where the first item comes before the second.', 'One pass should be enough, because only the smallest earlier value matters.'],
  hints: ['If you sell on day i, which earlier day is the best one to have bought on?', 'It is the cheapest day so far. You do not need to remember any other day.', 'Walk left to right. Keep the lowest price seen so far, and compare today’s price minus that with the best profit.'],
  idea: 'For every selling day, the best buying day is the cheapest day before it. One number remembers that cheapest price, so every selling day is checked in one step.',
  steps: ['Set low to the first price and best to 0.', 'For each later price: if it is below low, it becomes the new low.', 'Otherwise compute price − low and keep the larger of that and best.', 'Return best.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Taking the global minimum and global maximum: the minimum may come after the maximum.', 'Returning a negative number when prices only fall. The answer is 0 then.'],
  follow: 'With as many trades as you like (122), add up every rise from one day to the next.',
  fn: 'maxProfit',
  code: [
    'function maxProfit(prices) {',
    '  let low = prices[0], best = 0;',
    '  for (let i = 1; i < prices.length; i++) {',
    '    if (prices[i] < low) low = prices[i];                // a cheaper day to buy',
    '    else best = Math.max(best, prices[i] - low);         // sell today',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.prices),
  presets: [{ prices: [7, 1, 5, 3, 6, 4] }, { prices: [7, 6, 4, 3, 1] }, { prices: [2, 4, 1] }],
  gen: () => ({ prices: R(1 + Math.floor(Math.random() * 8), 1, 9) }),
  tests: [[{ prices: [7, 1, 5, 3, 6, 4] }, 5], [{ prices: [7, 6, 4, 3, 1] }, 0], [{ prices: [2, 4, 1] }, 2], [{ prices: [5] }, 0]],
  brute: d => { let best = 0; for (let i = 0; i < d.prices.length; i++) for (let j = i + 1; j < d.prices.length; j++) best = Math.max(best, d.prices[j] - d.prices[i]); return best; },
  run(d) {
    const p = d.prices, F = [], s = rec(F); let low = p[0], lowAt = 0, best = 0, buy = -1, sell = -1;
    const show = i => [B('prices', p, { cls: x => (x === i ? 'on' : x === lowAt ? 'sel' : x === buy || x === sell ? 'hit' : x > i ? '' : 'pre'), ptrs: [{ n: 'low', i: lowAt, c: 'p2' }].concat(i < p.length ? [{ n: 'i', i, c: 'p1' }] : []) })];
    s(2, `The first price, ${low}, is the lowest so far. No sale yet, so best = 0.`, show(0), [['low', low], ['best', best]]);
    for (let i = 1; i < p.length; i++) {
      const ask = i <= 4 ? { ask: { q: `Day ${i}: price ${p[i]}, lowest so far ${low}. What happens?`, right: p[i] < low ? 'It becomes the new lowest price' : 'Check the profit of selling today', wrong: [p[i] < low ? 'Check the profit of selling today' : 'It becomes the new lowest price'] } } : {};
      if (p[i] < low) { low = p[i]; lowAt = i; s(4, `${p[i]} is cheaper than every day before. Buy here from now on.`, show(i), [['low', low], ['best', best]], ask); }
      else { const gain = p[i] - low; if (gain > best) { best = gain; buy = lowAt; sell = i; } s(5, `Sell today: ${p[i]} − ${low} = ${gain}. ${gain === best && sell === i ? 'That is the best so far.' : 'Not better than ' + best + '.'}`, show(i), [['low', low], ['best', best]], ask); }
    }
    s(7, best ? `Best profit is ${best}: buy at ${p[buy]}, sell at ${p[sell]}.` : 'Prices never rose after a cheaper day, so the answer is 0.', show(p.length), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 13,
  ask: 'Turn a Roman numeral such as "MCMXCIV" into a number. A smaller letter in front of a bigger one is subtracted, as in IV = 4.',
  signals: ['Each symbol has a fixed value: a lookup table.', 'One special rule depends only on the next symbol.'],
  hints: ['Most letters are added. When is a letter subtracted instead?', 'A letter is subtracted when the letter right after it is worth more.', 'Walk left to right with a table of values. Compare each value with the next one: smaller means subtract, otherwise add.'],
  idea: 'In a valid numeral, values go from big to small. The only break in that order is a subtracting pair, so looking one letter ahead is enough to decide between adding and subtracting.',
  steps: ['Make a table from each letter to its value.', 'For each letter, read its value and the value of the next letter (0 at the end).', 'If its value is smaller than the next, subtract it. Otherwise add it.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Reading past the end: the last letter has no next letter, so treat that as 0.', 'Writing six special cases (IV, IX, XL, …) when one comparison covers all of them.'],
  follow: 'The opposite direction is 12 Integer to Roman: take the largest symbol that fits, again and again.',
  fn: 'romanToInt',
  code: [
    'function romanToInt(s) {',
    '  const val = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };',
    '  let total = 0;',
    '  for (let i = 0; i < s.length; i++) {',
    '    const cur = val[s[i]], next = val[s[i + 1]] || 0;',
    '    if (cur < next) total -= cur;      // smaller before bigger: subtract',
    '    else total += cur;',
    '  }',
    '  return total;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'MCMXCIV' }, { s: 'LVIII' }, { s: 'IX' }],
  gen: () => { let n = 1 + Math.floor(Math.random() * 3999), s = ''; [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } }); return { s }; },
  tests: [[{ s: 'III' }, 3], [{ s: 'LVIII' }, 58], [{ s: 'MCMXCIV' }, 1994], [{ s: 'I' }, 1]],
  // Slow and independent: write every number from 1 to 3999 as a numeral and find the one that matches.
  brute: d => { const ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'], tens = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'], hund = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'], thou = ['', 'M', 'MM', 'MMM']; for (let n = 1; n < 4000; n++) if (thou[Math.floor(n / 1000)] + hund[Math.floor(n / 100) % 10] + tens[Math.floor(n / 10) % 10] + ones[n % 10] === d.s) return n; return -1; },
  run(d) {
    const val = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, str = d.s, F = [], s = rec(F), sign = []; let total = 0;
    const show = i => [A('s', str.split(''), { cls: x => (x === i ? 'on' : x === i + 1 ? 'r2' : sign[x] === '−' ? 'bad' : sign[x] ? 'hit' : ''), ptrs: i < str.length ? [{ n: 'i', i, c: 'p1' }] : [] }), A('value', str.split('').map(c => val[c]), { cls: x => (x === i ? 'on' : x === i + 1 ? 'r2' : '') }), L('added or subtracted', sign.map((g, x) => g + val[str[x]]))];
    s(3, 'Each letter has a fixed value. Start with total = 0 and read from the left.', show(-2), [['total', total]]);
    for (let i = 0; i < str.length; i++) {
      const cur = val[str[i]], next = val[str[i + 1]] || 0, sub = cur < next;
      const ask = { ask: { q: `${str[i]} is ${cur}. ${next ? 'The next letter is worth ' + next : 'There is no next letter'}. Add or subtract ${cur}?`, right: sub ? 'Subtract' : 'Add', wrong: [sub ? 'Add' : 'Subtract'] } };
      if (sub) { total -= cur; sign[i] = '−'; s(6, `${cur} is smaller than the next value ${next}, so subtract it. total = ${total}.`, show(i), [['cur', cur], ['next', next], ['total', total]], ask); }
      else { total += cur; sign[i] = '+'; s(7, `${cur} is not smaller than ${next ? 'the next value ' + next : 'nothing'}, so add it. total = ${total}.`, show(i), [['cur', cur], ['next', next], ['total', total]], ask); }
    }
    s(9, `"${str}" = ${total}.`, show(str.length + 1), [['total', total]], { end: true });
    F.res = total; return F;
  },
});

DSA.problem({
  num: 28,
  ask: 'Return the first index where the string needle appears inside the string haystack, or −1 if it never appears.',
  signals: ['Find one string inside another.', 'The inputs are small, so checking every start position is accepted.'],
  hints: ['At how many positions can needle start inside haystack?', 'Try each start position. Compare letter by letter and stop at the first letter that differs.', 'Stop trying starts when fewer letters remain than needle has. Return the first start where all letters match.'],
  idea: 'Every possible start is tried from left to right, so the first full match is the smallest index. A start is dropped at its first wrong letter, which keeps most attempts short.',
  steps: ['For each start i where needle still fits:', 'Count how many letters match from i, stopping at the first difference.', 'If the count equals the length of needle, return i.', 'If no start works, return −1.'],
  cx: 'O(n × m) time in the worst case, O(1) space. n and m are the two lengths.',
  traps: ['Letting i run to the end of haystack and reading past it. Stop when i + m > n.', 'Returning the first index where only the first letter matches.'],
  follow: 'For O(n + m), they expect the name KMP: a table tells how far to shift after a mismatch, so no letter of haystack is read twice.',
  fn: 'strStr',
  code: [
    'function strStr(hay, needle) {',
    '  for (let i = 0; i + needle.length <= hay.length; i++) {',
    '    let j = 0;',
    '    while (j < needle.length && hay[i + j] === needle[j]) j++;',
    '    if (j === needle.length) return i;     // every letter matched',
    '  }',
    '  return -1;',
    '}',
  ],
  call: (f, d) => f(d.hay, d.needle),
  presets: [{ hay: 'sadbutsad', needle: 'but' }, { hay: 'aaab', needle: 'aab' }, { hay: 'leet', needle: 'to' }],
  gen: () => { const str = n => Array.from({ length: n }, () => pick(['a', 'b'])).join(''); return { hay: str(1 + Math.floor(Math.random() * 8)), needle: str(1 + Math.floor(Math.random() * 3)) }; },
  tests: [[{ hay: 'sadbutsad', needle: 'sad' }, 0], [{ hay: 'leetcode', needle: 'leeto' }, -1], [{ hay: 'a', needle: 'a' }, 0], [{ hay: 'ab', needle: 'abc' }, -1], [{ hay: 'mississippi', needle: 'issip' }, 4]],
  brute: d => d.hay.indexOf(d.needle),
  run(d) {
    const h = d.hay, nd = d.needle, m = nd.length, F = [], s = rec(F); let res = -1;
    const show = (i, j) => [A('haystack', h.split(''), { cls: x => (x >= i && x < i + j ? 'hit' : x === i + j && j < m && i >= 0 ? 'bad' : x < i ? 'out' : ''), ptrs: i >= 0 && i < h.length ? [{ n: 'i', i, c: 'p1' }] : [] }), A('needle', nd.split(''), { cls: x => (x < j ? 'hit' : x === j && i >= 0 ? 'bad' : '') })];
    if (m > h.length) s(2, 'needle is longer than haystack, so no start position fits.', show(-1, 0), []);
    for (let i = 0; i + m <= h.length; i++) {
      let j = 0; while (j < m && h[i + j] === nd[j]) j++;
      s(4, j === m ? `Start ${i}: all ${m} letters match.` : `Start ${i}: ${j} letter${j === 1 ? '' : 's'} matched, then "${h[i + j]}" is not "${nd[j]}".`, show(i, j), [['i', i], ['j', j]], { ask: { q: `Try start ${i}. How many letters match before the comparison stops?`, right: String(j), wrong: [0, 1, 2, 3].filter(x => x !== j && x <= m).slice(0, 2).map(String) } });
      if (j === m) { res = i; s(5, `j reached the length of needle, so the answer is ${i}.`, show(i, j), [['i', i], ['j', j]], { end: true }); break; }
    }
    if (res < 0) s(7, 'No start position worked. Return −1.', show(h.length, 0), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 58,
  ask: 'Return the length of the last word in a string. Words are separated by spaces, and the string may end with spaces.',
  signals: ['Only the end of the string matters.', 'Spaces at the end must be ignored.'],
  hints: ['You do not need the earlier words. From which end should you read?', 'From the right, first step over the spaces at the end.', 'Then count letters while moving left, until a space or the start of the string.'],
  idea: 'The last word is the first run of letters met when reading from the right. Two short loops find it: one skips spaces, one counts letters.',
  steps: ['Start i at the last character.', 'Move i left while it is on a space.', 'Count characters while moving left, until a space or the start.'],
  cx: 'O(n) time in the worst case, O(1) space.',
  traps: ['Starting the count at the last character when the string ends with spaces gives 0.', 'Letting i fall below 0 without checking it in the second loop.'],
  follow: 'Using split and taking the last piece also works, but it builds a whole array. Say why the scan from the right is cheaper.',
  fn: 'lengthOfLastWord',
  code: [
    'function lengthOfLastWord(s) {',
    '  let i = s.length - 1;',
    "  while (s[i] === ' ') i--;                    // skip spaces at the end",
    '  let len = 0;',
    "  while (i >= 0 && s[i] !== ' ') { len++; i--; }",
    '  return len;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'fly me to the moon  ' }, { s: 'Hello World' }, { s: 'a' }],
  gen: () => { const w = ['go', 'sun', 'a', 'code', 'is']; const n = 1 + Math.floor(Math.random() * 3); return { s: ' '.repeat(Math.floor(Math.random() * 2)) + Array.from({ length: n }, () => pick(w)).join(' '.repeat(1 + Math.floor(Math.random() * 2))) + ' '.repeat(Math.floor(Math.random() * 3)) }; },
  tests: [[{ s: 'Hello World' }, 5], [{ s: '   fly me   to   the moon  ' }, 4], [{ s: 'a' }, 1], [{ s: 'day ' }, 3]],
  brute: d => d.s.trim().split(' ').pop().length,
  run(d) {
    const str = d.s, F = [], s = rec(F); let i = str.length - 1, len = 0; const end0 = i;
    const show = (lo, hi) => [A('s', chars(str), { cls: x => (x >= lo && x <= hi ? 'hit' : x > hi && x <= end0 && lo <= hi + 1 && x > i ? 'out' : ''), ptrs: i >= 0 ? [{ n: 'i', i, c: 'p1' }] : [] })];
    s(2, 'Start at the right end. Only the last word matters.', show(1, 0), [['i', i]]);
    while (str[i] === ' ') i--;
    const last = i;
    if (last !== end0) s(3, `Skipped ${end0 - last} space${end0 - last > 1 ? 's' : ''} at the end. i is now on the last letter of the last word.`, show(last + 1, last), [['i', i]]);
    while (i >= 0 && str[i] !== ' ') { len++; i--; if (len <= 6 || i < 0 || str[i] === ' ') s(5, `Counted "${str[i + 1]}": len = ${len}.${i < 0 ? ' Reached the start.' : str[i] === ' ' ? ' Next is a space, so the word ends.' : ''}`, show(i + 1, last), [['i', i], ['len', len]], i < 0 || str[i] === ' ' ? {} : len === 1 ? { ask: { q: `The next character to the left is "${str[i]}". What happens?`, right: 'Count it and keep moving left', wrong: ['Stop: the word is finished'] } } : {}); }
    s(6, `The last word is "${str.slice(i + 1, last + 1)}", so the answer is ${len}.`, show(i + 1, last), [['len', len]], { end: true, ask: { q: 'The scan stopped. What is returned?', right: String(len), wrong: [String(len + 1), String(len + 2)] } });
    F.res = len; return F;
  },
});

DSA.problem({
  num: 48,
  ask: 'Turn a square matrix a quarter turn clockwise. Change the matrix itself; do not build a second one.',
  signals: ['A square grid must be turned or mirrored in place.', 'Every value moves to a new cell that you can compute from its row and column.'],
  hints: ['Look at where the first row ends up after the turn. It becomes a column.', 'Swapping rows with columns is a flip over the main diagonal. What is still wrong after that flip?', 'After the flip, each row is in reverse order. Reverse every row to finish.'],
  idea: 'A quarter turn sends cell (r, c) to (c, n − 1 − r). Flipping over the diagonal sends it to (c, r), and reversing the row then sends that to (c, n − 1 − r). Two easy moves make the hard one.',
  steps: ['For every pair i < j, swap m[i][j] with m[j][i].', 'Reverse each row.'],
  cx: 'O(n²) time, O(1) extra space.',
  traps: ['Looping j from 0 instead of i + 1 swaps every pair twice and changes nothing.', 'Reversing columns instead of rows turns it the other way.'],
  follow: 'For a turn the other way, flip over the diagonal and then reverse each column. They may also ask for the version that moves four cells at a time, ring by ring.',
  fn: 'rotateImage',
  code: [
    'function rotateImage(m) {',
    '  const n = m.length;',
    '  for (let i = 0; i < n; i++)',
    '    for (let j = i + 1; j < n; j++)',
    '      [m[i][j], m[j][i]] = [m[j][i], m[i][j]];   // flip over the diagonal',
    '  for (const row of m) row.reverse();             // then mirror each row',
    '  return m;',
    '}',
  ],
  call: (f, d) => f(d.m),
  presets: [{ m: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }, { m: [[1, 2], [3, 4]] }, { m: [[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 4); return { m: Array.from({ length: n }, () => R(n, 1, 9)) }; },
  tests: [[{ m: [[1]] }, [[1]]], [{ m: [[1, 2], [3, 4]] }, [[3, 1], [4, 2]]], [{ m: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }, [[7, 4, 1], [8, 5, 2], [9, 6, 3]]]],
  brute: d => { const n = d.m.length, out = d.m.map(r => r.slice()); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out[c][n - 1 - r] = d.m[r][c]; return out; },
  run(d) {
    const m = d.m.map(r => r.slice()), n = m.length, F = [], s = rec(F);
    const show = cls => [G('matrix', m.map((row, i) => row.map((v, j) => ({ v, c: cls(i, j) || '' }))))];
    s(2, 'A quarter turn is made of two easy moves: flip over the main diagonal, then reverse each row.', show((i, j) => (i === j ? 'sel' : '')), [['n', n]]);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { [m[i][j], m[j][i]] = [m[j][i], m[i][j]]; s(5, `Swap cell (${i}, ${j}) with cell (${j}, ${i}). Cells on the diagonal stay.`, show((r, c) => ((r === i && c === j) || (r === j && c === i) ? 'on' : r === c ? 'sel' : '')), [['i', i], ['j', j]]); }
    for (let r = 0; r < n; r++) { const ask = r === 0 ? { ask: { q: 'Rows and columns are swapped now. What finishes the clockwise turn?', right: 'Reverse each row', wrong: ['Reverse each column', 'Flip over the diagonal again'] } } : {}; m[r].reverse(); s(6, `Reverse row ${r}: [${m[r].join(', ')}].`, show(i => (i === r ? 'on' : i < r ? 'hit' : '')), [['row', r]], ask); }
    s(7, 'Every value is now where a clockwise quarter turn puts it.', show(() => 'hit'), [], { end: true });
    F.res = m; return F;
  },
});
})();
