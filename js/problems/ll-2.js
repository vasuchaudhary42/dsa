// Linked lists, part 2: two chains with dummy heads, gap pointers, fast and slow, and the ring.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/ll-2.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : ['Nothing changes']; };
// next[] for a list drawn in order: every node points at its right neighbour, the last at null.
const seq = n => Array.from({ length: n }, (_, i) => (i + 1 < n ? i + 1 : -1));
const V = (vals, i) => (i === -1 ? 'null' : vals[i]);

// ---- A problem that reuses an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 19, anim: 'nthend',
  ask: 'Remove the n-th node counted from the end of a linked list and return the head. Try to do it in one pass, without counting the length first.',
  signals: ['A position is given from the end, but a singly linked list can only be walked from the front.', 'They ask for one pass, so you cannot measure the length first.'],
  hints: ['You cannot walk backwards. Could a second pointer, started earlier, tell you how far the end is?', 'Keep two pointers a fixed distance apart. When the front one leaves the list, the back one is that distance from the end.', 'Start both on a dummy node. Move fast n + 1 nodes ahead. Move both until fast is null. Now slow is just before the target, so skip over it.'],
  idea: 'The gap between the two pointers never changes while both move. When fast has left the list, slow is exactly n + 1 nodes from the end. That is the node in front of the target, and it owns the link that must change.',
  steps: ['Put a dummy node in front of the head. Start fast and slow on it.', 'Move fast forward n + 1 times.', 'Move fast and slow together until fast is null.', 'Set slow.next = slow.next.next to skip the target.', 'Return dummy.next.'],
  cx: 'O(length) time in one pass, O(1) space.',
  traps: ['No dummy node: removing the head needs a special case, because no node is in front of it.', 'A gap of n instead of n + 1. Then slow stops on the target and cannot reach the link in front of it.', 'Returning head instead of dummy.next. When the head is removed, head is the wrong node.'],
  follow: 'The two-pass version counts the length first, then walks length − n steps. It is the same O(length) time. Say it first if you get stuck, then give the gap version.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 328,
  ask: 'Reorder a linked list so that the nodes at odd positions come first, then the nodes at even positions. Positions count from 1. Inside each group the order stays the same. Use O(1) extra space.',
  signals: ['One list must be split into two groups and joined again, keeping the order inside each group.', 'The group depends on the position of a node, not on its value.'],
  hints: ['If you had two separate lists, one per group, how would you finish the job?', 'Walk the list once. Add each node to the end of the odd chain or the even chain, in turn. An empty chain is a special case unless something stands in front of it.', 'Give each chain a dummy head and a tail pointer. Add nodes in turn. At the end set the even tail to null and point the odd tail at the first even node.'],
  idea: 'Every node goes to the end of one of two chains, so the order inside each chain is the input order. A dummy head means a chain is never empty, so adding a node is always the same two moves. Joining the chains needs one link.',
  steps: ['Make two dummy nodes. odd and even point at the last node of each chain.', 'Walk the list with cur. A flag says whether the position is odd.', 'Odd position: odd.next = cur, then odd = cur. Even position: the same with even.', 'Flip the flag after every node.', 'Set even.next = null.', 'Set odd.next = evenDummy.next and return oddDummy.next.'],
  cx: 'O(n) time, O(1) extra space. No new nodes hold values; only links change.',
  traps: ['Forgetting even.next = null. The last even node can still point at the last odd node, and the list becomes a loop.', 'Splitting by value. The problem says odd and even positions, so a node with value 4 at position 1 is odd.', 'Joining with odd.next = evenDummy. The dummy itself must not be in the result; use evenDummy.next.'],
  follow: 'A well-known version uses no dummy nodes: odd = head, even = head.next, and each one jumps over the other. It is shorter, but the loop condition is easy to get wrong. The same two-chain idea solves Partition List (86).',
  fn: 'oddEvenList',
  code: [
    'function oddEvenList(head) {',
    '  const oddDummy = { next: null }, evenDummy = { next: null };',
    '  let odd = oddDummy, even = evenDummy;    // last node of each chain',
    '  let isOdd = true;                        // the first node is at position 1',
    '  for (let cur = head; cur; cur = cur.next) {',
    '    if (isOdd) { odd.next = cur; odd = cur; }',
    '    else { even.next = cur; even = cur; }',
    '    isOdd = !isOdd;',
    '  }',
    '  even.next = null;              // cut the old link after the last even node',
    '  odd.next = evenDummy.next;     // odd chain first, then the even chain',
    '  return oddDummy.next;',
    '}',
  ],
  call: (f, d) => DSA.ll.to(f(DSA.ll.from(d.a))),
  presets: [{ a: [1, 2, 3, 4, 5] }, { a: [2, 1, 3, 5, 6, 4] }, { a: [7] }],
  gen: () => ({ a: R(Math.floor(Math.random() * 8), 1, 9) }),
  tests: [[{ a: [] }, []], [{ a: [1] }, [1]], [{ a: [1, 2] }, [1, 2]], [{ a: [1, 2, 3, 4, 5] }, [1, 3, 5, 2, 4]], [{ a: [2, 1, 3, 5, 6, 4, 7] }, [2, 3, 6, 7, 1, 5, 4]], [{ a: [4, 4, 6, 6] }, [4, 6, 4, 6]]],
  brute: d => d.a.filter((_, i) => i % 2 === 0).concat(d.a.filter((_, i) => i % 2 === 1)),
  run(d) {
    const vals = d.a, n = vals.length, F = [], s = rec(F), oddIds = [], evenIds = [];
    let cur = -1, isOdd = true;
    const chain = (label, tag, ids, name, c) => CH(label, [tag].concat(ids.map(i => vals[i])), seq(ids.length + 1), { cls: k => (k === 0 ? 'pre' : c), ptrs: [{ n: name, i: ids.length, c: name === 'odd' ? 'p1' : 'p2' }] });
    const show = () => (n ? [A('input nodes (position = index + 1)', vals, { cls: i => (i === cur ? 'on' : oddIds.includes(i) ? 'sel' : evenIds.includes(i) ? 'r2' : ''), ptrs: cur >= 0 ? [{ n: 'cur', i: cur, c: 'p3' }] : [] })] : [])
      .concat([chain('odd chain so far (D1 = oddDummy)', 'D1', oddIds, 'odd', 'sel'), chain('even chain so far (D2 = evenDummy)', 'D2', evenIds, 'even', 'r2')]);
    // When values repeat, a node is named with its position too, so two equal values cannot be confused.
    const dup = new Set(vals).size < n, nd = i => 'node ' + vals[i] + (dup ? ` (position ${i + 1})` : '');
    const tailOf = (ids, tag) => (ids.length ? vals[ids[ids.length - 1]] : tag), tailName = (ids, tag) => (ids.length ? nd(ids[ids.length - 1]) : tag);
    const vars = () => [['cur', cur === -1 ? 'null' : vals[cur]], ['isOdd', String(isOdd)], ['odd', tailOf(oddIds, 'D1')], ['even', tailOf(evenIds, 'D2')]];
    s(3, 'Two dummy nodes start two chains: D1 for odd positions, D2 for even positions. odd and even point at the last node of each chain. At the start that is the dummy itself.', show(), [['odd', 'D1'], ['even', 'D2']]);
    s(4, 'isOdd = true, because the first node is at position 1.', show(), [['isOdd', 'true'], ['odd', 'D1'], ['even', 'D2']]);
    const askAt = n >= 3 ? 2 : 0;
    for (let i = 0; i < n; i++) {
      cur = i;
      const ask = i === askAt ? { ask: { q: `cur is node ${vals[i]} at position ${i + 1}. Which chain gets it?`, right: isOdd ? 'The odd chain, after ' + tailName(oddIds, 'D1') : 'The even chain, after ' + tailName(evenIds, 'D2'), wrong: [isOdd ? 'The even chain, after ' + tailName(evenIds, 'D2') : 'The odd chain, after ' + tailName(oddIds, 'D1'), 'No chain: it is skipped'] } } : {};
      if (isOdd) {
        const before = tailName(oddIds, 'D1'); oddIds.push(i);
        s(6, `Position ${i + 1} is odd. odd.next = cur links ${before} to node ${vals[i]}. Then odd moves onto node ${vals[i]}, the new end of the odd chain.`, show(), vars(), ask);
      } else {
        const before = tailName(evenIds, 'D2'); evenIds.push(i);
        s(7, `Position ${i + 1} is even. even.next = cur links ${before} to node ${vals[i]}. Then even moves onto node ${vals[i]}, the new end of the even chain.`, show(), vars(), ask);
      }
      isOdd = !isOdd;
      s(8, `isOdd flips to ${isOdd}. ${i + 1 < n ? `The next node is at position ${i + 2}, which is ${isOdd ? 'odd' : 'even'}.` : 'No node is left, so the loop ends.'}`, show(), vars());
    }
    cur = -1;
    const stale = n >= 3 && n % 2 === 1;
    s(10, stale ? `even.next = null. The last even node, ${tailName(evenIds, 'D2')}, still pointed at ${nd(n - 1)}, its old neighbour. Without this cut the result would be a loop.`
      : evenIds.length ? `even.next = null. The last even node, ${tailName(evenIds, 'D2')}, was the last node of the input, so its link was null already.` : 'even.next = null. The even chain has no node, so this only sets the link of D2.', show(), vars());
    const res = oddIds.concat(evenIds).map(i => vals[i]);
    const joinAsk = oddIds.length && evenIds.length ? { ask: { q: `The odd chain ends at node ${tailOf(oddIds, 'D1')}. Where must it point to join the two chains?`, right: `At node ${vals[evenIds[0]]} from position 2, the first even node`, wrong: ['At D2, the even dummy', evenIds.length > 1 ? `At node ${tailOf(evenIds, 'D2')} from position ${evenIds[evenIds.length - 1] + 1}, the last even node` : 'At null'] } } : {};
    s(11, evenIds.length ? `odd.next = evenDummy.next: node ${tailOf(oddIds, 'D1')} now points at node ${vals[evenIds[0]]}, the first even node. D2 itself stays out of the result.`
      : n ? `evenDummy.next is null, because no even node exists. Node ${vals[0]} stays the last node.` : 'Both chains are empty, so oddDummy.next stays null.', show(), vars(), joinAsk);
    s(12, n ? `Return oddDummy.next: ${res.join(' → ')}. Odd positions first, then even positions.` : 'Return oddDummy.next, which is null. An empty list stays empty.', [CH('result', res, seq(res.length), { cls: k => (k < oddIds.length ? 'sel' : 'r2') })], [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 160,
  ask: 'Two linked lists may join at some node and share every node from there to the end. Return the node where they join, or null if they never join. Do not change the lists.',
  signals: ['Two lists share the same tail nodes, not only equal values.', 'They want O(1) extra space, so a set of visited nodes is not the final answer.'],
  hints: ['If both lists had the same length, how would you find the first shared node?', 'The shared part has the same length in both lists. Only the parts in front differ. Remove that difference and two pointers will arrive together.', 'Walk one pointer on each list. When a pointer runs off the end, continue it at the head of the other list. Stop when the two pointers are the same.'],
  idea: 'Each pointer walks its own list and then the other one, so both cover the same total distance: m + n nodes. The shared part is the end of both walks. So the two pointers enter it in the same step, and that is where they first meet. With no shared part, both become null in the same step.',
  steps: ['Start pA at the head of A and pB at the head of B.', 'While pA and pB are different nodes, move each one step.', 'A pointer that is null continues at the head of the other list.', 'When they are equal, return that node. It is the shared node, or null.'],
  cx: 'O(m + n) time, O(1) space, for lists of m and n nodes.',
  traps: ['Comparing values. Two different nodes can hold the same value; compare the nodes themselves.', 'Switching when p.next is null instead of when p is null. Then lists that never join make the loop run forever.', 'Sending a pointer back to the head of its own list. Then the lengths never even out.'],
  follow: 'The same gap can be made by hand: measure both lengths, move the longer list ahead by the difference, then walk together. The real function gets two heads that already share nodes; here the test passes a, b and common and builds them.',
  fn: 'getIntersectionNode',
  code: [
    'function getIntersectionNode(headA, headB) {',
    '  let pA = headA, pB = headB;',
    '  while (pA !== pB) {',
    '    pA = pA ? pA.next : headB;   // end of A: continue on B',
    '    pB = pB ? pB.next : headA;   // end of B: continue on A',
    '  }',
    '  return pA;                     // the first shared node, or null',
    '}',
  ],
  // List A is a + common, list B is b + common. The common nodes are the same objects in both lists.
  call: (f, d) => {
    const join = (xs, tail) => { let h = tail; for (let i = xs.length - 1; i >= 0; i--) h = { val: xs[i], next: h }; return h; };
    const shared = DSA.ll.from(d.common);
    return DSA.ll.to(f(join(d.a, shared), join(d.b, shared)));
  },
  presets: [{ a: [4, 1], b: [5, 6, 1], common: [8, 4, 5] }, { a: [2, 6, 4], b: [1, 5], common: [] }, { a: [3], b: [], common: [2, 4] }],
  gen: () => ({ a: R(Math.floor(Math.random() * 4), 1, 9), b: R(Math.floor(Math.random() * 4), 1, 9), common: Math.random() < 0.3 ? [] : R(1 + Math.floor(Math.random() * 3), 1, 9) }),
  tests: [[{ a: [], b: [], common: [] }, []], [{ a: [4, 1], b: [5, 6, 1], common: [8, 4, 5] }, [8, 4, 5]], [{ a: [2, 6, 4], b: [1, 5], common: [] }, []], [{ a: [], b: [], common: [7] }, [7]], [{ a: [1, 2], b: [], common: [3] }, [3]], [{ a: [], b: [5], common: [] }, []], [{ a: [1, 9], b: [1, 9], common: [] }, []]],
  // Slow and clear: remember every node of list A in a set, then walk list B until a node is in the set.
  brute: d => {
    const shared = d.common.map(v => ({ val: v })), nodesA = d.a.map(v => ({ val: v })).concat(shared), nodesB = d.b.map(v => ({ val: v })).concat(shared);
    const seen = new Set(nodesA), at = nodesB.findIndex(x => seen.has(x));
    return at === -1 ? [] : nodesB.slice(at).map(x => x.val);
  },
  run(d) {
    const la = d.a.length, lb = d.b.length, lc = d.common.length, vals = d.a.concat(d.b, d.common), F = [], s = rec(F);
    const cids = d.common.map((_, i) => la + lb + i), lists = { A: d.a.map((_, i) => i).concat(cids), B: d.b.map((_, i) => la + i).concat(cids) };
    const headA = lists.A.length ? lists.A[0] : -1, headB = lists.B.length ? lists.B[0] : -1;
    const nextOf = (id, on) => { const k = lists[on].indexOf(id); return k + 1 < lists[on].length ? lists[on][k + 1] : -1; };
    let pA = headA, pB = headB, onA = 'A', onB = 'B', steps = 0, asked = false, switched = 0;   // onA: the list pA is walking now
    const where = (p, on) => (p === -1 ? 'null' : `node ${vals[p]} at index ${lists[on].indexOf(p)} of list ${on}`);
    const panel = name => CH(`list ${name}: ${plural(lists[name].length, 'node')}${lc ? ', shared nodes are ringed' : ''}`, lists[name].map(id => vals[id]), seq(lists[name].length), {
      cls: k => (lists[name][k] === pA && pA === pB ? 'hit' : lists[name][k] >= la + lb ? 'r2' : ''),
      ptrs: (pA !== -1 && onA === name ? [{ n: 'pA', i: lists[name].indexOf(pA), c: 'p1' }] : []).concat(pB !== -1 && onB === name ? [{ n: 'pB', i: lists[name].indexOf(pB), c: 'p2' }] : []) });
    const show = () => [panel('A'), panel('B')];
    const vars = () => [['pA', V(vals, pA)], ['pB', V(vals, pB)], ['steps each', steps]];
    const move = (name, line) => {
      const isA = name === 'pA', p = isA ? pA : pB, on = isA ? onA : onB, own = isA ? 'A' : 'B', other = isA ? 'B' : 'A', headOther = isA ? headB : headA;
      let note, extra = {};
      if (p !== -1) {
        const np = nextOf(p, on);
        note = np === -1 ? `${name} leaves node ${vals[p]}, the last node of list ${on}. ${name} is null now. Null counts as one stop on the way.` : `${name} moves one node forward: ${where(np, on)}.`;
        if (isA) pA = np; else pB = np;
      } else {
        if (!asked) { asked = true; extra = { ask: { q: `${name} is null: it has walked off the end of list ${own}. Where does it go now?`, right: `To the head of list ${other}`, wrong: [`Back to the head of list ${own}`, 'Nowhere: the loop stops'] } }; }
        if (isA) { pA = headOther; onA = other; } else { pB = headOther; onB = other; }
        switched++;
        note = headOther === -1 ? `${name} was null, so it continues at the head of list ${other}. That list is empty, so ${name} stays null.` : `${name} was null: it finished list ${own}. It continues at the head of list ${other}: node ${vals[headOther]}.${switched === 2 ? ' Both pointers have now switched lists, so they will finish their walks together.' : ''}`;
      }
      s(line, note, show(), vars(), extra);
    };
    s(2, `pA starts at the head of list A and pB at the head of list B. List A has ${plural(lists.A.length, 'node')} and list B has ${lists.B.length}.${lists.A.length !== lists.B.length ? ' The lengths differ, so the pointers are not side by side yet.' : ''}`, show(), vars());
    while (pA !== pB) { steps++; move('pA', 4); move('pB', 5); }
    const res = pA === -1 ? [] : lists.A.slice(lists.A.indexOf(pA)).map(id => vals[id]);
    const ask = { q: 'The loop compares pA and pB again. What does it find?', right: pA !== -1 ? `The same node: node ${vals[pA]}, the first shared one` : 'Both are null: the lists never join', wrong: ['Two different nodes: keep walking', pA !== -1 ? 'Both are null: the lists never join' : 'The same node: a shared one'] };
    s(7, pA !== -1 && !steps ? `The two heads are already the same node, node ${vals[pA]}, so the loop never runs. Return it. The answer list is ${res.join(' → ')}.`
      : pA !== -1 ? `pA and pB are the same node: node ${vals[pA]}, after ${plural(steps, 'step')} each. It is the first shared node, so return it. The answer list is ${res.join(' → ')}.`
      : steps && !switched ? `pA and pB are both null after ${plural(steps, 'step')} each. The lists have the same length, so the pointers reached the end together and never stood on the same node. Return null.`
      : steps ? `pA and pB are both null after ${plural(steps, 'step')} each. They walked every node of both lists and never met, so the lists do not join. Return null.` : 'Both heads are null, so the loop never runs. Return null.', show(), vars(), steps ? { end: true, ask } : { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 2095,
  ask: 'Delete the middle node of a linked list and return the head. For n nodes, the middle is the node at index n / 2 rounded down, counting from 0. A list with one node becomes empty.',
  signals: ['The target is the middle of a linked list, and the length is not given.', 'To delete a node you need the node in front of it.'],
  hints: ['Two passes work: count the nodes, then walk to the middle. Can one pass find it?', 'A pointer that moves two nodes per step reaches the end when a one-node pointer is halfway. To delete, the slow pointer must stop one node early.', 'Start slow at the head and fast two nodes ahead of it. Move slow by one and fast by two until fast runs out. Then slow.next is the middle; skip over it.'],
  idea: 'Fast moves twice as far as slow, so slow is always halfway to fast. Starting fast two nodes ahead makes slow finish one node before the middle. That node owns the link that must change.',
  steps: ['If the list has one node, return null.', 'Set slow = head and fast = head.next.next.', 'While fast and fast.next exist: slow moves one node, fast moves two.', 'Set slow.next = slow.next.next.', 'Return head.'],
  cx: 'O(n) time in one pass, O(1) space.',
  traps: ['Starting fast at head. Then slow stops on the middle, and the link in front of it is out of reach.', 'Forgetting the list with one node. head.next.next fails when head.next is null.', 'Checking only fast in the loop. fast.next.next fails when fast is the last node.'],
  follow: 'A dummy node in front of the head removes the special case: start slow on the dummy and fast on the head. Finding the middle without deleting it is problem 876.',
  fn: 'deleteMiddle',
  code: [
    'function deleteMiddle(head) {',
    '  if (!head.next) return null;           // one node: the list becomes empty',
    '  let slow = head, fast = head.next.next;   // fast starts two nodes ahead',
    '  while (fast && fast.next) {',
    '    slow = slow.next;                    // one node',
    '    fast = fast.next.next;               // two nodes',
    '  }',
    '  slow.next = slow.next.next;            // slow is just before the middle',
    '  return head;',
    '}',
  ],
  call: (f, d) => DSA.ll.to(f(DSA.ll.from(d.a))),
  presets: [{ a: [1, 3, 4, 7, 1, 2, 6] }, { a: [1, 2, 3, 4] }, { a: [2, 1] }],
  gen: () => ({ a: R(1 + Math.floor(Math.random() * 8), 1, 9) }),
  tests: [[{ a: [5] }, []], [{ a: [2, 1] }, [2]], [{ a: [1, 2, 3] }, [1, 3]], [{ a: [1, 2, 3, 4] }, [1, 2, 4]], [{ a: [1, 3, 4, 7, 1, 2, 6] }, [1, 3, 4, 1, 2, 6]]],
  brute: d => { const out = d.a.slice(); out.splice(Math.floor(out.length / 2), 1); return out; },
  run(d) {
    const vals = d.a, n = vals.length, nx = seq(n), F = [], s = rec(F);
    let slow = 0, fast = -1, live = false, gone = -1;
    const show = () => [CH(`list of ${plural(n, 'node')}`, vals, nx.slice(), { cls: i => (i === gone ? 'bad' : ''), ptrs: live ? [{ n: 'slow', i: slow, c: 'p1' }].concat(fast !== -1 ? [{ n: 'fast', i: fast, c: 'p2' }] : []) : [] })];
    const vars = () => [['slow', `${vals[slow]} (index ${slow})`], ['fast', fast === -1 ? 'null' : `${vals[fast]} (index ${fast})`]];
    if (n === 1) {
      gone = 0;
      s(2, `head.next is null: the list has one node, node ${vals[0]}. It is its own middle, so the list becomes empty. Return null.`, show(), [], { end: true });
      F.res = []; return F;
    }
    s(2, `head.next exists, so the list has at least 2 nodes. The middle of ${n} nodes is index ${Math.floor(n / 2)}.`, show(), [['n', n]]);
    fast = n > 2 ? 2 : -1; live = true;
    s(3, `slow starts on the head, node ${vals[0]}. fast starts two nodes ahead: ${fast === -1 ? 'that is past the end, so fast is null' : `node ${vals[fast]} at index 2`}.`, show(), vars());
    while (fast !== -1 && nx[fast] !== -1) {
      slow = nx[slow]; fast = nx[nx[fast]];
      s(6, `slow moves one node to index ${slow}. fast moves two nodes: ${fast === -1 ? 'it runs off the end and is null' : `to index ${fast}`}.`, show(), vars());
    }
    const mid = nx[slow];
    const ask = { q: `fast cannot take two more steps, so the loop stops with slow on index ${slow}. Which node will the next line remove?`, right: `Index ${mid}: node ${vals[mid]}`, wrong: others(`Index ${mid}: node ${vals[mid]}`, [`Index ${slow}: node ${vals[slow]}`, mid + 1 < n ? `Index ${mid + 1}: node ${vals[mid + 1]}` : 'No node: slow is the last one', `Index 0: node ${vals[0]}`]) };
    s(4, fast === -1 ? `fast is null, so the loop stops. slow is on index ${slow}, one node before the middle at index ${mid}.` : `fast is on the last node, so fast.next is null and the loop stops. slow is on index ${slow}, one node before the middle at index ${mid}.`, show(), vars(), { ask });
    nx[slow] = nx[mid]; gone = mid;
    // The chain panel draws a first node that points at null as a reversed list, so two nodes get their own drawing.
    s(8, `slow.next = slow.next.next: node ${vals[slow]} at index ${slow} now points ${nx[slow] === -1 ? 'at null' : `at node ${vals[nx[slow]]} at index ${nx[slow]}`}. Node ${vals[mid]} at index ${mid} is out of the list.`, n === 2 ? [CH('list after the change', [vals[0]], [-1], { ptrs: [{ n: 'slow', i: 0, c: 'p1' }] }), L('removed', [vals[1]])] : show(), vars());
    const res = vals.filter((_, i) => i !== mid);
    s(9, `Return head: ${res.join(' → ')}. One pass, and no counting.`, [CH('result', res, seq(res.length))], [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 141,
  ask: 'Decide whether a linked list has a cycle. A cycle exists when following next pointers brings you back to a node you have already visited. Return true or false.',
  signals: ['Following next pointers may never end.', 'They want O(1) extra space, so you cannot store the visited nodes.'],
  hints: ['A set of visited nodes solves it in O(n) space. What could show a loop without remembering anything?', 'Think of two runners on a round track. The faster one passes the slower one again and again. On a straight road it never happens.', 'Move slow one node and fast two nodes per step. If they ever stand on the same node, a cycle exists. If fast reaches null, it does not.'],
  idea: 'Without a cycle, fast reaches the end and the loop stops. Inside a cycle, fast gains exactly one node on slow in every step. So the distance between them shrinks to zero, and they must meet. Fast cannot jump over slow.',
  steps: ['Start slow and fast on the head.', 'While fast and fast.next exist: move slow one node and fast two nodes.', 'If slow and fast are the same node, return true.', 'If the loop ends, fast found the end of the list: return false.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Comparing before moving. Both start on the head, so the answer would always be true.', 'Checking only fast in the loop condition. fast.next.next fails when fast is the last node.', 'Comparing values instead of nodes. Two different nodes can hold the same value.'],
  follow: 'Linked List Cycle II asks where the cycle starts. After the meeting, move one pointer back to the head and step both by one; they meet at the start. The real input is only a head; here the test gives pos, the index the last node points back to, or −1.',
  fn: 'hasCycle',
  code: [
    'function hasCycle(head) {',
    '  let slow = head, fast = head;',
    '  while (fast && fast.next) {',
    '    slow = slow.next;                    // one node',
    '    fast = fast.next.next;               // two nodes',
    '    if (slow === fast) return true;      // fast caught slow: only a cycle allows that',
    '  }',
    '  return false;                          // fast reached the end: no cycle',
    '}',
  ],
  // pos is the index that the last node points back to, or -1 for a list that ends in null.
  call: (f, d) => {
    const nodes = d.a.map(v => ({ val: v, next: null }));
    nodes.forEach((x, i) => { x.next = i + 1 < nodes.length ? nodes[i + 1] : d.pos >= 0 ? nodes[d.pos] : null; });
    return f(nodes.length ? nodes[0] : null);
  },
  presets: [{ a: [3, 2, 0, 4, 7], pos: 1 }, { a: [1, 2, 3, 4, 5], pos: -1 }, { a: [1, 2], pos: 0 }],
  gen: () => { const n = Math.floor(Math.random() * 8); return { a: R(n, 1, 9), pos: n && Math.random() < 0.6 ? Math.floor(Math.random() * n) : -1 }; },
  tests: [[{ a: [], pos: -1 }, false], [{ a: [1], pos: -1 }, false], [{ a: [1], pos: 0 }, true], [{ a: [3, 2, 0, 4], pos: 1 }, true], [{ a: [1, 2], pos: 0 }, true], [{ a: [1, 2, 3, 4, 5], pos: -1 }, false], [{ a: [5, 5, 5], pos: -1 }, false], [{ a: [1, 2, 3], pos: 2 }, true]],
  // Slow and clear: follow the indexes and remember each one. Seeing an index twice means a cycle.
  brute: d => { const seen = new Set(); let i = d.a.length ? 0 : -1; while (i !== -1) { if (seen.has(i)) return true; seen.add(i); i = i + 1 < d.a.length ? i + 1 : d.pos; } return false; },
  run(d) {
    const vals = d.a, n = vals.length, nx = vals.map((_, i) => (i + 1 < n ? i + 1 : d.pos)), F = [], s = rec(F);
    let slow = n ? 0 : -1, fast = slow, met = false, round = 0;
    const show = () => [CH(d.pos >= 0 ? `list: the last node points back to index ${d.pos}` : 'list: the last node points at null', vals, nx.slice(), { cls: i => (met && i === slow ? 'hit' : d.pos >= 0 && i >= d.pos ? 'r2' : ''), ptrs: (slow !== -1 ? [{ n: 'slow', i: slow, c: 'p1' }] : []).concat(fast !== -1 ? [{ n: 'fast', i: fast, c: 'p2' }] : []) })];
    const at = i => (i === -1 ? 'null' : `index ${i}`);
    const vars = () => [['slow', at(slow)], ['fast', at(fast)]];
    s(2, n ? `slow and fast both start on the head, index 0.${d.pos >= 0 ? ' The ringed nodes form the cycle, but the code cannot see that.' : ''}` : 'The list is empty, so slow and fast are both null.', show(), vars());
    while (fast !== -1 && nx[fast] !== -1) {
      round++;
      const s0 = slow, f0 = fast;
      slow = nx[slow]; fast = nx[nx[fast]];
      const wrapped = d.pos < 0 ? '' : s0 === n - 1 ? ' Both went through the back link.' : f0 >= n - 2 ? ' fast went through the back link.' : '';
      s(5, `slow moves one node: index ${s0} to ${at(slow)}. fast moves two nodes: index ${f0} to ${at(fast)}.${wrapped}`, show(), vars());
      met = slow === fast;
      const ask = round === 1 || met ? { ask: { q: `slow is on ${at(slow)} and fast is ${fast === -1 ? 'null' : 'on ' + at(fast)}. What does the check slow === fast do?`, right: met ? 'Same node: return true' : 'Different: keep going', wrong: [met ? 'Different: keep going' : 'Same node: return true', 'Return false'] } } : {};
      if (met) {
        s(6, `slow and fast are the same node, at index ${slow}, after ${plural(round, 'step')}. fast could only come back to slow through a cycle. Return true.`, show(), vars(), Object.assign({ end: true }, ask));
        F.res = true; return F;
      }
      s(6, fast === -1 ? 'slow is a node and fast is null. They are different, so the check fails.' : `Index ${slow} and index ${fast} are different nodes${vals[slow] === vals[fast] ? ', even though both hold ' + vals[slow] : ''}. Keep going.`, show(), vars(), ask);
    }
    s(3, n === 0 ? 'fast is null, so the loop does not run.' : fast === -1 ? 'fast is null: it ran off the end of the list. The loop stops.' : `fast is on index ${fast}, the last node, and fast.next is null. fast cannot take two more steps, so the loop stops.`, show(), vars());
    s(8, 'Return false. fast found the end of the list, and a list with a cycle has no end.', show(), vars(), { end: true });
    F.res = false; return F;
  },
});

DSA.problem({
  num: 61,
  ask: 'Rotate a linked list to the right by k places: each time, the last node moves to the front. Return the new head. k can be much larger than the length of the list.',
  signals: ['The end of a list must move to the front, with the order inside both parts unchanged.', 'k has no upper limit, so some of the rotations repeat.'],
  hints: ['Rotating a list of n nodes n times gives the same list again. What does that say about a large k?', 'After the rotation, the last k nodes are in front. The list is only cut at one place and joined at another place.', 'Walk to the last node and count n. Link the last node to the head to make a ring. Walk n − k % n − 1 steps from the head to the new last node and cut after it.'],
  idea: 'A rotation changes no order inside the list; it only moves the starting point. Closing the list into a ring keeps every link correct. Then one cut, in front of the last k nodes, gives the answer. Taking k % n removes the full turns.',
  steps: ['If the list has fewer than two nodes, return it.', 'Walk to the last node and count the length n.', 'Set k = k % n. If k is 0, return the head.', 'Link the last node to the head: the list is a ring.', 'Walk n − k − 1 steps from the head. That node is the new last node.', 'The node after it is the new head. Cut the link between them and return the new head.'],
  cx: 'O(n) time, O(1) space. k does not matter after k % n.',
  traps: ['Rotating one place at a time, k times. With k near 2 billion that never finishes.', 'Skipping k % n. Then n − k is negative for a large k.', 'Reading the new head after the cut. Save newTail.next first, then set it to null.', 'Leaving the ring closed when k % n is 0. Return before linking the last node to the head.'],
  follow: 'Without the ring: use gap pointers to find the node k from the end, as in problem 19, then fix three links. For a left rotation by k, the new last node is k − 1 steps from the head.',
  fn: 'rotateRight',
  code: [
    'function rotateRight(head, k) {',
    '  if (!head || !head.next) return head;',
    '  let tail = head, n = 1;',
    '  while (tail.next) { tail = tail.next; n++; }   // find the last node and the length',
    '  k %= n;                                        // full turns change nothing',
    '  if (k === 0) return head;',
    '  tail.next = head;                              // close the list into a ring',
    '  let newTail = head;',
    '  for (let i = 1; i < n - k; i++) newTail = newTail.next;',
    '  const newHead = newTail.next;',
    '  newTail.next = null;                           // cut the ring',
    '  return newHead;',
    '}',
  ],
  call: (f, d) => DSA.ll.to(f(DSA.ll.from(d.a), d.k)),
  presets: [{ a: [1, 2, 3, 4, 5], k: 2 }, { a: [0, 1, 2], k: 4 }, { a: [1, 2, 3], k: 6 }],
  gen: () => ({ a: R(Math.floor(Math.random() * 8), 1, 9), k: Math.floor(Math.random() * 13) }),
  tests: [[{ a: [], k: 3 }, []], [{ a: [1], k: 5 }, [1]], [{ a: [1, 2, 3, 4, 5], k: 2 }, [4, 5, 1, 2, 3]], [{ a: [0, 1, 2], k: 4 }, [2, 0, 1]], [{ a: [1, 2], k: 2 }, [1, 2]], [{ a: [1, 2], k: 1 }, [2, 1]], [{ a: [1, 2, 3], k: 0 }, [1, 2, 3]], [{ a: [1, 2, 3], k: 7 }, [3, 1, 2]], [{ a: [1, 2, 3, 4], k: 3 }, [2, 3, 4, 1]]],
  // Slow and clear: do the rotation one place at a time, k times.
  brute: d => { const out = d.a.slice(); if (out.length) for (let t = 0; t < d.k; t++) out.unshift(out.pop()); return out; },
  run(d) {
    const vals = d.a, n = vals.length, nx = seq(n), F = [], s = rec(F);
    let k = d.k, tail = -1, newTail = -1, newHead = -1, count = 0;
    const show = () => [CH('list', vals, nx.slice(), { cls: i => (newHead !== -1 && i >= newHead ? 'r2' : ''), ptrs: (tail !== -1 ? [{ n: 'tail', i: tail, c: 'p2' }] : []).concat(newTail !== -1 ? [{ n: 'newTail', i: newTail, c: 'p1' }] : [], newHead !== -1 ? [{ n: 'newHead', i: newHead, c: 'p3' }] : []) })];
    const vars = () => [['k', k]].concat(count ? [['n', count]] : [], tail !== -1 ? [['tail', `${vals[tail]} (index ${tail})`]] : [], newTail !== -1 ? [['newTail', `${vals[newTail]} (index ${newTail})`]] : []);
    if (n < 2) {
      s(2, n ? `The list has one node, node ${vals[0]}. Any rotation gives the same list, so return head.` : 'The list is empty, so return head, which is null.', show(), vars(), { end: true });
      F.res = vals.slice(); return F;
    }
    s(2, `The list has at least two nodes, so there is work to do. k is ${k}.`, show(), vars());
    tail = 0; count = 1;
    s(3, `tail starts on the head, node ${vals[0]}, and n = 1 counts it.`, show(), vars());
    while (nx[tail] !== -1) { tail = nx[tail]; count++; s(4, `tail moves to node ${vals[tail]} at index ${tail}. n = ${count}.${nx[tail] === -1 ? ' tail.next is null, so this is the last node.' : ''}`, show(), vars()); }
    const k0 = k; k %= n;
    const lastK = k === 1 ? 'The last node' : `The last ${k} nodes`, lastk = 't' + lastK.slice(1);
    s(5, k0 >= n ? `k = ${k0} % ${n} = ${k}. Every ${n} rotations bring the list back, so ${k0} rotations give the same list as ${k}.` : `k = ${k0} % ${n} = ${k}. k was smaller than n, so nothing changes.`, show(), vars());
    if (k === 0) {
      s(6, `k is 0: the rotations are full turns${k0 === 0 ? ', or none at all' : ''}. Return head unchanged: ${vals.join(' → ')}.`, show(), vars(), { end: true });
      F.res = vals.slice(); return F;
    }
    s(6, `k is ${k}, not 0. ${lastK} must move to the front.`, show(), vars());
    nx[tail] = 0;
    s(7, `tail.next = head: node ${vals[tail]} at index ${tail} now points at the head. The list is a ring with no end.`, show(), vars());
    newTail = 0;
    const target = n - k - 1;
    const ask = { q: `n is ${n} and k is ${k}. ${lastK} ${k === 1 ? 'goes' : 'go'} to the front. Which index holds the new last node?`, right: `Index ${target}`, wrong: others(`Index ${target}`, [`Index ${n - k}`, `Index ${k}`, `Index ${k - 1}`, `Index ${n - 1}`]) };
    s(8, `newTail starts on the head. It must reach index ${n} − ${k} − 1 = ${target}, the node in front of ${lastk}.`, show(), vars(), { ask });
    for (let i = 1; i < n - k; i++) { newTail = nx[newTail]; s(9, `i = ${i}: newTail moves to node ${vals[newTail]} at index ${newTail}.${i === n - k - 1 ? ' The loop ends here: i would be ' + (n - k) + ', which is n − k.' : ''}`, show(), vars()); }
    if (target === 0) s(9, `n − k is 1, so the loop does not run. newTail stays on the head, index 0.`, show(), vars());
    newHead = nx[newTail];
    s(10, `newHead = newTail.next: node ${vals[newHead]} at index ${newHead}. Save it now, because the next line removes this link.`, show(), vars().concat([['newHead', `${vals[newHead]} (index ${newHead})`]]));
    nx[newTail] = -1;
    s(11, `newTail.next = null: the ring is cut after node ${vals[newTail]} at index ${newTail}. The list now ${newHead === n - 1 ? `starts at the old tail, index ${n - 1}` : `runs from index ${newHead} to the old tail at index ${n - 1}`}, then ${newTail === 0 ? 'ends at index 0' : `goes on from index 0 to index ${newTail}`}.`, show(), vars().concat([['newHead', `${vals[newHead]} (index ${newHead})`]]));
    const res = vals.slice(newHead).concat(vals.slice(0, newHead));
    s(12, `Return newHead: ${res.join(' → ')}. ${lastK} of the input ${k === 1 ? 'is' : 'are'} in front now.`, [CH('result, drawn in its new order', res, seq(res.length), { cls: i => (i < k ? 'r2' : '') })], [], { end: true });
    F.res = res; return F;
  },
});
})();
