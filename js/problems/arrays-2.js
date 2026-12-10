// Arrays and strings, part 2: the array as a notebook, marks inside a matrix, best so far, building a string.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/arrays-2.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const num = v => String(v).replace('-', '−');                // a real minus sign in notes

DSA.problem({
  num: 41,
  ask: 'Find the smallest positive whole number that is not in an unsorted array. The array can hold negatives, zeroes and repeats. Use O(n) time and no extra array.',
  signals: ['They ask for a missing number and forbid both sorting and extra space.', 'With n values, the answer is always between 1 and n + 1.'],
  hints: ['The array has n places. How large can the answer be at most? Think about the best case, 1 to n all present.', 'Only values from 1 to n matter. Each of them can have a home inside the array: value v lives at index v − 1.', 'Swap the value at index i into its home. Repeat while the new value there still has a free home. Then the first index i not holding i + 1 gives the answer.'],
  idea: 'The answer is at most n + 1, so only values 1 to n matter. After every such value sits at its home index, the array is its own record of what exists. The first index with the wrong value names the missing number.',
  steps: ['For each index i, look at the value v = nums[i].', 'While v is between 1 and n and index v − 1 does not hold v yet, swap v into index v − 1.', 'Walk the array again. The first index i where nums[i] is not i + 1 gives the answer i + 1.', 'If every index is right, the answer is n + 1.'],
  cx: 'O(n) time, O(1) extra space. Each swap puts one value in its final home, so there are at most n swaps.',
  traps: ['Using "if" in place of "while". The value that arrives by the swap also needs to go home.', 'Testing nums[i] !== i + 1 as the loop condition. With a repeat such as [1, 1], the swap changes nothing and the loop never ends.', 'Computing the home index before checking that the value is between 1 and n.'],
  follow: 'A second accepted way marks with signs. First replace every value outside 1 to n by n + 1. Then make nums[v − 1] negative for each v. The first index that still holds a positive number gives the answer.',
  fn: 'firstMissingPositive',
  code: [
    'function firstMissingPositive(nums) {',
    '  const n = nums.length;',
    '  for (let i = 0; i < n; i++) {',
    '    // send nums[i] to its home, index nums[i] - 1, if that home does not hold it yet',
    '    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {',
    '      const home = nums[i] - 1;',
    '      [nums[i], nums[home]] = [nums[home], nums[i]];',
    '    }',
    '  }',
    '  for (let i = 0; i < n; i++) {',
    '    if (nums[i] !== i + 1) return i + 1;      // index i should hold i + 1',
    '  }',
    '  return n + 1;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [3, 4, -1, 1] }, { nums: [7, 8, 9, 11, 12] }, { nums: [2, 1, 2, 3] }],
  gen: () => ({ nums: R(1 + Math.floor(Math.random() * 7), -1, 8) }),
  tests: [[{ nums: [1] }, 2], [{ nums: [1, 2, 0] }, 3], [{ nums: [3, 4, -1, 1] }, 2], [{ nums: [7, 8, 9, 11, 12] }, 1], [{ nums: [1, 1] }, 2], [{ nums: [2, 1] }, 3], [{ nums: [-1, -2] }, 1], [{ nums: [2, 2] }, 1], [{ nums: [1, 2, 3] }, 4], [{ nums: [0] }, 1]],
  brute: d => { let k = 1; while (d.nums.includes(k)) k++; return k; },
  run(d) {
    const a = d.nums.slice(), n = a.length, F = [], s = rec(F); let asks = 0, res = n + 1;
    const show = (i, home, done) => [A('nums', a, { cls: x => (done !== undefined && x === done ? 'bad' : a[x] === x + 1 ? 'hit' : x === i ? 'on' : x === home ? 'r2' : ''), ptrs: (i >= 0 && i < n ? [{ n: 'i', i, c: 'p1' }] : []).concat(home >= 0 && home < n && home !== i ? [{ n: 'home', i: home, c: 'p2' }] : []) }), A('wanted', a.map((_, x) => x + 1), { cls: x => (a[x] === x + 1 ? 'hit' : '') })];
    const SWAP = 'Swap it to its home index', NOHOME = 'Leave it: no index is its home', TAKEN = 'Leave it: its home already holds that value';
    s(2, `n = ${n}, so the answer is between 1 and ${n + 1}. Index x is the home of value x + 1.`, show(-1, -1), [['n', n]]);
    for (let i = 0; i < n; i++) {
      for (;;) {
        const v = a[i], inRange = v >= 1 && v <= n, go = inRange && a[v - 1] !== v;
        const ask = asks++ < 6 ? { ask: { q: `Index ${i} holds ${num(v)}, and n is ${n}. What happens?`, right: go ? SWAP : inRange ? TAKEN : NOHOME, wrong: [SWAP, NOHOME, TAKEN].filter(o => o !== (go ? SWAP : inRange ? TAKEN : NOHOME)) } } : {};
        if (!go) {
          s(5, !inRange ? `Index ${i} holds ${num(v)}. It is not between 1 and ${n}, so it has no home. Move on.` : v === i + 1 ? `Index ${i} holds ${v}, which is already at home. Move on.` : `Index ${i} holds ${v}, but its home, index ${v - 1}, already holds ${v}. It is a repeat. Move on.`, show(i, inRange ? v - 1 : -1), [['i', i], ['nums[i]', v]], ask);
          break;
        }
        const home = v - 1, other = a[home];
        a[i] = other; a[home] = v;
        s(7, `${v} belongs at index ${home}. Swap: index ${home} now holds ${v}, and index ${i} got ${num(other)}. Check index ${i} again.`, show(i, home), [['i', i], ['home', home], ['nums[i]', a[i]]], ask);
      }
    }
    for (let i = 0; i < n; i++) {
      if (a[i] !== i + 1) { res = i + 1; s(11, `Index ${i} should hold ${i + 1} but holds ${num(a[i])}. So ${i + 1} is missing: return ${i + 1}.`, show(i, -1, i), [['i', i]], { end: true }); break; }
      s(11, `Index ${i} holds ${i + 1}, so ${i + 1} is present.`, show(i, -1), [['i', i]]);
    }
    if (res === n + 1) s(13, `Every value from 1 to ${n} is at home, so the answer is n + 1 = ${n + 1}.`, show(-1, -1), [['n', n]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 289,
  ask: 'A grid holds live cells (1) and dead cells (0). Compute the next step inside the same grid, all cells at once. A live cell survives with 2 or 3 live neighbours out of eight. A dead cell is born with exactly 3.',
  signals: ['Every cell changes at the same moment, but you can only write one cell at a time.', 'The new value of a cell depends on the old values around it, and no second grid is allowed.'],
  hints: ['If you write the new value at once, the next cell counts a wrong neighbour. What must a changed cell still remember?', 'A cell can hold more than 0 and 1. Pick two new numbers that mean "was alive, now dead" and "was dead, now alive".', 'Write 2 for a live cell that dies and 3 for a dead cell that is born. Count 1 and 2 as live neighbours. In a second pass, turn 2 into 0 and 3 into 1.'],
  idea: 'Each cell stores its old state and its new state in one number. Counting reads only the old state, so the order of the writes does not matter. A second pass keeps only the new state.',
  steps: ['For each cell, count the neighbours whose old state is alive: values 1 and 2.', 'A live cell with fewer than 2 or more than 3 live neighbours gets the mark 2.', 'A dead cell with exactly 3 live neighbours gets the mark 3.', 'Second pass: replace every value by its remainder after dividing by 2. So 2 becomes 0 and 3 becomes 1.'],
  cx: 'O(rows × columns) time, O(1) extra space. Each cell looks at 8 neighbours.',
  traps: ['Writing 0 or 1 directly in the first pass. Later cells then count the new state of a neighbour.', 'Counting only the value 1 as alive. A cell marked 2 was alive in the old grid and must be counted.', 'Counting the cell itself, or reading a neighbour outside the grid.'],
  follow: 'The real task returns nothing and only changes the grid; we return it here to check it. For an endless board, keep a set of live cells and look only at them and their neighbours.',
  fn: 'gameOfLife',
  code: [
    'function gameOfLife(board) {',
    '  const rows = board.length, cols = board[0].length;',
    '  for (let r = 0; r < rows; r++) {',
    '    for (let c = 0; c < cols; c++) {',
    '      let live = 0;                     // neighbours that were alive before this step',
    '      for (let i = r - 1; i <= r + 1; i++) {',
    '        for (let j = c - 1; j <= c + 1; j++) {',
    '          if (i < 0 || j < 0 || i >= rows || j >= cols || (i === r && j === c)) continue;',
    '          if (board[i][j] === 1 || board[i][j] === 2) live++;     // 2 was alive too',
    '        }',
    '      }',
    '      if (board[r][c] === 1 && (live < 2 || live > 3)) board[r][c] = 2;   // alive, dies',
    '      if (board[r][c] === 0 && live === 3) board[r][c] = 3;               // dead, is born',
    '    }',
    '  }',
    '  for (let r = 0; r < rows; r++) {',
    '    for (let c = 0; c < cols; c++) board[r][c] %= 2;     // 2 becomes 0, 3 becomes 1',
    '  }',
    '  return board;',
    '}',
  ],
  call: (f, d) => f(d.board),
  presets: [{ board: [[0, 1, 0], [0, 1, 0], [0, 1, 0]] }, { board: [[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]] }, { board: [[1, 1], [1, 0]] }],
  gen: () => { const rows = 1 + Math.floor(Math.random() * 4), cols = 1 + Math.floor(Math.random() * 4); return { board: Array.from({ length: rows }, () => R(cols, 0, 1)) }; },
  tests: [[{ board: [[1]] }, [[0]]], [{ board: [[1, 1], [1, 0]] }, [[1, 1], [1, 1]]], [{ board: [[0, 1, 0], [0, 1, 0], [0, 1, 0]] }, [[0, 0, 0], [1, 1, 1], [0, 0, 0]]], [{ board: [[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]] }, [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]]], [{ board: [[1, 1, 1]] }, [[0, 1, 0]]], [{ board: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] }, [[1, 0, 1], [0, 0, 0], [1, 0, 1]]], [{ board: [[0]] }, [[0]]]],
  // Independent: read from an untouched copy, with a list of the eight directions.
  brute: d => { const old = d.board, dirs = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]; return old.map((row, r) => row.map((cell, c) => { const k = dirs.filter(([dr, dc]) => (old[r + dr] || [])[c + dc] === 1).length; return k === 3 || (cell === 1 && k === 2) ? 1 : 0; })); },
  run(d) {
    const b = d.board.map(row => row.slice()), rows = b.length, cols = b[0].length, F = [], s = rec(F); let asks = 0;
    const show = (r, c, doneRows) => [G('board', b.map((row, i) => row.map((v, j) => ({ v, c: i === r && j === c ? 'on' : r >= 0 && Math.abs(i - r) <= 1 && Math.abs(j - c) <= 1 ? 'sel' : v === 2 ? 'bad' : v === 3 ? 'hit' : doneRows !== undefined && i <= doneRows ? 'pre' : '' }))), { rh: b.map((_, i) => 'r' + i), ch: b[0].map((_, j) => 'c' + j) }), L('marks', ['0 dead', '1 alive', '2 was alive, now dead', '3 was dead, now alive'])];
    s(2, `The board has ${plural(rows, 'row')} and ${plural(cols, 'column')}. Each cell will keep its old state readable while it is changed.`, show(-1, -1), [['rows', rows], ['cols', cols]]);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let live = 0;
      for (let i = r - 1; i <= r + 1; i++) for (let j = c - 1; j <= c + 1; j++) {
        if (i < 0 || j < 0 || i >= rows || j >= cols || (i === r && j === c)) continue;
        if (b[i][j] === 1 || b[i][j] === 2) live++;
      }
      const cell = b[r][c];
      s(9, `Cell (${r}, ${c}) is ${cell === 1 ? 'alive' : 'dead'}. Around it, ${plural(live, 'neighbour')} had the old state alive (value 1 or 2).`, show(r, c), [['r', r], ['c', c], ['live', live]]);
      const dies = cell === 1 && (live < 2 || live > 3), born = cell === 0 && live === 3;
      const opts = cell === 1 ? ['Stays alive: keep 1', 'Dies: write 2', 'Dies: write 0'] : ['Stays dead: keep 0', 'Is born: write 3', 'Is born: write 1'];
      const right = opts[dies || born ? 1 : 0];
      const ask = asks++ < 6 ? { ask: { q: `Cell (${r}, ${c}) is ${cell === 1 ? 'alive' : 'dead'} with ${plural(live, 'live neighbour')}. What does the code do?`, right, wrong: opts.filter(o => o !== right) } } : {};
      if (dies) { b[r][c] = 2; s(12, `Alive with ${plural(live, 'live neighbour')}: ${live < 2 ? 'too few' : 'too many'}, so it dies. Write 2, not 0, so later cells still count it as alive.`, show(r, c), [['r', r], ['c', c], ['live', live]], ask); }
      else if (born) { b[r][c] = 3; s(13, 'Dead with exactly 3 live neighbours, so it is born. Write 3, not 1, so later cells still count it as dead.', show(r, c), [['r', r], ['c', c], ['live', live]], ask); }
      else s(13, cell === 1 ? `Alive with ${live} live neighbours: it stays alive. Neither rule changes it, so it keeps 1.` : `Dead with ${plural(live, 'live neighbour')}, not exactly 3: it stays dead and keeps 0.`, show(r, c), [['r', r], ['c', c], ['live', live]], ask);
    }
    for (let r = 0; r < rows; r++) {
      const before = b[r].slice();
      for (let c = 0; c < cols; c++) b[r][c] %= 2;
      s(17, `Row ${r}: [${before.join(', ')}] becomes [${b[r].join(', ')}]. The remainder after dividing by 2 keeps only the new state.`, show(-1, -1, r), [['r', r]]);
    }
    s(19, 'Every cell now holds its new state. All cells changed as if at the same moment.', [G('board', b.map(row => row.map(v => ({ v, c: v ? 'hit' : '' }))), { rh: b.map((_, i) => 'r' + i), ch: b[0].map((_, j) => 'c' + j) })], [], { end: true });
    F.res = b; return F;
  },
});

DSA.problem({
  num: 1431,
  ask: 'Each kid has some candies, and you have a few extra ones. For each kid, say whether getting all the extra candies would give that kid the most candies. A tie for first place counts.',
  signals: ['Every item is compared with the largest value of the whole array.', 'The largest value does not change between questions, so find it once.'],
  hints: ['To decide for one kid, do you need to look at every other kid again?', 'A kid only has to reach the kid with the most candies. Everyone else is passed at the same time.', 'Find the largest pile in one pass. Then, for each kid, test whether their pile plus the extra candies reaches that largest pile.'],
  idea: 'A kid is at the top exactly when their new total reaches the current largest pile. One running "largest so far" finds that pile in a single pass. After that, each kid is one comparison.',
  steps: ['Set most to the first pile.', 'Walk the other piles. A pile bigger than most becomes the new most.', 'For each kid, push true if pile + extra ≥ most, otherwise false.'],
  cx: 'O(n) time. O(1) extra space besides the answer.',
  traps: ['Using > in the final test. A tie with the largest pile also counts.', 'Finding the largest pile again for every kid. That makes it O(n²).', 'Adding the extra candies to the largest pile too. The other kids keep what they have.'],
  follow: 'The same habit solves "best so far" tasks in one pass, such as the cheapest day to buy before each day in 121.',
  fn: 'kidsWithCandies',
  code: [
    'function kidsWithCandies(candies, extraCandies) {',
    '  let most = candies[0];',
    '  for (let i = 1; i < candies.length; i++) {',
    '    if (candies[i] > most) most = candies[i];       // a new largest pile',
    '  }',
    '  const out = [];',
    '  for (const c of candies) out.push(c + extraCandies >= most);',
    '  return out;',
    '}',
  ],
  call: (f, d) => f(d.candies, d.extra),
  presets: [{ candies: [2, 3, 5, 1, 3], extra: 3 }, { candies: [4, 2, 1, 1, 2], extra: 1 }, { candies: [12, 1, 12], extra: 10 }],
  gen: () => ({ candies: R(1 + Math.floor(Math.random() * 7), 1, 9), extra: 1 + Math.floor(Math.random() * 5) }),
  tests: [[{ candies: [5], extra: 1 }, [true]], [{ candies: [2, 3, 5, 1, 3], extra: 3 }, [true, true, true, false, true]], [{ candies: [4, 2, 1, 1, 2], extra: 1 }, [true, false, false, false, false]], [{ candies: [12, 1, 12], extra: 10 }, [true, false, true]]],
  // Independent: compare each kid with every other kid, one pair at a time.
  brute: d => d.candies.map((c, i) => d.candies.every((o, j) => j === i || c + d.extra >= o)),
  run(d) {
    const p = d.candies, ex = d.extra, F = [], s = rec(F), out = []; let most = p[0], at = 0, asks = 0;
    const show = (i, phase2) => [B('candies', p, { cls: x => (x === i ? 'on' : x === at ? 'sel' : phase2 && x < out.length ? (out[x] ? 'hit' : 'out') : !phase2 && x < i ? 'pre' : ''), ptrs: [{ n: 'most', i: at, c: 'p2' }].concat(i >= 0 && i < p.length && i !== at ? [{ n: phase2 ? 'kid' : 'i', i, c: 'p1' }] : []) }), L('out', out)];
    s(2, `Start with the first pile: most = ${most}.`, show(0, false), [['most', most], ['extra', ex]]);
    for (let i = 1; i < p.length; i++) {
      const old = most;
      if (p[i] > most) { most = p[i]; at = i; s(4, `Kid ${i} has ${p[i]}, more than ${old}. So most = ${most}.`, show(i, false), [['i', i], ['most', most]]); }
      else s(4, `Kid ${i} has ${p[i]}, not more than ${most}. most stays ${most}.`, show(i, false), [['i', i], ['most', most]]);
    }
    s(6, `The largest pile is ${most}. Each kid now needs one comparison with it.`, show(-1, true), [['most', most], ['extra', ex]]);
    for (let k = 0; k < p.length; k++) {
      const ok = p[k] + ex >= most;
      const ask = asks++ < 5 ? { ask: { q: `Kid ${k} has ${p[k]} and would get ${ex} extra. The largest pile is ${most}. What is pushed?`, right: String(ok), wrong: [String(!ok)] } } : {};
      out.push(ok);
      s(7, `Kid ${k}: ${p[k]} + ${ex} = ${p[k] + ex}, which ${ok ? (p[k] + ex === most ? 'equals' : 'is more than') : 'is less than'} ${most}${ok && p[k] + ex === most ? '. A tie counts' : ''}. Push ${ok}.`, show(k, true), [['c', p[k]], ['most', most]], ask);
    }
    const yes = out.filter(Boolean).length;
    s(8, `${plural(yes, 'kid')} out of ${p.length} can reach the top. Return the list.`, show(-1, true), [['most', most]], { end: true });
    F.res = out; return F;
  },
});

DSA.problem({
  num: 6,
  ask: 'Write a string in a zigzag over a given number of rows: straight down, then up along a diagonal, then down again. Return the rows read one after another from top to bottom.',
  signals: ['Letters are spread over rows in a pattern that moves down and up.', 'The answer reads row by row, so only the row of each letter matters, not its column.'],
  hints: ['Do you need the real picture with its gaps? Ask what the answer keeps from it.', 'Only the row of each letter matters. Inside one row, letters keep the order in which they were read.', 'Keep one string per row, a current row and a direction. Add each letter to the current row. Flip the direction at the top row and at the bottom row.'],
  idea: 'Reading a row from left to right meets its letters in the order they were written. So each row is a list that only grows at its end. The row index moves like a ball between the top and the bottom.',
  steps: ['If there is one row, or at least as many rows as letters, return the string unchanged.', 'Make one empty string per row. Start at row 0, moving down.', 'Add each letter to the current row.', 'At the top row set the step to +1, at the bottom row to −1. Then move the row by the step.', 'Join the rows from top to bottom.'],
  cx: 'O(n) time, O(n) space for the rows.',
  traps: ['With one row, the top is also the bottom. The step then pushes the row index outside, so return early.', 'Writing step = −step at both ends while the step starts at +1. The flip at row 0 sends the first move to row −1. Set the step as shown, or start it at −1.', 'Building a full grid with spaces. It works but wastes time and memory.'],
  follow: 'Without the row strings: the pattern repeats every 2 × rows − 2 letters. For each row, jump through the string with that period and read its letters directly.',
  fn: 'convert',
  code: [
    'function convert(s, numRows) {',
    '  if (numRows === 1 || numRows >= s.length) return s;   // nothing to fold',
    "  const rows = new Array(numRows).fill('');",
    '  let r = 0, step = 1;',
    '  for (const ch of s) {',
    '    rows[r] += ch;',
    '    if (r === 0) step = 1;                        // top row: go down',
    '    else if (r === numRows - 1) step = -1;        // bottom row: go up',
    '    r += step;',
    '  }',
    "  return rows.join('');",
    '}',
  ],
  call: (f, d) => f(d.s, d.numRows),
  presets: [{ s: 'PAYPALISHIRING', numRows: 3 }, { s: 'ABCDEFGHIJ', numRows: 4 }, { s: 'HELLO', numRows: 2 }],
  gen: () => ({ s: Array.from({ length: 1 + Math.floor(Math.random() * 10) }, () => pick(['A', 'B', 'C', 'D', 'E', 'F', 'G'])).join(''), numRows: 1 + Math.floor(Math.random() * 4) }),
  tests: [[{ s: 'A', numRows: 1 }, 'A'], [{ s: 'PAYPALISHIRING', numRows: 3 }, 'PAHNAPLSIIGYIR'], [{ s: 'PAYPALISHIRING', numRows: 4 }, 'PINALSIGYAHRPI'], [{ s: 'AB', numRows: 1 }, 'AB'], [{ s: 'ABCDE', numRows: 2 }, 'ACEBD'], [{ s: 'ABC', numRows: 5 }, 'ABC']],
  // Independent: no walking. The row of letter i comes from its place inside one period of the pattern.
  brute: d => { const n = d.numRows, period = Math.max(1, 2 * n - 2); let out = ''; for (let row = 0; row < n; row++) for (let i = 0; i < d.s.length; i++) { const k = i % period; if (Math.min(k, period - k) === row) out += d.s[i]; } return out; },
  run(d) {
    const str = d.s, nr = d.numRows, F = [], s = rec(F);
    if (nr === 1 || nr >= str.length) {
      s(2, nr === 1 ? 'With one row, the zigzag is the string itself. Return it unchanged.' : `There are ${plural(nr, 'row')} for ${plural(str.length, 'letter')}. The letters only go down once, so the string is returned unchanged.`, [A('s', str.split(''), { cls: () => 'hit' })], [['numRows', nr]], { end: true });
      F.res = str; return F;
    }
    // Where each letter sits in the picture: the column grows by one on every step up.
    const place = []; { let r = 0, st = 1, col = 0; for (let i = 0; i < str.length; i++) { place.push([r, col]); if (r === 0) st = 1; else if (r === nr - 1) st = -1; if (st === -1) col++; r += st; } }
    const width = place[place.length - 1][1] + 1, rows = new Array(nr).fill('');
    let r = 0, step = 1, asks = 0;
    const show = (i, placed) => {
      const g = Array.from({ length: nr }, (_, y) => Array.from({ length: width }, () => ({ v: '', c: y === r ? 'sel' : '' })));
      for (let k = 0; k < placed; k++) g[place[k][0]][place[k][1]] = { v: str[k], c: k === i ? 'on' : 'hit' };
      return [A('s', str.split(''), { cls: x => (x === i ? 'on' : x < placed ? 'pre' : ''), ptrs: i >= 0 && i < str.length ? [{ n: 'ch', i, c: 'p1' }] : [] }), G('zigzag', g, { rh: g.map((_, y) => 'row ' + y) }), L('rows', rows.map((t, y) => `${y}: "${t}"`))];
    };
    s(4, `One empty string for each of the ${nr} rows. Start at row 0 and move down.`, show(-1, 0), [['r', r], ['step', step]]);
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      rows[r] += ch;
      s(6, `Add "${ch}" to row ${r}. That row is now "${rows[r]}".`, show(i, i + 1), [['ch', ch], ['r', r], ['step', step]]);
      const was = r, oldStep = step;
      if (r === 0) step = 1; else if (r === nr - 1) step = -1;
      r += step;
      // Ask at the two ends only: that is where the direction is decided.
      const ask = (was === 0 || was === nr - 1) && asks++ < 4 ? { ask: { q: `"${ch}" went to row ${was}, the ${was === 0 ? 'top' : 'bottom'} row. Which row comes next?`, right: 'Row ' + r, wrong: [...new Set([was, was === 0 ? nr - 1 : 0])].filter(x => x !== r).map(x => 'Row ' + x) } } : {};
      s(9, was === 0 ? `Row 0 is the top, so step = 1${oldStep === 1 ? '' : ': the direction flips'}. Move down to row ${r}.` : was === nr - 1 ? `Row ${was} is the bottom, so step = −1: the direction flips. Move up to row ${r}.` : `Row ${was} is in the middle, so the step stays ${step === 1 ? '1' : '−1'}. Move ${step === 1 ? 'down' : 'up'} to row ${r}.`, show(i, i + 1), [['r', r], ['step', step]], ask);
    }
    const res = rows.join('');
    r = -1;
    s(11, `Join the rows from top to bottom: ${rows.map(t => '"' + t + '"').join(' + ')} = "${res}".`, show(-1, str.length), [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 14,
  ask: 'Return the longest piece of text that every string in a list starts with. Return an empty string if they share no start.',
  signals: ['All strings must agree, position by position, from the left.', 'The answer can never be longer than the shortest string.'],
  hints: ['Write the strings under each other. In which direction do you read to compare them?', 'Read column by column. The prefix grows while every string has the same letter in that column.', 'Take the letters of the first string one by one. Compare each with the same position in every other string. Stop at the first difference or when a string ends.'],
  idea: 'A prefix is shared only if every string agrees at every position of it. Checking positions from the left, the first disagreement ends the prefix for good. Everything before it was agreed by all strings.',
  steps: ['Use the first string as the reference.', 'For each position i of it, look at position i of every other string.', 'If one differs or is already finished, return the first i letters of the reference.', 'If no position fails, the whole first string is the prefix.'],
  cx: 'O(total letters) time in the worst case, O(1) extra space.',
  traps: ['Reading past the end of a shorter string. In JavaScript that gives undefined, which counts as different; in other languages check the length first.', 'Returning one letter too many. When column i fails, only the first i letters are shared, so the cut ends before index i.', 'Forgetting that a list with one string returns that string.'],
  follow: 'Another way: sort the strings and compare only the first and the last one. It is shorter to write, but sorting costs more time.',
  fn: 'longestCommonPrefix',
  code: [
    'function longestCommonPrefix(strs) {',
    '  const first = strs[0];',
    '  for (let i = 0; i < first.length; i++) {',
    '    for (let k = 1; k < strs.length; k++) {',
    '      // a string that has ended gives undefined here, which is also a mismatch',
    '      if (strs[k][i] !== first[i]) return first.slice(0, i);',
    '    }',
    '  }',
    '  return first;',
    '}',
  ],
  call: (f, d) => f(d.strs),
  presets: [{ strs: ['flower', 'flow', 'flight'] }, { strs: ['dog', 'racecar', 'car'] }, { strs: ['inter', 'internet', 'interval'] }],
  gen: () => { const str = n => Array.from({ length: n }, () => pick(['a', 'b'])).join(''); const pre = str(Math.floor(Math.random() * 4)); return { strs: Array.from({ length: 1 + Math.floor(Math.random() * 4) }, () => pre + str(Math.floor(Math.random() * 3))) }; },
  tests: [[{ strs: [''] }, ''], [{ strs: ['a'] }, 'a'], [{ strs: ['flower', 'flow', 'flight'] }, 'fl'], [{ strs: ['dog', 'racecar', 'car'] }, ''], [{ strs: ['ab', 'a'] }, 'a'], [{ strs: ['abc', 'abc'] }, 'abc'], [{ strs: ['a', 'ab'] }, 'a'], [{ strs: ['', 'b'] }, ''], [{ strs: ['ab', 'ac', 'ab'] }, 'a']],
  // Independent: try whole prefixes of the first string, longest first.
  brute: d => { for (let len = d.strs[0].length; len > 0; len--) { const pre = d.strs[0].slice(0, len); if (d.strs.every(t => t.startsWith(pre))) return pre; } return ''; },
  run(d) {
    const strs = d.strs, first = strs[0], F = [], s = rec(F), width = Math.max(1, ...strs.map(t => t.length)); let asks = 0;
    // good = number of agreed columns, col = column being checked, badRow = the string that broke it
    const show = (good, col, badRow) => [G('strings', strs.map((t, k) => Array.from({ length: width }, (_, x) => ({ v: x < t.length ? t[x] : '', c: x < good ? 'hit' : x === col ? (k === badRow ? 'bad' : badRow >= 0 && k > badRow ? '' : 'on') : x >= t.length ? 'out' : '' }))), { rh: strs.map((_, k) => 'strs[' + k + ']'), ch: Array.from({ length: width }, (_, x) => String(x)) }), L('prefix so far', ['"' + first.slice(0, good) + '"'])];
    s(2, `Use the first string, "${first}", as the reference. Compare the others with it, one column at a time.`, show(0, -1, -1), [['first', '"' + first + '"']]);
    for (let i = 0; i < first.length; i++) {
      let bad = -1;
      for (let k = 1; k < strs.length; k++) if (strs[k][i] !== first[i]) { bad = k; break; }
      const ask = asks++ < 5 && strs.length > 1 ? { ask: { q: `Column ${i}: the reference has "${first[i]}". Do all other strings have "${first[i]}" there?`, right: bad < 0 ? 'Yes, the prefix grows' : 'No, stop here', wrong: [bad < 0 ? 'No, stop here' : 'Yes, the prefix grows'] } } : {};
      if (bad >= 0) {
        const res = first.slice(0, i);
        s(6, `Column ${i}: strs[${bad}] ${i >= strs[bad].length ? 'has already ended' : 'has "' + strs[bad][i] + '"'}, but the reference has "${first[i]}". ${i ? `Return the first ${plural(i, 'letter')}: "${res}".` : 'No column agreed, so return the empty string.'}`, show(i, i, bad), [['i', i], ['k', bad]], Object.assign({ end: true }, ask));
        F.res = res; return F;
      }
      s(strs.length > 1 ? 6 : 4, strs.length > 1 ? `Column ${i}: every other string also has "${first[i]}". The shared prefix is now "${first.slice(0, i + 1)}".` : `Column ${i}: there is no other string to compare with, so "${first[i]}" is kept.`, show(i + 1, -1, -1), [['i', i]], ask);
    }
    s(9, first.length ? `No column failed, so the whole reference "${first}" is the prefix.` : 'The reference is empty, so the prefix is the empty string.', show(first.length, -1, -1), [], { end: true });
    F.res = first; return F;
  },
});
})();
