// Bit manipulation and math, part 1: XOR, removing the lowest 1 bit, bit DP, fast power, exact slopes, digits.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/math-1.js
(() => {
// x as a list of binary digits, w digits wide.
const bin = (x, w) => (x >>> 0).toString(2).padStart(w, '0').slice(-w).split('');
const heads = w => Array.from({ length: w }, (_, k) => String(2 ** (w - 1 - k)));
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list, spare) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : [String(spare)]; };

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 136, anim: 'xor',
  ask: 'Every value in an array appears exactly twice, except one value that appears once. Find that one value. Use O(n) time and O(1) extra space.',
  signals: ['Everything comes in pairs except one item.', 'A set or a map would solve it, but they ask for constant extra space.'],
  hints: ['A set works: add a value the first time and remove it the second time. Which single number could do the same job?', 'You need an operation where using the same value twice undoes itself. The order of the values must not matter.', 'XOR does that. Start with 0 and XOR every value into it. Pairs cancel, and the single value is what remains.'],
  idea: 'XOR of a value with itself is 0, and XOR with 0 changes nothing. The order does not matter either. So the two copies of every pair cancel, wherever they stand, and only the single value is left.',
  steps: ['Set acc = 0.', 'For each value x, set acc = acc ^ x.', 'Return acc.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Sorting first and comparing neighbours works, but it costs O(n log n). That misses the point of the question.', 'Using the sum trick with a set, 2 × sum of set − sum of array, needs O(n) space.', 'XOR only works when every other value appears an even number of times.'],
  follow: 'Single Number II: every other value appears three times. Count each bit position modulo 3. The bits with a remainder of 1 form the answer.',
});
DSA.problem({
  num: 191, anim: 'pop',
  ask: 'Return how many 1 bits a positive whole number has when it is written in binary.',
  signals: ['The question is about the binary digits of one number.', 'You want to visit only the 1 bits, not all 32 positions.'],
  hints: ['Checking all 32 positions works. Could a loop run only once for each 1 bit instead?', 'Subtract 1 from the number and look at both in binary. The lowest 1 bit and all zeros below it are flipped.', 'AND the number with itself minus 1. That removes the lowest 1 bit. Count how many times you can do it before the number is 0.'],
  idea: 'Subtracting 1 turns the lowest 1 bit into 0 and the zeros below it into ones. Everything above stays the same. So the AND of both keeps the upper part and clears exactly that one bit. Each round removes one 1 bit.',
  steps: ['Set count = 0.', 'While x is not 0: set x = x & (x − 1) and add 1 to count.', 'Return count.'],
  cx: 'O(number of 1 bits) time, at most 32 rounds. O(1) space.',
  traps: ['Using x % 2 and x / 2 without Math.floor: the number becomes a fraction and the loop goes wrong.', 'In JavaScript, bit operators turn a value above 2³¹ − 1 into a negative number. This loop still ends. A loop that shifts with >> never ends for a negative number, so shift with >>> there.'],
  follow: 'Power of Two uses the same trick: x is a power of two exactly when x > 0 and x & (x − 1) is 0. A power of two has a single 1 bit.',
});
DSA.problem({
  num: 338, anim: 'cbits',
  ask: 'Given n, return a list of n + 1 numbers. The number at index i is how many 1 bits i has in binary, for every i from 0 to n.',
  signals: ['The same count is asked for every number from 0 to n.', 'A smaller number, whose answer is already known, is hidden inside each number.'],
  hints: ['Counting the bits of each number alone costs O(n log n). Can the answer for a smaller number help?', 'Remove the last binary digit of i. You get a smaller number, and you already know its answer.', 'The answer for i is the answer for i shifted right by one, plus the last bit of i. Fill the list from 1 up to n.'],
  idea: 'Shifting i right by one drops its last bit and keeps all the others. So i has the same 1 bits as that smaller number, plus its own last bit. The smaller number was filled earlier, so each entry costs one step.',
  steps: ['Start the list with r[0] = 0.', 'For i from 1 to n: r[i] = r[i >> 1] + (i & 1).', 'Return the list.'],
  cx: 'O(n) time, O(n) space for the answer.',
  traps: ['Writing r[i >> 1] + i & 1 without brackets. Plus binds tighter than &, so the result is wrong.', 'Starting the loop at 0: r[0] must be set first, because 0 >> 1 is 0 itself.'],
  follow: 'A second formula removes the lowest 1 bit: r[i] = r[i & (i − 1)] + 1. It is the same idea as problem 191, used as a table.',
});
DSA.problem({
  num: 50, anim: 'fpow',
  ask: 'Compute x raised to the power n. x is a decimal number and n is a whole number that can be negative or very large.',
  signals: ['The exponent can be about two billion, so multiplying n times is too slow.', 'A power can be split: x to the 10 is x to the 5, squared.'],
  hints: ['Multiplying x by itself n times is O(n). How can one multiplication double the exponent you have reached?', 'Squaring does it: x, x², x⁴, x⁸. Any n is a sum of such powers of two, given by its binary digits.', 'Keep a result of 1. While n > 0: if n is odd, multiply the result by x. Then square x and halve n. For a negative n, start with 1 / x.'],
  idea: 'The binary digits of n say which of x, x², x⁴, x⁸ and so on to multiply together. Squaring gives the next of these in one step. So the work is one or two multiplications for each binary digit of n.',
  steps: ['If n is negative, replace x by 1 / x and n by −n.', 'Set result = 1.', 'While n > 0: if the lowest bit of n is 1, multiply result by x.', 'Square x and halve n, rounding down.', 'Return result.'],
  cx: 'O(log n) time, O(1) space.',
  traps: ['Forgetting the negative exponent. x to the −n is 1 / x to the n.', 'Using n >> 1 to halve: n = 2³¹ after the sign change does not fit in 32 bits. Math.floor(n / 2) is safe.', 'Looping n times. With n near two billion that is far too slow.'],
  follow: 'They may ask for powers modulo m. Take the remainder after every multiplication. In JavaScript use BigInt when the products pass 2⁵³.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 268,
  ask: 'An array holds n different numbers taken from 0 to n. Exactly one number of that range is not in the array. Return it. Aim for O(n) time and O(1) extra space.',
  signals: ['The values come from a known range, 0 to n, and one of them is absent.', 'The indexes 0 to n − 1 are a free second copy of almost the whole range.'],
  hints: ['Write down the full range 0 to n next to the array. Which numbers appear in both lists?', 'Every number except the missing one appears twice: once in the range and once in the array. You know a way to cancel pairs.', 'XOR all indexes 0 to n − 1, the number n and all values together. Every pair cancels. The result is the missing number.'],
  idea: 'Put the range 0 to n and the array into one bag. Each number that is present appears twice in the bag and cancels under XOR. The missing number appears once, from the range only, so it is what stays.',
  steps: ['Start acc at n, because the loop reaches the indexes 0 to n − 1 only.', 'For each index i, XOR both i and nums[i] into acc.', 'Return acc.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Starting acc at 0. Then the number n from the range is never put in, and the answer is wrong whenever n is present.', 'Sorting first costs O(n log n) and is not needed.', 'Thinking index i must cancel with nums[i]. A value cancels with its equal index, wherever that index is.'],
  follow: 'The sum version: n × (n + 1) / 2 minus the sum of the array. It is also O(n) and O(1). In languages with fixed-size integers the sum can overflow, and XOR cannot.',
  fn: 'missingNumber',
  code: [
    'function missingNumber(nums) {',
    '  let acc = nums.length;          // n itself: no index in the loop equals n',
    '  for (let i = 0; i < nums.length; i++) {',
    '    acc ^= i ^ nums[i];           // an index and an equal value cancel',
    '  }',
    '  return acc;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [3, 0, 1] }, { nums: [4, 2, 0, 5, 1] }, { nums: [0, 1] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 7), all = Array.from({ length: n + 1 }, (_, k) => k).sort(() => Math.random() - 0.5); all.pop(); return { nums: all }; },
  tests: [[{ nums: [3, 0, 1] }, 2], [{ nums: [0, 1] }, 2], [{ nums: [9, 6, 4, 2, 3, 5, 7, 0, 1] }, 8], [{ nums: [0] }, 1], [{ nums: [1] }, 0]],
  brute: d => { for (let v = 0; v <= d.nums.length; v++) if (!d.nums.includes(v)) return v; return -1; },
  run(d) {
    const a = d.nums, n = a.length, w = Math.max(3, n.toString(2).length), F = [], s = rec(F); let acc = n;
    let odd = [n];
    const flip = v => { odd = odd.includes(v) ? odd.filter(x => x !== v) : odd.concat([v]).sort((p, q) => p - q); };
    const grid = rows => G('the same step in binary', rows.map(r => bin(r[1], w).map(v => ({ v, c: v === '1' ? 'sel' : '' }))), { rh: rows.map(r => r[0]), ch: heads(w) });
    const show = (i, rows) => [A('nums', a, { cls: k => (k === i ? 'on' : k < i ? 'pre' : ''), ptrs: i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : [] }), grid(rows), L('numbers put into acc an odd number of times', odd)];
    s(2, `acc starts at n = ${n}. The loop will XOR in ${n === 1 ? 'the index 0' : n === 0 ? 'no index' : 'the indexes 0 to ' + (n - 1)}, so together they give the full range 0 to ${n}.`, show(-1, [[`acc = ${acc}`, acc]]), [['acc', acc]]);
    for (let i = 0; i < n; i++) {
      const before = acc, v = a[i], hadI = odd.includes(i), hadV = i !== v && odd.includes(v); acc ^= i ^ v; flip(i); flip(v);
      const why = i === v ? `Index ${i} and value ${v} are equal, so they cancel at once.` : `${hadI ? `Index ${i} cancels the ${i} put in earlier.` : `Index ${i} waits for an equal value.`} ${hadV ? `Value ${v} cancels the ${v} put in earlier.` : `Value ${v} waits for an equal index.`}`;
      const ask = i < 2 ? { ask: { q: `acc is ${before}. XOR it with the index ${i} and the value ${a[i]}. What is acc now?`, right: String(acc), wrong: others(acc, [before ^ i, before ^ a[i], before + i + a[i], before], acc + 1) } } : {};
      s(4, `${before} ^ ${i} ^ ${a[i]} = ${acc}. ${why}`, show(i, [[`acc = ${before}`, before], [`i = ${i}`, i], [`nums[i] = ${a[i]}`, a[i]], [`acc = ${acc}`, acc]]), [['i', i], ['nums[i]', a[i]], ['acc', acc]], ask);
    }
    s(6, `Every number from 0 to ${n} went in twice and cancelled, except ${acc}. It came from the range only, so ${acc} is missing.`, show(n, [[`acc = ${acc}`, acc]]), [['acc', acc]], { end: true });
    F.res = acc; return F;
  },
});

DSA.problem({
  num: 201,
  ask: 'Return the bitwise AND of every whole number from left to right, both ends included. The range can hold billions of numbers, so you cannot AND them one at a time.',
  signals: ['An AND over a whole range of numbers that follow each other.', 'A bit survives only if no number in the range has a 0 there.'],
  hints: ['A bit of the answer is 1 only if it is 1 in every number of the range. Which bits change most often as you count up?', 'The low bits change all the time. If right is above left, the range holds right and right − 1. What does their AND look like?', 'Their AND is right without its lowest 1 bit. Keep removing the lowest 1 bit of right while it is above left. Then return right.'],
  idea: 'When right is above left, right − 1 is in the range too. The AND of those two is right without its lowest 1 bit, and no number in between can bring that bit back. So right can be replaced by that smaller value. When right is no longer above left, it holds only bits shared by the whole range.',
  steps: ['While right is greater than left, set right = right & (right − 1).', 'Return right.'],
  cx: 'O(number of 1 bits in right) time, at most 31 rounds. O(1) space.',
  traps: ['A loop over every number in the range. It can be two billion steps.', 'Stopping only when right equals left. Right can jump below left, so the test must be right > left.', 'Thinking the answer is left & right. For 5 and 7 that gives 5, but 6 is in the range and the answer is 4.'],
  follow: 'The other well-known version shifts both numbers right until they are equal, counting the shifts, then shifts back. Both find the common binary prefix of left and right.',
  fn: 'rangeBitwiseAnd',
  code: [
    'function rangeBitwiseAnd(left, right) {',
    '  while (right > left) {',
    '    right &= right - 1;      // remove the lowest 1 bit of right',
    '  }',
    '  return right;',
    '}',
  ],
  call: (f, d) => f(d.left, d.right),
  presets: [{ left: 5, right: 7 }, { left: 26, right: 30 }, { left: 12, right: 12 }],
  gen: () => { const left = Math.floor(Math.random() * 100), right = left + (Math.random() < 0.3 ? Math.floor(Math.random() * 3) : Math.floor(Math.random() * 40)); return { left, right }; },
  tests: [[{ left: 5, right: 7 }, 4], [{ left: 0, right: 0 }, 0], [{ left: 1, right: 2147483647 }, 0], [{ left: 2147483646, right: 2147483647 }, 2147483646], [{ left: 26, right: 30 }, 24], [{ left: 8, right: 8 }, 8]],
  // Slow and independent: bit b survives only if left and right agree above b and no number in between clears it.
  brute: d => { let out = 0; for (let b = 0; b < 31; b++) { const size = 2 ** b, block = Math.floor(d.left / size); if (block === Math.floor(d.right / size) && block % 2 === 1) out += size; } return out; },
  run(d) {
    const left = d.left, w = Math.max(4, d.right.toString(2).length), F = [], s = rec(F), hist = []; let right = d.right;
    const low = v => bin(v, w).lastIndexOf('1');
    const show = (final) => { const rows = [[`left = ${left}`, left, -1]].concat(hist.map(v => [`right was ${v}`, v, low(v)]), [[`right = ${right}`, right, -1]]); return [G('left and right in binary', rows.map((r, ri) => bin(r[1], w).map((v, k) => ({ v, c: k === r[2] ? 'bad' : final && ri === rows.length - 1 && v === '1' ? 'hit' : v === '1' ? 'sel' : '' }))), { rh: rows.map(r => r[0]), ch: heads(w) })]; };
    let round = 0;
    while (true) {
      const go = right > left;
      const ask = round === 0 ? { ask: { q: `right is ${right} and left is ${left}. Does the loop body run?`, right: go ? 'Yes: right is above left' : 'No: right is not above left', wrong: [go ? 'No: right is not above left' : 'Yes: right is above left'] } } : {};
      s(2, go ? `${right} > ${left}. So ${right - 1} is in the range too, and ${right} & ${right - 1} loses the lowest 1 bit of ${right}.` : `${right} is not above ${left}, so the loop stops. No more bits need to be removed.`, show(false), [['left', left], ['right', right]], ask);
      if (!go) break;
      const before = right; hist.push(before); right &= right - 1;
      const ask2 = round < 2 ? { ask: { q: `right is ${before}, in binary ${before.toString(2)}. What is right & (right − 1)?`, right: String(right), wrong: others(right, [before - 1, before >> 1, before, left & before], right + 1) } } : {};
      s(3, `${before} & ${before - 1} = ${right}. The lowest 1 bit of ${before}, worth ${before - right}, is gone. Every bit above it stays.`, show(false), [['left', left], ['right', right]], ask2);
      round++;
    }
    s(5, `Return ${right}. ${right === 0 ? 'No bit is 1 in every number of the range.' : left === d.right ? 'The range holds one number, so nothing was removed.' : 'These bits are 1 in every number from ' + left + ' to ' + d.right + '.'}`, show(true), [['answer', right]], { end: true });
    F.res = right; return F;
  },
});

DSA.problem({
  num: 149,
  ask: 'You get a list of different points with whole-number coordinates. Return the largest number of points that lie on one straight line.',
  signals: ['Points must be grouped by the line they share.', 'Slopes must be compared exactly, so decimals are risky.', 'There are at most a few hundred points, so O(n²) pairs are allowed.'],
  hints: ['Fix one point. Two other points are on one line with it exactly when they lie in the same direction from it.', 'A direction is a slope: the step in y over the step in x. How do you store 2 over 4 and 1 over 2 as the same thing without decimals?', 'For each point, reduce the steps to every later point by their gcd and fix the sign. Count equal pairs in a map. The best count plus one is the answer for that point.'],
  idea: 'Every line through the fixed point is known by its direction alone. Dividing the two steps by their gcd gives one exact form for each direction. So points on the same line get the same key, and the map counts them without rounding errors.',
  steps: ['For each point i, start an empty map.', 'For each later point j, compute dx and dy from i to j.', 'Divide both by their gcd. If dx is negative, or dx is 0 and dy is negative, flip both signs.', 'Count the key made of dx and dy in the map and remember the largest count.', 'The best line through i has that count plus 1 points. Keep the largest over all i.'],
  cx: 'O(n² log m) time, where m is the largest coordinate, for the gcd. O(n) space for the map.',
  traps: ['Using dy / dx as a decimal key. Two different slopes can round to the same number, and a vertical line divides by zero.', 'Not fixing the sign. The steps 1, 2 and −1, −2 are the same line but give different keys.', 'Forgetting to add 1 for the fixed point itself.', 'Keeping one map for all points. A slope alone names a line only together with a fixed point.'],
  follow: 'Why is it enough to look at later points only? A line with the most points is counted in full when its first point is the fixed one. They may also ask about equal points: count them apart and add them to every line.',
  fn: 'maxPoints',
  code: [
    'function maxPoints(points) {',
    '  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));',
    '  let best = 0;',
    '  for (let i = 0; i < points.length; i++) {',
    '    const count = new Map();          // direction from point i -> points seen there',
    '    let most = 0;',
    '    for (let j = i + 1; j < points.length; j++) {',
    '      let dx = points[j][0] - points[i][0];',
    '      let dy = points[j][1] - points[i][1];',
    '      const g = gcd(Math.abs(dx), Math.abs(dy));',
    '      dx /= g; dy /= g;                 // smallest whole-number form',
    '      if (dx < 0 || (dx === 0 && dy < 0)) { dx = -dx; dy = -dy; }   // one sign per line',
    "      const key = dx + ',' + dy;",
    '      count.set(key, (count.get(key) || 0) + 1);',
    '      most = Math.max(most, count.get(key));',
    '    }',
    '    best = Math.max(best, most + 1);    // + 1 for point i itself',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.points),
  presets: [{ points: [[0, 0], [2, 1], [1, 2], [4, 2], [2, 4]] }, { points: [[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]] }, { points: [[1, 3], [1, 0], [3, 0], [1, 1], [2, 0]] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 6), seen = new Set(), points = []; while (points.length < n) { const p = R(2, 0, 4); if (!seen.has(p.join())) { seen.add(p.join()); points.push(p); } } return { points }; },
  tests: [[{ points: [[1, 1], [2, 2], [3, 3]] }, 3], [{ points: [[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]] }, 4], [{ points: [[0, 0]] }, 1], [{ points: [[0, 0], [5, -7]] }, 2], [{ points: [[2, 0], [2, 5], [2, -3], [1, 1]] }, 3], [{ points: [[0, 0], [-1, -1], [1, 1], [2, 3]] }, 3], [{ points: [[0, 0], [4, 6], [-2, -3], [2, 3], [1, 1]] }, 4]],
  // Slow and independent: take every pair, then test every point with a cross product. No slopes, no map.
  brute: d => { const p = d.points, n = p.length; let best = Math.min(n, 1); for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { let c = 0; for (let k = 0; k < n; k++) if ((p[b][0] - p[a][0]) * (p[k][1] - p[a][1]) === (p[b][1] - p[a][1]) * (p[k][0] - p[a][0])) c++; best = Math.max(best, c); } return best; },
  run(d) {
    const p = d.points, n = p.length, F = [], s = rec(F);
    const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), xr = Math.max(...xs) - x0, yr = Math.max(...ys) - y0;
    const P = k => `point ${k} (${p[k][0]}, ${p[k][1]})`;
    let best = 0, count = new Map(), keys = {}, asks = 0;
    const show = (i, j, key) => [
      GR('points (number = index)', p.map((q, k) => ({ id: k, v: k, x: xr ? 0.08 + 0.84 * (q[0] - x0) / xr : 0.5, y: yr ? 0.92 - 0.84 * (q[1] - y0) / yr : 0.5, c: k === i ? 'hit' : k === j ? 'on' : k < i ? 'pre' : key !== undefined && keys[k] === key ? 'sel' : '', lab: `(${q[0]}, ${q[1]})` })),
        Object.keys(keys).map(Number).filter(k => k !== j || key !== undefined).map(k => ({ a: i, b: k, c: key !== undefined && keys[k] === key ? 'on' : '' })).concat(j >= 0 && key === undefined ? [{ a: i, b: j, c: 'on' }] : [])),
      L(i >= 0 && i < n ? `count: direction from point ${i} → points seen there` : 'count', [...count].map(([k, v]) => `${k} → ${v}`)),
    ];
    s(3, `best = 0. ${n === 1 ? 'The only point takes' : `Each of the ${n} points takes`} a turn as the fixed point. Lines through it are told apart by direction.`, show(-1, -1), [['best', best]]);
    for (let i = 0; i < n; i++) {
      count = new Map(); keys = {}; let most = 0;
      s(6, `Now ${P(i)} is the fixed point. A new map counts the directions to the later points.${i === n - 1 ? ' No later point is left.' : ''}`, show(i, -1), [['i', i], ['most', most], ['best', best]]);
      for (let j = i + 1; j < n; j++) {
        let dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1]; const rx = dx, ry = dy, g = gcd(Math.abs(dx), Math.abs(dy));
        s(10, `From ${P(i)} to ${P(j)}: dx = ${dx}, dy = ${dy}. The gcd of ${Math.abs(dx)} and ${Math.abs(dy)} is ${g}.`, show(i, j), [['i', i], ['j', j], ['dx', dx], ['dy', dy], ['g', g]]);
        dx /= g; dy /= g; const flipped = dx < 0 || (dx === 0 && dy < 0);
        if (flipped) { dx = -dx + 0; dy = -dy + 0; }
        const key = dx + ',' + dy;
        const ask = (g > 1 || flipped || (i === 0 && j === 1)) && asks++ < 5 ? { ask: { q: `dx = ${rx}, dy = ${ry} and their gcd is ${g}. Which key is stored for this direction?`, right: key, wrong: others(key, [`${rx},${ry}`, `${rx / g},${ry / g}`, `${dy},${dx}`, `${-dx + 0},${-dy + 0}`], `${dx + 1},${dy}`) } } : {};
        s(13, `${g > 1 ? `Divide both by ${g}: ${rx / g} and ${ry / g}.` : 'The gcd is 1, so nothing to divide.'}${flipped ? ' Flip both signs, so that opposite steps on one line look the same.' : ''} The key is "${key}".`, show(i, j), [['dx', dx], ['dy', dy], ['key', key]], ask);
        count.set(key, (count.get(key) || 0) + 1); most = Math.max(most, count.get(key)); keys[j] = key;
        const c = count.get(key);
        s(15, `count["${key}"] = ${c}. ${c > 1 ? `Point ${j} is on one line with point ${i} and ${c - 1} earlier point${c > 2 ? 's' : ''}.` : 'This direction is new.'} most = ${most}.`, show(i, j, key), [['key', key], ['most', most], ['best', best]]);
      }
      const was = best; best = Math.max(best, most + 1);
      s(17, `The fullest line through point ${i} has ${most} + 1 = ${most + 1} point${most + 1 === 1 ? '' : 's'}, counting point ${i} itself. best ${best > was ? 'rises to' : 'stays'} ${best}.`, show(i, -1), [['i', i], ['most', most], ['best', best]]);
    }
    count = new Map(); keys = {};
    s(19, `Every point had its turn. At most ${best} point${best === 1 ? ' lies' : 's lie'} on one line.`, show(n, -1), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 7,
  ask: 'Reverse the digits of a signed 32-bit whole number and keep its sign. If the reversed number does not fit in 32 bits, return 0. Assume you cannot store anything bigger than 32 bits.',
  signals: ['A number must be taken apart digit by digit.', 'The result can leave the 32-bit range, and you must notice that before it happens.'],
  hints: ['Which digit of the number is the easiest to read with arithmetic alone?', 'The remainder after dividing by 10 is the last digit. Dividing by 10 and rounding down removes it.', 'Take digits off the end and push each onto the result: result × 10 + digit. Before each push, check that the new value will not pass the 32-bit limit.'],
  idea: 'The last digit of the input becomes the first digit of the result. Each push moves the earlier digits one place left, so they end in reverse order. The limit test is done on the value before the push, so no number above the limit is ever built.',
  steps: ['Work on the absolute value and remember the sign.', 'Take the last digit: digit = rest % 10, then rest = floor of rest / 10.', 'If rev is greater than (MAX − digit) / 10, the push would pass the limit: return 0.', 'Otherwise rev = rev × 10 + digit.', 'When rest is 0, return rev with the sign of x.'],
  cx: 'O(number of digits) time, at most 10 rounds. O(1) space.',
  traps: ['Checking the limit after the push. In a 32-bit language the value has already overflowed by then.', 'Using Math.floor on a negative number. It rounds away from zero, so work on the absolute value or use Math.trunc.', 'Turning the number into a string and back. It works, but the interviewer wants the arithmetic.', 'Zeros at the end of the input, as in 120. They vanish in the result, and that is correct.'],
  follow: 'Is one limit enough for both signs? Yes. The negative limit is one larger, but a reversed number that large would need an input outside the 32-bit range. Palindrome Number (9) uses the same loop.',
  fn: 'reverse',
  code: [
    'function reverse(x) {',
    '  const MAX = 2 ** 31 - 1;',
    '  let rest = Math.abs(x), rev = 0;',
    '  while (rest > 0) {',
    '    const digit = rest % 10;                  // read the last digit',
    '    rest = Math.floor(rest / 10);             // and remove it',
    '    if (rev > (MAX - digit) / 10) return 0;   // rev * 10 + digit would not fit',
    '    rev = rev * 10 + digit;',
    '  }',
    '  return x < 0 ? -rev : rev;',
    '}',
  ],
  call: (f, d) => f(d.x),
  presets: [{ x: 1234 }, { x: -120 }, { x: 1534236469 }],
  gen: () => { const r = Math.random(); if (r < 0.6) return { x: Math.floor(Math.random() * 20001) - 10000 }; if (r < 0.8) return { x: Math.floor(Math.random() * 4294967296) - 2147483648 }; return { x: (Math.random() < 0.5 ? -1 : 1) * (1000000000 + Math.floor(Math.random() * 1147483647)) }; },
  tests: [[{ x: 123 }, 321], [{ x: -123 }, -321], [{ x: 120 }, 21], [{ x: 0 }, 0], [{ x: 7 }, 7], [{ x: 1534236469 }, 0], [{ x: 2147483647 }, 0], [{ x: -2147483648 }, 0], [{ x: 1463847412 }, 2147483641], [{ x: -2147483412 }, -2143847412], [{ x: 1563847412 }, 0]],
  // Slow and independent: reverse the text of the number, then test the range.
  brute: d => { const v = Number(String(Math.abs(d.x)).split('').reverse().join('')) * (d.x < 0 ? -1 : 1); return v > 2147483647 || v < -2147483648 || v === 0 ? 0 : v; },
  run(d) {
    const x = d.x, MAX = 2 ** 31 - 1, F = [], s = rec(F); let rest = Math.abs(x), rev = 0, round = 0, res = null;
    const digits = v => String(v).split('').map(Number);
    const show = (takeLast, bad) => [A('rest (digits still to move)', digits(rest), { cls: k => (rest === 0 ? 'out' : takeLast && k === digits(rest).length - 1 ? 'on' : '') }), A('rev (digits moved so far)', digits(rev), { cls: k => (bad ? 'bad' : rev === 0 ? 'out' : k === digits(rev).length - 1 ? 'hit' : 'pre') })];
    s(3, x < 0 ? `x = ${x} is negative. Work on ${rest} and put the minus sign back at the end. rev starts at 0.` : `rest = ${rest} holds the digits still to move. rev starts at 0.`, show(true), [['rest', rest], ['rev', rev]]);
    while (rest > 0) {
      const from = rest, digit = rest % 10; rest = Math.floor(rest / 10);
      s(6, `The last digit of ${from} is ${digit}. Removing it leaves rest = ${rest}.`, show(false), [['digit', digit], ['rest', rest], ['rev', rev]]);
      const over = rev > (MAX - digit) / 10;
      if (round === 0) s(7, `The limit test: rev = 0 is far below ${MAX}, so the push is safe. The test can only fail when rev is near ${Math.floor(MAX / 10)}.`, show(false), [['digit', digit], ['rev', rev]]);
      if (rev >= 100000000) {
        const ask = { ask: { q: `rev is ${rev} and the digit is ${digit}. The limit is ${MAX}. Does rev × 10 + ${digit} still fit?`, right: over ? 'No: return 0' : 'Yes: push the digit', wrong: [over ? 'Yes: push the digit' : 'No: return 0'] } };
        if (over) { res = 0; s(7, `${rev} × 10 + ${digit} = ${rev * 10 + digit} is above the limit ${MAX}. The test sees this before the push, so return 0.`, show(false, true), [['digit', digit], ['rev', rev]], Object.assign({ end: true }, ask)); break; }
        s(7, `${rev} × 10 + ${digit} = ${rev * 10 + digit} is not above the limit ${MAX}. The push is safe.`, show(false), [['digit', digit], ['rev', rev]], ask);
      }
      const old = rev; rev = rev * 10 + digit;
      const ask8 = round === 1 || round === 2 ? { ask: { q: `rev is ${old} and the digit is ${digit}. What is rev after the push?`, right: String(rev), wrong: others(rev, [old + digit, Number(String(digit) + String(old)), old * 10], rev + 1) } } : {};
      s(8, `Push the digit: ${old} × 10 + ${digit} = ${rev}.${rest === 0 ? ' rest is 0, so every digit has moved.' : ''}`, show(true), [['rest', rest], ['rev', rev]], ask8);
      round++;
    }
    if (res === null) {
      res = x < 0 ? -rev : rev;
      s(10, x < 0 ? `x was negative, so the answer is −${rev}.` : x === 0 ? 'x is 0. The loop never ran, and the answer is 0.' : `x was positive, so the answer is ${rev}.`, show(false), [['answer', res]], { end: true, ask: { q: `rest is 0 and rev is ${rev}. x was ${x}. What is returned?`, right: String(res), wrong: others(res, [x, x < 0 ? rev : -rev, rev + 1], rev + 2) } });
    }
    F.res = res; return F;
  },
});
})();
