// Graphs, part 3: topological order (Kahn), and cheapest paths (Dijkstra and its limits).
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/graph-3.js
(() => {
// Node positions on a circle, starting at the top.
const ring = n => Array.from({ length: n }, (_, i) => ({ x: 0.5 + 0.38 * Math.cos(2 * Math.PI * i / n - Math.PI / 2), y: 0.5 + 0.38 * Math.sin(2 * Math.PI * i / n - Math.PI / 2) }));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const fmt = x => (x === Infinity ? '∞' : x);
// Alien Dictionary: true when the word list is sorted under the letter order `order`.
const sortedUnder = (order, words) => {
  const rank = {}; order.split('').forEach((c, i) => { rank[c] = i; });
  const cmp = (a, b) => { for (let j = 0; j < a.length && j < b.length; j++) if (a[j] !== b[j]) return rank[a[j]] - rank[b[j]]; return a.length - b.length; };
  for (let i = 0; i + 1 < words.length; i++) if (cmp(words[i], words[i + 1]) > 0) return false;
  return true;
};
const lettersOf = words => [...new Set(words.join('').split(''))];
// A valid alien order uses every letter once and keeps the list sorted. More than one order can be valid.
const sameAlien = (got, want, d) => {
  if (typeof got !== 'string') return false;
  if (want === '') return got === '';
  const ls = lettersOf(d.words);
  return got.length === ls.length && ls.every(c => got.includes(c)) && sortedUnder(got, d.words);
};
// The same binary heap as the tested Heap helper, so the animation pops in the same order as the code.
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
  num: 210, anim: 'kahn',
  ask: 'There are n courses, numbered from 0. Each pair [a, b] says that course b must be taken before course a. Return one order in which all courses can be taken, or an empty list if no such order exists.',
  signals: ['Some items must come before other items, and you must output a full order.', 'The words "prerequisite", "depends on" or "build order".', 'An order may not exist: that means the rules form a cycle.'],
  hints: ['Which courses can you take right now, before anything else? What do they have in common?', 'A course with no missing prerequisites is safe to take. Taking it removes one missing prerequisite from each course that needs it.', 'Count the incoming edges of every course. Put the courses with a count of 0 in a queue. Take one, lower the counts of its followers, and add any that reach 0.'],
  idea: 'A course with in-degree 0 waits for nothing, so placing it next can never break a rule. Removing its outgoing edges gives a smaller problem of the same kind. If a cycle exists, its courses wait for each other and never reach 0.',
  steps: ['For each pair [a, b], add the edge b → a and add 1 to the in-degree of a.', 'Put every course with in-degree 0 into a queue.', 'Take a course u from the queue and append it to the order.', 'For each course v after u, subtract 1 from its in-degree. If it reaches 0, add v to the queue.', 'When the queue is empty, return the order if it holds all n courses. Otherwise return an empty list.'],
  cx: 'O(V + E) time and space. V is the number of courses and E the number of pairs.',
  traps: ['Turning the edge around. The pair [a, b] means b comes first, so the edge goes from b to a.', 'Returning the order without checking its length. With a cycle the order is too short, and the answer must be an empty list.', 'Using only one start course. Every course with in-degree 0 must go into the queue at the start.'],
  follow: 'The line "build adj and indegree" in the shown code stands for one loop over the pairs. A second way is a DFS that appends a course after all its followers and reverses the list at the end.',
});
DSA.problem({
  num: 743, anim: 'dijk',
  ask: 'A network has n nodes and one-way links, each with a travel time. A signal starts at node k. Return the time until every node has received it, or −1 if some node never gets it.',
  signals: ['Shortest travel time from one start node to all other nodes.', 'Every edge has a weight, and no weight is negative.', 'The answer is built from the distances: here, the largest one.'],
  hints: ['When does the last node receive the signal? Which single number about each node do you need to answer that?', 'You need the shortest time from the start to every node. The closest node that is not finished yet can never get a better time later.', 'Run Dijkstra from k with a min-heap of pairs: time, node. Skip an entry that is worse than the recorded time. The answer is the largest recorded time, or −1 if one is still infinite.'],
  idea: 'The signal reaches each node along its shortest path, so the last node to hear it is the one with the largest shortest distance. Dijkstra is correct because weights are not negative. The closest unfinished node cannot be reached faster through a node that is farther away.',
  steps: ['Build an adjacency list of the one-way links.', 'Set every distance to infinity, except the start, which is 0. Push the pair 0, start on a min-heap.', 'Pop the pair with the smallest distance. If it is worse than the recorded distance of that node, skip it.', 'For each link out of that node, check whether going through it gives a shorter distance. If so, record it and push it.', 'When the heap is empty, return the largest distance, or −1 if any distance is still infinite.'],
  cx: 'O((V + E) log V) time, O(V + E) space.',
  traps: ['Treating the links as two-way. In this problem a link from u to v cannot be used from v to u.', 'Forgetting that nodes are numbered from 1 here. Use arrays of size n + 1, or subtract 1 from every label.', 'Returning the sum of the distances. The signal travels on all links at once, so the answer is the largest distance.', 'Leaving out the check for old heap entries. The answer stays right, but the same node is expanded many times.'],
  follow: 'The animation shows Dijkstra itself: it returns the whole distance list, starts at node 0 and draws two-way roads. For this problem, add each link in one direction only and return the largest value of dist.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 207,
  ask: 'There are n courses, numbered from 0. Each pair [a, b] says that course b must be taken before course a. Return true if it is possible to finish all courses.',
  signals: ['Items depend on other items, and the question is whether everything can be finished.', 'Only yes or no is asked, so the real question is: does the graph have a cycle?'],
  hints: ['When is it impossible to finish? Think of two courses that each need the other one first.', 'Finishing is possible exactly when no group of courses waits in a circle. Start with the courses that need nothing and see how far you get.', 'Count the incoming edges of every course. Take courses with a count of 0 from a queue, lower the counts of their followers, and count how many courses you took. Compare that with n.'],
  idea: 'A course with in-degree 0 can always be taken next. Taking it frees the courses that waited only for it. Courses on a cycle wait for each other for ever, so they are never taken. All n courses get taken exactly when there is no cycle.',
  steps: ['For each pair [a, b], add the edge b → a and add 1 to the in-degree of a.', 'Put every course with in-degree 0 into a queue.', 'Take a course from the queue and add 1 to taken.', 'Subtract 1 from the in-degree of each follower. A follower that reaches 0 joins the queue.', 'When the queue is empty, return whether taken equals n.'],
  cx: 'O(V + E) time and space. V is the number of courses and E the number of pairs.',
  traps: ['Turning the edge around. The pair [a, b] means b comes first, so the edge goes from b to a.', 'Returning true as soon as the queue is empty. An empty queue also happens when the rest of the courses sit on a cycle.', 'Adding a follower to the queue each time its count drops. It may join only when the count reaches 0.'],
  follow: 'A second way is a DFS with three states per course: not visited, on the current path, finished. Reaching a course that is on the current path means a cycle. Course Schedule II (210) returns the order itself.',
  fn: 'canFinish',
  code: [
    'function canFinish(n, prerequisites) {',
    '  const adj = Array.from({ length: n }, () => []);',
    '  const indeg = new Array(n).fill(0);',
    '  for (const [a, b] of prerequisites) {     // b must be taken before a',
    '    adj[b].push(a);                         // edge b → a',
    '    indeg[a]++;',
    '  }',
    '  const queue = [];',
    '  for (let i = 0; i < n; i++) if (indeg[i] === 0) queue.push(i);',
    '  let taken = 0;',
    '  while (queue.length) {',
    '    const u = queue.shift();',
    '    taken++;',
    '    for (const v of adj[u]) {',
    '      indeg[v]--;                           // one prerequisite of v is done',
    '      if (indeg[v] === 0) queue.push(v);',
    '    }',
    '  }',
    '  return taken === n;                       // courses on a cycle are never taken',
    '}',
  ],
  call: (f, d) => f(d.n, d.pre),
  presets: [{ n: 5, pre: [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]] }, { n: 4, pre: [[1, 0], [2, 1], [3, 2], [1, 3]] }, { n: 2, pre: [[1, 0], [0, 1]] }],
  gen: () => {
    const n = 2 + Math.floor(Math.random() * 5), pre = [], back = Math.random() < 0.5 ? 0.08 : 0;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && pre.length < 7 && Math.random() < (b < a ? 0.3 : back)) pre.push([a, b]);
    return { n, pre };
  },
  tests: [[{ n: 1, pre: [] }, true], [{ n: 2, pre: [[1, 0]] }, true], [{ n: 2, pre: [[1, 0], [0, 1]] }, false], [{ n: 4, pre: [[1, 0], [2, 1], [3, 2], [1, 3]] }, false], [{ n: 3, pre: [] }, true], [{ n: 3, pre: [[0, 1], [0, 2], [1, 2]] }, true], [{ n: 3, pre: [[1, 2], [2, 1]] }, false], [{ n: 4, pre: [[1, 0], [1, 0], [2, 1], [3, 1]] }, true]],
  // Slow and independent: work out which course can reach which. A course that reaches itself is on a cycle.
  brute: d => {
    const n = d.n, reach = Array.from({ length: n }, () => new Array(n).fill(false));
    for (const [a, b] of d.pre) reach[b][a] = true;
    for (let m = 0; m < n; m++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (reach[i][m] && reach[m][j]) reach[i][j] = true;
    for (let i = 0; i < n; i++) if (reach[i][i]) return false;
    return true;
  },
  run(d) {
    const n = d.n, pre = d.pre, adj = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0), pos = ring(n), F = [], s = rec(F);
    const done = new Set(), queue = []; let built = 0, taken = 0, cur = -1, hot = -1, asks = 0;
    const show = () => [
      GR('courses (edge b → a: b comes first; label = missing prerequisites)', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: i === cur ? 'on' : done.has(i) ? 'pre' : queue.includes(i) ? 'sel' : '', lab: done.has(i) ? 'taken' : `in=${indeg[i]}` })), pre.slice(0, built).map(([a, b], k) => ({ a: b, b: a, dir: true, c: k === hot || (b === cur && a === hot - 1000) ? 'on' : done.has(b) ? 'pre' : '' }))),
      L('queue (nothing missing)', queue, 'queue'),
    ];
    s(3, `${plural(n, 'course')}, no edges yet. indeg[x] will count how many prerequisites of course x are still missing.`, show(), [['n', n]]);
    pre.forEach(([a, b], k) => {
      adj[b].push(a); indeg[a]++; built = k + 1; hot = k;
      s(6, `Pair [${a}, ${b}]: course ${b} comes before course ${a}. Add the edge ${b} → ${a}. indeg[${a}] is now ${indeg[a]}.`, show(), [['a', a], ['b', b], [`indeg[${a}]`, indeg[a]]]);
    });
    hot = -1;
    for (let i = 0; i < n; i++) if (indeg[i] === 0) queue.push(i);
    s(9, queue.length ? `${queue.length === 1 ? 'Course ' + queue[0] + ' has' : 'Courses ' + queue.join(', ') + ' have'} in-degree 0. Nothing blocks ${queue.length === 1 ? 'it' : 'them'}, so ${queue.length === 1 ? 'it goes' : 'they go'} into the queue.` : 'No course has in-degree 0. Every course waits for another one, so the queue starts empty.', show(), [['taken', taken]]);
    while (queue.length) {
      const u = queue.shift(); cur = u; taken++;
      s(13, `Take course ${u} from the queue. taken = ${taken}. ${adj[u].length ? 'Now tell the courses that waited for it.' : 'No course waits for it.'}`, show(), [['u', u], ['taken', taken]]);
      for (const v of adj[u]) {
        const old = indeg[v]; indeg[v]--; hot = 1000 + v;
        const free = indeg[v] === 0, right = free ? `Course ${v} joins the queue` : `Course ${v} keeps waiting`;
        const ask = asks < 4 ? { ask: { q: `Course ${u} is taken. Course ${v} was missing ${plural(old, 'prerequisite')}. What happens now?`, right, wrong: [free ? `Course ${v} keeps waiting` : `Course ${v} joins the queue`] } } : {};
        asks++;
        if (free) queue.push(v);
        s(16, free ? `indeg[${v}] drops from ${old} to 0. Every prerequisite of course ${v} is taken, so it joins the queue.` : `indeg[${v}] drops from ${old} to ${indeg[v]}. Course ${v} still misses ${plural(indeg[v], 'prerequisite')}, so it waits.`, show(), [['u', u], ['v', v], [`indeg[${v}]`, indeg[v]], ['taken', taken]], ask);
      }
      done.add(u); cur = -1; hot = -1;
    }
    const ok = taken === n, stuck = []; for (let i = 0; i < n; i++) if (!done.has(i)) stuck.push(i);
    s(19, ok ? `The queue is empty and taken = ${taken} = n. Every course was taken, so the answer is true.` : `The queue is empty but taken = ${taken}, less than n = ${n}. ${stuck.length === 1 ? 'Course ' + stuck[0] + ' never reached' : 'Courses ' + stuck.join(', ') + ' never reached'} in-degree 0: a cycle blocks ${stuck.length === 1 ? 'it' : 'them'}. Return false.`, show(), [['taken', taken], ['n', n]], { end: true });
    F.res = ok; return F;
  },
});

DSA.problem({
  num: 269,
  ask: 'A list of words is sorted by the rules of an unknown alphabet. Work out an order of the letters that fits the list. Return the letters as one string, or an empty string if no order fits.',
  signals: ['You get examples of a sorted order and must find the rule behind it.', 'Each pair of neighbour words gives at most one fact: this letter comes before that letter.', 'Facts of the form "x before y" are edges, and a full order of the letters is a topological order.'],
  hints: ['Take two words that stand next to each other in the list. What exactly decides which one comes first?', 'Only the first position where the two words differ matters. It says that one letter comes before another. The letters after it say nothing.', 'Make one edge per neighbour pair, from the first differing letter of the upper word to that of the lower word. Then run Kahn on the letters. A longer word before its own prefix is not valid.'],
  idea: 'A sorted list is fully described by its neighbour pairs, and each pair is decided at its first differing letter. So those edges are all the facts there are. Any topological order of the letters respects every fact, and a cycle means the facts contradict each other.',
  steps: ['Give every letter that appears an empty edge set and in-degree 0.', 'For each pair of neighbour words, find the first index where they differ.', 'If the second word ends there but the first one goes on, return an empty string.', 'If both words have a letter there, add an edge from the first letter to the second. Skip an edge you already have.', 'Run Kahn: queue the letters with in-degree 0, take one, add it to the order, and lower the counts of its followers.', 'Return the order if it holds every letter. Otherwise there is a cycle: return an empty string.'],
  cx: 'O(C) time, where C is the total number of letters in all words. O(1) extra space, because there are at most 26 letters and 26 × 26 edges.',
  traps: ['Counting the same edge twice. The in-degree then never reaches 0, and a valid list looks like a cycle.', 'Missing the prefix case. "abc" before "ab" can never be sorted, whatever the alphabet is.', 'Leaving out letters that have no edge. Every letter that appears must be in the answer.', 'Comparing letters inside one word. The order of letters inside a word tells you nothing.'],
  follow: 'Several orders can be right, and the judge accepts any of them. Some versions ask for the smallest one in normal a to z order: use a min-heap in place of the queue. A DFS that adds a letter after its followers also works.',
  fn: 'alienOrder',
  code: [
    'function alienOrder(words) {',
    '  const adj = new Map(), indeg = new Map();',
    '  for (const w of words) for (const c of w) {',
    '    if (!adj.has(c)) { adj.set(c, new Set()); indeg.set(c, 0); }',
    '  }',
    '  for (let i = 0; i + 1 < words.length; i++) {',
    '    const a = words[i], b = words[i + 1];',
    '    let j = 0;',
    '    while (j < a.length && j < b.length && a[j] === b[j]) j++;   // first difference',
    "    if (j === b.length && j < a.length) return '';   // longer word before its prefix",
    '    if (j < a.length && !adj.get(a[j]).has(b[j])) {',
    '      adj.get(a[j]).add(b[j]);                       // a[j] comes before b[j]',
    '      indeg.set(b[j], indeg.get(b[j]) + 1);',
    '    }',
    '  }',
    '  const queue = [...indeg.keys()].filter(c => indeg.get(c) === 0);',
    "  let order = '';",
    '  while (queue.length) {',
    '    const c = queue.shift();',
    '    order += c;',
    '    for (const d of adj.get(c)) {',
    '      indeg.set(d, indeg.get(d) - 1);',
    '      if (indeg.get(d) === 0) queue.push(d);',
    '    }',
    '  }',
    "  return order.length === indeg.size ? order : '';   // too short means a cycle",
    '}',
  ],
  call: (f, d) => f(d.words),
  same: sameAlien,
  presets: [{ words: ['wrt', 'wrf', 'er', 'ett', 'rftt'] }, { words: ['ba', 'bc', 'ac', 'cab'] }, { words: ['z', 'x', 'z'] }, { words: ['abc', 'ab'] }],
  gen: () => {
    const abc = ['a', 'b', 'c', 'd'].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 3)), hidden = abc.join('');
    const rank = c => hidden.indexOf(c), count = 1 + Math.floor(Math.random() * 5);
    const words = Array.from({ length: count }, () => Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => pick(abc)).join(''));
    if (Math.random() < 0.75) words.sort((a, b) => { for (let j = 0; j < a.length && j < b.length; j++) if (a[j] !== b[j]) return rank(a[j]) - rank(b[j]); return a.length - b.length; });
    return { words };
  },
  tests: [[{ words: ['wrt', 'wrf', 'er', 'ett', 'rftt'] }, 'wertf'], [{ words: ['z', 'x'] }, 'zx'], [{ words: ['z', 'x', 'z'] }, ''], [{ words: ['abc', 'ab'] }, ''], [{ words: ['z'] }, 'z'], [{ words: ['ab', 'ab'] }, 'ab'], [{ words: ['ab', 'abc'] }, 'abc'], [{ words: ['ac', 'ab', 'b'] }, 'acb']],
  // Slow and independent: try every order of the letters and keep the first one under which the list is sorted.
  brute: d => {
    const ls = lettersOf(d.words); let found = '';
    const go = (left, made) => { if (found) return; if (!left.length) { if (sortedUnder(made, d.words)) found = made; return; } left.forEach((c, i) => go(left.slice(0, i).concat(left.slice(i + 1)), made + c)); };
    go(ls, '');
    return found;
  },
  run(d) {
    const words = d.words, F = [], s = rec(F), adj = new Map(), indeg = new Map(), edges = [];
    for (const w of words) for (const c of w) if (!adj.has(c)) { adj.set(c, new Set()); indeg.set(c, 0); }
    const ls = [...indeg.keys()], pos = ring(ls.length), done = new Set(); let queue = [], order = '', cur = '', hot = '', pair = null, kahn = false;
    const graph = () => GR(kahn ? 'letters (edge x → y: x comes before y; label = in-degree)' : 'letters (edge x → y: x comes before y)', ls.map((c, i) => ({ id: c, v: c, x: pos[i].x, y: pos[i].y, c: c === cur ? 'on' : done.has(c) ? 'pre' : queue.includes(c) ? 'sel' : '', lab: done.has(c) ? 'placed' : `in=${indeg.get(c)}` })), edges.map(([x, y]) => ({ a: x, b: y, dir: true, c: x + y === hot ? 'on' : done.has(x) ? 'pre' : '' })));
    const row = (label, w, j, other) => A(label, w.split(''), { cls: x => (x < j ? 'pre' : x === j ? (j < other.length ? 'on' : 'bad') : ''), ptrs: j < w.length ? [{ n: 'j', i: j, c: 'p1' }] : [] });
    const show = () => (pair ? [row(`words[${pair.i}]`, pair.a, pair.j, pair.b), row(`words[${pair.i + 1}]`, pair.b, pair.j, pair.a)] : [L('words', words)]).concat([graph()], kahn ? [L('queue (in-degree 0)', queue, 'queue'), L('order', order.split(''))] : []);
    s(4, `The words use ${plural(ls.length, 'letter')}: ${ls.join(', ')}. Each one gets an empty edge set and in-degree 0.`, show(), [['letters', ls.join('')]]);
    for (let i = 0; i + 1 < words.length; i++) {
      const a = words[i], b = words[i + 1]; let j = 0;
      while (j < a.length && j < b.length && a[j] === b[j]) j++;
      pair = { i, a, b, j }; hot = '';
      const bad = j === b.length && j < a.length, differ = j < a.length && j < b.length;
      const fact = differ ? `"${a[j]}" comes before "${b[j]}"` : '', right = bad ? 'The list is not valid' : differ ? fact : 'Nothing about the letters';
      const wrong = bad ? ['Nothing about the letters'] : differ ? [`"${b[j]}" comes before "${a[j]}"`, 'Nothing about the letters'] : ['The list is not valid'];
      s(9, differ ? `"${a}" and "${b}" ${j === 1 ? 'agree on the first letter' : j ? 'agree on the first ' + j + ' letters' : 'differ at once'}. At index ${j} they have "${a[j]}" and "${b[j]}". Only this position decides their order.` : bad ? `"${b}" ends at index ${j}, but "${a}" goes on. So "${b}" is the start of "${a}".` : a === b ? `"${a}" and "${b}" are the same word. j ran to the end, index ${j}.` : `"${a}" ends at index ${j} and "${b}" goes on. "${a}" is the start of "${b}".`, show(), [['i', i], ['j', j]], { ask: { q: `"${a}" stands before "${b}" in the list. What does this pair tell us?`, right, wrong } });
      if (bad) {
        s(10, `A longer word can never stand before its own start. No alphabet sorts "${a}" before "${b}". Return an empty string.`, show(), [['i', i], ['j', j]], { end: true });
        F.res = ''; return F;
      }
      if (!differ) { s(11, 'A shorter word before a longer one, or two equal words, is always in order. This pair gives no edge.', show(), [['i', i], ['j', j]]); continue; }
      const x = a[j], y = b[j];
      if (adj.get(x).has(y)) { hot = x + y; s(11, `The edge ${x} → ${y} is already there. Adding it again would count the in-degree of "${y}" twice, so skip it.`, show(), [['i', i], ['j', j]]); continue; }
      adj.get(x).add(y); edges.push([x, y]); indeg.set(y, indeg.get(y) + 1); hot = x + y;
      s(13, `New fact: "${x}" comes before "${y}". Add the edge ${x} → ${y}. The in-degree of "${y}" is now ${indeg.get(y)}.`, show(), [['i', i], ['j', j], [`indeg[${y}]`, indeg.get(y)]]);
    }
    pair = null; hot = ''; kahn = true;
    queue = ls.filter(c => indeg.get(c) === 0);
    s(16, queue.length ? `In-degree 0 means no letter must come before: ${queue.join(', ')}. ${queue.length === 1 ? 'It starts' : 'They start'} the queue.` : 'Every letter has a letter that must come before it. The queue starts empty.', show(), [['order', '"' + order + '"']]);
    while (queue.length) {
      const c = queue.shift(); cur = c; order += c;
      s(20, `Take "${c}" from the queue and add it to the order: "${order}".`, show(), [['c', c], ['order', '"' + order + '"']]);
      for (const t of adj.get(c)) {
        indeg.set(t, indeg.get(t) - 1); hot = c + t;
        const free = indeg.get(t) === 0; if (free) queue.push(t);
        s(23, free ? `"${c}" is placed, so the in-degree of "${t}" drops to 0. Every letter before "${t}" is placed. It joins the queue.` : `"${c}" is placed, so the in-degree of "${t}" drops to ${indeg.get(t)}. It still waits for another letter.`, show(), [['c', c], ['d', t], [`indeg[${t}]`, indeg.get(t)]]);
      }
      done.add(c); cur = ''; hot = '';
    }
    const ok = order.length === ls.length;
    s(26, ok ? `All ${plural(ls.length, 'letter')} are placed. One valid alphabet is "${order}".` : `Only ${order.length} of ${ls.length} letters were placed. The others wait for each other in a cycle, so the facts contradict. Return an empty string.`, show(), [['order', '"' + order + '"']], { end: true });
    F.res = ok ? order : ''; return F;
  },
});

DSA.problem({
  num: 778,
  ask: 'A square grid gives the height of each cell. At time t you may swim between side neighbours whose heights are both at most t. Return the earliest time at which you can get from the top left to the bottom right.',
  signals: ['The cost of a path is its largest value, not the sum of its values.', 'You want the path whose largest value is as small as possible.', 'Grid, four directions, non-negative costs: Dijkstra with a changed cost rule.'],
  hints: ['Forget the time. Look at one fixed path from start to end: at what time does the whole path become usable?', 'A path is usable once the water reaches its highest cell. So you want the path whose highest cell is as low as possible.', 'Run Dijkstra where the cost to reach a cell is the highest cell on the way. Pop the lowest cost from a min-heap. A neighbour costs the larger of the current cost and its own height.'],
  idea: 'The cost of a path is its highest cell, and that cost never gets smaller when the path grows. This is all Dijkstra needs. The cell with the lowest cost in the heap cannot be reached more cheaply later, so it is final when it is popped.',
  steps: ['Push the start cell with a level equal to its own height, and mark it as seen.', 'Pop the cell with the lowest level.', 'If it is the bottom right cell, return its level.', 'For each side neighbour inside the grid that is not seen, mark it as seen.', 'Push it with the larger of the current level and its own height.'],
  cx: 'O(n² log n) time, O(n²) space. Each of the n² cells enters the heap once.',
  traps: ['Adding the heights as in normal Dijkstra. The cost of a step is the larger of the two values, not their sum.', 'Starting at level 0. The start cell has a height too, so the first level is that height.', 'Using plain BFS. BFS finds the path with the fewest cells, but the answer needs the path whose highest cell is as low as possible.'],
  follow: 'Two other answers are common. Binary search on the time, with a BFS that checks whether the end is reachable. Or sort the cells by height and join them with Union-Find until start and end are connected.',
  fn: 'swimInWater',
  uses: ['Heap'],
  code: [
    'function swimInWater(grid) {',
    '  const n = grid.length;',
    '  const seen = grid.map(row => row.map(() => false));',
    '  const heap = new Heap((a, b) => a[0] - b[0]);     // [water level needed, row, col]',
    '  heap.push([grid[0][0], 0, 0]);',
    '  seen[0][0] = true;',
    '  while (heap.size) {',
    '    const [level, r, c] = heap.pop();               // lowest level in the heap',
    '    if (r === n - 1 && c === n - 1) return level;',
    '    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {',
    '      const nr = r + dr, nc = c + dc;',
    '      if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr][nc]) continue;',
    '      seen[nr][nc] = true;',
    '      heap.push([Math.max(level, grid[nr][nc]), nr, nc]);   // highest cell on the way',
    '    }',
    '  }',
    '}',
  ],
  call: (f, d) => f(d.grid),
  presets: [{ grid: [[0, 2, 7], [1, 8, 6], [3, 4, 5]] }, { grid: [[0, 2], [1, 3]] }, { grid: [[3, 1, 6], [8, 2, 7], [5, 4, 0]] }],
  gen: () => {
    const n = pick([1, 2, 2, 3, 3, 3, 3, 4]), vals = Array.from({ length: n * n }, (_, i) => i);
    for (let i = vals.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [vals[i], vals[j]] = [vals[j], vals[i]]; }
    return { grid: Array.from({ length: n }, (_, r) => vals.slice(r * n, r * n + n)) };
  },
  tests: [[{ grid: [[0]] }, 0], [{ grid: [[0, 2], [1, 3]] }, 3], [{ grid: [[3, 2], [0, 1]] }, 3], [{ grid: [[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]] }, 16], [{ grid: [[0, 2, 7], [1, 8, 6], [3, 4, 5]] }, 5]],
  // Slow and independent: try every time t from 0 up. Flood from the start over cells of height ≤ t.
  brute: d => {
    const g = d.grid, n = g.length;
    for (let t = 0; t < n * n; t++) {
      if (g[0][0] > t) continue;
      const ok = g.map(row => row.map(() => false)); ok[0][0] = true; let grew = true;
      while (grew) { grew = false; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!ok[r][c] && g[r][c] <= t && ((r && ok[r - 1][c]) || (c && ok[r][c - 1]) || (r + 1 < n && ok[r + 1][c]) || (c + 1 < n && ok[r][c + 1]))) { ok[r][c] = true; grew = true; } }
      if (ok[n - 1][n - 1]) return t;
    }
    return -1;
  },
  run(d) {
    const g = d.grid, n = g.length, F = [], s = rec(F), seen = g.map(row => row.map(() => false)), popped = g.map(row => row.map(() => false));
    const heap = miniHeap((a, b) => a[0] - b[0]); let cr = -1, cc = -1, nr0 = -1, nc0 = -1, asks = 0, res = -1;
    const show = () => [
      G('heights (row, col)', g.map((row, r) => row.map((v, c) => ({ v, c: r === cr && c === cc ? 'on' : r === nr0 && c === nc0 ? 'r2' : popped[r][c] ? 'pre' : seen[r][c] ? 'sel' : '' }))), { rh: g.map((_, r) => 'r' + r), ch: g.map((_, c) => 'c' + c) }),
      L('min-heap: level needed, then (row, col)', heap.a.slice().sort((a, b) => a[0] - b[0]).map(([lv, r, c]) => `${lv} (${r}, ${c})`)),
    ];
    heap.push([g[0][0], 0, 0]); seen[0][0] = true;
    s(6, `Start at (0, 0). Its height is ${g[0][0]}, so the water must be at least ${g[0][0]} deep to stand there. The heap holds this one cell.`, show(), [['n', n]]);
    while (heap.a.length) {
      const [level, r, c] = heap.pop(); cr = r; cc = c; nr0 = nc0 = -1; popped[r][c] = true;
      s(8, `Pop the lowest level: cell (${r}, ${c}) at level ${level}. Every other way into this cell goes through a heap entry that is not lower, so ${level} is final.`, show(), [['level', level], ['r', r], ['c', c]]);
      if (r === n - 1 && c === n - 1) {
        res = level;
        s(9, `(${r}, ${c}) is the bottom right cell. The best path there has ${level} as its highest cell, so the answer is ${level}.`, show(), [['level', level]], { end: true });
        break;
      }
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr][nc]) continue;
        seen[nr][nc] = true;
        const h = g[nr][nc], lv = Math.max(level, h); nr0 = nr; nc0 = nc;
        heap.push([lv, nr, nc]);
        const ask = asks < 4 ? { ask: { q: `The path to (${r}, ${c}) needs level ${level}. Its neighbour (${nr}, ${nc}) has height ${h}. Which level is pushed for the neighbour?`, right: String(lv), wrong: [...new Set([String(level + h), String(Math.min(level, h)), String(lv + 1)])].filter(x => x !== String(lv)).slice(0, 2) } } : {};
        asks++;
        s(14, h > level ? `Neighbour (${nr}, ${nc}) has height ${h}, above the current level ${level}. The path through here needs level ${h}. Push it with ${h}.` : `Neighbour (${nr}, ${nc}) has height ${h}, not above the current level ${level}. The level stays ${level}. Push it with ${level}.`, show(), [['level', level], ['nr', nr], ['nc', nc], ['pushed', lv]], ask);
      }
    }
    F.res = res; return F;
  },
});

DSA.problem({
  num: 787,
  ask: 'Cities are joined by one-way flights, each with a price. Find the cheapest price from src to dst using at most k stops on the way, which means at most k + 1 flights. Return −1 if there is no such route.',
  signals: ['Cheapest path, but with a limit on the number of edges.', 'Plain Dijkstra keeps one best cost per node. Here a more expensive route with fewer flights can still be needed.', 'The limit is small and counts edges: relax all edges once per allowed flight.'],
  hints: ['Why can the cheapest way to reach a city be useless here? Think about how many flights it has used.', 'Ask a smaller question first: what is the cheapest price to each city with at most one flight? Then with at most two flights?', 'Keep a cost list. Repeat k + 1 times: copy the list, then try every flight from the old list into the copy. The copy becomes the new list.'],
  idea: 'After round r, the list holds the cheapest price to every city with at most r flights. One more round adds one more flight to those routes. Reading only the old list makes sure a round never chains two new flights. After k + 1 rounds the list answers the question.',
  steps: ['Set every cost to infinity, except src, which costs 0.', 'Repeat k + 1 times: copy the cost list into next.', 'For each flight whose start city has a finite cost in the old list, add the price to that cost.', 'If the sum is cheaper than next for the end city, write it into next.', 'Replace the cost list by next.', 'Return the cost of dst, or −1 if it is still infinity.'],
  cx: 'O(k × (V + E)) time, O(V) space. E is the number of flights and V the number of cities. Each round copies the list and tries every flight.',
  traps: ['Updating the same list you read from. One round can then chain several flights and break the limit.', 'Running k rounds. k stops means k + 1 flights, so the loop runs k + 1 times.', 'Using plain Dijkstra with one best cost per city. The cheapest route to a city may use too many flights to go on from there.'],
  follow: 'This is the Bellman-Ford idea, cut off after k + 1 rounds. Dijkstra also works if a heap entry carries its flight count, and a city may be visited again when it is reached with fewer flights.',
  fn: 'findCheapestPrice',
  code: [
    'function findCheapestPrice(n, flights, src, dst, k) {',
    '  let cost = new Array(n).fill(Infinity);        // cheapest price with the flights so far',
    '  cost[src] = 0;',
    '  for (let round = 0; round <= k; round++) {     // k stops means k + 1 flights',
    '    const next = cost.slice();                   // prices with one more flight allowed',
    '    for (const [from, to, price] of flights) {',
    '      if (cost[from] === Infinity) continue;     // from is not reached yet',
    '      if (cost[from] + price < next[to]) next[to] = cost[from] + price;',
    '    }',
    '    cost = next;',
    '  }',
    '  return cost[dst] === Infinity ? -1 : cost[dst];',
    '}',
  ],
  call: (f, d) => f(d.n, d.flights, d.src, d.dst, d.k),
  presets: [
    { n: 4, flights: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 2, 5], [1, 3, 6]], src: 0, dst: 3, k: 1 },
    { n: 3, flights: [[0, 1, 1], [1, 2, 1], [0, 2, 5]], src: 0, dst: 2, k: 0 },
    { n: 4, flights: [[0, 1, 2], [1, 2, 2], [2, 3, 2]], src: 0, dst: 3, k: 1 },
  ],
  gen: () => {
    const n = 2 + Math.floor(Math.random() * 4), flights = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (flights.length < 7 && Math.random() < 0.55) flights.push(Math.random() < 0.7 ? [a, b, 1 + Math.floor(Math.random() * 9)] : [b, a, 1 + Math.floor(Math.random() * 9)]);
    flights.sort(() => Math.random() - 0.5);
    const src = Math.floor(Math.random() * n); let dst = Math.floor(Math.random() * n); if (dst === src) dst = (src + 1) % n;
    return { n, flights, src, dst, k: Math.floor(Math.random() * 3) };
  },
  tests: [
    [{ n: 4, flights: [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], src: 0, dst: 3, k: 1 }, 700],
    [{ n: 3, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, k: 1 }, 200],
    [{ n: 3, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, k: 0 }, 500],
    [{ n: 2, flights: [], src: 0, dst: 1, k: 0 }, -1],
    [{ n: 4, flights: [[0, 1, 2], [1, 2, 2], [2, 3, 2]], src: 0, dst: 3, k: 1 }, -1],
    [{ n: 2, flights: [[1, 0, 5]], src: 0, dst: 1, k: 3 }, -1],
  ],
  // Slow and independent: follow every route of at most k + 1 flights from src and keep the cheapest that ends at dst.
  brute: d => {
    let best = Infinity;
    const go = (city, left, spent) => { if (city === d.dst) best = Math.min(best, spent); if (!left) return; for (const [a, b, p] of d.flights) if (a === city) go(b, left - 1, spent + p); };
    go(d.src, d.k + 1, 0);
    return best === Infinity ? -1 : best;
  },
  run(d) {
    const { n, flights, src, dst, k } = d, pos = ring(n), F = [], s = rec(F);
    let cost = new Array(n).fill(Infinity), next = null, hot = -1, round = -1, asks = 0;
    const show = () => {
      const f = hot >= 0 ? flights[hot] : null;
      return [
        GR(`flights (label = cost before this round; src = ${src}, dst = ${dst})`, pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: f && i === f[1] ? 'on' : i === dst ? 'hit' : i === src ? 'sel' : cost[i] < Infinity ? 'pre' : '', lab: `${fmt(cost[i])}` })), flights.map(([a, b, w], x) => ({ a, b, w, dir: true, c: x === hot ? 'on' : '' }))),
        G('prices per city', [cost.map((v, i) => ({ v: fmt(v), c: f && i === f[0] ? 'sel' : '' }))].concat(next ? [next.map((v, i) => ({ v: fmt(v), c: f && i === f[1] ? 'on' : v !== cost[i] ? 'hit' : '' }))] : []), { rh: next ? ['cost (read)', 'next (write)'] : ['cost'], ch: cost.map((_, i) => 'city ' + i) }),
      ];
    };
    const vars = () => [['round', round < 0 ? '-' : round], ['k', k]];
    cost[src] = 0;
    s(3, `With no flight at all, only city ${src} is reached, at price 0. ${plural(k, 'stop')} allowed means at most ${plural(k + 1, 'flight')}, so ${plural(k + 1, 'round')} will run.`, show(), vars());
    for (round = 0; round <= k; round++) {
      next = cost.slice(); hot = -1;
      s(5, `Round ${round}: routes may now use ${plural(round + 1, 'flight')}. next starts as a copy of cost. This round reads cost and writes next.`, show(), vars());
      for (let x = 0; x < flights.length; x++) {
        const [from, to, price] = flights[x]; hot = x;
        if (cost[from] === Infinity) { s(7, `Flight ${from} → ${to}: city ${from} is not reached ${round ? 'with at most ' + plural(round, 'flight') : 'without a flight'}, so cost[${from}] is ∞. Skip this flight in this round.${next[from] < Infinity ? ' The new ' + next[from] + ' in next[' + from + '] is not read: it belongs to the next round.' : ''}`, show(), vars().concat([['from', from], ['to', to]])); continue; }
        const sum = cost[from] + price, was = next[to], better = sum < was, newer = next[from] < cost[from] ? ` The new ${next[from]} in next[${from}] is not read: that route already has ${plural(round + 1, 'flight')}.` : '';
        const ask = asks < 5 && sum !== was ? { ask: { q: `Flight ${from} → ${to} costs ${price}. cost[${from}] is ${cost[from]} and next[${to}] is ${fmt(was)}. What happens?`, right: better ? `next[${to}] becomes ${sum}` : 'Nothing changes', wrong: [better ? 'Nothing changes' : `next[${to}] becomes ${sum}`] } } : {};
        if (ask.ask) asks++;
        if (better) next[to] = sum;
        s(8, better ? `Flight ${from} → ${to}: ${cost[from]} + ${price} = ${sum}, cheaper than next[${to}] = ${fmt(was)}. Write ${sum} into next[${to}].${newer}` : `Flight ${from} → ${to}: ${cost[from]} + ${price} = ${sum}, not cheaper than next[${to}] = ${was}. Nothing changes.${newer}`, show(), vars().concat([['from', from], ['to', to], ['price', price]]), ask);
      }
      cost = next; next = null; hot = -1;
      s(10, `Round ${round} is done. cost now holds the cheapest prices with at most ${plural(round + 1, 'flight')}: [${cost.map(fmt).join(', ')}].`, show(), vars());
    }
    const res = cost[dst] === Infinity ? -1 : cost[dst];
    round = k;
    s(12, res < 0 ? `cost[${dst}] is still ∞. City ${dst} cannot be reached with at most ${plural(k + 1, 'flight')}, so return −1.` : `cost[${dst}] = ${res}. That is the cheapest price from ${src} to ${dst} with at most ${plural(k, 'stop')}.`, show(), vars(), { end: true });
    F.res = res; return F;
  },
});
})();
