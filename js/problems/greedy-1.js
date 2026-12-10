// Greedy, part 1. Rules are in .claude/skills/dsa-course/SKILL.md.
// Check with: node tools/check.js --file js/problems/greedy-1.js
(() => {
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const copies = n => `${n} ${n === 1 ? 'copy' : 'copies'}`;

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 55, anim: 'jump',
  ask: 'Each value of an array is the longest jump you may take from that index. You start at index 0. Say whether you can get to the last index.',
  signals: ['Each position gives a maximum step, and you may take any shorter step too.', 'They ask only "can you get there", not how.'],
  hints: ['If you can stand on index 5, can you also stand on every index before it?', 'Yes, because shorter jumps are allowed. So one number is enough: the furthest index you can get to so far.', 'Walk left to right. If i is beyond reach, return false. Otherwise raise reach to i + a[i] when that is larger.'],
  idea: 'The indexes you can stand on always form one block from 0 to reach, because any shorter jump is allowed. So reach alone describes everything. An index beyond reach can never be entered, and nothing after it either.',
  steps: ['Set reach = 0.', 'For each index i: if i > reach, return false.', 'Otherwise set reach to the larger of reach and i + a[i].', 'If the loop ends, return true.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Following only the longest jump from each index. A shorter jump may land on a better index.', 'Updating reach before checking i > reach. Then a stuck index still pushes reach forward.', 'A zero is not always a wall. It only stops you when reach ends exactly on it.'],
  follow: 'They may ask for the DP version first: mark each index as good if it can get to a good index. That is O(n²); say why one number replaces the table.',
});
DSA.problem({
  num: 134, anim: 'gas',
  ask: 'Gas stations stand on a circle. Station i gives gas[i] and the drive to the next station costs cost[i]. Find the station where you can start with an empty tank and drive the full circle, or return −1.',
  signals: ['A circular route with a gain and a cost at every stop.', 'Trying every start is O(n²), and they want one pass.'],
  hints: ['Look at one number per station: what you gain there minus what the next drive costs. What must the sum of all of them be?', 'Suppose you start at s and the tank first goes below zero at station i. Could a start between s and i do better?', 'Keep tank and total. When tank goes below zero at i, set start = i + 1 and tank = 0. Return start if total is not negative, otherwise −1.'],
  idea: 'Starting at s, you arrive at every station before the failure with a tank of zero or more. A later start arrives there with exactly zero, so it fails at the same place. All those starts are ruled out together. If the total gain is not negative, the last start left must work.',
  steps: ['Set total = 0, tank = 0 and start = 0.', 'At each station add gas[i] − cost[i] to both total and tank.', 'If tank is below zero, set start = i + 1 and tank = 0.', 'Return −1 if total is below zero, otherwise start.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Forgetting the total. Without it you return a start even when no start works.', 'Restarting at i instead of i + 1. Station i is where the tank failed, so it is ruled out too.', 'Resetting total together with tank. total must cover the whole circle.'],
  follow: 'Why is one pass enough without driving the wrap-around part? The part before start has a gain of total minus the gain after start, and the tank after start covers it when total ≥ 0.',
});
DSA.problem({
  num: 455, anim: 'cookies',
  ask: 'Each child has a greed number and each cookie has a size. A child is happy with one cookie whose size is at least the greed number. Return the largest number of happy children.',
  signals: ['Two lists must be matched one to one, and a match needs "big enough".', 'Only the count of matches matters, not which pairs.'],
  hints: ['Which child is the easiest to make happy? Which cookie should that child get?', 'Give the least greedy child the smallest cookie that is big enough. A bigger cookie would be wasted there.', 'Sort both lists. Walk the cookies from small to large. Each time a cookie is big enough for the current child, move to the next child.'],
  idea: 'This is the swap-in proof. Take any best answer where the least greedy child holds a bigger cookie than needed. Swap in the smallest cookie that fits. That child is still happy and the bigger cookie is free for someone else, so the answer is not worse.',
  steps: ['Sort the greed numbers and the cookie sizes.', 'Keep i, the next child to make happy.', 'For each cookie from small to large: if it is big enough for child i, add 1 to i.', 'Return i.'],
  cx: 'O(n log n + m log m) time for the two sorts. O(1) extra space.',
  traps: ['Sorting numbers with sort() and no compare function. JavaScript then sorts them as text, so 10 comes before 9.', 'Forgetting the check i < g.length. When every child is happy, g[i] is undefined.', 'Moving to the next child when the cookie is too small. The child stays; only the cookie is dropped.'],
  follow: 'The same answer comes from the other end: give the largest cookie to the greediest child it fits. Be ready to prove either one with a swap.',
});
DSA.problem({
  num: 135, anim: 'candy',
  ask: 'Children stand in a row, each with a rating. Every child gets at least one candy. A child with a higher rating than a neighbour must get more candies than that neighbour. Return the fewest candies needed.',
  signals: ['A rule that compares each item with both its left and its right neighbour.', 'They ask for the smallest total that obeys all the rules.'],
  hints: ['The rule has two halves: one about the left neighbour and one about the right. Can you solve one half alone?', 'Left to right, the left rule is easy: a higher rating than the child before means one more candy than that child.', 'Then go right to left for the right rule. Set c[i] to the larger of c[i] and c[i + 1] + 1, so the first pass is not broken.'],
  idea: 'After the first pass, each count is the smallest that obeys the left rule. The second pass raises a count only when the right rule forces it. Taking the larger of the two needs keeps both rules true, and no count is higher than some rule demands.',
  steps: ['Give every child 1 candy.', 'Left to right: if r[i] > r[i − 1], set c[i] = c[i − 1] + 1.', 'Right to left: if r[i] > r[i + 1], set c[i] to the larger of c[i] and c[i + 1] + 1.', 'Add up all the counts.'],
  cx: 'O(n) time, O(n) space.',
  traps: ['Writing c[i] = c[i + 1] + 1 in the second pass without the max. That can lower a count and break the left rule.', 'Giving equal ratings equal candies. Equal neighbours have no rule between them, so the second child can drop back to 1.', 'Trying to fix both sides in one pass. A long falling run changes counts far to its left.'],
  follow: 'An O(1) space version counts the lengths of rising and falling runs and adds them up. Name it, but the two-pass version is the expected answer.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 45,
  ask: 'Each value of an array is the longest jump you may take from that index. You start at index 0, and the last index can always be reached. Return the fewest jumps needed to get there.',
  signals: ['Same setting as Jump Game, but the question is "fewest jumps".', 'Fewest steps usually means BFS. Here the levels are ranges of indexes, so no queue is needed.'],
  hints: ['With one jump from index 0 you can land on a whole range of indexes. Where can two jumps take you?', 'Two jumps cover everything up to the furthest landing of any index in the first range. So each jump count owns one range.', 'Walk the array and keep far, the furthest landing seen. When i gets to the end of the current range, count one jump and set end = far.'],
  idea: 'All indexes you can get to with j jumps form one range. The next range ends at the furthest landing from any index in this one. Moving to that end at each count is BFS level by level, so the count is the smallest possible.',
  steps: ['Set jumps = 0, end = 0 and far = 0.', 'For each index i before the last: set far to the larger of far and i + a[i].', 'If i equals end, the current range is used up: add 1 to jumps and set end = far.', 'Return jumps.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Looping over the last index too. If a range ends exactly there, you count one jump that is never taken.', 'Always jumping to the furthest index. The best landing is the one that gives the largest next reach.', 'Counting a jump each time far grows. Count only when the current range is used up.'],
  follow: 'What if the end may be unreachable? At the end of a range, if far is still equal to i, you are stuck: return −1.',
  fn: 'jump',
  code: [
    'function jump(a) {',
    '  let jumps = 0, end = 0, far = 0;',
    '  for (let i = 0; i < a.length - 1; i++) {',
    '    far = Math.max(far, i + a[i]);     // best landing with one more jump',
    '    if (i === end) {                   // the current range is used up',
    '      jumps++;',
    '      end = far;',
    '    }',
    '  }',
    '  return jumps;',
    '}',
  ],
  call: (f, d) => f(d.a),
  presets: [{ a: [2, 3, 1, 1, 4] }, { a: [2, 3, 0, 1, 4] }, { a: [1, 2, 1, 1, 1] }],
  gen: () => { for (;;) { const n = 1 + Math.floor(Math.random() * 8), a = R(n, 0, 3); let reach = 0, ok = true; for (let i = 0; i < n; i++) { if (i > reach) { ok = false; break; } reach = Math.max(reach, i + a[i]); } if (ok) return { a }; } },
  tests: [[{ a: [2, 3, 1, 1, 4] }, 2], [{ a: [2, 3, 0, 1, 4] }, 2], [{ a: [0] }, 0], [{ a: [1, 1, 1, 1] }, 3], [{ a: [5, 1, 1, 1, 1] }, 1], [{ a: [1, 2] }, 1]],
  // Slow and independent: best[i] = fewest jumps to index i, trying every earlier index that can land on i.
  brute: d => { const a = d.a, best = a.map(() => Infinity); best[0] = 0; for (let i = 1; i < a.length; i++) for (let j = 0; j < i; j++) if (j + a[j] >= i) best[i] = Math.min(best[i], best[j] + 1); return best[a.length - 1]; },
  run(d) {
    const a = d.a, n = a.length, F = [], s = rec(F); let jumps = 0, end = 0, far = 0;
    const show = i => [A('a (longest jump from each index)', a, { cls: x => (x === i ? 'on' : x <= end ? 'sel' : x <= far ? 'r2' : ''), ptrs: (i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : []).concat([{ n: 'end', i: Math.min(end, n - 1), c: 'p2' }, { n: 'far', i: Math.min(far, n - 1), c: 'p3' }]) })];
    const vars = i => [['i', i], ['far', far], ['end', end], ['jumps', jumps]];
    s(2, 'With 0 jumps you stand on index 0 only. end marks the last index of the current range. far is the best landing with one more jump.', show(-1), [['far', far], ['end', end], ['jumps', jumps]]);
    for (let i = 0; i < n - 1; i++) {
      const old = far; far = Math.max(far, i + a[i]);
      s(4, `${a[i] === 0 ? 'Index ' + i + ' holds 0, so no jump starts here.' : 'From index ' + i + ' you can land on index ' + (i + a[i]) + ' at most.'} ${far > old ? 'That is further than ' + old + ', so far = ' + far + '.' : 'far stays ' + far + '.'}`, show(i), vars(i));
      const ask = { ask: { q: `i = ${i} and end = ${end}. Is the current range used up?`, right: i === end ? 'Yes: count one more jump' : 'No: keep reading this range', wrong: [i === end ? 'No: keep reading this range' : 'Yes: count one more jump'] } };
      if (i === end) {
        jumps++; end = far;
        s(7, `Index ${i} was the last one of its range. Going further costs one more jump, so jumps = ${jumps}. The new range ends at far = ${end}.`, show(i), vars(i), ask);
      } else s(5, `Index ${i} is before end = ${end}. More indexes of this range are left, so no jump is counted yet.`, show(i), vars(i), ask);
    }
    s(10, n < 2 ? 'There is one index only. You are already at the end, so the answer is 0.' : `The loop stops before the last index. The range of ${plural(jumps, 'jump')} covers it, so the answer is ${jumps}.`, show(-1), [['jumps', jumps]], { end: true });
    F.res = jumps; return F;
  },
});

DSA.problem({
  num: 1029,
  ask: 'An even number of people must fly to city A or city B. Each person has one cost for A and one for B. Send exactly half to each city and return the lowest total cost.',
  signals: ['Every item goes to one of two groups, and the groups must have equal size.', 'Each item has two prices, so only the difference between them decides.'],
  hints: ['Imagine you first send everyone to city B. What does it cost extra to move one person to A?', 'Moving a person changes the total by cost A minus cost B. You must move exactly half. Which half?', 'Sort the people by cost A minus cost B, smallest first. The first half flies to A and the rest fly to B.'],
  idea: 'This is the swap-in proof. Suppose a best answer sends p to B and q to A, but p has the smaller A minus B. Swap their cities. The total changes by the difference of p minus the difference of q, which is not above zero. So sorting by that difference is never worse.',
  steps: ['Sort the people by cost A − cost B, smallest first.', 'Let n be half the number of people.', 'Add cost A for the first n people.', 'Add cost B for the others.'],
  cx: 'O(n log n) time for the sort. O(1) extra space besides the sort.',
  traps: ['Giving each person the cheaper city. That can send more than half to one city.', 'Sorting by cost A alone. A person cheap for A may be even cheaper for B.', 'Mixing up the sign of the difference, which sends the wrong half to A.'],
  follow: 'A DP also works: best[i][j] is the lowest cost for the first i people with j sent to A. It is O(n²); the greedy rule is faster and is the expected answer.',
  fn: 'twoCitySchedCost',
  code: [
    'function twoCitySchedCost(costs) {',
    '  costs.sort((p, q) => (p[0] - p[1]) - (q[0] - q[1]));   // cheapest move to A first',
    '  const n = costs.length / 2;',
    '  let total = 0;',
    '  for (let i = 0; i < costs.length; i++)',
    '    total += i < n ? costs[i][0] : costs[i][1];           // first half A, rest B',
    '  return total;',
    '}',
  ],
  call: (f, d) => f(d.costs),
  presets: [{ costs: [[10, 20], [30, 200], [400, 50], [30, 20]] }, { costs: [[5, 9], [7, 8], [6, 2], [4, 4], [9, 3], [8, 6]] }, { costs: [[3, 3], [1, 9]] }],
  gen: () => ({ costs: Array.from({ length: 2 * (1 + Math.floor(Math.random() * 4)) }, () => R(2, 1, 20)) }),
  tests: [[{ costs: [[10, 20], [30, 200], [400, 50], [30, 20]] }, 110], [{ costs: [[1, 2], [3, 1]] }, 2], [{ costs: [[5, 5], [5, 5]] }, 10], [{ costs: [[1, 9], [2, 9], [9, 1], [9, 2]] }, 6], [{ costs: [[1, 2], [1, 3]] }, 3]],
  // Slow and independent: try every way to choose which half flies to A.
  brute: d => { const c = d.costs, m = c.length; let best = Infinity; for (let mask = 0; mask < (1 << m); mask++) { let inA = 0, sum = 0; for (let i = 0; i < m; i++) { if (mask >> i & 1) { inA++; sum += c[i][0]; } else sum += c[i][1]; } if (inA * 2 === m) best = Math.min(best, sum); } return best; },
  run(d) {
    const c = d.costs.map((p, k) => ({ a: p[0], b: p[1], name: 'P' + (k + 1) })), F = [], s = rec(F), city = []; let total = 0;
    const show = cur => [G('people (cost A, cost B, A − B)', c.map((p, i) => [{ v: p.a, c: city[i] === 'A' ? 'hit' : city[i] === 'B' ? 'out' : i === cur ? 'on' : '' }, { v: p.b, c: city[i] === 'B' ? 'hit' : city[i] === 'A' ? 'out' : i === cur ? 'on' : '' }, { v: p.a - p.b, c: i === cur ? 'on' : 'pre' }]), { rh: c.map(p => p.name), ch: ['cost A', 'cost B', 'A − B'] }), L('sent to A', c.filter((p, i) => city[i] === 'A').map(p => p.name)), L('sent to B', c.filter((p, i) => city[i] === 'B').map(p => p.name))];
    c.sort((p, q) => (p.a - p.b) - (q.a - q.b));
    s(2, `Sorted by cost A − cost B, smallest first. ${c[0].name} is first with ${String(c[0].a - c[0].b).replace('-', '−')}. A person near the top is cheap for A compared with B.`, show(-1), []);
    const n = c.length / 2;
    s(4, `${c.length} people, so each city gets exactly ${n}. total starts at 0.`, show(-1), [['n', n], ['total', total]]);
    for (let i = 0; i < c.length; i++) {
      const toA = i < n, add = toA ? c[i].a : c[i].b;
      const ask = i === n - 1 || i === n ? { ask: { q: `Row ${i} is ${c[i].name}, and n = ${n}. Which city?`, right: toA ? `City A, pay ${c[i].a}` : `City B, pay ${c[i].b}`, wrong: [toA ? `City B, pay ${c[i].b}` : `City A, pay ${c[i].a}`] } } : {};
      total += add; city[i] = toA ? 'A' : 'B';
      s(6, `Row ${i} is ${toA ? 'in the first half' : 'in the second half'}, so ${c[i].name} flies to ${city[i]} and pays ${add}. total = ${total}.`, show(i), [['i', i], ['n', n], ['total', total]], ask);
    }
    s(7, `Half of the people are in each city. The lowest total cost is ${total}.`, show(-1), [['total', total]], { end: true });
    F.res = total; return F;
  },
});

DSA.problem({
  num: 846,
  ask: 'You hold cards with numbers. Say whether all of them can be split into groups of exactly k cards, where each group holds k numbers in a row, such as 3, 4, 5.',
  signals: ['Every value must be used, in groups of consecutive numbers.', 'The smallest value left has only one possible role.'],
  hints: ['Look at the smallest card in your hand. Can it sit in the middle or at the end of a group?', 'It cannot, because no smaller card exists. So it must start a group, and that group needs the next k − 1 values.', 'Count every value and sort the distinct values. For each one that still has copies, take that many copies from it and from the next k − 1 values. Fail if one runs short.'],
  idea: 'The smallest value left has no smaller partner, so every copy of it must be the first card of a group. That choice is forced, not a guess. After removing those groups, the same reasoning applies to the new smallest value.',
  steps: ['If the number of cards cannot be divided by k, return false.', 'Count the copies of every value and sort the distinct values.', 'Take the values from small to large. need = the copies left of this value.', 'If need is 0, skip. Otherwise subtract need from this value and each of the next k − 1 values.', 'If any of them has fewer than need copies, return false. If all values pass, return true.'],
  cx: 'O(n log n) time for the sort. Every subtraction uses up at least one card, so the loops add only O(n). O(n) space.',
  traps: ['Skipping the length check. Seven cards can never form groups of three.', 'Subtracting one group at a time from a sorted array with splice. It works but costs O(n²).', 'Forgetting that a needed value may be absent from the map. Read it with "or 0".'],
  follow: 'The same problem appears as 1296, Divide Array in Sets of K Consecutive Numbers. A min-heap of values in place of the sorted keys gives the same O(n log n).',
  fn: 'isNStraightHand',
  code: [
    'function isNStraightHand(hand, k) {',
    '  if (hand.length % k !== 0) return false;',
    '  const count = new Map();',
    '  for (const c of hand) count.set(c, (count.get(c) || 0) + 1);',
    '  const keys = [...count.keys()].sort((a, b) => a - b);',
    '  for (const start of keys) {',
    '    const need = count.get(start);          // groups that must start here',
    '    if (need === 0) continue;',
    '    for (let c = start; c < start + k; c++) {',
    '      if ((count.get(c) || 0) < need) return false;',
    '      count.set(c, count.get(c) - need);',
    '    }',
    '  }',
    '  return true;',
    '}',
  ],
  call: (f, d) => f(d.hand, d.k),
  presets: [{ hand: [1, 2, 3, 6, 2, 3, 4, 7, 8], k: 3 }, { hand: [1, 2, 3, 4, 5, 6], k: 4 }, { hand: [1, 1, 2, 2, 3, 4], k: 3 }],
  gen: () => { const k = 1 + Math.floor(Math.random() * 3), g = 1 + Math.floor(Math.random() * Math.min(3, Math.floor(9 / k))), hand = []; for (let x = 0; x < g; x++) { const st = 1 + Math.floor(Math.random() * 5); for (let c = 0; c < k; c++) hand.push(st + c); } const r = Math.random(); if (r < 0.3) hand[Math.floor(Math.random() * hand.length)] += pick([1, -1, 2]); else if (r < 0.4) hand.push(pick(hand)); for (let i = hand.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [hand[i], hand[j]] = [hand[j], hand[i]]; } return { hand, k }; },
  tests: [[{ hand: [1, 2, 3, 6, 2, 3, 4, 7, 8], k: 3 }, true], [{ hand: [1, 2, 3, 4, 5], k: 4 }, false], [{ hand: [5], k: 1 }, true], [{ hand: [1, 1, 2, 2, 3, 3], k: 3 }, true], [{ hand: [1, 2, 4, 5], k: 2 }, true], [{ hand: [1, 2, 3, 3, 4, 6], k: 3 }, false], [{ hand: [1, 1, 2, 2, 3, 4], k: 3 }, false], [{ hand: [0, 0], k: 2 }, false]],
  // Slow and independent: take any card and try every group that could hold it, with backtracking.
  brute: d => { const k = d.k; const go = left => { if (!left.length) return true; const x = left[0]; for (let st = x - k + 1; st <= x; st++) { const rest = left.slice(); let ok = true; for (let c = st; c < st + k && ok; c++) { const at = rest.indexOf(c); if (at < 0) ok = false; else rest.splice(at, 1); } if (ok && go(rest)) return true; } return false; }; return go(d.hand.slice()); },
  run(d) {
    const hand = d.hand, k = d.k, F = [], s = rec(F), count = new Map(), groups = [];
    let keys = [], sAt = -1, cAt = -1;
    const cells = () => [A('card values, sorted', keys, { cls: x => (x === cAt ? 'on' : x === sAt ? 'sel' : count.get(keys[x]) === 0 ? 'pre' : ''), ptrs: sAt >= 0 ? [{ n: 'start', i: sAt, c: 'p1' }] : [] }), A('copies left', keys.map(v => count.get(v)), { cls: x => (x === cAt ? 'on' : count.get(keys[x]) === 0 ? 'pre' : '') }), L('groups made', groups)];
    if (hand.length % k !== 0) {
      s(2, `${plural(hand.length, 'card')} cannot be split into groups of ${k}: ${hand.length} % ${k} is ${hand.length % k}. Return false.`, [A('hand', hand)], [['k', k]], { end: true });
      F.res = false; return F;
    }
    s(2, `${plural(hand.length, 'card')} and groups of ${k}: the count divides evenly, so ${plural(hand.length / k, 'group')} would be needed.`, [A('hand', hand)], [['k', k]]);
    for (const c of hand) count.set(c, (count.get(c) || 0) + 1);
    s(4, 'Count the copies of every value. From now on only the counts matter, not the order of the cards.', [A('hand', hand), L('count', [...count].map(([v, q]) => `${v}: ${q}`))], [['k', k]]);
    keys = [...count.keys()].sort((a, b) => a - b);
    s(5, `Sort the distinct values: ${keys.join(', ')}. The smallest value that still has copies must start a group.`, cells(), [['k', k]]);
    let asked = 0, inner = 0, res = true;
    outer: for (let x = 0; x < keys.length; x++) {
      const start = keys[x], need = count.get(start); sAt = x; cAt = x;
      if (need === 0) { s(8, `All copies of ${start} are used already, so no group starts here. Skip it.`, cells(), [['start', start], ['need', need]]); continue; }
      s(7, `${start} is the smallest value left and has ${copies(need)}. No smaller card exists, so each copy starts a group: need = ${need}.`, cells(), [['start', start], ['need', need]], asked++ < 2 ? { ask: { q: `${start} is the smallest value left. Which place can it take in a group?`, right: 'Only the first place', wrong: ['Any place', 'Only the last place'] } } : {});
      for (let c = start; c < start + k; c++) {
        const have = count.get(c) || 0; cAt = keys.indexOf(c);
        const ask = c !== start && (inner++ < 3 || have < need) ? { ask: { q: `${plural(need, 'group')} from ${start} ${need === 1 ? 'needs' : 'each need'} one card of value ${c}. Copies of ${c} left: ${have}. What happens?`, right: have < need ? 'Return false' : `Use ${need}, leave ${have - need}`, wrong: [have < need ? `Use ${have} and go on` : 'Return false'] } } : {};
        if (have < need) {
          s(10, `The groups from ${start} need ${copies(need)} of ${c}, but only ${have} ${have === 1 ? 'is' : 'are'} left. A card with value ${start} cannot be placed. Return false.`, cells(), [['start', start], ['need', need], ['c', c]], Object.assign({ end: true }, ask));
          res = false; break outer;
        }
        count.set(c, have - need);
        if (c === start + k - 1) for (let q = 0; q < need; q++) groups.push('[' + Array.from({ length: k }, (_, z) => start + z).join(', ') + ']');
        s(11, `Take ${need} of value ${c} for the ${need === 1 ? 'group' : 'groups'} starting at ${start}. Copies of ${c} left: ${have - need}.${c === start + k - 1 ? (need === 1 ? ' The group is complete.' : ' The ' + need + ' groups are complete.') : ''}`, cells(), [['start', start], ['need', need], ['c', c]], ask);
      }
    }
    if (res) { sAt = -1; cAt = -1; s(14, `Every value is used up in ${plural(groups.length, 'group')} of ${k}. Return true.`, cells(), [['k', k]], { end: true }); }
    F.res = res; return F;
  },
});

DSA.problem({
  num: 122,
  ask: 'You get the price of a stock for each day. You may buy and sell as often as you like, but hold at most one share at a time. Return the largest total profit.',
  signals: ['Unlimited trades and no fee or waiting day.', 'A long climb equals the sum of its daily steps, so only yesterday’s price matters.'],
  hints: ['Buy at 1 and sell at 5, or buy at 1, sell at 3, buy at 3, sell at 5. Which gives more?', 'They give the same. So any trade can be cut into one-day steps, and you only want the steps that go up.', 'Walk the days once. Whenever today’s price is above yesterday’s, add the difference to the profit.'],
  idea: 'Any plan of trades is a set of days on which you hold the share. Its profit is the sum of the price changes over those days. The best set holds on every rising day and on no falling day, and that set is always allowed.',
  steps: ['Set profit = 0.', 'For each day from the second one: compare the price with the day before.', 'If it is higher, add the rise to profit.', 'Return profit.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Searching for the lowest and highest points of each climb. It works, but the loops are easy to get wrong.', 'Thinking the daily steps are real trades. They only count the same money as one longer trade.', 'Adding negative differences. A falling day is a day you do not hold.'],
  follow: 'With a fee per trade (714) or a rest day after selling (309), the daily steps stop working. Then keep two numbers per day: best profit while holding and while not holding.',
  fn: 'maxProfit',
  code: [
    'function maxProfit(prices) {',
    '  let profit = 0;',
    '  for (let i = 1; i < prices.length; i++) {',
    '    if (prices[i] > prices[i - 1])',
    '      profit += prices[i] - prices[i - 1];     // hold over every rise',
    '  }',
    '  return profit;',
    '}',
  ],
  call: (f, d) => f(d.prices),
  presets: [{ prices: [7, 1, 5, 3, 6, 4] }, { prices: [1, 2, 3, 4, 5] }, { prices: [7, 6, 4, 3, 1] }],
  gen: () => ({ prices: R(1 + Math.floor(Math.random() * 8), 1, 9) }),
  tests: [[{ prices: [7, 1, 5, 3, 6, 4] }, 7], [{ prices: [1, 2, 3, 4, 5] }, 4], [{ prices: [7, 6, 4, 3, 1] }, 0], [{ prices: [5] }, 0], [{ prices: [2, 2, 5] }, 3], [{ prices: [3, 3] }, 0], [{ prices: [1, 5, 2, 8] }, 10]],
  // Slow and independent: on every day try both "do nothing" and "buy or sell", and keep the best result.
  brute: d => { const p = d.prices; const go = (i, holding) => { if (i === p.length) return 0; const wait = go(i + 1, holding); const act = holding ? p[i] + go(i + 1, false) : go(i + 1, true) - p[i]; return Math.max(wait, act); }; return go(0, false); },
  run(d) {
    const p = d.prices, F = [], s = rec(F), rises = [], up = new Set(); let profit = 0;
    const show = i => [B('prices', p, { cls: x => (x === i ? 'on' : x === i - 1 && i < p.length ? 'sel' : up.has(x) ? 'hit' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < p.length ? [{ n: 'i', i, c: 'p1' }] : [] }), L('rises taken', rises)];
    s(2, 'profit starts at 0. The only fact to remember from the past is yesterday’s price.', show(-1), [['profit', profit]]);
    for (let i = 1; i < p.length; i++) {
      const rise = p[i] > p[i - 1];
      const ask = i <= 4 ? { ask: { q: `Day ${i}: price ${p[i]}. The day before: ${p[i - 1]}. What happens?`, right: rise ? `Add ${p[i] - p[i - 1]} to profit` : 'Nothing is added', wrong: rise ? ['Nothing is added', `Add ${p[i]} to profit`] : (p[i] === p[i - 1] ? [`Add ${p[i]} to profit`] : [`Add ${p[i - 1] - p[i]} to profit`, `Subtract ${p[i - 1] - p[i]} from profit`]) } } : {};
      if (rise) {
        profit += p[i] - p[i - 1]; up.add(i); rises.push(`${p[i - 1]} → ${p[i]} (+${p[i] - p[i - 1]})`);
        s(5, `${p[i]} is above ${p[i - 1]}. Holding from day ${i - 1} to day ${i} earns ${p[i] - p[i - 1]}. profit = ${profit}.`, show(i), [['i', i], ['profit', profit]], ask);
      } else s(4, `${p[i]} is not above ${p[i - 1]}. You would not hold the share over this day, so nothing is added.`, show(i), [['i', i], ['profit', profit]], ask);
    }
    s(7, profit ? `The rises add up to ${profit}. That is the largest total profit.` : 'The price never rose from one day to the next, so the answer is 0.', show(p.length), [['profit', profit]], { end: true });
    F.res = profit; return F;
  },
});
})();
