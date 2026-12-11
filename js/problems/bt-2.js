// Recursion and backtracking, part 2: placing with rules, cutting into valid pieces, one choice per position.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/bt-2.js
(() => {
const KEYS = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
// A Predict question is given to the first frame recorded after it is set, then it is used up.
const once = ask => () => { const a = ask; ask = null; return a ? { ask: a } : {}; };

// ---- A problem that reuses an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 51, anim: 'queens',
  ask: 'Put n queens on an n × n chess board so that no two queens share a row, a column or a diagonal. Return every board that works.',
  signals: ['Items must be placed on a grid, and each new item must not break a rule with the earlier ones.', 'n is very small (up to 9), so trying placements with early stops is expected.'],
  hints: ['Two queens can never share a row. So how many queens does each row get?', 'Go row by row and pick a column. Reject a square at once if an earlier queen attacks it.', 'Keep three sets: used columns, used r − c diagonals and used r + c diagonals. Add to them when you place, and delete when you come back.'],
  idea: 'Every valid board has exactly one queen per row, so choosing one column per row reaches all of them. A square that is already attacked can never be part of a valid board, so stopping there loses nothing.',
  steps: ['place(r) fills row r. If r equals n, every row has a queen: count or record the board.', 'For each column c, skip it if c, r − c or r + c is already in its set.', 'Otherwise add the three marks and call place(r + 1).', 'After the call returns, delete the three marks and try the next column.'],
  cx: 'About O(n!) time, because each row has fewer free columns than the row before. O(n) space for the sets and the recursion.',
  traps: ['Forgetting to delete the three marks after the call returns. Later columns then look attacked when they are not.', 'Using one set for both diagonal directions. On one diagonal r − c stays the same, on the other r + c does.', 'The code shown counts the boards. The real problem wants the boards, so keep the column of each row and build the strings at r = n.'],
  follow: 'To return the boards, store the queen column of each row in an array. At r = n, turn each column into a row string of dots with one Q. Problem 52 asks only for the count.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 22,
  ask: 'Given n, return every string made of n opening and n closing round brackets that is correctly nested. For n = 2 the answers are (()) and ()().',
  signals: ['You must list every valid string, not count them.', 'The string is built one character at a time, and a rule says which characters are allowed next.'],
  hints: ['Building all strings and testing each one wastes time. Can you avoid ever writing a wrong bracket?', 'Count the opening and closing brackets used so far. These two numbers decide what may come next.', 'Add an opening bracket while fewer than n are used. Add a closing bracket while fewer are closed than opened. Save the string at length 2n.'],
  idea: 'A string is valid when no prefix closes more than it opens, and the totals are n each. The two rules keep every prefix valid, so every full string is valid. Every valid string is reached, because each of its prefixes passes both rules.',
  steps: ['Keep the path and two counts: open and close.', 'If the path has 2n characters, save it.', 'If open < n: add "(", recurse with open + 1, remove it.', 'If close < open: add ")", recurse with close + 1, remove it.'],
  cx: 'O(4ⁿ / √n) time: there are about 4ⁿ / (n√n) answers, and each has length 2n. O(n) space for the recursion, besides the answer.',
  traps: ['Checking close < n in place of close < open. That allows ")(", which is not valid.', 'Using else between the two rules. Both brackets are often allowed, and both branches must be tried.', 'Forgetting to remove the bracket after the call returns, so the path keeps growing.'],
  follow: 'How many answers are there? The Catalan numbers: 1, 2, 5, 14, 42. They may also ask for a version that passes a new string down, which needs no removal step.',
  fn: 'generateParenthesis',
  code: [
    'function generateParenthesis(n) {',
    '  const out = [], path = [];',
    '  const go = (open, close) => {',
    "    if (path.length === 2 * n) { out.push(path.join('')); return; }",
    '    if (open < n) {                 // rule 1: at most n opening brackets',
    "      path.push('(');",
    '      go(open + 1, close);',
    '      path.pop();',
    '    }',
    '    if (close < open) {             // rule 2: a closing bracket needs a partner',
    "      path.push(')');",
    '      go(open, close + 1);',
    '      path.pop();',
    '    }',
    '  };',
    '  go(0, 0);',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.n),
  presets: [{ n: 3 }, { n: 2 }, { n: 1 }],
  // n is the only real input. `sample` is ignored by the code: the check wants 20 different random inputs.
  gen: () => ({ n: 1 + Math.floor(Math.random() * 4), sample: 1 + Math.floor(Math.random() * 20) }),
  tests: [[{ n: 1 }, ['()']], [{ n: 2 }, ['(())', '()()']], [{ n: 3 }, ['((()))', '(()())', '(())()', '()(())', '()()()']]],
  same: DSA.same.unordered,
  // Slow and independent: write all 2^(2n) bracket strings and keep the ones whose balance never goes below zero.
  brute: d => { const len = 2 * d.n, out = []; for (let m = 0; m < 1 << len; m++) { let str = '', bal = 0, ok = true; for (let i = len - 1; i >= 0; i--) { const close = (m >> i) & 1; str += close ? ')' : '('; bal += close ? -1 : 1; if (bal < 0) ok = false; } if (ok && bal === 0) out.push(str); } return out; },
  run(d) {
    const n = d.n, F = [], s = rec(F), out = [], path = []; let asks = 0;
    const show = (hot, c) => [A('path', Array.from({ length: 2 * n }, (_, i) => (i < path.length ? path[i] : '·')), { cls: i => (i === hot ? c : i < path.length ? 'sel' : '') }), L('out', out)];
    s(2, `The answer strings have ${2 * n} places. The path starts empty and grows one bracket at a time.`, show(-1), [['n', n]]);
    const go = (open, close) => {
      const vars = [['open', open], ['close', close], ['n', n]];
      if (path.length === 2 * n) { out.push(path.join('')); s(4, `All ${2 * n} places are filled. Save "${path.join('')}" as answer ${out.length}.`, show(-1), vars); return; }
      const canO = open < n, canC = close < open, names = ['Both "(" and ")"', 'Only "("', 'Only ")"'], right = canO && canC ? names[0] : canO ? names[1] : names[2];
      const take = once(asks < 5 ? { q: `The path is "${path.join('')}": open = ${open}, close = ${close}, n = ${n}. Which brackets may come next?`, right, wrong: names.filter(x => x !== right) } : null);
      if (asks < 5) asks++;
      if (canO) {
        path.push('(');
        s(6, `open = ${open} is below n = ${n}, so one more "(" is allowed. Put it in place ${path.length - 1}.`, show(path.length - 1, 'on'), vars, take());
        go(open + 1, close);
        path.pop();
        s(8, `Back in the call with open = ${open}, close = ${close}. Remove the "(" from place ${path.length}.`, show(path.length, 'bad'), vars);
      } else s(5, `open = ${open} equals n = ${n}: every "(" is used. No "(" is added here.`, show(-1), vars, take());
      if (canC) {
        path.push(')');
        s(11, `close = ${close} is below open = ${open}, so this ")" has a partner. Put it in place ${path.length - 1}.`, show(path.length - 1, 'on'), vars, take());
        go(open, close + 1);
        path.pop();
        s(13, `Back in the call with open = ${open}, close = ${close}. Remove the ")" from place ${path.length}.`, show(path.length, 'bad'), vars);
      } else s(10, `close = ${close} equals open = ${open}. A ")" here would have no partner, so it is not added.`, show(-1), vars, take());
    };
    go(0, 0);
    s(17, `Every allowed path was tried. There ${out.length === 1 ? 'is 1 valid string' : 'are ' + out.length + ' valid strings'} for n = ${n}.`, show(-1), [['answers', out.length]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 52,
  ask: 'Count the ways to put n queens on an n × n chess board so that no two queens attack each other. Queens attack along rows, columns and diagonals.',
  signals: ['Only the number of valid boards is asked, and n is at most 9.', 'Each placement limits the next ones, so wrong partial boards can be dropped early.'],
  hints: ['Each row holds exactly one queen. What is left to choose for a row?', 'Before placing in a square, you must know if an earlier queen attacks it. Scanning the board each time is slow.', 'Keep three true/false arrays: one for columns, one for each diagonal direction. Mark on placing, count when row n is reached, clear on the way back.'],
  idea: 'Going row by row with one queen each covers every valid board exactly once. All squares of one diagonal share the same r − c, and squares of the other direction share r + c. So three lookups answer "is this square attacked?".',
  steps: ['place(r): if r equals n, add 1 to count and return.', 'For each column c: skip it when cols[c], down[r − c + n] or up[r + c] is true.', 'Set the three marks, call place(r + 1), then clear the three marks.', 'Start with place(0) and return count.'],
  cx: 'About O(n!) time. O(n) space for the three arrays and the recursion.',
  traps: ['r − c can be negative, and a negative array index does not work. Add n to it.', 'Clearing only the column mark after the call. The two diagonal marks must be cleared too.', 'Building the board strings as in problem 51. Only a number is needed here.'],
  follow: 'A faster version keeps the three marks as bits in three integers and shifts the diagonal bits by one for each row. The idea is the same; the checks become single bit operations.',
  fn: 'totalNQueens',
  code: [
    'function totalNQueens(n) {',
    '  const cols = new Array(n).fill(false);',
    '  const down = new Array(2 * n).fill(false);   // one diagonal: r - c is the same',
    '  const up = new Array(2 * n).fill(false);     // other diagonal: r + c is the same',
    '  let count = 0;',
    '  const place = r => {',
    '    if (r === n) { count++; return; }          // every row has a queen',
    '    for (let c = 0; c < n; c++) {',
    '      if (cols[c] || down[r - c + n] || up[r + c]) continue;   // attacked',
    '      cols[c] = down[r - c + n] = up[r + c] = true;',
    '      place(r + 1);',
    '      cols[c] = down[r - c + n] = up[r + c] = false;',
    '    }',
    '  };',
    '  place(0);',
    '  return count;',
    '}',
  ],
  call: (f, d) => f(d.n),
  presets: [{ n: 4 }, { n: 3 }, { n: 1 }],
  // n is the only real input. `sample` is ignored by the code: the check wants 20 different random inputs.
  gen: () => ({ n: 1 + Math.floor(Math.random() * 5), sample: 1 + Math.floor(Math.random() * 20) }),
  tests: [[{ n: 1 }, 1], [{ n: 2 }, 0], [{ n: 3 }, 0], [{ n: 4 }, 2], [{ n: 5 }, 10], [{ n: 6 }, 4]],
  // Slow and independent: try every order of the columns (one per row) and compare all pairs of queens.
  brute: d => { const n = d.n; let count = 0; const perm = (arr, rest) => { if (!rest.length) { let ok = true; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(arr[i] - arr[j]) === j - i) ok = false; if (ok) count++; return; } rest.forEach((x, k) => perm(arr.concat(x), rest.filter((_, m) => m !== k))); }; perm([], Array.from({ length: n }, (_, i) => i)); return count; },
  run(d) {
    const n = d.n, F = [], s = rec(F), qr = [], quiet = n > 5; let count = 0, asks = 0;
    const cols = new Array(n).fill(false), down = new Array(2 * n).fill(false), up = new Array(2 * n).fill(false);
    const hit = (r, c) => cols[c] || down[r - c + n] || up[r + c];
    const head = Array.from({ length: n }, (_, i) => String(i));
    const show = (r, cs, c) => [G('board (rows r, columns c)', Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ({ v: qr[i] === j ? '♛' : '', c: i === r && cs.includes(j) ? c : qr[i] === j ? 'hit' : i >= qr.length && hit(i, j) ? 'out' : '' }))), { rh: head, ch: head }), L('count', [count])];
    const where = () => qr.map((c, r) => `(${r}, ${c})`).join(', ');
    s(5, `One queen goes in each row. Three arrays of marks tell in one step if a square is attacked. count starts at 0.`, show(-1, []), [['n', n], ['count', count]]);
    const place = r => {
      if (r === n) { count++; s(7, `r = ${n}: every row has a queen and none is attacked. count becomes ${count}.`, show(-1, []), [['r', r], ['count', count]]); return; }
      const free = []; for (let c = 0; c < n; c++) if (!hit(r, c)) free.push(c);
      const right = free.length ? `Column ${free[0]}` : 'None: go back', wrong = head.filter(x => Number(x) !== free[0]).slice(0, 2).map(x => `Column ${x}`).concat(free.length ? ['None: go back'] : []);
      const take = once(r > 0 && asks < 6 ? { q: `Row ${r}. Queens stand at ${where()}. Which column of row ${r} gets a queen first?`, right, wrong } : null);
      if (r > 0 && asks < 6) asks++;
      let skipped = [];
      const flush = last => {
        if (!skipped.length || quiet) { skipped = []; return; }
        const why = skipped.map(c => `column ${c} (${cols[c] ? 'same column as a queen' : 'on a diagonal of a queen'})`).join(', ');
        s(9, `Row ${r} skips ${why}.${last ? ` No column is left in row ${r}, so this call ends.` : ''}`, show(r, skipped, 'bad'), [['r', r], ['count', count]], take());
        skipped = [];
      };
      for (let c = 0; c < n; c++) {
        if (hit(r, c)) { skipped.push(c); continue; }
        flush(false);
        cols[c] = down[r - c + n] = up[r + c] = true; qr[r] = c;
        s(10, `Square (${r}, ${c}) is not attacked. Put a queen there and mark column ${c}, down[${r - c + n}] and up[${r + c}].`, show(r, [c], 'on'), [['r', r], ['c', c], ['count', count]], take());
        place(r + 1);
        cols[c] = down[r - c + n] = up[r + c] = false; qr.length = r;
        s(12, `Back in row ${r}. Take the queen off (${r}, ${c}) and clear its three marks. ${c < n - 1 ? `Next is column ${c + 1}.` : `Row ${r} has no more columns.`}`, show(r, [c], 'r2'), [['r', r], ['c', c], ['count', count]]);
      }
      flush(true);
    };
    place(0);
    s(16, `Every placement was tried. There ${count === 1 ? 'is 1 way' : 'are ' + count + ' ways'} to place ${n} queen${n === 1 ? '' : 's'}.`, show(-1, []), [['count', count]], { end: true });
    F.res = count; return F;
  },
});

DSA.problem({
  num: 79,
  ask: 'A grid holds one letter per cell. Decide if a word can be spelled by a path that moves up, down, left or right from cell to cell. No cell may be used twice.',
  signals: ['A path on a grid must match a sequence, and a cell cannot be used again on the same path.', 'The grid is tiny (at most 6 × 6), so trying every path with early stops is expected.'],
  hints: ['The word can start at any cell. What must be true of a start cell?', 'From a cell that matches letter k, only a neighbour holding letter k + 1 can continue. Stop a path at its first wrong letter.', 'Run a depth-first search from every cell. Overwrite a matched cell with a mark before visiting its neighbours, and write the letter back after.'],
  idea: 'The search tries every path that matches the word letter by letter, so it cannot miss a real one. The mark stops a path from reusing its own cells. Restoring the letter lets other paths use that cell later.',
  steps: ['dfs(r, c, k) asks: can the word from letter k on be spelled starting at cell (r, c)?', 'If k equals the word length, return true.', 'If the cell is outside the grid or does not hold letter k, return false.', 'Write "#" into the cell and try the four neighbours with k + 1.', 'Write the letter back and return what the neighbours found.', 'Call dfs from every cell with k = 0.'],
  cx: 'O(rows × columns × 3ᴸ) time for a word of length L. O(L) space for the recursion.',
  traps: ['Returning from the cell without writing the letter back. Later paths then see "#" and miss valid answers.', 'Checking the letter before checking the bounds, which reads outside the grid.', 'Keeping one shared visited set and never removing from it. A cell must be free again when the path leaves it.'],
  follow: 'To be faster, count the letters first: if the grid has fewer copies of a letter than the word needs, return false. For many words at once (212), put the words in a trie and search once.',
  fn: 'exist',
  code: [
    'function exist(board, word) {',
    '  const rows = board.length, cols = board[0].length;',
    '  const dfs = (r, c, k) => {',
    '    if (k === word.length) return true;                 // every letter has a cell',
    '    if (r < 0 || c < 0 || r >= rows || c >= cols) return false;',
    '    if (board[r][c] !== word[k]) return false;          // wrong letter, or already used',
    "    board[r][c] = '#';                                  // mark: used on this path",
    '    const found = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) ||',
    '                  dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);',
    '    board[r][c] = word[k];                              // restore the letter',
    '    return found;',
    '  };',
    '  for (let r = 0; r < rows; r++)',
    '    for (let c = 0; c < cols; c++)',
    '      if (dfs(r, c, 0)) return true;',
    '  return false;',
    '}',
  ],
  call: (f, d) => f(d.board, d.word),
  presets: [
    { board: [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], word: 'ABCCED' },
    { board: [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], word: 'ABCB' },
    { board: [['C', 'A', 'A'], ['A', 'A', 'A'], ['B', 'C', 'D']], word: 'AAB' },
  ],
  gen: () => {
    const rows = 2 + Math.floor(Math.random() * 2), cols = 2 + Math.floor(Math.random() * 2), len = 2 + Math.floor(Math.random() * 3);
    const board = Array.from({ length: rows }, () => Array.from({ length: cols }, () => pick(['A', 'B', 'C'])));
    if (Math.random() < 0.4) return { board, word: Array.from({ length: len }, () => pick(['A', 'B', 'C'])).join('') };
    let r = Math.floor(Math.random() * rows), c = Math.floor(Math.random() * cols), word = board[r][c]; const used = new Set([r * cols + c]);   // a real path
    while (word.length < len) { const nb = [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < rows && y < cols && !used.has(x * cols + y)); if (!nb.length) break; [r, c] = pick(nb); used.add(r * cols + c); word += board[r][c]; }
    return { board, word };
  },
  tests: [
    [{ board: [['A']], word: 'A' }, true],
    [{ board: [['A']], word: 'B' }, false],
    [{ board: [['A', 'A']], word: 'AAA' }, false],
    [{ board: [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], word: 'ABCCED' }, true],
    [{ board: [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], word: 'SEE' }, true],
    [{ board: [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], word: 'ABCB' }, false],
    [{ board: [['A', 'B'], ['C', 'D']], word: 'ABDC' }, true],
  ],
  // Slow and independent: grow the full list of matching paths one letter at a time; a path is a list of cell numbers.
  brute: d => {
    const b = d.board, w = d.word, rows = b.length, cols = b[0].length; let paths = [];
    for (let i = 0; i < rows * cols; i++) if (b[Math.floor(i / cols)][i % cols] === w[0]) paths.push([i]);
    for (let k = 1; k < w.length; k++) {
      const next = [];
      for (const p of paths) { const last = p[p.length - 1], r = Math.floor(last / cols), c = last % cols; for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (x >= 0 && y >= 0 && x < rows && y < cols && b[x][y] === w[k] && !p.includes(x * cols + y)) next.push(p.concat(x * cols + y)); }
      paths = next;
    }
    return paths.length > 0;
  },
  run(d) {
    const b = d.board.map(row => row.slice()), w = d.word, rows = b.length, cols = b[0].length, F = [], s = rec(F), path = []; let asks = 0, gold = [], res = false;
    const show = (r, c, k, cl) => [G('board', b.map((row, i) => row.map((v, j) => ({ v, c: i === r && j === c ? cl : gold.includes(i * cols + j) ? 'hit' : v === '#' ? 'sel' : '' })))), A('word', w.split(''), { cls: i => (i < k ? 'hit' : i === k ? 'on' : ''), ptrs: k < w.length ? [{ n: 'k', i: k, c: 'p1' }] : [] })];
    s(2, `The board has ${rows} row${rows === 1 ? '' : 's'} and ${cols} column${cols === 1 ? '' : 's'}. Every cell is tried as the start of "${w}".`, show(-1, -1, 0), [['rows', rows], ['cols', cols]]);
    const dfs = (r, c, k) => {
      if (k === w.length) { gold = path.slice(); s(4, `k = ${k} is the length of "${w}". Every letter has its own cell, so return true.`, show(-1, -1, k), [['k', k]]); return true; }
      if (r < 0 || c < 0 || r >= rows || c >= cols) return false;
      const vars = [['r', r], ['c', c], ['k', k]], v = b[r][c], names = ['Match: mark it and go deeper', 'Wrong letter: return false', 'Cell already used: return false'];
      const right = v === w[k] ? names[0] : v === '#' ? names[2] : names[1];
      const ask = k > 0 && asks < 6 ? { ask: { q: `The path steps to cell (${r}, ${c}), which holds "${v}". It needs word[${k}] = "${w[k]}". What happens?`, right, wrong: names.filter(x => x !== right) } } : {};
      if (v !== w[k]) {
        if (F.length < 520) { if (ask.ask) asks++; s(6, k === 0 ? `Start at (${r}, ${c}): it holds "${v}", not the first letter "${w[0]}". Return false.` : v === '#' ? `Cell (${r}, ${c}) holds "#": this path already uses it. Return false.` : `Cell (${r}, ${c}) holds "${v}", but word[${k}] is "${w[k]}". Return false.`, show(r, c, k, 'bad'), vars, ask); }
        return false;
      }
      b[r][c] = '#'; path.push(r * cols + c); if (ask.ask) asks++;
      s(7, `Cell (${r}, ${c}) holds "${w[k]}", which is word[${k}]. Write "#" there so this path cannot use it again.`, show(r, c, k + 1, 'on'), vars, ask);
      const found = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) || dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);
      b[r][c] = w[k]; path.pop();
      s(10, found ? `The rest of the word was found. Write "${w[k]}" back into (${r}, ${c}) and pass true up.` : `No neighbour of (${r}, ${c}) leads to the rest of the word, "${w.slice(k + 1)}". Write "${w[k]}" back, so other paths may use this cell.`, show(r, c, found ? w.length : k, found ? 'hit' : 'r2'), vars.concat([['found', found]]));
      return found;
    };
    for (let r = 0; r < rows && !res; r++) for (let c = 0; c < cols && !res; c++) if (dfs(r, c, 0)) { res = true; s(15, `The search from start cell (${r}, ${c}) returned true. "${w}" is on the board.`, show(-1, -1, w.length), [['r', r], ['c', c]], { end: true }); }
    if (!res) s(16, `No start cell gave a full path, so "${w}" is not on the board. Return false.`, show(-1, -1, 0), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 131,
  ask: 'Cut a string into pieces so that every piece is a palindrome, a string that reads the same in both directions. Return every way to do it.',
  signals: ['A string must be split into parts that each pass a test, and every way is wanted.', 'The string is short (up to 16), so trying each cut position is expected.'],
  hints: ['Think only about the first piece. Where can it end?', 'The first piece can end at any index, if it is a palindrome. After it, the rest is the same problem on a shorter string.', 'From a start index, try each end index. If the piece is a palindrome, add it, solve from end + 1, then remove it. Save the pieces when start reaches the end.'],
  idea: 'Every answer has some first piece, and that piece ends at exactly one index. Trying all end indexes covers every answer once. The rest of the string is cut by the same rule, so the recursion is complete.',
  steps: ['cut(start) splits the part of the string from index start on.', 'If start equals the length, save a copy of the pieces.', 'For each end from start to the last index, test s[start..end] with two pointers.', 'If it is a palindrome: add the piece, call cut(end + 1), remove the piece.'],
  cx: 'O(n × 2ⁿ) time, because a string of length n has 2ⁿ⁻¹ ways to cut. O(n) space besides the answer.',
  traps: ['Saving the pieces list itself and not a copy. Later removals then empty every saved answer.', 'Forgetting to remove the piece after the call returns.', 'Stopping the loop at the first piece that is not a palindrome. A longer piece from the same start can still be one.'],
  follow: 'To make each test O(1), first fill a table pal[i][j] with dynamic programming. s[i..j] is a palindrome if its ends match and pal[i + 1][j − 1] is true. Problem 132 asks for the fewest cuts.',
  fn: 'partition',
  code: [
    'function partition(s) {',
    '  const out = [], parts = [];',
    '  const isPal = (i, j) => {',
    '    while (i < j) if (s[i++] !== s[j--]) return false;',
    '    return true;',
    '  };',
    '  const cut = start => {',
    '    if (start === s.length) { out.push([...parts]); return; }',
    '    for (let end = start; end < s.length; end++) {',
    '      if (!isPal(start, end)) continue;        // this piece fails the test',
    '      parts.push(s.slice(start, end + 1));',
    '      cut(end + 1);',
    '      parts.pop();',
    '    }',
    '  };',
    '  cut(0);',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'aab' }, { s: 'abba' }, { s: 'level' }],
  gen: () => ({ s: Array.from({ length: 1 + Math.floor(Math.random() * 6) }, () => pick(Math.random() < 0.7 ? ['a', 'b'] : ['a', 'b', 'c'])).join('') }),
  tests: [[{ s: 'a' }, [['a']]], [{ s: 'aab' }, [['a', 'a', 'b'], ['aa', 'b']]], [{ s: 'ab' }, [['a', 'b']]], [{ s: 'aba' }, [['a', 'b', 'a'], ['aba']]], [{ s: 'aaa' }, [['a', 'a', 'a'], ['a', 'aa'], ['aa', 'a'], ['aaa']]], [{ s: 'abc' }, [['a', 'b', 'c']]]],
  same: DSA.same.unordered,
  // Slow and independent: each of the n − 1 gaps is cut or not cut (one bit each); keep a split if every piece equals its reverse.
  brute: d => { const str = d.s, n = str.length, out = []; for (let m = (1 << (n - 1)) - 1; m >= 0; m--) { const pieces = []; let cur = ''; for (let i = 0; i < n; i++) { cur += str[i]; if (i === n - 1 || (m >> (n - 2 - i)) & 1) { pieces.push(cur); cur = ''; } } if (pieces.every(p => p === p.split('').reverse().join(''))) out.push(pieces); } return out; },
  run(d) {
    const str = d.s, n = str.length, F = [], s = rec(F), out = [], parts = []; let asks = 0;
    const show = (start, end, c) => [A('s', str.split(''), { cls: i => (i >= start && i <= end ? c : i < start ? 'pre' : ''), ptrs: (start < n ? [{ n: 'start', i: start, c: 'p1' }] : []).concat(end >= start && end < n ? [{ n: 'end', i: end, c: 'p2' }] : []) }), L('parts', parts), L('out', out.map(p => p.join(' | ')))];
    s(2, `Cut "${str}" from left to right. parts holds the pieces chosen so far; cells already cut off turn grey.`, show(0, -1, ''), []);
    const cut = start => {
      if (start === n) { out.push([...parts]); s(8, `start = ${start} is the end of the string, so the whole string is cut. Save a copy: ${parts.join(' | ')}.`, show(n, n - 1, ''), [['start', start], ['answers', out.length]]); return; }
      for (let end = start; end < n; end++) {
        let i = start, j = end; while (i < j && str[i] === str[j]) { i++; j--; }
        const pal = i >= j, piece = str.slice(start, end + 1), vars = [['start', start], ['end', end]];
        const ask = end > start && asks < 5 ? { ask: { q: `Is "${piece}" (s[${start}..${end}]) a palindrome? What does the code do?`, right: pal ? 'Yes: take it as a piece' : 'No: skip this end', wrong: [pal ? 'No: skip this end' : 'Yes: take it as a piece'] } } : {};
        if (ask.ask) asks++;
        if (!pal) { s(10, `"${piece}" (s[${start}..${end}]) is not a palindrome: "${str[i]}" at index ${i} differs from "${str[j]}" at index ${j}. Skip this end.`, show(start, end, 'bad'), vars, ask); continue; }
        parts.push(piece);
        s(11, `"${piece}" (s[${start}..${end}]) reads the same both ways. Add it as piece ${parts.length} and cut the rest from index ${end + 1}.`, show(start, end, 'on'), vars, ask);
        cut(end + 1);
        parts.pop();
        s(13, `Back at start = ${start}. Remove "${piece}". ${end + 1 < n ? `Next, try the longer piece s[${start}..${end + 1}].` : `Index ${end} is the last one, so start = ${start} has no further end to try.`}`, show(start, end, 'r2'), vars);
      }
    };
    cut(0);
    s(17, `Every end index was tried from every start. "${str}" can be cut in ${out.length} way${out.length === 1 ? '' : 's'}.`, show(n, n - 1, ''), [['answers', out.length]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 17,
  ask: 'On an old phone keypad, each digit from 2 to 9 stands for three or four letters. Given a string of digits, return every letter string the digits could mean.',
  signals: ['Each position has its own small list of options.', 'Every combination is wanted, and the input is short (up to 4 digits).'],
  hints: ['How many letters does the answer string have, and where does each letter come from?', 'Letter number i must come from the key of digit number i. Fix the first letter, and the rest is the same problem on the other digits.', 'Recurse on the position. For each letter of the current key: add it, fill the next position, remove it. Save the string when every position has a letter.'],
  idea: 'Each answer picks exactly one letter for each digit. The recursion fixes position 0, then position 1, and so on, and tries each letter at each position. So every combination appears exactly once.',
  steps: ['If there are no digits, return an empty list.', 'go(pos) fills position pos. If pos equals the number of digits, save the path as a string.', 'For each letter on the key of digits[pos]: add it to the path, call go(pos + 1), remove it.', 'Start with go(0).'],
  cx: 'O(n × 4ⁿ) time and output for n digits, because a key has at most 4 letters. O(n) space for the recursion.',
  traps: ['Returning a list with one empty string for empty input. The expected answer is an empty list.', 'Giving every key three letters. Keys 7 and 9 have four.', 'Forgetting to remove the letter after the call, so the path grows past the number of digits.'],
  follow: 'Without recursion: start with a list holding one empty string. For each digit, replace the list by every old string with each letter of the key added. The work is the same.',
  fn: 'letterCombinations',
  code: [
    'function letterCombinations(digits) {',
    '  if (digits.length === 0) return [];',
    "  const keys = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl',",
    "                 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };",
    '  const out = [], path = [];',
    '  const go = pos => {',
    "    if (pos === digits.length) { out.push(path.join('')); return; }",
    '    for (const ch of keys[digits[pos]]) {',
    '      path.push(ch);        // choose a letter for this position',
    '      go(pos + 1);          // fill the next position',
    '      path.pop();           // take the letter back',
    '    }',
    '  };',
    '  go(0);',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.digits),
  presets: [{ digits: '23' }, { digits: '79' }, { digits: '5' }],
  gen: () => ({ digits: Array.from({ length: Math.random() < 0.05 ? 0 : 1 + Math.floor(Math.random() * 3) }, () => pick(['2', '3', '4', '5', '6', '7', '8', '9'])).join('') }),
  tests: [[{ digits: '' }, []], [{ digits: '2' }, ['a', 'b', 'c']], [{ digits: '23' }, ['ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf']], [{ digits: '9' }, ['w', 'x', 'y', 'z']], [{ digits: '72' }, ['pa', 'pb', 'pc', 'qa', 'qb', 'qc', 'ra', 'rb', 'rc', 'sa', 'sb', 'sc']]],
  same: DSA.same.unordered,
  // Slow and independent: no recursion. Grow the whole list one digit at a time.
  brute: d => (d.digits ? d.digits.split('').reduce((list, dg) => list.flatMap(pre => KEYS[dg].split('').map(ch => pre + ch)), ['']) : []),
  run(d) {
    const dg = d.digits, n = dg.length, F = [], s = rec(F), out = [], path = []; let asked = false;
    if (!n) { s(2, 'There are no digits, so there is nothing to combine. Return an empty list.', [L('out', [])], [], { end: true }); F.res = []; return F; }
    const width = Math.max(...dg.split('').map(x => KEYS[x].length));
    const show = (pos, c) => [
      G('letters of each position', dg.split('').map((x, p) => Array.from({ length: width }, (_, k) => ({ v: KEYS[x][k] || '', c: p < path.length && KEYS[x][k] === path[p] ? (p === pos ? c : 'sel') : '' }))), { rh: dg.split('').map((x, p) => `pos ${p}: key ${x}`) }),
      L('path', path), L('out', out)];
    const total = dg.split('').reduce((t, x) => t * KEYS[x].length, 1), sum = dg.split('').reduce((t, x) => t + KEYS[x].length, 0);
    s(5, `There ${n === 1 ? 'is 1 position' : 'are ' + n + ' positions'}, one for each digit of "${dg}". Each position takes one letter from its key.`, show(-1, ''), [['digits', dg]], { ask: { q: `How many strings will the answer hold for "${dg}"?`, right: String(total), wrong: [...new Set([sum, total * 2, n, total + 1])].filter(x => x !== total).slice(0, 2).map(String) } });
    const go = pos => {
      if (pos === n) { out.push(path.join('')); s(7, `pos = ${pos}: every position has a letter. Save "${path.join('')}" as answer ${out.length}.`, show(-1, ''), [['pos', pos], ['answers', out.length]]); return; }
      const letters = KEYS[dg[pos]];
      for (let k = 0; k < letters.length; k++) {
        const ch = letters[k], next = letters[k + 1];
        path.push(ch);
        s(9, `Position ${pos} belongs to digit ${dg[pos]}, with letters "${letters}". Choose "${ch}".`, show(pos, 'on'), [['pos', pos], ['ch', ch]]);
        go(pos + 1);
        path.pop();
        const ask = !asked && pos < n - 1 && next ? { ask: { q: `Every letter of key ${dg[pos + 1]} was tried after "${path.join('') + ch}". What happens next?`, right: `Position ${pos} changes from "${ch}" to "${next}"`, wrong: ['The search stops: out is complete', `Position ${pos + 1} starts its letters again under "${ch}"`] } } : {};
        if (ask.ask) asked = true;
        s(11, `Take "${ch}" back from position ${pos}. ${next ? `The next letter of key ${dg[pos]} is "${next}".` : `Key ${dg[pos]} has no more letters, so this call ends.`}`, show(-1, ''), [['pos', pos], ['ch', ch]], ask);
      }
    };
    go(0);
    s(15, `Every letter was tried at every position. "${dg}" gives ${out.length} strings.`, show(-1, ''), [['answers', out.length]], { end: true });
    F.res = out; return F;
  },
});
})();
