// Stacks, part 2: the sorted (monotonic) stack for the next bigger value, both borders at once, and expressions.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/stack-2.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : ['None of these']; };
// A number of hours for a note: whole numbers stay whole, others get two decimals.
const hrs = h => (Number.isInteger(h) ? String(h) : h.toFixed(2));
const hw = h => `${hrs(h)} ${h === 1 ? 'hour' : 'hours'}`;

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 739, anim: 'ngreater',
  ask: 'You get the temperature of each day. For every day, return how many days you must wait for a warmer day. If no warmer day comes, the answer for that day is 0.',
  signals: ['For each position you need the nearest later position with a bigger value.', 'A day cannot be answered when you read it. It must wait for a later day.'],
  hints: ['Checking every later day for every day is O(n²). Which days are still waiting for an answer at any moment?', 'The waiting days always have temperatures that go down. A warm new day answers the coldest waiting days first.', 'Keep a stack of waiting indexes. While the new day is warmer than the day on top, pop that day and write its answer. Then push the new day.'],
  idea: 'A day stays on the stack only while no warmer day has come. So the values on the stack go down from bottom to top. A new day that is warmer than the top is the first warmer day for it, because every day between them was colder.',
  steps: ['Keep a stack of indexes that still wait for a warmer day.', 'For each day i: while the day on top of the stack is colder than day i, pop it. Call it j.', 'Day i is the answer for day j. The animation stores the value a[i]. This problem stores the distance i − j.', 'Push i.', 'Days left on the stack never get a warmer day. Here their answer is 0.'],
  cx: 'O(n) time, O(n) space. Each index is pushed once and popped at most once.',
  traps: ['Storing temperatures on the stack. You need indexes, because the answer is a distance between two days.', 'Popping on an equal temperature. An equal day is not warmer, so the comparison must be strict.', 'The animation fills the result with −1 and stores values. For this problem fill with 0 and store i − j.'],
  follow: 'They may ask for O(1) extra space. Walk from the right and use the answers already written to jump forward to the next warmer candidate.',
});
DSA.problem({
  num: 84, anim: 'histo',
  ask: 'Bars of width 1 stand next to each other, each with its own height. Find the area of the largest rectangle that fits inside the bars.',
  signals: ['For each bar you need the nearest lower bar on both sides.', 'The best rectangle always has the full height of its lowest bar.'],
  hints: ['Fix one bar as the lowest bar of the rectangle. How far can the rectangle grow to the left and to the right?', 'It grows until it meets a lower bar on each side. So each bar needs its nearest lower bar on the left and on the right.', 'Keep a stack of indexes with rising heights. When a lower bar arrives, pop the top. The new bar is its right border and the new top is its left border.'],
  idea: 'Every rectangle has a lowest bar, so trying each bar as the lowest one covers all rectangles. In a rising stack, the bar under the top is the nearest lower bar on its left. The bar that causes the pop is the nearest lower bar on its right. One pop gives both borders.',
  steps: ['Add a bar of height 0 at the end, so every bar gets popped.', 'Keep a stack of indexes whose heights go up.', 'For each bar i: while the top bar is at least as high as bar i, pop it.', 'Its left border is the new top of the stack, or −1 if the stack is empty.', 'Its width is i − left − 1. Compare height × width with the best area.', 'Push i.'],
  cx: 'O(n) time, O(n) space. Each bar is pushed once and popped once.',
  traps: ['Using the popped index as the left edge. The rectangle reaches back to the bar after the new top, so the width is i − left − 1.', 'Forgetting the 0 bar at the end. Bars that only rise are then never popped and never measured.', 'Reading the new top before the pop. Pop first, then look at the top.'],
  follow: 'Maximal Rectangle (85) uses this as a helper. Treat each row of the grid as the ground of a histogram and run this function on every row.',
});
DSA.problem({
  num: 150, anim: 'rpn',
  ask: 'An expression is given as a list of tokens in postfix form: each operator comes after its two numbers. Work out its value. Division drops the part after the decimal point.',
  signals: ['Each operator uses the two most recent values.', 'There are no brackets, and the order of the tokens already fixes the order of the work.'],
  hints: ['When you read an operator, which two numbers does it need? Where were they seen?', 'They are the two most recent values not yet used. A result is a new value that later operators can use.', 'Push every number on a stack. For an operator, pop two values, apply it, and push the result. The last value left is the answer.'],
  idea: 'In postfix form an operator always applies to the two newest unused values. A stack gives exactly those two. Pushing the result back makes it a normal value for the operators that follow.',
  steps: ['Make an empty stack.', 'A token that is a number is pushed.', 'For an operator, pop b first and then a.', 'Push a op b. For division, cut the result toward zero.', 'At the end the stack holds one value: the answer.'],
  cx: 'O(n) time, O(n) space.',
  traps: ['Swapping the two values. The first pop is the right side, so 4 2 − means 4 − 2.', 'Using Math.floor for division. −7 / 2 must give −3, and Math.floor gives −4. Use Math.trunc.', 'Testing for a number with the first character only. "-11" starts with a minus sign but is a number.'],
  follow: 'Basic Calculator (224) has brackets and normal order. Keep a running result and a sign, and push both on a stack at each opening bracket.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 503,
  ask: 'The array is a circle: after the last value comes the first one again. For every value, find the first bigger value met when walking forward around the circle. Use −1 if no bigger value exists.',
  signals: ['Next bigger value for every position: a stack of waiting indexes.', 'The array is circular, so the search may continue from the start.'],
  hints: ['Without the circle this is the plain next bigger value problem. What is still missing after one pass?', 'The indexes left on the stack may find their answer at the start of the array. A second walk over the same values can answer them.', 'Run the loop for 2n steps and read index k % n. Pop while the top is smaller. Push an index only during the first n steps.'],
  idea: 'Walking the array twice is the same as walking the circle once from every start. In the second walk each waiting index sees every other value, so it finds its answer if one exists. Pushing only in the first walk means each index is answered once.',
  steps: ['Fill the result with −1 and make an empty stack of indexes.', 'Loop k from 0 to 2n − 1 and set i = k % n.', 'While the value at the top index is smaller than nums[i], pop it and store nums[i] as its answer.', 'If k < n, push i.', 'Indexes still on the stack hold the largest value. They keep −1.'],
  cx: 'O(n) time, O(n) space. The loop runs 2n times, and each index is pushed once and popped at most once.',
  traps: ['Walking the array only once. An index whose bigger value stands before it in the array then keeps −1 by mistake.', 'Popping on equal values. An equal value is not bigger, so use a strict comparison.', 'Building a real array of length 2n. The index k % n does the same with no copy.'],
  follow: 'Next Greater Element I (496) asks the same for a list of queries. Run the stack once on the big array and store each answer in a map.',
  fn: 'nextGreaterElements',
  code: [
    'function nextGreaterElements(nums) {',
    '  const n = nums.length, res = new Array(n).fill(-1), st = [];   // st: waiting indexes',
    '  for (let k = 0; k < 2 * n; k++) {',
    '    const i = k % n;                       // the second round starts again at 0',
    '    while (st.length && nums[st[st.length - 1]] < nums[i]) res[st.pop()] = nums[i];',
    '    if (k < n) st.push(i);                 // each index is pushed once only',
    '  }',
    '  return res;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 2, 1] }, { nums: [3, 1, 2, 4, 2] }, { nums: [5, 4, 3, 2] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 6), 1, 9) }),
  tests: [[{ nums: [1, 2, 1] }, [2, -1, 2]], [{ nums: [1, 2, 3, 4, 3] }, [2, 3, 4, -1, 4]], [{ nums: [5] }, [-1]], [{ nums: [2, 2, 2] }, [-1, -1, -1]], [{ nums: [5, 4, 3, 2, 1] }, [-1, 5, 5, 5, 5]]],
  brute: d => d.nums.map((v, i) => { for (let step = 1; step < d.nums.length; step++) { const w = d.nums[(i + step) % d.nums.length]; if (w > v) return w; } return -1; }),
  run(d) {
    const a = d.nums, n = a.length, F = [], s = rec(F), res = new Array(n).fill(-1), st = [];
    const show = i => [A('nums (after the last value comes the first again)', a, { cls: x => (x === i ? 'on' : st.includes(x) ? 'sel' : ''), ptrs: i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : [] }), L('stack of waiting indexes (index: value)', st.map(x => `${x}: ${a[x]}`), 'stack'), A('res', res, { cls: x => (res[x] !== -1 ? 'hit' : '') })];
    s(2, 'res is −1 everywhere. The stack will hold the indexes that still wait for a bigger value.', show(-1), [['n', n]]);
    for (let k = 0; k < 2 * n; k++) {
      const i = k % n;
      s(4, k < n ? `First round: i = ${i}, value ${a[i]}.` : `Second round: k = ${k}, so i = ${k} % ${n} = ${i}. Value ${a[i]} is read again.`, show(i), [['k', k], ['i', i]]);
      let first = true, popped = 0;
      const top0 = st.length ? st[st.length - 1] : -1;
      const ask = top0 >= 0 && k < 6 ? { ask: { q: `The new value is ${a[i]}. The top of the stack is index ${top0} with value ${a[top0]}. What happens to index ${top0}?`, right: a[top0] < a[i] ? `It is popped: its answer is ${a[i]}` : 'It stays and keeps waiting', wrong: [a[top0] < a[i] ? 'It stays and keeps waiting' : `It is popped: its answer is ${a[i]}`, 'It is popped with the answer −1'] } } : {};
      while (st.length && a[st[st.length - 1]] < a[i]) {
        const j = st.pop(); res[j] = a[i]; popped++;
        s(5, `${a[j]} < ${a[i]}: index ${j} waited for a bigger value, and ${a[i]} is the first one. Pop it and set res[${j}] = ${a[i]}.`, show(i), [['k', k], ['i', i]], first ? ask : {});
        first = false;
      }
      if (k < n) { st.push(i); s(6, `${popped ? '' : top0 >= 0 ? `${a[top0]} on top is not smaller than ${a[i]}, so nothing is popped. ` : 'The stack is empty, so nothing is popped. '}k < n: push index ${i}. It now waits for a bigger value.`, show(i), [['k', k], ['i', i]], first ? ask : {}); }
      else s(6, `${popped ? '' : top0 >= 0 ? `${a[top0]} on top is not smaller than ${a[i]}, so nothing is popped. ` : 'The stack is empty. '}k = ${k} is not below n = ${n}, so index ${i} is not pushed a second time.`, show(i), [['k', k], ['i', i]], first ? ask : {});
    }
    s(8, st.length ? `${st.length === 1 ? '1 index' : st.length + ' indexes'} stayed on the stack. They hold the largest value, so no value in the circle is bigger and res keeps −1 there. Return [${res.join(', ')}].` : `Return [${res.join(', ')}].`, show(-1), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 853,
  ask: 'Cars drive on one lane toward a target. Each has a start position and a speed. A car cannot pass. It slows down behind a slower car, and they continue as one fleet. Count the fleets that arrive.',
  signals: ['Things move in one direction and cannot pass each other.', 'Each car is blocked only by cars in front of it, so the order by position matters.'],
  hints: ['Forget the meetings on the road. If a car drove alone, when would it reach the target?', 'Compare that time with the car in front. A car that would arrive earlier or at the same time gets blocked and joins.', 'Sort the cars by position, nearest to the target first. Keep a stack of fleet arrival times. Push a time only if it is larger than the top.'],
  idea: 'The car nearest the target is never blocked. A car behind it catches up exactly when its own time is not larger than the time of the fleet in front. Then it arrives with that fleet. If its time is larger, it never reaches that fleet and leads a new one.',
  steps: ['For each car, compute the hours it needs alone: the distance left divided by its speed.', 'Sort the cars by start position, nearest to the target first.', 'Keep a stack with the arrival time of each fleet.', 'A car with more hours than the top cannot catch up. Push its hours as a new fleet.', 'Any other car joins the fleet on top, so nothing is pushed.', 'The answer is the size of the stack.'],
  cx: 'O(n log n) time for the sort, O(n) space.',
  traps: ['Comparing a car with the car right in front of it. Compare with the fleet in front, which may be slower than that car.', 'Using a strict test for joining. Equal times mean they meet exactly at the target, and that counts as one fleet.', 'Rounding the hours to whole numbers. 2.5 hours and 2 hours are different fleets.'],
  follow: 'Only the top of the stack is ever read. So one variable with the slowest time so far is enough, and the extra space besides the sort drops to O(1).',
  fn: 'carFleet',
  code: [
    'function carFleet(target, position, speed) {',
    '  const cars = position.map((p, i) => [p, (target - p) / speed[i]]);   // [start, hours]',
    '  cars.sort((a, b) => b[0] - a[0]);        // nearest to the target first',
    '  const st = [];                            // arrival hour of each fleet',
    '  for (const [, hours] of cars) {',
    '    if (!st.length || hours > st[st.length - 1]) st.push(hours);   // cannot catch up',
    '  }',
    '  return st.length;',
    '}',
  ],
  call: (f, d) => f(d.target, d.position, d.speed),
  presets: [{ target: 12, position: [10, 8, 0, 5, 3], speed: [2, 4, 1, 1, 3] }, { target: 10, position: [0, 4, 2], speed: [2, 1, 3] }, { target: 10, position: [3], speed: [3] }],
  gen: () => { const target = 8 + Math.floor(Math.random() * 8), n = 1 + Math.floor(Math.random() * 5), pos = []; while (pos.length < n) { const p = Math.floor(Math.random() * target); if (!pos.includes(p)) pos.push(p); } return { target, position: pos, speed: R(n, 1, 4) }; },
  tests: [[{ target: 12, position: [10, 8, 0, 5, 3], speed: [2, 4, 1, 1, 3] }, 3], [{ target: 10, position: [3], speed: [3] }, 1], [{ target: 100, position: [0, 2, 4], speed: [4, 2, 1] }, 1], [{ target: 10, position: [6, 8], speed: [3, 2] }, 2], [{ target: 10, position: [0, 4, 2], speed: [2, 1, 3] }, 1], [{ target: 10, position: [8, 6], speed: [1, 2] }, 1]],
  // Independent: no sort, no stack and no division. A car leads a fleet when every car in front of it needs strictly less time.
  brute: d => { let fleets = 0; for (let i = 0; i < d.position.length; i++) { let leads = true; for (let j = 0; j < d.position.length; j++) if (d.position[j] > d.position[i] && (d.target - d.position[j]) * d.speed[i] >= (d.target - d.position[i]) * d.speed[j]) leads = false; if (leads) fleets++; } return fleets; },
  run(d) {
    const T = d.target, F = [], s = rec(F), st = [], fleet = [];
    const cars = d.position.map((p, i) => [p, (T - p) / d.speed[i], d.speed[i]]);
    const show = at => [G(`cars (target at ${T})`, cars.map((c, r) => [{ v: c[0], c: r === at ? 'on' : '' }, { v: c[2], c: r === at ? 'on' : '' }, { v: hrs(c[1]), c: r === at ? 'on' : '' }, { v: fleet[r] === undefined ? '' : fleet[r], c: fleet[r] === undefined ? '' : 'hit' }]), { ch: ['start', 'speed', 'hours alone', 'fleet'] }), L('stack: arrival hour of each fleet', st.map(hrs), 'stack')];
    s(2, cars.length ? `Hours alone = (target − start) / speed. The first car in the input needs (${T} − ${cars[0][0]}) / ${cars[0][2]} = ${hw(cars[0][1])}.` : 'There are no cars.', show(-1), [['target', T]]);
    cars.sort((x, y) => y[0] - x[0]);
    s(3, 'Sort by start, nearest to the target first. Each car can only be blocked by cars above it in the table.', show(-1), [['target', T]]);
    s(4, 'The stack is empty. It will hold one arrival hour per fleet.', show(-1), [['fleets', 0]]);
    cars.forEach((c, r) => {
      const hours = c[1], top = st.length ? st[st.length - 1] : null, lead = top === null || hours > top;
      const ask = top !== null && r <= 4 ? { ask: { q: `The car at ${c[0]} needs ${hw(hours)} alone. The fleet in front arrives after ${hw(top)}. What happens?`, right: lead ? 'It never catches up: a new fleet' : 'It catches up and joins that fleet', wrong: [lead ? 'It catches up and joins that fleet' : 'It never catches up: a new fleet', 'It passes the fleet in front'] } } : {};
      if (lead) { st.push(hours); fleet[r] = st.length; s(6, top === null ? `The car at ${c[0]} is nearest to the target, so nothing blocks it. Push ${hrs(hours)}: fleet 1.` : `The car at ${c[0]} needs ${hw(hours)}, more than ${hrs(top)}. It cannot catch the fleet in front. Push ${hrs(hours)}: fleet ${st.length}.`, show(r), [['hours', hrs(hours)], ['fleets', st.length]], ask); }
      else { fleet[r] = st.length; s(6, `The car at ${c[0]} needs ${hw(hours)}, not more than ${hrs(top)}. It catches fleet ${st.length} and arrives with it after ${hw(top)}. Nothing is pushed.`, show(r), [['hours', hrs(hours)], ['fleets', st.length]], ask); }
    });
    s(8, `The stack holds ${plural(st.length, 'arrival hour')}, so ${st.length === 1 ? '1 fleet arrives' : st.length + ' fleets arrive'}.`, show(-1), [['fleets', st.length]], { end: true });
    F.res = st.length; return F;
  },
});

DSA.problem({
  num: 901,
  ask: 'Build a class that receives one stock price per day. For each new price, return its span: the number of days in a row, ending today, with a price not above today’s price.',
  signals: ['Values arrive one at a time and each needs an answer at once.', 'The span ends at the nearest earlier day with a bigger price.'],
  hints: ['The span stops at the last earlier day with a higher price. Which earlier days can still be that day for a future price?', 'A day with a price not above today’s can never stop a later span, because today stops it first. Such days can be thrown away.', 'Keep a stack of pairs: a price and its span. Pop every pair with a price not above the new price and add its span. Then push the new pair.'],
  idea: 'A popped day lies inside the span of the new day, and so do all days that the popped day had covered. So its stored span can be added whole. The prices left on the stack go down, and the top is always the nearest earlier higher price.',
  steps: ['Keep a stack of pairs: price and span. The prices go down from bottom to top.', 'For a new price, start with span = 1 for today.', 'While the top price is not above the new price, pop it and add its span.', 'Push the new price with its span.', 'Return the span.'],
  cx: 'O(1) amortised time for each call: every price is pushed once and popped at most once. O(n) space.',
  traps: ['Popping only smaller prices. An equal price belongs to the span, so the test must pop equal prices too.', 'Storing only prices. Without the stored span, the days already popped are lost and the count is too small.', 'Starting span at 0. Today always counts.'],
  follow: 'You can store indexes in place of spans: the span is today’s index minus the index on top after the pops. Both versions are O(1) amortised.',
  fn: 'StockSpanner',
  code: [
    'class StockSpanner {',
    '  constructor() {',
    '    this.st = [];                  // pairs [price, span]; prices go down toward the top',
    '  }',
    '  next(price) {',
    '    let span = 1;                  // today counts',
    '    while (this.st.length && this.st[this.st.length - 1][0] <= price) {',
    '      span += this.st.pop()[1];    // take over all days that price covered',
    '    }',
    '    this.st.push([price, span]);',
    '    return span;',
    '  }',
    '}',
  ],
  call: (C, d) => DSA.ops(C, d),
  presets: [
    { init: [], ops: [['next', 100], ['next', 80], ['next', 60], ['next', 70], ['next', 60], ['next', 75], ['next', 85]] },
    { init: [], ops: [['next', 3], ['next', 3], ['next', 5], ['next', 2], ['next', 5]] },
    { init: [], ops: [['next', 9], ['next', 7], ['next', 4]] },
  ],
  gen: () => ({ init: [], ops: R(1 + Math.floor(Math.random() * 7), 1, 9).map(p => ['next', p]) }),
  tests: [
    [{ init: [], ops: [['next', 100], ['next', 80], ['next', 60], ['next', 70], ['next', 60], ['next', 75], ['next', 85]] }, [1, 1, 1, 2, 1, 4, 6]],
    [{ init: [], ops: [['next', 5]] }, [1]],
    [{ init: [], ops: [['next', 3], ['next', 3], ['next', 3]] }, [1, 2, 3]],
    [{ init: [], ops: [['next', 1], ['next', 2], ['next', 3], ['next', 1]] }, [1, 2, 3, 1]],
  ],
  // Independent: keep every price and count backward from today.
  brute: d => { const seen = []; return d.ops.map(op => { seen.push(op[1]); let count = 0; for (let j = seen.length - 1; j >= 0 && seen[j] <= op[1]; j--) count++; return count; }); },
  run(d) {
    const prices = d.ops.map(op => op[1]), F = [], s = rec(F), st = [], out = [];
    const show = (day, span) => [B('prices, one call to next for each day', prices, { cls: x => (x === day ? 'on' : x < day && x > day - span ? 'sel' : x < day || day < 0 ? 'pre' : ''), ptrs: day >= 0 && day < prices.length ? [{ n: 'today', i: day, c: 'p1' }] : [] }), L('stack (price × span)', st.map(p => `${p[0]} × ${p[1]}`), 'stack'), L('returned spans', out)];
    s(3, 'The constructor makes an empty stack. It will hold pairs of a price and its span.', show(prices.length ? 0 : -1, 0).slice(1), []);
    prices.forEach((price, day) => {
      let span = 1, first = true;
      s(6, `next(${price}): today always counts, so span = 1.`, show(day, span), [['price', price], ['span', span]]);
      const top0 = st.length ? st[st.length - 1] : null;
      const ask = top0 && day <= 5 ? { ask: { q: `The new price is ${price}. The top of the stack is price ${top0[0]} with span ${top0[1]}. What happens?`, right: top0[0] <= price ? `Pop it and add ${top0[1]} to span` : 'It stays: the span stops here', wrong: others(top0[0] <= price ? `Pop it and add ${top0[1]} to span` : 'It stays: the span stops here', ['It stays: the span stops here', `Pop it and add ${top0[1]} to span`, 'Pop it and add 1 to span', 'Pop it and add nothing']) } } : {};
      while (st.length && st[st.length - 1][0] <= price) {
        const p = st.pop(); span += p[1];
        s(8, `${p[0]} is not above ${price}. Pop it and take over the ${plural(p[1], 'day')} it covered: span = ${span}.`, show(day, span), [['price', price], ['span', span]], first ? ask : {});
        first = false;
      }
      const stop = st.length ? `${st[st.length - 1][0]} on top is above ${price}, so the span stops there.` : 'The stack is empty: no earlier price is higher.';
      st.push([price, span]);
      s(10, `${stop} Push ${price} with span ${span}.`, show(day, span), [['price', price], ['span', span]], first ? ask : {});
      out.push(span);
      s(11, `Return ${span}: ${span === 1 ? 'only today has' : 'the last ' + span + ' days have'} a price not above ${price}.`, show(day, span), [['price', price], ['span', span]]);
    });
    s(11, `All calls are done. The returned spans are [${out.join(', ')}].`, show(-1, 0), [], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 907,
  ask: 'Take every contiguous subarray of an array and write down its smallest value. Return the sum of all these smallest values, modulo 1,000,000,007.',
  signals: ['A sum over all subarrays, where listing them is O(n²).', 'Each value is the minimum of a block that ends at the nearest smaller value on each side.'],
  hints: ['Turn the question around. Do not ask for the minimum of each subarray. Ask in how many subarrays each value is the minimum.', 'A value is the minimum while the subarray does not reach a smaller value on either side. So it needs a left border and a right border.', 'Keep a stack of indexes with rising values. A popped index has its right border at i and its left border at the new top. Add value × left choices × right choices.'],
  idea: 'Every subarray has one minimum, so counting per value covers each subarray once. A subarray with minimum at mid may start anywhere after the left border and end anywhere before the right border. With equal values, one side stops at an equal value and the other does not, so no subarray is counted twice.',
  steps: ['Keep a stack of indexes whose values go up.', 'Loop i from 0 to n. At i = n use a value below all others, so every index gets popped.', 'While the top value is not below the current value, pop it. Call it mid.', 'The new top is the left border, or −1 if the stack is empty. The right border is i.', 'Add arr[mid] × (mid − left) × (i − mid) to the total, modulo 1e9 + 7.', 'Push i.'],
  cx: 'O(n) time, O(n) space. Each index is pushed once and popped once.',
  traps: ['Using strict tests on both sides or loose tests on both sides. With equal values, subarrays are then missed or counted twice.', 'Counting the width only. The number of subarrays is left choices times right choices, not their sum.', 'Taking the modulo only at the end. In languages with fixed-size integers the total overflows long before that.'],
  follow: 'Sum of Subarray Ranges (2104) is the sum of maximums minus the sum of minimums. Run this twice, once with the comparisons turned around.',
  fn: 'sumSubarrayMins',
  code: [
    'function sumSubarrayMins(arr) {',
    '  const MOD = 1e9 + 7, n = arr.length, st = [];       // st: indexes, values going up',
    '  let total = 0;',
    '  for (let i = 0; i <= n; i++) {',
    '    const cur = i < n ? arr[i] : -Infinity;            // the last round empties the stack',
    '    while (st.length && arr[st[st.length - 1]] >= cur) {',
    '      const mid = st.pop();                             // i is its right border',
    '      const left = st.length ? st[st.length - 1] : -1;  // the new top is its left border',
    '      total = (total + arr[mid] * (mid - left) * (i - mid)) % MOD;',
    '    }',
    '    st.push(i);',
    '  }',
    '  return total;',
    '}',
  ],
  call: (f, d) => f(d.arr),
  presets: [{ arr: [3, 1, 2, 4] }, { arr: [2, 2, 1, 2] }, { arr: [1, 2, 3] }],
  gen: () => ({ arr: R(1 + Math.floor(Math.random() * 6), 1, 9) }),
  tests: [[{ arr: [3, 1, 2, 4] }, 17], [{ arr: [11, 81, 94, 43, 3] }, 444], [{ arr: [7] }, 7], [{ arr: [2, 2] }, 6], [{ arr: [1, 1, 1] }, 6], [{ arr: [30000, 29999, 29998, 29997] }, 299980],
    // Values above the real limit, so that a two-value input already needs the modulo: 3,000,000,000 % 1,000,000,007.
    [{ arr: [1000000000, 1000000000] }, 999999986], [{ arr: [1, 3, 1] }, 8]],
  brute: d => { let total = 0n; for (let i = 0; i < d.arr.length; i++) for (let j = i; j < d.arr.length; j++) total += BigInt(Math.min(...d.arr.slice(i, j + 1))); return Number(total % 1000000007n); },
  run(d) {
    const a = d.arr, n = a.length, MOD = 1e9 + 7, F = [], s = rec(F), st = [], parts = []; let total = 0, asked = 0, first = true;
    const show = (i, mid, left) => [A('arr', a, { cls: x => (x === mid ? 'on' : mid >= 0 && x > left && x < i ? 'sel' : st.includes(x) ? 'r2' : ''), ptrs: i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : [] }), L('stack (index: value)', st.map(x => (x < n ? `${x}: ${a[x]}` : `${x}: end`)), 'stack'), L('added to total (value × subarrays)', parts)];
    s(3, 'The stack will hold indexes whose values go up. An index is popped when both of its borders are known.', show(-1, -1, -1), [['total', total]]);
    for (let i = 0; i <= n; i++) {
      const cur = i < n ? a[i] : -Infinity;
      s(5, i < n ? `cur = arr[${i}] = ${cur}.` : `i = ${n} is past the end. cur is below every value, so everything left on the stack gets popped.`, show(i, -1, -1), [['i', i], ['cur', i < n ? cur : '−∞'], ['total', total]]);
      while (st.length && a[st[st.length - 1]] >= cur) {
        const mid = st.pop(), left = st.length ? st[st.length - 1] : -1, lc = mid - left, rc = i - mid, cnt = lc * rc;
        const ask = asked < 3 && (cnt > 1 || first) ? { ask: { q: `Index ${mid} (value ${a[mid]}) is popped. A subarray with this minimum can start in ${plural(lc, 'place')} and end in ${plural(rc, 'place')}. How many subarrays is that?`, right: String(cnt), wrong: others(cnt, [lc + rc, i - left - 1, cnt + 1, cnt + 2]) } } : {};
        if (ask.ask) asked++; first = false;
        total = (total + a[mid] * lc * rc) % MOD; parts.push(`${a[mid]} × ${cnt}`);
        s(9, `Pop index ${mid}, value ${a[mid]}. Left border ${left === -1 ? '−1 (none)' : left}, right border ${i}: it is the minimum of ${lc} × ${rc} = ${plural(cnt, 'subarray')} inside the marked cells. Add ${a[mid]} × ${cnt} = ${a[mid] * cnt}. total = ${total}.`, show(i, mid, left), [['i', i], ['mid', mid], ['left', left], ['total', total]], ask);
      }
      st.push(i);
      s(11, i < n ? `Push index ${i}. The values on the stack still go up.` : `Push ${n} as the code does. The loop ends now, so it is never read.`, show(i, -1, -1), [['i', i], ['total', total]]);
    }
    s(13, `Every value was counted once for each subarray where it is the minimum. The sum is ${total}.`, [A('arr', a, { cls: () => 'pre' }), L('added to total (value × subarrays)', parts)], [['total', total]], { end: true });
    F.res = total; return F;
  },
});
})();
