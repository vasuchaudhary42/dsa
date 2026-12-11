// Bit manipulation and math, part 2: digit by digit with a carry, and bit by bit with shift and mask.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/math-2.js
(() => {
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : ['Nothing changes']; };
const rnd = n => Math.floor(Math.random() * n);
// All 32 bits of a number, highest bit first.
const bits32 = v => (v >>> 0).toString(2).padStart(32, '0').split('');

DSA.problem({
  num: 9,
  ask: 'Decide whether a whole number reads the same from left to right and from right to left. 121 does. −121 does not, because of the minus sign. Try to do it without turning the number into a string.',
  signals: ['You must look at the digits of a number, not at its value.', 'They ask you not to use a string, so the digits must come out with % 10 and division by 10.'],
  hints: ['Which numbers can you reject at once, before looking at all the digits?', 'The last digit comes off with % 10. You can build the second half of the number backwards from those digits.', 'Move digits from the end of x onto a new number called half until half is at least as big as x. Then compare x with half, or with half without its last digit.'],
  idea: 'A palindrome has a second half that is the first half backwards. Taking digits off the end of x builds that second half backwards. When x is no longer bigger, half the digits have moved, and the two parts must be equal. With an odd count, the middle digit sits at the end of half and is dropped.',
  steps: ['Return false for a negative number, and for a number that ends in 0 but is not 0.', 'Start half at 0.', 'While x is bigger than half: add the last digit of x to the end of half, then remove it from x.', 'Return true if x equals half, or x equals half without its last digit.'],
  cx: 'O(d) time for d digits, and only half of them are moved. O(1) space.',
  traps: ['Missing the check for a number that ends in 0. For 10 the loop ends with x = 0 and half = 1, and the odd-length test would say true.', 'Reversing the whole number. In a language with 32-bit integers the reversed number can overflow; half of it never can.', 'Forgetting the odd case, where the middle digit ends up in half.'],
  follow: 'They may allow a string first: compare it with its reverse, or use two pointers from both ends. Then they ask for no string, which is this half-reversal.',
  fn: 'isPalindrome',
  code: [
    'function isPalindrome(x) {',
    '  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;',
    '  let half = 0;',
    '  while (x > half) {',
    '    half = half * 10 + x % 10;     // last digit of x goes to the end of half',
    '    x = Math.floor(x / 10);        // and leaves x',
    '  }',
    '  return x === half || x === Math.floor(half / 10);   // even or odd digit count',
    '}',
  ],
  call: (f, d) => f(d.x),
  presets: [{ x: 12321 }, { x: 1221 }, { x: 1231 }, { x: 10 }],
  gen: () => { const k = rnd(10); if (k < 5) { const h = String(1 + rnd(999)), r = h.split('').reverse().join(''); return { x: Number(rnd(2) ? h + r : h + r.slice(1)) }; } if (k === 5) return { x: -(1 + rnd(999)) }; if (k === 6) return { x: 10 * rnd(100) }; return { x: rnd(100000) }; },
  tests: [[{ x: 0 }, true], [{ x: 121 }, true], [{ x: -121 }, false], [{ x: 10 }, false], [{ x: 1221 }, true], [{ x: 7 }, true], [{ x: 100 }, false], [{ x: 1001 }, true], [{ x: 2147447412 }, true], [{ x: 2147483647 }, false]],
  brute: d => { const t = String(d.x); return t === t.split('').reverse().join(''); },
  run(d) {
    let x = d.x, half = 0; const F = [], s = rec(F), dig = v => String(v).split('');
    const show = (hx, hh) => [A('x', dig(x), { cls: i => (hx && i === dig(x).length - 1 ? 'on' : '') }), A('half', dig(half), { cls: i => (hh && i === dig(half).length - 1 ? 'hit' : '') })];
    if (x < 0 || (x % 10 === 0 && x !== 0)) {
      s(2, x < 0 ? `${x} is negative. Read backwards, the minus sign would be at the end, so it cannot match.` : `${x} ends in 0 but is not 0. Read backwards it would start with 0, and no number starts with 0.`, [A('x', dig(x), { cls: i => (i === 0 && x < 0) || (i === dig(x).length - 1 && x > 0) ? 'bad' : '' })], [['x', x]], { end: true, ask: { q: `x = ${x}. Is a quick answer possible before any digit is moved?`, right: 'Yes: it cannot be a palindrome', wrong: ['No: the digits must be compared', 'Yes: it must be a palindrome'] } });
      F.res = false; return F;
    }
    s(3, `x = ${x} passed the quick checks. half starts at 0 and will collect the last digits of x in reverse order.`, show(false, false), [['x', x], ['half', half]]);
    for (;;) {
      const go = x > half;
      s(4, go ? `x = ${x} is bigger than half = ${half}, so keep moving digits.` : `x = ${x} is not bigger than half = ${half}. Half of the digits have moved, so the loop stops.`, show(go, false), [['x', x], ['half', half]], { ask: { q: `x = ${x} and half = ${half}. Does the loop move another digit?`, right: go ? 'Yes: x is still bigger than half' : 'No: x is not bigger than half', wrong: [go ? 'No: x is not bigger than half' : 'Yes: x is still bigger than half'] } });
      if (!go) break;
      const last = x % 10; half = half * 10 + last;
      s(5, `The last digit of x is ${last}. Put it at the end of half: half = ${half}.`, show(true, true), [['x', x], ['half', half]]);
      x = Math.floor(x / 10);
      s(6, `Remove that ${last} from x: x = ${x}.`, show(false, true), [['x', x], ['half', half]]);
    }
    const cut = Math.floor(half / 10), res = x === half || x === cut;
    s(8, x === half ? `x = ${x} equals half = ${half}. The first half matches the second half backwards, so the answer is true.` : x === cut ? `half = ${half} also holds the middle digit. Without it, half is ${cut}, which equals x. The answer is true.` : `x = ${x} equals neither half = ${half} nor ${cut}, which is half without its last digit. The answer is false.`, [A('x', dig(x), { cls: () => (res ? 'hit' : 'bad') }), A('half', dig(half), { cls: i => (x === cut && x !== half && i === dig(half).length - 1 ? 'out' : res ? 'hit' : 'bad') })], [['x', x], ['half', half]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 43,
  ask: 'Two numbers are given as strings of digits. Return their product as a string. The numbers can be far too long for a normal number type, and no big-number library is allowed.',
  signals: ['Numbers arrive as strings and can have hundreds of digits.', 'You must do the arithmetic yourself, the way it is done on paper.'],
  hints: ['On paper you multiply one digit by one digit, many times. Where in the answer does each small product land?', 'Take the digit at index i of the first number and the digit at index j of the second. Their product lands at places i + j and i + j + 1 of the result.', 'Make an array of m + n zeros. For each pair of digits from the right, add the product to place i + j + 1. Keep the last digit there and carry the rest to place i + j.'],
  idea: 'The digit at index i of a has m − 1 − i digits to its right. The digit at index j of b has n − 1 − j. Their product has both amounts added together as places to its right. In an array of m + n places, that is index i + j + 1. Adding every small product to its place, with a carry to the left, is the paper method.',
  steps: ['If either number is "0", return "0".', 'Make res, an array of m + n zeros.', 'For i from the last digit of a down to the first, and j from the last digit of b down to the first:', 'sum = digit × digit + res[i + j + 1].', 'Write sum % 10 at res[i + j + 1] and add floor of sum / 10 to res[i + j].', 'Drop a zero at the front if there is one, then join the digits.'],
  cx: 'O(m × n) time, O(m + n) space. m and n are the two lengths.',
  traps: ['Turning the strings into numbers first. Long inputs lose digits, because a number holds only about 15 of them exactly.', 'Using = for the carry instead of +=. Place i + j may already hold a digit from an earlier row.', 'Forgetting the "0" case. Without it the answer for 0 × 52 is "00", or an empty string if you strip every leading zero.', 'Mixing up i + j and i + j + 1. The lower place is the one further right, i + j + 1.'],
  follow: 'Add Strings (415) is the same idea with one loop and one carry. For very long numbers they may ask for the name of a faster method: Karatsuba, about O(n^1.58).',
  fn: 'multiply',
  code: [
    'function multiply(a, b) {',
    "  if (a === '0' || b === '0') return '0';",
    '  const m = a.length, n = b.length;',
    '  const res = new Array(m + n).fill(0);        // a product has at most m + n digits',
    '  for (let i = m - 1; i >= 0; i--) {',
    '    for (let j = n - 1; j >= 0; j--) {',
    '      const sum = Number(a[i]) * Number(b[j]) + res[i + j + 1];',
    '      res[i + j + 1] = sum % 10;               // keep one digit in this place',
    '      res[i + j] += Math.floor(sum / 10);      // carry the rest one place left',
    '    }',
    '  }',
    '  if (res[0] === 0) res.shift();               // the first place may stay unused',
    "  return res.join('');",
    '}',
  ],
  call: (f, d) => f(d.a, d.b),
  presets: [{ a: '123', b: '45' }, { a: '99', b: '99' }, { a: '7', b: '0' }],
  gen: () => { const num = () => (rnd(8) === 0 ? '0' : String(1 + rnd(9)) + Array.from({ length: rnd(3) }, () => rnd(10)).join('')); return { a: num(), b: num() }; },
  tests: [[{ a: '2', b: '3' }, '6'], [{ a: '123', b: '456' }, '56088'], [{ a: '0', b: '52' }, '0'], [{ a: '9', b: '9' }, '81'], [{ a: '999', b: '999' }, '998001'], [{ a: '123456789123456789', b: '987654321987654321' }, '121932631356500531347203169112635269']],
  brute: d => (BigInt(d.a) * BigInt(d.b)).toString(),
  run(d) {
    const a = d.a, b = d.b, F = [], s = rec(F);
    if (a === '0' || b === '0') {
      s(2, `One of the numbers is 0, so the product is 0. Return "0" at once.`, [A('a', a.split('')), A('b', b.split(''))], [], { end: true, ask: { q: `a = "${a}" and b = "${b}". What is returned?`, right: '"0", with no loop at all', wrong: ['An empty string', '"00"'] } });
      F.res = '0'; return F;
    }
    const m = a.length, n = b.length, res = new Array(m + n).fill(0);
    const show = (i, j, c) => [A('a', a.split(''), { cls: x => (x === i ? 'on' : ''), ptrs: i >= 0 ? [{ n: 'i', i, c: 'p1' }] : [] }), A('b', b.split(''), { cls: x => (x === j ? 'on' : ''), ptrs: j >= 0 ? [{ n: 'j', i: j, c: 'p2' }] : [] }), A('res', res, { cls: x => (c ? c(x) : i >= 0 && x === i + j + 1 ? 'sel' : i >= 0 && x === i + j ? 'r2' : '') })];
    s(4, `a has ${m} digit${m === 1 ? '' : 's'} and b has ${n}, so the product has at most ${m + n} digits. res starts as ${m + n} zeros.`, show(-1, -1), [['m', m], ['n', n]]);
    // Long inputs: show the first pairs in full, then one frame for each digit of a.
    let asked = 0, done = 0; const full = m * n <= 36;
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        const detail = full || done++ < 6;
        const old = res[i + j + 1], sum = Number(a[i]) * Number(b[j]) + old, keep = sum % 10, carry = Math.floor(sum / 10);
        if (detail) s(7, `${a[i]} × ${b[j]} = ${Number(a[i]) * Number(b[j])}. Add the ${old} already at res[${i + j + 1}]: sum = ${sum}.`, show(i, j), [['i', i], ['j', j], ['sum', sum]]);
        res[i + j + 1] = keep; res[i + j] += carry;
        const ask = asked++ < 3 ? { ask: { q: `sum = ${sum}. What stays at res[${i + j + 1}], and what is carried to res[${i + j}]?`, right: `${keep} stays, ${carry} is carried`, wrong: others(`${keep} stays, ${carry} is carried`, [`${carry} stays, ${keep} is carried`, `${sum} stays, 0 is carried`, `0 stays, ${sum} is carried`]) } } : {};
        if (!detail) { if (j === 0) s(9, `The digit ${a[i]} at index ${i} of a has now met every digit of b. Each product went to place i + j + 1 and its carry to place i + j.`, show(i, j), [['i', i], ['j', j]]); continue; }
        s(9, `Keep ${keep} at res[${i + j + 1}] and add the carry ${carry} to res[${i + j}], which is now ${res[i + j]}.${res[i + j] > 9 ? ' It is above 9 for a moment. The next step reads it and fixes it.' : ''}`, show(i, j), [['i', i], ['j', j], ['sum', sum]], ask);
      }
    }
    if (res[0] === 0) { res.shift(); s(12, `The first place was never needed and is still 0. Remove it, so the answer has ${res.length} digit${res.length === 1 ? '' : 's'}.`, show(-1, -1, () => 'pre'), []); }
    else s(12, `res[0] is ${res[0]}, not 0, so all ${m + n} places are used and nothing is removed.`, show(-1, -1, () => 'pre'), []);
    s(13, `Join the digits: ${a} × ${b} = "${res.join('')}".`, show(-1, -1, () => 'hit'), [], { end: true });
    F.res = res.join(''); return F;
  },
});

DSA.problem({
  num: 66,
  ask: 'An array holds the digits of a number, with the highest digit first. Add one to the number and return the digits of the result.',
  signals: ['A number is stored as an array of digits.', 'Adding can cause a carry that runs to the left, and may make the number one digit longer.'],
  hints: ['When you add one on paper, which digit do you touch first? When do you have to touch a second digit?', 'A digit below 9 takes the one and stops the carry. A 9 becomes 0 and passes the one to the left.', 'Walk from the last digit to the first. If the digit is below 9, add one and return. Otherwise write 0 and go on. If the loop ends, put a 1 at the front.'],
  idea: 'Adding one changes a digit below 9 without a carry, so everything to its left stays the same and the work is done. A 9 turns into 0 and sends a carry of one to the left, which is the same problem again one place further. Only a number made of 9s runs off the front and needs a new leading 1.',
  steps: ['Start at the last digit.', 'If it is below 9, add one to it and return the array.', 'Otherwise set it to 0 and move one place left.', 'If every digit was 9, add a 1 at the front and return.'],
  cx: 'O(n) time. O(1) extra space, except when a new digit is added at the front.',
  traps: ['Joining the digits into one number, adding one and splitting again. Long arrays do not fit into a number.', 'Forgetting the all-9 case: [9, 9] must become [1, 0, 0].', 'Walking on after a digit below 9. The carry is used up there, so you must return.'],
  follow: 'Plus One Linked List (369) stores the digits in a list. Find the last node that is not 9, add one to it and set every node after it to 0.',
  fn: 'plusOne',
  code: [
    'function plusOne(digits) {',
    '  for (let i = digits.length - 1; i >= 0; i--) {',
    '    if (digits[i] < 9) {',
    '      digits[i]++;            // the carry stops here',
    '      return digits;',
    '    }',
    '    digits[i] = 0;            // 9 + 1 = 10: write 0, carry 1 to the left',
    '  }',
    '  digits.unshift(1);          // every digit was 9',
    '  return digits;',
    '}',
  ],
  call: (f, d) => f(d.digits),
  presets: [{ digits: [1, 2, 9, 9] }, { digits: [9, 9, 9] }, { digits: [4, 3, 2, 1] }],
  gen: () => { const n = 1 + rnd(6), nines = rnd(n + 1), digits = [1 + rnd(9)].concat(R(n - 1, 0, 9)); for (let k = 0; k < nines; k++) digits[n - 1 - k] = 9; return { digits: n === 1 && rnd(4) === 0 ? [0] : digits }; },
  tests: [[{ digits: [0] }, [1]], [{ digits: [1, 2, 3] }, [1, 2, 4]], [{ digits: [9] }, [1, 0]], [{ digits: [1, 9, 9] }, [2, 0, 0]], [{ digits: [9, 9, 9] }, [1, 0, 0, 0]], [{ digits: [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3, 2, 1, 9] }, [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3, 2, 2, 0]]],
  brute: d => (BigInt(d.digits.join('')) + 1n).toString().split('').map(Number),
  run(d) {
    const g = d.digits.slice(), F = [], s = rec(F), from = g.join('');
    const show = (i, c) => [A('digits', g, { cls: x => (c ? c(x) : x === i ? 'on' : x > i ? 'pre' : ''), ptrs: i >= 0 && i < g.length ? [{ n: 'i', i, c: 'p1' }] : [] })];
    for (let i = g.length - 1; i >= 0; i--) {
      const ask = { ask: { q: `The digit at index ${i} is ${g[i]}, and a one must be added to it. What happens?`, right: g[i] < 9 ? `It becomes ${g[i] + 1} and the work is done` : 'It becomes 0 and the one moves left', wrong: [g[i] < 9 ? 'It becomes 0 and the one moves left' : 'It becomes 10 and the work is done'] } };
      if (g[i] < 9) {
        g[i]++;
        s(4, `The digit at index ${i} was ${g[i] - 1}, which is below 9. It becomes ${g[i]} and no carry is left.`, show(i), [['i', i]], ask);
        s(5, `Nothing to the left changes. ${from} + 1 = ${g.join('')}.`, show(-1, x => (x >= i ? 'hit' : '')), [], { end: true });
        F.res = g; return F;
      }
      g[i] = 0;
      s(7, `The digit at index ${i} is 9. 9 + 1 = 10, so write 0 here and carry the one to the left.`, show(i), [['i', i]], ask);
    }
    g.unshift(1);
    s(9, 'The loop ended, so every digit was 9 and the carry is still there. Put a 1 at the front.', show(-1, x => (x === 0 ? 'on' : 'pre')), []);
    s(10, `${from} + 1 = ${g.join('')}. The result is one digit longer.`, show(-1, () => 'hit'), [], { end: true });
    F.res = g; return F;
  },
});

DSA.problem({
  num: 67,
  ask: 'Two binary numbers are given as strings of 0 and 1. Return their sum, also as a binary string.',
  signals: ['Numbers arrive as strings and may be longer than any number type.', 'The two strings can have different lengths, and the sum can be one place longer.'],
  hints: ['How do you add two long decimal numbers on paper? Binary works the same way, with 2 in place of 10.', 'Start at the last characters of both strings. In one place you add at most three bits: one from each string and the carry.', 'Keep two indexes and a carry. While a bit or a carry is left, add them up. Write sum % 2 and carry sum divided by 2, rounded down. Reverse what you wrote.'],
  idea: 'In each place the sum of two bits and a carry is 0, 1, 2 or 3. Its last binary digit stays in that place and the rest moves one place left, exactly as on paper. Keeping the loop alive while a carry remains also writes the extra leading 1.',
  steps: ['Set i and j to the last index of each string, and carry to 0.', 'While i or j is still inside its string, or carry is not 0:', 'sum = carry plus the bit at i, if any, plus the bit at j, if any. Move i and j left.', 'Write sum % 2 and set carry to sum shifted right by one.', 'Reverse the written bits and join them.'],
  cx: 'O(max(m, n)) time and space. m and n are the two lengths.',
  traps: ['Stopping when the shorter string ends. The rest of the longer string and the carry still need work.', 'Leaving out the carry from the loop condition. Then "1" + "1" gives "0", not "10".', 'Using parseInt with base 2 on the whole string. Long inputs lose bits.', 'Adding to the front of a string in every step. That can cost O(n²); push and reverse once.'],
  follow: 'Add Strings (415) is the same loop with 10 in place of 2. Without + at all (371): XOR gives the sum without carries, AND shifted left gives the carries.',
  fn: 'addBinary',
  code: [
    'function addBinary(a, b) {',
    '  let i = a.length - 1, j = b.length - 1, carry = 0;',
    '  const out = [];',
    '  while (i >= 0 || j >= 0 || carry) {',
    '    let sum = carry;',
    '    if (i >= 0) sum += Number(a[i--]);',
    '    if (j >= 0) sum += Number(b[j--]);',
    '    out.push(sum % 2);           // the bit that stays in this place',
    '    carry = sum >> 1;            // 1 when sum is 2 or 3',
    '  }',
    "  return out.reverse().join('');",
    '}',
  ],
  call: (f, d) => f(d.a, d.b),
  presets: [{ a: '1011', b: '110' }, { a: '11', b: '1' }, { a: '0', b: '0' }],
  gen: () => { const num = () => (rnd(8) === 0 ? '0' : '1' + Array.from({ length: rnd(5) }, () => rnd(2)).join('')); return { a: num(), b: num() }; },
  tests: [[{ a: '0', b: '0' }, '0'], [{ a: '11', b: '1' }, '100'], [{ a: '1010', b: '1011' }, '10101'], [{ a: '1', b: '111' }, '1000'], [{ a: '0', b: '101' }, '101'], [{ a: '1'.repeat(70), b: '1' }, '1' + '0'.repeat(70)]],
  brute: d => (BigInt('0b' + d.a) + BigInt('0b' + d.b)).toString(2),
  run(d) {
    const a = d.a, b = d.b, F = [], s = rec(F), out = []; let i = a.length - 1, j = b.length - 1, carry = 0;
    const show = (ui, uj) => [A('a', a.split(''), { cls: x => (x === ui ? 'on' : x > ui && x > i ? 'pre' : ''), ptrs: i >= 0 ? [{ n: 'i', i, c: 'p1' }] : [] }), A('b', b.split(''), { cls: x => (x === uj ? 'on' : x > uj && x > j ? 'pre' : ''), ptrs: j >= 0 ? [{ n: 'j', i: j, c: 'p2' }] : [] }), L('out (lowest bit first)', out)];
    s(2, 'Start at the last bit of both strings, as on paper. No carry yet.', show(-9, -9), [['i', i], ['j', j], ['carry', carry]]);
    let asked = 0;
    while (i >= 0 || j >= 0 || carry) {
      const c0 = carry, ui = i, uj = j, parts = [`carry ${c0}`]; let sum = carry;
      if (i >= 0) { sum += Number(a[i--]); parts.push(`${a[ui]} from a`); }
      if (j >= 0) { sum += Number(b[j--]); parts.push(`${b[uj]} from b`); }
      const none = ui < 0 && uj < 0 ? ' Both strings are used up; only the carry is left.' : ui < 0 ? ' a has no bits left.' : uj < 0 ? ' b has no bits left.' : '';
      s(7, `sum = ${parts.join(' + ')} = ${sum}.${none}`, show(ui, uj), [['i', i], ['j', j], ['sum', sum], ['carry', c0]]);
      out.push(sum % 2); carry = sum >> 1;
      const right = `Write ${sum % 2}, carry ${carry}`, ask = asked++ < 4 ? { ask: { q: `sum = ${sum} in this place. Which bit is written, and what is the carry?`, right, wrong: others(right, ['Write 0, carry 0', 'Write 1, carry 0', 'Write 0, carry 1', 'Write 1, carry 1']) } } : {};
      s(9, `${sum} in binary is ${sum.toString(2).padStart(2, '0')}. Write ${sum % 2} and carry ${carry}.`, show(ui, uj), [['i', i], ['j', j], ['sum', sum], ['carry', carry]], ask);
    }
    const res = out.slice().reverse().join('');
    s(11, `No bits and no carry are left. out was written lowest bit first, so reverse it: "${res}".`, [A('a', a.split(''), { cls: () => 'pre' }), A('b', b.split(''), { cls: () => 'pre' }), A('answer', res.split(''), { cls: () => 'hit' })], [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 137,
  ask: 'In an array, every value appears exactly three times, except one value that appears once. Find that value. Aim for one pass per bit and no extra memory.',
  signals: ['Every value appears a fixed number of times except one.', 'They ask for O(1) extra space, so a map of counts is not accepted.', 'XOR alone fails here, because three equal values do not cancel.'],
  hints: ['With pairs, XOR works because each bit of a pair appears twice. What can you say about each bit when values come in threes?', 'Look at one bit position in all the numbers. The triples add 0 or 3 to the count of ones there. What does the single value add?', 'For each of the 32 bit positions, count the numbers that have a 1 there. If the count divided by 3 leaves 1, set that bit in the answer.'],
  idea: 'Look at one bit position. Each triple puts either zero or three ones there, so the triples together give a multiple of 3. Whatever is left after dividing by 3 is the bit of the single value. Doing this for all 32 positions rebuilds the single value bit by bit.',
  steps: ['Start ans at 0.', 'For each bit position b from 0 to 31:', 'Count the numbers whose bit b is 1, with a shift and a mask.', 'If count % 3 is 1, set bit b in ans.', 'Return ans.'],
  cx: 'O(32 × n) time, which is O(n). O(1) space.',
  traps: ['Stopping below bit 31. Negative numbers have their high bits set, so all 32 positions must be counted.', 'Using a plain number sum such as ans += 2 ** b. Bit 31 then gives a large positive value where a negative one is expected; |= with 1 << b keeps 32-bit signs right.', 'Reaching for XOR of everything. It returns the XOR of all different values, not the single one.'],
  follow: 'A faster version keeps two masks, ones and twos, and updates both per number so that each bit counts 0, 1, 2 and back to 0. It is one pass, but few people can derive it live.',
  fn: 'singleNumber',
  code: [
    'function singleNumber(nums) {',
    '  let ans = 0;',
    '  for (let b = 0; b < 32; b++) {',
    '    let count = 0;',
    '    for (const x of nums) count += (x >> b) & 1;   // how many have a 1 at bit b',
    '    if (count % 3 === 1) ans |= 1 << b;            // the single value has this bit',
    '  }',
    '  return ans;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [2, 2, 3, 2] }, { nums: [5, 1, 5, 6, 1, 5, 1] }, { nums: [-3, 4, 4, 4] }],
  gen: () => { const lo = rnd(4) === 0 ? -4 : 0, pool = []; for (let v = lo; v <= 7; v++) pool.push(v); pool.sort(() => Math.random() - 0.5); const k = rnd(3), nums = [pool[0]]; for (let t = 1; t <= k; t++) nums.push(pool[t], pool[t], pool[t]); return { nums: nums.sort(() => Math.random() - 0.5) }; },
  tests: [[{ nums: [7] }, 7], [{ nums: [2, 2, 3, 2] }, 3], [{ nums: [0, 1, 0, 1, 0, 1, 99] }, 99], [{ nums: [-2, -2, 1, 1, 4, 1, 4, 4, -4, -2] }, -4], [{ nums: [5, -2147483648, 5, 5] }, -2147483648], [{ nums: [2147483647, 0, 2147483647, 2147483647] }, 0]],
  brute: d => { const seen = new Map(); d.nums.forEach(v => seen.set(v, (seen.get(v) || 0) + 1)); for (const [v, c] of seen) if (c === 1) return v; return null; },
  run(d) {
    const a = d.nums, F = [], s = rec(F), counts = {}; let ans = 0, W = 4;
    while (W < 32 && a.some(v => v < -(2 ** (W - 1)) || v > 2 ** (W - 1) - 1)) W++;      // bits W − 1 and above are the same in every number
    const cols = Array.from({ length: W }, (_, k) => W - 1 - k);
    const show = b => [G(`the lowest ${W} bits of each number`, a.map(v => cols.map(c => ({ v: (v >> c) & 1, c: c === b ? 'on' : '' }))).concat([cols.map(c => ({ v: counts[c] === undefined ? '·' : counts[c], c: c === b ? 'sel' : counts[c] === undefined ? '' : 'pre' })), cols.map(c => ({ v: (ans >> c) & 1, c: (ans >> c) & 1 ? 'hit' : '' }))]), { rh: a.map(String).concat(['count', 'ans']), ch: cols.map(c => 'bit ' + c) })];
    s(2, 'Three equal values put 0 or 3 ones into each bit position. So count the ones per position and look at count % 3. ans starts at 0.', show(-1), [['ans', ans]]);
    for (let b = 0; b < 32; b++) {
      let count = 0; for (const x of a) count += (x >> b) & 1;
      const one = count % 3 === 1;
      if (b < W) { counts[b] = count; s(5, `Bit ${b}: shift each number right by ${b} and mask with 1. ${count === 0 ? 'No number has' : `${count} of the ${a.length} number${a.length === 1 ? '' : 's'} ${count === 1 ? 'has' : 'have'}`} a 1 here.`, show(b), [['b', b], ['count', count], ['ans', ans]]); }
      if (one) ans |= 1 << b;
      if (b < W) s(6, one ? `${count} % 3 = 1. The triples give a multiple of 3, so the extra one comes from the single value. Set bit ${b}: ans = ${ans}.` : count === 0 ? `The count is 0 and 0 % 3 = 0. No number has a 1 at bit ${b}, so the single value has a 0 there too. ans stays ${ans}.` : `${count} % 3 = 0. Only whole triples have a 1 here, so the single value has a 0 at bit ${b}. ans stays ${ans}.`, show(b), [['b', b], ['count', count], ['ans', ans]], b < 3 ? { ask: { q: `Bit ${b}: ${count === 0 ? 'no number has' : `${count} of the numbers ${count === 1 ? 'has' : 'have'}`} a 1 here. What is bit ${b} of the single value?`, right: one ? `1, because ${count} % 3 is 1` : `0, because ${count} % 3 is 0`, wrong: [one ? '0, because the count is not 3' : (count ? '1, because the count is not 0' : '1, because 0 is not a multiple of 3'), 'It cannot be known yet'] } } : {});
    }
    const neg = a.filter(v => v < 0).length;
    if (W < 32) s(6, neg ? `Bits ${W} to 31 are copies of the sign bit. ${neg} number${neg === 1 ? ' is' : 's are'} negative, so each count is ${neg} and ${neg} % 3 = ${neg % 3}. ${neg % 3 === 1 ? 'All these bits are set' : 'None of these bits is set'}: ans = ${ans}.` : `Bits ${W} to 31 are 0 in every number here. Each count is 0, so nothing more is set and ans stays ${ans}.`, show(-1), [['b', 31], ['count', neg], ['ans', ans]]);
    s(8, `All 32 positions are done. The single value is ${ans}.`, show(-1), [['ans', ans]], { end: true });
    F.res = ans; return F;
  },
});

DSA.problem({
  num: 190,
  ask: 'Take a 32-bit unsigned number and return the number whose bits are in the opposite order. The lowest bit becomes the highest, the second lowest becomes the second highest, and so on.',
  signals: ['The answer is built from single bits of the input.', 'The width is fixed at 32 bits, so zeros at the front count too.'],
  hints: ['To reverse a string you can read it from one end and write it from the other. How do you read one bit of a number?', 'The lowest bit is the easiest one to read. If you push each bit you read into the low end of the result, earlier bits move up.', 'Repeat 32 times: shift the result left by one, add the lowest bit of n, then shift n right by one. Read the result as unsigned.'],
  idea: 'Each round takes the lowest bit of n and puts it at the bottom of the result, after the result has moved up by one. The first bit taken is pushed up 31 times, so it ends at the top. The last bit taken is not pushed at all. That is the reversed order.',
  steps: ['Start res at 0.', 'Repeat 32 times:', 'Shift res left by one and put the lowest bit of n into the free place.', 'Shift n right by one, unsigned.', 'Return res as an unsigned number.'],
  cx: 'O(32) time, which is O(1). O(1) space.',
  traps: ['Stopping when n becomes 0. The bits already in res have not reached their final places; the loop must run 32 times.', 'Returning res directly in JavaScript. Bit operators give signed 32-bit values, so a set top bit shows as a negative number; use >>> 0.', 'Using >> on n. For a value with the top bit set it copies the sign bit in. Use >>>.'],
  follow: 'If the function is called many times: reverse each of the 256 byte values once, store them in a table, and build the answer from four lookups. Another way swaps halves, then quarters, with masks.',
  fn: 'reverseBits',
  code: [
    'function reverseBits(n) {',
    '  let res = 0;',
    '  for (let i = 0; i < 32; i++) {',
    '    res = (res << 1) | (n & 1);    // make room, then drop in the lowest bit of n',
    '    n >>>= 1;                      // the next bit of n moves to the bottom',
    '  }',
    '  return res >>> 0;                // read the 32 bits as an unsigned number',
    '}',
  ],
  call: (f, d) => f(d.n),
  presets: [{ n: 11 }, { n: 43261596 }, { n: 4294967293 }],
  gen: () => ({ n: rnd(3) === 0 ? rnd(256) : rnd(2) ? Math.floor(Math.random() * 4294967296) : (1 << rnd(31)) + rnd(16) }),
  tests: [[{ n: 0 }, 0], [{ n: 1 }, 2147483648], [{ n: 43261596 }, 964176192], [{ n: 4294967293 }, 3221225471], [{ n: 2147483648 }, 1], [{ n: 4294967295 }, 4294967295]],
  brute: d => parseInt(d.n.toString(2).padStart(32, '0').split('').reverse().join(''), 2),
  run(d) {
    let n = d.n, res = 0; const F = [], s = rec(F), rh = ['bits 31–24', 'bits 23–16', 'bits 15–8', 'bits 7–0'];
    const grid = (label, v, cls) => { const bt = bits32(v); return G(label, [0, 1, 2, 3].map(r => bt.slice(r * 8, r * 8 + 8).map((ch, k) => ({ v: ch, c: cls(31 - (r * 8 + k)) || '' }))), { rh }); };
    // taken = how many bits have been moved into res. They are its lowest `taken` bits.
    const show = (taken, hotN, hotR) => [grid('n', n, p => (p === 0 && hotN ? 'on' : '')), grid('res', res, p => (p === 0 && hotR ? 'hit' : p < taken ? 'sel' : ''))];
    const low4 = v => bits32(v).slice(-4).join('');
    s(2, `res starts at 0. The lowest bit of n is in the last cell. The loop will move all 32 bits of ${d.n} into res, lowest bit first.`, show(0, true, false), [['n', n], ['res', res]]);
    let zeroSaid = false;
    for (let i = 0; i < 32; i++) {
      const bit = n & 1, before = low4(res);
      res = (res << 1) | bit;
      const after = low4(res), ask = i === 0 ? { ask: { q: `The lowest bit of n is ${bit}. Where does it go?`, right: 'Into the lowest place of res', wrong: ['Into the highest place of res', 'Into the highest place of n'] } } : i < 4 ? { ask: { q: `res ends in ${before}. The lowest bit of n is ${bit}. What does res end in after this step?`, right: after, wrong: others(after, [bit + before.slice(0, 3), before, before.slice(1) + (1 - bit), '1111', '0000']) } } : {};
      if (i < 3) s(4, `i = ${i}: res moves one place left, and the lowest bit of n, a ${bit}, drops into the free place. res now ends in ${after}.`, show(i + 1, true, true), [['i', i], ['n', n], ['res', res]], ask);
      n >>>= 1;
      const zero = n === 0 && !zeroSaid && i < 31; if (zero) zeroSaid = true;
      s(5, (i < 3 ? `Shift n right by one. The bit just used is gone and the next one, a ${n & 1}, is now the lowest.` : `i = ${i}: res moved left and took the ${bit} from n. Then n moved right. The first bit taken is now at bit ${i} of res.`) + (zero ? ` n is 0 now, but ${31 - i} more round${31 - i === 1 ? '' : 's'} must push the bits in res up to their final places.` : i === 31 ? ' That was round 32.' : ''), show(i + 1, i < 31, i >= 3), [['i', i], ['n', n], ['res', res]], i < 3 ? {} : ask);
    }
    const u = res >>> 0;
    s(7, res < 0 ? `The top bit of res is 1, so JavaScript shows it as ${res}. >>> 0 reads the same 32 bits as unsigned: ${u}.` : `All 32 bits are placed. Read as unsigned, the answer is ${u}.`, [grid('input', d.n, () => 'pre'), grid('answer', u, () => 'hit')], [['res', u]], { end: true });
    F.res = u; return F;
  },
});
})();
