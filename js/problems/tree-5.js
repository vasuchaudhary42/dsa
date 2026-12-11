// Trees, part 5: solve the children, then combine. And: return more than one value.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tree-5.js
(() => {
const cap = t => t[0].toUpperCase() + t.slice(1);
const rnd = n => Math.floor(Math.random() * n);
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list, spare) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : [spare]; };
// A random tree with n nodes as a level-order array. val(k) gives the value of the k-th node made.
const randTreeLv = (n, val) => {
  if (!n) return [];
  const root = { val: val(0), left: null, right: null }, all = [root];
  for (let k = 1; k < n; k++) { let p, side; do { p = pick(all); side = Math.random() < 0.5 ? 'left' : 'right'; } while (p[side]); p[side] = { val: val(k), left: null, right: null }; all.push(p[side]); }
  return DSA.tree.to(root);
};
const shuffled = n => { const a = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// A name for a drawn node that still works when values repeat: "node 4", "the root 3", "the left 3 under 2".
// With marks, a repeated value is named by its number in the drawing: "the 3 marked #5". name.tag gives that label.
const namer = (tr, marks) => {
  const cnt = {}, par = {};
  tr.nodes.forEach((n, i) => { cnt[n.v] = (cnt[n.v] || 0) + 1; if (n.l >= 0) par[n.l] = [i, 'left']; if (n.r >= 0) par[n.r] = [i, 'right']; });
  const name = i => (cnt[tr.nodes[i].v] === 1 ? `node ${tr.nodes[i].v}` : marks ? `the ${tr.nodes[i].v} marked #${i}` : i === tr.root ? `the root ${tr.nodes[i].v}` : `the ${par[i][1]} ${tr.nodes[i].v} under ${tr.nodes[par[i][0]].v}`);
  name.tag = i => (cnt[tr.nodes[i].v] > 1 ? '#' + i : '');
  return name;
};

DSA.problem({
  num: 222,
  ask: 'Count the nodes of a complete binary tree. Every level is full except maybe the last, and the last level is filled from the left. Do it faster than visiting every node.',
  signals: ['The tree is complete, so its shape is almost fully known.', 'They ask for less than O(n) time, so some subtrees must be counted without visiting them.'],
  hints: ['A perfect tree with h levels has a known number of nodes. When is a subtree of a complete tree perfect?', 'Walk down only the left edge of a subtree, then only its right edge. If both walks have the same length, the subtree is perfect.', 'If both edges have h nodes, return 2^h − 1. Otherwise return 1 plus the counts of the left child and the right child, found the same way.'],
  idea: 'In a complete tree, a subtree whose left edge and right edge are equally long has every level full. Its size is then 2^h − 1, with no visit. At a node that is not perfect, one of its two children is always perfect, so only one path goes deep.',
  steps: ['An empty tree has 0 nodes.', 'Count the nodes on the left edge: lh.', 'Count the nodes on the right edge: rh.', 'If lh equals rh, the tree is perfect: return 2^lh − 1.', 'Otherwise return 1 + the count of the left child + the count of the right child.'],
  cx: 'O(log² n) time: about log n calls go deeper, and each one walks two edges of at most log n nodes. O(log n) space for the call stack.',
  traps: ['Using the formula on any subtree. It is valid only when both edges have the same length.', 'Writing 2 ^ h in JavaScript. That is XOR. Use 2 ** h or 1 << h.', 'Forgetting the 1 for the node itself when the two child counts are combined.'],
  follow: 'A second way is a binary search on the last level. To test if the node with a given index exists, follow the bits of the index down from the root. It is also O(log² n).',
  fn: 'countNodes',
  code: [
    'function countNodes(root) {',
    '  if (!root) return 0;',
    '  let lh = 0, rh = 0;',
    '  for (let n = root; n; n = n.left) lh++;       // nodes on the left edge',
    '  for (let n = root; n; n = n.right) rh++;      // nodes on the right edge',
    '  if (lh === rh) return 2 ** lh - 1;            // perfect tree: no need to visit it',
    '  return 1 + countNodes(root.left) + countNodes(root.right);',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [1, 2, 3, 4, 5, 6] }, { lv: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, { lv: [1, 2] }],
  gen: () => ({ lv: shuffled(rnd(11)) }),
  tests: [[{ lv: [1, 2, 3, 4, 5, 6] }, 6], [{ lv: [] }, 0], [{ lv: [1] }, 1], [{ lv: [1, 2] }, 2], [{ lv: [5, 5, 5, 5, 5, 5, 5] }, 7], [{ lv: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }, 12]],
  brute: d => d.lv.filter(v => v !== null).length,
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), ret = {}, known = new Set(); let asks = 0;
    const nm = i => `node ${N[i].v}`;
    const edge = (i, side) => { const out = []; for (let n = i; n >= 0; n = N[n][side]) out.push(n); return out; };
    const below = i => { if (i < 0) return; known.add(i); below(N[i].l); below(N[i].r); };
    const show = (cur, hl) => [TR('complete tree (label = count returned by the call on that node)', tr, i => (i === cur ? 'on' : hl && hl.includes(i) ? 'sel' : ret[i] !== undefined ? 'hit' : known.has(i) ? 'pre' : ''), i => (ret[i] !== undefined ? '= ' + ret[i] : ''))];
    const fin = (top, c) => (top ? { end: true } : {}), ans = (top, c) => (top ? ` The answer is ${c}.` : '');
    const count = (i, parent, side) => {
      const top = parent === -2;
      if (i < 0) { s(2, top ? 'The tree is empty, so it has 0 nodes. The answer is 0.' : `${cap(nm(parent))} has no ${side} child. An empty tree has 0 nodes.`, show(top ? -1 : parent), [['count', 0]], fin(top)); return 0; }
      const le = edge(i, 'l'), re = edge(i, 'r'), lh = le.length, rh = re.length;
      s(4, `Call on ${nm(i)}. Walk down its left edge: ${le.map(x => N[x].v).join(' → ')}. That is lh = ${lh}.`, show(i, le), [['root', N[i].v], ['lh', lh]]);
      s(5, `Walk down its right edge: ${re.map(x => N[x].v).join(' → ')}. That is rh = ${rh}.`, show(i, re), [['root', N[i].v], ['lh', lh], ['rh', rh]]);
      const full = 2 ** lh - 1, yes = `Return 2^${lh} − 1 = ${full} at once`, no = 'Count the two children with two more calls';
      const ask = asks++ < 3 ? { ask: { q: `Under ${nm(i)}, the left edge has ${lh} node${lh === 1 ? '' : 's'} and the right edge has ${rh}. What does this call do?`, right: lh === rh ? yes : no, wrong: [lh === rh ? no : yes] } } : {};
      if (lh === rh) {
        below(i); ret[i] = full;
        s(6, `Both edges have ${lh} node${lh === 1 ? '' : 's'}, so every level under ${nm(i)} is full. A perfect tree with ${lh} level${lh === 1 ? '' : 's'} has 2^${lh} − 1 = ${full} node${full === 1 ? '' : 's'}.${full > 1 ? ' No node below is visited.' : ''}${ans(top, full)}`, show(i), [['lh', lh], ['rh', rh], ['count', full]], Object.assign(ask, fin(top)));
        return full;
      }
      s(6, `lh = ${lh} but rh = ${rh}. The last level is not full under ${nm(i)}, so the formula does not fit. Count each child instead.`, show(i), [['lh', lh], ['rh', rh]], ask);
      const a = count(N[i].l, i, 'left'), b = count(N[i].r, i, 'right'), c = 1 + a + b;
      ret[i] = c;
      s(7, `${cap(nm(i))} combines: 1 for itself + ${a} from the left child + ${b} from the right child = ${c}.${ans(top, c)}`, show(i), [['left', a], ['right', b], ['count', c]], fin(top));
      return c;
    };
    F.res = count(tr.root, -2, ''); return F;
  },
});

DSA.problem({
  num: 226,
  ask: 'Mirror a binary tree: at every node, the left child and the right child change places. Return the root.',
  signals: ['The same small change must happen at every node.', 'A node can be finished once both of its subtrees are finished.'],
  hints: ['Look at the root after the mirror. Where did its old left subtree go, and what happened inside that subtree?', 'The old left subtree is now on the right, and it is mirrored inside too. So each child is a smaller copy of the same problem.', 'An empty tree stays empty. Otherwise invert the left child, invert the right child, then swap the two child pointers of the node.'],
  idea: 'A mirrored tree is the root with its two mirrored subtrees on opposite sides. If the two calls return correctly mirrored children, one swap finishes the node. An empty tree is its own mirror, which ends the recursion.',
  steps: ['If the node is empty, return null.', 'Invert the left subtree and keep the result.', 'Invert the right subtree and keep the result.', 'Put the inverted right subtree on the left and the inverted left subtree on the right.', 'Return the node.'],
  cx: 'O(n) time, O(h) space for the call stack. h is the height of the tree.',
  traps: ['Setting root.left from the right call, then root.right from a call on root.left. The second line reads the left pointer after it changed.', 'Swapping only the values of the two children. The whole subtrees must move.', 'Forgetting the empty case, so the code reads a field of null.'],
  follow: 'They may ask for a version without recursion. Use a queue or a stack: take a node, swap its two children, and add the children that exist.',
  fn: 'invertTree',
  code: [
    'function invertTree(root) {',
    '  if (!root) return null;',
    '  const left = invertTree(root.left);      // solve the left child',
    '  const right = invertTree(root.right);    // solve the right child',
    '  root.left = right;                       // combine: the two answers change sides',
    '  root.right = left;',
    '  return root;',
    '}',
  ],
  call: (f, d) => DSA.tree.to(f(DSA.tree.from(d.lv))),
  presets: [{ lv: [4, 2, 7, 1, 3, 6, 9] }, { lv: [1, 2, 3, 4, null, null, 5] }, { lv: [2, 1] }],
  gen: () => { const n = rnd(9), vals = shuffled(9); return { lv: randTreeLv(n, k => vals[k]) }; },
  tests: [[{ lv: [4, 2, 7, 1, 3, 6, 9] }, [4, 7, 2, 9, 6, 3, 1]], [{ lv: [2, 1, 3] }, [2, 3, 1]], [{ lv: [] }, []], [{ lv: [1] }, [1]], [{ lv: [1, 2] }, [1, null, 2]], [{ lv: [1, 2, 3, 4, null, null, 5] }, [1, 3, 2, 5, null, null, 4]]],
  // Independent: write down the path to every node as letters L and R, flip every letter, and read the tree back level by level.
  brute: d => {
    const t = buildTree(d.lv), at = {}; if (t.root < 0) return [];
    const go = (i, p) => { if (i < 0) return; at[p] = t.nodes[i].v; go(t.nodes[i].l, p + 'R'); go(t.nodes[i].r, p + 'L'); }; go(t.root, '');
    const out = [], q = [''];
    for (let h = 0; h < q.length; h++) { const p = q[h]; if (!(p in at)) { out.push(null); continue; } out.push(at[p]); q.push(p + 'L', p + 'R'); }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
  },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), done = new Set(); let asks = 0;
    // The drawing is laid out again after every swap, so the picture always shows the real links.
    const relay = () => { let k = 0; const lay = (x, dep) => { if (x < 0) return; lay(N[x].l, dep + 1); N[x].x = k++; N[x].y = dep; lay(N[x].r, dep + 1); }; lay(tr.root, 0); };
    const V = i => (i < 0 ? 'null' : N[i].v), nm = i => (i < 0 ? 'empty' : 'node ' + N[i].v);
    const show = cur => [TR('tree', tr, i => (i === cur ? 'on' : done.has(i) ? 'hit' : ''))];
    if (tr.root < 0) { s(2, 'The tree is empty. There is nothing to swap, so return null.', show(-1), [], { end: true }); F.res = []; return F; }
    const inv = i => {
      const n = N[i], l = n.l, r = n.r;
      if (l < 0 && r < 0) {
        s(2, `Call on node ${n.v}. It is not empty, so the call goes on.`, show(i), [['root', n.v]]);
        done.add(i);
        s(6, `Node ${n.v} is a leaf. Both calls got an empty tree and returned null. Swapping two empty children changes nothing.`, show(i), [['root', n.v], ['left', 'null'], ['right', 'null']]);
        return;
      }
      s(2, `Call on node ${n.v}. It is not empty. First invert each child, then swap the two.`, show(i), [['root', n.v]]);
      if (l >= 0) inv(l);
      s(3, l < 0 ? `Node ${n.v} has no left child, so the left call returns null.` : `Back in node ${n.v}. Everything under node ${V(l)} is now inverted. left = node ${V(l)}.`, show(i), [['root', n.v], ['left', V(l)]]);
      if (r >= 0) inv(r);
      s(4, r < 0 ? `Node ${n.v} has no right child, so the right call returns null.` : `Back in node ${n.v}. Everything under node ${V(r)} is now inverted. right = node ${V(r)}.`, show(i), [['root', n.v], ['left', V(l)], ['right', V(r)]]);
      const empty = 'Nothing: that side becomes empty', right = r < 0 ? empty : `Node ${V(r)}`;
      const ask = asks++ < 2 ? { ask: { q: `Both subtrees of node ${n.v} are inverted. Its left side is ${nm(l)} and its right side is ${nm(r)}. What is on its left side after the swap?`, right, wrong: others(right, [l < 0 ? empty : `Node ${V(l)}`, `Node ${n.v}`], 'It does not change') } } : {};
      n.l = r; n.r = l; relay(); done.add(i);
      s(6, `Swap the two answers. The left side of node ${n.v} is now ${nm(r)} and its right side is ${nm(l)}. Each child moved with everything below it.`, show(i), [['root', n.v], ['left', V(l)], ['right', V(r)]], ask);
    };
    inv(tr.root);
    const res = DSA.tree.to(toObj(tr));
    s(7, `The first call returns the root. Every node has swapped its children. Level by level, the tree now reads ${res.map(v => (v === null ? 'null' : v)).join(', ')}.`, show(-1), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 427,
  ask: 'A square grid holds 0s and 1s, and its side is a power of 2. Build its quad tree. A block with equal cells is one leaf. Any other block is a node with four children, one per quarter.',
  signals: ['A square is cut into four equal quarters again and again.', 'The answer for a block depends only on the answers for its four quarters.'],
  hints: ['A single cell is easy: it is always a leaf. How could you build a bigger block from smaller ones?', 'Build the four quarters first. The block is a single leaf only if all four quarters are leaves and hold the same value.', 'Recurse with a top-left corner and a size. Size 1 returns a leaf. Otherwise build four quarters, then merge them into one leaf or return a node with four children.'],
  idea: 'A block has equal cells exactly when its four quarters are leaves that share one value. So the four child answers are enough to decide the parent. No block is scanned again, and each cell is read once, at size 1.',
  steps: ['A block of size 1 is a leaf with the value of its cell.', 'Split a bigger block into four quarters and build each one.', 'If all four are leaves with the same value, return one leaf with that value.', 'Otherwise return a node that is not a leaf, with the four quarters as its children.'],
  cx: 'O(n²) time for an n × n grid: each cell is read once, and the bigger blocks are fewer than the cells. O(log n) space for the call stack.',
  traps: ['Merging when the four values are equal but one quarter is not a leaf. The value of a node that is not a leaf means nothing.', 'Mixing up the order of the quarters: top-left, top-right, bottom-left, bottom-right.', 'Scanning the whole block at every level to see if its cells are equal. That works but costs O(n² log n).'],
  follow: 'On LeetCode you return new Node(val, isLeaf, topLeft, topRight, bottomLeft, bottomRight), and a leaf has null children. This page shows the result as nested lists: a number for a leaf, a list of four for a node.',
  fn: 'construct',
  code: [
    'function construct(grid) {',
    '  const build = (r, c, size) => {',
    '    if (size === 1) return { val: grid[r][c] === 1, isLeaf: true };',
    '    const h = size / 2;',
    '    const tl = build(r, c, h), tr = build(r, c + h, h);',
    '    const bl = build(r + h, c, h), br = build(r + h, c + h, h);',
    '    if ([tl, tr, bl, br].every(q => q.isLeaf && q.val === tl.val)) {',
    '      return { val: tl.val, isLeaf: true };       // four equal leaves: merge into one',
    '    }',
    '    return { val: true, isLeaf: false,',
    '      topLeft: tl, topRight: tr, bottomLeft: bl, bottomRight: br };',
    '  };',
    '  return build(0, 0, grid.length);',
    '}',
  ],
  call: (f, d) => { const ser = q => (q.isLeaf ? (q.val ? 1 : 0) : [ser(q.topLeft), ser(q.topRight), ser(q.bottomLeft), ser(q.bottomRight)]); return ser(f(d.grid)); },
  presets: [{ grid: [[1, 1, 0, 0], [1, 1, 0, 0], [0, 1, 1, 1], [1, 1, 1, 1]] }, { grid: [[0, 1], [1, 0]] }, { grid: [[1, 1], [1, 1]] }],
  gen: () => {
    const n = pick([1, 2, 2, 4, 4, 4]), g = Array.from({ length: n }, () => Array(n).fill(0));
    const fill = (r, c, size) => { if (size === 1 || Math.random() < 0.35) { const v = rnd(2); for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) g[r + i][c + j] = v; return; } const h = size / 2; fill(r, c, h); fill(r, c + h, h); fill(r + h, c, h); fill(r + h, c + h, h); };
    fill(0, 0, n); return { grid: g };
  },
  tests: [[{ grid: [[0]] }, 0], [{ grid: [[1, 1], [1, 1]] }, 1], [{ grid: [[0, 1], [1, 0]] }, [0, 1, 1, 0]], [{ grid: [[1, 1, 0, 0], [1, 1, 0, 0], [0, 1, 1, 1], [1, 1, 1, 1]] }, [1, 0, [0, 1, 1, 1], 1]], [{ grid: [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 0]] }, [1, 1, 1, [1, 1, 1, 0]]]],
  // Independent: top down. Count the 1s of the whole block; only a mixed block is split.
  brute: d => {
    const g = d.grid;
    const go = (r, c, n) => { let ones = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) ones += g[r + i][c + j]; if (ones === 0) return 0; if (ones === n * n) return 1; const h = n / 2; return [go(r, c, h), go(r, c + h, h), go(r + h, c, h), go(r + h, c + h, h)]; };
    return go(0, 0, g.length);
  },
  run(d) {
    const g = d.grid, n = g.length, F = [], s = rec(F), mark = g.map(row => row.map(() => '')); let asks = 0;
    const isLeaf = q => typeof q === 'number', txt = q => (isLeaf(q) ? 'leaf ' + q : 'node');
    const names = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
    const show = (r, c, size, four) => [G('grid', g.map((row, i) => row.map((v, j) => ({ v, c: i >= r && i < r + size && j >= c && j < c + size ? 'on' : mark[i][j] }))), { rh: g.map((_, i) => 'r' + i), ch: g.map((_, j) => 'c' + j) }), L('answers of the four quarters', (four || []).map((q, k) => `${names[k]}: ${txt(q)}`))];
    const paint = (r, c, size, cl) => { for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) mark[r + i][c + j] = cl; };
    const build = (r, c, size) => {
      const vars = [['r', r], ['c', c], ['size', size]], here = `the block at row ${r}, column ${c}, size ${size}`;
      if (size === 1) { s(3, `Cell (${r}, ${c}) is a block of size 1. One cell is always a leaf. Its value is ${g[r][c]}.`, show(r, c, 1), vars); mark[r][c] = 'pre'; return g[r][c]; }
      const h = size / 2;
      s(4, `${cap(here)}: split it into four quarters of size ${h}. Each quarter is solved first.`, show(r, c, size), vars.concat([['h', h]]));
      const four = [build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h)], tl = four[0];
      s(6, `Back in ${here}. Its four quarters returned: ${four.map(txt).join(', ')}.`, show(r, c, size, four), vars);
      const leaves = four.every(isLeaf), merge = leaves && four.every(q => q === tl);
      const one = v => `One leaf with the value ${v}`, node = 'A node with these four as children';
      const ask = asks++ < 3 ? { ask: { q: `The four quarters returned: ${four.map(txt).join(', ')}. What does this block return?`, right: merge ? one(tl) : node, wrong: merge ? [node] : [one(leaves ? tl : 1), 'The top-left quarter only'] } } : {};
      if (merge) { paint(r, c, size, 'hit'); s(8, `All four are leaves with the value ${tl}. They merge: this whole block is one leaf ${tl}, and the four small leaves are dropped.`, show(r, c, size, four), vars, ask); return tl; }
      s(10, `${leaves ? 'The four leaves do not all hold the same value' : 'At least one quarter is a node, not a leaf'}. So this block cannot be one leaf. It becomes a node with the four quarters as children.`, show(r, c, size, four), vars, ask);
      return four;
    };
    const res = build(0, 0, n);
    s(13, `The call on the whole grid returns the root: ${isLeaf(res) ? 'one leaf ' + res : 'a node with four children'}. As nested lists: ${JSON.stringify(res)}.`, show(0, 0, 0), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 572,
  ask: 'Given two binary trees, decide if the second one appears inside the first. It must match a node of the first tree together with everything below that node.',
  signals: ['One tree must be found inside another, as a whole subtree.', 'It needs two questions: are two trees the same, and where could a match start?'],
  hints: ['Suppose you already had a helper that tells if two trees are exactly the same. How would you use it?', 'A match can start at any node of the big tree. Test the current node. If it fails, ask the same question for both children.', 'Write sameTree: two empty trees are equal, one empty tree is not, otherwise compare values and both child pairs. Then isSubtree is true if sameTree holds here, or isSubtree holds for a child.'],
  idea: 'The second tree is inside the first exactly when it equals the tree that starts at some node. Trying the node itself, then its left child, then its right child covers every start. Each test compares down to the empty children, so extra nodes below are caught.',
  steps: ['sameTree: if either tree is empty, they are equal only when both are empty.', 'sameTree: otherwise the values must be equal, the left pair must be the same and the right pair must be the same.', 'isSubtree: an empty big tree has no match.', 'If the tree at this node is the same as the small tree, return true.', 'Otherwise return true if the left child or the right child contains a match.'],
  cx: 'O(m × n) time in the worst case, for trees of m and n nodes. O(h) space for the call stack.',
  traps: ['Stopping at the first node with the right value. If that start fails, a deeper node may still match.', 'Accepting a match when the big tree has extra nodes below it. A subtree includes everything down to the leaves.', 'Returning true in sameTree when only one side is empty.'],
  follow: 'For O(m + n), write both trees as strings with a mark for every empty child. Put a separator before every value, so that 2 is not found inside 12. Then search one string in the other with KMP. Hashing every subtree also works.',
  fn: 'isSubtree',
  code: [
    'function sameTree(a, b) {',
    '  if (!a || !b) return a === b;        // equal only when both are empty',
    '  return a.val === b.val && sameTree(a.left, b.left) && sameTree(a.right, b.right);',
    '}',
    'function isSubtree(root, subRoot) {',
    '  if (!root) return false;             // nothing left to try',
    '  if (sameTree(root, subRoot)) return true;    // a match starts at this node',
    '  return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv), DSA.tree.from(d.sub)),
  presets: [{ lv: [3, 4, 5, 1, 2], sub: [4, 1, 2] }, { lv: [3, 4, 5, 1, 2, null, null, null, null, 0], sub: [4, 1, 2] }, { lv: [1, 1, null, 1, null, 2], sub: [1, 2] }],
  gen: () => {
    const val = () => 1 + rnd(3), lv = randTreeLv(1 + rnd(8), val), all = [];
    const walk = n => { if (!n) return; all.push(n); walk(n.left); walk(n.right); }; walk(DSA.tree.from(lv));
    let sub;
    if (Math.random() < 0.6) { sub = DSA.tree.to(pick(all)); if (sub.length > 1 && Math.random() < 0.3) { sub.pop(); while (sub[sub.length - 1] === null) sub.pop(); } }
    else sub = randTreeLv(1 + rnd(3), val);
    return { lv, sub };
  },
  tests: [[{ lv: [3, 4, 5, 1, 2], sub: [4, 1, 2] }, true], [{ lv: [3, 4, 5, 1, 2, null, null, null, null, 0], sub: [4, 1, 2] }, false], [{ lv: [1], sub: [1] }, true], [{ lv: [1, 1], sub: [1] }, true], [{ lv: [1, 2, 3], sub: [1, 2] }, false], [{ lv: [1], sub: [2] }, false], [{ lv: [], sub: [1] }, false], [{ lv: [12], sub: [2] }, false], [{ lv: [1, 1, null, 1, null, 2], sub: [1, 2] }, true]],
  // Independent: write every subtree of the big tree as a string and look for the string of the small tree.
  brute: d => {
    const T = buildTree(d.lv), S = buildTree(d.sub);
    const ser = (t, i) => (i < 0 ? '#' : `(${t.nodes[i].v} ${ser(t, t.nodes[i].l)} ${ser(t, t.nodes[i].r)})`);
    const want = ser(S, S.root);
    return T.nodes.some((_, i) => ser(T, i) === want);
  },
  run(d) {
    const T = buildTree(d.lv), S = buildTree(d.sub), F = [], s = rec(F), nT = namer(T, true), nS = namer(S, true), mA = new Set(), mB = new Set(), failed = new Set();
    let start = -1, curA = -1, curB = -1, badA = -1, badB = -1, asks = 0, asks2 = 0;
    const show = () => [TR('root: the big tree', T, i => (i === badA ? 'bad' : i === curA ? 'on' : mA.has(i) ? 'hit' : i === start ? 'sel' : failed.has(i) ? 'out' : ''), nT.tag), TR('subRoot: the small tree', S, i => (i === badB ? 'bad' : i === curB ? 'on' : mB.has(i) ? 'hit' : ''), nS.tag)];
    const vars = () => (start < 0 ? [] : [['start', T.nodes[start].v]]).concat(curA >= 0 && curB >= 0 ? [['a.val', T.nodes[curA].v], ['b.val', S.nodes[curB].v]] : []);
    const fin = top => (top ? { end: true } : {}), ans = (top, v) => (top ? ` The answer is ${v}.` : '');
    const same = (a, b) => {
      if (a < 0 && b < 0) return true;
      if (a < 0 || b < 0) {
        badA = a; badB = b; curA = curB = -1;
        s(2, a < 0 ? `The small tree has ${nS(b)} here, but the big tree has no node at this place. One side is empty and the other is not: false.` : `The big tree has ${nT(a)} here, but the small tree has no node at this place. The big tree has an extra node: false.`, show(), vars(), asks2++ < 2 ? { ask: { q: a < 0 ? `All values matched so far. Now the small tree has ${nS(b)}, but the big tree has no node at that place. Is this start a match?` : `All values matched so far. Now the big tree has ${nT(a)}, but the small tree has no node at that place. Is this start a match?`, right: a < 0 ? 'No: a node of the small tree has no partner' : 'No: the big tree has an extra node below', wrong: ['Yes: all compared values were equal', 'Yes: an empty place matches any node'] } } : {});
        badA = badB = -1; return false;
      }
      const x = T.nodes[a], y = S.nodes[b]; curA = a; curB = b;
      const go = 'The values match, so the children are compared next', stop = 'The values differ, so this start fails at once';
      const ask = a === start && b === S.root && asks++ < 3 ? { ask: { q: `Try ${nT(a)} of the big tree as the start. Its value is ${x.v}. The root of the small tree is ${y.v}. What happens?`, right: x.v === y.v ? go : stop, wrong: [x.v === y.v ? stop : go] } } : {};
      if (x.v !== y.v) { badA = a; badB = b; s(3, `${cap(nT(a))} of the big tree against ${nS(b)} of the small tree: ${x.v} is not ${y.v}. The values differ, so these two trees are not the same.`, show(), vars(), ask); badA = badB = -1; return false; }
      mA.add(a); mB.add(b);
      const leaves = x.l < 0 && x.r < 0 && y.l < 0 && y.r < 0;
      s(3, `${cap(nT(a))} of the big tree against ${nS(b)} of the small tree: both values are ${x.v}. ${leaves ? 'Both are leaves, so their empty children match too. This pair is the same.' : 'Now the left children must match, and then the right children.'}`, show(), vars(), ask);
      return same(x.l, y.l) && same(x.r, y.r);
    };
    const sub = (i, top) => {
      if (i < 0) { if (top) s(6, 'The big tree is empty, so nothing can match. The answer is false.', show(), [], { end: true }); return false; }
      start = i;
      const ok = same(i, S.root);
      start = i; curA = curB = -1;
      if (ok) { s(7, `Every node of the small tree found its partner under ${nT(i)}, and no node is extra. A match starts here: return true.${ans(top, true)}`, show(), vars(), fin(top)); return true; }
      mA.clear(); mB.clear(); failed.add(i);
      const l = T.nodes[i].l, r = T.nodes[i].r;
      if (l < 0 && r < 0) { s(8, `No match starts at ${nT(i)}, and it has no children. Both calls get an empty tree, so this call returns false.${ans(top, false)}`, show(), vars(), fin(top)); return false; }
      s(7, `The tree that starts at ${nT(i)} is not the same as the small tree. A match may still start lower, so try its children.`, show(), vars());
      const a = sub(l, false), b = a ? false : sub(r, false);
      if (!a && !b) start = i;
      s(8, a ? `The left call found a match, so the call on ${nT(i)} returns true. The right side is not searched.${ans(top, true)}` : b ? `The left call found nothing, but the right call found a match. The call on ${nT(i)} returns true.${ans(top, true)}` : `No match under ${nT(i)} on the left or on the right. This call returns false.${ans(top, false)}`, show(), a || b ? [] : vars(), fin(top));
      return a || b;
    };
    F.res = sub(T.root, true); return F;
  },
});

DSA.problem({
  num: 872,
  ask: 'Read the leaves of a binary tree from left to right to get its leaf sequence. Decide if two trees have the same leaf sequence. Their shapes may be different.',
  signals: ['Only the leaves matter, and their order from left to right.', 'The leaf list of a node is built from the leaf lists of its two children.'],
  hints: ['The two shapes can differ, so you cannot walk both trees in step. What can you compare instead?', 'Turn each tree into the list of its leaf values. For any node, all leaves of the left child come before all leaves of the right child.', 'An empty tree gives an empty list and a leaf gives a list with its value. Any other node joins the left list and the right list. Compare the two final lists.'],
  idea: 'Every leaf under the left child lies to the left of every leaf under the right child. So joining the left list and the right list, in that order, gives the leaves of a node in order. Two trees are leaf-similar exactly when these lists are equal.',
  steps: ['An empty tree returns an empty list.', 'A node with no children is a leaf: return a list with its value.', 'Any other node returns the list of its left child followed by the list of its right child.', 'Build the list for each tree.', 'Return true if the two lists have the same length and the same value at every index.'],
  cx: 'O(n) calls for each tree. Joining lists copies values, so a very deep tree can cost O(n × h). O(n) space for the lists.',
  traps: ['Treating a node with one child as a leaf. A leaf has no children at all.', 'Comparing only the number of leaves, or comparing them as sets. The order matters.', 'Visiting the right child before the left child, which reverses the list.'],
  follow: 'To avoid the copying, pass one shared array down and push each leaf into it. That is O(n). A harder follow-up compares leaf by leaf with two stacks and stops at the first difference.',
  fn: 'leafSimilar',
  code: [
    'function leafSimilar(root1, root2) {',
    '  const leaves = node => {',
    '    if (!node) return [];',
    '    if (!node.left && !node.right) return [node.val];        // a leaf: a list of one',
    '    return leaves(node.left).concat(leaves(node.right));     // left leaves come first',
    '  };',
    '  const a = leaves(root1), b = leaves(root2);',
    '  return a.length === b.length && a.every((v, i) => v === b[i]);',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.a), DSA.tree.from(d.b)),
  presets: [{ a: [1, 2, 3, 4, 5], b: [7, 4, 8, null, null, 5, 3] }, { a: [1, 2, 3], b: [1, 3, 2] }, { a: [3, 5, 1, 6, 2, 9, 8, null, null, 7, 4], b: [3, 5, 1, 6, 7, 4, 2, null, null, null, null, null, null, 9, 8] }],
  gen: () => {
    const mk = () => DSA.tree.from(randTreeLv(1 + rnd(6), () => 1 + rnd(9)));
    const lf = (n, out) => { if (!n) return out; if (!n.left && !n.right) out.push(n); lf(n.left, out); lf(n.right, out); return out; };
    const t1 = mk(), l1 = lf(t1, []); let t2 = mk();
    for (let k = 0; k < 20 && lf(t2, []).length !== l1.length && Math.random() < 0.9; k++) t2 = mk();
    const l2 = lf(t2, []);
    if (l1.length === l2.length && Math.random() < 0.7) l2.forEach((n, i) => { n.val = l1[i].val; });
    return { a: DSA.tree.to(t1), b: DSA.tree.to(t2) };
  },
  tests: [[{ a: [3, 5, 1, 6, 2, 9, 8, null, null, 7, 4], b: [3, 5, 1, 6, 7, 4, 2, null, null, null, null, null, null, 9, 8] }, true], [{ a: [1, 2, 3], b: [1, 3, 2] }, false], [{ a: [1], b: [1] }, true], [{ a: [], b: [1] }, false], [{ a: [1, 2], b: [2, 2] }, true], [{ a: [1, 2, 3], b: [1, 2] }, false], [{ a: [1, 2, null, 3], b: [1, null, 2, null, 3] }, true]],
  // Independent: no recursion. Walk each tree with a stack and write its leaves into one string.
  brute: d => {
    const list = lv => { const t = buildTree(lv), out = [], st = t.root < 0 ? [] : [t.root]; while (st.length) { const n = t.nodes[st.pop()]; if (n.l < 0 && n.r < 0) out.push(n.v); if (n.r >= 0) st.push(n.r); if (n.l >= 0) st.push(n.l); } return out.join(','); };
    return list(d.a) === list(d.b);
  },
  run(d) {
    const trees = [buildTree(d.a), buildTree(d.b)], names = trees.map(namer), ret = [{}, {}], cur = [-1, -1], lists = [null, null], F = [], s = rec(F); let asks = 0;
    const fmt = v => `[${v.join(', ')}]`;
    const show = () => trees.map((t, k) => TR(`tree ${k + 1} (label = list returned by that node)`, t, i => (i === cur[k] ? 'on' : ret[k][i] ? (t.nodes[i].l < 0 && t.nodes[i].r < 0 ? 'hit' : 'pre') : ''), i => (ret[k][i] ? `[${ret[k][i].join(',')}]` : ''))).concat([L('a: leaves of tree 1', lists[0] || []), L('b: leaves of tree 2', lists[1] || [])]);
    s(2, 'leaves(node) returns the leaf values under a node, from left to right. It runs on tree 1 first, then on tree 2.', show(), []);
    const leaves = (k, i) => {
      const t = trees[k], nm = i2 => `${names[k](i2)} of tree ${k + 1}`;
      if (i < 0) return [];
      const n = t.nodes[i];
      if (n.l < 0 && n.r < 0) { cur[k] = i; ret[k][i] = [n.v]; s(4, `${cap(nm(i))} has no children, so it is a leaf. It returns [${n.v}].`, show(), [['node', n.v], ['returns', fmt([n.v])]]); return [n.v]; }
      const lft = leaves(k, n.l), rgt = leaves(k, n.r), out = lft.concat(rgt), right = fmt(out);
      const ask = lft.length && rgt.length && asks++ < 3 ? { ask: { q: `${cap(nm(i))} gets ${fmt(lft)} from its left child and ${fmt(rgt)} from its right child. What does it return?`, right, wrong: others(right, [fmt(rgt.concat(lft)), fmt(lft), fmt(rgt)], '[]') } } : {};
      cur[k] = i; ret[k][i] = out;
      s(5, `${cap(nm(i))} is not a leaf. Its left side gives ${n.l < 0 ? '[] (no child)' : fmt(lft)} and its right side gives ${n.r < 0 ? '[] (no child)' : fmt(rgt)}. Left first, then right: ${right}.`, show(), [['node', n.v], ['returns', right]], ask);
      return out;
    };
    const a = leaves(0, trees[0].root); cur[0] = -1; lists[0] = a;
    if (trees[0].root < 0) s(3, 'Tree 1 is empty, so its list is [].', show(), [['a', '[]']]);
    const b = leaves(1, trees[1].root); cur[1] = -1; lists[1] = b;
    if (trees[1].root < 0) s(3, 'Tree 2 is empty, so its list is [].', show(), [['b', '[]']]);
    s(7, `a = ${fmt(a)} and b = ${fmt(b)}. The shapes of the trees no longer matter. Only these two lists are compared.`, show(), [['a', fmt(a)], ['b', fmt(b)]]);
    const diff = a.findIndex((v, i) => v !== b[i]), ok = a.length === b.length && diff < 0;
    s(8, ok ? 'Both lists have the same length and the same value at every index. The trees are leaf-similar: true.' : a.length !== b.length ? `a has ${a.length} value${a.length === 1 ? '' : 's'} and b has ${b.length}. The lengths differ, so the answer is false.` : `At index ${diff}, a has ${a[diff]} but b has ${b[diff]}. The answer is false.`, show(), [['a', fmt(a)], ['b', fmt(b)]], { end: true, ask: { q: `a = ${fmt(a)} and b = ${fmt(b)}. Are the two trees leaf-similar?`, right: ok ? 'Yes' : 'No', wrong: [ok ? 'No' : 'Yes'] } });
    F.res = ok; return F;
  },
});

DSA.problem({
  num: 337,
  ask: 'Houses form a binary tree and each holds some money. If a thief robs two houses that are directly linked, the alarm rings. Return the most money the thief can take without ringing it.',
  signals: ['A choice at a node limits the choice at its children: take it or skip it.', 'One number per subtree is not enough, because the parent needs to know both cases.'],
  hints: ['If you rob a house, what must be true for its two children? If you skip it, what are the children free to do?', 'The parent needs two numbers from each child: the best total if that child is robbed, and the best total if it is skipped.', 'Return a pair from every call. take = value + skip of both children. skip = for each child the larger of its two numbers, added. The answer is the larger number of the root.'],
  idea: 'For each subtree there are only two cases: its root is robbed or it is not. If it is robbed, both children must be skipped. If it is not, each child uses whichever of its two cases is better. One pair per node covers both cases, so every node is solved once.',
  steps: ['An empty tree returns [0, 0].', 'Get the pair [take, skip] of the left child and of the right child.', 'take = the value of the node + skip of the left child + skip of the right child.', 'skip = the larger number of the left pair + the larger number of the right pair.', 'Return [take, skip]. The final answer is the larger number of the pair of the root.'],
  cx: 'O(n) time, O(h) space for the call stack.',
  traps: ['Writing skip = take of the left child + take of the right child. A skipped node does not force its children to be robbed.', 'Calling one function for "rob" and another for "skip" on every child. The same subtrees are solved again and again, which becomes exponential.', 'Robbing by levels, odd levels against even levels. The best plan can skip two levels in a row.'],
  follow: 'Another way keeps a one-value recursion and stores the answer for each node in a Map. It is also O(n) but needs extra memory. The pair version is what they hope to see.',
  fn: 'rob',
  code: [
    'function rob(root) {',
    '  const dfs = node => {',
    '    if (!node) return [0, 0];                  // [best if robbed, best if skipped]',
    '    const [takeL, skipL] = dfs(node.left);',
    '    const [takeR, skipR] = dfs(node.right);',
    '    const take = node.val + skipL + skipR;     // rob this house: skip both children',
    '    const skip = Math.max(takeL, skipL) + Math.max(takeR, skipR);   // children are free',
    '    return [take, skip];',
    '  };',
    '  return Math.max(...dfs(root));',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [3, 2, 5, null, 4, null, 1] }, { lv: [3, 4, 5, 1, 3, null, 1] }, { lv: [4, 1, null, 2, null, 3] }],
  gen: () => ({ lv: randTreeLv(rnd(9), () => 1 + rnd(9)) }),
  tests: [[{ lv: [3, 2, 3, null, 3, null, 1] }, 7], [{ lv: [3, 4, 5, 1, 3, null, 1] }, 9], [{ lv: [5] }, 5], [{ lv: [] }, 0], [{ lv: [4, 1, null, 2, null, 3] }, 7], [{ lv: [3, 2, 5, null, 4, null, 1] }, 9]],
  // Independent: try every set of houses, drop the sets with two linked houses, keep the largest total.
  brute: d => {
    const t = buildTree(d.lv), m = t.nodes.length; let best = 0;
    for (let mask = 0; mask < (1 << m); mask++) {
      let sum = 0, ok = true;
      t.nodes.forEach((n, i) => { if (!((mask >> i) & 1)) return; sum += n.v; if ((n.l >= 0 && ((mask >> n.l) & 1)) || (n.r >= 0 && ((mask >> n.r) & 1))) ok = false; });
      if (ok && sum > best) best = sum;
    }
    return best;
  },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, nm = namer(tr), ret = {}, chosen = new Set(), F = [], s = rec(F); let cur = -1, asks = 0;
    const pr = p => `[${p[0]}, ${p[1]}]`;
    const show = () => [TR('houses (label = [take, skip] returned by that node)', tr, i => (chosen.has(i) ? 'hit' : i === cur ? 'on' : ret[i] ? 'pre' : ''), i => (ret[i] ? pr(ret[i]) : ''))];
    const dfs = i => {
      if (i < 0) return [0, 0];
      const n = N[i], L2 = dfs(n.l), R2 = dfs(n.r), [takeL, skipL] = L2, [takeR, skipR] = R2, leaf = n.l < 0 && n.r < 0;
      cur = i;
      const got = [['takeL', takeL], ['skipL', skipL], ['takeR', takeR], ['skipR', skipR]];
      s(5, leaf ? `${cap(nm(i))} has no children. Both calls got an empty tree and returned [0, 0].` : `Both children of ${nm(i)} have answered. Left: ${n.l < 0 ? 'no child, so [0, 0]' : pr(L2)}. Right: ${n.r < 0 ? 'no child, so [0, 0]' : pr(R2)}. Each pair is [take, skip].`, show(), got);
      const take = n.v + skipL + skipR;
      s(6, `Rob ${nm(i)}: its own ${n.v}, and both children must be skipped. take = ${n.v} + ${skipL} + ${skipR} = ${take}.`, show(), got.concat([['take', take]]));
      const skip = Math.max(takeL, skipL) + Math.max(takeR, skipR), right = String(skip);
      const ask = !leaf && asks++ < 3 ? { ask: { q: `${cap(nm(i))} is skipped. The left side returned ${pr(L2)} and the right side ${pr(R2)}, each as [take, skip]. What is skip for this node?`, right, wrong: others(right, [String(takeL + takeR), String(skipL + skipR), String(skip + n.v)], String(skip + 1)) } } : {};
      s(7, `Skip ${nm(i)}: each child is free, so use the larger number of each pair. skip = max(${takeL}, ${skipL}) + max(${takeR}, ${skipR}) = ${skip}.`, show(), got.concat([['take', take], ['skip', skip]]), ask);
      ret[i] = [take, skip];
      s(8, `${cap(nm(i))} returns [${take}, ${skip}]: ${take} if it is robbed, ${skip} if it is skipped.`, show(), [['take', take], ['skip', skip]]);
      return [take, skip];
    };
    if (tr.root < 0) s(3, 'There are no houses. The call on an empty tree returns [0, 0].', show(), []);
    const top = dfs(tr.root), best = Math.max(top[0], top[1]);
    cur = -1;
    // Walk down once more to mark one best set of houses for the last picture.
    const mark = (i, free) => { if (i < 0) return; const takeIt = free && ret[i][0] > ret[i][1]; if (takeIt) chosen.add(i); mark(N[i].l, !takeIt); mark(N[i].r, !takeIt); };
    mark(tr.root, true);
    const vals = [...chosen].map(i => N[i].v);
    s(10, `The root returned ${pr(top)}. The answer is the larger number: ${best}.${vals.length ? ` One best plan robs the marked house${vals.length === 1 ? '' : 's'}: ${vals.join(' + ')} = ${best}.` : ''}`, show(), [['answer', best]], { end: true, ask: { q: `The root returned ${pr(top)}, as [take, skip]. What is the answer?`, right: String(best), wrong: others(String(best), [String(Math.min(top[0], top[1])), String(top[0] + top[1])], String(best + 1)) } });
    F.res = best; return F;
  },
});
})();
