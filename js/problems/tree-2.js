// Trees, part 2: one level at a time with a queue (one array per level).
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tree-2.js
(() => {
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : ['Nothing happens']; };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// A short text for a number: whole numbers as they are, others with at most two decimals.
const num = x => (Number.isInteger(x) ? String(x) : String(Math.round(x * 100) / 100));
// A sentence about the children of node i that were pushed into next.
const kidsNote = (tr, i) => { const n = tr.nodes[i], k = []; if (n.l >= 0) k.push('left child ' + tr.nodes[n.l].v); if (n.r >= 0) k.push('right child ' + tr.nodes[n.r].v); return k.length ? `Its ${k.join(' and ')} ${k.length > 1 ? 'go' : 'goes'} into next.` : 'It has no children, so nothing goes into next.'; };
const randTree = (lo, hi) => ({ lv: randLevel(1 + Math.floor(Math.random() * 9), lo, hi) });

DSA.problem({
  num: 117,
  ask: 'Every node of a binary tree has an extra pointer called next. Make it point at the node directly to its right on the same level, or at null if there is none. Children can be missing anywhere.',
  signals: ['Nodes must be joined with their neighbours on the same level.', 'The tree has gaps, so the right neighbour can belong to a different parent far away.'],
  hints: ['A node and its right neighbour can have different parents. In which order must you visit the nodes so that neighbours come one after the other?', 'Visit the tree one level at a time, from left to right. Inside one level, each node comes right before its neighbour.', 'Keep one array per level. Point each node at the one after it in the array, and the last node at null. Collect the children as the next level.'],
  idea: 'A level array holds all nodes of one depth from left to right, with the gaps skipped. So the node after a node in the array is exactly its right neighbour. Children are collected in the same order, so the next level is ordered too.',
  steps: ['Put the root in an array q. If there is no root, q is empty.', 'For each node in q, set its next to the node after it in q, or to null for the last one.', 'Push its left child and then its right child into a new array called next.', 'Replace q with that array and repeat until q is empty.', 'Return the root.'],
  cx: 'O(n) time. O(w) extra space, where w is the size of the widest level.',
  traps: ['Joining only the two children of one parent. The right child of one parent must also reach the first child of a later parent.', 'Using one long queue without knowing where a level ends. The last node of a level then points at the first node of the level below.', 'Assuming every node has two children, as in problem 116. Here any child can be missing.'],
  follow: 'They often ask for O(1) extra space. Walk a finished level through its next pointers and build the level below with a dummy head and a tail. On LeetCode the function returns the root; this page prints each level through its next pointers, with # after each level.',
  fn: 'connect',
  code: [
    'function connect(root) {',
    '  let q = root ? [root] : [];            // one whole level, left to right',
    '  while (q.length) {',
    '    const next = [];',
    '    for (let i = 0; i < q.length; i++) {',
    '      const node = q[i];',
    '      node.next = i + 1 < q.length ? q[i + 1] : null;   // neighbour, or null at the end',
    '      if (node.left) next.push(node.left);',
    '      if (node.right) next.push(node.right);',
    '    }',
    '    q = next;',
    '  }',
    '  return root;',
    '}',
  ],
  // The answer is read back from the tree itself: find the first node of every level, then follow next.
  call: (f, d) => {
    const root = f(DSA.tree.from(d.lv)), first = [], out = [];
    const go = (n, dep) => { if (!n) return; if (first.length === dep) first.push(n); go(n.left, dep + 1); go(n.right, dep + 1); };
    go(root, 0);
    for (const start of first) { let guard = 0; for (let n = start; n && guard++ < 99; n = n.next) out.push(n.val); out.push('#'); }
    return out;
  },
  presets: [{ lv: [1, 2, 3, 4, 5, null, 7] }, { lv: [1, 2, 3, 4, null, null, 5] }, { lv: [6, 2, null, 8, 9] }],
  gen: () => randTree(1, 9),
  tests: [[{ lv: [1, 2, 3, 4, 5, null, 7] }, [1, '#', 2, 3, '#', 4, 5, 7, '#']], [{ lv: [] }, []], [{ lv: [1] }, [1, '#']], [{ lv: [1, 2, 3, 4, null, null, 5] }, [1, '#', 2, 3, '#', 4, 5, '#']], [{ lv: [1, 2, 3, null, 4, 5, null, 6, null, null, 7] }, [1, '#', 2, 3, '#', 4, 5, '#', 6, 7, '#']]],
  // Independent: a depth-first walk drops every value into the list of its depth.
  brute: d => { const levels = []; const go = (n, dep) => { if (!n) return; (levels[dep] = levels[dep] || []).push(n.val); go(n.left, dep + 1); go(n.right, dep + 1); }; go(DSA.tree.from(d.lv), 0); return levels.flatMap(l => l.concat(['#'])); },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), nxt = {}, firsts = [], v = list => list.map(i => N[i].v);
    let q = tr.root >= 0 ? [tr.root] : [], next = [], depth = 0, asked = 0;
    const show = cur => [TR('tree (label = where next points)', tr, i => (i === cur ? 'on' : q.includes(i) ? 'sel' : next.includes(i) ? 'r2' : nxt[i] !== undefined ? 'pre' : ''), i => (nxt[i] === undefined ? '' : nxt[i] === -1 ? '→ null' : '→ ' + N[nxt[i]].v)), L('q: this level, left to right', v(q), 'queue'), L('next: the level below', v(next), 'queue')];
    s(2, q.length ? `q holds only the root ${N[0].v}. q will always hold one whole level, from left to right.` : 'The tree is empty, so q is empty and the loop never runs.', show(-1), [['q', q.length ? `[${v(q)}]` : '[]']]);
    while (q.length) {
      next = []; firsts.push(q[0]);
      s(4, `Level ${depth} is [${v(q).join(', ')}]. next starts empty and will collect the level below.`, show(-1), [['level', depth], ['q', `[${v(q)}]`]]);
      for (let i = 0; i < q.length; i++) {
        const node = q[i], last = i + 1 === q.length, to = last ? -1 : q[i + 1];
        const right = last ? 'At null: it is the last node of its level' : `At q[${i + 1}], the node ${N[to].v}`;
        const ask = asked++ < 4 ? { ask: { q: `Node ${N[node].v} is q[${i}], and q has ${plural(q.length, 'node')}. Where must its next pointer go?`, right, wrong: last ? [q.length > 1 ? 'Back at q[0], the first node of the level' : 'At itself', 'At the first node of the level below'] : ['At null', 'At its own child'] } } : {};
        nxt[node] = to;
        s(7, last ? `Node ${N[node].v} is the last node in q, so no node is to its right. Its next is null.` : `Node ${N[node].v} is q[${i}]. The node after it in q is ${N[to].v}, its right neighbour. So its next points at ${N[to].v}.`, show(node), [['i', i], ['node', N[node].v], ['node.next', last ? 'null' : N[to].v]], ask);
        if (N[node].l >= 0) next.push(N[node].l); if (N[node].r >= 0) next.push(N[node].r);
        s(9, `Children of node ${N[node].v}, left first. ${kidsNote(tr, node)}`, show(node), [['i', i], ['node', N[node].v], ['next', `[${v(next)}]`]]);
      }
      q = next; next = []; depth++;
      s(11, q.length ? `q = next: level ${depth} is [${v(q).join(', ')}], already in left to right order.` : 'q = next, and next is empty. No level is left, so the loop stops.', show(-1), [['q', `[${v(q)}]`]]);
    }
    const res = [];
    for (const f of firsts) { for (let n = f; n !== -1; n = nxt[n]) res.push(N[n].v); res.push('#'); }
    s(13, firsts.length ? `Return the root. Every node now points at its right neighbour. Read through next, level by level: ${res.join(' ')}.` : 'Return the root, which is null. There was nothing to join.', show(-1), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 199,
  ask: 'Stand on the right side of a binary tree and look at it. Return the values of the nodes you can see, from top to bottom.',
  signals: ['The answer has exactly one value per level of the tree.', 'The value wanted is at one end of each level, here the right end.'],
  hints: ['How many nodes can you see on one level? Which nodes of that level are hidden, and by what?', 'On each level only the node furthest to the right is visible. It is not always a right child: a left part can be deeper.', 'Go level by level with one array per level, filled left to right. Add the last value of each array to the answer.'],
  idea: 'Looking from the right, every node hides the nodes to its left on the same level. So one node per level is visible: the last one in left to right order. A level array is in that order, so its last entry is the answer for that level.',
  steps: ['Put the root in an array q. If there is no root, q is empty.', 'Add the value of the last node in q to the answer.', 'Collect the children of all nodes in q, left child before right child.', 'Replace q with the children and repeat until q is empty.'],
  cx: 'O(n) time. O(w) extra space, where w is the size of the widest level.',
  traps: ['Walking only down the right children. When the right side ends early, a deeper node from the left part is visible.', 'Pushing the right child before the left child and still taking the last node. That gives the left side view.', 'Calling shift on one long queue. Each shift moves the whole array, so the loop becomes slow.'],
  follow: 'It also works depth-first: visit the right child before the left child and keep the first value met at each depth. The left side view is the first node of each level.',
  fn: 'rightSideView',
  code: [
    'function rightSideView(root) {',
    '  const out = [];',
    '  let q = root ? [root] : [];            // one whole level, left to right',
    '  while (q.length) {',
    '    out.push(q[q.length - 1].val);       // the last node of the level is visible',
    '    const next = [];',
    '    for (const node of q) {',
    '      if (node.left) next.push(node.left);',
    '      if (node.right) next.push(node.right);',
    '    }',
    '    q = next;',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [1, 2, 3, null, 5, null, 4] }, { lv: [1, 2, 3, 4, null, null, null, 5] }, { lv: [7, null, 3] }],
  gen: () => randTree(1, 9),
  tests: [[{ lv: [1, 2, 3, null, 5, null, 4] }, [1, 3, 4]], [{ lv: [1, null, 3] }, [1, 3]], [{ lv: [] }, []], [{ lv: [1, 2, 3, 4] }, [1, 3, 4]], [{ lv: [1, 2] }, [1, 2]]],
  // Independent: a depth-first walk, left before right. The last value written for a depth is its rightmost one.
  brute: d => { const seen = []; const go = (n, dep) => { if (!n) return; seen[dep] = n.val; go(n.left, dep + 1); go(n.right, dep + 1); }; go(DSA.tree.from(d.lv), 0); return seen; },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), out = [], vis = new Set(), old = new Set(), v = list => list.map(i => N[i].v);
    let q = tr.root >= 0 ? [tr.root] : [], next = [], depth = 0;
    const show = () => [TR('tree', tr, i => (vis.has(i) ? 'hit' : q.includes(i) ? 'sel' : next.includes(i) ? 'r2' : old.has(i) ? 'pre' : '')), L('q: this level, left to right', v(q), 'queue'), L('out: seen from the right', out)];
    s(3, q.length ? `q holds only the root ${N[0].v}. q will always hold one whole level, from left to right.` : 'The tree is empty, so q is empty and the loop never runs.', show(), [['q', `[${v(q)}]`]]);
    while (q.length) {
      const lastId = q[q.length - 1], lastV = N[lastId].v;
      const right = `The last one in q: ${lastV}`;
      const ask = { ask: { q: `Level ${depth} is [${v(q).join(', ')}], left to right. Which node is seen from the right side?`, right, wrong: q.length > 1 ? others(right, [`The first one in q: ${N[q[0]].v}`, 'Every node of the level']) : ['None: this level is hidden', 'The parent of this node'] } };
      out.push(lastV); vis.add(lastId);
      s(5, q.length > 1 ? `Level ${depth} is [${v(q).join(', ')}]. The last node, ${lastV}, hides the ${q.length === 2 ? 'node' : (q.length - 1) + ' nodes'} to its left. Add ${lastV} to out.` : `Level ${depth} has one node, ${lastV}. Nothing hides it, so add ${lastV} to out.`, show(), [['level', depth], ['out', `[${out}]`]], ask);
      for (const node of q) { if (N[node].l >= 0) next.push(N[node].l); if (N[node].r >= 0) next.push(N[node].r); }
      s(9, next.length ? `Go through q and collect the children, left child before right child: next = [${v(next).join(', ')}].` : 'Go through q and collect the children. No node on this level has a child, so next stays empty.', show(), [['level', depth], ['next', `[${v(next)}]`]]);
      q.forEach(i => old.add(i)); q = next; next = []; depth++;
      s(11, q.length ? `q = next: level ${depth} is [${v(q).join(', ')}]. Its last node is the one furthest to the right.` : 'q = next, and next is empty. No level is left, so the loop stops.', show(), [['q', `[${v(q)}]`]]);
    }
    s(13, out.length ? `Return [${out.join(', ')}]: one value for each of the ${plural(out.length, 'level')}, from top to bottom.` : 'Return an empty list: an empty tree shows nothing.', show(), [['out', `[${out}]`]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 637,
  ask: 'Return the average value of the nodes on each level of a binary tree, from the top level down.',
  signals: ['One number is wanted per level of the tree.', 'The number is built from all nodes of the level, so each level must be handled as a group.'],
  hints: ['For an average you need two numbers. Which two, and for which group of nodes?', 'You need the sum and the count of each level. If one array holds a whole level, its length is the count.', 'Go level by level with one array per level. Add up its values while you collect the children. Then divide the sum by the length of the array.'],
  idea: 'The array q holds exactly the nodes of one level, so its length is the count for that level. One loop over q adds the values and collects the next level at the same time. The sum divided by the length is the average.',
  steps: ['Put the root in an array q.', 'Set sum = 0 and make an empty array for the next level.', 'For each node in q, add its value to sum and push its children.', 'Add sum divided by the length of q to the answer.', 'Replace q with the children and repeat until q is empty.'],
  cx: 'O(n) time. O(w) extra space, where w is the size of the widest level.',
  traps: ['Dividing after q is replaced. Then the length is the size of the level below, not of this level.', 'Whole-number division in Java or C++ cuts off the decimals. Divide as a double there.', 'In languages with 32-bit numbers the sum of a level can overflow. Use a long or a double for the sum.'],
  follow: 'It also works depth-first: keep a sum and a count for each depth and divide at the end. Level order needs no extra tables, so it is the usual answer.',
  fn: 'averageOfLevels',
  code: [
    'function averageOfLevels(root) {',
    '  const out = [];',
    '  let q = root ? [root] : [];            // one whole level',
    '  while (q.length) {',
    '    let sum = 0;',
    '    const next = [];',
    '    for (const node of q) {',
    '      sum += node.val;',
    '      if (node.left) next.push(node.left);',
    '      if (node.right) next.push(node.right);',
    '    }',
    '    out.push(sum / q.length);            // q still holds this whole level',
    '    q = next;',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [3, 9, 20, null, null, 15, 7] }, { lv: [4, 8, 1, 6, 2, 3] }, { lv: [5, null, 2] }],
  gen: () => randTree(1, 9),
  tests: [[{ lv: [3, 9, 20, null, null, 15, 7] }, [3, 14.5, 11]], [{ lv: [3, 9, 20, 15, 7] }, [3, 14.5, 11]], [{ lv: [5] }, [5]], [{ lv: [1, -2, -5, 4] }, [1, -3.5, 4]], [{ lv: [] }, []]],
  // Independent: a depth-first walk keeps one sum and one count per depth, and divides at the end.
  brute: d => { const sums = [], cnt = []; const go = (n, dep) => { if (!n) return; sums[dep] = (sums[dep] || 0) + n.val; cnt[dep] = (cnt[dep] || 0) + 1; go(n.right, dep + 1); go(n.left, dep + 1); }; go(DSA.tree.from(d.lv), 0); return sums.map((x, i) => x / cnt[i]); },
  same: (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => typeof x === 'number' && Math.abs(x - b[i]) < 1e-6),
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), out = [], old = new Set(), v = list => list.map(i => N[i].v);
    let q = tr.root >= 0 ? [tr.root] : [], next = [], depth = 0, sum = 0, added = new Set();
    const show = cur => [TR('tree', tr, i => (i === cur ? 'on' : added.has(i) ? 'hit' : q.includes(i) ? 'sel' : next.includes(i) ? 'r2' : old.has(i) ? 'pre' : '')), L('q: this level', v(q), 'queue'), L('next: the level below', v(next), 'queue'), L('out: average of each level', out.map(num))];
    s(3, q.length ? `q holds only the root ${N[0].v}. q will always hold one whole level, so q.length is the number of nodes on it.` : 'The tree is empty, so q is empty and the loop never runs.', show(-1), [['q', `[${v(q)}]`]]);
    while (q.length) {
      sum = 0; next = []; added = new Set();
      s(6, `Level ${depth} is [${v(q).join(', ')}]. Start with sum = 0 and an empty next.`, show(-1), [['level', depth], ['sum', sum]]);
      for (const node of q) {
        const before = sum; sum += N[node].v; added.add(node);
        if (N[node].l >= 0) next.push(N[node].l); if (N[node].r >= 0) next.push(N[node].r);
        s(10, `Node ${N[node].v}: sum = ${before} + ${N[node].v} = ${sum}. ${kidsNote(tr, node)}`, show(node), [['level', depth], ['node', N[node].v], ['sum', sum]]);
      }
      const avg = sum / q.length, right = num(avg);
      const ask = { ask: { q: `Level ${depth}: the sum is ${sum}, q has ${plural(q.length, 'node')} and next has ${next.length}. What is added to out?`, right, wrong: others(right, [num(sum / (next.length || q.length + 1)), num(sum), num(sum / (q.length + 1)), num(avg + 1)]) } };
      out.push(avg);
      s(12, `q still holds level ${depth}, so its length ${q.length} is the count. ${sum} / ${q.length} = ${num(avg)} goes into out.`, show(-1), [['sum', sum], ['q.length', q.length], ['average', num(avg)]], ask);
      q.forEach(i => old.add(i)); q = next; next = []; added = new Set(); depth++;
      s(13, q.length ? `q = next: level ${depth} is [${v(q).join(', ')}].` : 'q = next, and next is empty. No level is left, so the loop stops.', show(-1), [['q', `[${v(q)}]`]]);
    }
    s(15, out.length ? `Return [${out.map(num).join(', ')}]: one average for each of the ${plural(out.length, 'level')}.` : 'Return an empty list: an empty tree has no levels.', show(-1), [], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 662,
  ask: 'The width of a level is the distance from its leftmost node to its rightmost node, counting both ends and the empty places between them. Return the largest width of any level in a binary tree.',
  signals: ['Empty places between two nodes of a level count, so the number of nodes is not enough.', 'Each node needs a position that says where it would sit in a full tree.'],
  hints: ['Counting the nodes of a level gives the wrong width when there are gaps. What would tell you how far apart two nodes are?', 'Give every node a position number, as if the tree were full. The width is the last position minus the first position, plus one.', 'A node at position p has its left child at 2p and its right child at 2p + 1. Keep pairs of node and position, level by level.'],
  idea: 'In a full tree, the children of the node at position p sit at 2p and 2p + 1 on the level below. Giving missing nodes no number leaves the gaps inside the numbering. So last minus first plus one counts every place between the two end nodes.',
  steps: ['Put the pair of root and position 0 in an array q.', 'The width of the level is the last position minus the first position, plus 1. Keep the largest.', 'For each pair, subtract the first position of the level from its position to get p.', 'Push the left child with 2p and the right child with 2p + 1.', 'Replace q with the new pairs and repeat until q is empty.'],
  cx: 'O(n) time. O(w) extra space, where w is the number of nodes on the fullest level.',
  traps: ['Counting the nodes of each level. That ignores the empty places between them.', 'Letting the positions double on every level without a reset. In a deep thin tree they pass 2 to the power 53 and lose exactness.', 'Filling the gaps with real null entries in the queue. A deep tree then needs far too much memory.'],
  follow: 'Why is it right to subtract the first position? All positions of a level shift by the same amount, so the distances stay the same. The depth-first version stores the first position seen at each depth.',
  fn: 'widthOfBinaryTree',
  code: [
    'function widthOfBinaryTree(root) {',
    '  let best = 0;',
    '  let q = root ? [[root, 0]] : [];       // pairs [node, position in its level]',
    '  while (q.length) {',
    '    const first = q[0][1], last = q[q.length - 1][1];',
    '    best = Math.max(best, last - first + 1);',
    '    const next = [];',
    '    for (const [node, pos] of q) {',
    '      const p = pos - first;             // count from the first node: numbers stay small',
    '      if (node.left) next.push([node.left, 2 * p]);',
    '      if (node.right) next.push([node.right, 2 * p + 1]);',
    '    }',
    '    q = next;',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [1, 3, 2, 5, 3, null, 9] }, { lv: [1, 3, 2, 5, null, null, 9, 6, null, 7] }, { lv: [1, 3, 2, 5] }],
  gen: () => randTree(1, 9),
  tests: [[{ lv: [1, 3, 2, 5, 3, null, 9] }, 4], [{ lv: [1, 3, 2, 5, null, null, 9, 6, null, 7] }, 7], [{ lv: [1, 3, 2, 5] }, 2], [{ lv: [1] }, 1], [{ lv: [] }, 0], [{ lv: [1, null, 2, null, 3] }, 1], [{ lv: [1, 1, 1, 1, null, null, 1, 1, null, null, 1] }, 8]],
  // Independent: write every level out with real empty places, cut the empty ends off, and measure its length.
  brute: d => { let level = [DSA.tree.from(d.lv)], best = 0; for (;;) { const at = []; level.forEach((n, i) => { if (n) at.push(i); }); if (!at.length) return best; level = level.slice(at[0], at[at.length - 1] + 1); best = Math.max(best, level.length); level = level.flatMap(n => (n ? [n.left, n.right] : [null, null])); } },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), pos = {}, old = new Set(), v = list => list.map(i => N[i].v);
    let q = tr.root >= 0 ? [tr.root] : [], next = [], depth = 0, best = 0, bestLevel = [];
    if (q.length) pos[0] = 0;
    const pairs = list => list.map(i => `${N[i].v} @ ${pos[i]}`);
    const show = cur => [TR('tree (label = position in its level)', tr, i => (i === cur ? 'on' : q.includes(i) ? 'sel' : next.includes(i) ? 'r2' : bestLevel.includes(i) ? 'hit' : old.has(i) ? 'pre' : ''), i => (pos[i] === undefined ? '' : 'pos ' + pos[i])), L('q: value @ position', pairs(q), 'queue'), L('next: value @ position', pairs(next), 'queue')];
    s(3, q.length ? `q holds the root ${N[0].v} with position 0. Positions number the places of a level from left to right, empty places included.` : 'The tree is empty, so q is empty and the loop never runs.', show(-1), [['best', best]]);
    while (q.length) {
      const first = pos[q[0]], last = pos[q[q.length - 1]], w = last - first + 1;
      next = [];
      s(5, `Level ${depth}: the first node ${N[q[0]].v} is at position ${first} and the last node ${N[q[q.length - 1]].v} is at position ${last}.`, show(-1), [['level', depth], ['first', first], ['last', last], ['best', best]]);
      const right = String(w);
      const ask = { ask: { q: `Level ${depth} has ${plural(q.length, 'node')}. first = ${first} and last = ${last}. How wide is this level?`, right, wrong: others(right, [String(q.length), String(last - first), String(w + 1)]) } };
      const better = w > best; if (better) { best = w; bestLevel = q.slice(); }
      s(6, `Width = ${last} − ${first} + 1 = ${w}${w > q.length ? `, although the level has only ${plural(q.length, 'node')}. The empty places count` : ''}. ${better ? `That is the widest so far: best = ${best}.` : `Not wider than best = ${best}.`}`, show(-1), [['first', first], ['last', last], ['width', w], ['best', best]], ask);
      for (const node of q) {
        const p = pos[node] - first, n = N[node], parts = [];
        if (n.l >= 0) { pos[n.l] = 2 * p; next.push(n.l); parts.push(`left child ${N[n.l].v} gets 2 × ${p} = ${2 * p}`); }
        if (n.r >= 0) { pos[n.r] = 2 * p + 1; next.push(n.r); parts.push(`right child ${N[n.r].v} gets 2 × ${p} + 1 = ${2 * p + 1}`); }
        s(11, `Node ${n.v}: p = ${pos[node]} − ${first} = ${p}. ${parts.length ? 'Its ' + parts.join(', its ') + '.' : 'It has no children, so nothing is pushed.'}`, show(node), [['node', n.v], ['pos', pos[node]], ['first', first], ['p', p]]);
      }
      q.forEach(i => old.add(i)); q = next; next = []; depth++;
      s(13, q.length ? `q = next: level ${depth} is [${pairs(q).join(', ')}].${pos[q[q.length - 1]] - pos[q[0]] + 1 > q.length ? ' The missing position numbers are the empty places.' : ''}` : 'q = next, and next is empty. No level is left, so the loop stops.', show(-1), [['best', best]]);
    }
    s(15, `Return best = ${best}${best ? ', the width of the level marked in the tree' : ': an empty tree has no level'}.`, show(-1), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 987,
  ask: 'The root of a binary tree is at row 0, column 0. Each child is one row down: a left child one column left, a right child one column right. Return the values column by column, top to bottom. Same place: smaller value first.',
  signals: ['Every node gets a row and a column from the path that leads to it.', 'The output order has three keys: column, then row, then value.'],
  hints: ['The answer is grouped by column. What must you know about each node before you can place it in the answer?', 'You need the column, the row and the value of every node. A level by level walk knows the row, and the column comes from the parent.', 'Walk level by level with pairs of node and column. Record column, row and value for each node. Sort the records by those three keys, then cut them into columns.'],
  idea: 'The position of a node follows from its parent: one row down and one column left or right. Once every node is written as column, row and value, the wanted order is a plain sort on those three keys. Equal columns then sit together and can be cut into lists.',
  steps: ['Put the pair of root and column 0 in an array q. Set row = 0.', 'For each pair in q, record column, row and value.', 'Push the left child with column − 1 and the right child with column + 1.', 'Replace q with the children, add 1 to row, and repeat until q is empty.', 'Sort the records by column, then row, then value.', 'Walk the sorted records and start a new list each time the column changes.'],
  cx: 'O(n log n) time for the sort. O(n) extra space.',
  traps: ['Sorting each column by value only. A node in a higher row must come first, even when its value is larger.', 'Trusting the visiting order for ties. Two nodes in the same row and column must come out smaller value first.', 'Using the column as an array index. Columns left of the root are negative.'],
  follow: 'Problem 314 is the easier version: ties keep their left to right order. A level by level walk with a map from column to list then needs no sort. Here the tree is never empty on LeetCode; this code returns an empty list for an empty tree.',
  fn: 'verticalTraversal',
  code: [
    'function verticalTraversal(root) {',
    '  const cells = [];                      // [col, row, val] for every node',
    '  let q = root ? [[root, 0]] : [], row = 0;      // pairs [node, col]',
    '  while (q.length) {',
    '    const next = [];',
    '    for (const [node, col] of q) {',
    '      cells.push([col, row, node.val]);',
    '      if (node.left) next.push([node.left, col - 1]);',
    '      if (node.right) next.push([node.right, col + 1]);',
    '    }',
    '    q = next;',
    '    row++;',
    '  }',
    '  cells.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);',
    '  const out = [];',
    '  let lastCol = null;',
    '  for (const [col, , val] of cells) {',
    '    if (col !== lastCol) { out.push([]); lastCol = col; }   // a new column starts',
    '    out[out.length - 1].push(val);',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [1, 2, 3, 4, 6, 5, 7] }, { lv: [3, 9, 20, null, null, 15, 7] }, { lv: [9, 1, null, null, 2] }],
  gen: () => randTree(0, 9),
  tests: [[{ lv: [3, 9, 20, null, null, 15, 7] }, [[9], [3, 15], [20], [7]]], [{ lv: [1, 2, 3, 4, 5, 6, 7] }, [[4], [2], [1, 5, 6], [3], [7]]], [{ lv: [1, 2, 3, 4, 6, 5, 7] }, [[4], [2], [1, 5, 6], [3], [7]]], [{ lv: [1] }, [[1]]], [{ lv: [9, 1, null, null, 2] }, [[1], [9, 2]]], [{ lv: [3, 1, 4, 0, 2, 2] }, [[0], [1], [3, 2, 2], [4]]]],
  // Independent: a depth-first walk drops each value into a box for its place. Then every box is read
  // column by column and row by row, with the values of one box sorted.
  brute: d => { const box = {}; let lo = 0, hi = 0, deep = 0; const go = (n, r, c) => { if (!n) return; (box[c + ',' + r] = box[c + ',' + r] || []).push(n.val); lo = Math.min(lo, c); hi = Math.max(hi, c); deep = Math.max(deep, r); go(n.right, r + 1, c + 1); go(n.left, r + 1, c - 1); }; const root = DSA.tree.from(d.lv); if (!root) return []; go(root, 0, 0); const out = []; for (let c = lo; c <= hi; c++) { const list = []; for (let r = 0; r <= deep; r++) list.push(...(box[c + ',' + r] || []).sort((x, y) => x - y)); out.push(list); } return out; },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), colOf = {}, rowOf = {}, out = [], old = new Set(), v = list => list.map(i => N[i].v);
    let cells = [], q = tr.root >= 0 ? [tr.root] : [], next = [], row = 0, asked = 0, sorted = false;
    if (q.length) colOf[0] = 0;
    const cellText = c => `[${c[0]}, ${c[1]}, ${c[2]}]`;
    const show = (cur, mark) => [TR('tree (label = column)', tr, i => (i === cur ? 'on' : mark && mark.includes(i) ? 'r2' : q.includes(i) ? 'sel' : next.includes(i) ? 'r2' : old.has(i) ? 'pre' : ''), i => (colOf[i] === undefined ? '' : 'col ' + colOf[i])), L(sorted ? 'cells [col, row, val], sorted' : 'cells [col, row, val], in visiting order', cells.map(cellText)), L('out: one list per column', out.map(l => `[${l.join(', ')}]`))];
    s(3, q.length ? `q holds the root ${N[0].v} with column 0. row = 0. cells will get one record for every node.` : 'The tree is empty, so q is empty and the loop never runs.', show(-1), [['row', row]]);
    while (q.length) {
      next = [];
      for (const node of q) {
        const n = N[node], col = colOf[node], parts = [];
        cells.push([col, row, n.v, node]); rowOf[node] = row;
        if (n.l >= 0) { colOf[n.l] = col - 1; next.push(n.l); parts.push(`left child ${N[n.l].v} goes to column ${col - 1}`); }
        if (n.r >= 0) { colOf[n.r] = col + 1; next.push(n.r); parts.push(`right child ${N[n.r].v} goes to column ${col + 1}`); }
        const side = n.l >= 0 ? 'left' : 'right', kid = n.l >= 0 ? col - 1 : col + 1;
        const ask = parts.length && asked++ < 3 ? { ask: { q: `Node ${n.v} is in column ${col}. Which column does its ${side} child get?`, right: String(kid), wrong: [String(2 * col - kid), String(col)] } } : {};
        s(9, `Node ${n.v} is at row ${row}, column ${col}: record [${col}, ${row}, ${n.v}]. ${parts.length ? 'Its ' + parts.join(', its ') + '.' : 'It has no children.'}`, show(node), [['row', row], ['col', col], ['val', n.v]], ask);
      }
      q.forEach(i => old.add(i)); q = next; next = []; row++;
      s(12, q.length ? `q = next and row = ${row}. The next level is [${v(q).join(', ')}].` : `q = next, and next is empty, so the loop stops. All ${plural(cells.length, 'node')} have a record.`, show(-1), [['row', row]]);
    }
    // A pair that shares its place and has two different values: the sort must decide between them.
    let tie = null;
    for (let a = 0; a < cells.length && !tie; a++) for (let b = a + 1; b < cells.length && !tie; b++) if (cells[a][0] === cells[b][0] && cells[a][1] === cells[b][1] && cells[a][2] !== cells[b][2]) tie = [cells[a], cells[b]];
    const small = tie ? Math.min(tie[0][2], tie[1][2]) : 0, big = tie ? Math.max(tie[0][2], tie[1][2]) : 0;
    const ask = tie ? { ask: { q: `Values ${tie[0][2]} and ${tie[1][2]} are both at row ${tie[0][1]}, column ${tie[0][0]}. Which one comes first in that column?`, right: `${small}, the smaller value`, wrong: [`${big}, the larger value`, 'Only one of them is kept'] } } : {};
    const tieIds = tie ? [tie[0][3], tie[1][3]] : null;
    cells = cells.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]); sorted = true;
    if (cells.length) s(14, `Sort the records by column, then row, then value.${tie ? ` ${tie[0][2]} and ${tie[1][2]} share row ${tie[0][1]}, column ${tie[0][0]}, so the smaller value ${small} comes first.` : ' The leftmost column is now first, and each column runs from top to bottom.'}`, show(-1, tieIds), [], ask);
    let lastCol = null;
    if (cells.length) s(16, 'out is empty and lastCol is null. No column equals null, so the first record will start a new list.', show(-1), [['lastCol', 'null']]);
    for (const [col, r, val, id] of cells) {
      const fresh = col !== lastCol;
      if (fresh) { out.push([]); lastCol = col; }
      out[out.length - 1].push(val);
      s(19, fresh ? `Record [${col}, ${r}, ${val}]: column ${col} is new, so a new list starts. ${val} is its first value.` : `Record [${col}, ${r}, ${val}]: still column ${col}, so ${val} joins the last list, after the values already in it.`, show(id), [['col', col], ['val', val], ['lastCol', lastCol]]);
    }
    s(21, out.length ? `Return ${plural(out.length, 'column')}, from left to right: ${out.map(l => `[${l.join(', ')}]`).join(', ')}.` : 'Return an empty list: an empty tree has no columns.', show(-1), [], { end: true });
    F.res = out; return F;
  },
});
})();
