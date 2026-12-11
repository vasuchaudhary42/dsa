// Graphs, part 4: Dijkstra on a grid, union-find for groups, and the two checks that make a tree.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/graph-4.js
(() => {
const plural = (n, word, many) => `${n} ${n === 1 ? word : many || word + 's'}`;
const P = (r, c) => `(${r}, ${c})`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list, spare) => { const out = [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, 2); return out.length ? out : [spare || 'None of these']; };
// A grid panel from a function that gives { v, c } for each cell.
const cells = (label, rows, cols, fn, o) => G(label, Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => fn(r, c))), o);
const at = (p, r, c) => Boolean(p) && p[0] === r && p[1] === c;
// The leader of x, read without changing the parent array. Used for labels only.
const leaderOf = (par, x) => { while (par[x] !== x) x = par[x]; return x; };
// The walk find(x) makes, as a list of nodes ending at the leader.
const walkOf = (par, x) => { const out = [x]; while (par[x] !== x) { x = par[x]; out.push(x); } return out; };
const isEdge = (e, a, b) => Boolean(e) && ((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
// The same binary heap as the tested Heap template, so the animation pops entries in the same order as the code.
const miniHeap = cmp => {
  const a = [];
  return {
    a,
    push(x) { a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (cmp(a[i], a[p]) >= 0) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } },
    pop() { const top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && cmp(a[l], a[m]) < 0) m = l; if (r < a.length && cmp(a[r], a[m]) < 0) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return top; },
  };
};

// ---- Problems that reuse an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 684, anim: 'dsu',
  ask: 'A tree with n nodes got one extra edge, so the graph now has exactly one cycle. Return an edge that can be removed to make it a tree again. If several edges work, return the one that comes last in the input.',
  signals: ['Edges arrive one by one and you must notice the first one that closes a cycle.', 'The question is only "are these two nodes already joined?", never "what is the path?".'],
  hints: ['Add the edges one at a time. For which edge is the answer already clear at the moment you add it?', 'An edge is extra when its two ends were already joined by earlier edges. You need a fast way to ask "same group or not?".', 'Keep a parent array. For each edge, find the leaders of both ends. Same leader: return this edge. Different leaders: point one leader at the other.'],
  idea: 'Before the extra edge, every edge joins two separate groups. The edge that closes the cycle is the first one whose ends already share a leader. It is also the last edge of the cycle in the input, which is the one asked for.',
  steps: ['Set parent[i] = i for every node from 1 to n.', 'For each edge [a, b], find the leader of a and the leader of b.', 'If the leaders are equal, return [a, b].', 'Otherwise set the parent of one leader to the other leader.'],
  cx: 'O(n × α(n)) time, which is nearly O(n). O(n) space.',
  traps: ['Joining a and b directly with parent[a] = b. You must join their leaders, or old groups fall apart.', 'Nodes are numbered from 1, so the parent array needs n + 1 places.', 'Running a DFS for every edge to look for a path. It works but costs O(n²).'],
  follow: 'Redundant Connection II (685) has directed edges. There a node can also get two parents, so you must handle that case before looking for the cycle.',
});
DSA.problem({
  num: 785, anim: 'bipart',
  ask: 'An undirected graph is given as a list of neighbours for each node. Decide whether the nodes can be split into two groups so that every edge joins nodes from different groups.',
  signals: ['Things must be split into two sides, and each link forbids putting its two ends on the same side.', 'The words "two groups", "two teams" or "bipartite".'],
  hints: ['Put one node in group A. What does that force for each of its neighbours?', 'Every neighbour must go to the other group, and their neighbours back to the first. Keep going and watch for a node that is forced into both groups.', 'Colour with BFS. An uncoloured neighbour gets the opposite colour and joins the queue. A neighbour with the same colour as the current node means the answer is false.'],
  idea: 'Once one node of a connected piece has a colour, every other colour in that piece is forced. So there is nothing to choose. If the forced colours clash on some edge, no split exists, because that edge lies on a cycle of odd length.',
  steps: ['Fill color with −1, which means "no colour yet".', 'For every node that has no colour, give it colour 0 and start a BFS from it.', 'For each neighbour of the current node: no colour yet, so give it the opposite colour and push it.', 'If the neighbour has the same colour as the current node, return false.', 'If every BFS ends without a clash, return true.'],
  cx: 'O(V + E) time, O(V) space.',
  traps: ['Starting from node 0 only. The graph can be in several pieces, and each piece needs its own start.', 'Returning false when a neighbour already has a colour. Only the same colour is a clash; the opposite colour is fine.', 'Using a visited flag without the colour. You then cannot tell a clash from a normal revisit.'],
  follow: 'Possible Bipartition (886) is the same check after you build the graph from the list of pairs. DFS works as well as BFS. Union-find also works: join all neighbours of a node, then check that no node shares a group with its neighbour.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 1631,
  ask: 'Each cell of a grid has a height. Walk from the top-left cell to the bottom-right cell in four directions. The effort of a path is the largest height difference of one step on it. Return the smallest possible effort.',
  signals: ['A cheapest path is asked for, and steps have different costs.', 'The cost of a path is its worst step, not the sum of its steps.'],
  hints: ['BFS finds the fewest steps, but here a long flat path beats a short steep one. Which search handles steps with different costs?', 'Dijkstra works when a path can never get cheaper by growing longer. The largest step so far has that property.', 'Run Dijkstra over the cells with a min-heap. The effort for a neighbour is the larger of the effort so far and the height difference of that step.'],
  idea: 'A path never gets a smaller largest step by growing longer. So the cell with the lowest effort in the heap cannot be reached more cheaply later, and its effort is final. That is the Dijkstra argument, with "the larger of the two" in place of "the sum".',
  steps: ['Set the effort of every cell to ∞, and of the start to 0. Push [0, 0, 0] on a min-heap.', 'Pop the entry with the lowest effort. If it is the goal, return its effort.', 'If the entry is worse than the recorded effort of its cell, skip it.', 'For each neighbour inside the grid, compute the larger of the effort so far and the height difference.', 'If that is lower than the recorded effort of the neighbour, record it and push it.'],
  cx: 'O(R × C × log(R × C)) time and O(R × C) space, for a grid of R rows and C columns.',
  traps: ['Adding the step costs as in normal Dijkstra. The effort is the largest step, so take the larger value.', 'Marking a cell as done when it is pushed, as in BFS. A cheaper path to it may be pushed later.', 'Returning the effort when the goal is pushed. It is final only when the goal is popped.'],
  follow: 'A second accepted way is binary search on the answer. Guess a limit and check with BFS whether the goal is reachable with steps within it. A third way sorts all steps and joins cells with union-find until start and goal meet.',
  fn: 'minimumEffortPath',
  uses: ['Heap'],
  code: [
    'function minimumEffortPath(heights) {',
    '  const R = heights.length, C = heights[0].length;',
    '  const effort = heights.map(row => row.map(() => Infinity));',
    '  const heap = new Heap((a, b) => a[0] - b[0]);     // entries: [effort, row, col]',
    '  effort[0][0] = 0;',
    '  heap.push([0, 0, 0]);',
    '  while (heap.size) {',
    '    const [e, r, c] = heap.pop();                   // lowest effort first',
    '    if (r === R - 1 && c === C - 1) return e;       // popped, so it is final',
    '    if (e > effort[r][c]) continue;                 // an old entry, already beaten',
    '    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {',
    '      const nr = r + dr, nc = c + dc;',
    '      if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;',
    '      const step = Math.abs(heights[nr][nc] - heights[r][c]);',
    '      const ne = Math.max(e, step);                 // a path costs its largest step',
    '      if (ne < effort[nr][nc]) {',
    '        effort[nr][nc] = ne;',
    '        heap.push([ne, nr, nc]);',
    '      }',
    '    }',
    '  }',
    '  return 0;',
    '}',
  ],
  call: (f, d) => f(d.heights),
  presets: [{ heights: [[1, 2, 2], [3, 8, 2], [5, 3, 5]] }, { heights: [[1, 2, 3], [3, 8, 4], [5, 3, 5]] }, { heights: [[4, 9, 1, 2], [5, 6, 7, 3]] }],
  gen: () => { const rows = 1 + Math.floor(Math.random() * 3), cols = 1 + Math.floor(Math.random() * 4); return { heights: Array.from({ length: rows }, () => R(cols, 1, 9)) }; },
  tests: [
    [{ heights: [[1, 2, 2], [3, 8, 2], [5, 3, 5]] }, 2],
    [{ heights: [[1, 2, 3], [3, 8, 4], [5, 3, 5]] }, 1],
    [{ heights: [[1, 2, 1, 1, 1], [1, 2, 1, 2, 1], [1, 2, 1, 2, 1], [1, 2, 1, 2, 1], [1, 1, 1, 2, 1]] }, 0],
    [{ heights: [[3]] }, 0],
    [{ heights: [[1, 10]] }, 9],
    [{ heights: [[1, 10, 6, 7, 9, 10, 4, 9]] }, 9],
  ],
  // Slow and independent: try every possible limit from small to large, and flood the grid using only steps within it.
  brute: d => {
    const h = d.heights, rows = h.length, cols = h[0].length, limits = new Set([0]);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (r + 1 < rows) limits.add(Math.abs(h[r][c] - h[r + 1][c])); if (c + 1 < cols) limits.add(Math.abs(h[r][c] - h[r][c + 1])); }
    for (const lim of [...limits].sort((a, b) => a - b)) {
      const seen = h.map(row => row.map(() => false));
      const go = (r, c) => { seen[r][c] = true; for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && !seen[nr][nc] && Math.abs(h[nr][nc] - h[r][c]) <= lim) go(nr, nc); };
      go(0, 0);
      if (seen[rows - 1][cols - 1]) return lim;
    }
    return -1;
  },
  run(d) {
    const h = d.heights, RR = h.length, CC = h[0].length, F = [], s = rec(F);
    const eff = h.map(row => row.map(() => Infinity)), done = h.map(row => row.map(() => false));
    const heap = miniHeap((a, b) => a[0] - b[0]); let asked = 0, res = 0;
    const fmt = x => (x === Infinity ? '∞' : x);
    const show = (cur, nb) => [
      cells('heights', RR, CC, (r, c) => ({ v: h[r][c], c: at(cur, r, c) ? 'on' : at(nb, r, c) ? 'r2' : done[r][c] ? 'pre' : '' })),
      cells('effort: lowest known for each cell', RR, CC, (r, c) => ({ v: fmt(eff[r][c]), c: at(cur, r, c) ? 'on' : at(nb, r, c) ? 'r2' : done[r][c] ? 'pre' : eff[r][c] < Infinity ? 'sel' : '' })),
      L('min-heap of [effort, row, col], lowest effort first', heap.a.slice().sort((x, y) => x[0] - y[0]).map(x => `[${x.join(', ')}]`)),
    ];
    eff[0][0] = 0; heap.push([0, 0, 0]);
    s(6, `The start ${P(0, 0)} costs effort 0. Every other cell is ∞, which means "not reached yet". The heap holds the start.`, show(null, null), [['goal', P(RR - 1, CC - 1)]]);
    while (heap.a.length) {
      const [e, r, c] = heap.pop(), goal = r === RR - 1 && c === CC - 1, stale = e > eff[r][c];
      s(8, `Pop [${e}, ${r}, ${c}]: cell ${P(r, c)} with effort ${e}. No entry in the heap has a lower effort.`, show([r, c], null), [['e', e], ['cell', P(r, c)]]);
      if (goal) { res = e; s(9, `${P(r, c)} is the goal. It left the heap with effort ${e}, and every other path costs at least that. Return ${e}.`, show([r, c], null), [['answer', e]], { end: true }); break; }
      if (stale) { s(10, `This entry is old: effort[${r}][${c}] is already ${eff[r][c]}, lower than ${e}. Skip it.`, show([r, c], null), [['e', e], ['recorded', eff[r][c]]]); continue; }
      done[r][c] = true;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= RR || nc >= CC) continue;
        const step = Math.abs(h[nr][nc] - h[r][c]), ne = Math.max(e, step), old = eff[nr][nc], vars = [['e', e], ['step', step], ['ne', ne]];
        const ask = asked < 4 ? { ask: { q: `From ${P(r, c)} (height ${h[r][c]}) to ${P(nr, nc)} (height ${h[nr][nc]}). The path so far has effort ${e}. What is the effort with this step added?`, right: String(ne), wrong: others(ne, [e + step, Math.min(e, step), ne + 1, ne + 2]) } } : {};
        asked++;
        if (ne < old) {
          eff[nr][nc] = ne; heap.push([ne, nr, nc]);
          s(18, `Step to ${P(nr, nc)}: heights ${h[r][c]} and ${h[nr][nc]} differ by ${step}. The larger of ${e} and ${step} is ${ne}, which beats ${fmt(old)}. Record it and push [${ne}, ${nr}, ${nc}].`, show([r, c], [nr, nc]), vars, ask);
        } else s(16, `Step to ${P(nr, nc)}: heights differ by ${step}, so this path costs ${ne}. That is not lower than the recorded ${fmt(old)}. Nothing changes.`, show([r, c], [nr, nc]), vars, ask);
      }
    }
    F.res = res; return F;
  },
});

DSA.problem({
  num: 323,
  ask: 'A graph has n nodes, numbered from 0, and a list of undirected edges. Nodes that are joined by a path belong to one group. Return the number of groups.',
  signals: ['You must count groups of joined things, and the links come as a plain list of pairs.', 'Nobody asks for a path or a distance, only for "how many groups".'],
  hints: ['With no edges there are n groups. What does one edge do to that number?', 'An edge lowers the number by one, but only when its two ends are in different groups. You need to know the group of each node.', 'Keep a parent array where every group has one leader. For each edge, find both leaders. If they differ, point one at the other and lower the count.'],
  idea: 'Every group has exactly one leader, the node that is its own parent. The count starts at n. It goes down only when an edge joins two different leaders, which is exactly when two groups become one.',
  steps: ['Set parent[i] = i and count = n.', 'find follows parent links from a node until it reaches a node that is its own parent.', 'For each edge [a, b], find the leaders ra and rb.', 'If ra equals rb, the edge changes nothing.', 'Otherwise set parent[ra] = rb and lower count by 1.', 'Return count.'],
  cx: 'O((n + E) × α(n)) time, which is nearly linear. O(n) space. E is the number of edges.',
  traps: ['Lowering the count for every edge. An edge inside one group joins nothing.', 'Writing parent[a] = b. The link must go between the two leaders, not between the two nodes.', 'Comparing parent[a] with parent[b] to test for one group. A parent is not always the leader, so compare the two results of find.'],
  follow: 'It is a premium problem; the real signature is the same. DFS or BFS from every unvisited node also works in O(n + E). Union-find is better when edges arrive over time, as in Number of Islands II (305).',
  fn: 'countComponents',
  code: [
    'function countComponents(n, edges) {',
    '  const parent = Array.from({ length: n }, (_, i) => i);   // every node leads itself',
    '  const find = x => {',
    '    while (parent[x] !== x) {',
    '      parent[x] = parent[parent[x]];     // skip one node: the next walk is shorter',
    '      x = parent[x];',
    '    }',
    '    return x;',
    '  };',
    '  let count = n;',
    '  for (const [a, b] of edges) {',
    '    const ra = find(a), rb = find(b);',
    '    if (ra === rb) continue;             // already in one group',
    '    parent[ra] = rb;                     // join the two groups',
    '    count--;',
    '  }',
    '  return count;',
    '}',
  ],
  call: (f, d) => f(d.n, d.edges),
  presets: [{ n: 6, edges: [[0, 1], [1, 2], [3, 4], [0, 2]] }, { n: 5, edges: [[0, 1], [2, 3], [1, 3], [3, 4]] }, { n: 4, edges: [] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 7), all = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push(Math.random() < 0.5 ? [i, j] : [j, i]); all.sort(() => Math.random() - 0.5); return { n, edges: all.slice(0, Math.floor(Math.random() * (n + 2))) }; },
  tests: [
    [{ n: 5, edges: [[0, 1], [1, 2], [3, 4]] }, 2],
    [{ n: 5, edges: [[0, 1], [1, 2], [2, 3], [3, 4]] }, 1],
    [{ n: 1, edges: [] }, 1],
    [{ n: 4, edges: [] }, 4],
    [{ n: 4, edges: [[0, 1], [1, 2], [2, 0]] }, 2],
    [{ n: 6, edges: [[0, 1], [2, 3], [4, 5], [1, 3], [5, 0]] }, 1],
  ],
  // Slow and independent: paint each group with a recursive walk over neighbour lists.
  brute: d => {
    const adj = Array.from({ length: d.n }, () => []), seen = new Set(); let groups = 0;
    d.edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const paint = u => { seen.add(u); adj[u].forEach(v => { if (!seen.has(v)) paint(v); }); };
    for (let u = 0; u < d.n; u++) if (!seen.has(u)) { groups++; paint(u); }
    return groups;
  },
  run(d) {
    const n = d.n, par = Array.from({ length: n }, (_, i) => i), pos = circ(n), F = [], s = rec(F), used = []; let count = n;
    const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    const show = (ev, bad) => [
      GR('graph: edges read so far', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: ev && ev.includes(i) ? (bad ? 'bad' : 'on') : '', lab: `leader ${leaderOf(par, i)}` })), used.map(([a, b]) => ({ a, b, c: '' })).concat(ev ? [{ a: ev[0], b: ev[1], c: bad ? 'bad' : 'on' }] : [])),
      A('parent (index = node)', par.slice(), { cls: i => (par[i] === i ? 'hit' : ev && ev.includes(i) ? 'on' : '') }),
    ];
    const walk = x => { const w = walkOf(par, x); return w.length === 1 ? `${x} leads itself` : `the parent links from ${x} go ${w.join(' → ')}`; };
    s(10, `With no edges, each of the ${plural(n, 'node')} is its own group. So count starts at ${n}.`, show(null, false), [['count', count]]);
    d.edges.forEach(([a, b], k) => {
      const wa = walk(a), ra = find(a), wb = walk(b), rb = find(b), joins = ra !== rb;   // each walk is read just before its own find
      s(12, `Edge ${a}–${b}: ${wa}, and ${wb}. The leaders are ${ra} and ${rb}.`, show([a, b], false), [['ra', ra], ['rb', rb], ['count', count]],
        k < 5 ? { ask: { q: `Edge ${a}–${b}: the leaders are ${ra} and ${rb}, and count is ${count}. What is count after this edge?`, right: String(joins ? count - 1 : count), wrong: others(joins ? count - 1 : count, [count, count - 1, count + 1]) } } : {});
      if (!joins) { used.push([a, b]); s(13, `Both ends have leader ${ra}, so ${a} and ${b} are already in one group. This edge joins nothing. count stays ${count}.`, show([a, b], true), [['ra', ra], ['rb', rb], ['count', count]]); return; }
      par[ra] = rb; count--; used.push([a, b]);
      s(15, `Leaders ${ra} and ${rb} differ. Set parent[${ra}] = ${rb}, so two groups become one. count = ${count}.`, show([a, b], false), [['ra', ra], ['rb', rb], ['count', count]]);
    });
    s(17, `All edges are read. ${plural(count, 'group')} remain${count === 1 ? 's' : ''}: one for each node that is still its own parent.`, show(null, false), [['count', count]], { end: true });
    F.res = count; return F;
  },
});

DSA.problem({
  num: 547,
  ask: 'There are n cities. A square table says which pairs of cities have a direct road. A province is a set of cities joined by roads, directly or through other cities. Return the number of provinces.',
  signals: ['The links come as a table of 0 and 1, and you must count groups.', 'Being joined passes on: if a reaches b and b reaches c, all three are one group.'],
  hints: ['The table is the same on both sides of its diagonal. Which cells do you really need to read?', 'Read only the cells above the diagonal. Each 1 there is a road, and a road between two different groups makes them one.', 'Use union-find. Start with n groups. For every 1 above the diagonal, find both leaders and join them if they differ. Put the smaller group under the larger.'],
  idea: 'Each province always has exactly one leader. A road changes the number of provinces only when its two cities have different leaders. So counting those joins, starting from n, gives the answer.',
  steps: ['Set parent[i] = i, size[i] = 1 and count = n.', 'For every pair i < j with a 1 in the table, find the leaders of i and j.', 'If the leaders are equal, go on to the next pair.', 'Otherwise put the leader of the smaller group under the leader of the larger one.', 'Add the sizes and lower count by 1.', 'Return count.'],
  cx: 'O(n²) time to read the table, since each find is nearly O(1). O(n) space.',
  traps: ['Treating the table as a grid of land and water, as in Number of Islands. Row i and column j are two cities, not a place on a map.', 'Counting the 1 on the diagonal as a road. Every city is joined to itself.', 'Reading size from a city that is not a leader. Only the size stored at a leader is kept up to date.'],
  follow: 'DFS is just as good here: start from every unvisited city and mark all cities it reaches. They may ask why you add size or rank. It keeps the parent chains short, so find stays fast.',
  fn: 'findCircleNum',
  code: [
    'function findCircleNum(isConnected) {',
    '  const n = isConnected.length;',
    '  const parent = Array.from({ length: n }, (_, i) => i);',
    '  const size = new Array(n).fill(1);               // cities under each leader',
    '  const find = x => (parent[x] === x ? x : (parent[x] = find(parent[x])));',
    '  let count = n;',
    '  for (let i = 0; i < n; i++) {',
    '    for (let j = i + 1; j < n; j++) {',
    '      if (isConnected[i][j] === 0) continue;       // no road between i and j',
    '      let ra = find(i), rb = find(j);',
    '      if (ra === rb) continue;                     // already one province',
    '      if (size[ra] < size[rb]) [ra, rb] = [rb, ra];',
    '      parent[rb] = ra;                             // smaller group goes under the larger',
    '      size[ra] += size[rb];',
    '      count--;',
    '    }',
    '  }',
    '  return count;',
    '}',
  ],
  call: (f, d) => f(d.m),
  presets: [{ m: [[1, 1, 0, 1, 0], [1, 1, 0, 1, 0], [0, 0, 1, 1, 0], [1, 1, 1, 1, 0], [0, 0, 0, 0, 1]] }, { m: [[1, 0, 0, 1, 0], [0, 1, 1, 0, 0], [0, 1, 1, 1, 0], [1, 0, 1, 1, 0], [0, 0, 0, 0, 1]] }, { m: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 5), m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < 0.35) m[i][j] = m[j][i] = 1; return { m }; },
  tests: [
    [{ m: [[1, 1, 0], [1, 1, 0], [0, 0, 1]] }, 2],
    [{ m: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }, 3],
    [{ m: [[1]] }, 1],
    [{ m: [[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 1], [1, 0, 1, 1]] }, 1],
    [{ m: [[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1]] }, 2],
  ],
  // Slow and independent: a queue walk over the table from every city not yet reached.
  brute: d => {
    const n = d.m.length, seen = new Array(n).fill(false); let provinces = 0;
    for (let start = 0; start < n; start++) {
      if (seen[start]) continue;
      provinces++; seen[start] = true;
      const q = [start];
      while (q.length) { const u = q.shift(); for (let v = 0; v < n; v++) if (d.m[u][v] === 1 && !seen[v]) { seen[v] = true; q.push(v); } }
    }
    return provinces;
  },
  run(d) {
    const m = d.m, n = m.length, par = Array.from({ length: n }, (_, i) => i), size = new Array(n).fill(1), pos = circ(n), F = [], s = rec(F), read = []; let count = n, asked = 0;
    const find = x => (par[x] === x ? x : (par[x] = find(par[x])));
    const roads = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (m[i][j] === 1) roads.push([i, j]);
    const heads = Array.from({ length: n }, (_, i) => i);
    const show = (ev, bad) => [
      cells('isConnected (only cells above the diagonal are read)', n, n, (r, c) => ({ v: m[r][c], c: isEdge(ev, r, c) ? (r < c ? 'on' : 'r2') : r === c ? 'out' : r < c && read.some(e => e[0] === r && e[1] === c) ? 'pre' : '' }), { rh: heads, ch: heads }),
      GR('cities and roads', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: ev && ev.includes(i) ? (bad ? 'bad' : 'on') : '', lab: `leader ${leaderOf(par, i)}` })), roads.map(([a, b]) => ({ a, b, c: isEdge(ev, a, b) ? (bad ? 'bad' : 'on') : read.some(e => e[0] === a && e[1] === b) ? 'pre' : '' }))),
      A('parent (index = city)', par.slice(), { cls: i => (par[i] === i ? 'hit' : '') }),
      A('size (correct for leaders)', size.slice(), { cls: i => (par[i] === i ? 'hit' : 'out') }),
    ];
    s(6, `Each of the ${plural(n, 'city', 'cities')} starts as its own province, so count = ${n}.`, show(null, false), [['count', count]]);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (m[i][j] === 0) { read.push([i, j]); s(9, `Cell (${i}, ${j}) is 0: no direct road between city ${i} and city ${j}. Go on.`, show([i, j], false), [['i', i], ['j', j], ['count', count]]); continue; }
      let ra = find(i), rb = find(j); const joins = ra !== rb;
      s(10, `Cell (${i}, ${j}) is 1, a road. The leader of city ${i} is ${ra}. The leader of city ${j} is ${rb}.`, show([i, j], false), [['i', i], ['j', j], ['ra', ra], ['rb', rb], ['count', count]],
        asked++ < 5 ? { ask: { q: `Road ${i}–${j}: the leaders are ${ra} and ${rb}. What happens?`, right: joins ? 'Two provinces become one' : 'Nothing: they are one province already', wrong: [joins ? 'Nothing: they are one province already' : 'Two provinces become one'] } } : {});
      read.push([i, j]);
      if (!joins) { s(11, `Both cities have leader ${ra}. They were joined through other cities, so this road changes nothing.`, show([i, j], true), [['ra', ra], ['rb', rb], ['count', count]]); continue; }
      if (size[ra] < size[rb]) { [ra, rb] = [rb, ra]; s(12, `Leader ${rb} has ${plural(size[rb], 'city', 'cities')}, fewer than the ${size[ra]} of leader ${ra}. Swap the two names, so ra = ${ra} is the larger group.`, show([i, j], false), [['ra', ra], ['rb', rb]]); }
      par[rb] = ra; size[ra] += size[rb]; count--;
      s(15, `Set parent[${rb}] = ${ra}. Leader ${ra} now has ${plural(size[ra], 'city', 'cities')}. One province fewer: count = ${count}.`, show([i, j], false), [['ra', ra], ['rb', rb], ['count', count]]);
    }
    s(18, `Every pair is checked. ${count === 1 ? 'All cities form 1 province' : `There are ${count} provinces`}, one for each leader.`, show(null, false), [['count', count]], { end: true });
    F.res = count; return F;
  },
});

DSA.problem({
  num: 721,
  ask: 'Each account is a list: a name, then some emails. Two accounts belong to one person when they share an email. Different people can have the same name. Merge the accounts of each person and return the name with the emails in sorted order.',
  signals: ['Records must be grouped, and sharing one item is enough to put two records together.', 'Sharing passes on: A shares with B and B shares with C, so all three are one group.'],
  hints: ['Two accounts with the same name can be two people. What is the only safe proof that two accounts are one person?', 'A shared email is the proof. Remember for each email which account had it first. Seeing it again links two accounts.', 'Use union-find over the account numbers, and a map from email to its first account. Join on every repeat. At the end, collect the emails under each leader and sort them.'],
  idea: 'Think of accounts as nodes and a shared email as an edge. A person is then one connected group. Union-find builds the groups without ever comparing two whole accounts, because each email is looked up once in a map.',
  steps: ['Make parent[i] = i for the accounts and an empty map called owner.', 'For each email of account i: if owner has it, join i with that owner.', 'If owner does not have it, store i as its owner.', 'Go over the map. Put each email in the list of the leader of its owner.', 'For each leader, return its name followed by its emails in sorted order.'],
  cx: 'O(N log N) time for N emails in total, because of the sort. O(N) space.',
  traps: ['Merging accounts by name. Two people can share a name, and only a shared email joins them.', 'Collecting emails by owner and not by the leader of the owner. Joined accounts then stay apart.', 'Building the groups from the accounts list. An email that appears in two accounts would be added twice; the map holds each email once.'],
  follow: 'Another way builds a graph with emails as nodes, links the first email of an account to its other emails, and runs DFS. It has the same cost. Be ready to say why the name alone is not enough.',
  fn: 'accountsMerge',
  code: [
    'function accountsMerge(accounts) {',
    '  const parent = accounts.map((_, i) => i);',
    '  const find = x => (parent[x] === x ? x : (parent[x] = find(parent[x])));',
    '  const owner = new Map();                    // email -> first account that had it',
    '  accounts.forEach((acc, i) => {',
    '    for (const email of acc.slice(1)) {',
    '      if (owner.has(email)) parent[find(i)] = find(owner.get(email));',
    '      else owner.set(email, i);',
    '    }',
    '  });',
    '  const groups = new Map();                   // leader -> all emails of its group',
    '  for (const [email, i] of owner) {',
    '    const root = find(i);',
    '    if (!groups.has(root)) groups.set(root, []);',
    '    groups.get(root).push(email);',
    '  }',
    '  return [...groups].map(([root, emails]) => [accounts[root][0], ...emails.sort()]);',
    '}',
  ],
  call: (f, d) => f(d.accounts),
  same: DSA.same.unordered,
  presets: [
    { accounts: [['John', 'js@m.co', 'jn@m.co'], ['John', 'jb@m.co'], ['Mary', 'mary@m.co'], ['John', 'j0@m.co', 'js@m.co']] },
    { accounts: [['Ann', 'a1@m.co', 'a2@m.co'], ['Ann', 'a3@m.co', 'a4@m.co'], ['Bob', 'b1@m.co'], ['Ann', 'a4@m.co', 'a2@m.co']] },
    { accounts: [['Kim', 'k1@m.co'], ['Kim', 'k2@m.co']] },
  ],
  gen: () => {
    const people = [['Ann', ['a1@m.co', 'a2@m.co', 'a3@m.co', 'a4@m.co']], ['Bob', ['b1@m.co', 'b2@m.co', 'b3@m.co']], ['Ann', ['x1@m.co', 'x2@m.co']]];
    return { accounts: Array.from({ length: 1 + Math.floor(Math.random() * 5) }, () => { const [name, pool] = pick(people); return [name].concat(Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => pick(pool))); }) };
  },
  tests: [
    [{ accounts: [['John', 'js@m.co', 'jn@m.co'], ['John', 'js@m.co', 'j0@m.co'], ['Mary', 'mary@m.co'], ['John', 'jb@m.co']] }, [['John', 'j0@m.co', 'jn@m.co', 'js@m.co'], ['Mary', 'mary@m.co'], ['John', 'jb@m.co']]],
    [{ accounts: [['Ann', 'a1@m.co', 'a2@m.co'], ['Ann', 'a3@m.co', 'a4@m.co'], ['Ann', 'a2@m.co', 'a3@m.co']] }, [['Ann', 'a1@m.co', 'a2@m.co', 'a3@m.co', 'a4@m.co']]],
    [{ accounts: [['Zed', 'z@m.co']] }, [['Zed', 'z@m.co']]],
    [{ accounts: [['Dee', 'd1@m.co', 'd2@m.co'], ['Dee', 'd3@m.co'], ['Eli', 'e1@m.co'], ['Dee', 'd3@m.co', 'd2@m.co', 'd0@m.co']] }, [['Dee', 'd0@m.co', 'd1@m.co', 'd2@m.co', 'd3@m.co'], ['Eli', 'e1@m.co']]],
    [{ accounts: [['Kim', 'k1@m.co'], ['Kim', 'k2@m.co']] }, [['Kim', 'k1@m.co'], ['Kim', 'k2@m.co']]],
    [{ accounts: [['Ann', 'a@m.co', 'a@m.co'], ['Ann', 'b@m.co', 'a@m.co']] }, [['Ann', 'a@m.co', 'b@m.co']]],
  ],
  // Slow and independent: keep merging any two accounts that share an email until no pair does.
  brute: d => {
    const list = d.accounts.map(acc => ({ name: acc[0], emails: new Set(acc.slice(1)) }));
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < list.length && !again; i++) for (let j = i + 1; j < list.length && !again; j++) {
        if ([...list[j].emails].some(e => list[i].emails.has(e))) { list[j].emails.forEach(e => list[i].emails.add(e)); list.splice(j, 1); again = true; }
      }
    }
    return list.map(p => [p.name].concat([...p.emails].sort()));
  },
  run(d) {
    const acc = d.accounts, n = acc.length, par = acc.map((_, i) => i), F = [], s = rec(F), owner = [], groups = []; let askedNew = 0, askedOld = 0;
    const find = x => (par[x] === x ? x : (par[x] = find(par[x])));
    const width = Math.max(...acc.map(a => a.length)), seenCell = acc.map(a => a.map(() => false));
    const show = (cur, extra) => [
      G('accounts (row = account number)', acc.map((a, i) => Array.from({ length: width }, (_, k) => ({ v: k < a.length ? a[k] : '', c: k >= a.length ? '' : cur && cur[0] === i && cur[1] === k ? 'on' : k === 0 ? 'sel' : seenCell[i][k] ? 'pre' : '' }))), { rh: acc.map((_, i) => i) }),
      A('parent (index = account)', par.slice(), { cls: i => (par[i] === i ? 'hit' : '') }),
      L('owner: email → first account', owner.map(([e, i]) => `${e} → ${i}`)),
    ].concat(extra ? [L('groups: leader → emails', groups.map(([root, list]) => `${root}: ${list.join(', ')}`))] : []);
    s(4, `Each of the ${plural(n, 'account')} starts as its own group. The owner map is empty. Only a shared email can join two accounts.`, show(null, false), []);
    acc.forEach((a, i) => {
      for (let k = 1; k < a.length; k++) {
        const email = a[k], hit = owner.find(o => o[0] === email), vars = [['i', i], ['email', email]];
        const ask = (hit ? askedOld++ < 4 : askedNew++ < 2) ? { ask: { q: `Account ${i} (${a[0]}) lists ${email}. What does the code do with it?`, right: hit ? (hit[1] === i ? 'Nothing new: this account owns it already' : `Join account ${i} with account ${hit[1]}`) : `Store account ${i} as its owner`, wrong: hit ? [`Store account ${i} as its owner`] : ['Join it with an earlier account'] } } : {};
        seenCell[i][k] = true;
        if (hit) {
          const ri = find(i), ro = find(hit[1]); par[ri] = ro;
          s(7, hit[1] === i ? `${email} is already owned by account ${i} itself. Joining an account with itself changes nothing.`
            : ri === ro ? `${email} is owned by account ${hit[1]}. Accounts ${i} and ${hit[1]} already have the same leader, ${ro}, so nothing changes.`
              : `${email} is owned by account ${hit[1]}, so both accounts are one person. Account ${i} has leader ${ri} and account ${hit[1]} has leader ${ro}: set parent[${ri}] = ${ro}.`, show([i, k], false), vars, ask);
        } else { owner.push([email, i]); s(8, `${email} is new. Store account ${i} as its owner. A later account with this email will be joined to ${i}.`, show([i, k], false), vars, ask); }
      }
    });
    s(11, `All joins are done. Each email is in the map once. Now put every email under the leader of its owner.`, show(null, true), []);
    owner.forEach(([email, i]) => {
      const root = find(i); let g = groups.find(x => x[0] === root);
      if (!g) { g = [root, []]; groups.push(g); }
      g[1].push(email);
      s(15, `${email} is owned by account ${i}, whose leader is ${root}. Add it to the list of leader ${root}.`, show(null, true), [['email', email], ['i', i], ['root', root]]);
    });
    const res = groups.map(([root, list]) => [acc[root][0], ...list.sort()]);
    s(17, `Sort the emails of each leader and put the name in front. ${plural(res.length, 'person', 'people')} remain${res.length === 1 ? 's' : ''}: ${res.map(r => r[0]).join(', ')}.`, show(null, true), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 261,
  ask: 'A graph has n nodes, numbered from 0, and a list of undirected edges. Decide whether the graph is a tree: all nodes are joined, and there is no cycle.',
  signals: ['The question is whether a set of edges forms a tree.', 'Two things must hold at once: everything is joined, and nothing loops.'],
  hints: ['How many edges does a tree with n nodes have? Count them in a few small trees.', 'It always has n − 1 edges. A joined graph with exactly that many edges has no edge to spare for a cycle.', 'First return false if the number of edges is not n − 1. Then run a BFS from node 0 and count the nodes it reaches. The answer is whether it reached all n.'],
  idea: 'Joining n nodes needs at least n − 1 edges, and each one must bring in a new node. So a joined graph with exactly n − 1 edges has none left to close a cycle. Two cheap checks replace the search for a cycle.',
  steps: ['If the number of edges is not n − 1, return false.', 'Build a list of neighbours for every node.', 'Start a BFS at node 0 and mark it as seen.', 'For each node taken from the queue, mark and push every neighbour not seen yet, and count it.', 'Return true when the count equals n.'],
  cx: 'O(n) time and space, because the walk runs only when there are n − 1 edges.',
  traps: ['Checking only the number of edges. A triangle plus a lonely node has n − 1 edges and is not a tree.', 'Checking only that everything is joined. A joined graph can still hold a cycle.', 'Looking for a cycle with DFS and treating the edge back to the parent as a cycle. With the two checks you never need that.'],
  follow: 'It is a premium problem; the real signature is the same. Union-find also works: an edge whose two ends already share a leader closes a cycle, and at the end one group must remain. A third check, colouring with two colours, tests a different thing (785).',
  fn: 'validTree',
  code: [
    'function validTree(n, edges) {',
    '  if (edges.length !== n - 1) return false;      // a tree has exactly n - 1 edges',
    '  const adj = Array.from({ length: n }, () => []);',
    '  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }',
    '  const seen = new Array(n).fill(false);',
    '  const queue = [0];',
    '  seen[0] = true;',
    '  let reached = 1;',
    '  for (let head = 0; head < queue.length; head++) {',
    '    const u = queue[head];',
    '    for (const v of adj[u]) {',
    '      if (seen[v]) continue;',
    '      seen[v] = true;',
    '      reached++;',
    '      queue.push(v);',
    '    }',
    '  }',
    '  return reached === n;                          // joined, with n - 1 edges: a tree',
    '}',
  ],
  call: (f, d) => f(d.n, d.edges),
  presets: [{ n: 5, edges: [[0, 1], [0, 2], [0, 3], [1, 4]] }, { n: 5, edges: [[0, 1], [1, 2], [2, 0], [3, 4]] }, { n: 5, edges: [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]] }],
  gen: () => {
    const n = 1 + Math.floor(Math.random() * 6), edges = [], has = (a, b) => edges.some(e => isEdge(e, a, b));
    for (let i = 1; i < n; i++) edges.push([Math.floor(Math.random() * i), i]);          // a random tree
    const add = () => { for (let t = 0; t < 20; t++) { const a = Math.floor(Math.random() * n), b = Math.floor(Math.random() * n); if (a !== b && !has(a, b)) { edges.push([a, b]); return; } } };
    const kind = Math.floor(Math.random() * 4);
    if (kind === 1 && n > 2) add();                                                       // one edge too many
    if (kind === 2 && n > 1) edges.splice(Math.floor(Math.random() * edges.length), 1);  // one edge missing
    if (kind === 3 && n > 3) { edges.splice(Math.floor(Math.random() * edges.length), 1); add(); }   // n - 1 edges, maybe a cycle
    return { n, edges: edges.sort(() => Math.random() - 0.5) };
  },
  tests: [
    [{ n: 5, edges: [[0, 1], [0, 2], [0, 3], [1, 4]] }, true],
    [{ n: 5, edges: [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]] }, false],
    [{ n: 1, edges: [] }, true],
    [{ n: 2, edges: [] }, false],
    [{ n: 4, edges: [[0, 1], [2, 3]] }, false],
    [{ n: 5, edges: [[0, 1], [1, 2], [2, 0], [3, 4]] }, false],
    [{ n: 4, edges: [[1, 2], [2, 3], [3, 1]] }, false],
    [{ n: 4, edges: [[3, 2], [2, 1], [1, 0]] }, true],
  ],
  // Slow and independent: keep cutting off a node that has exactly one edge. Only a tree shrinks to a single node.
  brute: d => {
    const alive = new Set(Array.from({ length: d.n }, (_, i) => i)); let edges = d.edges.map(e => e.slice());
    for (;;) {
      const leaf = [...alive].find(u => edges.filter(e => e[0] === u || e[1] === u).length === 1);
      if (leaf === undefined) break;
      alive.delete(leaf); edges = edges.filter(e => e[0] !== leaf && e[1] !== leaf);
    }
    return alive.size === 1 && edges.length === 0;
  },
  run(d) {
    const n = d.n, E = d.edges, F = [], s = rec(F), pos = circ(n), seen = new Array(n).fill(false), queue = [], tree = []; let reached = 0, head = 0;
    const show = (u, ev, bad) => [
      GR('graph (label = seen by the walk)', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: i === u ? 'on' : seen[i] ? 'pre' : '', lab: seen[i] ? 'seen' : '' })), E.map(([a, b]) => ({ a, b, c: isEdge(ev, a, b) ? (bad ? 'bad' : 'on') : tree.some(t => isEdge(t, a, b)) ? 'pre' : '' }))),
      L('queue (nodes still to handle)', queue.slice(head), 'queue'),
    ];
    const ok = E.length === n - 1;
    s(2, ok ? `${plural(n, 'node')} and ${plural(E.length, 'edge')}: exactly n − 1. The count fits a tree. Now check that every node is joined.`
      : `${plural(n, 'node')} but ${plural(E.length, 'edge')}. A tree needs exactly ${n - 1}. ${E.length > n - 1 ? 'Too many edges: there must be a cycle.' : 'Too few edges: some node is cut off.'} Return false.`,
    show(-1, null, false), [['n', n], ['edges', E.length]], Object.assign({ ask: { q: `The graph has ${plural(n, 'node')} and ${plural(E.length, 'edge')}. Can it still be a tree?`, right: ok ? 'Yes, if all nodes are joined' : E.length > n - 1 ? 'No: too many edges' : 'No: too few edges', wrong: ok ? ['No: too many edges', 'No: too few edges'] : ['Yes, if all nodes are joined', E.length > n - 1 ? 'No: too few edges' : 'No: too many edges'] } }, ok ? {} : { end: true }));
    if (!ok) { F.res = false; return F; }
    const adj = Array.from({ length: n }, () => []); for (const [a, b] of E) { adj[a].push(b); adj[b].push(a); }
    s(4, `Each edge is stored at both of its ends. Node 0 has ${adj[0].length ? 'neighbours ' + adj[0].join(', ') : 'no neighbours'}.`, show(-1, null, false), []);
    queue.push(0); seen[0] = true; reached = 1;
    s(8, 'Start the walk at node 0. It is seen, so reached = 1.', show(0, null, false), [['reached', reached]]);
    for (; head < queue.length; head++) {
      const u = queue[head];
      s(10, `Take node ${u} from the front of the queue. It has ${plural(adj[u].length, 'neighbour')}${adj[u].length ? ': ' + adj[u].join(', ') : ''}.`, show(u, null, false), [['u', u], ['reached', reached]]);
      for (const v of adj[u]) {
        if (seen[v]) { s(12, `Neighbour ${v} of node ${u} is already seen. Skip it, so no node is counted twice.`, show(u, [u, v], false), [['u', u], ['v', v], ['reached', reached]]); continue; }
        seen[v] = true; reached++; queue.push(v); tree.push([u, v]);
        s(15, `Neighbour ${v} of node ${u} is new. Mark it, count it and push it. reached = ${reached}.`, show(u, [u, v], false), [['u', u], ['v', v], ['reached', reached]]);
      }
    }
    const res = reached === n;
    s(18, res ? `The walk reached all ${plural(n, 'node')}. The graph is joined and has n − 1 edges, so it is a tree. Return true.`
      : `The walk reached ${reached} of ${n} nodes. Some nodes are cut off. With n − 1 edges, that also means some part of the graph holds a cycle. Return false.`,
    show(-1, null, false), [['reached', reached], ['n', n]], { end: true, ask: { q: `The walk reached ${reached} of ${plural(n, 'node')}, and there are ${plural(E.length, 'edge')}. Is it a tree?`, right: res ? 'Yes' : 'No: not all nodes are joined', wrong: res ? ['No: not all nodes are joined', 'No: there is a cycle'] : ['Yes'] } });
    F.res = res; return F;
  },
});
})();
