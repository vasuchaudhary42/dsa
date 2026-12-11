// Linked lists, part 3: middle + reverse + merge together, copying with a map, LRU cache, merge sort on a list.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/ll-3.js
(() => {
// A list is drawn from node ids. vals[id] is the value, nx[id] is the id of the next node (−1 for null).
const walk = (nx, from) => { const out = []; for (let p = from, g = 0; p !== -1 && g < 99; p = nx[p], g++) out.push(p); return out; };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : ['Nothing changes']; };
// Draws the nodes with ids `ord` as one chain. Pointers on nodes that are not in `ord` are left out.
const drawList = (label, vals, nx, ord, o = {}) => {
  const pos = {}; ord.forEach((id, p) => { pos[id] = p; });
  const next = ord.map(id => (nx[id] === -1 || pos[nx[id]] === undefined ? -1 : pos[nx[id]]));
  const ptrs = (o.ptrs || []).filter(q => q.i !== -1 && pos[q.i] !== undefined).map(q => ({ n: q.n, i: pos[q.i], c: q.c }));
  return CH(label, ord.map(id => vals[id]), next, { cls: p => (o.cls ? o.cls(ord[p]) : ''), ptrs });
};
const line = v => (v.length ? v.join(' → ') : 'empty');

// Lines 2 to 13 are the same in Palindrome Linked List (234) and Maximum Twin Sum (2130):
// find the start of the second half with slow and fast, then reverse from there. Records those frames.
const halfReverse = (a, s) => {
  const n = a.length, vals = a.slice(), nx = a.map((_, i) => (i < n - 1 ? i + 1 : -1));
  const V = i => (i === -1 ? 'null' : vals[i]);
  let slow = n ? 0 : -1, fast = slow, prev = -1, phase = 1, todo = -1, done = -1;   // todo / done: heads of the two parts drawn in phase 2
  const show = () => (phase === 1
    ? [drawList('list', vals, nx, n ? walk(nx, 0) : [], { ptrs: [{ n: 'slow', i: slow, c: 'p1' }, { n: 'fast', i: fast, c: 'p2' }] })]
    : [drawList('from head', vals, nx, n ? walk(nx, 0) : [], { cls: id => (id === slow ? 'r2' : '') }),
      drawList('still to reverse', vals, nx, walk(nx, todo), { cls: () => 'r2', ptrs: [{ n: 'slow', i: slow, c: 'p1' }] }),
      drawList('reversed so far', vals, nx, walk(nx, done), { cls: () => 'pre', ptrs: [{ n: 'slow', i: slow, c: 'p1' }, { n: 'prev', i: prev, c: 'p3' }] })]);
  const vars = () => (phase === 1 ? [['slow', V(slow)], ['fast', V(fast)]] : [['slow', V(slow)], ['prev', V(prev)]]);
  s(2, n ? `slow and fast both start on the head, ${vals[0]}. slow takes one step each round, fast takes two.` : 'The list is empty, so slow and fast are both null.', show(), vars());
  while (fast !== -1 && nx[fast] !== -1) {
    slow = nx[slow]; fast = nx[nx[fast]];
    s(5, `slow moves one step, to ${V(slow)}. fast moves two steps, to ${V(fast)}.`, show(), vars());
  }
  const why = !n ? 'fast is null, so the loop never runs.' : fast === -1 ? 'fast is null, so the loop stops.' : 'fast is on the last node, so the loop stops.';
  phase = 2; todo = slow;
  s(7, `${why} ${n ? `slow is on ${V(slow)}, the first node of the second half.` : 'slow is null too.'} prev = null is the reversed part, still empty.`, show(), vars());
  while (slow !== -1) {
    const next = nx[slow], was = prev;
    nx[slow] = prev; todo = next; done = slow;
    s(10, `next = ${V(next)} is saved first. Then slow.next = prev: the node under slow (${V(slow)}) now points at ${was === -1 ? 'null' : 'the node under prev (' + V(was) + ')'}.`, show(), vars().concat([['next', V(next)]]));
    prev = slow; slow = next;
    s(12, `Move forward: prev = ${V(prev)}, slow = ${V(slow)}.${slow === -1 ? ' slow is null, so the second half is reversed.' : ''}`, show(), vars());
  }
  return { n, vals, nx, prev, V };
};
// The third phase of 234 and 2130: left walks from the head, right walks the reversed half.
const twoHalves = (st, left, right, mark) => [
  drawList('first half, from head', st.vals, st.nx, st.n ? walk(st.nx, 0) : [], { cls: mark, ptrs: [{ n: 'left', i: left, c: 'p1' }] }),
  drawList('second half reversed, from the old last node', st.vals, st.nx, walk(st.nx, st.prev), { cls: mark, ptrs: [{ n: 'right', i: right, c: 'p2' }] }),
];

DSA.problem({
  num: 143,
  ask: 'Change the order of a linked list to: first node, last node, second node, second to last node, and so on. Change the links, not the values, and use no extra list.',
  signals: ['Nodes are taken from the front and from the back in turn.', 'A singly linked list cannot be walked backwards, so the back half must be turned around first.'],
  hints: ['The answer takes nodes from both ends in turn. Which end of a singly linked list is hard to walk from?', 'If the second half ran backwards, you could walk it from the old last node. Then the job is to weave two lists together.', 'Find the middle with slow and fast pointers. Cut the list there and reverse the second half. Then take one node from each half in turn.'],
  idea: 'The answer is the first half and the reversed second half, woven together one node at a time. Reversing the second half makes the last node its head, so both halves can be walked forward. The first half has the same number of nodes or one more. So the reversed half runs out first, and the loop can stop there.',
  steps: ['Move slow one step and fast two steps until fast cannot move two more. slow is the last node of the first half.', 'Cut the list after slow.', 'Reverse the second half with prev, cur and next.', 'Set a to the head and b to the head of the reversed half.', 'While b exists: save both next nodes, link a to b and b to the saved next of a, then move both.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Not cutting the list after the middle. The last node of the first half still points into the reversed half, and the result has a loop.', 'Linking a to b before saving a.next. The rest of the first half is lost.', 'Looping while a exists instead of b. The first half can be one node longer, and then b is null.'],
  follow: 'On LeetCode the function returns nothing and the judge reads the list from the old head. An easier version stores the nodes in an array and uses two indexes, with O(n) space.',
  fn: 'reorderList',
  code: [
    'function reorderList(head) {',
    '  let slow = head, fast = head;',
    '  while (fast.next && fast.next.next) {',
    '    slow = slow.next;',
    '    fast = fast.next.next;',
    '  }',
    '  let prev = null, cur = slow.next;    // the second half starts after slow',
    '  slow.next = null;                    // cut the list in two',
    '  while (cur) {                        // reverse the second half',
    '    const next = cur.next;',
    '    cur.next = prev;',
    '    prev = cur;',
    '    cur = next;',
    '  }',
    '  let a = head, b = prev;              // weave: one node from each half in turn',
    '  while (b) {',
    '    const an = a.next, bn = b.next;',
    '    a.next = b;',
    '    b.next = an;',
    '    a = an;',
    '    b = bn;',
    '  }',
    '  return head;',
    '}',
  ],
  call: (f, d) => DSA.ll.to(f(DSA.ll.from(d.a))),
  presets: [{ a: [1, 2, 3, 4, 5] }, { a: [1, 2, 3, 4] }, { a: [7, 9] }],
  gen: () => { const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9], a = []; for (let n = 1 + Math.floor(Math.random() * 7); n > 0; n--) a.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return { a }; },
  tests: [[{ a: [1, 2, 3, 4, 5] }, [1, 5, 2, 4, 3]], [{ a: [1, 2, 3, 4] }, [1, 4, 2, 3]], [{ a: [6] }, [6]], [{ a: [3, 8] }, [3, 8]], [{ a: [2, 2, 5] }, [2, 5, 2]]],
  // Independent: on an array, take from the front and from the back in turn with two indexes.
  brute: d => { const out = []; for (let i = 0, j = d.a.length - 1; i <= j; i++, j--) { out.push(d.a[i]); if (i < j) out.push(d.a[j]); } return out; },
  run(d) {
    const n = d.a.length, vals = d.a.slice(), nx = vals.map((_, i) => (i < n - 1 ? i + 1 : -1)), F = [], s = rec(F), woven = new Set();
    const V = i => (i === -1 ? 'null' : vals[i]), N = i => (i === -1 ? 'null' : 'node ' + vals[i]);
    let slow = 0, fast = 0, prev = -1, cur = -1, a = -1, b = -1, fRest = -1, sRest = -1, phase = 1, round = 0, todo = -1, done = -1;
    const show = () => {
      if (phase === 1) return [drawList('list', vals, nx, walk(nx, 0), { ptrs: [{ n: 'slow', i: slow, c: 'p1' }, { n: 'fast', i: fast, c: 'p2' }] })];
      if (phase === 2) return [drawList('first half (from head)', vals, nx, walk(nx, 0), { ptrs: [{ n: 'slow', i: slow, c: 'p1' }] }),
        drawList('second half, still to reverse', vals, nx, walk(nx, todo), { cls: () => 'r2', ptrs: [{ n: 'cur', i: cur, c: 'p2' }] }),
        drawList('reversed so far', vals, nx, walk(nx, done), { cls: () => 'pre', ptrs: [{ n: 'cur', i: cur, c: 'p2' }, { n: 'prev', i: prev, c: 'p3' }] })];
      const main = walk(nx, 0), ptrs = [{ n: 'a', i: a, c: 'p1' }, { n: 'b', i: b, c: 'p2' }], cls = id => (woven.has(id) ? 'hit' : id > slow ? 'pre' : '');
      const panels = [drawList('from head (filled = in its final place)', vals, nx, main, { cls, ptrs })];
      if (fRest !== -1 && !main.includes(fRest)) panels.push(drawList('rest of the first half (kept by an)', vals, nx, walk(nx, fRest), { cls, ptrs }));
      const from = b !== -1 && !main.includes(b) ? b : sRest;
      if (from !== -1 && !main.includes(from)) panels.push(drawList(from === b ? 'reversed second half' : 'rest of the reversed half (kept by bn)', vals, nx, walk(nx, from), { cls, ptrs }));
      return panels;
    };
    s(2, `slow and fast both start on the head, node ${vals[0]}. fast moves two steps for each step of slow.`, show(), [['slow', V(slow)], ['fast', V(fast)]]);
    while (nx[fast] !== -1 && nx[nx[fast]] !== -1) {
      slow = nx[slow]; fast = nx[nx[fast]];
      s(5, `Two more nodes exist after fast, so both move. slow is on node ${vals[slow]}, fast is on node ${vals[fast]}.`, show(), [['slow', V(slow)], ['fast', V(fast)]]);
    }
    cur = nx[slow]; todo = cur; phase = 2;
    const why = nx[fast] === -1 ? `fast is on the last node, ${vals[fast]}` : `Only one node is left after fast (${vals[fast]})`;
    s(7, `${why}, so the loop stopped. slow is on node ${vals[slow]}, the last node of the first half. prev = null and cur = ${V(cur)}.`, show(), [['slow', V(slow)], ['prev', 'null'], ['cur', V(cur)]]);
    nx[slow] = -1;
    s(8, cur === -1 ? `slow.next was already null. The second half is empty.` : `slow.next = null cuts the list after node ${vals[slow]}. First half: ${line(walk(nx, 0).map(V))}. Second half: ${line(walk(nx, cur).map(V))}.`, show(), [['slow', V(slow)], ['prev', 'null'], ['cur', V(cur)]]);
    while (cur !== -1) {
      const next = nx[cur];
      s(10, `Save next = ${V(next)}, because the link of node ${vals[cur]} is about to change.`, show(), [['prev', V(prev)], ['cur', V(cur)], ['next', V(next)]]);
      nx[cur] = prev; todo = next; done = cur;
      s(11, `cur.next = prev: node ${vals[cur]} now points at ${N(prev)}.`, show(), [['prev', V(prev)], ['cur', V(cur)], ['next', V(next)]]);
      prev = cur; cur = next;
      s(13, `Move forward: prev = ${V(prev)}, cur = ${V(cur)}.${cur === -1 ? ' cur is null, so the second half is reversed.' : ''}`, show(), [['prev', V(prev)], ['cur', V(cur)]]);
    }
    a = 0; b = prev; fRest = a; sRest = b; phase = 3;
    s(15, b === -1 ? `a = node ${vals[a]}, the head. b = null: there is no second half, so nothing must be woven.` : `a = node ${vals[a]}, the head. b = node ${vals[b]}, the old last node and now the head of the reversed half.`, show(), [['a', V(a)], ['b', V(b)]]);
    while (b !== -1) {
      round++;
      const an = nx[a], bn = nx[b];
      fRest = an; sRest = bn;
      s(17, `Save both next nodes before any link changes: an = ${V(an)}, bn = ${V(bn)}.`, show(), [['a', V(a)], ['b', V(b)], ['an', V(an)], ['bn', V(bn)]]);
      const right = `Node ${vals[b]}, from the reversed half`;
      const ask = round <= 2 ? { ask: { q: `a is node ${vals[a]} and b is node ${vals[b]}. Which node must come right after node ${vals[a]}?`, right, wrong: others(right, [an === -1 ? 'No node: a is the last one' : `Node ${vals[an]}, its old next node`, bn === -1 ? 'It points back at the head' : `Node ${vals[bn]}, the node after b`]) } } : {};
      nx[a] = b;
      s(18, `a.next = b: node ${vals[a]} now points at node ${vals[b]}. ${an === -1 ? 'a had no next node.' : `Its old next node ${vals[an]} is still kept in an.`}`, show(), [['a', V(a)], ['b', V(b)], ['an', V(an)], ['bn', V(bn)]], ask);
      nx[b] = an; woven.add(a); woven.add(b);
      s(19, `b.next = an: node ${vals[b]} now points at ${an === -1 ? 'null. It is the last node of the answer' : 'node ' + vals[an] + ', so the first half goes on after it'}.`, show(), [['a', V(a)], ['b', V(b)], ['an', V(an)], ['bn', V(bn)]]);
      a = an; b = bn;
      s(21, `Move both: a = ${V(a)}, b = ${V(b)}.${b === -1 ? ' b is null, so the reversed half is used up.' : ''}`, show(), [['a', V(a)], ['b', V(b)]]);
    }
    const res = walk(nx, 0).map(i => vals[i]);
    s(23, `Return head. The list is now ${line(res)}.`, [drawList('result', vals, nx, walk(nx, 0), { cls: () => 'hit' })], [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 234,
  ask: 'Decide if a singly linked list reads the same from the front and from the back. Return true or false. Try to use only O(1) extra space.',
  signals: ['The first value must be compared with the last, the second with the second to last, and so on.', 'The list has no back links, and extra memory should stay constant.'],
  hints: ['A palindrome needs the first and the last value together. What stops you from walking a singly linked list from the back?', 'If the second half ran the other way, one pointer could start at each end. Both would then walk toward the middle.', 'Find the middle with slow and fast pointers. Reverse the list from the middle on. Walk from the head and from the old last node, and compare the values.'],
  idea: 'A list is a palindrome when its first half equals its second half read backwards. Reversing the second half in place lets one pointer read it backwards. The middle node of an odd list has no partner, and comparing it with itself does no harm.',
  steps: ['Move slow one step and fast two steps while fast and fast.next exist. slow stops at the start of the second half.', 'Reverse the list from slow on, with prev starting at null.', 'Set left to the head and right to prev, the old last node.', 'While right exists, compare the two values. If they differ, return false.', 'If right runs out, return true.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Looping while left exists. The first half still links into the middle, so left can go one node further. Then right is null and reading right.val fails.', 'Comparing the nodes instead of their values. Two different nodes are never the same object.', 'Leaving the list changed. If the caller still needs it, reverse the second half back before returning.'],
  follow: 'They ask if the input may be changed. If not, reverse the second half again at the end. The easy O(n) space version copies the values into an array and uses two indexes.',
  fn: 'isPalindrome',
  code: [
    'function isPalindrome(head) {',
    '  let slow = head, fast = head;',
    '  while (fast && fast.next) {',
    '    slow = slow.next;',
    '    fast = fast.next.next;',
    '  }',
    '  let prev = null;                 // slow is now the start of the second half',
    '  while (slow) {                   // reverse the second half',
    '    const next = slow.next;',
    '    slow.next = prev;',
    '    prev = slow;',
    '    slow = next;',
    '  }',
    '  let left = head, right = prev;   // right starts on the old last node',
    '  while (right) {',
    '    if (left.val !== right.val) return false;',
    '    left = left.next;',
    '    right = right.next;',
    '  }',
    '  return true;',
    '}',
  ],
  call: (f, d) => f(DSA.ll.from(d.a)),
  presets: [{ a: [1, 2, 3, 2, 1] }, { a: [1, 2, 2, 1] }, { a: [1, 2, 3, 1] }],
  gen: () => { if (Math.random() < 0.5) return { a: R(Math.floor(Math.random() * 8), 1, 2) }; const h = R(1 + Math.floor(Math.random() * 3), 1, 4); return { a: h.concat(Math.random() < 0.5 ? [5] : [], h.slice().reverse()) }; },
  tests: [[{ a: [1, 2, 2, 1] }, true], [{ a: [1, 2] }, false], [{ a: [] }, true], [{ a: [4] }, true], [{ a: [1, 2, 3, 2, 1] }, true], [{ a: [1, 2, 3, 3, 1] }, false]],
  // Independent: write the values as text, forward and backward, and compare the two texts.
  brute: d => d.a.join(',') === d.a.slice().reverse().join(','),
  run(d) {
    const F = [], s = rec(F), st = halfReverse(d.a, s), { vals, nx, V } = st, ok = new Set(); let bad = -1, bad2 = -1;
    let left = st.n ? 0 : -1, right = st.prev, res = true, round = 0;
    const show = () => twoHalves(st, left, right, id => (id === bad || id === bad2 ? 'bad' : ok.has(id) ? 'hit' : ''));
    const vars = () => [['left', V(left)], ['right', V(right)]];
    s(14, st.n ? `left starts on the head (${V(left)}). right starts on the old last node (${V(right)}). ${st.n > 1 ? 'The first half still links into the middle, so both chains end on the same node.' : 'With one node, both are the same node.'}` : 'left and right are both null: an empty list has nothing to compare.', show(), vars());
    while (right !== -1) {
      round++;
      const x = vals[left], y = vals[right], eq = x === y;
      const ask = round <= 3 ? { ask: { q: `left is ${x} and right is ${y}. What happens?`, right: eq ? 'Equal: both pointers move on' : 'Different: return false', wrong: [eq ? 'Different: return false' : 'Equal: both pointers move on', 'Return true at once'] } } : {};
      if (!eq) { bad = left; bad2 = right; res = false; s(16, `left is ${x} and right is ${y}. They differ, so the list is not a palindrome. Return false.`, show(), vars(), Object.assign({ end: true }, ask)); break; }
      ok.add(left); ok.add(right);
      s(16, left === right ? `left and right are on the same node, the middle one (${x}). It matches itself.` : `left is ${x} and right is ${y}. They are equal, so this pair is fine.`, show(), vars(), ask);
      left = nx[left]; right = nx[right];
      s(18, `Both move one step: left = ${V(left)}, right = ${V(right)}.`, show(), vars());
    }
    if (res) s(20, st.n ? 'right is null: every pair matched. Return true.' : 'right is null, so the loop never runs. An empty list is a palindrome. Return true.', show(), vars(), { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 2130,
  ask: 'A linked list has an even number of nodes. The first node and the last node are twins, then the second and the second to last, and so on. Return the largest sum of two twins.',
  signals: ['Each node is paired with the node at the same distance from the other end.', 'The list is singly linked, so the back half cannot be read backwards as it is.'],
  hints: ['Twins sit at the same distance from the two ends. How could two pointers stand on a pair of twins at the same time?', 'Turn the second half around. Then a walk from the head and a walk from the old last node meet twins step by step.', 'Find the second half with slow and fast pointers and reverse it. Walk both halves together, add the two values, and keep the largest sum.'],
  idea: 'After the second half is reversed, node i of the first half and node i of the reversed half are twins. One walk over both halves together sees every pair once. The largest sum seen is the answer.',
  steps: ['Move slow one step and fast two steps while fast and fast.next exist. slow stops on the first node of the second half.', 'Reverse the list from slow on, with prev starting at null.', 'Set left to the head and right to prev.', 'While right exists, update best with left.val + right.val and move both.', 'Return best.'],
  cx: 'O(n) time, O(1) extra space.',
  traps: ['Looping while left exists. The first half still links into the second half, so left has one node more than right.', 'Adding neighbours instead of twins. The twin of node i is node n − 1 − i, not node i + 1.', 'Stopping slow one node too early. Then the reversed half has one node too many and the pairs are shifted.'],
  follow: 'Without changing the list: push the first half on a stack while slow walks, then pop while walking the second half. That costs O(n) extra space.',
  fn: 'pairSum',
  code: [
    'function pairSum(head) {',
    '  let slow = head, fast = head;',
    '  while (fast && fast.next) {',
    '    slow = slow.next;',
    '    fast = fast.next.next;',
    '  }',
    '  let prev = null;                 // slow is now the start of the second half',
    '  while (slow) {                   // reverse the second half',
    '    const next = slow.next;',
    '    slow.next = prev;',
    '    prev = slow;',
    '    slow = next;',
    '  }',
    '  let best = 0, left = head, right = prev;',
    '  while (right) {',
    '    best = Math.max(best, left.val + right.val);   // one pair of twins',
    '    left = left.next;',
    '    right = right.next;',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(DSA.ll.from(d.a)),
  presets: [{ a: [5, 4, 2, 1] }, { a: [4, 2, 2, 3, 9, 1] }, { a: [1, 100] }],
  gen: () => ({ a: R(2 * (1 + Math.floor(Math.random() * 4)), 1, 9) }),
  tests: [[{ a: [5, 4, 2, 1] }, 6], [{ a: [4, 2, 2, 3] }, 7], [{ a: [1, 100000] }, 100001], [{ a: [1, 9, 9, 1, 1, 1] }, 10]],
  // Independent: on an array, the twin of index i is index n − 1 − i.
  brute: d => Math.max(...d.a.map((v, i) => v + d.a[d.a.length - 1 - i])),
  run(d) {
    const F = [], s = rec(F), st = halfReverse(d.a, s), { vals, nx, V } = st; let on = [], bestPair = [];
    let best = 0, left = 0, right = st.prev, round = 0;
    const show = () => twoHalves(st, left, right, id => (on.includes(id) ? 'on' : bestPair.includes(id) ? 'hit' : ''));
    const vars = () => [['best', best], ['left', V(left)], ['right', V(right)]];
    s(14, `best = 0. left starts on the head (${V(left)}) and right on the old last node (${V(right)}). They are twins. The first half still links into the second half, so only right can end the loop.`, show(), vars());
    while (right !== -1) {
      round++;
      const x = vals[left], y = vals[right], sum = x + y, nb = Math.max(best, sum), r = String(nb);
      const ask = round <= 3 ? { ask: { q: `left is ${x}, right is ${y} and best is ${best}. What is best after this pair?`, right: r, wrong: others(r, [String(sum), String(best), String(Math.max(x, y)), String(sum + best)]) } } : {};
      on = [left, right]; if (sum > best) bestPair = [left, right];
      s(16, `Twins ${x} and ${y} add up to ${sum}. ${sum > best ? `That is more than ${best}, so best = ${sum}.` : `That is not more than ${best}, so best stays ${best}.`}`, show(), [['best', nb], ['left', x], ['right', y]], ask);
      best = nb; left = nx[left]; right = nx[right]; on = [];
      s(18, `Both move one step: left = ${V(left)}, right = ${V(right)}.${right === -1 ? ' right is null, so every pair was seen.' : ''}`, show(), vars());
    }
    s(20, `Return best = ${best}. The filled nodes are the twins with the largest sum.`, show(), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 138,
  ask: 'Each node of a linked list has a next pointer and a random pointer. The random pointer leads to any node of the list or to null. Build a full copy made only of new nodes.',
  signals: ['Nodes point at other nodes in any order, also backwards.', 'A pointer in the copy may need a node that does not exist yet.'],
  hints: ['Copying next pointers alone is easy. Why is the random pointer harder to copy in the same pass?', 'A random pointer can lead to a node whose copy is not made yet. What if every copy existed before any pointer is set?', 'Pass 1: make a copy of each node and store original → copy in a map. Pass 2: set next and random of each copy by looking up the copies in the map.'],
  idea: 'The map answers one question: which copy belongs to this original node? Once every copy exists, each pointer of a copy is the map entry for the target of the original. So no copy can point at an original node.',
  steps: ['Make a map from original node to copy. Store null → null, so null needs no special case.', 'Pass 1: walk the list and make one copy per node, with both pointers still null.', 'Pass 2: walk the list again. For each node, take its copy from the map.', 'Set copy.next to the copy of the original next, and copy.random to the copy of the original random.', 'Return the copy of the head.'],
  cx: 'O(n) time, O(n) extra space for the map.',
  traps: ['Writing copy.random = cur.random. The copy then points into the original list, which is not a full copy.', 'Using the value as the map key. Values can repeat, so the key must be the node object itself.', 'Forgetting null. Without the null → null entry, a null pointer becomes undefined in the copy.'],
  follow: 'O(1) extra space: put each copy right after its original, set copy.random = original.random.next, then pull the two lists apart. On LeetCode the input is the head node; here the test builds it from two arrays.',
  fn: 'copyRandomList',
  code: [
    'function copyRandomList(head) {',
    '  const copyOf = new Map([[null, null]]);    // original node -> its copy',
    '  for (let cur = head; cur; cur = cur.next) {',
    '    copyOf.set(cur, { val: cur.val, next: null, random: null });',
    '  }',
    '  for (let cur = head; cur; cur = cur.next) {',
    '    const copy = copyOf.get(cur);',
    '    copy.next = copyOf.get(cur.next);        // always a copy, never an original',
    '    copy.random = copyOf.get(cur.random);',
    '  }',
    '  return copyOf.get(head);',
    '}',
  ],
  // d.a holds the values. d.rnd[i] is the index of the node that node i's random points at, or null.
  // The answer has the same form: [value, index of random] for each node of the copy.
  call: (f, d) => {
    const nodes = d.a.map(v => ({ val: v, next: null, random: null }));
    nodes.forEach((nd, i) => { nd.next = nodes[i + 1] || null; nd.random = d.rnd[i] === null ? null : nodes[d.rnd[i]]; });
    const head = f(nodes[0] || null), copies = [];
    for (let c = head; c && copies.length <= nodes.length; c = c.next) { if (nodes.includes(c)) return 'an original node is in the copy'; copies.push(c); }
    if (nodes.some((nd, i) => nd.val !== d.a[i] || nd.next !== (nodes[i + 1] || null))) return 'the original list was changed';
    return copies.map(c => [c.val, c.random === null ? null : copies.includes(c.random) ? copies.indexOf(c.random) : 'random is not a copy']);
  },
  presets: [{ a: [7, 13, 11, 10], rnd: [null, 0, 3, 1] }, { a: [1, 2], rnd: [1, 1] }, { a: [3, 3, 3], rnd: [null, 0, null] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 5); return { a: R(n, 1, 9), rnd: Array.from({ length: n }, () => (Math.random() < 0.25 ? null : Math.floor(Math.random() * n))) }; },
  tests: [[{ a: [7, 13, 11, 10, 1], rnd: [null, 0, 4, 2, 0] }, [[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]], [{ a: [], rnd: [] }, []], [{ a: [5], rnd: [0] }, [[5, 0]]], [{ a: [1, 2], rnd: [1, 1] }, [[1, 1], [2, 1]]], [{ a: [3, 3, 3], rnd: [null, 0, null] }, [[3, null], [3, 0], [3, null]]]],
  // The copy must look exactly like the input, so the expected answer is the input written as pairs.
  brute: d => d.a.map((v, i) => [v, d.rnd[i]]),
  run(d) {
    const a = d.a, rnd = d.rnd, n = a.length, F = [], s = rec(F);
    const made = a.map(() => false), cNext = a.map(() => undefined), cRnd = a.map(() => undefined);
    const O = i => (i === null ? 'null' : 'node #' + i), C = i => (i === null ? 'null' : 'copy #' + i);
    let cur = -1, pass = 0;
    const show = () => [
      CH(`original list${pass ? ', pass ' + pass : ''} (#0 is the head)`, a, a.map((_, i) => (i < n - 1 ? i + 1 : -1)), { cls: i => (i === cur ? 'on' : ''), ptrs: cur >= 0 && cur < n ? [{ n: 'cur', i: cur, c: 'p1' }] : [] }),
      G('one row per node: the original on the left, its copy on the right', a.map((v, i) => [
        { v, c: i === cur ? 'on' : '' }, { v: O(rnd[i]), c: i === cur ? 'on' : '' },
        { v: made[i] ? 'copy #' + i : '—', c: made[i] ? 'sel' : '' },
        { v: !made[i] ? '—' : cNext[i] === undefined ? 'null (not set)' : C(cNext[i]), c: cNext[i] !== undefined ? 'hit' : '' },
        { v: !made[i] ? '—' : cRnd[i] === undefined ? 'null (not set)' : C(cRnd[i]), c: cRnd[i] !== undefined ? 'hit' : '' },
      ]), { rh: a.map((_, i) => '#' + i), ch: ['val', 'random', 'copy in the map', 'copy.next', 'copy.random'] }),
    ];
    s(2, 'copyOf maps an original node to its copy. It starts with null → null, so a null pointer is looked up like any other.', show(), [['map size', 1]]);
    pass = 1;
    for (cur = 0; cur < n; cur++) {
      made[cur] = true;
      s(4, `cur is node #${cur}. Make copy #${cur} with the value ${a[cur]} and store node #${cur} → copy #${cur}. Its two pointers stay null for now.`, show(), [['cur', '#' + cur], ['map size', cur + 2]]);
    }
    pass = 2;
    for (cur = 0; cur < n; cur++) {
      const nxt = cur + 1 < n ? cur + 1 : null, r = rnd[cur];
      cNext[cur] = nxt;
      s(8, `copy is copy #${cur}. The next of node #${cur} is ${O(nxt)}. The map turns that into ${C(nxt)}, so copy.next = ${C(nxt)}.`, show(), [['cur', '#' + cur], ['copy', 'copy #' + cur], ['cur.next', O(nxt)]]);
      const right = r === null ? 'At null' : `At copy #${r}`;
      const ask = cur < 3 ? { ask: { q: `The random pointer of node #${cur} leads to ${O(r)}. Where must the random pointer of copy #${cur} lead?`, right, wrong: others(right, [r === null ? `At copy #${cur} itself` : `At node #${r}, the original`, r === null ? 'At node #0, the original' : 'At null']) } } : {};
      cRnd[cur] = r;
      s(9, `The random of node #${cur} is ${O(r)}. The map turns that into ${C(r)}, so copy.random = ${C(r)}.${r !== null && r > cur ? ' That copy sits later in the list, but pass 1 already made it.' : ''}`, show(), [['cur', '#' + cur], ['copy', 'copy #' + cur], ['cur.random', O(r)]], ask);
    }
    cur = -1; pass = 0;
    const res = a.map((v, i) => [v, cRnd[i] === undefined ? null : cRnd[i]]);
    s(11, n ? 'Return copyOf.get(head), which is copy #0. Every pointer in the copy leads to a copy or to null, never to an original node.' : 'head is null. The map holds null → null, so the function returns null: an empty copy.', show(), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 146,
  ask: 'Build a cache that holds at most capacity keys. get returns the value of a key, or −1 if it is missing. put adds or updates a key. If the cache is then too full, remove the least recently used key. Both run in O(1).',
  signals: ['A lookup by key and an order by "last used" are needed at the same time.', 'Every operation must be O(1), so no scan and no sort are allowed.'],
  hints: ['Finding a key fast needs a hash map. What second thing must the cache know when it is full?', 'Keep the keys in order of last use. Each use moves that key to the newest end, and the oldest end is removed when full.', 'A JavaScript Map keeps keys in the order they were added. To mark a key as used, delete it and set it again. The first key of the Map is the one to remove.'],
  idea: 'The Map is a hash map and an ordered list in one. Deleting a key and adding it again moves it to the newest end. So the keys always stand in order of last use, and the first key is the least recently used one.',
  steps: ['Keep the capacity and one Map.', 'get: if the key is missing, return −1.', 'Otherwise read the value, delete the key, set it again, and return the value.', 'put: delete the key, then set it with the new value. Now it is the newest.', 'If the Map holds more keys than the capacity, delete its first key.'],
  cx: 'O(1) time on average for get and put. O(capacity) space.',
  traps: ['Not moving the key in get. A read counts as a use; without the move, a key that was just read gets removed.', 'Updating a key with set alone. set on a key that already exists keeps its old place in the order.', 'Removing the newest key when full. The key to remove is the first one in the Map, not the last.'],
  follow: 'Many interviewers ask for it without the ordered Map: a hash map from key to node, plus a doubly linked list with a dummy head and tail. A used node is unlinked and added at the tail; the node after the head is removed.',
  fn: 'LRUCache',
  code: [
    'class LRUCache {',
    '  constructor(capacity) {',
    '    this.cap = capacity;',
    '    this.map = new Map();        // a Map keeps its keys in the order they were added',
    '  }',
    '  get(key) {',
    '    if (!this.map.has(key)) return -1;',
    '    const value = this.map.get(key);',
    '    this.map.delete(key);        // take the key out ...',
    '    this.map.set(key, value);    // ... and add it again: now it is the newest',
    '    return value;',
    '  }',
    '  put(key, value) {',
    '    this.map.delete(key);        // an old entry for this key must not keep its place',
    '    this.map.set(key, value);    // the key is now the newest',
    '    if (this.map.size > this.cap) {',
    '      const oldest = this.map.keys().next().value;   // first key = least recently used',
    '      this.map.delete(oldest);',
    '    }',
    '  }',
    '}',
  ],
  call: (C, d) => DSA.ops(C, d),
  presets: [
    { init: [2], ops: [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]] },
    { init: [2], ops: [['put', 2, 1], ['put', 2, 5], ['put', 1, 7], ['put', 4, 1], ['get', 2], ['get', 1]] },
    { init: [1], ops: [['get', 6], ['put', 6, 3], ['get', 6], ['put', 8, 9], ['get', 6]] },
  ],
  gen: () => { const ops = []; for (let q = 4 + Math.floor(Math.random() * 6); q > 0; q--) { const k = 1 + Math.floor(Math.random() * 4); ops.push(Math.random() < 0.55 ? ['put', k, 1 + Math.floor(Math.random() * 9)] : ['get', k]); } return { init: [1 + Math.floor(Math.random() * 3)], ops }; },
  tests: [
    [{ init: [2], ops: [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]] }, [null, null, 1, null, -1, null, -1, 3, 4]],
    [{ init: [1], ops: [['get', 5]] }, [-1]],
    [{ init: [2], ops: [['put', 2, 1], ['put', 2, 5], ['put', 1, 7], ['put', 4, 1], ['get', 2], ['get', 1], ['get', 4]] }, [null, null, null, null, -1, 7, 1]],
    [{ init: [1], ops: [['put', 6, 3], ['get', 6], ['put', 8, 9], ['get', 6], ['get', 8]] }, [null, 3, null, -1, 9]],
    [{ init: [2], ops: [['put', 1, 1], ['put', 2, 2], ['put', 1, 10], ['get', 2], ['get', 1], ['put', 3, 3], ['get', 2], ['get', 1]] }, [null, null, null, 2, 10, null, -1, 10]],
  ],
  // Independent: a plain list of entries, each with the time of its last use. Every call scans the list.
  brute: d => { const cap = d.init[0], items = []; let clock = 0; return d.ops.map(([m, k, v]) => { clock++; const it = items.find(x => x.k === k); if (m === 'get') { if (!it) return -1; it.t = clock; return it.v; } if (it) { it.v = v; it.t = clock; return null; } if (items.length === cap) items.splice(items.indexOf(items.reduce((p, q) => (q.t < p.t ? q : p))), 1); items.push({ k, v, t: clock }); return null; }); },
  run(d) {
    const cap = d.init[0], ops = d.ops, F = [], s = rec(F), res = []; let map = [], q = -1, asks = 0;   // map: [key, value] pairs, oldest first
    const name = ([m, ...args]) => `${m}(${args.join(', ')})`;
    const show = () => [
      G('calls (the marked one runs now)', [ops.map((op, i) => ({ v: name(op), c: i === q ? 'on' : i < q ? 'pre' : '' })), ops.map((_, i) => ({ v: i < res.length ? (res[i] === null ? 'null' : res[i]) : '', c: i < res.length && res[i] !== null ? 'hit' : '' }))], { rh: ['call', 'returns'] }),
      L(`map as key: value, capacity ${cap}. Least recently used first, newest last`, map.map(([k, v]) => `${k}: ${v}`), 'queue'),
    ];
    const vars = extra => [['cap', cap], ['size', map.length]].concat(extra || []);
    const keys = () => (map.length ? map.map(e => e[0]).join(', ') : 'none');
    s(4, `The cache can hold ${plural(cap, 'key')}. The Map is empty. It will keep the keys in order of last use.`, show(), vars());
    for (q = 0; q < ops.length; q++) {
      const [m, key, value] = ops[q], at = map.findIndex(e => e[0] === key);
      if (m === 'get') {
        const ask = asks++ < 3 ? { ask: { q: `get(${key}) runs. The keys in the Map are: ${keys()}. What does it return?`, right: at === -1 ? '−1: the key is missing' : `${map[at][1]}, and key ${key} becomes the newest`, wrong: at === -1 ? ['null', '0'] : ['−1: the key is missing', `${map[at][1]}, and the order stays as it is`] } } : {};
        if (at === -1) { res.push(-1); s(7, `get(${key}): the Map has no key ${key}, so return −1. Nothing moves.`, show(), vars([['key', key]]), ask); continue; }
        const v = map[at][1];
        s(8, `get(${key}): the key exists and its value is ${v}. Reading it counts as a use.`, show(), vars([['key', key], ['value', v]]), ask);
        map.splice(at, 1); map.push([key, v]);
        s(10, at === map.length - 1 ? `Delete key ${key} and set it again. It was already the newest, so the order stays the same.` : `Delete key ${key} and set it again. It moves to the newest end, so it will be removed last.`, show(), vars([['key', key], ['value', v]]));
        res.push(v);
        s(11, `Return ${v}.`, show(), vars([['key', key], ['value', v]]));
      } else {
        if (at !== -1) { const old = map[at][1]; map.splice(at, 1); s(14, `put(${key}, ${value}): key ${key} is in the Map with the old value ${old}. Delete it, so it does not keep its old place.`, show(), vars([['key', key], ['value', value]])); }
        else s(14, `put(${key}, ${value}): key ${key} is not in the Map, so the delete does nothing.`, show(), vars([['key', key], ['value', value]]));
        map.push([key, value]);
        s(15, `Set ${key}: ${value}. Key ${key} is added at the newest end. The Map now has ${plural(map.length, 'key')}.`, show(), vars([['key', key], ['value', value]]));
        res.push(null);
        if (map.length > cap) {
          const oldest = map[0][0], right = `Key ${oldest}, the first key in the Map`;
          const ask = asks++ < 3 ? { ask: { q: `The Map has ${plural(map.length, 'key')} (${keys()}) but the capacity is ${cap}. Which key is removed?`, right, wrong: others(right, [`Key ${key}, the one just added`, map.length > 2 ? `Key ${map[1][0]}, the second key in the Map` : 'No key is removed']) } } : {};
          map.shift();
          s(18, `Size ${map.length + 1} is more than capacity ${cap}. oldest = ${oldest}, the first key in the Map: it was used longest ago. Delete it.`, show(), vars([['oldest', oldest]]), ask);
        } else s(16, `Size ${map.length} is not more than capacity ${cap}, so nothing is removed.`, show(), vars([['key', key], ['value', value]]));
      }
    }
    q = ops.length;
    s(F.length > 1 ? F[F.length - 1].line : 4, `All ${plural(ops.length, 'call')} are done. The answers are: ${res.map(x => (x === null ? 'null' : x)).join(', ')}. put returns nothing, shown as null.`, show(), vars(), { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 148,
  ask: 'Sort a linked list in ascending order and return its head. Aim for O(n log n) time. Change the links; do not copy the values into an array.',
  signals: ['A linked list must be sorted in O(n log n).', 'A list has no index access, so sorts that jump around, such as quicksort or heap sort, fit badly.'],
  hints: ['Which well-known sort only ever reads its data from front to back, one item after the other?', 'Merge sort needs two things: cut a list in half, and join two sorted lists. Both are known list moves.', 'Find the node before the middle with slow and fast, and cut there. Sort both halves with the same function. Merge them with a dummy head.'],
  idea: 'A list of 0 or 1 node is sorted. If both halves are sorted, the smallest remaining node is always at the front of one half. So the merge builds a sorted list. The list is halved log n times, and each level merges n nodes.',
  steps: ['If the list has 0 or 1 node, return it.', 'Start slow on the head and fast on the second node. Move them one and two steps until fast runs out.', 'slow is now the last node of the first half. Remember mid = slow.next, then cut with slow.next = null.', 'Sort the first half and the second half with the same function.', 'Merge: with a dummy head, attach the smaller front node each time. On a tie take the left one.', 'Attach what is left of one half and return dummy.next.'],
  cx: 'O(n log n) time. O(log n) space for the recursion stack.',
  traps: ['Starting fast on the head. For two nodes, slow then ends on the last node, the first half is the whole list, and the recursion never ends.', 'Forgetting slow.next = null. The first half still runs into the second, so the halves never get smaller.', 'Using < instead of <= in the merge. Equal values then swap places, and the sort is no longer stable.'],
  follow: 'O(1) space needs the bottom-up version: merge runs of length 1, then 2, then 4, with loops and no recursion. Sorting k lists at once is 23, Merge k Sorted Lists.',
  fn: 'sortList',
  code: [
    'function sortList(head) {',
    '  if (!head || !head.next) return head;     // 0 or 1 node: already sorted',
    '  let slow = head, fast = head.next;',
    '  while (fast && fast.next) {',
    '    slow = slow.next;',
    '    fast = fast.next.next;',
    '  }',
    '  const mid = slow.next;                    // first node of the second half',
    '  slow.next = null;                         // cut after the first half',
    '  return merge(sortList(head), sortList(mid));',
    '}',
    'function merge(a, b) {',
    '  const dummy = { next: null };',
    '  let tail = dummy;',
    '  while (a && b) {',
    '    if (a.val <= b.val) { tail.next = a; a = a.next; }',
    '    else { tail.next = b; b = b.next; }',
    '    tail = tail.next;',
    '  }',
    '  tail.next = a || b;                       // one half may still have nodes',
    '  return dummy.next;',
    '}',
  ],
  call: (f, d) => DSA.ll.to(f(DSA.ll.from(d.a))),
  presets: [{ a: [4, 2, 1, 3] }, { a: [5, 1, 4, 1, 3] }, { a: [2, 1] }],
  gen: () => ({ a: R(Math.floor(Math.random() * 7), 1, 9) }),
  tests: [[{ a: [4, 2, 1, 3] }, [1, 2, 3, 4]], [{ a: [-1, 5, 3, 4, 0] }, [-1, 0, 3, 4, 5]], [{ a: [] }, []], [{ a: [7] }, [7]], [{ a: [2, 2, 1, 2] }, [1, 2, 2, 2]], [{ a: [2, 1] }, [1, 2]], [{ a: [5, 4, 3, 2, 1, 0] }, [0, 1, 2, 3, 4, 5]]],
  // Independent: the built-in array sort.
  brute: d => d.a.slice().sort((x, y) => x - y),
  run(d) {
    const F = [], s = rec(F), stack = []; let asks = 0;
    const chain = (label, v, o) => CH(label, v, v.map((_, i) => (i + 1 < v.length ? i + 1 : -1)), o || {});
    const top = () => L('calls in progress (the newest is on top)', stack, 'stack');
    const merge = (lh, rh) => {
      let i = 0, j = 0; const out = [];
      const show = () => [top(),
        chain('a: sorted left half', lh, { cls: x => (x < i ? 'pre' : ''), ptrs: i < lh.length ? [{ n: 'a', i, c: 'p1' }] : [] }),
        chain('b: sorted right half', rh, { cls: x => (x < j ? 'pre' : ''), ptrs: j < rh.length ? [{ n: 'b', i: j, c: 'p2' }] : [] }),
        chain('merged list (D = dummy head)', ['D'].concat(out), { cls: x => (x ? 'hit' : 'pre'), ptrs: [{ n: 'tail', i: tailAt, c: 'p3' }] })];
      const vars = () => [['a', i < lh.length ? lh[i] : 'null'], ['b', j < rh.length ? rh[j] : 'null'], ['tail', tailAt ? out[tailAt - 1] : 'D']];
      let tailAt = 0;
      stack.push(`merge(${line(lh)}, ${line(rh)})`);
      s(14, `merge joins ${line(lh)} and ${line(rh)}. It starts with a dummy node D, and tail = D marks the end of the merged list.`, show(), vars());
      while (i < lh.length && j < rh.length) {
        const x = lh[i], y = rh[j], takeA = x <= y;
        const ask = asks++ < 4 ? { ask: { q: `a is ${x} and b is ${y}. Which node goes after tail?`, right: takeA ? `${x} from a` : `${y} from b`, wrong: [takeA ? `${y} from b` : `${x} from a`, 'Both, a first'] } } : {};
        if (takeA) { out.push(x); i++; s(16, `a is ${x} and b is ${y}. ${x === y ? 'A tie: the left node goes first, so equal values keep their order.' : `${x} is smaller.`} Node ${x} from a goes after tail, and a moves on to ${i < lh.length ? lh[i] : 'null'}.`, show(), vars(), ask); }
        else { out.push(y); j++; s(17, `a is ${x} and b is ${y}. ${y} is smaller. Node ${y} from b goes after tail, and b moves on to ${j < rh.length ? rh[j] : 'null'}.`, show(), vars(), ask); }
        tailAt = out.length;
        s(18, `tail moves onto node ${out[tailAt - 1]}, the new end of the merged list.`, show(), vars());
      }
      const rest = i < lh.length ? lh.slice(i) : rh.slice(j), from = i < lh.length ? 'a' : 'b';
      out.push(...rest); i = lh.length; j = rh.length;
      s(20, `${from === 'a' ? 'b' : 'a'} is null, so the loop stopped. The rest of ${from} (${line(rest)}) is already sorted and is attached in one step.`, show(), [['tail', tailAt ? out[tailAt - 1] : 'D']]);
      s(21, `Return dummy.next: ${line(out)}.`, show(), []);
      stack.pop();
      return out;
    };
    const sort = list => {
      const n = list.length;
      stack.push(`sortList(${line(list)})`);
      if (n < 2) { s(2, n ? `One node (${list[0]}) is already sorted. Return it as it is.` : 'The list is empty, so it is already sorted. Return null.', [top(), chain('this call got', list, { cls: () => 'hit' })], []); stack.pop(); return list; }
      let slow = 0, fast = 1;
      const fv = () => (fast === -1 ? 'null' : list[fast]);
      const show = () => [top(), chain('this call sorts', list, { cls: x => (x <= slow ? 'sel' : ''), ptrs: [{ n: 'slow', i: slow, c: 'p1' }].concat(fast === -1 ? [] : [{ n: 'fast', i: fast, c: 'p2' }]) })];
      s(3, `${n} nodes, so the list must be split. slow starts on the first node (${list[0]}) and fast on the second (${list[1]}).`, show(), [['slow', list[slow]], ['fast', fv()]]);
      while (fast !== -1 && fast + 1 < n) {
        slow++; fast = fast + 2 < n ? fast + 2 : -1;
        s(6, `slow moves one step, to ${list[slow]}. fast moves two steps, to ${fv()}.`, show(), [['slow', list[slow]], ['fast', fv()]]);
      }
      const left = list.slice(0, slow + 1), right = list.slice(slow + 1);
      s(9, `${fast === -1 ? 'fast is null' : 'fast is on the last node'}, so slow (${list[slow]}) is the last node of the first half. mid = ${right[0]}. slow.next = null cuts the list into ${line(left)} and ${line(right)}.`, [top(), chain('first half (from head)', left, { cls: () => 'sel' }), chain('second half (from mid)', right, { cls: () => 'r2' })], [['slow', list[slow]], ['mid', right[0]]]);
      const sl = sort(left), sr = sort(right);
      s(10, `Back in sortList(${line(list)}). Both halves came back sorted: ${line(sl)} and ${line(sr)}. Now merge them.`, [top(), chain('sorted first half', sl, { cls: () => 'sel' }), chain('sorted second half', sr, { cls: () => 'r2' })], []);
      const out = merge(sl, sr);
      stack.pop();
      return out;
    };
    const res = sort(d.a.slice());
    s(d.a.length < 2 ? 2 : 10, d.a.length < 2 ? `Nothing had to be sorted. The answer is ${line(res)}.` : `The first call returns the merged list: ${line(res)}. The whole list is sorted.`, [chain('result', res, { cls: () => 'hit' })], [], { end: true });
    F.res = res; return F;
  },
});
})();
