// Dynamic programming, part 2: take it or skip it, knapsack tables, and the longest increasing subsequence.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/dp-2.js
(() => {
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : ['Nothing changes']; };
const sum = a => a.reduce((x, y) => x + y, 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 322, anim: 'coin',
  ask: 'You have coin values and may use each value as often as you like. Return the fewest coins that add up to the amount exactly, or −1 if no mix of coins can do it.',
  signals: ['You pick items with unlimited copies to hit an exact total, and want the fewest items.', 'Taking the biggest coin first can fail, so greedy is not safe.'],
  hints: ['Look at the last coin of a best answer. What is left of the amount when you take it away?', 'The rest is a smaller amount, and it must also be made with the fewest coins. So solve every amount from 1 up.', 'Let dp[s] be the fewest coins for amount s. For each s, try every coin c that fits and keep the smallest dp[s − c] + 1.'],
  idea: 'Any best answer for s ends with some coin c. The coins before it must be a best answer for s − c, or you could improve the whole. Trying every coin as the last one covers all cases, so the smallest result is the true best.',
  steps: ['Make dp with amount + 1 places, all Infinity. Set dp[0] = 0.', 'For s from 1 to amount, look at each coin c that is not larger than s.', 'If dp[s − c] + 1 is smaller than dp[s], store it in dp[s].', 'Return dp[amount], or −1 if it is still Infinity.'],
  cx: 'O(amount × number of coins) time, O(amount) space.',
  traps: ['Greedy with the largest coin first. For coins 1, 3, 4 and amount 6 it gives three coins, but 3 + 3 is two.', 'Filling dp with 0 or −1 in place of Infinity. Then "no way yet" looks like a real answer and the minimum is wrong.', 'Returning Infinity when the amount cannot be made. The answer must be −1.'],
  follow: 'Coin Change II (518) counts the ways. There the coin loop goes outside, so that the same set of coins is not counted in two orders.',
});
DSA.problem({
  num: 300, anim: 'lis',
  ask: 'Return the length of the longest strictly increasing subsequence of an array. A subsequence keeps the original order but may skip values.',
  signals: ['The words "longest increasing subsequence", or a chain where each item must be bigger than the one before.', 'They ask for better than O(n²), which points at binary search.'],
  hints: ['Suppose you have two increasing subsequences of the same length. Which one is easier to extend later?', 'The one that ends in the smaller value. So for each length, only the smallest possible last value matters.', 'Keep tails, where tails[k] is the smallest last value for length k + 1. For each x, binary search the first tail that is not below x and put x there.'],
  idea: 'tails[k] holds the smallest value that can end an increasing subsequence of length k + 1. A smaller end can only help later values. The list stays sorted, so binary search finds the place of each value, and its size is the longest length found.',
  steps: ['Start with an empty list called tails.', 'For each value x, binary search for the first index lo where tails[lo] is not smaller than x.', 'Write x at tails[lo]. If lo is the size of tails, this makes the list one longer.', 'Return the size of tails.'],
  cx: 'O(n log n) time, O(n) space.',
  traps: ['Thinking tails is the answer subsequence. Only its length is right; the values may come from different subsequences.', 'Searching for the first tail larger than x. Equal values then extend the list, which is wrong for strictly increasing.', 'Comparing x with the last tail only, and dropping x when it is not larger. In 1, 5, 2, 3 the 2 must replace the 5, or the 3 cannot extend the list.'],
  follow: 'The O(n²) version keeps len[i], the best length ending at index i. Know it too: 673 counts the longest ones and needs that table.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 746,
  ask: 'Each stair has a cost that you pay when you step on it. From a stair you climb one or two stairs. You may start on stair 0 or stair 1. Return the smallest total cost to get past the last stair.',
  signals: ['At each position you choose between two short moves, and you want the cheapest total.', 'The best cost at one place depends only on the two places just before it.'],
  hints: ['From which stairs can you arrive at stair i in one move?', 'Only from stair i − 1 or stair i − 2. You pay the cost of the stair you leave, so compare those two totals.', 'Keep the cheapest cost to reach the last two stairs. For each next stair, take the smaller of "one below plus its cost" and "two below plus its cost".'],
  idea: 'Every way to reach stair i comes from stair i − 1 or stair i − 2. If the cheapest costs for those two are known, the cheapest for i is the smaller of the two totals. Stairs 0 and 1 are free starts, so the chain has a base.',
  steps: ['Let prev2 and prev1 be the cheapest cost to stand on the two stairs below. Both start at 0.', 'For i from 2 to n, compute prev1 + cost[i − 1] and prev2 + cost[i − 2].', 'The smaller one is the cheapest cost to reach i.', 'Shift: prev2 takes prev1, and prev1 takes the new value.', 'After i = n, prev1 is the answer. Position n is the top.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Stopping at the last stair. The top is one place after the last index, so the loop must reach i = n.', 'Paying for the stair you land on and also for the stair you leave. Pay once, on leaving.', 'Greedy: always stepping to the cheaper next stair. A cheap stair now can force an expensive one later.'],
  follow: 'House Robber (198) is the same shape with max in place of min: take this house plus the best two back, or skip it.',
  fn: 'minCostClimbingStairs',
  code: [
    'function minCostClimbingStairs(cost) {',
    '  let prev2 = 0, prev1 = 0;      // cheapest cost to stand on stairs i - 2 and i - 1',
    '  for (let i = 2; i <= cost.length; i++) {',
    '    const oneStep = prev1 + cost[i - 1];    // leave stair i - 1',
    '    const twoSteps = prev2 + cost[i - 2];   // leave stair i - 2 and skip one',
    '    prev2 = prev1;',
    '    prev1 = Math.min(oneStep, twoSteps);',
    '  }',
    '  return prev1;',
    '}',
  ],
  call: (f, d) => f(d.cost),
  presets: [{ cost: [10, 15, 20] }, { cost: [1, 100, 1, 1, 1, 100, 1, 1, 100, 1] }, { cost: [5, 2, 8, 3] }],
  gen: () => ({ cost: R(2 + Math.floor(Math.random() * 7), 0, 9) }),
  tests: [[{ cost: [10, 15, 20] }, 15], [{ cost: [1, 100, 1, 1, 1, 100, 1, 1, 100, 1] }, 6], [{ cost: [7, 3] }, 3], [{ cost: [0, 0, 0] }, 0], [{ cost: [5, 2, 8, 3] }, 5]],
  brute: d => { const c = d.cost, go = i => (i >= c.length ? 0 : c[i] + Math.min(go(i + 1), go(i + 2))); return Math.min(go(0), go(1)); },
  run(d) {
    const c = d.cost, n = c.length, F = [], s = rec(F), reach = new Array(n + 1).fill('');
    let prev2 = 0, prev1 = 0; reach[0] = 0; if (n >= 1) reach[1] = 0;
    const show = (i, from) => (n ? [B('cost of each stair', c, { cls: k => (k === from ? 'on' : k === i - 1 || k === i - 2 ? 'sel' : '') })] : []).concat([A(`cheapest cost to reach each position (${n} = the top)`, reach, { cls: k => (k === i ? 'on' : k === i - 1 || k === i - 2 ? 'sel' : reach[k] !== '' ? 'pre' : ''), ptrs: i >= 0 && i <= n ? [{ n: i === n ? 'top' : 'i', i, c: 'p1' }] : [] })]);
    s(2, 'You may start on stair 0 or stair 1 for free. So the cheapest cost to stand on each of them is 0.', show(-9, -1), [['prev2', 0], ['prev1', 0]]);
    for (let i = 2; i <= n; i++) {
      const oneStep = prev1 + c[i - 1], twoSteps = prev2 + c[i - 2], name = i === n ? 'the top' : 'stair ' + i;
      s(4, `Reach ${name} from stair ${i - 1}: standing there costs ${prev1}, leaving it costs ${c[i - 1]}. Total ${oneStep}.`, show(i, i - 1), [['i', i], ['prev2', prev2], ['prev1', prev1], ['oneStep', oneStep]]);
      s(5, `Or from stair ${i - 2}: standing there costs ${prev2}, leaving it costs ${c[i - 2]}. Total ${twoSteps}.`, show(i, i - 2), [['i', i], ['prev2', prev2], ['prev1', prev1], ['oneStep', oneStep], ['twoSteps', twoSteps]]);
      const best = Math.min(oneStep, twoSteps), via = oneStep <= twoSteps ? i - 1 : i - 2;
      prev2 = prev1; prev1 = best; reach[i] = best;
      s(7, `${oneStep === twoSteps ? `Both ways cost ${best}` : `${best} is the smaller total`}, so the cheapest cost to reach ${name} is ${best}. prev2 and prev1 move up one stair.`, show(i, via), [['i', i], ['prev2', prev2], ['prev1', prev1]],
        { ask: { q: `One step costs ${oneStep} in total, two steps cost ${twoSteps}. What is the cheapest cost to reach ${name}?`, right: String(best), wrong: others(best, [Math.max(oneStep, twoSteps), oneStep + twoSteps, best + 1, best + 2]) } });
    }
    s(9, `The top is position ${n}, one past the last stair. The cheapest total cost is ${prev1}.`, show(n, -1), [['answer', prev1]], { end: true });
    F.res = prev1; return F;
  },
});

DSA.problem({
  num: 416,
  ask: 'Decide whether an array of positive whole numbers can be split into two groups with the same sum. Every number goes into exactly one group.',
  signals: ['Each number is used once or not at all, and a chosen group must hit an exact sum.', 'The target is half of the total, and the sums are small enough for a table.'],
  hints: ['If the two groups have the same sum, what must each sum be? What if the total is odd?', 'Each group adds up to half of the total. So the question is only: can some of the numbers add up to exactly that half?', 'Keep a true or false table over the sums 0 to half. For each number x, walk s from half down to x and mark s if s − x is marked.'],
  idea: 'One group reaching half of the total leaves the other half for the rest. dp[s] says whether some of the numbers seen so far add up to s. A new number x makes s reachable when s − x was reachable without x.',
  steps: ['Add up all numbers. If the total is odd, return false.', 'Set half = total / 2. Make dp with half + 1 places, all false, and set dp[0] = true.', 'For each number x, walk s from half down to x.', 'If dp[s − x] is true, set dp[s] to true.', 'Return dp[half].'],
  cx: 'O(n × half) time, O(half) space. n is the count of numbers and half is total / 2.',
  traps: ['Walking s upwards. Then dp[s − x] may already include x, and the same number is used twice.', 'Forgetting the odd total check. An odd total divided by 2 is not a whole index.', 'Sorting and taking numbers greedily. It fails on cases such as 3, 3, 3, 4, 5.'],
  follow: 'They may ask for a faster way in practice. Keep the reachable sums as bits of one big number: for each x, do bits |= bits << x.',
  fn: 'canPartition',
  code: [
    'function canPartition(nums) {',
    '  const total = nums.reduce((a, b) => a + b, 0);',
    '  if (total % 2 === 1) return false;         // an odd total has no equal halves',
    '  const half = total / 2;',
    '  const dp = new Array(half + 1).fill(false);   // dp[s]: some numbers so far add up to s',
    '  dp[0] = true;                              // taking nothing gives sum 0',
    '  for (const x of nums) {',
    '    for (let s = half; s >= x; s--) {        // downwards: x is used at most once',
    '      if (dp[s - x]) dp[s] = true;',
    '    }',
    '  }',
    '  return dp[half];',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 5, 11, 5] }, { nums: [1, 2, 3, 5] }, { nums: [3, 3, 3, 4, 5] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 6), 1, 6) }),
  tests: [[{ nums: [1, 5, 11, 5] }, true], [{ nums: [1, 2, 3, 5] }, false], [{ nums: [1] }, false], [{ nums: [2, 2] }, true], [{ nums: [1, 2, 5] }, false], [{ nums: [3, 3, 3, 4, 5] }, true], [{ nums: [1, 1] }, true], [{ nums: [2, 2, 3, 5] }, false]],
  brute: d => { const a = d.nums, total = sum(a); for (let m = 0; m < (1 << a.length); m++) { let t = 0; for (let k = 0; k < a.length; k++) if (m & (1 << k)) t += a[k]; if (t * 2 === total) return true; } return false; },
  run(d) {
    const a = d.nums, F = [], s = rec(F), total = sum(a);
    const numsP = xi => A('nums', a, { cls: k => (k === xi ? 'on' : k < xi ? 'pre' : '') });
    s(2, `Add up all the numbers: total = ${total}.`, [numsP(-1)], [['total', total]]);
    if (total % 2 === 1) {
      s(3, `${total} is odd. Two groups of whole numbers with the same sum would give an even total, so the answer is false.`, [numsP(-1)], [['total', total], ['answer', false]], { end: true });
      F.res = false; return F;
    }
    const half = total / 2, dp = new Array(half + 1).fill(false); dp[0] = true;
    const show = (xi, cur, from) => [numsP(xi), A('dp[s]: can some numbers so far add up to s? (T = yes)', dp.map(v => (v ? 'T' : '·')), { cls: k => (k === cur ? 'on' : k === from ? 'sel' : dp[k] ? 'hit' : ''), ptrs: cur >= 0 ? [{ n: 's', i: cur, c: 'p1' }].concat(from !== cur ? [{ n: 's−x', i: from, c: 'p2' }] : []) : [] })];
    s(4, `${total} is even, so each group must add up to half = ${half}. The task is now: can some numbers add up to ${half}?`, [numsP(-1)], [['total', total], ['half', half]]);
    s(6, 'dp[0] is true: taking no number gives sum 0. Every other sum is false for now.', show(-1, -1, -1), [['half', half]]);
    a.forEach((x, xi) => {
      s(7, x > half ? `Take x = ${x}. It is larger than half = ${half}, so it fits no sum and the inner loop does not run.` : `Take x = ${x}. Walk s from ${half} down to ${x}. Steps where dp[s − x] is false change nothing and are not shown, except the first.`, show(xi, -1, -1), [['x', x], ['half', half]]);
      for (let t = half; t >= x; t--) {
        const can = dp[t - x], was = dp[t];
        if (!can && t !== half) continue;
        if (can) dp[t] = true;
        const note = can ? (was ? `dp[${t - x}] is true, so ${t - x} + ${x} = ${t} is reachable. dp[${t}] was already true.` : `dp[${t - x}] is true, so ${t - x} + ${x} = ${t} is reachable. Set dp[${t}] to true.`) : `dp[${t - x}] is false: no group of earlier numbers adds up to ${t - x}, so ${x} cannot complete ${t}. dp[${t}] stays ${was ? 'true' : 'false'}.`;
        s(9, note, show(xi, t, t - x), [['x', x], ['s', t], ['s − x', t - x]], t === half ? { ask: { q: `x = ${x} and s = ${half}. Can x complete the sum ${half}? Look at dp[${half - x}].`, right: can ? `Yes, dp[${half - x}] is true` : `No, dp[${half - x}] is false`, wrong: [can ? `No, dp[${half - x}] is false` : `Yes, dp[${half - x}] is true`] } } : null);
      }
    });
    s(12, dp[half] ? `dp[${half}] is true. Some numbers add up to ${half}, and the rest add up to ${half} too. Answer: true.` : `dp[${half}] is false. No group of numbers adds up to ${half}. Answer: false.`, show(a.length, half, half), [['half', half], ['answer', dp[half]]], { end: true });
    F.res = dp[half]; return F;
  },
});

DSA.problem({
  num: 494,
  ask: 'Put a plus or a minus sign in front of every number of an array, then add everything up. Count the ways to choose the signs so that the result equals the target.',
  signals: ['Every number gets one of two roles, and you count the ways to hit an exact total.', 'The numbers and their sum are small, so a table over sums is possible.'],
  hints: ['Call the sum of the numbers that get a plus P. What is the sum of the numbers that get a minus?', 'It is total − P. So P − (total − P) must equal the target, which fixes P as half of total + target.', 'Count the subsets that add up to that P. Use a table of counts over sums and walk each number from the top sum downwards.'],
  idea: 'Choosing the signs is the same as choosing which numbers get a plus. Their sum P must be (total + target) / 2. So the answer is the count of subsets with sum P, which is a knapsack count.',
  steps: ['Add up all numbers to get total.', 'If the target is out of reach or total + target is odd, return 0.', 'Set need = (total + target) / 2. Make dp with need + 1 zeros and set dp[0] = 1.', 'For each number x, walk s from need down to x and add dp[s − x] to dp[s].', 'Return dp[need].'],
  cx: 'O(n × need) time, O(need) space. need is at most the total of the numbers.',
  traps: ['Skipping the checks. A target outside −total to total, or an odd total + target, has zero ways.', 'Walking s upwards, which uses the same number more than once.', 'Skipping zeros, or stopping the inner loop before s reaches x. A zero must double every count, because +0 and −0 are two different ways.'],
  follow: 'The direct way tries both signs with recursion and a memo on index and sum so far. It is easier to explain but its table is larger.',
  fn: 'findTargetSumWays',
  code: [
    'function findTargetSumWays(nums, target) {',
    '  const total = nums.reduce((a, b) => a + b, 0);',
    '  if (Math.abs(target) > total || (total + target) % 2 !== 0) return 0;',
    '  const need = (total + target) / 2;        // sum of the numbers that get a plus',
    '  const dp = new Array(need + 1).fill(0);   // dp[s]: ways to pick numbers adding up to s',
    '  dp[0] = 1;                                // one way to reach 0: pick nothing',
    '  for (const x of nums) {',
    '    for (let s = need; s >= x; s--) dp[s] += dp[s - x];   // downwards: x used once',
    '  }',
    '  return dp[need];',
    '}',
  ],
  call: (f, d) => f(d.nums, d.target),
  presets: [{ nums: [1, 1, 1, 1, 1], target: 3 }, { nums: [2, 1, 3, 2], target: 2 }, { nums: [1, 2], target: 4 }],
  gen: () => { const nums = R(1 + Math.floor(Math.random() * 6), 0, 5), t = sum(nums); return { nums, target: Math.floor(Math.random() * (2 * t + 3)) - t - 1 }; },
  tests: [[{ nums: [1, 1, 1, 1, 1], target: 3 }, 5], [{ nums: [1], target: 1 }, 1], [{ nums: [1], target: 2 }, 0], [{ nums: [0, 0, 1], target: 1 }, 4], [{ nums: [2, 1, 3, 2], target: 2 }, 3], [{ nums: [1, 2], target: -3 }, 1], [{ nums: [1, 2], target: 2 }, 0], [{ nums: [0], target: 0 }, 2]],
  brute: d => { const a = d.nums, go = (i, acc) => (i === a.length ? (acc === d.target ? 1 : 0) : go(i + 1, acc + a[i]) + go(i + 1, acc - a[i])); return go(0, 0); },
  run(d) {
    const a = d.nums, target = d.target, F = [], s = rec(F), total = sum(a);
    const numsP = xi => A('nums', a, { cls: k => (k === xi ? 'on' : k < xi ? 'pre' : '') });
    s(2, `Add up all the numbers: total = ${total}. The target is ${target}.`, [numsP(-1)], [['total', total], ['target', target]]);
    if (Math.abs(target) > total || (total + target) % 2 !== 0) {
      s(3, Math.abs(target) > total ? `Even with the best signs the result stays between ${-total} and ${total}. The target ${target} is outside, so there are 0 ways.` : `total + target = ${total + target} is odd, so it has no whole half. No choice of signs gives ${target}. Answer: 0.`, [numsP(-1)], [['total', total], ['target', target], ['answer', 0]], { end: true });
      F.res = 0; return F;
    }
    const need = (total + target) / 2, dp = new Array(need + 1).fill(0); dp[0] = 1;
    const show = (xi, cur, from) => [numsP(xi), A('dp[s]: ways to pick numbers so far that add up to s', dp, { cls: k => (k === cur ? 'on' : k === from ? 'sel' : dp[k] ? 'hit' : ''), ptrs: cur >= 0 ? [{ n: 's', i: cur, c: 'p1' }].concat(from !== cur ? [{ n: 's−x', i: from, c: 'p2' }] : []) : [] })];
    s(4, `Let P be the sum of the plus numbers. Then P − (${total} − P) = ${target}, so P = (${total} ${target < 0 ? '−' : '+'} ${Math.abs(target)}) / 2 = ${need}. Count the subsets that add up to ${need}.`, [numsP(-1)], [['total', total], ['target', target], ['need', need]]);
    s(6, 'dp[0] = 1: there is one way to reach sum 0, which is to pick nothing.', show(-1, -1, -1), [['need', need]]);
    a.forEach((x, xi) => {
      s(7, x > need ? `Take x = ${x}. It is larger than need = ${need}, so it can only get a minus. The inner loop does not run.` : `Take x = ${x}. Walk s from ${need} down to ${x}. Steps that add 0 are not shown, except the first.`, show(xi, -1, -1), [['x', x], ['need', need]]);
      for (let t = need; t >= x; t--) {
        const add = dp[t - x], was = dp[t];
        if (!add && t !== need) continue;
        dp[t] += add;
        const note = x === 0 ? `x is 0, so s − x is s itself. dp[${t}] doubles from ${was} to ${dp[t]}: a zero can get a plus or a minus.` : add ? `${plural(add, 'way')} already ${add === 1 ? 'reaches' : 'reach'} ${t - x}. Adding this ${x} to each gives sum ${t}. dp[${t}] = ${was} + ${add} = ${dp[t]}.` : `dp[${t - x}] is 0: nothing reaches ${t - x} yet, so ${x} adds no way to reach ${t}. dp[${t}] stays ${was}.`;
        s(8, note, show(xi, t, t - x), [['x', x], ['s', t], ['s − x', t - x], ['dp[s]', dp[t]]], t === need && add ? { ask: { q: `x = ${x} and s = ${need}. dp[${need}] is ${was} and dp[${need - x}] is ${add}. What is dp[${need}] after this step?`, right: String(was + add), wrong: others(was + add, [was, add, was + add + 1, was * add, was + add + 2]) } } : null);
      }
    });
    s(10, `dp[${need}] = ${dp[need]}. There ${dp[need] === 1 ? 'is 1 way' : `are ${dp[need]} ways`} to choose plus numbers with sum ${need}, so ${plural(dp[need], 'way')} to reach the target ${target}.`, show(a.length, need, need), [['need', need], ['answer', dp[need]]], { end: true });
    F.res = dp[need]; return F;
  },
});

DSA.problem({
  num: 518,
  ask: 'You have coin values and may use each value as often as you like. Count the different sets of coins that add up to the amount. The order of the coins does not matter.',
  signals: ['Unlimited copies of each item, an exact total, and you count the ways.', 'Order does not matter: 1 + 2 and 2 + 1 are the same way.'],
  hints: ['How can you make sure that 1 + 2 and 2 + 1 are counted as one way and not two?', 'Fix an order for the coins. Finish everything about the first coin before you allow the second, and so on.', 'Let dp[s] be the ways to make s with the coins allowed so far. For each coin c, walk s upwards from c and add dp[s − c] to dp[s].'],
  idea: 'With the coin loop outside, every way is built in one fixed coin order, so it is counted once. Walking s upwards means dp[s − c] may already contain coin c. That is what lets a coin repeat.',
  steps: ['Make dp with amount + 1 zeros and set dp[0] = 1.', 'Take the coins one at a time.', 'For the coin c, walk s from c up to amount and add dp[s − c] to dp[s].', 'Return dp[amount].'],
  cx: 'O(amount × number of coins) time, O(amount) space.',
  traps: ['Putting the amount loop outside and the coin loop inside. That counts 1 + 2 and 2 + 1 as two ways.', 'Walking s downwards. Then each coin can be used only once, which is a different problem.', 'Leaving dp[0] at 0. Then every count stays 0. There is one way to make 0: take no coin.'],
  follow: 'If order does matter (Combination Sum IV, 377), swap the loops: amounts outside, coins inside.',
  fn: 'change',
  code: [
    'function change(amount, coins) {',
    '  const dp = new Array(amount + 1).fill(0);   // dp[s]: ways to make s with the coins so far',
    '  dp[0] = 1;                                  // one way to make 0: take no coin',
    '  for (const c of coins) {                    // coins outside: each set is counted once',
    '    for (let s = c; s <= amount; s++) dp[s] += dp[s - c];   // upwards: c may repeat',
    '  }',
    '  return dp[amount];',
    '}',
  ],
  call: (f, d) => f(d.amount, d.coins),
  presets: [{ amount: 5, coins: [1, 2, 5] }, { amount: 6, coins: [2, 3] }, { amount: 3, coins: [2] }],
  gen: () => ({ amount: Math.floor(Math.random() * 11), coins: [...new Set(R(1 + Math.floor(Math.random() * 3), 1, 6))] }),
  tests: [[{ amount: 5, coins: [1, 2, 5] }, 4], [{ amount: 3, coins: [2] }, 0], [{ amount: 10, coins: [10] }, 1], [{ amount: 0, coins: [7] }, 1], [{ amount: 6, coins: [2, 3] }, 2]],
  brute: d => { const go = (i, rem) => { if (rem === 0) return 1; if (i === d.coins.length) return 0; let ways = 0; for (let k = 0; k * d.coins[i] <= rem; k++) ways += go(i + 1, rem - k * d.coins[i]); return ways; }; return go(0, d.amount); },
  run(d) {
    const amount = d.amount, coins = d.coins, F = [], s = rec(F), dp = new Array(amount + 1).fill(0); dp[0] = 1;
    const show = (ci, cur, from) => [A('coins', coins, { cls: k => (k === ci ? 'on' : k < ci ? 'pre' : '') }), A('dp[s]: ways to make amount s with the coins so far', dp, { cls: k => (k === cur ? 'on' : k === from ? 'sel' : dp[k] ? 'hit' : ''), ptrs: cur >= 0 ? [{ n: 's', i: cur, c: 'p1' }, { n: 's−c', i: from, c: 'p2' }] : [] })];
    s(3, 'dp[0] = 1: there is one way to make amount 0, which is to take no coin. Every other amount has 0 ways so far.', show(-1, -1, -1), [['amount', amount]]);
    coins.forEach((c, ci) => {
      const used = ci ? `${ci === 1 ? 'coin' : 'coins'} ${coins.slice(0, ci).join(', ')}` : 'no coins';
      s(4, c > amount ? `Allow coin ${c}. It is larger than the amount ${amount}, so the inner loop does not run.` : `Allow coin ${c}. Until now dp counted ways with ${used}. Walk s from ${c} up to ${amount}. Steps that add 0 are not shown, except the last.`, show(ci, -1, -1), [['c', c], ['amount', amount]]);
      for (let t = c; t <= amount; t++) {
        const add = dp[t - c], was = dp[t];
        if (!add && t !== amount) continue;
        dp[t] += add;
        const again = t - c >= c && add > 0 ? ` dp[${t - c}] was already updated with coin ${c}, so ${c} can repeat.` : '';
        const note = add ? `Put one coin ${c} on top of each way to make ${t - c}: ${plural(add, 'new way')} to make ${t}. dp[${t}] = ${was} + ${add} = ${dp[t]}.${again}` : `dp[${t - c}] is 0: ${t - c} cannot be made, so coin ${c} adds no way to make ${t}. dp[${t}] stays ${was}.`;
        s(5, note, show(ci, t, t - c), [['c', c], ['s', t], ['s − c', t - c], ['dp[s]', dp[t]]], t === amount ? { ask: { q: `Coin ${c} and s = ${amount}. dp[${amount}] is ${was} and dp[${amount - c}] is ${add}. What is dp[${amount}] after this step?`, right: String(was + add), wrong: others(was + add, [was, add, was + add + 1, was * add, was + add + 2]) } } : null);
      }
    });
    s(7, `dp[${amount}] = ${dp[amount]}. There ${dp[amount] === 1 ? 'is 1 set' : `are ${dp[amount]} sets`} of coins that add up to ${amount}.`, show(coins.length, amount, amount), [['answer', dp[amount]]], { end: true });
    F.res = dp[amount]; return F;
  },
});

DSA.problem({
  num: 673,
  ask: 'Count how many strictly increasing subsequences of an array have the longest possible length. Two subsequences are different when they use different positions, even if the values are equal.',
  signals: ['It is the longest increasing subsequence question, but it asks "how many" and not "how long".', 'A count must travel together with a best value.'],
  hints: ['For the plain length question you keep, for each index, the best length ending there. What else must you keep to count them?', 'Keep a second number per index: how many increasing subsequences of that best length end there.', 'For each i, look at every earlier j with a smaller value. A longer length replaces the count with the count of j. An equal length adds the count of j.'],
  idea: 'Every longest subsequence ending at i comes from a longest one ending at some earlier, smaller j, plus nums[i]. So the count at i is the sum of the counts of all such j that give the best length. Adding the counts of all indexes with the best length gives the answer.',
  steps: ['Give every index len = 1 and cnt = 1: the value alone.', 'For each i, look at every j before i with nums[j] < nums[i].', 'If len[j] + 1 is larger than len[i], set len[i] to it and copy cnt[j] into cnt[i].', 'If len[j] + 1 equals len[i], add cnt[j] to cnt[i].', 'After the j loop, compare len[i] with best: a larger one restarts the answer at cnt[i], an equal one adds cnt[i].'],
  cx: 'O(n²) time, O(n) space.',
  traps: ['Adding cnt[j] when a longer length is found. A longer length makes the old count useless: replace it.', 'Adding 1 in place of cnt[j]. Many subsequences can end at j, and each one extends to i.', 'Returning the count of only one index. Several indexes can end a longest subsequence.', 'Using <= in the comparison of values. Equal values are not strictly increasing.'],
  follow: 'An O(n log n) answer exists with a segment tree or a Fenwick tree over the values that stores a length and count pair. Say the O(n²) one first.',
  fn: 'findNumberOfLIS',
  code: [
    'function findNumberOfLIS(nums) {',
    '  const n = nums.length;',
    '  const len = new Array(n).fill(1);   // len[i]: longest increasing subsequence ending at i',
    '  const cnt = new Array(n).fill(1);   // cnt[i]: how many of that length end at i',
    '  let best = 0, ans = 0;',
    '  for (let i = 0; i < n; i++) {',
    '    for (let j = 0; j < i; j++) {',
    '      if (nums[j] >= nums[i]) continue;      // nums[i] cannot follow nums[j]',
    '      if (len[j] + 1 > len[i]) {             // longer: start the count again',
    '        len[i] = len[j] + 1;',
    '        cnt[i] = cnt[j];',
    '      } else if (len[j] + 1 === len[i]) {    // same length: more ways',
    '        cnt[i] += cnt[j];',
    '      }',
    '    }',
    '    if (len[i] > best) { best = len[i]; ans = cnt[i]; }',
    '    else if (len[i] === best) ans += cnt[i];',
    '  }',
    '  return ans;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [1, 3, 5, 4, 7] }, { nums: [2, 2, 2] }, { nums: [1, 2, 4, 3, 5, 4] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 7), 1, 6) }),
  tests: [[{ nums: [1, 3, 5, 4, 7] }, 2], [{ nums: [2, 2, 2, 2, 2] }, 5], [{ nums: [4] }, 1], [{ nums: [] }, 0], [{ nums: [1, 2, 4, 3, 5, 4] }, 3], [{ nums: [3, 2, 1] }, 3], [{ nums: [1, 1, 2, 2] }, 4]],
  brute: d => { const a = d.nums, byLen = {}; let top = 0; for (let m = 1; m < (1 << a.length); m++) { let last = -Infinity, size = 0, ok = true; for (let k = 0; k < a.length && ok; k++) if (m & (1 << k)) { if (a[k] <= last) ok = false; last = a[k]; size++; } if (!ok) continue; byLen[size] = (byLen[size] || 0) + 1; top = Math.max(top, size); } return top ? byLen[top] : 0; },
  run(d) {
    const a = d.nums, n = a.length, F = [], s = rec(F), len = new Array(n).fill(1), cnt = new Array(n).fill(1); let best = 0, ans = 0;
    const show = (i, j) => (n ? [A('nums', a, { cls: k => (k === i ? 'on' : k === j ? 'r2' : ''), ptrs: (i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : []).concat(j >= 0 ? [{ n: 'j', i: j, c: 'p2' }] : []) }), A('len[k]: longest increasing subsequence ending at k', len, { cls: k => (k === i ? 'on' : k === j ? 'r2' : best && len[k] === best && k < i ? 'hit' : '') }), A('cnt[k]: how many of that length end at k', cnt, { cls: k => (k === i ? 'on' : k === j ? 'r2' : best && len[k] === best && k < i ? 'hit' : '') })] : [L('nums', ['empty'])]);
    const vars = (i, j) => [['i', i]].concat(j >= 0 ? [['j', j]] : [], [['best', best], ['ans', ans]]);
    s(5, n ? 'Every value alone is an increasing subsequence of length 1. So each index starts with len = 1 and cnt = 1.' : 'The array is empty. best and ans start at 0.', show(-1, -1), [['best', 0], ['ans', 0]]);
    for (let i = 0; i < n; i++) {
      s(6, i ? `i = ${i}, value ${a[i]}. Look at every earlier index j. Can ${a[i]} follow nums[j]?` : `i = 0, value ${a[0]}. No index comes before it, so len[0] = 1 and cnt[0] = 1 stay.`, show(i, -1), vars(i, -1));
      for (let j = 0; j < i; j++) {
        if (a[j] >= a[i]) { s(8, `nums[${j}] = ${a[j]} is not smaller than nums[${i}] = ${a[i]}. ${a[i]} cannot follow it, so skip j = ${j}.`, show(i, j), vars(i, j)); continue; }
        const cand = len[j] + 1, old = len[i], oldCnt = cnt[i];
        const opts = ['Longer: len[i] grows, cnt[i] = cnt[j]', 'Same length: cnt[i] += cnt[j]', 'Shorter: nothing changes'], which = cand > old ? 0 : cand === old ? 1 : 2;
        const ask = { ask: { q: `nums[${j}] = ${a[j]} < nums[${i}] = ${a[i]}. Going through j gives length ${cand}. len[${i}] is ${old} now. What happens?`, right: opts[which], wrong: opts.filter((_, k) => k !== which) } };
        if (cand > old) {
          len[i] = cand; cnt[i] = cnt[j];
          s(11, `${a[j]} < ${a[i]}. Through j = ${j} the length is ${len[j]} + 1 = ${cand}, longer than ${old}. So len[${i}] = ${cand}, and the count starts again: cnt[${i}] = cnt[${j}] = ${cnt[j]}.`, show(i, j), vars(i, j), old > 1 || which ? ask : null);
        } else if (cand === old) {
          cnt[i] += cnt[j];
          s(13, `${a[j]} < ${a[i]}. Through j = ${j} the length is ${cand}, the same as len[${i}]. These are more ways: cnt[${i}] = ${oldCnt} + ${cnt[j]} = ${cnt[i]}.`, show(i, j), vars(i, j), old > 1 || which ? ask : null);
        } else {
          s(12, `${a[j]} < ${a[i]}, but through j = ${j} the length is only ${cand}. len[${i}] is already ${old}, so nothing changes.`, show(i, j), vars(i, j), old > 1 || which ? ask : null);
        }
      }
      if (len[i] > best) {
        best = len[i]; ans = cnt[i];
        s(16, `len[${i}] = ${len[i]} is a new longest length. best = ${best}, and the answer starts again at cnt[${i}] = ${ans}.`, show(i, -1), vars(i, -1));
      } else if (len[i] === best) {
        ans += cnt[i];
        s(17, `len[${i}] = ${len[i]} equals best. Add its ${plural(cnt[i], 'subsequence')}: ans = ${ans - cnt[i]} + ${cnt[i]} = ${ans}.`, show(i, -1), vars(i, -1));
      } else {
        s(17, `len[${i}] = ${len[i]} is shorter than best = ${best}. ans stays ${ans}.`, show(i, -1), vars(i, -1));
      }
    }
    s(19, n ? `The longest length is ${best}, and ${plural(ans, 'increasing subsequence')} of that length ${ans === 1 ? 'exists' : 'exist'}. Answer: ${ans}.` : 'No values, so there is no subsequence. Answer: 0.', show(n, -1), [['best', best], ['answer', ans]], { end: true });
    F.res = ans; return F;
  },
});
})();
