// Graphs, part 1: DFS and BFS on a grid, and BFS for the fewest steps.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/graph-1.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const at = (r, c) => `(${r}, ${c})`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list, spare) => { const out = [...new Set(list)].filter(x => x !== right).slice(0, 2); return out.length ? out : [spare]; };
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];   // down, up, right, left: the order every code below uses

// ---- A problem that reuses an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 200, anim: 'islands',
  ask: 'A grid holds land cells "1" and water cells "0". Land cells that touch side by side belong to one island. Count the islands.',
  signals: ['A grid where cells are joined to their four neighbours.', 'You must count groups of joined cells, not single cells.'],
  hints: ['If you count every land cell, one island is counted many times. How can each island be counted only once?', 'When the scan meets a land cell that is not marked yet, count one island. Then mark every land cell joined to it.', 'Scan all cells. On unmarked land, add 1 and run a DFS with a stack. Mark a cell when you push it, and push its unmarked land neighbours.'],
  idea: 'The search from one land cell marks its whole island and nothing else. So the scan can meet unmarked land only once per island. The number of searches started is the number of islands.',
  steps: ['Scan the grid row by row.', 'Skip water and land that is already marked.', 'On unmarked land, add 1 to the count and mark the cell.', 'Push the cell on a stack. Pop a cell, then mark and push each unmarked land neighbour.', 'When the stack is empty, the whole island is marked. Continue the scan.'],
  cx: 'O(rows × columns) time and space. Each cell is pushed at most once.',
  traps: ['Marking a cell when it is popped, not when it is pushed. The same cell can then enter the stack many times.', 'Counting diagonal neighbours. Only up, down, left and right join two land cells.', 'Checking the cell before checking the bounds. That reads outside the grid.'],
  follow: 'A recursive DFS is shorter, but a large island can overflow the call stack. BFS with a queue works the same way. If land is added over time, use union-find (305).',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 130,
  ask: 'A board holds X and O cells. A group of joined O cells is captured when no cell of the group lies on the border. Turn every captured O into X. O cells joined to the border stay.',
  signals: ['Cells in a grid are kept or changed depending on whether their group touches the border.', 'It is easier to find the cells that stay than the cells that change.'],
  hints: ['Which O cells can never be captured? Think about where they lie.', 'An O on the border is safe. Every O joined to a safe O is safe too. All other O cells are captured.', 'Run a DFS from every O on the border and mark what it reaches with a third letter. Then one pass turns marked cells back to O and all others to X.'],
  idea: 'An O stays exactly when a path of O cells joins it to the border. A search that starts on the border finds all such cells and no others. So every O the search did not mark is surrounded.',
  steps: ['Write a DFS that marks an O cell with S for safe and then visits its four neighbours.', 'Start that DFS from every cell in the left and right columns.', 'Start it from every cell in the top and bottom rows.', 'Walk the whole board: S becomes O again, every other cell becomes X.'],
  cx: 'O(rows × columns) time. O(rows × columns) space for the recursion in the worst case.',
  traps: ['Starting a search from every inner O and checking whether it reaches the border. That is slow and easy to get wrong.', 'Forgetting to turn the S marks back to O in the last pass.', 'Starting only from the corners. Every border cell must start a search.'],
  follow: 'On LeetCode the board is a grid of characters and the function returns nothing; it changes the board. For a very large board, use BFS with a queue so the recursion cannot overflow.',
  fn: 'solve',
  code: [
    'function solve(board) {',
    '  const R = board.length, C = board[0].length;',
    '  const dfs = (r, c) => {',
    "    if (r < 0 || c < 0 || r >= R || c >= C || board[r][c] !== 'O') return;",
    "    board[r][c] = 'S';                      // safe: joined to the border",
    '    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);',
    '  };',
    '  for (let r = 0; r < R; r++) { dfs(r, 0); dfs(r, C - 1); }     // left and right columns',
    '  for (let c = 0; c < C; c++) { dfs(0, c); dfs(R - 1, c); }     // top and bottom rows',
    '  for (let r = 0; r < R; r++)',
    '    for (let c = 0; c < C; c++)',
    "      board[r][c] = board[r][c] === 'S' ? 'O' : 'X';             // the rest is captured",
    '  return board;',
    '}',
  ],
  call: (f, d) => f(d.board.map(row => row.split(''))).map(row => row.join('')),
  presets: [{ board: ['XOXXX', 'XOXOX', 'XXOOX', 'OXXXX'] }, { board: ['XXXX', 'XOOX', 'XXOX', 'XOXX'] }, { board: ['OXO', 'XOX', 'OXO'] }],
  gen: () => { const rows = 3 + Math.floor(Math.random() * 2), cols = 3 + Math.floor(Math.random() * 3); return { board: Array.from({ length: rows }, () => Array.from({ length: cols }, () => (Math.random() < 0.45 ? 'O' : 'X')).join('')) }; },
  tests: [[{ board: ['XXXX', 'XOOX', 'XXOX', 'XOXX'] }, ['XXXX', 'XXXX', 'XXXX', 'XOXX']], [{ board: ['X'] }, ['X']], [{ board: ['O'] }, ['O']], [{ board: ['OOO', 'OOO', 'OOO'] }, ['OOO', 'OOO', 'OOO']], [{ board: ['XXX', 'XOX', 'XXX'] }, ['XXX', 'XXX', 'XXX']], [{ board: ['XOX', 'XOX', 'XXX'] }, ['XOX', 'XOX', 'XXX']]],
  // Independent: no search. Grow the set of safe cells again and again until nothing changes.
  brute: d => {
    const g = d.board.map(row => row.split('')), R = g.length, C = g[0].length, safe = g.map(row => row.map(() => false));
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (g[r][c] !== 'O' || safe[r][c]) continue;
        const edge = r === 0 || c === 0 || r === R - 1 || c === C - 1;
        const near = (r > 0 && safe[r - 1][c]) || (r < R - 1 && safe[r + 1][c]) || (c > 0 && safe[r][c - 1]) || (c < C - 1 && safe[r][c + 1]);
        if (edge || near) { safe[r][c] = true; changed = true; }
      }
    }
    return g.map((row, r) => row.map((v, c) => (v === 'O' && !safe[r][c] ? 'X' : v)).join(''));
  },
  run(d) {
    const g = d.board.map(row => row.split('')), Rn = g.length, Cn = g[0].length, F = [], s = rec(F), taken = g.map(row => row.map(() => false));
    let cur = null, askedEdge = false, askedIn = false, safeCount = 0;
    const show = () => [G('board (S = safe, joined to the border)', g.map((row, i) => row.map((v, j) => ({ v, c: cur && cur[0] === i && cur[1] === j ? 'on' : taken[i][j] ? 'bad' : v === 'S' ? 'hit' : v === 'X' ? 'water' : '' }))))];
    const dfs = (r, c, from) => {
      if (r < 0 || c < 0 || r >= Rn || c >= Cn || g[r][c] !== 'O') return;
      g[r][c] = 'S'; cur = [r, c]; safeCount++;
      let ask = {};
      if (!from && !askedEdge) { askedEdge = true; ask = { ask: { q: `The border cell ${at(r, c)} holds an O. Can this O be captured?`, right: 'No: it lies on the border', wrong: ['Yes, if X cells are next to it', 'Yes, if it has no O neighbour'] } }; }
      if (from && !askedIn) { askedIn = true; ask = { ask: { q: `${at(r, c)} holds an O and touches the safe cell ${at(from[0], from[1])}. What happens to it?`, right: 'It is marked S: it is safe too', wrong: ['It becomes X', 'Nothing: it is not on the border'] } }; }
      s(5, from ? `${at(r, c)} is an O next to the safe cell ${at(from[0], from[1])}. So it is joined to the border too. Mark it S.` : `The border cell ${at(r, c)} is an O. It lies on the edge, so it can never be surrounded. Mark it S.`, show(), [['r', r], ['c', c], ['safe cells', safeCount]], ask);
      for (const [x, y] of DIRS) dfs(r + x, c + y, [r, c]);
    };
    s(2, `The board has ${plural(Rn, 'row')} and ${plural(Cn, 'column')}. An O stays only if a path of O cells joins it to the border.`, show(), [['R', Rn], ['C', Cn]]);
    for (let r = 0; r < Rn; r++) { dfs(r, 0, null); dfs(r, Cn - 1, null); }
    cur = null;
    s(8, `Every cell of the left and right columns has started a search. Safe cells so far: ${safeCount}.`, show(), [['safe cells', safeCount]]);
    for (let c = 0; c < Cn; c++) { dfs(0, c, null); dfs(Rn - 1, c, null); }
    cur = null;
    s(9, `Every cell of the top and bottom rows has started a search. ${safeCount === 1 ? '1 cell carries an S' : safeCount ? safeCount + ' cells carry an S' : 'No cell carries an S'}. Every O without an S is surrounded.`, show(), [['safe cells', safeCount]]);
    let captured = 0, askedRow = false;
    for (let r = 0; r < Rn; r++) {
      let back = 0, cap = 0, capAt = -1;
      for (let c = 0; c < Cn; c++) { if (g[r][c] === 'S') back++; else if (g[r][c] === 'O') { cap++; taken[r][c] = true; if (capAt < 0) capAt = c; } }
      const ask = cap && !askedRow ? { ask: { q: `${at(r, capAt)} still holds an O. No search marked it S. What does it become?`, right: 'X: it is surrounded', wrong: ['O: it stays', 'S: it is safe'] } } : {};
      if (cap) askedRow = true;
      for (let c = 0; c < Cn; c++) g[r][c] = g[r][c] === 'S' ? 'O' : 'X';
      captured += cap;
      s(12, `Row ${r}: ${back ? plural(back, 'S cell') + ' turned back to O' : 'no S cell'}, ${cap ? plural(cap, 'unmarked O cell') + ' turned to X' : 'no O to capture'}.`, show(), [['r', r], ['captured', captured]], ask);
    }
    s(13, captured ? `Done. ${plural(captured, 'O cell')} had no path to the border and became X.` : 'Done. No O was surrounded, so the board looks the same as at the start.', show(), [['captured', captured]], { end: true });
    F.res = g.map(row => row.join('')); return F;
  },
});

DSA.problem({
  num: 417,
  ask: 'A grid gives the height of each cell of an island. The Pacific touches the top and left edges, the Atlantic the bottom and right edges. Rain flows to a neighbour that is not higher. List the cells whose water can reach both oceans.',
  signals: ['Many start cells, and the question is which of them can reach a fixed target.', 'Searching backwards from the target answers all start cells in one search.'],
  hints: ['Searching from every cell down to the oceans repeats the same work many times. Where else could a search start?', 'Start at an ocean and walk backwards, to neighbours that are the same height or higher. Every cell you reach can send water to that ocean.', 'Do one DFS from all Pacific edge cells and one from all Atlantic edge cells, each with its own table of marks. The answer is every cell marked in both tables.'],
  idea: 'Water flows from a cell to the ocean exactly when the ocean can walk back to that cell without stepping down. So one backwards search per ocean finds every cell that reaches it. A cell in both sets reaches both oceans.',
  steps: ['Make two tables of marks, one per ocean.', 'Write a DFS that stops outside the grid, on a marked cell, or on a cell lower than the one it came from.', 'Otherwise it marks the cell and visits the four neighbours.', 'Run it from the left and top edges with the Pacific table.', 'Run it from the right and bottom edges with the Atlantic table.', 'Collect every cell marked in both tables.'],
  cx: 'O(rows × columns) time and space. Each cell is marked at most once per ocean.',
  traps: ['Walking downhill in the backwards search. From the ocean you must go to the same height or higher.', 'Using one table of marks for both oceans. A cell reached from the Pacific would block the Atlantic search.', 'Using > instead of ≥ in the height test. Water also flows between cells of equal height.'],
  follow: 'The brute force searches downhill from every cell and costs O((rows × columns)²). BFS from the edges works as well as DFS and cannot overflow the call stack.',
  fn: 'pacificAtlantic',
  code: [
    'function pacificAtlantic(h) {',
    '  const R = h.length, C = h[0].length;',
    '  const pac = h.map(row => row.map(() => false));     // can reach the Pacific',
    '  const atl = h.map(row => row.map(() => false));     // can reach the Atlantic',
    '  const dfs = (r, c, seen, prev) => {                 // walk backwards: from the ocean up',
    '    if (r < 0 || c < 0 || r >= R || c >= C || seen[r][c]) return;',
    '    if (h[r][c] < prev) return;                       // lower: its water cannot come here',
    '    seen[r][c] = true;',
    '    dfs(r + 1, c, seen, h[r][c]); dfs(r - 1, c, seen, h[r][c]);',
    '    dfs(r, c + 1, seen, h[r][c]); dfs(r, c - 1, seen, h[r][c]);',
    '  };',
    '  for (let r = 0; r < R; r++) dfs(r, 0, pac, 0);          // left edge: Pacific',
    '  for (let c = 0; c < C; c++) dfs(0, c, pac, 0);          // top edge: Pacific',
    '  for (let r = 0; r < R; r++) dfs(r, C - 1, atl, 0);      // right edge: Atlantic',
    '  for (let c = 0; c < C; c++) dfs(R - 1, c, atl, 0);      // bottom edge: Atlantic',
    '  const out = [];',
    '  for (let r = 0; r < R; r++)',
    '    for (let c = 0; c < C; c++)',
    '      if (pac[r][c] && atl[r][c]) out.push([r, c]);',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.h),
  presets: [{ h: [[1, 2, 2, 3], [3, 2, 3, 4], [2, 4, 5, 3], [6, 7, 1, 4]] }, { h: [[3, 3, 3], [3, 1, 3], [3, 3, 3]] }, { h: [[2, 1], [1, 2]] }],
  gen: () => { const rows = 2 + Math.floor(Math.random() * 3), cols = 2 + Math.floor(Math.random() * 4); return { h: Array.from({ length: rows }, () => R(cols, 1, 5)) }; },
  tests: [
    [{ h: [[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]] }, [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]]],
    [{ h: [[1]] }, [[0, 0]]],
    [{ h: [[2, 1], [1, 2]] }, [[0, 0], [0, 1], [1, 0], [1, 1]]],
    [{ h: [[1, 2, 3]] }, [[0, 0], [0, 1], [0, 2]]],
    [{ h: [[3, 3, 3], [3, 1, 3], [3, 3, 3]] }, [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]]],
  ],
  same: DSA.same.unordered,
  // Independent: follow the water downhill from every single cell and see which edges it touches.
  brute: d => {
    const h = d.h, R = h.length, C = h[0].length, out = [];
    for (let r0 = 0; r0 < R; r0++) for (let c0 = 0; c0 < C; c0++) {
      const wet = new Set([r0 * C + c0]), todo = [[r0, c0]]; let p = false, a = false;
      while (todo.length) {
        const [r, c] = todo.shift();
        if (r === 0 || c === 0) p = true;
        if (r === R - 1 || c === C - 1) a = true;
        [[r, c - 1], [r, c + 1], [r - 1, c], [r + 1, c]].forEach(([x, y]) => { if (x >= 0 && y >= 0 && x < R && y < C && h[x][y] <= h[r][c] && !wet.has(x * C + y)) { wet.add(x * C + y); todo.push([x, y]); } });
      }
      if (p && a) out.push([r0, c0]);
    }
    return out;
  },
  run(d) {
    const h = d.h, Rn = h.length, Cn = h[0].length, F = [], s = rec(F);
    const pac = h.map(row => row.map(() => false)), atl = h.map(row => row.map(() => false));
    let cur = null, sea = '', yes = 0, no = 0, final = false;
    const count = t => t.reduce((n, row) => n + row.filter(Boolean).length, 0);
    const grid = (label, seen, name, colour) => G(label, h.map((row, i) => row.map((v, j) => ({ v, c: cur && sea === name && cur[0] === i && cur[1] === j ? 'on' : seen[i][j] ? colour : '' }))));
    const show = () => [grid('heights: shaded cells can reach the Pacific (top and left)', pac, 'Pacific', 'isl0'), grid('heights: shaded cells can reach the Atlantic (bottom and right)', atl, 'Atlantic', 'isl2')].concat(final ? [G('answer: cells shaded in both grids', h.map((row, i) => row.map((v, j) => ({ v, c: pac[i][j] && atl[i][j] ? 'hit' : 'out' }))))] : []);
    const vars = () => [['Pacific cells', count(pac)], ['Atlantic cells', count(atl)]];
    const dfs = (r, c, seen, prev, from, edge) => {
      if (r < 0 || c < 0 || r >= Rn || c >= Cn || seen[r][c]) return;
      const q = from ? { ask: { q: `The search for the ${sea} stands on ${at(from[0], from[1])}, height ${prev}. Its neighbour ${at(r, c)} has height ${h[r][c]}. Does the search step onto it?`, right: h[r][c] < prev ? 'No: the neighbour is lower' : 'Yes: the neighbour is not lower', wrong: [h[r][c] < prev ? 'Yes: the neighbour is not lower' : 'No: the neighbour is lower'] } } : {};
      if (h[r][c] < prev) {
        if (no < 2) { no++; const keep = cur; cur = [r, c]; s(7, `${at(r, c)} has height ${h[r][c]}, lower than ${prev} at ${at(from[0], from[1])}. Water cannot flow up from ${h[r][c]} to ${prev}, so the search does not go there.`, show(), vars(), q); cur = keep; }
        return;
      }
      seen[r][c] = true; cur = [r, c];
      const useAsk = from && yes < 2; if (useAsk) yes++;
      s(8, from ? `${at(r, c)} has height ${h[r][c]}, not lower than ${prev} at ${at(from[0], from[1])}. Its water can flow to ${at(from[0], from[1])} and on to the ${sea}. Mark it.` : `${at(r, c)} lies on the ${edge} edge, so it touches the ${sea}. Mark it.`, show(), vars(), useAsk ? q : {});
      for (const [x, y] of DIRS) dfs(r + x, c + y, seen, h[r][c], [r, c], edge);
    };
    s(4, 'Two tables of marks, one per ocean. Each search starts at an ocean and walks backwards, to cells of the same height or higher.', show(), vars());
    sea = 'Pacific'; yes = 0; no = 0;
    for (let r = 0; r < Rn; r++) dfs(r, 0, pac, 0, null, 'left');
    cur = null; s(12, `Every cell of the left edge has started a Pacific search. ${plural(count(pac), 'cell')} can reach the Pacific so far.`, show(), vars());
    for (let c = 0; c < Cn; c++) dfs(0, c, pac, 0, null, 'top');
    cur = null; s(13, `The top edge is done too. In total ${plural(count(pac), 'cell')} can reach the Pacific.`, show(), vars());
    sea = 'Atlantic'; yes = 0; no = 0;
    for (let r = 0; r < Rn; r++) dfs(r, Cn - 1, atl, 0, null, 'right');
    cur = null; s(14, `Every cell of the right edge has started an Atlantic search. ${plural(count(atl), 'cell')} can reach the Atlantic so far.`, show(), vars());
    for (let c = 0; c < Cn; c++) dfs(Rn - 1, c, atl, 0, null, 'bottom');
    cur = null; s(15, `The bottom edge is done too. In total ${plural(count(atl), 'cell')} can reach the Atlantic.`, show(), vars());
    const out = [];
    for (let r = 0; r < Rn; r++) for (let c = 0; c < Cn; c++) if (pac[r][c] && atl[r][c]) out.push([r, c]);
    final = true;
    s(19, `${plural(out.length, 'cell')} carry a mark in both tables. Water from these cells reaches both oceans.`, show(), vars().concat([['both', out.length]]), { ask: { q: 'Both searches are finished. Which cells go into the answer?', right: 'Cells marked in both tables', wrong: ['Cells marked in at least one table', 'Only cells on an edge'] } });
    s(20, `Return ${out.length <= 8 ? out.map(p => at(p[0], p[1])).join(', ') : plural(out.length, 'cell')}.`, show(), [['both', out.length]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 695,
  ask: 'A grid holds 1 for land and 0 for water. Land cells that touch side by side form one island. Return the number of cells in the largest island, or 0 if there is no land.',
  signals: ['Groups of joined cells in a grid, and you need a number per group.', 'The search itself can return the size of the group it visits.'],
  hints: ['You know how to count islands. What else must the search report for each island?', 'Let the search return a number: 1 for the cell it stands on, plus what the searches from its four neighbours return.', 'Scan the grid. On a land cell, run a DFS that sets the cell to 0 and returns 1 plus the areas of its four neighbours. Keep the largest result.'],
  idea: 'The DFS visits every cell of one island exactly once, because it sinks each cell before moving on. Each call adds 1 for its own cell, so the sum is the area. Every island is measured once, and the largest sum is the answer.',
  steps: ['Write area(r, c): outside the grid or on water it returns 0.', 'Otherwise set the cell to 0, so it is never counted again.', 'Return 1 plus the areas from the four neighbours.', 'Scan the grid. On every land cell, call area and keep the largest result in best.', 'Return best.'],
  cx: 'O(rows × columns) time. O(rows × columns) space for the recursion in the worst case.',
  traps: ['Sinking the cell after the four calls, not before. The neighbours then call back and the recursion never ends.', 'Returning 1 from water or from outside the grid. Those calls must return 0.', 'Changing the input when the interviewer wants it kept. Use a separate table of marks then.'],
  follow: 'If the grid must stay unchanged, keep a seen table. For a huge island, use a stack or a queue and count the cells you pop. Union-find with sizes also works.',
  fn: 'maxAreaOfIsland',
  code: [
    'function maxAreaOfIsland(grid) {',
    '  const R = grid.length, C = grid[0].length;',
    '  const area = (r, c) => {',
    '    if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] !== 1) return 0;',
    '    grid[r][c] = 0;                    // sink the cell: it is counted once',
    '    return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1);',
    '  };',
    '  let best = 0;',
    '  for (let r = 0; r < R; r++)',
    '    for (let c = 0; c < C; c++)',
    '      if (grid[r][c] === 1) best = Math.max(best, area(r, c));',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.grid),
  presets: [{ grid: [[0, 1, 0, 0, 1], [1, 1, 0, 0, 1], [0, 0, 0, 1, 1], [1, 0, 0, 0, 0]] }, { grid: [[1, 1, 0], [0, 1, 1], [0, 0, 1]] }, { grid: [[0, 0], [0, 0]] }],
  gen: () => { const rows = 2 + Math.floor(Math.random() * 3), cols = 2 + Math.floor(Math.random() * 4); return { grid: Array.from({ length: rows }, () => Array.from({ length: cols }, () => (Math.random() < 0.45 ? 1 : 0))) }; },
  tests: [[{ grid: [[0, 1, 0, 0, 1], [1, 1, 0, 0, 1], [0, 0, 0, 1, 1], [1, 0, 0, 0, 0]] }, 4], [{ grid: [[0]] }, 0], [{ grid: [[1]] }, 1], [{ grid: [[1, 0, 1], [0, 1, 0], [1, 0, 1]] }, 1], [{ grid: [[1, 1], [1, 1]] }, 4], [{ grid: [[1, 1, 0, 1, 1, 1]] }, 3]],
  // Independent: no search. Every land cell takes the smallest label among its neighbours until nothing changes.
  brute: d => {
    const g = d.grid, R = g.length, C = g[0].length, lab = g.map((row, r) => row.map((v, c) => (v ? r * C + c : -1)));
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (lab[r][c] < 0) continue;
        for (const [x, y] of [[r, c - 1], [r, c + 1], [r - 1, c], [r + 1, c]]) if (x >= 0 && y >= 0 && x < R && y < C && lab[x][y] >= 0 && lab[x][y] < lab[r][c]) { lab[r][c] = lab[x][y]; changed = true; }
      }
    }
    const size = {}; let best = 0;
    lab.forEach(row => row.forEach(v => { if (v >= 0) { size[v] = (size[v] || 0) + 1; best = Math.max(best, size[v]); } }));
    return best;
  },
  run(d) {
    const g = d.grid.map(row => row.slice()), Rn = g.length, Cn = g[0].length, F = [], s = rec(F), id = g.map(row => row.map(() => 0));
    let best = 0, bestId = 0, isl = 0, cells = 0, cur = null, done = false;
    const show = () => [G('grid (colour = island already sunk to 0)', g.map((row, i) => row.map((v, j) => ({ v, c: cur && cur[0] === i && cur[1] === j ? 'on' : done && id[i][j] === bestId && bestId ? 'hit' : id[i][j] ? `isl${(id[i][j] - 1) % 6}` : v === 1 ? '' : 'water' }))))];
    const vars = () => [['best', best]].concat(isl ? [['cells in this island', cells]] : []);
    const area = (r, c) => {
      if (r < 0 || c < 0 || r >= Rn || c >= Cn || g[r][c] !== 1) return 0;
      g[r][c] = 0; id[r][c] = isl; cells++; cur = [r, c];
      s(5, `${at(r, c)} is land. Set it to 0 so no other call counts it again. Cells of this island so far: ${cells}.`, show(), vars());
      const part = DIRS.map(([x, y]) => area(r + x, c + y)), total = 1 + part[0] + part[1] + part[2] + part[3];
      cur = [r, c];
      s(6, `The call for ${at(r, c)} returns 1 + ${part[0]} (down) + ${part[1]} (up) + ${part[2]} (right) + ${part[3]} (left) = ${total}.`, show(), vars().concat([['returns', total]]));
      return total;
    };
    s(8, 'best = 0. Scan the grid row by row. Every land cell the scan meets belongs to an island that is not measured yet.', show(), vars());
    for (let r = 0; r < Rn; r++) for (let c = 0; c < Cn; c++) {
      if (g[r][c] !== 1) continue;
      isl++; cells = 0;
      const a = area(r, c), was = best, right = String(Math.max(best, a));
      if (a > best) { best = a; bestId = isl; }
      cur = null;
      s(11, a > was ? `The island found at ${at(r, c)} has area ${a}. That beats ${was}, so best = ${a}.` : `The island found at ${at(r, c)} has area ${a}. That does not beat ${was}, so best stays ${was}.`, show(), vars(), isl <= 3 ? { ask: { q: `The island found at ${at(r, c)} has area ${a}. best was ${was}. What is best now?`, right, wrong: others(right, [String(a + was), String(Math.min(a, was)), String(Math.max(a, was) + 1)], '0') } } : {});
    }
    done = true; cur = null;
    s(12, best ? `No land is left. The largest island has ${plural(best, 'cell')}.` : 'The grid has no land, so the answer is 0.', show(), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 127,
  ask: 'Change beginWord into endWord. Each move changes one letter, and every new word must be in the word list. Return the number of words in the shortest chain, counting both ends, or 0 if no chain exists.',
  signals: ['The fewest moves from a start state to a goal state.', 'Every move costs the same, so the states form a graph without weights.'],
  hints: ['Think of every word as a point. Two words are joined when they differ in one letter. What does the question ask for in that picture?', 'It asks for the shortest path, and all moves cost the same. A search that goes level by level finds the nearest words first.', 'Run BFS from beginWord. For each word, try every letter at every position and keep the results that are still in the set. Remove a word from the set when you first reach it.'],
  idea: 'BFS reaches words in order of distance: first all words one move away, then two moves, and so on. So the first time it meets endWord, no shorter chain exists. Removing a word when it is first reached is safe, because a later visit could only be longer.',
  steps: ['Put the word list into a set. If endWord is not in it, return 0.', 'Start a queue with beginWord and set steps = 1.', 'For each word in the queue: if it is endWord, return steps.', 'Build every word that differs in one letter. If it is in the set, remove it and add it to the next level.', 'When the level is done, the next level becomes the queue and steps grows by 1.', 'If the queue runs empty, return 0.'],
  cx: 'O(n × L² × 26) time, O(n × L) space. n is the number of words and L their length. Each word has L × 26 candidates, and building one costs O(L).',
  traps: ['Returning the number of moves. The answer counts words, so it starts at 1.', 'Marking a word as used when it leaves the queue, not when it enters. The same word then enters the queue many times.', 'Comparing every pair of words to build the graph. With 5000 words that is far slower than trying 26 letters per position.', 'Forgetting that endWord must be in the list, while beginWord need not be.'],
  follow: 'Bidirectional BFS searches from both ends and always grows the smaller side. It visits far fewer words. Word Ladder II (126) asks for all shortest chains: keep the parents of each word per level.',
  fn: 'ladderLength',
  code: [
    'function ladderLength(beginWord, endWord, wordList) {',
    '  const words = new Set(wordList);            // words not reached yet',
    '  if (!words.has(endWord)) return 0;',
    '  words.delete(beginWord);',
    '  let queue = [beginWord], steps = 1;         // steps = words in the chain so far',
    '  while (queue.length) {',
    '    const next = [];',
    '    for (const word of queue) {',
    '      if (word === endWord) return steps;',
    '      for (let i = 0; i < word.length; i++) {',
    '        for (let c = 97; c <= 122; c++) {     // every letter a..z at position i',
    '          const cand = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1);',
    '          if (words.has(cand)) { words.delete(cand); next.push(cand); }',
    '        }',
    '      }',
    '    }',
    '    queue = next; steps++;                    // one level deeper',
    '  }',
    '  return 0;',
    '}',
  ],
  call: (f, d) => f(d.begin, d.end, d.list),
  presets: [{ begin: 'hit', end: 'cog', list: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'] }, { begin: 'cat', end: 'dog', list: ['cot', 'bat', 'cog', 'dog', 'hat'] }, { begin: 'hit', end: 'cog', list: ['hot', 'dot', 'dog', 'lot', 'log'] }],
  gen: () => {
    const pool = ['hit', 'hot', 'dot', 'dog', 'cog', 'lot', 'log', 'hog', 'cot', 'hat', 'cat', 'bat', 'bot', 'bog', 'big', 'bit', 'dig', 'hut'];
    const near = (a, b) => a.split('').filter((ch, i) => ch !== b[i]).length === 1;
    const path = [pick(pool)], len = 1 + Math.floor(Math.random() * 4);
    for (let k = 0; k < len; k++) { const opts = pool.filter(w => !path.includes(w) && near(w, path[path.length - 1])); if (!opts.length) break; path.push(pick(opts)); }
    const begin = path[0], end = path.length > 1 ? path[path.length - 1] : pick(pool.filter(w => w !== begin));
    let list = path.slice(1);
    for (let k = Math.floor(Math.random() * 3); k > 0; k--) { const w = pick(pool); if (w !== begin && !list.includes(w)) list.push(w); }
    if (Math.random() < 0.12) list = list.filter(w => w !== end);
    if (Math.random() < 0.2 && list.length > 2) list.splice(Math.floor(Math.random() * list.length), 1);
    if (Math.random() < 0.15) list.push(begin);
    if (!list.length) list.push(pick(pool.filter(w => w !== begin)));
    return { begin, end, list: list.sort(() => Math.random() - 0.5) };
  },
  tests: [[{ begin: 'hit', end: 'cog', list: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'] }, 5], [{ begin: 'hit', end: 'cog', list: ['hot', 'dot', 'dog', 'lot', 'log'] }, 0], [{ begin: 'a', end: 'c', list: ['a', 'b', 'c'] }, 2], [{ begin: 'hot', end: 'dog', list: ['hot', 'dog'] }, 0], [{ begin: 'hit', end: 'hot', list: ['hot'] }, 2], [{ begin: 'cat', end: 'dog', list: ['cot', 'bat', 'cog', 'dog', 'hat'] }, 4]],
  // Independent: compare every pair of words, then shortest paths between all pairs (Floyd-Warshall).
  brute: d => {
    const w = [d.begin].concat(d.list.filter((x, i) => x !== d.begin && d.list.indexOf(x) === i)), n = w.length, t = w.indexOf(d.end);
    if (t < 0) return 0;
    const diff = (a, b) => { let k = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) k++; return k; };
    const dist = w.map((a, i) => w.map((b, j) => (i === j ? 0 : a.length === b.length && diff(a, b) === 1 ? 1 : Infinity)));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (dist[i][k] + dist[k][j] < dist[i][j]) dist[i][j] = dist[i][k] + dist[k][j];
    return dist[0][t] === Infinity ? 0 : dist[0][t] + 1;
  },
  run(d) {
    const begin = d.begin, end = d.end, F = [], s = rec(F), words = new Set(d.list);
    const all = [begin].concat(d.list.filter((x, i) => x !== begin && d.list.indexOf(x) === i)), n = all.length;
    const near = (a, b) => a.length === b.length && a.split('').filter((ch, i) => ch !== b[i]).length === 1;
    const level = {}, used = [];
    let queue = [], next = [], steps = 1, cur = '', asked = 0;
    const pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (near(all[i], all[j])) pairs.push([i, j]);
    const show = () => [
      GR('words (a line joins two words that differ in one letter; label = level)', all.map((w, i) => ({ id: i, v: w, x: n === 1 ? 0.5 : 0.5 - 0.46 * Math.cos((2 * Math.PI * i) / n), y: n === 1 ? 0.5 : 0.46 - 0.46 * Math.sin((2 * Math.PI * i) / n), c: w === cur ? 'on' : next.includes(w) ? 'sel' : level[w] ? 'pre' : '', lab: (level[w] ? 'level ' + level[w] : '') + (w === end ? (level[w] ? ', ' : '') + 'end' : '') })), pairs.map(([a, b]) => ({ a, b, c: used.some(u => (u[0] === a && u[1] === b) || (u[0] === b && u[1] === a)) ? 'on' : 'pre' }))),
      L('queue (this level)', queue, 'queue'), L('next level', next), L('words not reached yet', [...words]),
    ];
    const vars = () => [['steps', steps]].concat(cur ? [['word', cur]] : []);
    const fin = res => { F.res = res; return F; };
    s(2, `The set holds the ${plural(words.size, 'word')} of the list. A word leaves the set when the search first reaches it.`, show(), [['endWord', end]]);
    if (!words.has(end)) { s(3, `"${end}" is not in the list, so no chain can end there. Return 0.`, show(), [['endWord', end]], { end: true }); return fin(0); }
    words.delete(begin); queue = [begin]; level[begin] = 1;
    s(5, `The queue starts with "${begin}". steps = 1, because the chain already holds one word.`, show(), vars());
    while (queue.length) {
      next = [];
      for (const word of queue) {
        cur = word;
        if (word === end) { s(9, `"${word}" is the end word. BFS reached it on level ${steps}, and no shorter chain exists. Return ${steps}.`, show(), vars(), { end: true }); return fin(steps); }
        s(9, `"${word}" is not the end word "${end}". Look at the words one letter away from it.`, show(), vars());
        const before = [...words], found = [];
        for (let i = 0; i < word.length; i++) for (let c = 97; c <= 122; c++) {
          const cand = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1);
          if (words.has(cand)) { words.delete(cand); next.push(cand); found.push(cand); level[cand] = steps + 1; used.push([all.indexOf(word), all.indexOf(cand)]); }
        }
        const right = found.length ? found.join(', ') : 'None', far = before.filter(w => !found.includes(w));
        const ask = asked < 4 && before.length ? { ask: { q: `Which words that are not reached yet differ from "${word}" in one letter?`, right, wrong: others(right, [far.length ? far[0] : 'None', found.length ? 'None' : far.slice(0, 2).join(', '), found.concat(far.slice(0, 1)).join(', ')].filter(Boolean), 'All of them') } } : {};
        asked++;
        s(13, found.length ? `One letter changed in "${word}" gives ${found.map(w => '"' + w + '"').join(', ').replace(/, ("[^"]*")$/, ' and $1')}. ${found.length > 1 ? 'They leave' : 'It leaves'} the set and ${found.length > 1 ? 'join' : 'joins'} the next level, ${steps + 1} words from the start.` : `No word still in the set differs from "${word}" in one letter. Nothing is added.`, show(), vars(), ask);
      }
      queue = next; next = []; steps++; cur = '';
      s(17, queue.length ? `Level ${steps - 1} is finished. The queue is now ${queue.map(w => '"' + w + '"').join(', ')} and steps = ${steps}.` : `Level ${steps - 1} is finished, and the next level is empty. The queue is empty.`, show(), vars());
    }
    s(19, `The queue ran empty and "${end}" was never reached. No chain exists, so return 0.`, show(), [['steps', steps]], { end: true });
    return fin(0);
  },
});

DSA.problem({
  num: 286,
  ask: 'A grid holds walls (−1), gates (0) and empty rooms (2147483647, used as infinity). Fill each empty room with the number of steps to its nearest gate. Steps go up, down, left or right. A room that reaches no gate keeps infinity.',
  signals: ['Distance to the nearest of several sources in a grid.', 'Every step costs the same, so BFS gives the shortest distance.'],
  hints: ['A BFS from one room finds its nearest gate. That is one search per room. Can the search run the other way?', 'Start from the gates. If all gates start at the same time, each room is first reached by its nearest gate.', 'Put every gate in the queue. Go level by level. An empty neighbour gets the distance of the current cell plus 1 and joins the next level. Cells that already hold a number are skipped.'],
  idea: 'BFS from all gates at once spreads like water rising from every gate together. A room at distance k from its nearest gate is filled on level k. Nothing can reach it sooner, and later levels only carry larger numbers. So the first number written is the right one.',
  steps: ['Collect every gate in a queue.', 'Take the cells of the current level one by one and look at their four neighbours.', 'Skip a neighbour that is outside the grid or does not hold infinity. That covers walls, gates and rooms already filled.', 'Otherwise write the distance of the current cell plus 1 and add the neighbour to the next level.', 'The next level becomes the queue. Stop when it is empty.'],
  cx: 'O(rows × columns) time and space. Every room enters the queue at most once.',
  traps: ['One BFS per gate, or one per room. That costs O((rows × columns)²).', 'Adding a room to the queue without writing its distance at once. It can then be added again by another neighbour.', 'Adding 1 to a cell that still holds infinity. In a 32-bit language that overflows. Only gates and filled rooms may enter the queue.'],
  follow: 'The real function gets the grid, returns nothing and changes the grid. This page returns the grid so it can be checked. The same many-source BFS solves 994 Rotting Oranges and 542 01 Matrix.',
  fn: 'wallsAndGates',
  code: [
    'function wallsAndGates(rooms) {',
    '  const INF = 2147483647, R = rooms.length, C = rooms[0].length;',
    '  let queue = [];',
    '  for (let r = 0; r < R; r++)',
    '    for (let c = 0; c < C; c++)',
    '      if (rooms[r][c] === 0) queue.push([r, c]);      // every gate starts at once',
    '  while (queue.length) {',
    '    const next = [];',
    '    for (const [r, c] of queue) {',
    '      for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {',
    '        if (a < 0 || b < 0 || a >= R || b >= C || rooms[a][b] !== INF) continue;',
    '        rooms[a][b] = rooms[r][c] + 1;      // the first visit is the shortest way',
    '        next.push([a, b]);',
    '      }',
    '    }',
    '    queue = next;                           // one step further from the gates',
    '  }',
    '  return rooms;',
    '}',
  ],
  call: (f, d) => f(d.rooms),
  presets: [
    { rooms: [[2147483647, -1, 0, 2147483647], [2147483647, 2147483647, 2147483647, -1], [2147483647, -1, 2147483647, -1], [0, -1, 2147483647, 2147483647]] },
    { rooms: [[0, 2147483647, 2147483647, 2147483647, 0], [2147483647, -1, 2147483647, -1, 2147483647], [2147483647, 2147483647, 2147483647, 2147483647, 2147483647]] },
    { rooms: [[2147483647, -1, 0], [2147483647, -1, 2147483647]] },
  ],
  gen: () => { const rows = 2 + Math.floor(Math.random() * 3), cols = 2 + Math.floor(Math.random() * 4); return { rooms: Array.from({ length: rows }, () => Array.from({ length: cols }, () => { const x = Math.random(); return x < 0.13 ? 0 : x < 0.35 ? -1 : 2147483647; })) }; },
  tests: [
    [{ rooms: [[2147483647, -1, 0, 2147483647], [2147483647, 2147483647, 2147483647, -1], [2147483647, -1, 2147483647, -1], [0, -1, 2147483647, 2147483647]] }, [[3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]]],
    [{ rooms: [[2147483647]] }, [[2147483647]]],
    [{ rooms: [[0]] }, [[0]]],
    [{ rooms: [[-1]] }, [[-1]]],
    [{ rooms: [[0, 2147483647, 2147483647]] }, [[0, 1, 2]]],
    [{ rooms: [[2147483647, -1, 0]] }, [[2147483647, -1, 0]]],
    [{ rooms: [[0, 2147483647, 2147483647, 2147483647, 0]] }, [[0, 1, 2, 1, 0]]],
  ],
  // Independent: no queue. Lower every room to (smallest neighbour + 1) again and again until nothing changes.
  brute: d => {
    const g = d.rooms.map(row => row.slice()), R = g.length, C = g[0].length;
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (g[r][c] <= 0) continue;
        for (const [x, y] of [[r, c - 1], [r, c + 1], [r - 1, c], [r + 1, c]]) if (x >= 0 && y >= 0 && x < R && y < C && g[x][y] >= 0 && g[x][y] + 1 < g[r][c]) { g[r][c] = g[x][y] + 1; changed = true; }
      }
    }
    return g;
  },
  run(d) {
    const INF = 2147483647, g = d.rooms.map(row => row.slice()), Rn = g.length, Cn = g[0].length, F = [], s = rec(F);
    let queue = [], next = [], cur = null, from = null, level = 0, fills = 0, skips = 0;
    const has = (list, i, j) => list.some(p => p[0] === i && p[1] === j);
    const show = () => [
      G('rooms (G = gate, █ = wall, ∞ = empty room not reached yet)', g.map((row, i) => row.map((v, j) => ({ v: v === -1 ? '█' : v === 0 ? 'G' : v === INF ? '∞' : v, c: cur && cur[0] === i && cur[1] === j ? 'on' : from && from[0] === i && from[1] === j ? 'sel' : v === -1 ? 'pre' : v === 0 ? 'hit' : v === INF ? '' : has(next, i, j) ? 'isl2' : 'isl0' })))),
      L('queue (this level)', queue.map(p => at(p[0], p[1])), 'queue'), L('next level', next.map(p => at(p[0], p[1]))),
    ];
    const vars = () => [['distance of this level', level]];
    s(3, 'The queue is empty at first. The search will start from the gates, not from the rooms.', show(), []);
    for (let r = 0; r < Rn; r++) for (let c = 0; c < Cn; c++) if (g[r][c] === 0) queue.push([r, c]);
    s(6, queue.length ? `The scan found ${plural(queue.length, 'gate')}: ${queue.map(p => at(p[0], p[1])).join(', ')}. ${queue.length === 1 ? 'It enters' : 'All of them enter'} the queue with distance 0.` : 'The scan found no gate, so the queue stays empty and no room can be filled.', show(), vars());
    while (queue.length) {
      next = [];
      for (const [r, c] of queue) {
        for (const [x, y] of DIRS) {
          const a = r + x, b = c + y;
          if (a < 0 || b < 0 || a >= Rn || b >= Cn) continue;
          if (g[a][b] !== INF) {
            if (g[a][b] >= g[r][c] && g[a][b] > 0 && skips < 2) { skips++; from = [r, c]; cur = [a, b]; s(11, `${at(a, b)} already holds ${g[a][b]}. BFS reached it earlier, so ${g[a][b]} is already its shortest distance. Skip it.`, show(), vars(), { ask: { q: `${at(r, c)} has distance ${g[r][c]}. Its neighbour ${at(a, b)} already holds ${g[a][b]}. Is ${at(a, b)} changed?`, right: 'No: it already holds its shortest distance', wrong: [`Yes: it becomes ${g[r][c] + 1 === g[a][b] ? g[a][b] + 1 : g[r][c] + 1}`, 'Yes: it joins the next level a second time'] } }); }
            continue;
          }
          const dist = g[r][c] + 1, right = String(dist);
          const ask = fills < 3 ? { ask: { q: `${at(r, c)} is ${g[r][c] === 0 ? 'a gate, distance 0' : plural(g[r][c], 'step') + ' from a gate'}. Its neighbour ${at(a, b)} is an empty room. Which number is written there?`, right, wrong: others(right, [String(dist + 1), String(g[r][c]), '0'], '∞') } } : {};
          fills++;
          g[a][b] = dist; next.push([a, b]); from = [r, c]; cur = [a, b];
          s(13, `${at(a, b)} is an empty room next to ${at(r, c)}, which is ${g[r][c] === 0 ? 'a gate' : plural(g[r][c], 'step') + ' from a gate'}. Write ${dist} and add ${at(a, b)} to the next level.`, show(), vars(), ask);
        }
      }
      queue = next; next = []; cur = null; from = null; level++;
      s(16, queue.length ? `Every room at distance ${level} is filled. ${queue.length === 1 ? 'That 1 room forms' : 'These ' + queue.length + ' rooms form'} the new queue.` : `No new room was reached from distance ${level - 1}. The queue is empty, so the loop ends.`, show(), vars());
    }
    const lost = g.reduce((k, row) => k + row.filter(v => v === INF).length, 0);
    s(18, lost ? `Done. ${plural(lost, 'room')} cannot reach any gate and ${lost === 1 ? 'keeps' : 'keep'} infinity. Every other room holds its shortest distance.` : 'Done. Every empty room holds the distance to its nearest gate.', show(), [], { end: true });
    F.res = g; return F;
  },
});
})();
