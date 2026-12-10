// Graphs, part 5: copying a graph, using every edge once, a minimum spanning tree, ratios as weights,
// and two plain walks over neighbour lists.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/graph-5.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list, spare) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : [spare]; };
// n places on a circle, the first one at the top. cx, rx let two circles share one panel.
const ring = (n, cx = 0.5, rx = 0.44) => Array.from({ length: n }, (_, i) => (n === 1 ? { x: cx, y: 0.45 } : { x: cx + rx * Math.cos(2 * Math.PI * i / n - Math.PI / 2), y: 0.45 + 0.42 * Math.sin(2 * Math.PI * i / n - Math.PI / 2) }));
const fmt = v => (v === Infinity ? '∞' : String(Math.round(v * 1000) / 1000));

DSA.problem({
  num: 133,
  ask: 'You get one node of a connected graph. Each node has a value and a list of neighbours. Build a full copy of the graph out of new nodes, and return the copy of the given node.',
  signals: ['A structure whose nodes point at each other must be copied node by node.', 'The graph has cycles, so the same node is reached more than once.'],
  hints: ['A graph can lead back to a node you already copied. What goes wrong if you make a new copy every time you arrive?', 'Remember, for every original node, which new node is its copy. Look there first each time you reach a node.', 'Keep a map from original to copy. For a new node, create the copy, store it at once, then fill its list by copying each neighbour the same way.'],
  idea: 'The map holds exactly one copy for each original node, so every link in the copy can point at the right new node. The copy is stored before its neighbours are visited. So a cycle that leads back finds it in the map and stops.',
  steps: ['Make an empty map from original node to copy.', 'To copy a node: if it is in the map, return the stored copy.', 'Otherwise create a new node with the same value and put it in the map.', 'For each neighbour of the original, copy it the same way and add the result to the new list.', 'Return the copy of the start node.'],
  cx: 'O(nodes + edges) time. O(nodes) extra space for the map and the recursion.',
  traps: ['Storing the copy in the map after the loop over the neighbours. A cycle then never ends.', 'Putting the original neighbours into the new list. The copy must not share any node with the original.', 'Forgetting the empty graph: the given node can be null.'],
  follow: 'On LeetCode the input is a Node with val and neighbors, and you return a Node. Here the test builds the nodes from lists. They may ask for BFS: same map, with a queue in place of the recursion.',
  fn: 'cloneGraph',
  code: [
    'function cloneGraph(node) {',
    '  const copies = new Map();                    // original node -> its copy',
    '  const copy = orig => {',
    '    if (copies.has(orig)) return copies.get(orig);     // seen before: reuse the copy',
    '    const c = { val: orig.val, neighbors: [] };',
    '    copies.set(orig, c);                       // store it before the neighbours',
    '    for (const nb of orig.neighbors) c.neighbors.push(copy(nb));',
    '    return c;',
    '  };',
    '  return node ? copy(node) : null;',
    '}',
  ],
  // adj[i] lists the neighbours of node i + 1. The test builds real nodes, copies them, and reads the copy back.
  call: (f, d) => {
    const nodes = d.adj.map((_, i) => ({ val: i + 1, neighbors: [] }));
    d.adj.forEach((list, i) => { nodes[i].neighbors = list.map(v => nodes[v - 1]); });
    const root = f(nodes[0] || null);
    if (!root) return [];
    const out = [], seen = new Set([root]), q = [root];
    while (q.length) {
      const c = q.shift();
      if (nodes.includes(c)) return 'the copy shares a node with the original';
      out[c.val - 1] = c.neighbors.map(x => x.val);
      for (const x of c.neighbors) if (!seen.has(x)) { seen.add(x); q.push(x); }
    }
    return seen.size === nodes.length ? out : 'the copy has the wrong number of nodes';
  },
  presets: [{ adj: [[2, 4], [1, 3], [2, 4], [1, 3]] }, { adj: [[2, 3], [1, 3], [1, 2, 4], [3]] }, { adj: [[2], [1]] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 5), adj = Array.from({ length: n }, () => []); const join = (a, b) => { if (a !== b && !adj[a - 1].includes(b)) { adj[a - 1].push(b); adj[b - 1].push(a); } }; for (let v = 2; v <= n; v++) join(v, 1 + Math.floor(Math.random() * (v - 1))); for (let k = Math.floor(Math.random() * 3); k > 0; k--) join(1 + Math.floor(Math.random() * n), 1 + Math.floor(Math.random() * n)); return { adj }; },
  tests: [[{ adj: [[2, 4], [1, 3], [2, 4], [1, 3]] }, [[2, 4], [1, 3], [2, 4], [1, 3]]], [{ adj: [[]] }, [[]]], [{ adj: [] }, []], [{ adj: [[2], [1]] }, [[2], [1]]], [{ adj: [[3, 2], [1, 3], [2, 1]] }, [[3, 2], [1, 3], [2, 1]]]],
  // A correct copy reads back as the same lists. The real check is in call: new nodes only, and the right count.
  brute: d => JSON.parse(JSON.stringify(d.adj)),
  run(d) {
    const adj = d.adj, n = adj.length, F = [], s = rec(F), made = [], lists = adj.map(() => []), links = [], stack = [], cp = v => v + '′';
    const pa = ring(n, 0.22, 0.2), pb = ring(n, 0.78, 0.2); let cur = 0, hot = null, asks = 0;
    const show = () => [
      GR('left: original, right: copy (an arrow a′ → b′ means b′ is in the list of a′)',
        pa.map((p, i) => ({ id: 'o' + (i + 1), v: i + 1, x: p.x, y: p.y, c: i + 1 === cur ? 'on' : made[i + 1] ? 'pre' : '' })).concat(pb.map((p, i) => ({ id: 'c' + (i + 1), v: cp(i + 1), x: p.x, y: p.y, c: i + 1 === cur ? 'on' : 'hit' })).filter((_, i) => made[i + 1])),
        adj.flatMap((list, i) => list.filter(v => v > i + 1).map(v => ({ a: 'o' + (i + 1), b: 'o' + v, c: hot && ((hot[0] === i + 1 && hot[1] === v) || (hot[1] === i + 1 && hot[0] === v)) ? 'on' : '' }))).concat(links.map(([a, b]) => ({ a: 'c' + a, b: 'c' + b, dir: true, c: hot && hot[0] === a && hot[1] === b ? 'on' : '' })))),
      L('map: original → copy', adj.map((_, i) => i + 1).filter(v => made[v]).map(v => `${v} → ${cp(v)}`)),
      L('calls that are still running', stack.map(v => `copy ${v}`), 'stack'),
    ];
    if (!n) { s(10, 'The given node is null: the graph is empty. Return null.', [L('graph', [])], [], { end: true }); F.res = []; return F; }
    s(2, 'The map is empty. It will hold one copy for each original node.', show(), [['copies', 0]]);
    const copy = (u, from) => {
      const ask = from && asks < 5 ? { ask: { q: `${cp(from)} needs the copy of its neighbour ${u}. Is node ${u} in the map?`, right: made[u] ? 'Yes: reuse the stored copy' : 'No: make a new copy and store it', wrong: [made[u] ? 'No: make a new copy and store it' : 'Yes: reuse the stored copy'] } } : {};
      if (from) asks++;
      cur = u; hot = from ? [from, u] : null;
      if (made[u]) { s(4, `Node ${u} is already in the map. Return its copy ${cp(u)}. No second copy is made, and the walk does not go round again.`, show(), [['orig', u]], ask); return; }
      made[u] = true; stack.push(u);
      s(6, `Node ${u} is new. Make ${cp(u)} with an empty list and store it in the map now, before any neighbour is visited.`, show(), [['orig', u], ['c', cp(u)]], ask);
      for (const nb of adj[u - 1]) {
        copy(nb, u);
        cur = u; hot = [u, nb]; links.push([u, nb]); lists[u - 1].push(nb);
        s(7, `The copy of neighbour ${nb} is ${cp(nb)}. Add it to the list of ${cp(u)}: [${lists[u - 1].map(cp).join(', ')}].`, show(), [['orig', u], ['nb', nb]]);
      }
      hot = null; cur = u;
      s(8, adj[u - 1].length ? `Every neighbour of node ${u} is copied. Return ${cp(u)}.` : `Node ${u} has no neighbours. Return ${cp(u)}.`, show(), [['orig', u], ['c', cp(u)]]);
      stack.pop();
    };
    copy(1, 0);
    cur = 0;
    s(10, `Return ${cp(1)}. The copy has ${plural(n, 'new node')} and the same links as the original.`, show(), [['copies', n]], { end: true });
    F.res = lists; return F;
  },
});

DSA.problem({
  num: 332,
  ask: 'You get a list of plane tickets, each from one airport to another. Build one trip that starts at JFK and uses every ticket exactly once. If several trips work, return the one that comes first in alphabetical order.',
  signals: ['Every ticket, which is an edge, must be used exactly once in one route.', 'The answer is a walk through the whole graph, and the order of choices matters.'],
  hints: ['Always flying to the smallest airport can end at a dead end while tickets are still unused. Try JFK→KUL, JFK→NRT, NRT→JFK.', 'A dead end is not a mistake. The airport where you get stuck is the last stop of the trip. Could you build the trip from its end?', 'Sort the targets of each airport. Walk with DFS and remove each ticket as you use it. Write an airport only when it has no tickets left. Reverse the list at the end.'],
  idea: 'An airport is written only when all its tickets are used, so nothing can come after it except what is already written. The first airport written is the true last stop. Taking the smallest ticket first puts the smallest names as early as possible in the reversed route.',
  steps: ['Build a list of targets for each airport.', 'Sort each list in reverse order, so the smallest name is at the end and pop removes it.', 'Visit JFK. While the airport has a ticket left, pop the smallest and visit its target.', 'When no ticket is left, add the airport to the route.', 'Reverse the route and return it.'],
  cx: 'O(E log E) time for the sorting, O(E) space. E is the number of tickets.',
  traps: ['Writing an airport when you arrive. A dead-end branch then lands in the middle of the trip.', 'Marking airports as visited. An airport can be visited many times; it is the ticket that is used once.', 'Using shift on a sorted list. It costs O(n) each time. Sort backwards and use pop.'],
  follow: 'The method has a name, Hierholzer’s algorithm for an Eulerian path. With very many tickets the recursion can be too deep. Then use your own stack: push the next target, or pop into the route when stuck.',
  fn: 'findItinerary',
  code: [
    'function findItinerary(tickets) {',
    '  const adj = new Map();',
    '  for (const [from, to] of tickets) {',
    '    if (!adj.has(from)) adj.set(from, []);',
    '    adj.get(from).push(to);',
    '  }',
    '  for (const list of adj.values()) list.sort().reverse();   // smallest name is last',
    '  const route = [];',
    '  const visit = airport => {',
    '    const next = adj.get(airport) || [];',
    '    while (next.length) visit(next.pop());      // use the smallest ticket left',
    '    route.push(airport);                        // no ticket left: write it',
    '  };',
    "  visit('JFK');",
    '  return route.reverse();',
    '}',
  ],
  call: (f, d) => f(d.tickets),
  presets: [{ tickets: [['JFK', 'KUL'], ['JFK', 'NRT'], ['NRT', 'JFK']] }, { tickets: [['JFK', 'SFO'], ['JFK', 'ATL'], ['SFO', 'ATL'], ['ATL', 'JFK'], ['ATL', 'SFO']] }, { tickets: [['MUC', 'LHR'], ['JFK', 'MUC'], ['SFO', 'SJC'], ['LHR', 'SFO']] }],
  gen: () => { const ap = ['JFK', 'ATL', 'SFO', 'LAX'].slice(0, 2 + Math.floor(Math.random() * 3)), tickets = []; let at = 'JFK'; for (let k = 1 + Math.floor(Math.random() * 6); k > 0; k--) { const to = pick(ap.filter(x => x !== at)); tickets.push([at, to]); at = to; } for (let i = tickets.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tickets[i], tickets[j]] = [tickets[j], tickets[i]]; } return { tickets }; },
  tests: [[{ tickets: [['MUC', 'LHR'], ['JFK', 'MUC'], ['SFO', 'SJC'], ['LHR', 'SFO']] }, ['JFK', 'MUC', 'LHR', 'SFO', 'SJC']], [{ tickets: [['JFK', 'SFO'], ['JFK', 'ATL'], ['SFO', 'ATL'], ['ATL', 'JFK'], ['ATL', 'SFO']] }, ['JFK', 'ATL', 'JFK', 'SFO', 'ATL', 'SFO']], [{ tickets: [['JFK', 'KUL'], ['JFK', 'NRT'], ['NRT', 'JFK']] }, ['JFK', 'NRT', 'JFK', 'KUL']], [{ tickets: [['JFK', 'AAA']] }, ['JFK', 'AAA']], [{ tickets: [['JFK', 'ATL'], ['ATL', 'JFK'], ['JFK', 'ATL']] }, ['JFK', 'ATL', 'JFK', 'ATL']]],
  // Independent: try the tickets in alphabetical order and go back on a dead end. The first full trip is the smallest.
  brute: d => {
    const t = d.tickets, order = t.map((_, i) => i).sort((i, j) => (t[i][1] < t[j][1] ? -1 : t[i][1] > t[j][1] ? 1 : 0)), used = new Set(), path = ['JFK'];
    const go = () => {
      if (path.length === t.length + 1) return true;
      for (const i of order) {
        if (used.has(i) || t[i][0] !== path[path.length - 1]) continue;
        used.add(i); path.push(t[i][1]);
        if (go()) return true;
        used.delete(i); path.pop();
      }
      return false;
    };
    go(); return path;
  },
  run(d) {
    const t = d.tickets, F = [], s = rec(F), adj = {}, route = [], stack = [], used = t.map(() => false);
    const names = ['JFK'].concat([...new Set(t.flat())].filter(x => x !== 'JFK').sort()), pos = ring(names.length); let hot = -1, asks = 0, wrote = false;
    const show = () => [
      GR('tickets (grey = used)', names.map((v, i) => ({ id: v, v, x: pos[i].x, y: pos[i].y, c: v === stack[stack.length - 1] ? 'on' : route.includes(v) ? 'pre' : '' })), t.map(([a, b], i) => ({ a, b, dir: true, c: i === hot ? 'on' : used[i] ? 'pre' : '' }))),
      L('tickets left from each airport (the last name is used first)', names.filter(v => adj[v] && adj[v].length).map(v => `${v}: ${adj[v].join(', ')}`)),
      L('airports we are still inside', stack, 'stack'),
      L('route (written backwards)', route),
    ];
    for (const [from, to] of t) { if (!adj[from]) adj[from] = []; adj[from].push(to); }
    s(5, `Each airport gets the list of places its tickets go to. There ${t.length === 1 ? 'is 1 ticket' : 'are ' + t.length + ' tickets'}.`, show(), [['tickets', t.length]]);
    for (const v of Object.keys(adj)) adj[v].sort().reverse();
    s(7, 'Each list is sorted backwards. The smallest name is now last, so pop takes it in one step.', show(), []);
    s(8, 'route is empty. The walk starts at JFK.', show(), []);
    const visit = a => {
      stack.push(a);
      const next = adj[a] || [];
      while (next.length) {
        const options = [...new Set(next)], to = next.pop();
        hot = t.findIndex(([x, y], i) => !used[i] && x === a && y === to); used[hot] = true;
        const ask = options.length > 1 && asks < 3 ? { ask: { q: `At ${a}. Tickets left go to ${options.slice().sort().join(' and ')}. Which ticket is used now?`, right: `The one to ${to}`, wrong: options.filter(x => x !== to).slice(0, 2).map(x => `The one to ${x}`) } } : {};
        if (ask.ask) asks++;
        s(11, `At ${a}: the smallest ticket left goes to ${to}. Remove it and fly to ${to}.`, show(), [['airport', a], ['to', to]], ask);
        hot = -1;
        visit(to);
      }
      route.push(a);
      const back = stack.length > 1 ? stack[stack.length - 2] : '';
      const ask2 = !wrote ? { ask: { q: `${a} has no ticket left. What happens now?`, right: `Write ${a} into route`, wrong: ['Stop: the trip is finished', 'Go back without writing anything'] } } : {};
      wrote = true;
      s(12, `${a} has no ticket left, so it is written into route. ${route.length === 1 ? 'The first name written is the last stop of the trip.' : back ? 'Then go back to ' + back + '.' : 'JFK is written last, and it is the start.'}`, show(), [['airport', a]], ask2);
      stack.pop();
    };
    visit('JFK');
    const res = route.slice().reverse();
    s(15, `Reverse route to get the trip: ${res.join(' → ')}.`, [show()[0], L('answer', res)], [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 1584,
  ask: 'You get points on a grid. Linking two points costs the distance between them along the grid lines: the difference in x plus the difference in y. Return the smallest total cost that connects all points.',
  signals: ['Everything must be connected and the total cost must be as small as possible.', 'Every pair of points can be linked, so the graph is dense. A plain array is enough.'],
  hints: ['To connect n points you need n − 1 links and no cycle. Which link is surely safe to take first?', 'Grow one tree from any point. The cheapest link from the tree to a point outside is always part of some best answer.', 'Keep for each point its cheapest link to the tree. Each round, take the outside point with the smallest value, add that cost, then update the others with their distance to the new point.'],
  idea: 'Some link must join the tree to the points outside it. If a best answer used a dearer link across that gap, swapping in the cheapest one would not cost more. So taking the cheapest link out of the tree is always safe.',
  steps: ['Set dist to infinity for every point, and dist[0] = 0 so point 0 is taken first.', 'Each round, pick the point outside the tree with the smallest dist.', 'Put it in the tree and add its dist to the total.', 'For every point still outside, compute its distance to the new point. Keep it if it is smaller than its dist.', 'After n rounds, return the total.'],
  cx: 'O(n²) time, O(n) space. With n² possible links, a heap would not be faster.',
  traps: ['Leaving out the inTree check. A point that is already in the tree can then be picked again, and its link is paid twice.', 'Storing the distance from the start point, as in Dijkstra. Here dist is the distance to the nearest point of the tree.', 'Building and sorting all n² edges when the array version needs no edge list.'],
  follow: 'This is Prim’s algorithm. They may ask for Kruskal: sort all edges, add an edge when union-find says its ends are not joined yet. That is O(n² log n) here, and better for graphs with few edges.',
  fn: 'minCostConnectPoints',
  code: [
    'function minCostConnectPoints(points) {',
    '  const n = points.length;',
    '  const cost = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);',
    '  const dist = new Array(n).fill(Infinity);     // cheapest link from each point to the tree',
    '  const inTree = new Array(n).fill(false);',
    '  dist[0] = 0;',
    '  let total = 0;',
    '  for (let round = 0; round < n; round++) {',
    '    let u = -1;',
    '    for (let i = 0; i < n; i++)',
    '      if (!inTree[i] && (u === -1 || dist[i] < dist[u])) u = i;   // nearest outside point',
    '    inTree[u] = true;',
    '    total += dist[u];',
    '    for (let v = 0; v < n; v++) {',
    '      if (inTree[v]) continue;',
    '      const d = cost(points[u], points[v]);',
    '      if (d < dist[v]) dist[v] = d;             // u is a cheaper link for v',
    '    }',
    '  }',
    '  return total;',
    '}',
  ],
  call: (f, d) => f(d.points),
  presets: [{ points: [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]] }, { points: [[3, 12], [-2, 5], [-4, 1]] }, { points: [[0, 0], [1, 1], [1, 0], [0, 1]] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 6), seen = new Set(), points = []; while (points.length < n) { const p = [Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)]; if (!seen.has(p.join())) { seen.add(p.join()); points.push(p); } } return { points }; },
  tests: [[{ points: [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]] }, 20], [{ points: [[3, 12], [-2, 5], [-4, 1]] }, 18], [{ points: [[0, 0]] }, 0], [{ points: [[0, 0], [1, 1], [1, 0], [-1, 1]] }, 4], [{ points: [[2, 3], [5, 3]] }, 3]],
  // Slow and independent: try every set of n − 1 links, keep the cheapest set that joins all points.
  brute: d => {
    const p = d.points, n = p.length, e = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j, Math.abs(p[i][0] - p[j][0]) + Math.abs(p[i][1] - p[j][1])]);
    let best = n <= 1 ? 0 : Infinity;
    for (let mask = 1; mask < (1 << e.length) && n > 1; mask++) {
      const g = p.map((_, i) => i), root = x => (g[x] === x ? x : root(g[x])); let cnt = 0, sum = 0, groups = n;
      for (let k = 0; k < e.length; k++) if (mask >> k & 1) { cnt++; sum += e[k][2]; const a = root(e[k][0]), b = root(e[k][1]); if (a !== b) { g[a] = b; groups--; } }
      if (cnt === n - 1 && groups === 1 && sum < best) best = sum;
    }
    return best;
  },
  run(d) {
    const p = d.points, n = p.length, F = [], s = rec(F), dist = new Array(n).fill(Infinity), inTree = new Array(n).fill(false), via = new Array(n).fill(-1);
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), sx = Math.max(...xs) - x0, sy = Math.max(...ys) - y0;
    const cost = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
    let total = 0, u = -1, look = -1;
    dist[0] = 0;
    const show = () => [
      GR('points (lines = links of the tree, number on a line = its cost)', p.map((q, i) => ({ id: i, v: i, x: sx ? (q[0] - x0) / sx : 0.5, y: sy ? 0.9 - 0.9 * (q[1] - y0) / sy : 0.45, c: i === u ? 'on' : i === look ? 'sel' : inTree[i] ? 'hit' : '', lab: inTree[i] ? `(${q[0]}, ${q[1]})` : `d=${fmt(dist[i])}` })),
        p.map((_, i) => i).filter(i => inTree[i] && via[i] !== -1).map(i => ({ a: via[i], b: i, w: dist[i], c: '' })).concat(look !== -1 ? [{ a: u, b: look, w: cost(p[u], p[look]), c: 'on' }] : [])),
      A('dist: cheapest link to the tree (index = point)', dist.map(fmt), { cls: i => (i === u ? 'on' : i === look ? 'sel' : inTree[i] ? 'pre' : ''), ptrs: u !== -1 ? [{ n: 'u', i: u, c: 'p1' }].concat(look !== -1 ? [{ n: 'v', i: look, c: 'p2' }] : []) : [] }),
    ];
    s(6, `No point is in the tree yet. dist[0] = 0, so point 0 is taken first. Every other point is at ∞: no known link.`, show(), [['n', n]]);
    for (let round = 0; round < n; round++) {
      u = -1;
      for (let i = 0; i < n; i++) if (!inTree[i] && (u === -1 || dist[i] < dist[u])) u = i;
      const outside = p.map((_, i) => i).filter(i => !inTree[i]), worse = outside.filter(i => dist[i] > dist[u]), tie = outside.find(i => i !== u && dist[i] === dist[u]);
      const ask = round > 0 && worse.length ? { ask: { q: `Points outside the tree and their dist: ${outside.map(i => `${i}: ${fmt(dist[i])}`).join(', ')}. Which point joins the tree now?`, right: `Point ${u}`, wrong: worse.slice(0, 2).map(i => `Point ${i}`) } } : {};
      s(11, round === 0 ? 'Round 1: point 0 has dist 0, the smallest. It starts the tree.' : `Round ${round + 1}: among the points outside the tree, point ${u} has the smallest dist, ${dist[u]}.${tie === undefined ? '' : ` Point ${tie} has the same dist. The scan keeps the first one it finds.`}`, show(), [['round', round], ['u', u], ['total', total]], ask);
      inTree[u] = true; total += dist[u];
      s(13, round === 0 ? 'Point 0 is in the tree. It needs no link, so total stays 0.' : `Point ${u} joins the tree through point ${via[u]}. That link costs ${dist[u]}, so total = ${total}.`, show(), [['u', u], ['total', total]]);
      for (let v = 0; v < n; v++) {
        if (inTree[v]) continue;
        const c = cost(p[u], p[v]); look = v;
        if (c < dist[v]) { const old = dist[v]; dist[v] = c; via[v] = u; s(17, `Point ${u} to point ${v} costs ${c}. That is less than ${fmt(old)}, so dist[${v}] = ${c}.`, show(), [['u', u], ['v', v], ['d', c], ['total', total]]); }
        else s(17, `Point ${u} to point ${v} costs ${c}. That is not less than ${dist[v]}, so point ${v} keeps its link through point ${via[v]}.`, show(), [['u', u], ['v', v], ['d', c], ['total', total]]);
        look = -1;
      }
    }
    u = -1;
    s(20, n === 1 ? 'One point needs no link. The answer is 0.' : `All ${n} points are in the tree, joined by ${n - 1} links. The smallest total cost is ${total}.`, show(), [['total', total]], { end: true });
    F.res = total; return F;
  },
});

DSA.problem({
  num: 399,
  ask: 'You get equations such as a / b = 2 and a list of queries such as a / c. Return the value of each query, or −1 if the equations cannot tell. A name that appears in no equation always gives −1.',
  signals: ['Known ratios between pairs, and new pairs to answer.', 'Ratios chain: a / b times b / c gives a / c. That is a path in a graph.'],
  hints: ['If a / b = 2 and b / c = 3, how do you get a / c? What does the same step look like with a longer chain?', 'Draw each name as a node and each equation as an edge with its value. Add the opposite edge with 1 divided by the value. A query is then a question about a path.', 'For each query, run a DFS from the first name to the second. Multiply the edge values on the way back. Return −1 if a name is unknown or no path exists.'],
  idea: 'Along a path a → b → c the middle names cancel: a / b times b / c is a / c. So the product of the weights on any path from x to y is x / y. If no path joins them, the equations say nothing about that pair.',
  steps: ['For each equation a / b = v, add the edge a → b with weight v and the edge b → a with weight 1 / v.', 'For a query, return −1 if either name is not in the graph.', 'DFS from the first name. If the current name is the target, return 1.', 'Otherwise mark it as seen and try each unseen neighbour.', 'If a neighbour finds the target, return the edge weight times its result. If none does, return −1.'],
  cx: 'O(E) time to build. Each query costs O(V + E) for one DFS. O(V + E) space.',
  traps: ['Answering 1 for x / x when x never appeared. The answer must be −1.', 'Adding only one direction. The query b / a then finds no path.', 'Sharing one seen set between queries. Each query needs a fresh one.'],
  follow: 'With very many queries, use a weighted union-find: each name stores its ratio to its root, and a query divides two stored ratios. Each query is then close to O(1).',
  fn: 'calcEquation',
  code: [
    'function calcEquation(equations, values, queries) {',
    '  const adj = new Map();',
    '  const link = (a, b, w) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push([b, w]); };',
    '  equations.forEach(([a, b], i) => { link(a, b, values[i]); link(b, a, 1 / values[i]); });',
    '  const dfs = (cur, target, seen) => {          // returns cur / target, or -1',
    '    if (cur === target) return 1;',
    '    seen.add(cur);',
    '    for (const [next, w] of adj.get(cur)) {',
    '      if (seen.has(next)) continue;',
    '      const rest = dfs(next, target, seen);     // next / target',
    '      if (rest !== -1) return w * rest;         // (cur / next) × (next / target)',
    '    }',
    '    return -1;',
    '  };',
    '  return queries.map(([a, b]) => (adj.has(a) && adj.has(b) ? dfs(a, b, new Set()) : -1));',
    '}',
  ],
  call: (f, d) => f(d.equations, d.values, d.queries),
  same: (got, want) => Array.isArray(got) && Array.isArray(want) && got.length === want.length && got.every((x, i) => typeof x === 'number' && Math.abs(x - want[i]) < 1e-6),
  presets: [{ equations: [['a', 'b'], ['b', 'c']], values: [2, 3], queries: [['a', 'c'], ['c', 'a'], ['a', 'e'], ['x', 'x']] }, { equations: [['a', 'b'], ['c', 'd']], values: [4, 0.5], queries: [['b', 'a'], ['a', 'd'], ['d', 'd']] }, { equations: [['a', 'b'], ['a', 'c'], ['c', 'd']], values: [2, 6, 0.5], queries: [['b', 'd'], ['d', 'a']] }],
  gen: () => { const names = ['a', 'b', 'c', 'd', 'e'].slice(0, 2 + Math.floor(Math.random() * 4)), val = {}; names.forEach(v => { val[v] = pick([1, 2, 3, 4, 5, 6, 8]); }); const equations = [], values = []; for (let k = 1 + Math.floor(Math.random() * 4); k > 0; k--) { const a = pick(names), b = pick(names.filter(v => v !== a)); equations.push([a, b]); values.push(val[a] / val[b]); } const all = names.concat(['x']), queries = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => [pick(all), pick(all)]); return { equations, values, queries }; },
  tests: [[{ equations: [['a', 'b'], ['b', 'c']], values: [2, 3], queries: [['a', 'c'], ['b', 'a'], ['a', 'e'], ['a', 'a'], ['x', 'x']] }, [6, 0.5, -1, 1, -1]], [{ equations: [['a', 'b'], ['b', 'c'], ['bc', 'cd']], values: [1.5, 2.5, 5], queries: [['a', 'c'], ['c', 'b'], ['bc', 'cd'], ['cd', 'bc']] }, [3.75, 0.4, 5, 0.2]], [{ equations: [['a', 'b']], values: [0.5], queries: [['a', 'b']] }, [0.5]], [{ equations: [['a', 'b'], ['c', 'd']], values: [2, 3], queries: [['a', 'd'], ['d', 'c'], ['x', 'y']] }, [-1, 1 / 3, -1]]],
  // Independent: a table of every known ratio, filled through each middle name in turn. No search.
  brute: d => {
    const names = [...new Set(d.equations.flat())], id = {}, n = names.length, r = names.map(() => names.map(() => 0));
    names.forEach((v, i) => { id[v] = i; r[i][i] = 1; });
    d.equations.forEach(([a, b], i) => { r[id[a]][id[b]] = d.values[i]; r[id[b]][id[a]] = 1 / d.values[i]; });
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!r[i][j] && r[i][k] && r[k][j]) r[i][j] = r[i][k] * r[k][j];
    return d.queries.map(([a, b]) => (a in id && b in id && r[id[a]][id[b]] ? r[id[a]][id[b]] : -1));
  },
  run(d) {
    const eq = d.equations, F = [], s = rec(F), adj = {}, names = [...new Set(eq.flat())], pos = ring(names.length), res = [];
    const link = (a, b, w) => { if (!adj[a]) adj[a] = []; adj[a].push([b, w]); };
    eq.forEach(([a, b], i) => { link(a, b, d.values[i]); link(b, a, 1 / d.values[i]); });
    let path = [], seen = new Set(), target = '', qi = -1, asks = 0;
    const onPath = (a, b) => path.some((v, i) => i > 0 && ((path[i - 1] === a && v === b) || (path[i - 1] === b && v === a)));
    const show = () => [
      GR('each equation is an arrow a → b with the value of a / b (the other way is 1 ÷ value)', names.map((v, i) => ({ id: v, v, x: pos[i].x, y: pos[i].y, c: v === path[path.length - 1] ? 'on' : v === target ? 'hit' : seen.has(v) ? 'pre' : '' })), eq.map(([a, b], i) => ({ a, b, dir: true, w: fmt(d.values[i]), c: onPath(a, b) ? 'on' : '' }))),
      L('queries', d.queries.map(([a, b], i) => `${a} / ${b} = ${i < res.length ? fmt(res[i]) : '?'}${i === qi && i >= res.length ? '  ← now' : ''}`)),
      L('path of the search', path),
    ];
    const vars = () => [['target', target], ['seen', [...seen].join(' ') || '–']];
    s(4, `The graph has ${plural(eq.length, 'equation')}. Each one gives two edges: a → b with the value, and b → a with 1 ÷ value.`, show(), []);
    const dfs = cur => {
      if (cur === target) { s(6, `${cur} is the target. ${cur} / ${cur} = 1, so return 1.`, show(), vars()); return 1; }
      seen.add(cur);
      s(7, `${cur} is not the target ${target}. Mark ${cur} as seen, so this search does not come back to it.`, show(), vars());
      for (const [next, w] of adj[cur]) {
        if (seen.has(next)) { s(9, `From ${cur}, the neighbour ${next} is already seen. Skip it.`, show(), vars()); continue; }
        path.push(next);
        s(10, `Take the edge ${cur} → ${next}: ${cur} / ${next} = ${fmt(w)}. Now search for ${next} / ${target}.`, show(), vars());
        const rest = dfs(next);
        path.pop();
        if (rest !== -1) {
          const right = `${fmt(w)} × ${fmt(rest)} = ${fmt(w * rest)}`;
          const ask = asks < 3 && next !== target ? { ask: { q: `${cur} / ${next} = ${fmt(w)} and ${next} / ${target} = ${fmt(rest)}. What is ${cur} / ${target}?`, right, wrong: [`${fmt(w)} + ${fmt(rest)} = ${fmt(w + rest)}`, `${fmt(w)} ÷ ${fmt(rest)} = ${fmt(w / rest)}`] } } : {};
          if (ask.ask) asks++;
          s(11, `${next} / ${target} = ${fmt(rest)}. So ${cur} / ${target} = ${right}. Return it.`, show(), vars().concat([['rest', fmt(rest)]]), ask);
          return w * rest;
        }
        s(11, `The search from ${next} returned −1: no way to ${target} from there. Try the next neighbour of ${cur}.`, show(), vars().concat([['rest', -1]]));
      }
      s(13, `No unseen neighbour of ${cur} leads to ${target}. Return −1.`, show(), vars());
      return -1;
    };
    d.queries.forEach(([a, b], i) => {
      qi = i; path = []; seen = new Set(); target = '';
      if (!adj[a] || !adj[b]) {
        const miss = !adj[a] ? a : b;
        res.push(-1);
        s(15, `Query ${a} / ${b}: "${miss}" is in no equation. The answer is −1${a === b ? ', even though both names are the same' : ''}.`, show(), [], { ask: { q: `Query ${a} / ${b}. The name "${miss}" is in no equation. What is the answer?`, right: '−1', wrong: a === b ? ['1'] : ['0', '1'] } });
        return;
      }
      target = b; path = [a];
      s(15, `Query ${a} / ${b}: both names are in the graph. Search from ${a} for ${b} with a fresh seen set.`, show(), vars());
      const ans = dfs(a);
      path = []; res.push(ans);
      s(15, ans === -1 ? `Query ${a} / ${b}: no path joins ${a} and ${b}, so the answer is −1.` : `Query ${a} / ${b}: the answer is ${fmt(ans)}.`, show(), []);
    });
    qi = -1; seen = new Set(); target = '';
    s(15, `All queries are answered: [${res.map(v => (v === -1 ? '−1' : fmt(v))).join(', ')}].`, show(), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 841,
  ask: 'Rooms are numbered from 0. Only room 0 is open. Each room holds keys, and each key opens one other room. Return true if you can enter every room.',
  signals: ['Each item lists the items it gives access to: the input already is a list of neighbours.', 'The question is whether everything can be reached from one start.'],
  hints: ['Think of each key as an arrow from the room where it lies to the room it opens. What is the question in terms of arrows?', 'Start in room 0 and keep a set of rooms you have opened. Every key you find either opens a new room or one that is open already.', 'Use a stack that starts with room 0. Pop a room and mark and push every room its keys open that is not seen yet. At the end, compare the seen count with the number of rooms.'],
  idea: 'A room can be entered exactly when a chain of keys leads to it from room 0. The walk follows every key of every room it enters, so it finds all such rooms. The seen set makes sure each room is entered once.',
  steps: ['Mark room 0 as seen and put it on a stack.', 'Pop a room and read its keys.', 'For each key whose room is not seen: mark that room and push it.', 'When the stack is empty, return whether the number of seen rooms equals the number of rooms.'],
  cx: 'O(rooms + keys) time, O(rooms) space.',
  traps: ['Marking a room when it is popped, not when it is pushed. The same room can then sit on the stack many times.', 'Checking that every room number appears as a key somewhere. A key in a room you cannot reach does not help.', 'Forgetting that room 0 is open from the start and needs no key.'],
  follow: 'A queue in place of the stack gives BFS and the same answer. A recursive DFS is shorter, but 1000 rooms in one chain make a deep recursion.',
  fn: 'canVisitAllRooms',
  code: [
    'function canVisitAllRooms(rooms) {',
    '  const seen = new Set([0]);            // room 0 is open',
    '  const stack = [0];',
    '  while (stack.length) {',
    '    const room = stack.pop();',
    '    for (const key of rooms[room]) {',
    '      if (seen.has(key)) continue;      // that room is open already',
    '      seen.add(key);                    // mark it now, before it is entered',
    '      stack.push(key);',
    '    }',
    '  }',
    '  return seen.size === rooms.length;',
    '}',
  ],
  call: (f, d) => f(d.rooms),
  presets: [{ rooms: [[1, 3], [3, 0, 1], [2], [0]] }, { rooms: [[1], [2], [3], []] }, { rooms: [[2, 1], [2], [1, 3], [], [0]] }],
  gen: () => { const n = 2 + Math.floor(Math.random() * 5); return { rooms: Array.from({ length: n }, (_, i) => [...new Set(R(Math.floor(Math.random() * 3), 0, n - 1))].filter(k => k !== i || Math.random() < 0.2)) }; },
  tests: [[{ rooms: [[1], [2], [3], []] }, true], [{ rooms: [[1, 3], [3, 0, 1], [2], [0]] }, false], [{ rooms: [[]] }, true], [{ rooms: [[], [0]] }, false], [{ rooms: [[1, 1, 2], [0], [2]] }, true]],
  // Independent: a table of "can get from i to j", closed through each middle room in turn. No stack, no seen set.
  brute: d => {
    const n = d.rooms.length, can = d.rooms.map((keys, i) => d.rooms.map((_, j) => i === j || keys.includes(j)));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (can[i][k] && can[k][j]) can[i][j] = true;
    return can[0].every(Boolean);
  },
  run(d) {
    const rooms = d.rooms, n = rooms.length, F = [], s = rec(F), pos = ring(n), seen = new Set([0]), stack = [0], done = new Set(); let room = -1, hot = -1, asks = 0;
    const show = () => [
      GR('an arrow a → b means room a holds the key to room b', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: i === room ? 'on' : done.has(i) ? 'pre' : seen.has(i) ? 'sel' : '', lab: seen.has(i) ? 'open' : 'locked' })), rooms.flatMap((keys, a) => [...new Set(keys)].filter(b => b !== a).map(b => ({ a, b, dir: true, c: a === room && b === hot ? 'on' : done.has(a) ? 'pre' : '' })))),
      A('keys in each room (index = room)', rooms.map(k => (k.length ? k.join(' ') : '–')), { cls: i => (i === room ? 'on' : done.has(i) ? 'pre' : ''), ptrs: room >= 0 ? [{ n: 'room', i: room, c: 'p1' }] : [] }),
      L('stack', stack, 'stack'), L('seen', [...seen]),
    ];
    const vars = () => [['room', room < 0 ? '–' : room], ['seen.size', seen.size]];
    s(3, 'Room 0 is open, so it is marked as seen and put on the stack.', show(), vars());
    while (stack.length) {
      room = stack.pop(); hot = -1;
      s(5, `Pop room ${room} and enter it. Its keys: ${rooms[room].length ? rooms[room].join(', ') : 'none'}.`, show(), vars());
      for (const key of rooms[room]) {
        hot = key;
        const isSeen = seen.has(key), ask = asks < 4 ? { ask: { q: `Room ${room} holds a key to room ${key}. What happens?`, right: isSeen ? `Skip it: room ${key} is already seen` : `Mark room ${key} as seen and push it`, wrong: [isSeen ? `Mark room ${key} as seen and push it` : `Skip it: room ${key} is already seen`] } } : {};
        asks++;
        if (isSeen) { s(7, `Key ${key}: room ${key} is already seen${key === room ? ', it is this room' : ''}. Skip the key.`, show(), vars().concat([['key', key]]), ask); continue; }
        seen.add(key); stack.push(key);
        s(9, `Key ${key}: room ${key} is new. Mark it as seen now and push it, so no later key pushes it again.`, show(), vars().concat([['key', key]]), ask);
      }
      done.add(room); hot = -1;
    }
    room = -1;
    const ok = seen.size === n, locked = rooms.map((_, i) => i).filter(i => !seen.has(i));
    s(12, ok ? `The stack is empty. seen holds ${plural(seen.size, 'room')}, and that is every room, so return true.` : `The stack is empty. Only ${seen.size} of ${n} rooms are seen. Room ${locked.join(' and room ')} stayed locked, so return false.`, show(), [['seen.size', seen.size], ['rooms', n]], { end: true });
    F.res = ok; return F;
  },
});

DSA.problem({
  num: 1466,
  ask: 'There are n cities and n − 1 one-way roads. Without directions the roads form a tree. Return the smallest number of roads whose direction must be turned so that every city can drive to city 0.',
  signals: ['The roads form a tree, so between two cities there is only one path.', 'Each edge has a direction that is right or wrong when seen from one root.'],
  hints: ['Between city 0 and any other city there is exactly one path. So is there any choice about which roads to turn?', 'Walk outward from city 0 and ignore the directions while walking. A road you cross in its own direction points away from 0. Is that road right or wrong?', 'Store each road twice: at its start with a 1, at its end with a 0. Walk from 0 with a stack and a seen list, and add that number for each road you cross to a new city.'],
  idea: 'In a tree every city has one path to city 0, so every road on it must point toward 0. A walk outward from 0 crosses each road once, from the near side to the far side. A road that points the same way as the walk points away from 0 and must be turned.',
  steps: ['For each road a → b, store [b, 1] in the list of a and [a, 0] in the list of b.', 'Mark city 0 as seen and push it.', 'Pop a city and look at each entry [next, away] in its list.', 'Skip it if next is seen. Otherwise mark next, add away to the count, and push next.', 'Return the count.'],
  cx: 'O(n) time and space. A tree with n cities has n − 1 roads.',
  traps: ['Building the lists for one direction only. The walk from 0 then cannot reach cities behind a road that points toward 0.', 'Mixing up the flag. The road a → b costs 1 when you cross it from a, because then it points away from 0.', 'Counting a road again when the walk looks back at the city it came from. The seen check prevents that.'],
  follow: 'A harder version asks for the count for every possible root. Compute it for root 0, then move the root across one edge at a time: the count changes by plus or minus 1.',
  fn: 'minReorder',
  code: [
    'function minReorder(n, connections) {',
    '  const adj = Array.from({ length: n }, () => []);',
    '  for (const [a, b] of connections) {',
    '    adj[a].push([b, 1]);            // the real road a -> b: crossing from a goes away',
    '    adj[b].push([a, 0]);            // the same road crossed from b: against its arrow',
    '  }',
    '  const seen = new Array(n).fill(false);',
    '  seen[0] = true;',
    '  const stack = [0];',
    '  let changes = 0;',
    '  while (stack.length) {',
    '    const city = stack.pop();',
    '    for (const [next, away] of adj[city]) {',
    '      if (seen[next]) continue;     // the city we came from',
    '      seen[next] = true;',
    '      changes += away;              // 1: the road points away from city 0, turn it',
    '      stack.push(next);',
    '    }',
    '  }',
    '  return changes;',
    '}',
  ],
  call: (f, d) => f(d.n, d.connections),
  presets: [{ n: 6, connections: [[0, 1], [1, 3], [2, 3], [4, 0], [4, 5]] }, { n: 5, connections: [[1, 0], [1, 2], [3, 2], [3, 4]] }, { n: 3, connections: [[1, 0], [2, 0]] }],
  gen: () => { const n = 2 + Math.floor(Math.random() * 5), connections = []; for (let v = 1; v < n; v++) { const p = Math.floor(Math.random() * v); connections.push(Math.random() < 0.5 ? [p, v] : [v, p]); } for (let i = connections.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [connections[i], connections[j]] = [connections[j], connections[i]]; } return { n, connections }; },
  tests: [[{ n: 6, connections: [[0, 1], [1, 3], [2, 3], [4, 0], [4, 5]] }, 3], [{ n: 5, connections: [[1, 0], [1, 2], [3, 2], [3, 4]] }, 2], [{ n: 3, connections: [[1, 0], [2, 0]] }, 0], [{ n: 2, connections: [[0, 1]] }, 1], [{ n: 1, connections: [] }, 0]],
  // Slow and independent: try every set of roads to turn. Keep the smallest set after which every city reaches 0.
  brute: d => {
    const e = d.connections, n = d.n; let best = Infinity;
    for (let mask = 0; mask < (1 << e.length); mask++) {
      const roads = e.map(([a, b], k) => (mask >> k & 1 ? [b, a] : [a, b])), ok = new Array(n).fill(false); ok[0] = true;
      for (let pass = 0; pass < n; pass++) for (const [a, b] of roads) if (ok[b]) ok[a] = true;
      const turned = e.filter((_, k) => mask >> k & 1).length;
      if (ok.every(Boolean) && turned < best) best = turned;
    }
    return best;
  },
  run(d) {
    const n = d.n, e = d.connections, F = [], s = rec(F), adj = Array.from({ length: n }, () => []);
    for (const [a, b] of e) { adj[a].push([b, 1]); adj[b].push([a, 0]); }
    // Drawing only: cities placed by their distance from city 0, left to right.
    const depth = new Array(n).fill(-1), levels = []; depth[0] = 0;
    for (let q = [0], h = 0; h < q.length; h++) { const u = q[h]; (levels[depth[u]] = levels[depth[u]] || []).push(u); for (const [v] of adj[u]) if (depth[v] === -1) { depth[v] = depth[u] + 1; q.push(v); } }
    const maxD = levels.length - 1, pos = depth.map((dp, i) => ({ x: maxD ? 0.02 + 0.96 * dp / maxD : 0.5, y: 0.9 * (levels[dp].indexOf(i) + 1) / (levels[dp].length + 1) }));
    const seen = new Array(n).fill(false), stack = [0], state = {}, done = new Set(); let city = -1, changes = 0, asks = 0, hot = '';
    seen[0] = true;
    const show = () => [
      GR('roads (red = must be turned, grey = already points toward city 0)', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: i === city ? 'on' : done.has(i) ? 'pre' : seen[i] ? 'sel' : '' })), e.map(([a, b]) => ({ a, b, dir: true, c: state[a + '>' + b] || (hot === a + '>' + b ? 'on' : '') }))),
      L('neighbour lists: [next, away]', adj.map((list, i) => `${i}: ${list.map(([v, w]) => `[${v}, ${w}]`).join(' ') || '–'}`)),
      L('stack', stack, 'stack'),
    ];
    const vars = () => [['city', city < 0 ? '–' : city], ['changes', changes]];
    s(5, 'Each road is stored twice. At its start it has a 1: crossing from there follows the arrow. At its end it has a 0.', show(), [['n', n]]);
    s(10, 'City 0 is marked as seen and pushed. The walk goes outward from city 0. No road is turned yet.', show(), vars());
    while (stack.length) {
      city = stack.pop();
      s(12, `Pop city ${city}. Its list: ${adj[city].map(([v, w]) => `[${v}, ${w}]`).join(' ') || 'empty'}.`, show(), vars());
      for (const [next, away] of adj[city]) {
        if (seen[next]) { s(14, `City ${next} is already seen. It is the city we came from, so skip this road.`, show(), vars().concat([['next', next]])); continue; }
        const road = away ? `${city} → ${next}` : `${next} → ${city}`, key = away ? city + '>' + next : next + '>' + city;
        const ask = asks < 4 ? { ask: { q: `The walk goes from city ${city} out to city ${next}. The road is ${road}. Must it be turned?`, right: away ? 'Yes: it points away from city 0' : 'No: it already points toward city 0', wrong: [away ? 'No: it already points toward city 0' : 'Yes: it points away from city 0'] } } : {};
        asks++;
        seen[next] = true; changes += away; stack.push(next); state[key] = away ? 'bad' : 'pre';
        s(17, away ? `Road ${road} points away from city 0, so it must be turned: changes = ${changes}. City ${next} is marked and pushed.` : `Road ${road} already points toward city 0. Add 0: changes stays ${changes}. City ${next} is marked and pushed.`, show(), vars().concat([['next', next], ['away', away]]), ask);
      }
      done.add(city);
    }
    city = -1;
    s(20, `The stack is empty and every city was reached. ${changes === 0 ? 'No road' : plural(changes, 'road')} must be turned, so return ${changes}.`, show(), [['changes', changes]], { end: true });
    F.res = changes; return F;
  },
});
})();
