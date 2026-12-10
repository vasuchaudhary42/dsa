// Trees, part 4: write a tree as text and read it back, and "solve the children, then combine".
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tree-4.js
(() => {
// A name for the node at index i that cannot be confused when a value appears twice in the tree.
const namer = tr => {
  const par = {}, cnt = {};
  tr.nodes.forEach((n, i) => { cnt[n.v] = (cnt[n.v] || 0) + 1; if (n.l >= 0) par[n.l] = [i, 'left']; if (n.r >= 0) par[n.r] = [i, 'right']; });
  return i => { const v = tr.nodes[i].v; return i === tr.root ? `the root ${v}` : cnt[v] > 1 ? `node ${v} (${par[i][1]} child of ${tr.nodes[par[i][0]].v})` : `node ${v}`; };
};
const mk = (val, left, right) => ({ val, left: left || null, right: right || null });
// A random tree object with 1 to maxN nodes. Nodes are hung on random free places, so lopsided shapes appear.
const randObj = (maxN, lo, hi) => {
  const n = 1 + Math.floor(Math.random() * maxN), root = mk(R(1, lo, hi)[0]), all = [root];
  while (all.length < n) { const p = pick(all), side = Math.random() < 0.5 ? 'left' : 'right'; if (!p[side]) { p[side] = mk(R(1, lo, hi)[0]); all.push(p[side]); } }
  return root;
};
const allNodes = root => { const out = []; const go = n => { if (n) { out.push(n); go(n.left); go(n.right); } }; go(root); return out; };
// One small change to a tree object: another value at one node, or one child added or cut off.
const mutate = root => {
  const n = pick(allNodes(root));
  if (Math.random() < 0.4) n.val = n.val % 9 + 1;
  else { const side = Math.random() < 0.5 ? 'left' : 'right'; n[side] = n[side] ? null : mk(R(1, 1, 9)[0]); }
};
const flip = n => (n ? mk(n.val, flip(n.right), flip(n.left)) : null);
// The part of a laid-out tree that exists so far. A node is drawn when has(i) is true; the edge to it only when linked(i) is true.
// Each drawn node keeps its final place, so the picture does not jump while the tree grows. o = the index in the full tree.
const part = (tr, has, linked) => {
  const map = {}, nodes = [];
  tr.nodes.forEach((n, i) => { if (has(i)) { map[i] = nodes.length; nodes.push({ v: n.v, x: n.x, y: n.y, o: i, l: -1, r: -1 }); } });
  nodes.forEach(m => { const n = tr.nodes[m.o]; if (n.l >= 0 && has(n.l) && linked(n.l)) m.l = map[n.l]; if (n.r >= 0 && has(n.r) && linked(n.r)) m.r = map[n.r]; });
  return { nodes, root: nodes.length ? 0 : -1 };
};
// Pointer arrows for an array panel. Pointers on the same index share one arrow, and indexes outside the array are dropped.
const arrows = (list, len) => {
  const at = {};
  list.forEach(q => { if (q.i >= 0 && q.i < len) at[q.i] = at[q.i] ? { n: at[q.i].n + ' = ' + q.n, i: q.i, c: at[q.i].c } : { n: q.n, i: q.i, c: q.c }; });
  return Object.values(at);
};
// Two or three wrong answers for a Predict question: all different, none equal to the right one.
const cap = t => t[0].toUpperCase() + t.slice(1);
const others = (right, list) => [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2);

DSA.problem({
  num: 297,
  ask: 'Write two functions. One turns a binary tree into a string. The other turns that string back into the same tree. You may choose the format of the string.',
  signals: ['A tree must be saved as text and rebuilt later with the same shape.', 'You choose the format, so pick a traversal that is easy to read back.'],
  hints: ['A list of the values in preorder is not enough to rebuild a tree. Which information is lost?', 'The shape is lost: nobody can tell where a child is missing. Write a marker for every missing child, and the shape is saved too.', 'Write preorder with # for null, joined by commas. To read, take the next piece: # returns null, a value makes a node. Then build its left side and its right side.'],
  idea: 'Preorder writes a node before its two sides. With a marker for every empty place, each subtree becomes one block of pieces that ends by itself. So the reader needs no lengths and no positions: one call to build uses up exactly the pieces of one subtree.',
  steps: ['serialize: walk the tree in preorder.', 'For a missing node write # and return.', 'For a node write its value, then walk its left side, then its right side.', 'Join all pieces with commas.', 'deserialize: split the text at the commas and keep an index p.', 'build reads piece p and moves p forward. For # it returns null.', 'For a value it makes a node, builds the left side, builds the right side and returns the node.'],
  cx: 'O(n) time and O(n) space for both functions.',
  traps: ['Leaving out the null markers. Without them, many different trees give the same list of values.', 'Taking the next piece with shift on the array. It can cost O(n) each time; keep an index instead.', 'Joining without a separator. The values 1 and 23 then look the same as 12 and 3.', 'Forgetting Number when reading. The values come back as strings, and "5" is not 5.'],
  follow: 'On LeetCode the two functions are methods of a Codec class. A level-order version with a queue also works; it is the format LeetCode shows. For a binary search tree (449) no markers are needed: the preorder values and the search tree rule fix the shape.',
  fn: 'codec',
  code: [
    'function serialize(root) {',
    '  const out = [];',
    '  const walk = n => {',
    "    if (!n) { out.push('#'); return; }      // mark the empty place",
    '    out.push(String(n.val));                // preorder: the node first',
    '    walk(n.left);',
    '    walk(n.right);',
    '  };',
    '  walk(root);',
    "  return out.join(',');",
    '}',
    'function deserialize(data) {',
    "  const parts = data.split(',');",
    '  let p = 0;                                // the next piece to read',
    '  const build = () => {',
    '    const t = parts[p++];',
    "    if (t === '#') return null;",
    '    const n = { val: Number(t), left: null, right: null };',
    '    n.left = build();                       // the next pieces are the whole left side',
    '    n.right = build();',
    '    return n;',
    '  };',
    '  return build();',
    '}',
    'const codec = { serialize, deserialize };   // one name, so the test can call both',
  ],
  // The answer is the text and the tree read back from it (as a level-order array).
  call: (f, d) => { const text = f.serialize(DSA.tree.from(d.lv)); return [text, DSA.tree.to(f.deserialize(text))]; },
  presets: [{ lv: [1, 2, 3, null, null, 4, 5] }, { lv: [5, 3, null, 3, null, 7] }, { lv: [7] }],
  gen: () => ({ lv: Math.random() < 0.06 ? [] : DSA.tree.to(randObj(7, -3, 12)) }),
  tests: [[{ lv: [] }, ['#', []]], [{ lv: [7] }, ['7,#,#', [7]]], [{ lv: [1, 2, 3, null, null, 4, 5] }, ['1,2,#,#,3,4,#,#,5,#,#', [1, 2, 3, null, null, 4, 5]]], [{ lv: [1, null, -2, 10] }, ['1,#,-2,10,#,#,#', [1, null, -2, 10]]]],
  // Slow and independent: preorder with an explicit stack, no recursion. The tree read back must be the tree that went in.
  brute: d => { const root = DSA.tree.from(d.lv), st = [root], out = []; while (st.length) { const n = st.pop(); if (!n) { out.push('#'); continue; } out.push(n.val); st.push(n.right, n.left); } return [out.join(','), DSA.tree.to(root)]; },
  run(d) {
    const tr = buildTree(d.lv), F = [], s = rec(F), nm = tr.nodes.length ? namer(tr) : null, out = [], done = new Set();
    const showS = cur => [TR('tree', tr, i => (i === cur ? 'on' : done.has(i) ? 'pre' : '')), L('out', out.slice())];
    s(2, 'serialize walks the tree in preorder: the node, then its left side, then its right side. Every missing child is written as #, so the shape is not lost.', showS(-1), []);
    const walk = (i, who, parent) => {
      if (i < 0) { out.push('#'); s(4, `${who} is missing. Write # so that the reader knows this place is empty.`, showS(parent), [['pieces', out.length]]); return; }
      const n = tr.nodes[i];
      out.push(String(n.v));
      s(5, `Visit ${nm(i)}. Write its value ${n.v} before anything below it.`, showS(i), [['pieces', out.length]]);
      walk(n.l, `The left child of ${nm(i)}`, i); walk(n.r, `The right child of ${nm(i)}`, i);
      done.add(i);
    };
    walk(tr.root, 'The root', -1);
    const text = out.join(','), parts = text.split(',');
    s(10, `Join the ${out.length} pieces with commas: "${text}". That string is all that is saved.`, showS(-1), [['pieces', out.length]]);
    let p = 0, asks = 0; const made = new Set(), linked = new Set(), full = new Set();
    const showD = cur => { const pt = part(tr, i => made.has(i), i => linked.has(i)); return [A('parts', parts, { cls: x => (x === p - 1 ? 'on' : x < p - 1 ? 'pre' : ''), ptrs: arrows([{ n: 'p', i: p, c: 'p1' }], parts.length) }), TR('tree being built', pt, k => (pt.nodes[k].o === cur ? 'on' : full.has(pt.nodes[k].o) ? 'hit' : ''))]; };
    s(14, `deserialize splits the text into ${parts.length} pieces. p = 0 is the next piece to read. The tree starts empty.`, showD(-1), [['p', p]]);
    const build = (i, role, parent) => {
      const t = parts[p], at = p; p++;
      const ask = asks++ < 6 ? { ask: { q: `Piece ${at} is "${t}". It is read for ${role}. What does build do?`, right: t === '#' ? 'Return null' : `Make a node with value ${t}`, wrong: t === '#' ? ['Make a node and read two more pieces', 'Skip it and read the next piece'] : ['Return null', 'Stop: the tree is complete'] } } : {};
      if (t === '#') { s(17, `Piece ${at} is #. So ${role} is null. Return at once: this subtree used one piece.`, showD(parent), [['t', t], ['p', p]], ask); return; }
      const n = tr.nodes[i]; made.add(i);
      s(18, `Piece ${at} is ${t}. Make a node with value ${t} for ${role}. The pieces from index ${p} on describe its left side first.`, showD(i), [['t', t], ['p', p]], ask);
      build(n.l, `the left child of ${nm(i)}`, i);
      if (n.l >= 0) { linked.add(n.l); s(19, `The left side of ${nm(i)} is complete, so attach it. p = ${p}: the right side starts at piece ${p}.`, showD(i), [['p', p]]); }
      build(n.r, `the right child of ${nm(i)}`, i);
      if (n.r >= 0) linked.add(n.r);
      full.add(i);
      s(21, `Both sides of ${nm(i)} are set. Return it${i === tr.root ? ': it is the root of the whole tree.' : ' to the call that asked for it.'}`, showD(i), [['p', p]]);
    };
    build(tr.root, 'the root', -1);
    const back = DSA.tree.to(toObj(tr));
    s(23, tr.nodes.length ? `All ${parts.length} pieces are used. The rebuilt tree has the same shape and the same values as the original.` : 'The only piece was #, so the tree is empty, as it was before.', showD(-1), [['p', p]], { end: true });
    F.res = [text, back]; return F;
  },
});

DSA.problem({
  num: 100,
  ask: 'Two binary trees are given. Decide whether they are the same: equal shape, and equal values in every position.',
  signals: ['Two trees must be compared position by position.', 'The answer for a pair of nodes depends only on that pair and on the pairs below it.'],
  hints: ['When are two trees the same? Try to say it with the two roots and the four subtrees below them.', 'The two roots must hold equal values. The two left subtrees must be the same, and the two right subtrees must be the same.', 'Walk both trees together. Both nodes missing: true. One missing, or values differ: false. Otherwise ask the same question for the left pair and for the right pair.'],
  idea: 'Two trees are the same exactly when their roots match and their left sides are the same and their right sides are the same. The two sides are smaller trees, so the same question answers them. Two empty trees are the same, which ends the recursion.',
  steps: ['If both nodes are missing, return true.', 'If only one is missing, return false.', 'If the two values differ, return false.', 'Return: the left children are the same AND the right children are the same.'],
  cx: 'O(n) time, where n is the size of the smaller tree. O(h) space for the recursion, where h is the height.',
  traps: ['Reading p.val before the null checks. Reading a field of a missing node throws an error.', 'Comparing two traversal lists without null markers. Trees of different shape can give the same list.', 'Returning true when only one node is missing. Only "both missing" is true.'],
  follow: 'Without recursion: keep a stack of node pairs and run the same three checks on each pair. Subtree of Another Tree (572) calls this function from every node of the big tree.',
  fn: 'isSameTree',
  code: [
    'function isSameTree(p, q) {',
    '  if (!p && !q) return true;                 // both missing',
    '  if (!p || !q) return false;                // only one missing',
    '  if (p.val !== q.val) return false;',
    '  return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.p), DSA.tree.from(d.q)),
  presets: [{ p: [1, 2, 3, 4], q: [1, 2, 3, 4] }, { p: [1, 2, 3], q: [1, 2, null, 3] }, { p: [5, 4, 6, null, 1], q: [5, 4, 6, null, 2] }],
  gen: () => { const k = Math.random(); if (k < 0.05) return { p: [], q: Math.random() < 0.5 ? [] : [1] }; const a = randObj(6, 1, 5), p = DSA.tree.to(a); if (k > 0.5) { mutate(a); if (Math.random() < 0.3) mutate(a); } return Math.random() < 0.5 ? { p, q: DSA.tree.to(a) } : { p: DSA.tree.to(a), q: p }; },
  tests: [[{ p: [], q: [] }, true], [{ p: [1], q: [] }, false], [{ p: [1, 2, 3], q: [1, 2, 3] }, true], [{ p: [1, 2], q: [1, null, 2] }, false], [{ p: [1, 2, 1], q: [1, 1, 2] }, false], [{ p: [1, 2, 3, 4], q: [1, 2, 3] }, false]],
  // Slow and independent: write both trees out in full as text and compare the two texts.
  brute: d => JSON.stringify(DSA.tree.from(d.p)) === JSON.stringify(DSA.tree.from(d.q)),
  run(d) {
    const P = buildTree(d.p), Q = buildTree(d.q), F = [], s = rec(F), ok = new Set(), okQ = new Set(), nm = P.nodes.length ? namer(P) : null, nmQ = Q.nodes.length ? namer(Q) : null;
    let badP = -1, badQ = -1, asks = 0;
    const show = (i, j) => [TR('p', P, x => (x === badP ? 'bad' : x === i ? 'on' : ok.has(x) ? 'hit' : '')), TR('q', Q, x => (x === badQ ? 'bad' : x === j ? 'on' : okQ.has(x) ? 'hit' : ''))];
    const val = (T, i) => (i < 0 ? 'null' : T.nodes[i].v);
    // where: words for this position. pi, pj: the parents, shown when a place is empty.
    const go = (i, j, where, pi, pj) => {
      const vars = [['p', val(P, i)], ['q', val(Q, j)]], hi = i < 0 ? pi : i, hj = j < 0 ? pj : j;
      const kind = i < 0 && j < 0 ? 0 : i < 0 || j < 0 || P.nodes[i].v !== Q.nodes[j].v ? 1 : 2, opts = ['Return true', 'Return false', 'Compare their children'];
      const ask = kind === 1 || asks++ < 4 ? { ask: { q: `${where}: p has ${i < 0 ? 'no node' : P.nodes[i].v}, q has ${j < 0 ? 'no node' : Q.nodes[j].v}. What happens?`, right: opts[kind], wrong: opts.filter((o, k) => k !== kind) } } : {};
      if (i < 0 && j < 0) { s(2, `${where}: both trees have no node here. Nothing can differ, so return true.`, show(hi, hj), vars, ask); return true; }
      if (i < 0 || j < 0) { badP = i; badQ = j; s(3, `${where}: ${i < 0 ? 'p' : 'q'} has no node here, but ${i < 0 ? 'q' : 'p'} has ${i < 0 ? Q.nodes[j].v : P.nodes[i].v}. The shapes differ, so return false.`, show(hi, hj), vars, ask); return false; }
      const a = P.nodes[i], b = Q.nodes[j];
      if (a.v !== b.v) { badP = i; badQ = j; s(4, `${where}: p has ${a.v}, q has ${b.v}. The values differ, so return false.`, show(i, j), vars, ask); return false; }
      s(4, `${where}: both trees have ${a.v}. This pair matches. The pairs below it must match too.`, show(i, j), vars, ask);
      if (a.l < 0 && a.r < 0 && b.l < 0 && b.r < 0) { ok.add(i); okQ.add(j); s(5, `Both ${a.v} nodes are leaves. Below them every place is empty in both trees, so both calls return true. Return true.`, show(i, j), vars); return true; }
      const l = go(a.l, b.l, `At the left child of ${nm(i)}`, i, j), r = l && go(a.r, b.r, `At the right child of ${nm(i)}`, i, j);
      if (l && r) { ok.add(i); okQ.add(j); }
      s(5, l && r ? `Back at ${nm(i)}: the left sides are the same and the right sides are the same. Return true.` : !l ? `Back at ${nm(i)}: the left sides differ. So && does not look at the right sides at all. Return false.` : `Back at ${nm(i)}: the left sides are the same, but the right sides differ. Return false.`, show(i, j), vars);
      return l && r;
    };
    const res = go(P.root, Q.root, 'At the root', -1, -1);
    s(F[F.length - 1].line, res ? 'The first call returned true. Every position holds the same value in both trees, or is empty in both.' : `The first call returned false. The trees differ at the place marked in red${badP < 0 ? ' in q' : badQ < 0 ? ' in p' : ''}.`, show(-1, -1), [['answer', res]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 101,
  ask: 'Decide whether a binary tree is a mirror image of itself around the line through its root.',
  signals: ['The left half of a tree must be compared with the right half.', 'The check for two nodes depends on two pairs of their children, taken crosswise.'],
  hints: ['Fold the tree along the line through the root. Which node lands on which?', 'The left child of the root lands on the right child. Below them, the two outer grandchildren form a pair, and the two inner grandchildren form a pair.', 'Write mirror for two nodes a and b. Both missing: true. One missing, or values differ: false. Otherwise check a.left with b.right, and a.right with b.left.'],
  idea: 'Two subtrees are mirror images when their roots are equal and each one\'s left side mirrors the other one\'s right side. That is the Same Tree question with left and right swapped on one side. The whole tree is symmetric when the two children of the root are mirror images.',
  steps: ['An empty tree is symmetric.', 'Call mirror on the left and right children of the root.', 'mirror: both nodes missing gives true. Only one missing gives false.', 'Different values give false.', 'Otherwise return: the outer pair mirrors AND the inner pair mirrors.'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Comparing a.left with b.left. That tests "same tree", not "mirror image".', 'Comparing the values of each level without the empty places. The tree [1, 2, 2, null, 3, null, 3] passes that test and is not symmetric.', 'Checking only that every node has two equal children. The pairs that matter sit on opposite sides of the tree.'],
  follow: 'The iterative version keeps pairs in a queue. Start with the two children of the root. For each pair, run the same checks and add its outer pair and its inner pair.',
  fn: 'isSymmetric',
  code: [
    'function isSymmetric(root) {',
    '  const mirror = (a, b) => {',
    '    if (!a && !b) return true;                 // both missing',
    '    if (!a || !b) return false;                // only one missing',
    '    if (a.val !== b.val) return false;',
    '    return mirror(a.left, b.right) && mirror(a.right, b.left);   // outer pair, inner pair',
    '  };',
    '  if (!root) return true;',
    '  return mirror(root.left, root.right);',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [1, 2, 2, 3, 4, 4, 3] }, { lv: [1, 2, 2, null, 3, null, 3] }, { lv: [4, 5, 5, 1, null, null, 2] }],
  gen: () => { if (Math.random() < 0.06) return { lv: [] }; const half = Math.random() < 0.1 ? null : randObj(4, 1, 5), root = mk(R(1, 1, 9)[0], half, flip(half)); if (Math.random() < 0.5) mutate(root); return { lv: DSA.tree.to(root) }; },
  tests: [[{ lv: [] }, true], [{ lv: [1] }, true], [{ lv: [1, 2, 2, 3, 4, 4, 3] }, true], [{ lv: [1, 2, 2, null, 3, null, 3] }, false], [{ lv: [1, 2, 3] }, false], [{ lv: [1, 2] }, false], [{ lv: [1, 2, 2, null, 3, 3] }, true]],
  // Slow and independent: build the mirror image of the whole tree, write both out as text and compare.
  brute: d => { const root = DSA.tree.from(d.lv); return JSON.stringify(flip(root)) === JSON.stringify(root); },
  run(d) {
    const tr = buildTree(d.lv), F = [], s = rec(F), ok = new Set(); let bad = [], asks = 0;
    const show = (a, b) => [TR('tree', tr, x => (bad.includes(x) ? 'bad' : x === a ? 'on' : x === b ? 'r2' : ok.has(x) ? 'hit' : ''))];
    if (!tr.nodes.length) { s(8, 'The tree is empty. An empty tree is its own mirror image, so the answer is true.', show(-1, -1), [], { end: true }); F.res = true; return F; }
    const val = i => (i < 0 ? 'null' : tr.nodes[i].v);
    s(8, `The root ${tr.nodes[0].v} exists. It lies on the mirror line, so only its two sides must be compared.`, show(-1, -1), []);
    const go = (i, j, where, pi, pj) => {
      const vars = [['a', val(i)], ['b', val(j)]], hi = i < 0 ? pi : i, hj = j < 0 ? pj : j;
      const kind = i < 0 && j < 0 ? 0 : i < 0 || j < 0 || tr.nodes[i].v !== tr.nodes[j].v ? 1 : 2, opts = ['Return true', 'Return false', 'Compare their children crosswise'];
      const ask = kind === 1 || asks++ < 4 ? { ask: { q: `${where}: a is ${i < 0 ? 'missing' : tr.nodes[i].v} on the left side, b is ${j < 0 ? 'missing' : tr.nodes[j].v} on the right side. What happens?`, right: opts[kind], wrong: opts.filter((o, k) => k !== kind) } } : {};
      if (i < 0 && j < 0) { s(3, `${where}: both places are empty. An empty place mirrors an empty place, so return true.`, show(hi, hj), vars, ask); return true; }
      if (i < 0 || j < 0) { bad = [i, j].filter(x => x >= 0); s(4, `${where}: the ${i < 0 ? 'left' : 'right'} side has no node here, but the ${i < 0 ? 'right' : 'left'} side has ${val(i < 0 ? j : i)}. Return false.`, show(hi, hj), vars, ask); return false; }
      const a = tr.nodes[i], b = tr.nodes[j];
      if (a.v !== b.v) { bad = [i, j]; s(5, `${where}: ${a.v} on the left side, ${b.v} on the right side. The values differ, so return false.`, show(i, j), vars, ask); return false; }
      s(5, `${where}: ${a.v} on the left side, ${b.v} on the right side. They match. Now their children are compared crosswise.`, show(i, j), vars, ask);
      if (a.l < 0 && a.r < 0 && b.l < 0 && b.r < 0) { ok.add(i); ok.add(j); s(6, `Both ${a.v} nodes are leaves. Their outer pair and their inner pair are empty places, so both calls return true. Return true.`, show(i, j), vars); return true; }
      const o = go(a.l, b.r, `Outer pair under the two ${a.v} nodes`, i, j), inn = o && go(a.r, b.l, `Inner pair under the two ${a.v} nodes`, i, j);
      if (o && inn) { ok.add(i); ok.add(j); }
      s(6, o && inn ? `Back at the two ${a.v} nodes: the outer pair and the inner pair both mirror. Return true.` : !o ? `Back at the two ${a.v} nodes: the outer pair does not mirror. So && skips the inner pair. Return false.` : `Back at the two ${a.v} nodes: the outer pair mirrors, but the inner pair does not. Return false.`, show(i, j), vars);
      return o && inn;
    };
    const res = go(tr.nodes[0].l, tr.nodes[0].r, 'The two children of the root', 0, 0);
    if (res) ok.add(0);
    s(9, res ? 'mirror returned true for the two children of the root. The tree is symmetric.' : 'mirror returned false. The places marked in red break the mirror image, so the tree is not symmetric.', show(-1, -1), [['answer', res]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 104,
  ask: 'Return the maximum depth of a binary tree. That is the number of nodes on the longest path from the root down to a leaf.',
  signals: ['One number for the whole tree that grows by one per level.', 'The answer for a node follows from the answers of its two children.'],
  hints: ['Suppose someone tells you the depth of the left subtree and the depth of the right subtree. What is the depth of the whole tree?', 'The root adds one level on top of the deeper of its two subtrees. And an empty tree has depth 0.', 'Return 0 for a missing node. For any other node, return 1 plus the larger of the depths of its left and right children.'],
  idea: 'The longest path from a node goes through one of its children and continues as the longest path of that child. So the depth is 1 plus the larger child depth. An empty tree has no nodes, so its depth is 0, and that ends the recursion.',
  steps: ['If the node is missing, return 0.', 'Get L, the depth of the left child.', 'Get R, the depth of the right child.', 'Return 1 + max(L, R).'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Returning 1 for a missing node. Every answer is then too big by 1.', 'Adding L and R. The path goes down one side only, so take the larger one.', 'Writing max(depth(left), depth(right)) and forgetting the + 1 for the node itself.'],
  follow: 'Counting levels with a queue gives the same answer without recursion. Minimum Depth (111) looks alike, but there a missing child must not count as a leaf.',
  fn: 'maxDepth',
  code: [
    'function maxDepth(root) {',
    '  if (!root) return 0;                  // an empty tree has depth 0',
    '  const L = maxDepth(root.left);',
    '  const R = maxDepth(root.right);',
    '  return 1 + Math.max(L, R);            // this node adds one level',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [3, 9, 20, null, null, 15, 7] }, { lv: [1, 2, null, 3, null, 4] }, { lv: [1, 2, 3, 4, 5, null, null, null, null, 6] }],
  gen: () => ({ lv: Math.random() < 0.06 ? [] : DSA.tree.to(randObj(8, 1, 9)) }),
  tests: [[{ lv: [] }, 0], [{ lv: [1] }, 1], [{ lv: [3, 9, 20, null, null, 15, 7] }, 3], [{ lv: [1, null, 2] }, 2], [{ lv: [1, 2, null, 3, null, 4] }, 4]],
  // Slow and independent: no recursion. Count the levels, one whole level at a time.
  brute: d => { let level = [DSA.tree.from(d.lv)].filter(Boolean), depth = 0; while (level.length) { depth++; level = level.flatMap(n => [n.left, n.right]).filter(Boolean); } return depth; },
  run(d) {
    const tr = buildTree(d.lv), F = [], s = rec(F), D = {}, nm = tr.nodes.length ? namer(tr) : null;
    const show = cur => [TR('tree (label = depth returned)', tr, i => (i === cur ? 'on' : D[i] !== undefined ? 'hit' : ''), i => (D[i] !== undefined ? `d=${D[i]}` : ''))];
    if (!tr.nodes.length) { s(2, 'The tree is empty. An empty tree has depth 0.', show(-1), [], { end: true }); F.res = 0; return F; }
    const go = i => {
      const n = tr.nodes[i], leaf = n.l < 0 && n.r < 0;
      s(2, `Visit ${nm(i)}. It is not missing, so its depth depends on its two children.`, show(i), [['node', n.v]]);
      let l = 0, r = 0;
      if (leaf) s(4, `${cap(nm(i))} is a leaf. Both of its children are missing, and a missing node returns 0. So L = 0 and R = 0.`, show(i), [['node', n.v], ['L', 0], ['R', 0]]);
      else {
        if (n.l >= 0) l = go(n.l);
        s(3, n.l >= 0 ? `Back at ${nm(i)}: its left side returned ${l}, so L = ${l}.` : `${cap(nm(i))} has no left child. A missing node returns 0, so L = 0.`, show(i), [['node', n.v], ['L', l]]);
        if (n.r >= 0) r = go(n.r);
        s(4, n.r >= 0 ? `Back at ${nm(i)}: its right side returned ${r}, so R = ${r}.` : `${cap(nm(i))} has no right child. A missing node returns 0, so R = 0.`, show(i), [['node', n.v], ['L', l], ['R', r]]);
      }
      D[i] = 1 + Math.max(l, r);
      s(5, `Return 1 + max(${l}, ${r}) = ${D[i]}. ${leaf ? 'A leaf is one level by itself.' : `${l === r ? 'Both sides are equally deep' : `The deeper side is the ${l > r ? 'left' : 'right'} one`}, and this node adds one level on top.`}`, show(i), [['node', n.v], ['L', l], ['R', r]], { ask: { q: `At ${nm(i)}: L = ${l} and R = ${r}. What does this call return?`, right: String(D[i]), wrong: others(D[i], [l + r + 1, Math.max(l, r), l + r, D[i] + 1]) } });
      return D[i];
    };
    const res = go(tr.root);
    s(5, `The call for the root returned ${res}. The longest path from the root down to a leaf has ${res} node${res === 1 ? '' : 's'}.`, show(-1), [['answer', res]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 108,
  ask: 'An array is sorted in rising order with no repeated values. Build a height-balanced binary search tree from it. Balanced means: at every node, the heights of the two subtrees differ by at most 1.',
  signals: ['Sorted input and a search tree: the sorted order is the inorder of the tree.', 'Balanced means both sides of every node need about the same number of values.'],
  hints: ['In a search tree, smaller values go left of the root and larger values go right. Which value must be the root so that both sides get equally many values?', 'The middle value. Then the part of the array left of it must become the left subtree, and the part right of it the right subtree. That is the same problem again, only smaller.', 'Write build for a range from lo to hi. An empty range gives null. Otherwise the middle index becomes the node. The range left of it builds the left child, the range right of it the right child.'],
  idea: 'The middle value splits the other values into two groups whose sizes differ by at most 1. Building each group the same way gives two subtrees whose heights differ by at most 1. All values left of the middle are smaller, so the search tree rule holds as well.',
  steps: ['build(lo, hi) makes a tree from nums[lo..hi].', 'If lo > hi, the range is empty: return null.', 'Take mid = the middle index and make a node from nums[mid].', 'The left child is build(lo, mid − 1).', 'The right child is build(mid + 1, hi).', 'Return the node. The answer is build(0, n − 1).'],
  cx: 'O(n) time. O(log n) space for the recursion, besides the tree itself.',
  traps: ['Slicing the array in every call. It works, but it copies values again and again. Pass lo and hi instead.', 'Giving a child a range that still contains mid. The ranges are lo to mid − 1 and mid + 1 to hi; otherwise the recursion never ends.', 'Expecting one fixed answer. With an even number of values, either of the two middle values is a valid root.'],
  follow: 'For a sorted linked list (109) there is no index. Find the middle with a slow and a fast pointer, or build the tree in inorder while walking the list once.',
  fn: 'sortedArrayToBST',
  code: [
    'function sortedArrayToBST(nums) {',
    '  const build = (lo, hi) => {                // a balanced tree from nums[lo..hi]',
    '    if (lo > hi) return null;                // no values left',
    '    const mid = (lo + hi) >> 1;              // the middle index',
    '    const node = { val: nums[mid], left: null, right: null };',
    '    node.left = build(lo, mid - 1);          // smaller values go left',
    '    node.right = build(mid + 1, hi);         // larger values go right',
    '    return node;',
    '  };',
    '  return build(0, nums.length - 1);',
    '}',
  ],
  call: (f, d) => DSA.tree.to(f(d.nums)),
  presets: [{ nums: [-10, -3, 0, 5, 9] }, { nums: [1, 2, 3, 4, 5, 6] }, { nums: [1, 3] }],
  gen: () => { const n = Math.floor(Math.random() * 9); let v = -5 + Math.floor(Math.random() * 6); return { nums: Array.from({ length: n }, () => (v += 1 + Math.floor(Math.random() * 3))) }; },
  tests: [[{ nums: [] }, []], [{ nums: [1] }, [1]], [{ nums: [1, 3] }, [1, null, 3]], [{ nums: [-10, -3, 0, 5, 9] }, [0, -10, 5, null, -3, null, 9]], [{ nums: [1, 2, 3, 4, 5, 6, 7] }, [4, 2, 6, 1, 3, 5, 7]]],
  // More than one tree is right. An answer is accepted when it is a level-order array of a tree
  // whose inorder is exactly nums (so it is a search tree with all the values) and that is balanced at every node.
  same: (got, want, d) => {
    if (!Array.isArray(got)) return false;
    const root = DSA.tree.from(got), ino = []; let ok = JSON.stringify(DSA.tree.to(root)) === JSON.stringify(got);
    const h = n => { if (!n) return 0; const l = h(n.left); ino.push(n.val); const r = h(n.right); if (Math.abs(l - r) > 1) ok = false; return 1 + Math.max(l, r); };
    h(root);
    return ok && JSON.stringify(ino) === JSON.stringify(d.nums);
  },
  // Slow and independent: copy the two halves into new arrays in every call, and take the upper middle (another valid answer).
  brute: d => { const b = a => { if (!a.length) return null; const m = a.length >> 1; return mk(a[m], b(a.slice(0, m)), b(a.slice(m + 1))); }; return DSA.tree.to(b(d.nums)); },
  run(d) {
    const nums = d.nums, F = [], s = rec(F), made = new Set(), linked = new Set(), full = new Set(), used = new Set();
    const fin = (lo, hi) => { if (lo > hi) return null; const m = (lo + hi) >> 1; return mk(nums[m], fin(lo, m - 1), fin(m + 1, hi)); };
    const res = DSA.tree.to(fin(0, nums.length - 1)), tr = buildTree(res);   // the final tree, only to know where each node will be drawn
    const show = (lo, hi, mid, cur) => { const pt = part(tr, i => made.has(i), i => linked.has(i)); return [A('nums', nums, { cls: x => (x === mid ? 'on' : x >= lo && x <= hi ? 'sel' : used.has(x) ? 'pre' : ''), ptrs: lo <= hi ? arrows([{ n: 'lo', i: lo, c: 'p1' }, { n: 'mid', i: mid, c: 'p3' }, { n: 'hi', i: hi, c: 'p2' }], nums.length) : [] }), TR('tree being built', pt, k => (pt.nodes[k].o === cur ? 'on' : full.has(pt.nodes[k].o) ? 'hit' : ''))]; };
    if (!nums.length) { s(10, 'The array is empty, so the first range is already empty. build returns null: an empty tree.', show(0, -1, -1, -1), [], { end: true }); F.res = res; return F; }
    s(2, `build(lo, hi) will make a balanced tree from nums[lo..hi]. The first call gets the whole array: lo = 0, hi = ${nums.length - 1}.`, show(0, nums.length - 1, -1, -1), [['lo', 0], ['hi', nums.length - 1]]);
    const go = (lo, hi, i, role, parent) => {
      if (lo > hi) { s(3, `For ${role}: lo = ${lo} is larger than hi = ${hi}. No values are left for this place, so return null.`, show(lo, hi, -1, parent), [['lo', lo], ['hi', hi]]); return; }
      const mid = (lo + hi) >> 1, v = nums[mid], wrong = others(v, [nums[lo], nums[hi], nums[Math.min(hi, mid + 1)]]);
      made.add(i); used.add(mid);
      s(5, `${lo === hi ? `Range ${lo}..${hi} holds only ${v}` : `Range ${lo}..${hi}: the middle index is (${lo} + ${hi}) >> 1 = ${mid}`}. So ${v} becomes ${role}. ${mid - lo} value${mid - lo === 1 ? '' : 's'} left of it, ${hi - mid} right of it.`, show(lo, hi, mid, i), [['lo', lo], ['hi', hi], ['mid', mid]], wrong.length ? { ask: { q: `Range ${lo}..${hi} holds [${nums.slice(lo, hi + 1).join(', ')}]. ${(hi - lo) % 2 ? 'The code rounds the middle index down. ' : ''}Which value becomes ${role}?`, right: String(v), wrong } } : {});
      if (lo === hi) { full.add(i); s(8, `${v} has no values on either side: both child ranges are empty, so both children are null. Return node ${v}.`, show(lo, hi, mid, i), [['lo', lo], ['hi', hi], ['mid', mid]]); return; }
      const n = tr.nodes[i];
      go(lo, mid - 1, n.l, `the left child of ${v}`, i);
      if (n.l >= 0) { linked.add(n.l); s(6, `The values smaller than ${v}, nums[${lo}..${mid - 1}], are now a finished subtree. Attach it as the left child of ${v}.`, show(lo, hi, mid, i), [['lo', lo], ['hi', hi], ['mid', mid]]); }
      go(mid + 1, hi, n.r, `the right child of ${v}`, i);
      if (n.r >= 0) { linked.add(n.r); s(7, `The values larger than ${v}, nums[${mid + 1}..${hi}], are now a finished subtree. Attach it as the right child of ${v}.`, show(lo, hi, mid, i), [['lo', lo], ['hi', hi], ['mid', mid]]); }
      full.add(i);
      s(8, `Node ${v} has both of its sides. Return it${i === tr.root ? '.' : ' to the call that asked for it.'}`, show(lo, hi, mid, i), [['lo', lo], ['hi', hi], ['mid', mid]]);
    };
    go(0, nums.length - 1, tr.root, 'the root', -1);
    s(10, `The first call returned node ${tr.nodes[tr.root].v} as the root. Every node took the middle of its range, so the tree is balanced. Level by level: ${res.map(v => (v === null ? 'null' : v)).join(', ')}.`, show(0, -1, -1, -1), [], { end: true });
    F.res = res; return F;
  },
});
})();
