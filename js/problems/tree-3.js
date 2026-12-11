// Trees and binary search trees, part 3: level sums, lowest common ancestor, in-order on a BST, building from traversals.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tree-3.js
(() => {
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// n different values from 1..max, in random order.
const distinct = (n, max) => shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, n);
// A random BST with n different values, as a level-order array.
const bst = (n, max = 30) => {
  let root = null;
  const ins = (t, v) => { if (!t) return { val: v, left: null, right: null }; if (v < t.val) t.left = ins(t.left, v); else t.right = ins(t.right, v); return t; };
  distinct(n, max).forEach(v => { root = ins(root, v); });
  return DSA.tree.to(root);
};
// Every node index in the subtree under node i (i included).
const under = (tr, i) => (i < 0 ? [] : [i].concat(under(tr, tr.nodes[i].l), under(tr, tr.nodes[i].r)));
const others = (right, list) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : ['Nothing']; };
const inf = v => (v === Infinity ? '∞' : v === -Infinity ? '−∞' : v);

// ---- Level by level with a queue
DSA.problem({
  num: 1161,
  ask: 'The root of a binary tree is level 1, its children are level 2, and so on. Add up the values on each level. Return the level with the largest sum. If two levels tie, return the smaller level number.',
  signals: ['The question is about whole levels, not about paths or subtrees.', 'You need one number for each level: here, the sum of its values.'],
  hints: ['Which traversal meets all nodes of level 1, then all of level 2, then all of level 3?', 'Keep one whole level in a list. Walk it to get its sum and to collect the children, which form the next level.', 'Compare each level sum with the best sum so far. Replace the best only when the new sum is strictly larger, so the first level wins a tie.'],
  idea: 'A level-by-level walk holds exactly one level at a time, so the sum of that list is the sum of the level. Levels come in order 1, 2, 3. A strictly larger test therefore keeps the smallest level among equal sums.',
  steps: ['Put the root in the list q. Set level = 1, best = 1 and bestSum = −Infinity.', 'Walk q: add every value to sum and push every child into next.', 'If sum is larger than bestSum, remember sum and this level.', 'Replace q with next and add 1 to level.', 'When q is empty, return best.'],
  cx: 'O(n) time. O(w) space, where w is the largest number of nodes on one level.',
  traps: ['Starting bestSum at 0. Values can be negative, so every level sum may be below 0. Start at −Infinity.', 'Using >= in the comparison. Then a later level with the same sum wins, but the smallest level is asked for.', 'Counting levels from 0. This problem calls the root level 1.'],
  follow: 'Can you do it with depth-first search? Yes: pass the depth down and add each value to sums[depth]. Then scan sums for the first largest entry. It is O(n) too, with O(height) stack space.',
  fn: 'maxLevelSum',
  code: [
    'function maxLevelSum(root) {',
    '  let q = [root], level = 1;',
    '  let best = 1, bestSum = -Infinity;',
    '  while (q.length) {',
    '    let sum = 0;',
    '    const next = [];                 // the children of this level',
    '    for (const node of q) {',
    '      sum += node.val;',
    '      if (node.left) next.push(node.left);',
    '      if (node.right) next.push(node.right);',
    '    }',
    '    if (sum > bestSum) { bestSum = sum; best = level; }   // not >=: first level wins a tie',
    '    q = next; level++;',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [1, 7, 0, 7, -8, null, null] }, { lv: [5, 2, 3, null, 4, 1, null, -6] }, { lv: [-3, -1, -2, 4] }],
  gen: () => ({ lv: randLevel(3 + rnd(7), -9, 9) }),
  tests: [[{ lv: [1, 7, 0, 7, -8, null, null] }, 2], [{ lv: [989, null, 10250, 98693, -89388, null, null, null, -32127] }, 2], [{ lv: [-5] }, 1], [{ lv: [-3, -1, -2] }, 1], [{ lv: [2, 1, 1, 3] }, 3], [{ lv: [4, 1, 3] }, 1]],
  // Slow and independent: depth-first walk that adds each value to the total of its depth, then a scan.
  brute: d => { const sums = []; const go = (n, dep) => { if (!n) return; sums[dep] = (sums[dep] || 0) + n.val; go(n.left, dep + 1); go(n.right, dep + 1); }; go(DSA.tree.from(d.lv), 0); let at = 0; sums.forEach((v, i) => { if (v > sums[at]) at = i; }); return at + 1; },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), done = new Set(), sums = [];
    let q = [tr.root], level = 1, best = 1, bestSum = -Infinity, bestNodes = [], next = [], sum = 0, cur = -1;
    const show = () => [
      TR('tree', tr, i => (i === cur ? 'on' : q.includes(i) ? 'sel' : next.includes(i) ? 'r2' : bestNodes.includes(i) ? 'hit' : done.has(i) ? 'pre' : '')),
      L('q (level ' + level + ')', q.map(i => N[i].v), 'queue'), L('next', next.map(i => N[i].v), 'queue'),
      L('level sums', sums.map((v, i) => `level ${i + 1}: ${v}`)),
    ];
    const vars = () => [['level', level], ['sum', sum], ['best', best], ['bestSum', inf(bestSum)]];
    s(3, `q holds level 1, which is only the root ${N[tr.root].v}. bestSum starts at −∞, because a level sum can be negative.`, show(), vars());
    while (q.length) {
      sum = 0; next = [];
      for (const i of q) {
        cur = i; sum += N[i].v;
        const kids = [N[i].l, N[i].r].filter(x => x >= 0);
        next.push(...kids);
        s(10, `Add ${N[i].v}: sum = ${sum}. ${kids.length ? `Its ${kids.length === 1 ? 'child ' : 'children '}${kids.map(k => N[k].v).join(' and ')} go${kids.length === 1 ? 'es' : ''} into next.` : 'It has no children.'}`, show(), vars());
      }
      cur = -1; sums.push(sum);
      const wins = sum > bestSum, oldBest = best, oldSum = bestSum;
      const ask = level <= 4 ? { ask: { q: `Level ${level} has sum ${sum}. bestSum is ${inf(bestSum)}${bestSum === -Infinity ? '' : ' from level ' + best}. What happens?`, right: wins ? `Level ${level} becomes the best` : `The best stays level ${best}`, wrong: [wins ? (bestSum === -Infinity ? 'Nothing is saved yet' : `The best stays level ${best}`) : `Level ${level} becomes the best`] } } : {};
      if (wins) { bestSum = sum; best = level; bestNodes = q.slice(); }
      s(12, wins ? `${sum} is larger than ${inf(oldSum)}. Level ${level} is the best so far.` : sum === oldSum ? `${sum} is equal to bestSum, not larger. Level ${oldBest} came first, so it stays the best.` : `${sum} is not larger than ${oldSum}. Level ${oldBest} stays the best.`, show(), vars(), ask);
      q.forEach(i => done.add(i));
      q = next; next = []; level++; sum = 0;
      s(13, q.length ? `The children become the new q. Now it holds all of level ${level}: ${q.map(i => N[i].v).join(', ')}.` : 'next is empty, so q is empty. There is no deeper level and the loop stops.', show(), vars());
    }
    s(15, `Return ${best}. Level ${best} has the largest sum, ${bestSum}.`, show(), [['best', best], ['bestSum', bestSum]], { end: true });
    F.res = best; return F;
  },
});

// ---- Lowest common ancestor
DSA.problem({
  num: 235,
  ask: 'In a binary search tree, find the lowest node that has both p and q below it. A node also counts as below itself. Both p and q are in the tree.',
  signals: ['The tree is a binary search tree, so one comparison tells you which side a value is on.', 'Two nodes are given and you need the place where their paths from the root separate.'],
  hints: ['In a search tree, how can you tell on which side of a node p lies without looking at that side?', 'If p and q are both smaller than the node, both are in its left subtree. The answer must be there too.', 'Walk down from the root. Go left if both are smaller, go right if both are larger. Otherwise stop: this node is the answer.'],
  idea: 'While p and q are on the same side, every common ancestor further down is on that side too. At the first node where they split, or that equals one of them, no lower node holds both. That node is the lowest common ancestor.',
  steps: ['Start at the root.', 'If both p and q are smaller than the node, move to its left child.', 'If both are larger, move to its right child.', 'Otherwise return the node.'],
  cx: 'O(h) time for a tree of height h, O(1) space. A balanced tree has h near log n.',
  traps: ['Forgetting that a node can be its own ancestor. If the node equals p or q, it is the answer.', 'Assuming p is smaller than q. Test "both smaller" and "both larger", then the order does not matter.', 'Using the general tree method that visits every node. It works, but it wastes the search tree order.'],
  follow: 'The real function gets p and q as node objects and returns a node. Here the test passes two values and reads the value of the result. For a tree with no order, see problem 236.',
  fn: 'lowestCommonAncestor',
  code: [
    'function lowestCommonAncestor(root, p, q) {',
    '  let node = root;',
    '  while (node) {',
    '    if (p.val < node.val && q.val < node.val) node = node.left;         // both on the left',
    '    else if (p.val > node.val && q.val > node.val) node = node.right;   // both on the right',
    '    else return node;                // they split here, or node is p or q',
    '  }',
    '  return null;',
    '}',
  ],
  call: (f, d) => { const root = DSA.tree.from(d.lv); const find = (n, v) => (!n ? null : n.val === v ? n : find(n.left, v) || find(n.right, v)); return f(root, find(root, d.p), find(root, d.q)).val; },
  presets: [{ lv: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 3, q: 5 }, { lv: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 2, q: 8 }, { lv: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 9, q: 7 }],
  gen: () => { const lv = bst(2 + rnd(7)), vals = shuffle(lv.filter(x => x !== null)); return { lv, p: vals[0], q: vals[1] }; },
  tests: [[{ lv: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 2, q: 8 }, 6], [{ lv: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 2, q: 4 }, 2], [{ lv: [2, 1], p: 2, q: 1 }, 2], [{ lv: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 5, q: 3 }, 4], [{ lv: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 7, q: 9 }, 8]],
  // Slow and independent: ignore the order. List the ancestors of p and of q by parent links, take the first shared one.
  brute: d => { const tr = buildTree(d.lv), par = {}; tr.nodes.forEach((n, i) => { if (n.l >= 0) par[n.l] = i; if (n.r >= 0) par[n.r] = i; }); const up = v => { const out = []; let x = tr.nodes.findIndex(n => n.v === v); while (x !== undefined) { out.push(x); x = par[x]; } return out; }; const aq = new Set(up(d.q)); return tr.nodes[up(d.p).find(x => aq.has(x))].v; },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), p = d.p, q = d.q, gone = new Set(), path = [];
    let node = tr.root, ans = -1;
    const show = () => [TR('search tree (p and q are orange)', tr, i => (i === ans ? 'hit' : i === node ? 'on' : N[i].v === p || N[i].v === q ? 'r2' : gone.has(i) ? 'out' : ''), i => [N[i].v === p ? 'p' : '', N[i].v === q ? 'q' : '', i === node && i !== ans ? 'node' : ''].filter(Boolean).join(', ')), L('path from the root', path.map(i => N[i].v))];
    const vars = () => [['p', p], ['q', q], ['node', node < 0 ? 'null' : N[node].v]];
    path.push(node);
    s(2, `Start at the root ${N[node].v}. Look for the first node where p = ${p} and q = ${q} are not on the same side.`, show(), vars());
    while (node >= 0) {
      const v = N[node].v, L0 = 'Go to the left child', R0 = 'Go to the right child', S0 = 'Stop: this node is the answer';
      const right = p < v && q < v ? L0 : p > v && q > v ? R0 : S0;
      const ask = { ask: { q: `node = ${v}, p = ${p}, q = ${q}. What does the loop do?`, right, wrong: [L0, R0, S0].filter(x => x !== right) } };
      if (p < v && q < v) {
        [node].concat(under(tr, N[node].r)).forEach(i => gone.add(i)); node = N[node].l; path.push(node);
        s(4, `${p} and ${q} are both smaller than ${v}. Both are in the left subtree, so the answer is there too. Move to ${N[node].v}.`, show(), vars(), ask);
      } else if (p > v && q > v) {
        [node].concat(under(tr, N[node].l)).forEach(i => gone.add(i)); node = N[node].r; path.push(node);
        s(5, `${p} and ${q} are both larger than ${v}. Both are in the right subtree, so the answer is there too. Move to ${N[node].v}.`, show(), vars(), ask);
      } else {
        ans = node;
        const why = v === p || v === q ? `${v} is ${v === p ? 'p' : 'q'} itself, and the other node is below it` : `${Math.min(p, q)} is smaller than ${v} and ${Math.max(p, q)} is larger, so they go to different sides`;
        s(6, `Stop at ${v}: ${why}. No lower node has both. Return ${v}.`, show(), vars(), Object.assign({ end: true }, ask));
        F.res = v; return F;
      }
    }
    return F;
  },
});

DSA.problem({
  num: 236, anim: 'lca',
  ask: 'In a binary tree with no special order, find the lowest node that has both p and q below it. A node counts as below itself. Both nodes are in the tree.',
  signals: ['Two nodes of a plain binary tree, and you need the deepest node above both.', 'There is no order and no parent pointer, so the answer must come back up from the subtrees.'],
  hints: ['Stand at one node. What do you need to know about its left side and its right side to decide if it is the answer?', 'Let every subtree report one thing: a node if it holds p or q, or nothing. If both sides report a node, they split here.', 'Return the node itself if it is null, p or q. Otherwise ask both children. Two results: return this node. One result: pass it up.'],
  idea: 'Each call reports p, q, their meeting point, or null. The first node that gets a report from both sides is where the two paths join. Above it only one side reports, so that node travels up unchanged.',
  steps: ['If the node is null, p or q, return it.', 'Get the result of the left child and of the right child.', 'If both results are not null, return this node.', 'Otherwise return the result that is not null, or null if both are.'],
  cx: 'O(n) time. O(h) space for the call stack, where h is the height of the tree.',
  traps: ['Thinking the early return at p is wrong when q is below p. It is right: then p is the answer, and p is what travels up.', 'Comparing values instead of nodes. In the real problem, p and q are node objects, so compare with ===.', 'Using this when p or q may be missing. Then one found node is returned as if it were the answer.'],
  follow: 'What if p or q may be missing? Do not return early. Search both sides first and count how many of p and q were found. Accept the answer only when the count is 2.',
});

// ---- In-order means sorted
DSA.problem({
  num: 173,
  ask: 'Build an iterator over a binary search tree. Each call to next returns the next smallest value. hasNext says if a value is left. Use memory for about one root-to-leaf path only, not for all values.',
  signals: ['Values of a search tree are wanted in sorted order, one at a time.', 'The memory limit is the height of the tree, so you cannot copy all values into an array first.'],
  hints: ['An in-order walk gives the values in sorted order. How can you pause that walk after every value?', 'A recursive walk remembers the nodes it will come back to. Keep those nodes on your own stack instead.', 'Push the root and then every left child on the way down. For next, pop a node, then push its right child and all left children below that. Return the popped value.'],
  idea: 'The stack holds a path of nodes whose values are not returned yet. Each node on it is smaller than the node below it, so the top is the smallest value left. After a node is returned, the next larger values are in its right subtree, starting at the leftmost node there.',
  steps: ['Write a helper pushLeft: push a node, move to its left child, and repeat until there is no node.', 'Constructor: call pushLeft with the root.', 'next: pop a node. Call pushLeft with its right child. Return the value of the popped node.', 'hasNext: return true if the stack is not empty.'],
  cx: 'next is O(1) on average over all calls (amortised), because each node is pushed once and popped once. hasNext is O(1). Space is O(h) for height h.',
  traps: ['Calling pushLeft on the popped node again and not on its right child. That pushes the same nodes forever.', 'Saying next is O(1) in the worst case. One call can push a whole path. It is O(1) only on average over all calls.', 'Copying all values into an array in the constructor. It works, but it uses O(n) memory and breaks the limit.'],
  follow: 'How would you add hasPrev and prev? Keep the values already returned in a list with a position. prev moves the position back. next moves it forward and only uses the stack when it is at the end.',
  fn: 'BSTIterator',
  code: [
    'class BSTIterator {',
    '  constructor(root) {',
    '    this.stack = [];                 // nodes waiting to be returned, smallest on top',
    '    this.pushLeft(root);',
    '  }',
    '  pushLeft(node) {                   // push node and the whole left path below it',
    '    while (node) {',
    '      this.stack.push(node);',
    '      node = node.left;',
    '    }',
    '  }',
    '  next() {',
    '    const node = this.stack.pop();   // the smallest value not returned yet',
    '    this.pushLeft(node.right);       // the next larger values are in its right subtree',
    '    return node.val;',
    '  }',
    '  hasNext() {',
    '    return this.stack.length > 0;',
    '  }',
    '}',
  ],
  call: (C, d) => DSA.ops(C, { init: [DSA.tree.from(d.init[0])], ops: d.ops }),
  presets: [
    { init: [[7, 3, 15, null, null, 9, 20]], ops: [['next'], ['next'], ['hasNext'], ['next'], ['hasNext'], ['next'], ['hasNext'], ['next'], ['hasNext']] },
    { init: [[5, 2, 8, 1, 4, null, null, null, null, 3]], ops: [['next'], ['next'], ['next'], ['next'], ['hasNext'], ['next']] },
    { init: [[4, null, 6, 5]], ops: [['hasNext'], ['next'], ['next'], ['next'], ['hasNext']] },
  ],
  gen: () => { const n = 1 + rnd(7), ops = [], m = 3 + rnd(6); let left = n; for (let i = 0; i < m; i++) { if (left > 0 && Math.random() < 0.7) { ops.push(['next']); left--; } else ops.push(['hasNext']); } return { init: [bst(n)], ops }; },
  tests: [
    [{ init: [[7, 3, 15, null, null, 9, 20]], ops: [['next'], ['next'], ['hasNext'], ['next'], ['hasNext'], ['next'], ['hasNext'], ['next'], ['hasNext']] }, [3, 7, true, 9, true, 15, true, 20, false]],
    [{ init: [[]], ops: [['hasNext']] }, [false]],
    [{ init: [[1]], ops: [['hasNext'], ['next'], ['hasNext']] }, [true, 1, false]],
    [{ init: [[3, 1, null, null, 2]], ops: [['next'], ['next'], ['next'], ['hasNext']] }, [1, 2, 3, false]],
    [{ init: [[1, null, 2, null, 3]], ops: [['next'], ['hasNext'], ['next'], ['next'], ['hasNext']] }, [1, true, 2, 3, false]],
  ],
  // Slow and independent: sort all values up front and walk the sorted array with an index.
  brute: d => { const vals = d.init[0].filter(x => x !== null).sort((a, b) => a - b); let i = 0; return d.ops.map(([m]) => (m === 'next' ? vals[i++] : i < vals.length)); },
  run(d) {
    const tr = buildTree(d.init[0]), N = tr.nodes, F = [], s = rec(F), st = [], res = [], gone = new Set();
    let cur = -1, opVar = ['call', 'constructor'];
    const show = () => [TR('search tree', tr, i => (i === cur ? 'on' : st.includes(i) ? 'sel' : gone.has(i) ? 'pre' : '')), L('this.stack', st.map(i => N[i].v), 'stack'), L('results so far', res.map(String))];
    const vars = () => [opVar, ['stack size', st.length]];
    const pushLeft = from => { const added = []; let x = from; while (x >= 0) { st.push(x); added.push(N[x].v); cur = x; const nx = N[x].l; s(9, `Push ${N[x].v}. ${nx >= 0 ? `Then move to its left child ${N[nx].v}, which is smaller.` : 'It has no left child, so pushLeft stops here.'}`, show(), vars()); x = nx; } return added; };
    s(3, 'The stack starts empty. It will hold the nodes whose value is still to be returned, with the smallest on top.', show(), vars());
    const first = pushLeft(tr.root); cur = -1;
    s(4, first.length ? `The constructor pushed the left path from the root: ${first.join(', ')}. The top, ${first[first.length - 1]}, is the smallest value in the tree.` : 'The tree is empty, so nothing was pushed.', show(), vars());
    let asked = 0, askedHas = false;
    d.ops.forEach(([m], idx) => {
      opVar = ['call ' + (idx + 1), m + '()'];
      if (m === 'hasNext') {
        const r = st.length > 0; cur = -1;
        const ask = askedHas ? {} : { ask: { q: `hasNext() is called. The stack holds ${st.length} node${st.length === 1 ? '' : 's'}. What does it return?`, right: String(r), wrong: [String(!r)] } }; askedHas = true;
        res.push(r);
        s(18, `hasNext(): the stack has ${st.length} node${st.length === 1 ? '' : 's'}, so return ${r}. ${r ? 'The top is the next value.' : 'Every value was returned.'}`, show(), vars(), ask);
        return;
      }
      const top = st[st.length - 1], below = st.length > 1 ? N[st[st.length - 2]].v : null;
      const ask = asked++ < 4 ? { ask: { q: `next() is called. The stack from bottom to top is [${st.map(i => N[i].v).join(', ')}]. Which value is returned?`, right: String(N[top].v), wrong: others(N[top].v, [below, N[top].r >= 0 ? N[N[top].r].v : null, N[tr.root].v, N[top].v + 1].filter(x => x !== null)) } } : {};
      const node = st.pop(); cur = node;
      s(13, `next(): pop ${N[node].v}. Everything smaller was returned before, so ${N[node].v} is the next value.`, show(), vars(), ask);
      const r = N[node].r;
      if (r >= 0) { const added = pushLeft(r); cur = node; s(14, `pushLeft on the right child of ${N[node].v} pushed ${added.join(', ')}. The values that come right after ${N[node].v} are in that subtree, and the top, ${added[added.length - 1]}, is the smallest of them.`, show(), vars()); }
      else s(14, `${N[node].v} has no right child, so pushLeft pushes nothing. ${st.length ? `The next value is the new top, ${N[st[st.length - 1]].v}.` : 'The stack is now empty.'}`, show(), vars());
      gone.add(node); res.push(N[node].v);
      s(15, `Return ${N[node].v}.`, show(), vars());
    });
    cur = -1; opVar = ['call', 'done'];
    s(d.ops.length && d.ops[d.ops.length - 1][0] === 'next' ? 15 : 18, `All calls are done. The results are [${res.join(', ')}]. Each node was pushed once and popped at most once.`, show(), vars(), { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 230, anim: 'kth',
  ask: 'Return the k-th smallest value of a binary search tree. k starts at 1, so k = 1 means the smallest value.',
  signals: ['A search tree and a question about rank or sorted position.', 'You need only the first k values in sorted order, not all of them.'],
  hints: ['In which order does an in-order walk visit the values of a search tree?', 'In sorted order. So count the nodes as you visit them and stop at number k.', 'Use a stack. Push nodes while going left. Pop one node: that is the next value. Subtract 1 from k. At 0 return it, otherwise go to its right child.'],
  idea: 'In a search tree, everything on the left of a node is smaller and everything on the right is larger. An in-order walk visits left, node, right, so it meets the values from smallest to largest. The k-th node it meets is the answer.',
  steps: ['Start with an empty stack and cur at the root.', 'While cur is a node, push it and move to its left child.', 'Pop a node. It is the next value in sorted order.', 'Subtract 1 from k. If k is 0, return the value of this node.', 'Otherwise set cur to its right child and repeat.'],
  cx: 'O(h + k) time and O(h) space, where h is the height of the tree.',
  traps: ['Walking the whole tree into an array first. It is correct but does O(n) work when k is small.', 'With recursion, forgetting to stop after the answer is found. The walk then goes on and may overwrite the result.', 'Counting from 0. k = 1 is the first popped node.'],
  follow: 'What if the tree changes often and k-th smallest is asked often? Store in every node the size of its left subtree. Then each query walks one path: O(h).',
});

DSA.problem({
  num: 530,
  ask: 'Given a binary search tree with at least two nodes, return the smallest difference between the values of any two different nodes.',
  signals: ['A search tree and a question about values that are close to each other.', 'In sorted order, the two closest values are always neighbours.'],
  hints: ['If the values were in a sorted array, which pairs would you need to compare?', 'Only neighbours. An in-order walk of a search tree visits the values in sorted order, so each node needs only the value visited just before it.', 'Walk in-order and keep prev, the last visited value. At each node, compare its value minus prev with the best. Then set prev to this value.'],
  idea: 'Take any two values that are not neighbours in sorted order. A value lies between them, and it is closer to each of them than they are to each other. So the smallest difference is between two sorted neighbours, and in-order gives exactly those pairs.',
  steps: ['Set prev to null and best to Infinity.', 'Visit the left subtree.', 'If prev is not null, set best to the smaller of best and value − prev.', 'Set prev to the value of this node.', 'Visit the right subtree. After the walk, return best.'],
  cx: 'O(n) time. O(h) space for the call stack, where h is the height of the tree.',
  traps: ['Comparing each node only with its two children. The closest value can be far away in the tree, such as the root and the leftmost node of its right subtree.', 'Testing "if (prev)" when a value can be 0. Zero is falsy, so compare prev with null.', 'Keeping prev as a parameter of the recursive call. It must be shared by all calls, so keep it outside.'],
  follow: 'What if the tree is not a search tree? Then in-order is not sorted. Collect all values, sort them and compare neighbours: O(n log n). Problem 783 is this same problem under another name.',
  fn: 'getMinimumDifference',
  code: [
    'function getMinimumDifference(root) {',
    '  let prev = null, best = Infinity;  // prev = the value visited just before',
    '  const visit = node => {',
    '    if (!node) return;',
    '    visit(node.left);                // all smaller values first',
    '    if (prev !== null) best = Math.min(best, node.val - prev);',
    '    prev = node.val;',
    '    visit(node.right);',
    '  };',
    '  visit(root);',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [10, 4, 20, 1, 9, 14] }, { lv: [4, 2, 6, 1, 3] }, { lv: [1, null, 12, 8] }],
  gen: () => ({ lv: bst(2 + rnd(7), 40) }),
  tests: [[{ lv: [4, 2, 6, 1, 3] }, 1], [{ lv: [1, 0, 48, null, null, 12, 49] }, 1], [{ lv: [0, null, 7] }, 7], [{ lv: [10, 4, 20, 1, 9, 14] }, 1], [{ lv: [236, 104, 701, null, 227, null, 911] }, 9]],
  // Slow and independent: compare every pair of values.
  brute: d => { const v = d.lv.filter(x => x !== null); let best = Infinity; for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) best = Math.min(best, Math.abs(v[i] - v[j])); return best; },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), seen = [];
    let prev = null, prevAt = -1, best = Infinity, pair = [], cur = -1, asked = 0;
    const show = () => [TR('search tree', tr, i => (i === cur ? 'on' : i === prevAt ? 'r2' : pair.includes(i) ? 'hit' : seen.includes(i) ? 'pre' : ''), i => (i === prevAt && i !== cur ? 'prev' : '')), L('visited so far (sorted order)', seen.map(i => N[i].v))];
    const vars = () => [['prev', prev === null ? 'null' : prev], ['best', inf(best)]];
    s(2, 'Nothing is visited yet, so prev is null. best starts at ∞, so the first real difference replaces it.', show(), vars());
    const visit = i => {
      if (i < 0) return;
      const v = N[i].v;
      if (N[i].l >= 0) { cur = i; s(5, `At ${v}: visit its left subtree first. Every value there is smaller than ${v}.`, show(), vars()); visit(N[i].l); }
      cur = i;
      if (prev !== null) {
        const diff = v - prev, nb = Math.min(best, diff);
        const ask = asked++ < 4 ? { ask: { q: `Now at ${v}. prev = ${prev} and best = ${inf(best)}. What is best after this line?`, right: String(inf(nb)), wrong: others(inf(nb), [inf(best), diff, nb + 1, v]) } } : {};
        const better = diff < best; if (better) pair = [prevAt, i]; best = nb;
        s(6, `${v} − ${prev} = ${diff}. ${better ? `That is smaller than before, so best = ${best}.` : `That is not smaller than ${best}, so best stays ${best}.`}`, show(), vars(), ask);
      }
      const wasNull = prev === null; prev = v; prevAt = i; seen.push(i);
      s(7, wasNull ? `${v} is the smallest value and the first one visited. There is nothing to compare with yet, so only set prev = ${v}.` : `prev = ${v}. The next visited value is its neighbour in sorted order.`, show(), vars());
      if (N[i].r >= 0) { s(8, `Now visit the right subtree of ${v}. Its leftmost value comes next in sorted order.`, show(), vars()); visit(N[i].r); }
    };
    visit(tr.root);
    cur = -1; prevAt = -1;
    s(11, `Return ${best}. The closest pair is ${pair.map(i => N[i].v).join(' and ')}, two neighbours in sorted order.`, show(), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

// ---- Build a tree from traversals
DSA.problem({
  num: 105, anim: 'build',
  ask: 'You get the preorder and the inorder list of the same binary tree. All values are different. Build the tree and return its root.',
  signals: ['Two traversal lists of one tree, and the tree itself is asked for.', 'One list tells you the root first. The other list tells you what is left and right of a root.'],
  hints: ['Which value in the preorder list do you know for sure is the root of the whole tree?', 'The first one. Find it in the inorder list: everything before it is the left subtree, everything after it is the right subtree.', 'Recurse on a range of inorder. Take the next unused preorder value as the root, split the range at its position, build left first, then right.'],
  idea: 'Preorder writes a root, then its whole left subtree, then its whole right subtree. So the next unused preorder value is always the root of the part being built. Inorder then shows which values belong to its left and to its right.',
  steps: ['Store the index of every value of inorder in a map.', 'Keep a pointer p at the start of preorder.', 'To build a range lo to hi of inorder: if it is empty, return null.', 'Take preorder[p] as the root and move p forward. Find its index m in the map.', 'Build the left child from lo to m − 1, then the right child from m + 1 to hi.'],
  cx: 'O(n) time with the map. O(n) space for the map and the call stack.',
  traps: ['Searching inorder with indexOf in every call. That makes the whole method O(n²).', 'Building the right child before the left one. Preorder lists the left subtree first, so the pointer would read wrong roots.', 'Copying sub-arrays with slice in every call. Pass two indexes instead.'],
  follow: 'Why must the values be different? With equal values, the root cannot be found in inorder for sure. Problem 106 does the same with postorder: read it from the end and build right first.',
});

DSA.problem({
  num: 106,
  ask: 'You get the inorder and the postorder list of the same binary tree. All values are different. Build the tree and return its root.',
  signals: ['Two traversal lists of one tree, and the tree itself is asked for.', 'Postorder puts every root after its two subtrees, so roots are found from the end.'],
  hints: ['Where in the postorder list is the root of the whole tree?', 'It is the last value. Find it in inorder to split the rest into left and right. Just before the root, postorder holds the whole right subtree.', 'Read postorder from the end. Each value is the root of the inorder range being built. Split the range at its position. Build the right child first, then the left.'],
  idea: 'Postorder is left subtree, right subtree, root. Read from the end, it is root, right subtree, left subtree. So the last unused value is the root of the current part, and the right part must be built before the left one.',
  steps: ['Store the index of every value of inorder in a map.', 'Keep a pointer p at the last index of postorder.', 'To build a range lo to hi of inorder: if it is empty, return null.', 'Take postorder[p] as the root and move p back. Find its index m in the map.', 'Build the right child from m + 1 to hi, then the left child from lo to m − 1.'],
  cx: 'O(n) time with the map. O(n) space for the map and the call stack.',
  traps: ['Building the left child first, as in problem 105. Read from the end, the right subtree comes first, so the pointer would read wrong roots.', 'Searching inorder with indexOf in every call. That makes the whole method O(n²).', 'Copying sub-arrays with slice in every call. Pass two indexes instead.'],
  follow: 'Can you build a tree from preorder and postorder only? Not always in one way: a node with one child looks the same as left or right. Problem 889 accepts any valid tree.',
  fn: 'buildTree',
  code: [
    'function buildTree(inorder, postorder) {',
    '  const at = new Map();                    // value -> its index in inorder',
    '  inorder.forEach((v, i) => at.set(v, i));',
    '  let p = postorder.length - 1;            // the last unused value is the next root',
    '  const build = (lo, hi) => {              // build the subtree from inorder[lo..hi]',
    '    if (lo > hi) return null;',
    '    const root = { val: postorder[p--], left: null, right: null };',
    '    const m = at.get(root.val);            // left part | root | right part',
    '    root.right = build(m + 1, hi);         // right first: read backwards, right comes first',
    '    root.left = build(lo, m - 1);',
    '    return root;',
    '  };',
    '  return build(0, inorder.length - 1);',
    '}',
  ],
  call: (f, d) => DSA.tree.to(f(d.inorder, d.postorder)),
  presets: [{ inorder: [9, 3, 15, 20, 7], postorder: [9, 15, 7, 20, 3] }, { inorder: [4, 2, 5, 1, 6, 3], postorder: [4, 5, 2, 6, 3, 1] }, { inorder: [1, 2, 3], postorder: [3, 2, 1] }],
  gen: () => {
    const vals = distinct(1 + rnd(7), 20); let root = null;
    const ins = (t, v) => { if (!t) return { v, l: null, r: null }; if (Math.random() < 0.5) t.l = ins(t.l, v); else t.r = ins(t.r, v); return t; };
    vals.forEach(v => { root = ins(root, v); });
    const inorder = [], postorder = [];
    const io = t => { if (!t) return; io(t.l); inorder.push(t.v); io(t.r); }, po = t => { if (!t) return; po(t.l); po(t.r); postorder.push(t.v); };
    io(root); po(root); return { inorder, postorder };
  },
  tests: [[{ inorder: [9, 3, 15, 20, 7], postorder: [9, 15, 7, 20, 3] }, [3, 9, 20, null, null, 15, 7]], [{ inorder: [-1], postorder: [-1] }, [-1]], [{ inorder: [2, 1], postorder: [2, 1] }, [1, 2]], [{ inorder: [1, 2, 3], postorder: [3, 2, 1] }, [1, null, 2, null, 3]], [{ inorder: [3, 2, 1], postorder: [3, 2, 1] }, [1, 2, null, 3]], [{ inorder: [2, 1, 3], postorder: [2, 3, 1] }, [1, 2, 3]], [{ inorder: [4, 2, 5, 1, 6, 3], postorder: [4, 5, 2, 6, 3, 1] }, [1, 2, 3, 4, 5, 6]]],
  // Slow and independent: copy sub-arrays. The root is the last postorder value; the left part has as many values in both lists.
  brute: d => { const mk = (ino, post) => { if (!ino.length) return null; const v = post[post.length - 1], k = ino.indexOf(v); return { val: v, left: mk(ino.slice(0, k), post.slice(0, k)), right: mk(ino.slice(k + 1), post.slice(k, post.length - 1)) }; }; return DSA.tree.to(mk(d.inorder, d.postorder)); },
  run(d) {
    const ino = d.inorder, post = d.postorder, at = new Map(), F = [], s = rec(F), nodes = [];
    ino.forEach((v, i) => at.set(v, i));
    let p = post.length - 1, root = -1, cur = -1, askedRoot = 0, askedSide = 0;
    // Draw each node under its inorder position, so nodes never move while the tree grows.
    const tree = () => { const t = { nodes: nodes.map(n => ({ v: n.v, l: n.l, r: n.r, x: at.get(n.v), y: n.dep })), root }; return t; };
    const show = (lo, hi, m) => [
      A('postorder (read from the end: the last unused value is the next root)', post, { cls: i => (i > p ? 'pre' : i === p ? 'on' : ''), ptrs: p >= 0 ? [{ n: 'p', i: p, c: 'p1' }] : [] }),
      A('inorder (the range being built is marked)', ino, { cls: i => (i === m ? 'hit' : i >= lo && i <= hi ? 'sel' : '') }),
      TR('tree so far', tree(), i => (i === cur ? 'on' : '')),
    ];
    const part = (lo, hi) => (lo > hi ? 'nothing' : `[${ino.slice(lo, hi + 1).join(', ')}]`);
    s(4, p < 0 ? 'Both lists are empty, so there is nothing to build.' : `The map knows where each value sits in inorder. p starts at the last index, ${p}. The last postorder value, ${post[p]}, is the root of the whole tree.`, show(0, ino.length - 1, -1), [['p', p]]);
    const build = (lo, hi, dep) => {
      if (lo > hi) return -1;
      const v = post[p], m = at.get(v), id = nodes.length;
      const rootWrong = []; [[post[0], 'the first postorder value'], [ino[lo], 'the first value of the range'], [ino[hi], 'the last value of the range']].forEach(([x, why]) => { if (x !== v && !rootWrong.some(w => w.startsWith(x + ':'))) rootWrong.push(`${x}: ${why}`); });
      const ask = lo < hi && askedRoot++ < 3 ? { ask: { q: `The range to build is ${part(lo, hi)}. Which value is its root?`, right: `${v}: the last unused postorder value`, wrong: rootWrong.slice(0, 2) } } : {};
      nodes.push({ v, l: -1, r: -1, dep }); if (root < 0) root = id; p--; cur = id;
      const vars = () => [['lo', lo], ['hi', hi], ['m', m], ['p', p]];
      s(8, `Take ${v} from the end of postorder: it is the root of ${part(lo, hi)}. In inorder it is at index ${m}, so ${part(lo, m - 1)} is on its left and ${part(m + 1, hi)} on its right.`, show(lo, hi, m), vars(), ask);
      const askSide = m < hi && lo < m && askedSide++ < 3 ? { ask: { q: `Root ${v} has a left part ${part(lo, m - 1)} and a right part ${part(m + 1, hi)}. The next unused postorder value is ${post[p]}. Which part is it the root of?`, right: 'The right part', wrong: ['The left part'] } } : {};
      if (m + 1 > hi) s(9, `The right part of ${v} is empty, so that call returns null at once. ${v} has no right child.`, show(lo, hi, m), vars());
      else { s(9, `Build the right part ${part(m + 1, hi)} first. Read backwards, postorder gives the right subtree before the left one.`, show(m + 1, hi, -1), vars(), askSide); const r = build(m + 1, hi, dep + 1); nodes[id].r = r; }
      cur = id;
      if (lo > m - 1) s(10, `The left part of ${v} is empty, so that call returns null at once. ${v} has no left child.`, show(lo, hi, m), vars());
      else { s(10, `The right side of ${v} is finished. Now build its left part ${part(lo, m - 1)}. Its root is the next unused value, ${post[p]}.`, show(lo, m - 1, -1), vars()); const l = build(lo, m - 1, dep + 1); nodes[id].l = l; }
      cur = id;
      if (nodes[id].l >= 0 || nodes[id].r >= 0) s(11, `Node ${v} is complete: left child ${nodes[id].l >= 0 ? nodes[nodes[id].l].v : 'null'}, right child ${nodes[id].r >= 0 ? nodes[nodes[id].r].v : 'null'}. ${id === root ? 'It is the root of the whole tree.' : 'Return it to its parent.'}`, show(lo, hi, m), vars());
      return id;
    };
    build(0, ino.length - 1, 0);
    cur = -1;
    const obj = i => (i < 0 ? null : { val: nodes[i].v, left: obj(nodes[i].l), right: obj(nodes[i].r) });
    s(13, !nodes.length ? 'Return null: an empty tree.' : `Return the root ${nodes[root].v}. All ${nodes.length} value${nodes.length === 1 ? ' is' : 's are'} placed. Each one was the root of its part once, so the work is O(n).`, show(-1, -2, -1), [['p', p]], { end: true });
    F.res = DSA.tree.to(obj(root)); return F;
  },
});
})();
