// Arrays and strings, part 3: building a string piece by piece, a value table, and a repeated block.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/arrays-3.js
(() => {
const vis = t => t.replace(/ /g, '␣');                       // show spaces
const chars = t => t.split('').map(c => (c === ' ' ? '␣' : c));
const quote = t => '"' + vis(t) + '"';
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list, spare) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : [spare]; };

DSA.problem({
  num: 68,
  ask: 'Break a list of words into lines of exactly maxWidth characters. Put as many words on a line as fit. Spread the extra spaces between the words, with the left gaps getting more. The last line is left-justified.',
  signals: ['The answer is a list of strings that you build word by word.', 'There is no clever trick. The work is careful counting of letters, gaps and spaces.'],
  hints: ['Split the job in two. First decide which words go on a line. Only then decide where the spaces go.', 'A line with some words needs at least one space in every gap. So count the letters and add the number of gaps to see if one more word fits.', 'Middle line: divide the spaces by the gaps and round down. Every gap gets that many, and the remainder goes to the leftmost gaps, one each. Last line or single word: single spaces, then pad on the right.'],
  idea: 'Taking words while they fit gives every line as many words as possible, which is what the problem demands. After that, the number of spaces on the line is fixed. Dividing it by the number of gaps, with the remainder going to the left gaps, is the only even spread.',
  steps: ['Start a line at word i. Move j forward while the letters plus one space per gap still fit in maxWidth.', 'The line holds words i to j − 1. Compute gaps = j − i − 1 and spaces = maxWidth − letters.', 'Last line or a single word: join with single spaces and pad on the right.', 'Any other line: each gap gets floor(spaces / gaps) spaces. The remainder, spaces % gaps, goes to the leftmost gaps, one space each.', 'Save the line and continue from i = j.'],
  cx: 'O(lines × maxWidth) time, which is the size of the answer. O(maxWidth) extra space for the line being built.',
  traps: ['Dividing by zero: a line with one word has no gaps. Handle it together with the last line.', 'Forgetting the minimum spaces in the fit test. Three words need their letters plus two spaces.', 'Giving the extra spaces to the right gaps. The problem wants them on the left.', 'Spreading the spaces on the last line. The last line is always left-justified, even when it has many words.'],
  follow: 'They may ask for centred or right-justified text. The packing loop stays the same; only the part that places the spaces changes.',
  fn: 'fullJustify',
  code: [
    'function fullJustify(words, maxWidth) {',
    '  const out = [];',
    '  let i = 0;',
    '  while (i < words.length) {',
    '    let j = i, len = 0;                     // len: letters of words[i..j-1]',
    '    while (j < words.length && len + words[j].length + (j - i) <= maxWidth) {',
    '      len += words[j].length;               // words[j] fits, with one space per gap',
    '      j++;',
    '    }',
    '    const gaps = j - i - 1, spaces = maxWidth - len;',
    '    let line = words[i];',
    '    if (j === words.length || gaps === 0) {           // last line, or a single word',
    "      for (let k = i + 1; k < j; k++) line += ' ' + words[k];",
    "      line += ' '.repeat(maxWidth - line.length);     // pad on the right",
    '    } else {',
    '      const each = Math.floor(spaces / gaps), extra = spaces % gaps;',
    '      for (let k = i + 1; k < j; k++) {',
    '        const pad = each + (k - i <= extra ? 1 : 0);  // left gaps get one more',
    "        line += ' '.repeat(pad) + words[k];",
    '      }',
    '    }',
    '    out.push(line);',
    '    i = j;',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.words, d.maxWidth),
  presets: [{ words: ['This', 'is', 'an', 'example', 'of', 'text', 'justification.'], maxWidth: 16 }, { words: ['What', 'must', 'be', 'acknowledgment', 'shall', 'be'], maxWidth: 16 }, { words: ['a', 'b', 'c', 'd', 'e'], maxWidth: 6 }],
  gen: () => { const pool = ['a', 'to', 'go', 'be', 'sun', 'cat', 'code', 'tree', 'apple', 'x.']; const maxWidth = 5 + Math.floor(Math.random() * 7); return { words: Array.from({ length: 1 + Math.floor(Math.random() * 6) }, () => pick(pool)), maxWidth }; },
  tests: [
    [{ words: ['This', 'is', 'an', 'example', 'of', 'text', 'justification.'], maxWidth: 16 }, ['This    is    an', 'example  of text', 'justification.  ']],
    [{ words: ['What', 'must', 'be', 'acknowledgment', 'shall', 'be'], maxWidth: 16 }, ['What   must   be', 'acknowledgment  ', 'shall be        ']],
    [{ words: ['a'], maxWidth: 1 }, ['a']],
    [{ words: ['a', 'b', 'c'], maxWidth: 1 }, ['a', 'b', 'c']],
    [{ words: ['a', 'b', 'c', 'd', 'e'], maxWidth: 6 }, ['a  b c', 'd e   ']],
    [{ words: ['ab', 'cd', 'ef'], maxWidth: 5 }, ['ab cd', 'ef   ']],
    [{ words: ['Science', 'is', 'what', 'we', 'understand', 'well', 'enough', 'to', 'explain', 'to', 'a', 'computer.', 'Art', 'is', 'everything', 'else', 'we', 'do'], maxWidth: 20 }, ['Science  is  what we', 'understand      well', 'enough to explain to', 'a  computer.  Art is', 'everything  else  we', 'do                  ']],
  ],
  // Independent: test the fit by really joining the words, and hand out the spare spaces one at a time, left to right.
  brute: d => {
    const out = []; let rest = d.words.slice();
    while (rest.length) {
      let n = 1; while (n < rest.length && rest.slice(0, n + 1).join(' ').length <= d.maxWidth) n++;
      const row = rest.slice(0, n); rest = rest.slice(n);
      if (!rest.length || n === 1) { out.push(row.join(' ').padEnd(d.maxWidth, ' ')); continue; }
      const gap = row.slice(0, -1).map(() => ' '); let total = row.join(' ').length;
      for (let g = 0; total < d.maxWidth; g = (g + 1) % gap.length, total++) gap[g] += ' ';
      out.push(row.map((x, k) => x + (gap[k] || '')).join(''));
    }
    return out;
  },
  run(d) {
    const w = d.words, W = d.maxWidth, n = w.length, F = [], s = rec(F), out = [];
    let i = 0, j = 0, len = 0, line = null, asks = 0;
    const linePanel = () => { const t = line === null ? '' : line, c = chars(t); while (c.length < W) c.push(''); return A(`line being built (width ${W})`, c, { cls: x => (x >= t.length ? '' : t[x] === ' ' ? 'r2' : 'sel') }); };
    const show = () => [A('words', w, { cls: x => (x < i ? 'pre' : x < j ? 'sel' : ''), ptrs: [{ n: 'i', i, c: 'p1' }].concat(j < n && j !== i ? [{ n: 'j', i: j, c: 'p2' }] : []).filter(p => p.i < n) }), linePanel(), L('out', out.map(quote))];
    const vars = more => [['i', i], ['j', j], ['len', len]].concat(more || []);
    s(3, `Each round of the loop builds one line of exactly ${plural(W, 'character')}. Start at word 0.`, show(), [['i', i], ['maxWidth', W]]);
    while (i < n) {
      j = i; len = 0;
      s(5, `A new line starts at word ${i}, ${quote(w[i])}. len counts only the letters taken so far.`, show(), vars());
      while (j < n && len + w[j].length + (j - i) <= W) {
        const first = j === i, need = len + w[j].length + (j - i);
        const ask = !first && asks < 1 ? { ask: { q: `The line has ${plural(len, 'letter')}. ${quote(w[j])} adds ${w[j].length}, and ${plural(j - i, 'gap')} need${j - i === 1 ? 's' : ''} ${plural(j - i, 'space')}. maxWidth is ${W}. Does it fit?`, right: `Yes: ${need} fits in ${W}`, wrong: [`No: ${need} is too much`] } } : {};
        if (ask.ask) asks++;
        len += w[j].length; j++;
        s(8, first ? `${quote(w[j - 1])} is the first word of the line. One word always fits. len = ${len}.` : `${quote(w[j - 1])} fits: ${len} letters + ${plural(j - i - 1, 'space')} = ${need}, which is at most ${W}. len = ${len}.`, show(), vars(), ask);
      }
      if (j < n) {
        const need = len + w[j].length + (j - i);
        const ask = asks < 3 ? { ask: { q: `The line has ${plural(len, 'letter')}. ${quote(w[j])} adds ${w[j].length}, and ${plural(j - i, 'gap')} need${j - i === 1 ? 's' : ''} ${plural(j - i, 'space')}. maxWidth is ${W}. Does it fit?`, right: `No: ${need} is too much`, wrong: [`Yes: ${need} fits in ${W}`] } } : {};
        if (ask.ask) asks++;
        s(6, `${quote(w[j])} does not fit: ${len} + ${w[j].length} letters + ${plural(j - i, 'space')} = ${need}, more than ${W}. The line holds ${j - i === 1 ? `word ${i} only` : `words ${i} to ${j - 1}`}.`, show(), vars(), ask);
      } else s(6, `j reached the end of the list. The line holds ${j - i === 1 ? `word ${i} only` : `words ${i} to ${j - 1}`}, and it is the last line.`, show(), vars());
      const gaps = j - i - 1, spaces = W - len;
      s(10, `${plural(j - i, 'word')} ${j - i === 1 ? 'makes' : 'make'} ${plural(gaps, 'gap')}. The line needs ${W} − ${len} = ${plural(spaces, 'space')} in total.`, show(), vars([['gaps', gaps], ['spaces', spaces]]));
      line = w[i];
      s(11, `The line starts with its first word, ${quote(w[i])}.`, show(), vars([['gaps', gaps], ['spaces', spaces]]));
      if (j === n || gaps === 0) {
        s(12, j === n ? 'This is the last line. It is left-justified: single spaces between words, the rest on the right.' : 'Only one word is on this line, so there is no gap to stretch. It is left-justified.', show(), vars([['gaps', gaps], ['spaces', spaces]]));
        if (gaps > 0) { for (let k = i + 1; k < j; k++) line += ' ' + w[k]; s(13, `Add the ${gaps === 1 ? 'other word with one space in front of it' : `other ${gaps} words with one space in front of each`}: ${quote(line)}.`, show(), vars([['gaps', gaps]])); }
        const fill = W - line.length; line += ' '.repeat(fill);
        s(14, fill ? `The line is ${W - fill} long. Pad it with ${plural(fill, 'space')} on the right to reach ${W}.` : `The line is already ${W} long, so no padding is added.`, show(), vars([['gaps', gaps]]));
      } else {
        s(12, `A middle line with ${plural(gaps, 'gap')}. Its ${plural(spaces, 'space')} must be spread over the gaps as evenly as possible.`, show(), vars([['gaps', gaps], ['spaces', spaces]]));
        const each = Math.floor(spaces / gaps), extra = spaces % gaps, firstGap = each + (extra ? 1 : 0);
        s(16, `each = floor(${spaces} / ${gaps}) = ${each}. extra = ${spaces} % ${gaps} = ${extra}. ${extra === 1 ? 'So the first gap gets one more space.' : extra ? `So the first ${extra} gaps get one more space each.` : 'So every gap gets the same number.'}`, show(), vars([['each', each], ['extra', extra]]), { ask: { q: `${plural(spaces, 'space')} go into ${plural(gaps, 'gap')}. How many spaces does the first gap get?`, right: String(firstGap), wrong: others(firstGap, [firstGap + 1, firstGap - 1, spaces].filter(x => x > 0), String(firstGap + 2)) } });
        for (let k = i + 1; k < j; k++) {
          const pad = each + (k - i <= extra ? 1 : 0);
          line += ' '.repeat(pad) + w[k];
          s(19, `Gap ${k - i} gets ${plural(pad, 'space')}${k - i <= extra ? (extra === 1 ? ', one more because it is the first gap' : `, one more because it is among the first ${extra} gaps`) : ''}. Then comes ${quote(w[k])}.`, show(), vars([['each', each], ['extra', extra], ['pad', pad]]));
        }
      }
      out.push(line);
      const done = line; i = j; line = null;
      s(23, `${quote(done)} is exactly ${W} long and goes into out. ${j < n ? `The next line starts at word ${j}.` : 'No words are left.'}`, show(), [['i', i]]);
    }
    s(25, `All words are placed. Return ${plural(out.length, 'line')}, each ${plural(W, 'character')} wide.`, [A('words', w, { cls: () => 'pre' }), L('out', out.map(quote))], [], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 271,
  ask: 'Write encode, which packs a list of strings into one string, and decode, which gets the exact list back from that string. The strings may hold any characters, and some may be empty.',
  signals: ['You design both directions yourself, and the round trip must be exact.', 'Any character can appear in the data, so no character is safe as a plain separator.'],
  hints: ['A comma between the strings fails when a string holds a comma. Can any separator character be safe?', 'No character is safe. But if the reader knows how long the next string is, it never has to search for where that string ends.', 'Write each string as its length, then "#", then the string. To decode, read digits up to the first "#", then take exactly that many characters. Repeat from there.'],
  idea: 'The reader always stands at the start of a length. A length has only digits, so the first "#" after it is the mark we wrote. Then the reader jumps over the text by counting, so the text is never searched for marks.',
  steps: ['encode: for each string, write its length, a "#" and the string itself. Join all pieces.', 'decode: start with i = 0.', 'Move j from i to the first "#". The characters from i to j − 1 are the length.', 'Take that many characters after the "#" as the next string.', 'Set i to the character right after that string, and repeat until the end.'],
  cx: 'O(total number of characters) time and space, for encode and for decode.',
  traps: ['Joining with a separator such as "," or "#" alone. A string that holds the separator breaks decode.', 'Reading one digit as the length. A string of 12 characters has a length with two digits, so read up to the "#".', 'Skipping empty strings in encode. An empty string must still be written as "0#", or it is lost.', 'Searching for the next "#" inside the text. Jump by the length instead.'],
  follow: 'LeetCode asks for two functions, encode and decode, and calls decode on what encode returned. Here they are two methods of one class. Another known answer escapes the separator inside the text, but it is harder to get right.',
  fn: 'Codec',
  code: [
    'class Codec {',
    '  encode(strs) {',
    '    const parts = [];',
    "    for (const s of strs) parts.push(s.length + '#' + s);   // length, mark, text",
    "    return parts.join('');",
    '  }',
    '  decode(s) {',
    '    const out = [];',
    '    let i = 0;',
    '    while (i < s.length) {',
    '      let j = i;',
    "      while (s[j] !== '#') j++;                // the digits of the length end at '#'",
    '      const len = Number(s.slice(i, j));',
    '      out.push(s.slice(j + 1, j + 1 + len));   // take exactly len characters',
    '      i = j + 1 + len;                         // the next length starts here',
    '    }',
    '    return out;',
    '  }',
    '}',
  ],
  // The answer is the round trip: decode(encode(strs)) must give the same list back.
  call: (C, d) => new C().decode(new C().encode(d.strs)),      // two objects: nothing is remembered between the calls
  presets: [{ strs: ['code', 'a#b', '', '12'] }, { strs: ['hello#world!', '#'] }, { strs: ['', ''] }],
  gen: () => { const pool = ['a', 'b', 'c', '#', '1', '0', '2', ' ']; return { strs: Array.from({ length: Math.floor(Math.random() * 4) }, () => Array.from({ length: Math.floor(Math.random() * 4) }, () => pick(pool)).join('')) }; },
  tests: [
    [{ strs: ['neet', 'code', 'love', 'you'] }, ['neet', 'code', 'love', 'you']],
    [{ strs: [] }, []],
    [{ strs: [''] }, ['']],
    [{ strs: ['3#abc', '#', '', '10#'] }, ['3#abc', '#', '', '10#']],
    [{ strs: ['abcdefghijkl', '1', '##2#'] }, ['abcdefghijkl', '1', '##2#']],
  ],
  // The round trip must change nothing, so the correct answer is the input itself.
  brute: d => d.strs.slice(),
  run(d) {
    const strs = d.strs, F = [], s = rec(F), parts = [], out = [];
    const inP = at => L('strs', strs.map((t, x) => (x === at ? '▶ ' : '') + quote(t)));
    s(3, strs.length ? `encode gets ${plural(strs.length, 'string')}. Each one is written as its length, then "#", then the string.` : 'encode gets an empty list. There is nothing to write.', [inP(-1), L('parts', parts)], []);
    strs.forEach((t, x) => {
      parts.push(t.length + '#' + t);
      s(4, `${quote(t)} has ${plural(t.length, 'character')}, so its piece is ${quote(parts[x])}.${t.includes('#') ? ' The "#" inside the text is copied unchanged.' : t === '' ? ' An empty string still gets a piece.' : ''}`, [inP(x), L('parts', parts.map(quote))], [['length', t.length]]);
    });
    const str = parts.join(''), cs = chars(str);
    let i = 0, j = 0, len = -1, asks = 0;
    const sP = stage => (str.length ? A('s (the encoded string)', cs, { cls: x => (x < i ? 'pre' : stage >= 1 && x < j ? 'on' : stage >= 1 && x === j ? 'r2' : stage >= 2 && x > j && x <= j + len ? 'sel' : ''), ptrs: (i < str.length ? [{ n: 'i', i, c: 'p1' }] : []).concat(stage >= 1 && j !== i ? [{ n: 'j', i: j, c: 'p2' }] : []) }) : L('s (the encoded string)', []));
    const show = stage => [sP(stage), L('out', out.map(quote))];
    s(5, str.length ? `Join the pieces: s = ${quote(str)}. This one string is all that decode will get.` : 'Join the pieces: s is the empty string.', [inP(-1), L('parts', parts.map(quote)), sP(0)], []);
    s(9, str.length ? 'decode starts at i = 0. i always stands on the first digit of a length.' : 'decode starts at i = 0. s is empty, so the loop does not run.', show(0), [['i', i]]);
    while (i < str.length) {
      j = i; while (str[j] !== '#') j++;
      s(12, `From i = ${i}, j walked to the first "#", at index ${j}. The ${j - i === 1 ? 'digit' : 'digits'} before it, "${str.slice(i, j)}", ${j - i === 1 ? 'is' : 'are'} the length.`, show(1), [['i', i], ['j', j]]);
      len = Number(str.slice(i, j));
      s(13, len ? `len = ${len}. The next string is the ${len === 1 ? 'one character' : len + ' characters'} right after the "#".` : 'len = 0. The next string has no characters at all.', show(1), [['i', i], ['j', j], ['len', len]]);
      const piece = str.slice(j + 1, j + 1 + len);
      out.push(piece);
      s(14, len ? `Take s[${j + 1}..${j + len}] = ${quote(piece)}.${piece.includes('#') ? ' The "#" inside it is plain text here. It was jumped over, not read as a mark.' : ''}` : 'len is 0, so the next string is empty. Nothing is taken after the "#".', show(2), [['i', i], ['j', j], ['len', len]]);
      const next = j + 1 + len;
      const ask = asks < 3 ? { ask: { q: `The "#" is at index ${j} and len is ${len}. What is the new value of i?`, right: String(next), wrong: others(next, [j + 1, j + len, next + 1], String(next + 2)) } } : {};
      asks++; i = next;
      s(15, `i = ${j} + 1 + ${len} = ${i}. ${i < str.length ? 'The next length starts there.' : 'That is the end of s, so the loop stops.'}`, show(0), [['i', i]], ask);
    }
    s(17, `Return ${plural(out.length, 'string')}. The list is the same as the one encode received.`, [inP(-1), L('out', out.map(quote))], [], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 12,
  ask: 'Write a number from 1 to 3999 as a Roman numeral. For example, 1994 is "MCMXCIV". Six special pairs such as IV (4) and CM (900) put a smaller letter in front of a bigger one.',
  signals: ['A translation between two fixed systems: a small table of values and symbols.', 'The number is built from the biggest parts first.'],
  hints: ['How would you pay 1994 with as few coins as possible? Which coin do you take first?', 'Take the largest value that still fits, write its symbol and subtract it. The pairs such as CM = 900 become easy if they are table entries too.', 'Make a table of 13 entries from 1000 (M) down to 1 (I), with 900, 400, 90, 40, 9 and 4 included. Walk it once. While the number is at least the value, add the symbol and subtract the value.'],
  idea: 'A Roman numeral lists its parts from large to small. With the six subtracting pairs in the table, every part of every number is one table entry. So taking the largest entry that fits, again and again, writes the numeral in the right order.',
  steps: ['Write the table from 1000 down to 1, with the six pairs: 900, 400, 90, 40, 9 and 4.', 'Go through the table from the largest value.', 'While the number is at least the value, add the symbol and subtract the value.', 'When the table ends, the number is 0 and the answer is complete.'],
  cx: 'O(1) time and space. The table has 13 entries and the answer has at most 15 symbols.',
  traps: ['Leaving the pairs out of the table. Then 4 comes out as IIII and 900 as DCCCC.', 'Using "if" instead of "while". 3000 needs M three times.', 'Writing the table from small to large. The largest value must be tried first.'],
  follow: 'The opposite direction is 13 Roman to Integer. A second way here uses four small tables, one per digit: thousands, hundreds, tens and ones.',
  fn: 'intToRoman',
  code: [
    'function intToRoman(num) {',
    '  const table = [',
    "    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],",
    "    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],",
    '  ];',
    "  let out = '';",
    '  for (const [value, symbol] of table) {',
    '    while (num >= value) {       // take this symbol as long as it fits',
    '      out += symbol;',
    '      num -= value;',
    '    }',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.num),
  presets: [{ num: 1994 }, { num: 58 }, { num: 3749 }],
  gen: () => ({ num: 1 + Math.floor(Math.random() * 3999) }),
  tests: [[{ num: 3 }, 'III'], [{ num: 58 }, 'LVIII'], [{ num: 1994 }, 'MCMXCIV'], [{ num: 1 }, 'I'], [{ num: 3999 }, 'MMMCMXCIX'], [{ num: 3749 }, 'MMMDCCXLIX'], [{ num: 400 }, 'CD']],
  // Independent: translate each decimal digit on its own with four small tables.
  brute: d => { const ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'], tens = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'], hund = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'], thou = ['', 'M', 'MM', 'MMM'], n = d.num; return thou[Math.floor(n / 1000)] + hund[Math.floor(n / 100) % 10] + tens[Math.floor(n / 10) % 10] + ones[n % 10]; },
  run(d) {
    const table = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    const F = [], s = rec(F), taken = []; let num = d.num, out = '', asks = 0;
    const used = table.map(() => 0);
    const show = at => [G('table', [table.map(([v], x) => ({ v, c: x === at ? 'on' : x < at ? (used[x] ? 'hit' : 'out') : '' })), table.map(([, r], x) => ({ v: r, c: x === at ? 'on' : x < at ? (used[x] ? 'hit' : 'out') : '' }))], { rh: ['value', 'symbol'] }), L('out', taken)];
    const vars = () => [['num', num], ['out', out || '""']];
    s(6, `The table goes from the largest value to the smallest, and holds the six pairs such as CM = 900. Start with an empty answer and num = ${num}.`, show(-1), vars());
    for (let t = 0; t < table.length; t++) {
      const [value, symbol] = table[t], fits = num >= value;
      const near = fits || (t + 1 < table.length && num >= table[t + 1][0]);      // ask where the choice is close
      const ask = near && asks < 6 ? { ask: { q: `num is ${num}. The next table entry is ${value} (${symbol}). What happens?`, right: fits ? `Write ${symbol} and subtract ${value}` : `Skip ${symbol}: ${value} does not fit`, wrong: [fits ? `Skip ${symbol}: ${value} does not fit` : `Write ${symbol} and subtract ${value}`] } } : {};
      if (ask.ask) asks++;
      if (!fits) { s(8, `${num} is below ${value}, so ${symbol} is not used. Go to the next entry.`, show(t), vars(), ask); continue; }
      let round = 0;
      while (num >= value) {
        const before = num; out += symbol; num -= value; used[t]++; taken.push(symbol); round++;
        s(10, `${value} fits into ${before}. Write ${symbol} and subtract: num = ${before} − ${value} = ${num}.${round > 1 ? ` That is ${symbol} for the ${round === 2 ? 'second' : 'third'} time, which is why this is a loop.` : ''}`, show(t), vars(), round === 1 ? ask : {});
      }
      if (num === 0) { s(8, t < table.length - 1 ? 'num is 0. No later value fits into 0, so the rest of the table adds nothing.' : 'num is 0 and the table has ended.', show(t), vars()); break; }
    }
    s(13, `${d.num} is written as "${out}".`, show(table.length), vars(), { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 1071,
  ask: 'A string t divides a string s when s is t written one or more times in a row. Given two strings, return the longest string that divides both, or an empty string if there is none.',
  signals: ['A string is made of one block repeated some number of times.', 'The length of the block must divide the length of the string, so gcd of the lengths appears.'],
  hints: ['If a block builds both strings, what must be true about its length and the two lengths?', 'The block length divides both lengths, so the longest block can be at most their gcd long. Also, if both strings are repeats of one block, joining them in either order gives the same text.', 'Compare str1 + str2 with str2 + str1. If they differ, return an empty string. Otherwise return the first g letters of str1, where g is the gcd of the two lengths.'],
  idea: 'If one block builds both strings, both joined strings are that block repeated, so they are equal. The other way also holds: when the joined strings are equal, the first g letters build both strings, where g is the gcd of the lengths. No longer block can exist, because its length must divide both lengths.',
  steps: ['If str1 + str2 is not equal to str2 + str1, return an empty string.', 'Compute g, the gcd of the two lengths, with the Euclid loop: replace the pair a, b with b, a % b until b is 0.', 'Return the first g letters of str1.'],
  cx: 'O(m + n) time and space, for joining and comparing the strings. m and n are the two lengths.',
  traps: ['Returning the gcd prefix without the join check. "LEET" and "CODE" have lengths with gcd 4, but share no block.', 'Checking only that both strings start with the same letters. The whole strings must be repeats of the block.', 'Returning the shortest shared block. The question asks for the longest one.'],
  follow: 'Without the join trick: try every prefix of the shorter string whose length divides both lengths, longest first. Check it by repeating it. That is slower but easy to explain.',
  fn: 'gcdOfStrings',
  code: [
    'function gcdOfStrings(str1, str2) {',
    "  if (str1 + str2 !== str2 + str1) return '';   // no shared block exists",
    '  let a = str1.length, b = str2.length;',
    '  while (b !== 0) [a, b] = [b, a % b];          // Euclid: gcd of the two lengths',
    '  return str1.slice(0, a);',
    '}',
  ],
  call: (f, d) => f(d.str1, d.str2),
  presets: [{ str1: 'ABABAB', str2: 'ABAB' }, { str1: 'ABCABC', str2: 'ABC' }, { str1: 'LEET', str2: 'CODE' }],
  gen: () => { if (Math.random() < 0.7) { const base = pick(['A', 'AB', 'ABC', 'BA', 'AAB', 'ABA']); return { str1: base.repeat(1 + Math.floor(Math.random() * 3)), str2: base.repeat(1 + Math.floor(Math.random() * 3)) }; } const str = () => Array.from({ length: 1 + Math.floor(Math.random() * 5) }, () => pick(['A', 'B'])).join(''); return { str1: str(), str2: str() }; },
  tests: [[{ str1: 'ABCABC', str2: 'ABC' }, 'ABC'], [{ str1: 'ABABAB', str2: 'ABAB' }, 'AB'], [{ str1: 'LEET', str2: 'CODE' }, ''], [{ str1: 'A', str2: 'A' }, 'A'], [{ str1: 'AA', str2: 'A' }, 'A'], [{ str1: 'ABAB', str2: 'ABA' }, ''], [{ str1: 'AAAAAA', str2: 'AAAA' }, 'AA'], [{ str1: 'AB', str2: 'BA' }, ''], [{ str1: 'ABCDEF', str2: 'ABC' }, ''], [{ str1: 'A', str2: 'B' }, '']],
  // Independent: try every prefix of str1, longest first, and rebuild both strings from it.
  brute: d => { for (let k = Math.min(d.str1.length, d.str2.length); k >= 1; k--) { const t = d.str1.slice(0, k); if (d.str1.length % k === 0 && d.str2.length % k === 0 && t.repeat(d.str1.length / k) === d.str1 && t.repeat(d.str2.length / k) === d.str2) return t; } return ''; },
  run(d) {
    const s1 = d.str1, s2 = d.str2, x = s1 + s2, y = s2 + s1, F = [], s = rec(F);
    let diff = -1; for (let k = 0; k < x.length && diff < 0; k++) if (x[k] !== y[k]) diff = k;
    const joined = () => [A('str1 + str2', x.split(''), { cls: k => (k === diff ? 'bad' : k < s1.length ? 'sel' : 'r2') }), A('str2 + str1', y.split(''), { cls: k => (k === diff ? 'bad' : k < s2.length ? 'r2' : 'sel') })];
    const ask = { ask: { q: `Join the strings in both orders: "${s1}" + "${s2}" and "${s2}" + "${s1}". What do you get?`, right: diff < 0 ? 'The same text: a shared block exists' : 'Two different texts: return ""', wrong: [diff < 0 ? 'Two different texts: return ""' : 'The same text: a shared block exists'] } };
    if (diff >= 0) {
      s(2, `The two joined strings differ at index ${diff}: "${x[diff]}" against "${y[diff]}". If one block built both strings, both orders would give the same text. So return "".`, joined(), [['str1', s1], ['str2', s2]], Object.assign({ end: true }, ask));
      F.res = ''; return F;
    }
    s(2, `Both orders give "${x}". So both strings are repeats of one shared block. Only its length is still unknown.`, joined(), [['str1', s1], ['str2', s2]], ask);
    let a = s1.length, b = s2.length, round = 0;
    const two = g => [A('str1', s1.split(''), { cls: k => (g ? (Math.floor(k / g) % 2 ? 'r2' : 'hit') : '') }), A('str2', s2.split(''), { cls: k => (g ? (Math.floor(k / g) % 2 ? 'r2' : 'hit') : '') })];
    s(3, `The block length must divide both lengths, ${a} and ${b}. The longest such length is their gcd.`, two(0), [['a', a], ['b', b]]);
    while (b !== 0) {
      const a0 = a, b0 = b, r = a % b, right = `a = ${b0}, b = ${r}`; round++;
      const ask2 = round === 1 ? { ask: { q: `a = ${a0} and b = ${b0}. The step replaces the pair with b and a % b. What is the new pair?`, right, wrong: others(right, [`a = ${r}, b = ${b0}`, `a = ${a0}, b = ${r}`, `a = ${b0}, b = ${a0}`], 'a = 1, b = 1') } } : {};
      a = b0; b = r;
      s(4, `${a0} % ${b0} = ${r}. The pair becomes a = ${a}, b = ${b}.${b === 0 ? ` b is 0, so the gcd is ${a}.` : ' The gcd of the new pair is the same as before.'}`, two(0), [['a', a], ['b', b]], ask2);
    }
    const res = s1.slice(0, a);
    s(5, `Return the first ${plural(a, 'letter')} of str1: "${res}". It builds str1 ${plural(s1.length / a, 'time')} and str2 ${plural(s2.length / a, 'time')}.`, two(a), [['gcd', a], ['answer', res]], { end: true });
    F.res = res; return F;
  },
});
})();
