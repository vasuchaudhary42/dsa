// Prefix sums and difference arrays, part 2: prefix plus a map, remainders, range updates, left and right products.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/prefix-2.js
(() => {
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : ['None of these']; };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const people = n => (n === 1 ? '1 person' : `${n} people`);

// ---- A problem that reuses an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 560, anim: 'subk',
  ask: 'Count the continuous pieces of an array whose values add up to exactly k. The values can be negative or zero.',
  signals: ['Count subarrays with an exact sum.', 'Negative values are allowed, so a sliding window does not work.'],
  hints: ['The sum of a piece is one running total minus an earlier running total. Which two totals?', 'A piece that ends here has sum k when some earlier running total equals the current total minus k.', 'Keep a map from each running total to how often it appeared. At each value, add the count stored for total − k, then store the total.'],
  idea: 'Let p be the running total. A piece from after position j up to position i sums to p at i minus p at j. So each earlier total equal to p − k gives one valid piece ending here. The map counts them in one step.',
  steps: ['Start a map with total 0 seen once. That is the empty start of the array.', 'Add the next value to the running total p.', 'Add to count the number of times p − k was seen before.', 'Record p in the map.', 'After the last value, return count.'],
  cx: 'O(n) time, O(n) space for the map.',
  traps: ['Leaving out the starting entry 0 → 1. Then pieces that start at index 0 are never counted.', 'Recording p before the lookup. With k = 0 the piece would then match itself, and the count is too high.', 'Trying a sliding window. With negative values, a longer piece can have a smaller sum.'],
  follow: 'For the longest piece with sum k, store the first index of each total, not a count. Start that map with total 0 at index −1.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 974,
  ask: 'Count the continuous, non-empty pieces of an array whose sum can be divided by k with nothing left over. Values can be negative.',
  signals: ['Count subarrays where the sum is a multiple of k.', 'Only the remainder of a sum matters, not the sum itself.'],
  hints: ['The sum of a piece is one running total minus an earlier one. When is such a difference a multiple of k?', 'Two running totals with the same remainder after division by k differ by a multiple of k.', 'Keep a count for each remainder from 0 to k − 1. At each value, update the remainder, add its count to the answer, then raise that count.'],
  idea: 'Replace each running total by its remainder modulo k. A piece is divisible by k exactly when the totals at its two ends have the same remainder. So each earlier equal remainder gives one valid piece that ends here.',
  steps: ['Make an array count of size k, all zero. Set count[0] = 1 for the empty start.', 'For each value, add it to the remainder and bring the result back into 0 to k − 1.', 'Add count[rem] to the answer.', 'Add 1 to count[rem].', 'Return the answer.'],
  cx: 'O(n + k) time, O(k) space.',
  traps: ['In JavaScript, −2 % 5 is −2, not 3. Add k and take % k again, or −2 and 3 count as different remainders.', 'Forgetting count[0] = 1. Pieces that start at index 0 are then missed.', 'Raising count[rem] before adding it to the answer. That counts an empty piece each time.'],
  follow: 'Continuous Subarray Sum (523) asks only if one such piece of length 2 or more exists. Store the first index of each remainder and check the distance.',
  fn: 'subarraysDivByK',
  code: [
    'function subarraysDivByK(nums, k) {',
    '  const count = new Array(k).fill(0);   // count[r]: prefixes with remainder r',
    '  count[0] = 1;                         // the empty prefix has sum 0',
    '  let rem = 0, ans = 0;',
    '  for (const x of nums) {',
    '    rem = ((rem + x) % k + k) % k;      // keep it between 0 and k - 1',
    '    ans += count[rem];                  // pair with every earlier equal remainder',
    '    count[rem]++;',
    '  }',
    '  return ans;',
    '}',
  ],
  call: (f, d) => f(d.nums, d.k),
  presets: [{ nums: [4, 5, 0, -2, -3, 1], k: 5 }, { nums: [3, 1, 2, -6, 4], k: 3 }, { nums: [5], k: 9 }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 7), -4, 6), k: 2 + Math.floor(Math.random() * 4) }),
  tests: [[{ nums: [4, 5, 0, -2, -3, 1], k: 5 }, 7], [{ nums: [5], k: 9 }, 0], [{ nums: [1, 2, 3], k: 1 }, 6], [{ nums: [-1, 2, 9], k: 2 }, 2], [{ nums: [0], k: 4 }, 1], [{ nums: [-5, 5, -5], k: 5 }, 6], [{ nums: [-1, -1, 2], k: 3 }, 1]],
  brute: d => { let c = 0; for (let i = 0; i < d.nums.length; i++) { let sum = 0; for (let j = i; j < d.nums.length; j++) { sum += d.nums[j]; if (Number.isInteger(sum / d.k)) c++; } } return c; },
  run(d) {
    const a = d.nums, k = d.k, F = [], s = rec(F), count = new Array(k).fill(0), rems = [0]; let rem = 0, ans = 0, asked = 0;
    const show = (i, match) => [
      A('nums', a, { cls: x => (x === i ? 'on' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < a.length ? [{ n: 'x', i, c: 'p1' }] : [] }),
      A('remainder of each prefix (cell 0 is the empty prefix)', rems, { cls: (x, v) => (x === rems.length - 1 && i >= 0 && i < a.length ? 'on' : match && v === rem ? 'hit' : '') }),
      A('count[r] for remainder r', count, { cls: x => (x === rem && i >= 0 && i < a.length ? 'sel' : ''), ptrs: i >= 0 && i < a.length ? [{ n: 'rem', i: rem, c: 'p2' }] : [] }),
    ];
    count[0] = 1;
    s(3, `One counter for each remainder 0 to ${k - 1}. The empty prefix has sum 0, so count[0] starts at 1.`, show(-1), [['k', k]]);
    s(4, 'rem is the remainder of the running total. ans counts the pieces found.', show(-1), [['rem', rem], ['ans', ans]]);
    for (let i = 0; i < a.length; i++) {
      const x = a[i], raw = (rem + x) % k, old = rem;
      rem = (raw + k) % k; rems.push(rem);
      s(6, `${old} + ${x < 0 ? '(' + x + ')' : x} = ${old + x}. ${raw < 0 ? `JavaScript gives ${old + x} % ${k} = ${raw}, so add ${k}: rem = ${rem}.` : `Its remainder after division by ${k} is ${rem}.`}`, show(i), [['x', x], ['rem', rem], ['ans', ans]]);
      const add = count[rem]; ans += add;
      s(7, add ? `${add === 1 ? '1 earlier prefix has' : add + ' earlier prefixes have'} remainder ${rem}. Each one starts a piece ending here with a sum divisible by ${k}. ans = ${ans}.` : `No earlier prefix has remainder ${rem}, so no valid piece ends here. ans stays ${ans}.`, show(i, true), [['x', x], ['rem', rem], ['ans', ans]],
        asked++ < 4 ? { ask: { q: `The remainder is now ${rem}. How many valid pieces end at index ${i}?`, right: String(add), wrong: others(add, [add + 1, add + 2, i + 1, 0]) } } : {});
      count[rem]++;
      s(8, `Record this prefix: count[${rem}] = ${count[rem]}. Later prefixes with remainder ${rem} can pair with it.`, show(i), [['rem', rem], ['ans', ans]]);
    }
    s(10, ans ? `${plural(ans, 'piece')} of the array ${ans === 1 ? 'has' : 'have'} a sum divisible by ${k}. Return ${ans}.` : `No piece of the array has a sum divisible by ${k}. Return 0.`, show(a.length), [['ans', ans]], { end: true });
    F.res = ans; return F;
  },
});

DSA.problem({
  num: 1094,
  ask: 'A car with a fixed number of seats drives in one direction. Each trip gives a number of passengers, where they get in and where they get out. Return true if everyone fits at every point of the road.',
  signals: ['Many ranges each add an amount, and you read the totals once at the end.', 'The positions are small whole numbers, so an array indexed by position is possible.'],
  hints: ['The number of people in the car changes only at a few points. Which points?', 'It changes where people get in and where they get out. Write only these changes down, one per point.', 'Add the passengers at the start point and subtract them at the end point. Then walk along the road with a running sum and compare it with the capacity.'],
  idea: 'A trip adds its passengers to every point from its start up to, but not including, its end. Writing +num at the start and −num at the end records that in two steps. A running sum over these changes gives the real load at each point.',
  steps: ['Find the last drop-off point.', 'Make an array diff of zeros, one cell for each point up to that last point.', 'For each trip: add num at diff[from] and subtract num at diff[to].', 'Walk the points from 0 and keep a running sum, the load.', 'If the load is ever above capacity, return false. Otherwise return true.'],
  cx: 'O(n + m) time and O(m) space. n is the number of trips and m is the last point on the road.',
  traps: ['Subtracting at to + 1. Passengers leave at to, so that seat is free for people who get in at to.', 'Checking the load while still writing the changes. All trips must be written before the running sum means anything.', 'Making diff too short, so that the last drop-off point has no cell.'],
  follow: 'If positions can be huge, an array is too big. Sort the pick-up and drop-off events by position, drop-offs first on ties, and sweep them. That is O(n log n).',
  fn: 'carPooling',
  code: [
    'function carPooling(trips, capacity) {',
    '  let last = 0;',
    '  for (const [, , to] of trips) last = Math.max(last, to);',
    '  const diff = new Array(last + 1).fill(0);',
    '  for (const [num, from, to] of trips) {',
    '    diff[from] += num;                  // they get in here',
    '    diff[to] -= num;                    // and are gone from here on',
    '  }',
    '  let load = 0;',
    '  for (let km = 0; km <= last; km++) {',
    '    load += diff[km];                   // running sum = people in the car',
    '    if (load > capacity) return false;',
    '  }',
    '  return true;',
    '}',
  ],
  call: (f, d) => f(d.trips, d.capacity),
  presets: [{ trips: [[2, 1, 5], [3, 3, 7]], capacity: 4 }, { trips: [[2, 1, 5], [3, 5, 7], [1, 0, 3]], capacity: 3 }, { trips: [[3, 2, 7], [3, 7, 8], [5, 3, 8]], capacity: 11 }],
  gen: () => ({ trips: Array.from({ length: 1 + Math.floor(Math.random() * 4) }, () => { const from = Math.floor(Math.random() * 7); return [1 + Math.floor(Math.random() * 4), from, from + 1 + Math.floor(Math.random() * (8 - from))]; }), capacity: 3 + Math.floor(Math.random() * 6) }),
  tests: [[{ trips: [[2, 1, 5], [3, 3, 7]], capacity: 4 }, false], [{ trips: [[2, 1, 5], [3, 3, 7]], capacity: 5 }, true], [{ trips: [[2, 1, 5], [3, 5, 7]], capacity: 3 }, true], [{ trips: [[4, 0, 1]], capacity: 3 }, false], [{ trips: [[3, 0, 1]], capacity: 3 }, true], [{ trips: [[2, 0, 4], [2, 2, 6], [2, 4, 8]], capacity: 4 }, true], [{ trips: [[9, 3, 4], [1, 0, 1000]], capacity: 9 }, false], [{ trips: [[3, 2, 7], [3, 7, 9], [8, 3, 9]], capacity: 11 }, true]],
  // Slow and independent: stand at every point of the road and count who is in the car there.
  brute: d => { for (let x = 0; x <= 1000; x++) { const inCar = d.trips.filter(t => t[1] <= x && x < t[2]).reduce((sum, t) => sum + t[0], 0); if (inCar > d.capacity) return false; } return true; },
  run(d) {
    const trips = d.trips, cap = d.capacity, F = [], s = rec(F), loads = []; let last = 0, load = 0, res = true;
    for (const t of trips) last = Math.max(last, t[2]);
    let diff = null;
    const show = (cur, hl, km) => [
      TM('trips on the road', trips.map((t, x) => ({ a: t[1], b: t[2], c: x === cur ? 'on' : km !== null && t[1] <= km && km < t[2] ? 'sel' : cur >= 0 && x < cur ? 'pre' : '', lab: `${people(t[0])}, ${t[1]} → ${t[2]}` })), 0, last, km),
    ].concat(diff ? [A('diff (change in load at each point)', diff, { cls: x => (hl.includes(x) ? 'on' : km !== null && x < km ? 'pre' : ''), ptrs: km !== null ? [{ n: 'km', i: km, c: 'p1' }] : [] })] : [])
      .concat(loads.length ? [A('load at each point so far', loads, { cls: (x, v) => (v > cap ? 'bad' : x === loads.length - 1 ? 'hit' : '') })] : []);
    s(3, `The last drop-off is at point ${last}. Nothing changes after that.`, show(-1, [], null), [['last', last], ['capacity', cap]]);
    diff = new Array(last + 1).fill(0);
    s(4, `diff has one cell for each point 0 to ${last}. Each cell will hold the change in load at that point.`, show(-1, [], null), [['last', last], ['capacity', cap]]);
    trips.forEach(([num, from, to], x) => {
      diff[from] += num;
      s(6, `Trip ${x}: ${people(num)} ${num === 1 ? 'gets' : 'get'} in at point ${from}. diff[${from}] goes up by ${num} to ${diff[from]}.`, show(x, [from], null), [['num', num], ['from', from], ['to', to]]);
      diff[to] -= num;
      s(7, `They get out at point ${to}. diff[${to}] goes down by ${num} to ${diff[to]}. Two writes cover the whole trip.`, show(x, [to], null), [['num', num], ['from', from], ['to', to]],
        x === 0 ? { ask: { q: `The ${num === 1 ? 'passenger leaves' : num + ' passengers leave'} at point ${to}. Where is ${num} subtracted?`, right: `At diff[${to}]`, wrong: [`At diff[${to + 1}]`, `At every cell from ${from} to ${to}`] } } : {});
    });
    s(9, 'All trips are written. Now a running sum over diff gives the people in the car at each point.', show(trips.length, [], null), [['load', load], ['capacity', cap]]);
    let asked = 0;
    for (let km = 0; km <= last; km++) {
      const before = load; load += diff[km]; loads.push(load);
      const over = load > cap, ch = diff[km];
      const ask = ch !== 0 && asked < 4 ? { ask: { q: `Point ${km}: the load was ${before} and diff[${km}] is ${ch}. The capacity is ${cap}. What happens?`, right: over ? `Load ${load}: too many, return false` : `Load ${load}: it fits, drive on`, wrong: [over ? `Load ${load}: it fits, drive on` : `Load ${load}: too many, return false`, `Load ${before}: nothing changes`] } } : {};
      if (ask.ask) asked++;
      if (over) {
        res = false;
        s(12, `Point ${km}: load = ${before} + ${ch} = ${load}. That is more than the capacity ${cap}, so return false.`, show(trips.length, [km], km), [['km', km], ['load', load], ['capacity', cap]], Object.assign({ end: true }, ask));
        break;
      }
      s(12, `Point ${km}: load = ${before} ${ch < 0 ? '− ' + -ch : '+ ' + ch} = ${load}. ${load} is not above ${cap}, so the car is fine here.`, show(trips.length, [km], km), [['km', km], ['load', load], ['capacity', cap]], ask);
    }
    if (res) s(14, `The load never went above ${cap}. Return true.`, show(trips.length, [], null), [['load', load], ['capacity', cap]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 238,
  ask: 'For each position of an array, return the product of all the other values. Division is not allowed, and the time must be O(n).',
  signals: ['Each answer needs everything on the left and everything on the right of a position.', 'Division is not allowed, or zeros make it unsafe.'],
  hints: ['Split "all the other values" into two groups around position i. What are the two groups?', 'They are the values before i and the values after i. A running product from the left gives the first group for every i.', 'Pass one, left to right: store the product of everything before i. Pass two, right to left: multiply each cell by the product of everything after i.'],
  idea: 'The product of all values except the one at i is the product of the left part times the product of the right part. A running product gives the left part of every position in one pass. A second pass from the right gives the right part.',
  steps: ['Set left = 1. Walk left to right: write left into out[i], then multiply left by nums[i].', 'Set right = 1. Walk right to left: multiply out[i] by right, then multiply right by nums[i].', 'Return out.'],
  cx: 'O(n) time. O(1) extra space besides the answer array.',
  traps: ['Multiplying the running product by nums[i] before writing it. Then out[i] includes its own value.', 'Dividing the total product by nums[i]. This fails when a value is 0.', 'Starting the running product at 0 and not at 1. Every answer becomes 0.'],
  follow: 'If division is allowed, count the zeros. Two or more zeros: all answers are 0. One zero: only that position is non-zero. No zero: total divided by each value.',
  fn: 'productExceptSelf',
  code: [
    'function productExceptSelf(nums) {',
    '  const n = nums.length, out = new Array(n);',
    '  let left = 1;                         // product of everything before i',
    '  for (let i = 0; i < n; i++) {',
    '    out[i] = left;',
    '    left *= nums[i];',
    '  }',
    '  let right = 1;                        // product of everything after i',
    '  for (let i = n - 1; i >= 0; i--) {',
    '    out[i] *= right;',
    '    right *= nums[i];',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 2, 3, 4] }, { nums: [-1, 1, 0, -3, 3] }, { nums: [2, 5] }],
  gen: () => ({ nums: R(2 + Math.floor(Math.random() * 5), -3, 5) }),
  tests: [[{ nums: [1, 2, 3, 4] }, [24, 12, 8, 6]], [{ nums: [-1, 1, 0, -3, 3] }, [0, 0, 9, 0, 0]], [{ nums: [2, 3] }, [3, 2]], [{ nums: [0, 0] }, [0, 0]], [{ nums: [5, -2, 4] }, [-8, 20, -10]], [{ nums: [4, 0, 2] }, [0, 8, 0]], [{ nums: [-1, -1] }, [-1, -1]]],
  // The + 0 turns −0 into 0, so the printed answer never shows a minus zero.
  brute: d => d.nums.map((_, i) => d.nums.filter((_v, j) => j !== i).reduce((p, v) => p * v, 1) + 0),
  run(d) {
    const a = d.nums, n = a.length, F = [], s = rec(F), out = new Array(n).fill('·'), done = new Array(n).fill(0);
    const z = v => v + 0, mul = (lo, hi) => (lo > hi ? 'nothing' : a.slice(lo, hi + 1).map(v => (v < 0 ? `(${v})` : v)).join(' × '));
    let left = 1, right = 1;
    const show = (i, part) => [
      A('nums', a, { cls: x => (x === i ? 'on' : part === 'L' && x < i ? 'sel' : part === 'R' && x > i ? 'r2' : ''), ptrs: i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : [] }),
      A('out', out, { cls: x => (x === i && part ? 'on' : done[x] === 2 ? 'hit' : done[x] === 1 ? 'pre' : '') }),
    ];
    s(3, 'left is the product of everything before index i. Nothing is before index 0, so it starts at 1.', show(-1), [['left', left]]);
    for (let i = 0; i < n; i++) {
      out[i] = z(left); done[i] = 1;
      s(5, i === 0 ? 'Nothing is before index 0. A product of no values is 1, so out[0] = 1.' : `Before index ${i} there is ${mul(0, i - 1)}. Its product is ${z(left)}, so out[${i}] = ${z(left)}.`, show(i, 'L'), [['i', i], ['left', z(left)]],
        i >= 1 && i <= 3 ? { ask: { q: `out[${i}] gets the product of everything before index ${i}. What is written?`, right: String(z(left)), wrong: others(z(left), [z(left * a[i]), a[i], a[i - 1], z(left) + 1, z(left) - 1]) } } : {});
      const old = left; left *= a[i];
      s(6, `Take nums[${i}] into the running product: ${z(old)} × ${a[i] < 0 ? '(' + a[i] + ')' : a[i]} = ${z(left)}.${i < n - 1 ? ` It is ready for index ${i + 1}.` : ' The first pass is done.'}`, show(i), [['i', i], ['left', z(left)]]);
    }
    s(8, 'Each cell of out holds its left part. Now right is the product of everything after index i. It starts at 1.', show(-1), [['right', right]]);
    for (let i = n - 1; i >= 0; i--) {
      const before = out[i]; out[i] = z(out[i] * right); done[i] = 2;
      s(10, `${i === n - 1 ? `Nothing is after index ${i}, so right is still 1.` : `After index ${i} there is ${mul(i + 1, n - 1)}, product ${z(right)}.`} out[${i}] = ${before} × ${z(right) < 0 ? '(' + z(right) + ')' : z(right)} = ${out[i]}.`, show(i, 'R'), [['i', i], ['right', z(right)]],
        i === n - 2 || i === 0 ? { ask: { q: `out[${i}] holds ${before}, the left part. The product of everything after index ${i} is ${z(right)}. What is out[${i}] now?`, right: String(out[i]), wrong: others(out[i], [before + z(right), z(out[i] * a[i]), before, z(right), out[i] + 1]) } } : {});
      const old = right; right *= a[i];
      s(11, `Take nums[${i}] into the running product: ${z(old)} × ${a[i] < 0 ? '(' + a[i] + ')' : a[i]} = ${z(right)}.${i > 0 ? ` It is ready for index ${i - 1}.` : ''}`, show(i), [['i', i], ['right', z(right)]]);
    }
    s(13, `Every cell is its left part times its right part: [${out.join(', ')}].`, show(-1), [], { end: true });
    F.res = out.slice(); return F;
  },
});
})();
