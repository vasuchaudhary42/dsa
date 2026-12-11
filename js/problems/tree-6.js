// Trees, part 6: returning a pair, rewiring in place, carrying a value down the path, and search tree basics.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tree-6.js
(() => {
// A clear name for a node in a note. When a value repeats, the parent is added.
const namer = tr => {
  const par = {}, cnt = {};
  tr.nodes.forEach((n, i) => { cnt[n.v] = (cnt[n.v] || 0) + 1; if (n.l >= 0) par[n.l] = [i, 'left']; if (n.r >= 0) par[n.r] = [i, 'right']; });
  return i => { const v = tr.nodes[i].v; return i === tr.root ? `the root ${v}` : cnt[v] > 1 ? `node ${v} (${par[i][1]} child of ${tr.nodes[par[i][0]].v})` : `node ${v}`; };
};
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : ['Nothing changes']; };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const cap = t => t[0].toUpperCase() + t.slice(1);
const neg = x => (x < 0 ? `(${x})` : `${x}`);
const copyNodes = tr => tr.nodes.map(n => ({ v: n.v, l: n.l, r: n.r }));
// A tree whose links change is laid out again for every frame. Only nodes that can be reached from `root` are drawn.
// ids[k] is the original id of drawn node k. A node with two parents (in the middle of a rewiring) is placed once.
const view = (N, root) => {
  const ids = [], xy = {}, pos = {}; let k = 0;
  const lay = (i, dep) => { if (i < 0 || xy[i]) return; xy[i] = { x: 0, y: dep }; lay(N[i].l, dep + 1); xy[i].x = k++; ids.push(i); lay(N[i].r, dep + 1); };
  lay(root, 0); ids.forEach((id, p) => { pos[id] = p; });
  return { ids, root: root < 0 ? -1 : pos[root], nodes: ids.map(id => ({ v: N[id].v, l: N[id].l < 0 ? -1 : pos[N[id].l], r: N[id].r < 0 ? -1 : pos[N[id].r], x: xy[id].x, y: xy[id].y })) };
};
// Level order of the subtree under node i, in the same form as DSA.tree.to.
const level = (N, i) => { if (i < 0) return []; const out = [], q = [i]; let h = 0; while (h < q.length) { const x = q[h++]; if (x < 0) { out.push(null); continue; } out.push(N[x].v); q.push(N[x].l, N[x].r); } while (out.length && out[out.length - 1] === null) out.pop(); return out; };
// Random inputs.
const rnd = n => Math.floor(Math.random() * n);
const shape = n => { let k = 1; return randLevel(n, 1, 1).map(x => (x === null ? null : k++)); };   // values 1, 2, 3 … all different
const bstGen = n => { const vals = [...new Set(R(n, 1, 20))], N = []; vals.forEach(v => { N.push({ v, l: -1, r: -1 }); if (N.length === 1) return; let p = 0; for (;;) { const side = v < N[p].v ? 'l' : 'r'; if (N[p][side] < 0) { N[p][side] = N.length - 1; break; } p = N[p][side]; } }); return level(N, 0); };
const leafSums = lv => { const tr = buildTree(lv), out = []; const go = (i, sum) => { if (i < 0) return; const n = tr.nodes[i]; if (n.l < 0 && n.r < 0) out.push(sum + n.v); go(n.l, sum + n.v); go(n.r, sum + n.v); }; go(tr.root, 0); return out; };

DSA.problem({
  num: 1372,
  ask: 'A zigzag path starts at any node and goes down. Each step must turn the other way: left, right, left, and so on. Return the largest number of steps such a path can have.',
  signals: ['The path must change direction at every step, so the last direction matters.', 'A parent needs two different numbers from each child, not one.'],
  hints: ['Suppose you step from a node to its left child. Which way must the path leave that child?', 'So a parent that steps left needs the best path of the child that starts by going right. One number per child is not enough.', 'Let each call return a pair: the longest path that starts left and the longest that starts right. The parent adds 1 to the opposite number of each child.'],
  idea: 'A zigzag path from a node is one step plus a zigzag path from the child that starts the other way. So each node needs only two numbers from each child. Every path starts at some node, so the largest number seen at any node is the answer.',
  steps: ['Keep a shared best = 0.', 'A missing node returns [−1, −1], so that one step to it counts as 0.', 'At a node, get the pair of the left child and the pair of the right child.', 'goLeft = 1 + the "starts right" number of the left child.', 'goRight = 1 + the "starts left" number of the right child.', 'Update best with both, and return [goLeft, goRight].'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Returning one number, the best of both directions. The parent then joins two steps that go the same way.', 'Returning [0, 0] for a missing node. A step to a child that does not exist then counts as 1.', 'Counting nodes instead of steps. A single node has length 0.', 'Calling the function twice per child, once for each direction. That repeats work.'],
  follow: 'The other common version goes top down. It passes two running lengths to each child: the length if the last step was left, and if it was right. Both are O(n).',
  fn: 'longestZigZag',
  code: [
    'function longestZigZag(root) {',
    '  let best = 0;',
    '  // walk returns [longest path that starts left, longest path that starts right]',
    '  const walk = node => {',
    '    if (!node) return [-1, -1];',
    '    const a = walk(node.left), b = walk(node.right);',
    '    const goLeft = 1 + a[1];      // step left, then the child must start right',
    '    const goRight = 1 + b[0];     // step right, then the child must start left',
    '    best = Math.max(best, goLeft, goRight);',
    '    return [goLeft, goRight];',
    '  };',
    '  walk(root);',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [1, 2, 3, null, 4, null, null, 5, null, null, 6] }, { lv: [1, null, 1, 1, 1, null, null, 1, 1, null, 1] }, { lv: [1, 2, null, 3] }],
  gen: () => ({ lv: Math.random() < 0.06 ? [] : randLevel(2 + rnd(8), 1, 9) }),
  tests: [[{ lv: [] }, 0], [{ lv: [1] }, 0], [{ lv: [1, 2] }, 1], [{ lv: [1, 2, null, 3] }, 1], [{ lv: [1, null, 1, 1, 1, null, null, 1, 1, null, 1, null, null, null, 1, null, 1] }, 3], [{ lv: [1, 1, 1, null, 1, null, null, 1, 1, null, 1] }, 4]],
  // Slow and independent: from every node, walk the two zigzag paths by hand and count the steps.
  brute: d => {
    const all = [], st = [DSA.tree.from(d.lv)]; while (st.length) { const n = st.pop(); if (n) { all.push(n); st.push(n.left, n.right); } }
    let best = 0;
    for (const start of all) for (const first of ['left', 'right']) { let n = start, dir = first, len = 0; while (n[dir]) { n = n[dir]; len++; dir = dir === 'left' ? 'right' : 'left'; } best = Math.max(best, len); }
    return best;
  },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), RET = {}, nm = N.length ? namer(tr) : null; let best = 0, bestPath = [], asks = 0;
    const zig = (i, dir) => { const p = [i]; for (;;) { const nx = dir === 'L' ? N[i].l : N[i].r; if (nx < 0) break; p.push(nx); i = nx; dir = dir === 'L' ? 'R' : 'L'; } return p; };
    const show = cur => [TR('tree (label = [goLeft, goRight] returned)', tr, i => (i === cur ? 'on' : bestPath.includes(i) ? 'hit' : RET[i] ? 'pre' : ''), i => (RET[i] ? `[${RET[i].join(', ')}]` : ''))];
    s(2, 'best starts at 0. walk will return two numbers for every node: the longest zigzag that starts left, and the longest that starts right.', show(-1), [['best', best]]);
    const walk = i => {
      if (i < 0) return [-1, -1];
      const n = N[i];
      s(5, `Visit ${nm(i)}. It is a real node, so its two children are asked first.`, show(i), [['best', best]]);
      const a = walk(n.l), b = walk(n.r);
      s(6, `Back at ${nm(i)}. The left side returned a = [${a.join(', ')}]. The right side returned b = [${b.join(', ')}].${n.l < 0 || n.r < 0 ? ' A missing child returns [-1, -1].' : ''}`, show(i), [['a', `[${a.join(', ')}]`], ['b', `[${b.join(', ')}]`], ['best', best]]);
      const goLeft = 1 + a[1];
      const ask = n.l >= 0 && asks < 4 ? { ask: { q: `At ${nm(i)} the left child returned [${a.join(', ')}]. What is goLeft?`, right: String(goLeft), wrong: others(goLeft, [1 + a[0], a[1], goLeft + 1, goLeft + 2]) } } : {};
      if (ask.ask) asks++;
      s(7, n.l < 0 ? 'There is no left child. goLeft = 1 + (-1) = 0: no step is possible.' : `One step left to ${N[n.l].v}. From there the path must start right, and that number is a[1] = ${a[1]}. goLeft = 1 + ${a[1]} = ${goLeft}.`, show(i), [['goLeft', goLeft], ['best', best]], ask);
      const goRight = 1 + b[0];
      s(8, n.r < 0 ? 'There is no right child. goRight = 1 + (-1) = 0: no step is possible.' : `One step right to ${N[n.r].v}. From there the path must start left, and that number is b[0] = ${b[0]}. goRight = 1 + ${b[0]} = ${goRight}.`, show(i), [['goLeft', goLeft], ['goRight', goRight], ['best', best]]);
      const top = Math.max(goLeft, goRight);
      if (top > best) { best = top; bestPath = zig(i, goLeft >= goRight ? 'L' : 'R'); s(9, `${goLeft === goRight ? 'Both are ' + top + ', and that' : 'The larger of ' + goLeft + ' and ' + goRight} beats the old best. best = ${best}. The green path starts at ${nm(i)}.`, show(-1), [['goLeft', goLeft], ['goRight', goRight], ['best', best]]); }
      else s(9, `Neither ${goLeft} nor ${goRight} is larger than best = ${best}. best stays.`, show(i), [['goLeft', goLeft], ['goRight', goRight], ['best', best]]);
      RET[i] = [goLeft, goRight];
      s(10, i === tr.root ? `Return [${goLeft}, ${goRight}]. The root has no parent, so nobody reads this pair.` : `Return [${goLeft}, ${goRight}] to the parent. The parent will read only the number for the opposite direction.`, show(i), [['best', best]]);
      return RET[i];
    };
    walk(tr.root);
    s(13, N.length ? `Every node was the start of a path once. The longest zigzag has ${plural(best, 'step')}.` : 'The tree is empty, so walk returned at once. The answer is 0.', show(-1), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 114,
  ask: 'Turn a binary tree into a "linked list" inside the same nodes. Every node keeps only a right link, and the left link is empty. The order of the list is the preorder of the tree.',
  signals: ['The words "in place": links change, and no new nodes are made.', 'The result order is a known walk of the tree (preorder).'],
  hints: ['In preorder, what comes right after a node that has a left child? And where does its right part go?', 'The right part comes after the whole left part. Which node of the left part is visited last in preorder?', 'For each node with a left child: find the rightmost node of the left part. Hang the old right part under it. Then move the left part to the right and clear left.'],
  idea: 'In preorder a node is followed by its whole left part and then by its right part. So the right part belongs just after the last node of the left part. That node is the rightmost one. After this move the node has no left child, and we step right and repeat.',
  steps: ['Set cur to the root.', 'If cur has a left child, walk from that child to the right as far as possible. Call that node last.', 'Set last.right to the old right part of cur.', 'Set cur.right to the left part, and cur.left to null.', 'Move cur to cur.right and repeat until cur is null.'],
  cx: 'O(n) time: each link is walked at most twice. O(1) extra space.',
  traps: ['Setting cur.right = cur.left first. The old right part is lost, because nothing points at it any more.', 'Forgetting cur.left = null. The result still has left links and is not a list.', 'Hanging the right part under the left child itself, not under the rightmost node of the left part. That breaks the preorder.'],
  follow: 'The judge wants the tree changed in place and no return value; we return the root only to check it. A recursive version walks right, then left, then the node, and links each node to the one before. It uses O(h) stack.',
  fn: 'flatten',
  code: [
    'function flatten(root) {',
    '  let cur = root;',
    '  while (cur) {',
    '    if (cur.left) {',
    '      let last = cur.left;',
    '      while (last.right) last = last.right;    // last node of the left part',
    '      last.right = cur.right;                  // the old right part comes after it',
    '      cur.right = cur.left;                    // the left part moves to the right',
    '      cur.left = null;',
    '    }',
    '    cur = cur.right;',
    '  }',
    '  return root;',
    '}',
  ],
  call: (f, d) => DSA.tree.to(f(DSA.tree.from(d.lv))),
  presets: [{ lv: [1, 2, 5, 3, 4, null, 6] }, { lv: [1, 2, 3, 4, null, null, 5] }, { lv: [1, null, 2, 3] }],
  gen: () => ({ lv: Math.random() < 0.06 ? [] : shape(1 + rnd(7)) }),
  tests: [[{ lv: [] }, []], [{ lv: [0] }, [0]], [{ lv: [1, 2] }, [1, null, 2]], [{ lv: [1, 2, 5, 3, 4, null, 6] }, [1, null, 2, null, 3, null, 4, null, 5, null, 6]], [{ lv: [1, null, 2, 3] }, [1, null, 2, null, 3]]],
  // Slow and independent: list the values in preorder, then write the level order of a chain that only goes right.
  brute: d => { const vals = []; const pre = n => { if (!n) return; vals.push(n.val); pre(n.left); pre(n.right); }; pre(DSA.tree.from(d.lv)); const out = []; vals.forEach((v, i) => { if (i) out.push(null); out.push(v); }); return out; },
  run(d) {
    const t0 = buildTree(d.lv), N = copyNodes(t0), root = t0.root, F = [], s = rec(F), done = new Set(); let cur = root, last = -1;
    const show = () => { const vw = view(N, root); return [TR('tree (links change in place)', vw, k => (vw.ids[k] === cur ? 'on' : vw.ids[k] === last ? 'r2' : done.has(vw.ids[k]) ? 'pre' : ''), k => (vw.ids[k] === cur ? 'cur' : vw.ids[k] === last ? 'last' : ''))]; };
    s(2, root < 0 ? 'The tree is empty, so cur is null.' : `cur starts at the root ${N[root].v}. Every node that cur leaves behind is already a finished part of the list.`, show(), [['cur', root < 0 ? 'null' : N[root].v]]);
    while (cur >= 0) {
      const n = N[cur];
      const ask = { ask: { q: `cur is at node ${n.v}. Must anything be rewired here?`, right: n.l >= 0 ? 'Yes, it has a left child' : 'No, it has no left child', wrong: [n.l >= 0 ? 'No, it has no left child' : 'Yes, it has a left child'] } };
      if (n.l >= 0) {
        s(4, `Node ${n.v} has a left child, ${N[n.l].v}. In preorder the whole left part comes right after ${n.v}, and the right part comes after that.`, show(), [['cur', n.v]], ask);
        last = n.l; let hops = 0; while (N[last].r >= 0) { last = N[last].r; hops++; }
        s(6, hops ? `last starts at ${N[n.l].v} and steps right ${plural(hops, 'time')}. It stops at ${N[last].v}, the node of the left part that preorder visits last.` : `last starts at ${N[n.l].v}. That node has no right child, so last stays there. It is the node of the left part that preorder visits last.`, show(), [['cur', n.v], ['last', N[last].v]]);
        N[last].r = n.r;
        s(7, n.r >= 0 ? `last.right now points at ${N[n.r].v}. The old right part hangs under ${N[last].v}. Node ${n.v} still points at it too, for one more line.` : `Node ${n.v} has no right part, so last.right stays null.`, show(), [['cur', n.v], ['last', N[last].v]]);
        const had = n.r >= 0; n.r = n.l;
        s(8, `cur.right now points at ${N[n.l].v}. ${had ? 'Nothing is lost, because the old right part was saved under last. ' : ''}Both links of ${n.v} point at ${N[n.l].v} for a moment.`, show(), [['cur', n.v], ['last', N[last].v]]);
        n.l = -1;
        s(9, `cur.left is cleared. Node ${n.v} has only a right link now, like a list node.`, show(), [['cur', n.v], ['last', N[last].v]]);
        last = -1;
      } else s(4, `Node ${n.v} has no left child. Its right link already points at the next node in preorder, so nothing moves.`, show(), [['cur', n.v]], ask);
      done.add(cur); cur = n.r;
      s(11, cur >= 0 ? `cur moves right to ${N[cur].v}.` : 'cur moves right to null. There are no more nodes.', show(), [['cur', cur >= 0 ? N[cur].v : 'null']]);
    }
    const res = level(N, root), order = []; for (let p = root; p >= 0; p = N[p].r) order.push(N[p].v);
    s(13, root < 0 ? 'Nothing to change. The empty tree is returned.' : `Every node has only a right link. The list reads ${order.join(' → ')}, which is the preorder of the tree.`, show(), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 112,
  ask: 'Given a binary tree and a target number, say whether some path from the root down to a leaf has values that add up to the target. A leaf is a node with no children.',
  signals: ['The answer depends on the whole path from the root to a leaf.', 'Each node can do its part if it knows what the nodes above it already used.'],
  hints: ['When you stand on a node, what do you need to know about the nodes above it?', 'Only how much of the target is still left. Pass that number down, and make it smaller at each node.', 'Subtract the node from the target. At a leaf, answer whether the rest is 0. At other nodes, ask the left child and then the right child with the rest.'],
  idea: 'A path reaches the target exactly when the part below a node adds up to the target minus everything above. So each call carries the rest that is still needed. At a leaf the path is complete, and the rest must be exactly 0.',
  steps: ['An empty tree has no path: return false.', 'Subtract the value of the node from the target to get rest.', 'If the node is a leaf, return whether rest is 0.', 'Otherwise return true if the left child or the right child finds a path for rest.'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Testing rest === 0 at an empty child. A node with one child then counts as the end of a path, but it is not a leaf.', 'Stopping early when rest goes below 0. Values can be negative, so the sum can come back.', 'Returning true for an empty tree with target 0. There is no leaf, so there is no path.'],
  follow: 'Path Sum II (113) asks for the paths themselves. Carry the list of values down too. Add the node before the calls and remove it after them, and copy the list at a leaf that fits.',
  fn: 'hasPathSum',
  code: [
    'function hasPathSum(root, target) {',
    '  if (!root) return false;',
    '  const rest = target - root.val;                     // still needed below this node',
    '  if (!root.left && !root.right) return rest === 0;   // a leaf ends the path',
    '  return hasPathSum(root.left, rest) || hasPathSum(root.right, rest);',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv), d.target),
  presets: [{ lv: [5, 4, 8, 11, null, 13, 4, 7, 2], target: 22 }, { lv: [1, 2, null, 3], target: 3 }, { lv: [5, 4, 8, 11, null, 13, 4], target: 26 }],
  gen: () => { const lv = Math.random() < 0.06 ? [] : randLevel(1 + rnd(8), -2, 8), sums = leafSums(lv); return { lv, target: sums.length && Math.random() < 0.5 ? pick(sums) : rnd(22) - 2 }; },
  tests: [[{ lv: [], target: 0 }, false], [{ lv: [1], target: 1 }, true], [{ lv: [1, 2], target: 1 }, false], [{ lv: [1, 2, 3], target: 5 }, false], [{ lv: [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], target: 22 }, true], [{ lv: [-2, null, -3], target: -5 }, true], [{ lv: [1, 2], target: 3 }, true], [{ lv: [3, 4, -1], target: 2 }, true]],
  // Slow and independent: no recursion. A queue holds [node, sum so far]; every leaf sum is collected, then looked up.
  brute: d => { const root = DSA.tree.from(d.lv), sums = [], q = root ? [[root, root.val]] : []; while (q.length) { const [n, sum] = q.shift(); if (!n.left && !n.right) sums.push(sum); if (n.left) q.push([n.left, sum + n.left.val]); if (n.right) q.push([n.right, sum + n.right.val]); } return sums.includes(d.target); },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), nm = N.length ? namer(tr) : null, REST = {}, st = {}, path = []; let asks = 0;
    const show = cur => [TR('tree (label = rest still needed below the node)', tr, i => (i === cur ? 'on' : st[i] === 1 ? 'hit' : st[i] === 0 ? 'out' : path.includes(i) ? 'sel' : ''), i => (REST[i] !== undefined ? `rest ${REST[i]}` : ''))];
    const go = (i, target, top, side, par) => {
      const E = top ? { end: true } : {}, fin = v => (top ? ` The answer is ${v}.` : '');
      if (i < 0) { s(2, top ? 'The tree is empty. There is no leaf, so there is no path. The answer is false.' : `The ${side} side of ${nm(par)} is empty. An empty place is not a leaf, so it returns false.`, show(par), [['target', target]], E); return false; }
      const n = N[i], rest = target - n.v; path.push(i); REST[i] = rest;
      s(3, `At ${nm(i)} the target is ${target}. This node uses ${n.v} of it: rest = ${target} − ${neg(n.v)} = ${rest}.`, show(i), [['target', target], ['rest', rest]]);
      if (n.l < 0 && n.r < 0) {
        const ok = rest === 0, ask = asks < 5 ? { ask: { q: `${cap(nm(i))} is a leaf and rest is ${rest}. What does it return?`, right: String(ok), wrong: [String(!ok)] } } : {}; asks++;
        st[i] = ok ? 1 : 0; path.pop();
        s(4, `${cap(nm(i))} is a leaf, so the path ends here. rest is ${rest}${ok ? ': the path adds up to the target. Return true.' : ', not 0. This path does not fit. Return false.'}${fin(ok)}`, show(i), [['rest', rest]], { ...E, ...ask });
        return ok;
      }
      s(4, `${cap(nm(i))} has a child, so it is not a leaf. The children must find a path that adds up to ${rest}.`, show(i), [['rest', rest]]);
      const left = go(n.l, rest, false, 'left', i);
      if (left) { st[i] = 1; path.pop(); s(5, `Back at ${nm(i)}. The left side returned true, so || stops. The right side is not checked. Return true.${fin(true)}`, show(i), [['rest', rest]], E); return true; }
      const right = go(n.r, rest, false, 'right', i);
      st[i] = right ? 1 : 0; path.pop();
      s(5, `Back at ${nm(i)}. The left side returned false and the right side returned ${right}. Return ${right}.${fin(right)}`, show(i), [['rest', rest]], E);
      return right;
    };
    F.res = go(tr.root, d.target, true); return F;
  },
});

DSA.problem({
  num: 129,
  ask: 'Every node of a binary tree holds one digit. Each path from the root to a leaf spells a number, read from the top down. Return the sum of all these numbers.',
  signals: ['Each root-to-leaf path gives one value, and the value is built from the top down.', 'A node needs only what the path above it has built so far.'],
  hints: ['If the digits above a node spell 49, what do they spell after you add a node with the digit 5?', 'The old number moves one place to the left and the new digit goes to the end: 49 becomes 495. Pass that number down.', 'Give each call the number so far. Multiply by 10 and add the digit. A leaf returns the number. Any other node returns the sum of its two sides.'],
  idea: 'Reading one more digit means number × 10 + digit. So the number for a node depends only on the number of its parent. At a leaf the number is complete. Adding up what the two sides return gives the total of all leaves below a node.',
  steps: ['Start with num = 0 at the root.', 'An empty place returns 0.', 'At a node, set num = num × 10 + digit.', 'A leaf returns num.', 'Any other node returns the result of the left side plus the result of the right side.'],
  cx: 'O(n) time. O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Returning num at an empty child. A node with one child then adds its unfinished number to the sum.', 'Building the number from the bottom up. Then you must know how many digits are below, which is much harder.', 'Building a string for each path and parsing it. It works but is slower and needs more memory.'],
  follow: 'Without recursion: keep a stack of [node, number so far]. Pop a pair, add the number to the total at a leaf, and push the children with their new numbers.',
  fn: 'sumNumbers',
  code: [
    'function sumNumbers(root) {',
    '  const walk = (node, num) => {',
    '    if (!node) return 0;',
    '    num = num * 10 + node.val;                    // the number spelled so far',
    '    if (!node.left && !node.right) return num;    // a leaf: the number is complete',
    '    return walk(node.left, num) + walk(node.right, num);',
    '  };',
    '  return walk(root, 0);',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv)),
  presets: [{ lv: [4, 9, 0, 5, 1] }, { lv: [1, 2, 3, null, 5] }, { lv: [1, 0, null, 7] }],
  gen: () => ({ lv: Math.random() < 0.06 ? [] : randLevel(1 + rnd(8), 0, 9) }),
  tests: [[{ lv: [] }, 0], [{ lv: [7] }, 7], [{ lv: [1, 0] }, 10], [{ lv: [1, 2, 3] }, 25], [{ lv: [4, 9, 0, 5, 1] }, 1026], [{ lv: [0, 0, 3] }, 3]],
  // Slow and independent: collect every root-to-leaf path as a string of digits, then parse the strings and add them.
  brute: d => { const root = DSA.tree.from(d.lv), texts = [], st = root ? [[root, '']] : []; while (st.length) { const [n, t] = st.pop(), now = t + n.val; if (!n.left && !n.right) texts.push(now); if (n.left) st.push([n.left, now]); if (n.right) st.push([n.right, now]); } return texts.reduce((sum, t) => sum + Number(t), 0); },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, F = [], s = rec(F), nm = N.length ? namer(tr) : null, NUM = {}, done = new Set(), path = [], found = []; let asks = 0;
    const show = cur => [TR('tree (label = num at the node)', tr, i => (i === cur ? 'on' : path.includes(i) ? 'sel' : done.has(i) ? (N[i].l < 0 && N[i].r < 0 ? 'hit' : 'pre') : ''), i => (NUM[i] !== undefined ? `${NUM[i]}` : '')), L('numbers completed at leaves', found.map(String))];
    const go = (i, num, side, par) => {
      if (i < 0) { s(3, par === undefined ? 'The tree is empty, so walk returns 0.' : `The ${side} side of ${nm(par)} is empty. No path ends there, so it adds 0.`, show(par === undefined ? -1 : par), [['num', num]]); return 0; }
      const n = N[i], now = num * 10 + n.v; NUM[i] = now; path.push(i);
      const ask = asks < 4 && i !== tr.root ? { ask: { q: `The number so far is ${num}. ${cap(nm(i))} adds the digit ${n.v}. What is num now?`, right: String(now), wrong: others(now, [num + n.v, n.v * 10 + num, num * 10, now + 1]) } } : {}; if (ask.ask) asks++;
      s(4, `At ${nm(i)}: num = ${num} × 10 + ${n.v} = ${now}. The old digits move one place left and ${n.v} goes to the end.`, show(i), [['num', now]], ask);
      if (n.l < 0 && n.r < 0) { found.push(now); path.pop(); done.add(i); s(5, `${cap(nm(i))} is a leaf, so the number is complete. Return ${now}.`, show(i), [['num', now]]); return now; }
      s(5, `${cap(nm(i))} has a child, so it is not a leaf. Both sides get num = ${now}.`, show(i), [['num', now]]);
      const a = go(n.l, now, 'left', i), b = go(n.r, now, 'right', i);
      path.pop(); done.add(i);
      s(6, `Back at ${nm(i)}. The left side returned ${a} and the right side returned ${b}. Return ${a} + ${b} = ${a + b}.`, show(i), [['num', now]]);
      return a + b;
    };
    const res = go(tr.root, 0);
    s(8, N.length ? `walk(root, 0) returned ${res}. That is ${found.join(' + ')}${found.length > 1 ? ' = ' + res : ''}, one number for each leaf.` : 'There are no paths, so the answer is 0.', show(-1), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 437,
  ask: 'Count the paths in a binary tree whose values add up to a target. A path may start and end at any node, but it must go only downward, from parent to child.',
  signals: ['Paths go downward but need not start at the root or end at a leaf.', 'It is "count subarrays with sum k", moved from an array onto each root-to-node path.'],
  hints: ['Take one path from the root down to a node. It is like an array. How do you count subarrays with a given sum that end at the last value?', 'A piece that ends here has sum k when an earlier running sum equals the current running sum minus k. Count how often that earlier sum was seen.', 'Carry the running sum down. Keep a map from running sum to how many times it occurs on the path above. Add the node on the way down, and remove it when you leave.'],
  idea: 'A downward path that ends at a node is the root path to that node minus a root path to some node above. Its sum is the difference of two running sums. So the paths ending here are counted by looking up sum − target among the running sums above. Removing a sum on the way back keeps the map equal to the current path only.',
  steps: ['Start the map with sum 0 seen once: the empty path above the root.', 'At a node, add its value to the running sum.', 'Add to count the number of times sum − target is in the map.', 'Record sum in the map, then visit both children.', 'After the children, take sum out of the map again.', 'Return count.'],
  cx: 'O(n) time. O(n) space in the worst case, because the map keeps a key for every different running sum. The recursion is O(h) deep.',
  traps: ['Not removing the sum when leaving a node. Sums from the left side would then count for the right side, which is not a downward path.', 'Recording the sum before the lookup. With target 0 the node then matches itself and counts an empty path.', 'Forgetting the first entry 0 → 1. Paths that start at the root are then missed.', 'Stopping at a match. Values can be negative or 0, so a longer path can fit too.'],
  follow: 'The simple version starts a new downward search at every node. It needs no map but costs O(n²) on a tree shaped like a chain. An interviewer usually accepts it first and then asks for the map.',
  fn: 'pathSum',
  code: [
    'function pathSum(root, target) {',
    '  const seen = new Map([[0, 1]]);              // running sums on the path above',
    '  let count = 0;',
    '  const walk = (node, sum) => {',
    '    if (!node) return;',
    '    sum += node.val;',
    '    count += seen.get(sum - target) || 0;      // paths that end at this node',
    '    seen.set(sum, (seen.get(sum) || 0) + 1);',
    '    walk(node.left, sum);',
    '    walk(node.right, sum);',
    '    seen.set(sum, seen.get(sum) - 1);          // leave the path',
    '  };',
    '  walk(root, 0);',
    '  return count;',
    '}',
  ],
  call: (f, d) => f(DSA.tree.from(d.lv), d.target),
  presets: [{ lv: [10, 5, -3, 3, 2, null, 11, 3, -2, null, 1], target: 8 }, { lv: [1, 2, 3, 1, null, 3], target: 3 }, { lv: [1, null, 2, null, -2, null, 2], target: 2 }],
  gen: () => ({ lv: Math.random() < 0.06 ? [] : randLevel(1 + rnd(8), -2, 5), target: rnd(9) - 1 }),
  tests: [[{ lv: [], target: 0 }, 0], [{ lv: [1], target: 1 }, 1], [{ lv: [0, 0], target: 0 }, 3], [{ lv: [10, 5, -3, 3, 2, null, 11, 3, -2, null, 1], target: 8 }, 3], [{ lv: [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1], target: 22 }, 3], [{ lv: [1, null, 2, null, 3, null, 4, null, 5], target: 3 }, 2]],
  // Slow and independent: for every node, walk up through its parents and test every path that ends at the node.
  brute: d => { const tr = buildTree(d.lv), up = {}; tr.nodes.forEach((n, i) => { if (n.l >= 0) up[n.l] = i; if (n.r >= 0) up[n.r] = i; }); let count = 0; tr.nodes.forEach((_, end) => { let sum = 0; for (let p = end; p !== undefined; p = up[p]) { sum += tr.nodes[p].v; if (sum === d.target) count++; } }); return count; },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, target = d.target, F = [], s = rec(F), nm = N.length ? namer(tr) : null, seen = new Map([[0, 1]]), SUM = {}, path = [], done = new Set(); let count = 0, hit = [], asks = 0;
    const chips = () => [...seen].filter(([, c]) => c > 0).map(([k, c]) => `${k} × ${c}`);
    const show = cur => [TR('tree (label = running sum from the root)', tr, i => (hit.includes(i) ? 'hit' : i === cur ? 'on' : path.includes(i) ? 'sel' : done.has(i) ? 'pre' : ''), i => (path.includes(i) ? `sum ${SUM[i]}` : '')), L('seen: running sum × times, for the path above', chips())];
    s(3, `seen starts with the sum 0, once. It stands for "nothing taken yet", so a path may start at the root. target = ${target}.`, show(-1), [['target', target], ['count', count]]);
    const walk = (i, sum) => {
      if (i < 0) return;
      const n = N[i], old = sum; sum += n.v; SUM[i] = sum; path.push(i);
      s(6, `At ${nm(i)}: sum = ${old} + ${neg(n.v)} = ${sum}. This is the sum of the whole path from the root to here.`, show(i), [['sum', sum], ['count', count]]);
      const need = sum - target, c = seen.get(need) || 0; count += c;
      if (c) { const pre = [0].concat(path.slice(0, -1).map(x => SUM[x])); hit = path.slice(pre.lastIndexOf(need)); }
      const ask = asks < 5 ? { ask: { q: `At ${nm(i)}: sum = ${sum} and target = ${target}. How many paths that end here fit?`, right: String(c), wrong: others(c, [c + 1, c ? 0 : 2, c + 2]) } } : {}; asks++;
      s(7, c ? `sum − target = ${sum} − ${neg(target)} = ${need}. The sum ${need} is in seen ${plural(c, 'time')}, so ${plural(c, 'path')} ending here ${c === 1 ? 'adds' : 'add'} up to ${target}. One is green. count = ${count}.` : `sum − target = ${sum} − ${neg(target)} = ${need}. seen does not hold ${need}, so no path that ends here adds up to ${target}.`, show(i), [['sum', sum], ['sum − target', need], ['count', count]], ask);
      hit = [];
      seen.set(sum, (seen.get(sum) || 0) + 1);
      s(8, `Record ${sum} in seen. A node below can now use it: a path that starts just under ${nm(i)}.`, show(i), [['sum', sum], ['count', count]]);
      walk(n.l, sum); walk(n.r, sum);
      seen.set(sum, seen.get(sum) - 1); path.pop(); done.add(i);
      s(11, `Both sides of ${nm(i)} are done. Take its sum ${sum} out of seen, because other branches do not pass through this node.`, show(i), [['sum', sum], ['count', count]]);
    };
    walk(tr.root, 0);
    s(14, N.length ? `Every node was the end of a path once. ${plural(count, 'path')} ${count === 1 ? 'adds' : 'add'} up to ${target}.` : 'The tree is empty, so there are no paths. The answer is 0.', show(-1), [['count', count]], { end: true });
    F.res = count; return F;
  },
});

DSA.problem({
  num: 450,
  ask: 'Remove the node with a given key from a binary search tree, if it is there. Return the root of the tree. The result must still be a binary search tree.',
  signals: ['A value must be removed, and the search tree order must still hold after it.', 'The hard case is a node with two children: something must take its place.'],
  hints: ['Finding the node is a normal search. The question is what to put in its place. Start with a node that has no child, or only one.', 'With two children, the place needs a value larger than everything on the left and smaller than the rest on the right. Which value is that?', 'It is the smallest value of the right part. Copy it into the node, then delete that value from the right part. Each call returns the new root of its subtree.'],
  idea: 'Each call returns the root of its subtree after the delete, and the parent stores it. A node with at most one child is replaced by that child. For two children, the next larger value keeps the order when it is copied in. That value has no left child, so deleting it is one of the easy cases.',
  steps: ['Empty place: the key is not here, return null.', 'Key smaller: delete in the left part and store the result in left. Key larger: the same on the right.', 'Found, no left child: return the right child. No right child: return the left child.', 'Found, two children: find the smallest node of the right part.', 'Copy its value into the node, then delete that value from the right part.', 'Return the node.'],
  cx: 'O(h) time and O(h) space for the recursion, where h is the height of the tree.',
  traps: ['Calling the function without storing its result in left or right. The parent still points at the deleted node.', 'For two children, picking the right child itself as the new value. The next larger value is the leftmost node of the right part.', 'Copying the value but not deleting the old copy. The tree then holds that value twice.'],
  follow: 'More than one tree is a correct answer; the judge accepts any valid one. You can also use the largest value of the left part. If they ask for no recursion, keep a parent pointer and relink by hand.',
  fn: 'deleteNode',
  code: [
    'function deleteNode(root, key) {',
    '  if (!root) return null;',
    '  if (key < root.val) root.left = deleteNode(root.left, key);',
    '  else if (key > root.val) root.right = deleteNode(root.right, key);',
    '  else {',
    '    if (!root.left) return root.right;         // no child, or only a right child',
    '    if (!root.right) return root.left;         // only a left child',
    '    let next = root.right;',
    '    while (next.left) next = next.left;        // smallest value of the right part',
    '    root.val = next.val;',
    '    root.right = deleteNode(root.right, next.val);',
    '  }',
    '  return root;',
    '}',
  ],
  call: (f, d) => DSA.tree.to(f(DSA.tree.from(d.lv), d.key)),
  presets: [{ lv: [5, 3, 8, 2, 4, 6, 9, null, null, null, null, null, 7], key: 5 }, { lv: [5, 3, 6, 2, 4, null, 7], key: 3 }, { lv: [5, 3, 6, 2, null, null, 7], key: 6 }],
  gen: () => { const lv = Math.random() < 0.06 ? [] : bstGen(1 + rnd(8)), vals = lv.filter(x => x !== null); return { lv, key: vals.length && Math.random() < 0.85 ? pick(vals) : 1 + rnd(21) }; },
  tests: [[{ lv: [], key: 0 }, []], [{ lv: [1], key: 1 }, []], [{ lv: [5, 3, 6, 2, 4, null, 7], key: 0 }, [5, 3, 6, 2, 4, null, 7]], [{ lv: [5, 3, 6, 2, 4, null, 7], key: 3 }, [5, 4, 6, 2, null, null, 7]], [{ lv: [5, 3, 6, 2, 4, null, 7], key: 5 }, [6, 3, 7, 2, 4]], [{ lv: [5, 3, 6, 2, null, null, 7], key: 6 }, [5, 3, 7, 2]], [{ lv: [2, 1], key: 2 }, [1]], [{ lv: [5, 3, 8, 2, 4, 6, 9, null, null, null, null, null, 7], key: 5 }, [6, 3, 8, 2, 4, 7, 9]]],
  // Any valid search tree with the right values is accepted: sorted values must match, and `got` must be in search tree order.
  same: (got, want) => { const ino = lv => { const out = []; const go = n => { if (n) { go(n.left); out.push(n.val); go(n.right); } }; go(DSA.tree.from(lv)); return out; }; const g = ino(got), w = ino(want).sort((a, b) => a - b); return g.length === w.length && g.every((v, i) => v === w[i] && (i === 0 || g[i - 1] < v)); },
  // Slow and independent: read all values level by level, drop the key, and build a new search tree by inserting them one by one.
  brute: d => { const vals = d.lv.filter(x => x !== null && x !== d.key); let root = null; const ins = (n, v) => { if (!n) return { val: v, left: null, right: null }; if (v < n.val) n.left = ins(n.left, v); else n.right = ins(n.right, v); return n; }; vals.forEach(v => { root = ins(root, v); }); return DSA.tree.to(root); },
  run(d) {
    const t0 = buildTree(d.lv), N = copyNodes(t0), key = d.key, F = [], s = rec(F), gone = new Set(), path = []; let root = t0.root, cur = -1, nxt = -1, asked = false;
    const show = () => { const vw = view(N, root); return [TR('search tree', vw, k => { const id = vw.ids[k]; return gone.has(id) ? 'bad' : id === cur ? 'on' : id === nxt ? 'r2' : path.includes(id) ? 'sel' : ''; }, k => (vw.ids[k] === cur ? 'root' : vw.ids[k] === nxt ? 'next' : ''))]; };
    const name = i => (i < 0 ? 'null' : `node ${N[i].v}`);
    const del = (i, k, top, dup) => {
      const E = top ? { end: true } : {}, fin = top ? ' This is the final tree.' : '', to = top ? 'the caller' : 'its parent';
      if (i < 0) { cur = -1; s(2, top ? 'The tree is empty, so there is nothing to delete. Return null.' : `This place is empty, so ${k} is not in the tree. Return null: the link above stays as it was.`, show(), [['key', k]], E); return -1; }
      const n = N[i]; cur = i; path.push(i);
      const way = side => ({ ask: { q: `The key is ${k} and this node holds ${n.v}. Where can the key be?`, right: `Only in the ${side} part`, wrong: [`Only in the ${side === 'left' ? 'right' : 'left'} part`, 'In either part'] } });
      if (k < n.v || k > n.v) {
        const side = k < n.v ? 'l' : 'r', word = side === 'l' ? 'left' : 'right';
        s(side === 'l' ? 3 : 4, `${k} is ${side === 'l' ? 'smaller' : 'larger'} than ${n.v}. In a search tree it can only be in the ${word} part of node ${n.v}, so delete it there.`, show(), [['key', k], ['root', n.v]], path.length <= 2 ? way(word) : {});
        const res = del(n[side], k, false, dup), changed = res !== n[side]; n[side] = res; cur = i; path.pop();
        s(13, `Back at node ${n.v}. Its ${word} link ${changed ? 'now points at ' + name(res) : 'does not change'}. Return node ${n.v} to ${to}.${fin}`, show(), [['key', k], ['root', n.v]], E);
        return i;
      }
      const kids = n.l < 0 && n.r < 0 ? 'no child' : n.l < 0 ? 'only a right child' : n.r < 0 ? 'only a left child' : 'two children';
      const opts = ['Return null in its place', 'Return its right child in its place', 'Return its left child in its place', 'Copy the next larger value into it'], right = opts[n.l < 0 && n.r < 0 ? 0 : n.l < 0 ? 1 : n.r < 0 ? 2 : 3];
      const ask = asked ? {} : { ask: { q: `Node ${n.v} holds the key. It has ${kids}. What does the code do?`, right, wrong: others(right, opts) } }; asked = true;
      s(4, `${k} is not smaller and not larger than ${n.v}. ${dup ? `This is the old copy of ${n.v}, the node to delete.` : 'This is the node to delete.'} It has ${kids}.`, show(), [['key', k], ['root', n.v]], ask);
      if (n.l < 0 || n.r < 0) {
        const line = n.l < 0 ? 6 : 7, kid = n.l < 0 ? n.r : n.l; path.pop();
        if (top) { root = kid; cur = -1; s(line, kid < 0 ? `Node ${n.v} was the only node. Return null: the tree is empty now.` : `Node ${n.v} has no ${line === 6 ? 'left' : 'right'} child. Return its ${line === 6 ? 'right' : 'left'} child: node ${N[kid].v} is the new root of the tree.`, show(), [['key', k]], E); return kid; }
        gone.add(i);
        s(line, kid < 0 ? `Node ${n.v} has no left child, so its right child is returned. That is null: the parent will point at nothing.` : `Node ${n.v} has no ${line === 6 ? 'left' : 'right'} child. Return its ${line === 6 ? 'right' : 'left'} child, node ${N[kid].v}. The parent will point past node ${n.v}.`, show(), [['key', k], ['root', n.v]]);
        return kid;
      }
      nxt = n.r; let hops = 0; while (N[nxt].l >= 0) { nxt = N[nxt].l; hops++; }
      s(9, hops ? `next starts at the right child ${N[n.r].v} and steps left ${plural(hops, 'time')}. It stops at ${N[nxt].v}, the smallest value that is larger than ${n.v}.` : `next starts at the right child ${N[n.r].v}. That node has no left child, so next stays there. ${N[nxt].v} is the smallest value that is larger than ${n.v}.`, show(), [['key', k], ['root', n.v], ['next', N[nxt].v]]);
      const old = n.v, nv = N[nxt].v; n.v = nv;
      s(10, `Copy ${nv} over ${old}. The key ${old} is gone and the order still holds. But ${nv} is in the tree twice now.`, show(), [['key', k], ['root', nv], ['next', nv]]);
      const res = del(n.r, nv, false, true); n.r = res; nxt = -1; cur = i;
      s(11, `Back at the node that now holds ${nv}. The old copy of ${nv} is deleted from its right part. The right link points at ${name(res)}.`, show(), [['key', k], ['root', nv]]);
      path.pop();
      s(13, `Return node ${nv} to ${to}.${fin}`, show(), [['key', k], ['root', nv]], E);
      return i;
    };
    root = del(root, key, true);
    F.res = level(N, root); return F;
  },
});

DSA.problem({
  num: 700,
  ask: 'Find the node with a given value in a binary search tree. Return that node with everything below it. Return null if the value is not in the tree.',
  signals: ['The tree is a binary search tree: smaller values are on the left, larger ones on the right.', 'You look for one value, so one path from the root is enough.'],
  hints: ['The value you want is smaller than the value of the root. Can it be in the right part?', 'No. Everything on the right is larger than the root. One comparison removes a whole side of the tree.', 'Start at the root. While the node is not null and is not the value, go left if the value is smaller, and right if it is larger. Return the node you stop at.'],
  idea: 'In a search tree, all values left of a node are smaller and all values right of it are larger. So after one comparison only one side can hold the value. The search follows one path down and never needs to come back.',
  steps: ['Set node to the root.', 'Stop when node is null or holds the value.', 'Otherwise go left if the value is smaller than the node, and right if it is larger.', 'Return node: the match, or null.'],
  cx: 'O(h) time, where h is the height of the tree. O(1) space.',
  traps: ['Searching both sides like in a normal tree. That is O(n) and ignores the order.', 'Saying O(log n) without a condition. That holds only for a balanced tree; a chain gives O(n).', 'Returning the value or true. The task wants the node itself, with its subtree.'],
  follow: 'Insert (701) is the same walk. Go down until the next place is null and hang the new node there. The judge gets a node back; we print its subtree in level order to check it.',
  fn: 'searchBST',
  code: [
    'function searchBST(root, val) {',
    '  let node = root;',
    '  while (node && node.val !== val) {',
    '    node = val < node.val ? node.left : node.right;   // only one side can hold val',
    '  }',
    '  return node;',
    '}',
  ],
  call: (f, d) => DSA.tree.to(f(DSA.tree.from(d.lv), d.val)),
  presets: [{ lv: [8, 4, 12, 2, 6, 10, 14, null, null, 5, 7], val: 6 }, { lv: [4, 2, 7, 1, 3], val: 5 }, { lv: [4, 2, 7, 1, 3], val: 2 }],
  gen: () => { const lv = Math.random() < 0.06 ? [] : bstGen(1 + rnd(9)), vals = lv.filter(x => x !== null); return { lv, val: vals.length && Math.random() < 0.7 ? pick(vals) : 1 + rnd(21) }; },
  tests: [[{ lv: [], val: 1 }, []], [{ lv: [4], val: 4 }, [4]], [{ lv: [4, 2, 7, 1, 3], val: 2 }, [2, 1, 3]], [{ lv: [4, 2, 7, 1, 3], val: 5 }, []], [{ lv: [4, 2, 7, 1, 3], val: 7 }, [7]]],
  // Slow and independent: ignore the order and look at every node of the tree.
  brute: d => { const st = [DSA.tree.from(d.lv)]; let found = null; while (st.length) { const n = st.pop(); if (!n) continue; if (n.val === d.val) found = n; st.push(n.left, n.right); } return DSA.tree.to(found); },
  run(d) {
    const tr = buildTree(d.lv), N = tr.nodes, val = d.val, F = [], s = rec(F), out = new Set(), ans = new Set(); let node = tr.root, asks = 0;
    const under = (i, set) => { if (i < 0) return; set.add(i); under(N[i].l, set); under(N[i].r, set); };
    const show = () => [TR('search tree', tr, i => (ans.has(i) ? 'hit' : i === node ? 'on' : out.has(i) ? 'out' : ''), i => (i === node ? 'node' : ''))];
    const vars = () => [['val', val], ['node', node < 0 ? 'null' : N[node].v]];
    s(2, node < 0 ? 'The tree is empty, so node is null from the start.' : `node starts at the root ${N[node].v}. We look for ${val}.`, show(), vars());
    while (node >= 0 && N[node].v !== val) {
      const n = N[node], left = val < n.v, nx = left ? n.l : n.r;
      s(3, `node is not null and holds ${n.v}, not ${val}. The search goes on.`, show(), vars());
      const ask = asks < 4 ? { ask: { q: `We look for ${val} and stand on node ${n.v}. Where does the search go?`, right: left ? 'Left' : 'Right', wrong: [left ? 'Right' : 'Left', 'Both sides'] } } : {}; asks++;
      out.add(node); under(left ? n.r : n.l, out); node = nx;
      s(4, `${val} is ${left ? 'smaller' : 'larger'} than ${n.v}. Every value in the ${left ? 'right' : 'left'} part is ${left ? 'larger' : 'smaller'} than ${n.v}, so that part is ruled out. Go ${left ? 'left' : 'right'}${nx < 0 ? ': there is no node, so node is null.' : ' to ' + N[nx].v + '.'}`, show(), vars(), ask);
    }
    s(3, node < 0 ? 'node is null, so the loop stops. The only path that could hold the value has ended.' : `node holds ${val}, the value we look for. The loop stops.`, show(), vars());
    const res = level(N, node); under(node, ans);
    s(6, node < 0 ? `Return null: ${val} is not in the tree.` : `Return node ${val} with its subtree. In level order that is [${res.map(x => (x === null ? 'null' : x)).join(', ')}].`, show(), vars(), { end: true });
    F.res = res; return F;
  },
});
})();
