// Trees, part 1: return one thing and update another, pass the limits downward, level by level with a queue.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tree-1.js
(() => {
const inf = x => (x === Infinity ? '∞' : x === -Infinity ? '−∞' : String(x));
// A name for the node at index i that cannot be confused when a value appears twice in the tree.
const namer = tr => {
  const par = {}, cnt = {};
  tr.nodes.forEach((n, i) => { cnt[n.v] = (cnt[n.v] || 0) + 1; if (n.l >= 0) par[n.l] = [i, 'left']; if (n.r >= 0) par[n.r] = [i, 'right']; });
  return i => { const v = tr.nodes[i].v; return i === tr.root ? `the root ${v}` : cnt[v] > 1 ? `node ${v} (${par[i][1]} child of ${tr.nodes[par[i][0]].v})` : `node ${v}`; };
};
// A random tree with 1 to maxN nodes as a level-order array. Nodes are hung on random free places, so deep and lopsided shapes appear.
const randTree = (maxN, lo, hi) => {
  const mk = () => ({ val: R(1, lo, hi)[0], left: null, right: null });
  const n = 1 + Math.floor(Math.random() * maxN), root = mk(), all = [root];
  while (all.length < n) { const p = pick(all), side = Math.random() < 0.5 ? 'left' : 'right'; if (!p[side]) { p[side] = mk(); all.push(p[side]); } }
  return DSA.tree.to(root);
};
// Every node of a tree object with its parent, for the slow answers.
const withParents = root => { const out = []; const go = (n, parent) => { if (!n) return; const e = { n, parent }; out.push(e); go(n.left, e); go(n.right, e); }; go(root, null); return out; };

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 543, anim: 'diam',
  ask: 'Return the length of the longest path between any two nodes of a binary tree. The length is the number of edges. The path does not have to pass through the root.',
  signals: ['The best path may bend at any node and use both of its sides.', 'A parent can continue a path from a child on one side only.'],
  hints: ['Pick one node as the highest point of a path. How long can the path be on each side of it?', 'On each side the path can go down as far as the height of that side. So the longest path that bends here is left height plus right height.', 'Write a function that returns the height of a node. Before it returns, compare left height + right height with a shared best value.'],
  idea: 'Every path has one highest node, where it bends. The longest path that bends at a node has left height + right height edges. The height function visits every node, so checking this sum at each node covers every possible path.',
  steps: ['Keep a shared value best = 0.', 'height of a missing node is 0.', 'At a node, get L and R, the heights of the left and right sides.', 'Update best with L + R.', 'Return 1 + max(L, R) to the parent.', 'After the walk, return best.'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Returning L + R to the parent. The parent can use only one side, so it needs 1 + max(L, R).', 'Taking only the path through the root. The longest path can sit fully inside one subtree.', 'Counting nodes when the question counts edges. The answer is then too big by 1.'],
  follow: 'Maximum Path Sum (124) has the same shape with sums in place of heights. A side with a negative sum is dropped there.',
});
DSA.problem({
  num: 98, anim: 'isbst',
  ask: 'Decide whether a binary tree is a valid binary search tree. Every value in the left subtree of a node must be smaller than the node, and every value in the right subtree must be larger.',
  signals: ['A rule about a node depends on all nodes above it, not only on its parent.', 'Each step down makes the allowed range of values smaller.'],
  hints: ['Is it enough to compare each node with its two children? Try a small tree where a grandchild breaks the rule.', 'Each node has a range of allowed values. Going left lowers the upper limit. Going right raises the lower limit.', 'Pass lo and hi down with each call. A value that is not strictly between lo and hi makes the tree invalid. The left child gets hi = the node value, the right child gets lo = the node value.'],
  idea: 'A node deep in the tree must respect every node above it. The pair lo and hi holds all those rules in two numbers. So one comparison per node checks the node against all of its ancestors.',
  steps: ['Start at the root with the range from −∞ to ∞.', 'A missing node is valid.', 'If the value is not strictly between lo and hi, return false.', 'Check the left child with the range lo to the node value.', 'Check the right child with the range from the node value to hi.'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Comparing a node only with its direct children. A value deep in the left subtree can still be larger than the root.', 'Allowing equal values. The usual rule is strict, so use ≤ and ≥ for the failing test.', 'Starting with the smallest and largest 32-bit numbers as limits. A node may hold exactly that value. Use −∞ and ∞, or null.'],
  follow: 'A second way: an inorder walk of a valid BST gives strictly rising values. Keep the previous value and compare.',
});
DSA.problem({
  num: 102, anim: 'level',
  ask: 'Return the values of a binary tree level by level, from top to bottom. Each level is one list, read from left to right.',
  signals: ['The answer is grouped by depth.', 'Nodes closer to the root must be handled before deeper ones: breadth-first search.'],
  hints: ['A depth-first walk dives down one branch. Which data structure lets you finish one whole level first?', 'Keep the nodes of the current level together. Their children, taken in order, are exactly the next level.', 'Start with a list holding the root. Record the values of the list, build a new list from all the children, and repeat until the list is empty.'],
  idea: 'Suppose the list holds one whole level in left to right order. Then the children of its nodes, taken in the same order, form the next whole level. This is true for the root alone, and it stays true at every step.',
  steps: ['If the root is missing, return an empty list.', 'Set q to a list with the root.', 'Add the values of q to the answer as one level.', 'Build next from the left and right children of every node in q.', 'Set q = next and repeat while q is not empty.'],
  cx: 'O(n) time. O(w) extra space, where w is the widest level.',
  traps: ['Using one queue without knowing where a level ends. Then all levels run together into one list.', 'Calling shift on a big array for every node. It can cost O(n) each time. Use one array per level or a head index.', 'Forgetting the empty tree. The answer is an empty list, not a list with an empty level.'],
  follow: 'With one queue, read its length at the start of each level and take exactly that many nodes. A depth-first walk that passes the depth along also works.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 110,
  ask: 'Decide whether a binary tree is height-balanced. That means: at every node, the heights of the left and right subtrees differ by at most 1.',
  signals: ['A rule must hold at every node, and it needs the heights of both sides.', 'The parent needs one value from a child, but the final answer is a different value.'],
  hints: ['To test one node you need two heights. Who can give you those heights cheaply?', 'A function that computes the height already visits every node, and it knows the heights of both sides there. So the test can be done inside that function.', 'Write height so that it returns the height. Before it returns, compare the two side heights and set a shared flag to false if they differ by more than 1.'],
  idea: 'The height of a node is built from the heights of its two sides, so the two numbers for the test are already there. Testing inside the height function checks every node once, with no extra walk. The flag remembers a failure while the function goes on returning heights.',
  steps: ['Keep a shared flag ok = true.', 'The height of a missing node is 0.', 'At a node, get L and R, the heights of the two sides.', 'If L and R differ by more than 1, set ok = false.', 'Return 1 + max(L, R) to the parent.', 'After the walk, return ok.'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Testing only the root. A tree can have equal side heights at the root and still lean badly deeper down.', 'Calling a separate height function from every node. That works but costs O(n²) on a tree shaped like a chain.', 'Returning the flag from the recursive function. The parent needs the height; the flag is a second, shared value.'],
  follow: 'A common version has no flag: height returns −1 for an unbalanced subtree and passes −1 upward at once. It stops early, and it is still O(n).',
  fn: 'isBalanced',
  code: [
    'function isBalanced(root) {',
    '  let ok = true;',
    '  const height = n => {',
    '    if (!n) return 0;',
    '    const L = height(n.left), R = height(n.right);',
    '    if (Math.abs(L - R) > 1) ok = false;     // this node leans too much',
    '    return 1 + Math.max(L, R);               // the parent needs the height',
    '  };',
    '  height(root);',
    '  return ok;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [3, 9, 20, null, null, 15, 7] }, { lv: [1, 2, 2, 3, 3, null, null, 4, 4] }, { lv: [1, 2, 3, 4, null, null, 5, 6, null, null, 7] }],
  gen: () => ({ lv: Math.random() < 0.08 ? [] : randTree(8, 1, 9) }),
  tests: [[{ lv: [] }, true], [{ lv: [1] }, true], [{ lv: [3, 9, 20, null, null, 15, 7] }, true], [{ lv: [1, 2, 2, 3, 3, null, null, 4, 4] }, false], [{ lv: [1, null, 2, null, 3] }, false], [{ lv: [1, 2, 3, 4, null, null, 5, 6, null, null, 7] }, false]],
  // Slow and independent: the definition from the top down. Every node measures both of its subtrees from scratch.
  brute: d => { const h = n => (n ? 1 + Math.max(h(n.left), h(n.right)) : 0); const bal = n => !n || (Math.abs(h(n.left) - h(n.right)) <= 1 && bal(n.left) && bal(n.right)); return bal(DSA.tree.from(d.lv)); },
  run(d) {
    const tr = buildTree(d.lv), F = [], s = rec(F), H = {}, bad = new Set(), nm = tr.nodes.length ? namer(tr) : null; let ok = true, firstBad = -1;
    const show = cur => [TR('tree (label = height returned)', tr, i => (bad.has(i) ? 'bad' : i === cur ? 'on' : H[i] !== undefined ? 'pre' : ''), i => (H[i] !== undefined ? `h=${H[i]}` : ''))];
    s(2, 'ok starts as true. height will return a height to each parent. On the way it sets ok to false at any node that leans too much.', show(-1), [['ok', ok]]);
    const h = i => {
      if (i < 0) return 0;
      const n = tr.nodes[i];
      s(4, `Visit ${nm(i)}. It is not null, so its height is needed.${n.l < 0 && n.r < 0 ? ' It has no children: both sides will return 0.' : ''}`, show(i), [['ok', ok]]);
      const l = h(n.l), r = h(n.r), diff = Math.abs(l - r);
      s(5, `Back at ${nm(i)}: the left side has height L = ${l}, the right side has height R = ${r}.${(n.l < 0) !== (n.r < 0) ? ' A missing child counts as height 0.' : ''}`, show(i), [['L', l], ['R', r], ['ok', ok]]);
      const ask = (n.l >= 0 || n.r >= 0 || i === tr.root) && { q: `At ${nm(i)} the left height is ${l} and the right height is ${r}. Does this node break the rule?`, right: diff > 1 ? 'Yes, they differ by more than 1' : 'No, they differ by at most 1', wrong: [diff > 1 ? 'No, they differ by at most 1' : 'Yes, they differ by more than 1'] };
      if (diff > 1) { const again = !ok; ok = false; bad.add(i); if (firstBad < 0) firstBad = i; s(6, `${l} and ${r} differ by ${diff}, which is more than 1. So ok ${again ? 'is set to false again' : 'becomes false'}. The walk still goes on.`, show(i), [['L', l], ['R', r], ['ok', ok]], ask ? { ask } : {}); }
      else s(6, `${l} and ${r} differ by ${diff}, which is at most 1. This node is fine, so ok is not touched.`, show(i), [['L', l], ['R', r], ['ok', ok]], ask ? { ask } : {});
      H[i] = 1 + Math.max(l, r);
      s(7, `Return 1 + max(${l}, ${r}) = ${H[i]}. ${i === tr.root ? 'This is the height of the whole tree. Nobody uses it: only ok matters now.' : 'The parent gets the height, not the flag.'}`, show(i), [['L', l], ['R', r], ['ok', ok]]);
      return H[i];
    };
    h(tr.root);
    s(10, !tr.nodes.length ? 'The tree is empty. height returned 0 at once and ok was never changed, so the answer is true.' : ok ? 'No node had side heights that differ by more than 1. ok is still true: the tree is balanced.' : `ok is false. The first node that broke the rule was ${nm(firstBad)}. The tree is not balanced.`, show(-1), [['ok', ok]], { end: true });
    F.res = ok; return F;
  },
});

DSA.problem({
  num: 124,
  ask: 'A path in a binary tree follows edges and uses each node at most once. It may start and end at any node. Return the largest sum of node values that a path can have. The path needs at least one node.',
  signals: ['The best path may bend at any node and use both of its sides.', 'Values can be negative, so a longer path is not always better.'],
  hints: ['Every path has one highest node. If you fix that node, what is the best the path can do on each side?', 'On each side the path goes only downward. Take the best downward sum of that side, or nothing at all if that sum is negative.', 'Write gain so that it returns the best downward sum from a node. Before it returns, update a shared best with node value + left gain + right gain.'],
  idea: 'Each path bends at exactly one node, its highest. The best path bending at a node is its value plus the best downward path on each side, where a negative side is left out. The recursion visits every node, so every possible highest node is tried once.',
  steps: ['Keep a shared value best = −∞.', 'The gain of a missing node is 0.', 'At a node, L and R are the gains of the two sides, but never below 0.', 'Update best with value + L + R: the path that bends here.', 'Return value + max(L, R): a parent can continue one side only.', 'After the walk, return best.'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Returning value + L + R to the parent. That path already bends, so the parent cannot extend it.', 'Starting best at 0. A tree with only negative values then gives 0, but the path needs at least one node.', 'Forgetting to replace a negative gain by 0. A bad side must be dropped, not added.'],
  follow: 'To return the path itself, remember the node where best was set. Then walk down from it on each side, always toward the child with the larger gain.',
  fn: 'maxPathSum',
  code: [
    'function maxPathSum(root) {',
    '  let best = -Infinity;',
    '  const gain = n => {                    // best path sum that starts at n and goes down',
    '    if (!n) return 0;',
    '    const L = Math.max(0, gain(n.left));     // a negative side is left out',
    '    const R = Math.max(0, gain(n.right));',
    '    best = Math.max(best, n.val + L + R);    // the path that bends at n',
    '    return n.val + Math.max(L, R);           // the parent can use one side only',
    '  };',
    '  gain(root);',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [-10, 9, 20, null, null, 15, 7] }, { lv: [1, 2, 3] }, { lv: [5, -8, 4, 3, null, null, -2] }],
  gen: () => ({ lv: randTree(8, -9, 9) }),
  tests: [[{ lv: [-3] }, -3], [{ lv: [1, 2, 3] }, 6], [{ lv: [-10, 9, 20, null, null, 15, 7] }, 42], [{ lv: [2, -1] }, 2], [{ lv: [-2, -1] }, -1], [{ lv: [1, -2, -3, 1, 3, -2, null, -1] }, 3], [{ lv: [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1] }, 48]],
  // Slow and independent: try every pair of end nodes. The path between two nodes is unique; walk it through the parents.
  brute: d => {
    const all = withParents(DSA.tree.from(d.lv)); let best = -Infinity;
    const up = e => { const chain = []; for (let x = e; x; x = x.parent) chain.push(x); return chain; };
    for (const a of all) for (const b of all) {
      const ca = up(a), cb = up(b), meet = ca.find(x => cb.includes(x));
      let sum = meet.n.val;
      for (const x of ca) { if (x === meet) break; sum += x.n.val; }
      for (const x of cb) { if (x === meet) break; sum += x.n.val; }
      best = Math.max(best, sum);
    }
    return best;
  },
  run(d) {
    const tr = buildTree(d.lv), F = [], s = rec(F), G = {}, nm = namer(tr); let best = -Infinity, bestAt = -1;
    const show = cur => [TR('tree (label = gain returned to the parent)', tr, i => (i === cur ? 'on' : i === bestAt ? 'hit' : G[i] !== undefined ? 'pre' : ''), i => (G[i] !== undefined ? `g=${G[i]}` : ''))];
    const side = (name, child, raw, got) => (child < 0 ? `there is no ${name} child, so ${got} = 0.` : raw < 0 ? `the ${name} side offers ${raw}. That is negative, so it is left out: ${got} = 0.` : `the ${name} side offers ${raw}, so ${got} = ${raw}.`);
    s(2, 'best starts at −∞, so a tree of only negative values still gets a real answer. gain will return the best downward sum from a node.', show(-1), [['best', inf(best)]]);
    const gain = i => {
      if (i < 0) return 0;
      const n = tr.nodes[i], v = n.v;
      s(4, `Visit ${nm(i)}. It is not null, so ask both sides for their gains.`, show(i), [['best', inf(best)]]);
      const gl = gain(n.l), L = Math.max(0, gl);
      s(5, `At ${nm(i)}: ${side('left', n.l, gl, 'L')}`, show(i), [['L', L], ['best', inf(best)]]);
      const gr = gain(n.r), R = Math.max(0, gr);
      s(6, `At ${nm(i)}: ${side('right', n.r, gr, 'R')}`, show(i), [['L', L], ['R', R], ['best', inf(best)]]);
      const through = v + L + R, old = best;
      if (through > best) { best = through; bestAt = i; }
      const wrong = [...new Set([v + Math.max(L, R), old, through].concat(best < 0 ? [0] : [], [through + 1]).filter(x => x !== best && x !== -Infinity).map(String))].slice(0, 2);
      const ask = n.l >= 0 || n.r >= 0 || i === tr.root ? { ask: { q: `At ${nm(i)}: the value is ${v}, L = ${L} and R = ${R}. best is ${inf(old)}. What is best after this line?`, right: String(best), wrong } } : {};
      s(7, `The path that bends at ${nm(i)} has the sum ${v} + ${L} + ${R} = ${through}. ${through > old ? `That beats ${inf(old)}, so best = ${through}.` : `That does not beat ${old}, so best stays ${best}.`}`, show(i), [['L', L], ['R', R], ['best', inf(best)]], ask);
      G[i] = v + Math.max(L, R);
      s(8, `Return ${v} + max(${L}, ${R}) = ${G[i]}. ${i === tr.root ? 'The root has no parent, so nobody uses this value.' : L && R ? 'A parent can continue one side only, so the smaller side is dropped.' : 'This is the best path a parent can continue through this node.'}`, show(i), [['L', L], ['R', R], ['best', inf(best)]]);
      return G[i];
    };
    gain(tr.root);
    s(11, `Every node was tried as the highest node of a path. The largest sum is ${best}, for the path that bends at ${nm(bestAt)}.`, show(-1), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 1448,
  ask: 'A node of a binary tree is called good if no node on the path from the root to it has a larger value. Count the good nodes. The root is always good.',
  signals: ['Whether a node counts depends on the nodes above it, not on the nodes below it.', 'Everything a node must know about its path fits in one number.'],
  hints: ['To judge one node, what do you need to know about the path above it? Do you need the whole path?', 'Only the biggest value on the path matters. A node is good when its value is at least that big.', 'Pass the biggest value so far down with each call. Count the node if its value is not smaller. Give both children the larger of the two numbers.'],
  idea: 'A node is good exactly when it is not smaller than the biggest value above it. That one number is known when the walk arrives, because the parent passes it down. So each node is judged in one step, with no look back up the path.',
  steps: ['Start at the root with the limit −∞.', 'A missing node counts 0.', 'The node is good if its value is at least the limit.', 'The limit for both children is the larger of the old limit and this value.', 'Return 1 or 0 for this node, plus the counts from both children.'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Comparing a node only with its parent. A bigger value higher up on the path is then missed.', 'Using > in place of ≥. A node equal to the biggest value above it is still good.', 'Keeping the limit in one shared variable and not restoring it. The limit from the left subtree then leaks into the right subtree.', 'Starting the limit at 0. Values can be negative, so start at −∞ or at the root value.'],
  follow: 'Without recursion, keep a stack of pairs: a node and the limit it received. It is the same idea, and the same O(n).',
  fn: 'goodNodes',
  code: [
    'function goodNodes(root) {',
    '  const count = (n, maxSoFar) => {         // maxSoFar: biggest value above n',
    '    if (!n) return 0;',
    '    const good = n.val >= maxSoFar ? 1 : 0;',
    '    const m = Math.max(maxSoFar, n.val);    // the limit for both children',
    '    return good + count(n.left, m) + count(n.right, m);',
    '  };',
    '  return count(root, -Infinity);',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [3, 1, 4, 3, null, 1, 5] }, { lv: [3, 3, null, 4, 2] }, { lv: [2, null, 4, 10, 8, null, null, 4] }],
  gen: () => ({ lv: randTree(8, Math.random() < 0.3 ? -5 : 1, 6) }),
  tests: [[{ lv: [1] }, 1], [{ lv: [3, 1, 4, 3, null, 1, 5] }, 4], [{ lv: [3, 3, null, 4, 2] }, 3], [{ lv: [2, null, 4, 10, 8, null, null, 4] }, 4], [{ lv: [9, null, 3, 6] }, 1], [{ lv: [-4, -5, -1] }, 2]],
  // Slow and independent: for each node, walk up through its parents and look for a bigger value.
  brute: d => withParents(DSA.tree.from(d.lv)).filter(e => { for (let x = e.parent; x; x = x.parent) if (x.n.val > e.n.val) return false; return true; }).length,
  run(d) {
    const tr = buildTree(d.lv), F = [], s = rec(F), M = {}, st = {}, nm = namer(tr), cap = t => t[0].toUpperCase() + t.slice(1); let found = 0;
    const show = cur => [TR('tree (label = biggest value above the node)', tr, i => (i === cur ? 'on' : st[i] === 1 ? 'hit' : st[i] === 0 ? 'out' : ''), i => (M[i] !== undefined ? `max ${inf(M[i])}` : ''))];
    s(2, 'count gets a node and maxSoFar, the biggest value on the path above it. The limit travels down; the count travels back up.', show(-1), [['good nodes found', found]]);
    const count = (i, mx) => {
      if (i < 0) return 0;
      const n = tr.nodes[i], v = n.v, good = v >= mx ? 1 : 0;
      M[i] = mx;
      const ask = { q: `${cap(nm(i))} has the value ${v}. The biggest value above it is ${inf(mx)}. Is it a good node?`, right: good ? 'Yes, it is good' : 'No, it is not good', wrong: [good ? 'No, it is not good' : 'Yes, it is good'] };
      found += good;
      s(4, i === tr.root ? `Nothing is above ${nm(i)}, so its limit is −∞. The root is always good.` : good ? `${cap(nm(i))}: ${v} is not smaller than ${mx}, the biggest value above it. It is a good node.` : `${cap(nm(i))}: ${v} is smaller than ${mx}, which sits higher on its path. It is not a good node.`, show(i), [['maxSoFar', inf(mx)], ['good', good], ['good nodes found', found]], { ask });
      st[i] = good;
      const m = Math.max(mx, v);
      s(5, v > mx ? `${v} is now the biggest value on this path. Both children will get the limit m = ${m}.` : `The biggest value on this path is still ${m}. Both children will get the limit m = ${m}.`, show(i), [['maxSoFar', inf(mx)], ['m', m], ['good nodes found', found]]);
      const a = count(n.l, m), b = count(n.r, m), tot = good + a + b;
      s(6, `Back at ${nm(i)}: ${good} for itself + ${a} from the left + ${b} from the right. It returns ${tot}.${n.l < 0 && n.r < 0 ? ' A missing child counts 0.' : ''}`, show(i), [['good', good], ['left', a], ['right', b], ['returns', tot]]);
      return tot;
    };
    const res = count(tr.root, -Infinity);
    s(8, `The call on the root returned ${res}. ${res === 1 ? 'Only the root is good.' : `${res} nodes are good: no larger value sits above any of them.`}`, show(-1), [['answer', res]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 103,
  ask: 'Return the values of a binary tree level by level. Read the first level from left to right, the next from right to left, and keep changing direction at every level.',
  signals: ['The answer is grouped by depth: a level order walk.', 'Only the way a level is written changes. The way the tree is walked does not.'],
  hints: ['You already know how to get each level from left to right. What is the smallest change that gives the zigzag?', 'Walk the tree exactly as in a plain level order. Only the values of every second level are written in reverse.', 'Keep a flag that says left to right. For each level, take its values, reverse them if the flag is false, and flip the flag. Always collect the children from left to right.'],
  idea: 'The queue always holds one whole level in left to right order, as in a plain level order walk. The zigzag changes only how a level is written down, so reversing the copied values of every second level is enough. The queue itself is never reversed, so the next level stays in order.',
  steps: ['If the root is missing, return an empty list.', 'Set q to a list with the root, and leftToRight = true.', 'Copy the values of q. Reverse the copy if leftToRight is false.', 'Add the copy to the answer.', 'Build next from the children of every node in q, left child first.', 'Set q = next, flip leftToRight, and repeat while q is not empty.'],
  cx: 'O(n) time. O(w) extra space, where w is the widest level.',
  traps: ['Reversing the queue itself, or collecting the children from right to left. The next level then comes out in the wrong order.', 'Forgetting to flip the flag, or flipping it once per node and not once per level.', 'Testing the direction with the wrong depth. The root level, depth 0, goes left to right.'],
  follow: 'To avoid the reverse, fill an array of the level size from the front or from the back by index. A deque gives the same result.',
  fn: 'zigzagLevelOrder',
  code: [
    'function zigzagLevelOrder(root) {',
    '  if (!root) return [];',
    '  const out = [];',
    '  let q = [root], leftToRight = true;',
    '  while (q.length) {',
    '    const vals = q.map(n => n.val);        // always read left to right',
    '    out.push(leftToRight ? vals : vals.reverse());',
    '    const next = [];',
    '    for (const n of q) {',
    '      if (n.left) next.push(n.left);',
    '      if (n.right) next.push(n.right);',
    '    }',
    '    q = next;',
    '    leftToRight = !leftToRight;            // the next level goes the other way',
    '  }',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [3, 9, 20, null, null, 15, 7] }, { lv: [1, 2, 3, 4, 5, 6, 7, 8] }, { lv: [1, 2, null, 3, 4] }],
  gen: () => ({ lv: Math.random() < 0.08 ? [] : Math.random() < 0.5 ? randLevel(9, 1, 9) : randTree(9, 1, 9) }),
  tests: [[{ lv: [] }, []], [{ lv: [1] }, [[1]]], [{ lv: [3, 9, 20, null, null, 15, 7] }, [[3], [20, 9], [15, 7]]], [{ lv: [1, 2, 3, 4, null, null, 5] }, [[1], [3, 2], [4, 5]]], [{ lv: [1, 2, 3, 4, 5, 6, 7, 8] }, [[1], [3, 2], [4, 5, 6, 7], [8]]]],
  // Slow and independent: a depth-first walk drops each value into the list of its depth, then every second list is turned around.
  brute: d => { const levels = []; const go = (n, depth) => { if (!n) return; (levels[depth] = levels[depth] || []).push(n.val); go(n.left, depth + 1); go(n.right, depth + 1); }; go(DSA.tree.from(d.lv), 0); return levels.map((lvl, i) => (i % 2 ? lvl.slice().reverse() : lvl)); },
  run(d) {
    const tr = buildTree(d.lv), F = [], s = rec(F), out = [], done = new Set(), val = i => tr.nodes[i].v, fmt = a => `[${a.join(', ')}]`;
    let q = tr.root >= 0 ? [tr.root] : [], ltr = true, depth = 0;
    const show = next => [TR('tree', tr, i => (q.includes(i) ? 'on' : next && next.includes(i) ? 'sel' : done.has(i) ? 'pre' : '')), L('q: the current level, always left to right', q.map(val), 'queue'), L('out', out.map(fmt))];
    const vars = () => [['depth', depth], ['leftToRight', ltr]];
    if (!q.length) { s(2, 'The root is null, so there are no levels. Return an empty list.', show(), [], { end: true }); F.res = []; return F; }
    s(4, `q holds the first level: the root ${val(q[0])}. leftToRight is true, so this level is written from left to right.`, show(), vars());
    while (q.length) {
      const vals = q.map(val);
      s(6, `Level ${depth}, read from q: vals = ${fmt(vals)}. This copy is always in left to right order.`, show(), vars().concat([['vals', fmt(vals)]]));
      const ask = { q: `Level ${depth} is ${fmt(vals)} and leftToRight is ${ltr}. How is it written to out?`, right: ltr ? 'As it is, left to right' : 'Reversed, right to left', wrong: [ltr ? 'Reversed, right to left' : 'As it is, left to right'] };
      const written = ltr ? vals : vals.slice().reverse();
      out.push(written); q.forEach(i => done.add(i));
      s(7, ltr ? `leftToRight is true, so ${fmt(written)} goes into out as it is.` : `leftToRight is false, so the copy is reversed: ${fmt(written)} goes into out.${vals.length === 1 ? ' With one value it looks the same.' : ' q itself is not reversed.'}`, show(), vars(), vals.length > 1 ? { ask } : {});
      const next = [];
      for (const i of q) { if (tr.nodes[i].l >= 0) next.push(tr.nodes[i].l); if (tr.nodes[i].r >= 0) next.push(tr.nodes[i].r); }
      s(11, next.length ? `Children of this level, left child first: next = ${fmt(next.map(val))}. They are collected left to right, whatever the direction is.` : 'No node of this level has a child, so next is empty.', show(next), vars());
      q = next; ltr = !ltr; depth++;
      s(14, q.length ? `q = next and the flag flips: leftToRight = ${ltr}. Level ${depth} will be written ${ltr ? 'from left to right' : 'from right to left'}.` : `q = next, which is empty. The flag flips to ${ltr}, but no level is left to use it.`, show(), vars());
    }
    s(16, `q is empty, so the loop stops. out has ${out.length} level${out.length === 1 ? '' : 's'}: ${out.map(fmt).join(', ')}.`, show(), [], { end: true });
    F.res = out; return F;
  },
});
})();
