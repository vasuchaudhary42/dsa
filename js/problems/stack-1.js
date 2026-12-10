// Stacks, part 1: matching with a stack, and one sorted (monotonic) stack.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/stack-1.js
(() => {
// Text in quotes for notes and chips, cut short when it is long.
const qt = t => (t.length > 22 ? `"${t.slice(0, 19)}…" (${t.length} letters)` : `"${t}"`);

// ---- A problem that reuses an existing animation: text only.
DSA.problem({
  num: 20, anim: 'parens',
  ask: 'A string holds only the brackets ( ) [ ] { }. Say whether it is valid: every opening bracket is closed by the same kind of bracket, and in the right order.',
  signals: ['Pairs that nest inside each other: brackets, tags, quotes.', 'The thing opened last must be closed first.'],
  hints: ['When you meet a closing bracket, which opening bracket must it belong to?', 'It must match the most recent opening bracket that is still open. Which data structure gives you the most recent item first?', 'Push every opening bracket on a stack. For a closing bracket, pop and compare. At the end the stack must be empty.'],
  idea: 'Brackets close in the opposite order to the one they opened in. A stack returns items in exactly that order. So the top of the stack is always the only bracket that may close next.',
  steps: ['Make an empty stack and a table from each closing bracket to its opening bracket.', 'For an opening bracket: push it.', 'For a closing bracket: pop the top. If it is not the matching opening bracket, return false.', 'After the last character, return true only if the stack is empty.'],
  cx: 'O(n) time, O(n) space for the stack.',
  traps: ['Returning true without checking that the stack is empty. "((" has no wrong pair but is not valid.', 'A closing bracket when the stack is empty, as in ")(". In many languages that pop crashes, so check for empty first. Here pop gives undefined, which matches nothing.', 'Counting each kind of bracket. "([)]" has equal counts but the order is wrong.'],
  follow: 'With only one kind of bracket, a counter is enough: add 1 to open, subtract 1 to close, never go below 0. That uses O(1) space.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 71,
  ask: 'Turn a Unix file path into its shortest form. A single dot means "this folder" and two dots mean "go up one folder". Repeated slashes count as one. The result starts with one slash and has no slash at the end.',
  signals: ['A later item ("..") cancels the most recent earlier item.', 'The input is a list of commands and only the final position matters.'],
  hints: ['Cut the path at every slash. What kinds of pieces can you get?', 'A name goes one folder deeper. Two dots undo the most recent name that is still there. Which structure gives you the most recent item?', 'Keep a stack of folder names. Push a name, pop on two dots, skip empty pieces and single dots. Join the stack with slashes.'],
  idea: 'The stack always holds the folders from the root down to where you are now. "Go up" removes the deepest folder, which is the one added last. So the stack is the answer, read from bottom to top.',
  steps: ['Split the path at "/".', 'Skip a piece that is empty or is ".".', 'For "..", pop the stack if it has anything.', 'Push any other piece: it is a folder name.', 'Return "/" followed by the stack joined with "/".'],
  cx: 'O(n) time, O(n) space. n is the length of the path.',
  traps: ['Treating "..." as a command. Only "." and ".." are special. Three dots are a normal name.', 'Going above the root. "/../" must stay "/". In JavaScript, pop on an empty array is safe; in other languages check first.', 'Forgetting the first slash when the stack is empty. The answer for the root is "/", not an empty string.'],
  follow: 'They may ask for a relative path, which does not start at the root. Then ".." on an empty stack cannot be dropped: you must keep it in the answer.',
  fn: 'simplifyPath',
  code: [
    'function simplifyPath(path) {',
    '  const st = [];',
    "  for (const part of path.split('/')) {",
    "    if (part === '' || part === '.') continue;   // nothing to do",
    "    if (part === '..') st.pop();                 // go up one folder",
    '    else st.push(part);                          // go into a folder',
    '  }',
    "  return '/' + st.join('/');",
    '}',
  ],
  call: (f, d) => f(d.path),
  presets: [{ path: '/home/user/../docs/./a//b/' }, { path: '/../x/.../y/..' }, { path: '/a/b/../../..' }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 6); return { path: '/' + Array.from({ length: n }, () => pick(['a', 'b', 'src', '..', '..', '.', '', '...', 'x'])).join('/') + pick(['', '/']) }; },
  tests: [[{ path: '/home/' }, '/home'], [{ path: '/../' }, '/'], [{ path: '/home//foo/' }, '/home/foo'], [{ path: '/a/./b/../../c/' }, '/c'], [{ path: '/' }, '/'], [{ path: '/.../a/../b' }, '/.../b'], [{ path: '/a/../../b/..' }, '/']],
  // Slow and independent: rewrite the text itself, one small rule at a time, until nothing changes.
  brute: d => {
    let p = d.path + '/', before = '';
    while (p !== before) {
      before = p;
      p = p.replace(/\/\/+/g, '/');
      p = p.replace('/./', '/');
      const next = p.replace(/\/(?!\.\.?\/)[^/]+\/\.\.\//, '/');
      p = next !== p ? next : p.replace(/^\/\.\.\//, '/');
    }
    return p.length > 1 ? p.slice(0, -1) : p;
  },
  run(d) {
    const parts = d.path.split('/'), F = [], s = rec(F), st = []; let asked = 0;
    const cells = parts.map(p => (p === '' ? '""' : p));
    const show = i => [A('pieces of the path, cut at each "/"', cells, { cls: x => (x === i ? 'on' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < parts.length ? [{ n: 'part', i, c: 'p1' }] : [] }), L('stack of folder names', st, 'stack')];
    s(2, `The path is "${d.path}". The stack will hold the folders from the root down to where we are.`, show(-1), []);
    s(3, `Cutting at each "/" gives ${parts.length} pieces. A piece is empty where two slashes touch, and at the start or the end.`, show(-1), []);
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (part === '' || part === '.') { s(4, part === '' ? `Piece ${i} is empty. Skip it.` : `Piece ${i} is ".", which means "this folder". Skip it.`, show(i), [['part', cells[i]]]); continue; }
      const opts = ['Push it as a folder name', 'Pop the top folder', 'Skip it'];
      if (part === '..') {
        const top = st.pop();
        s(5, top === undefined ? 'Piece ".." means go up, but we are at the root already. The stack stays empty.' : `Piece ".." means go up one folder. Pop "${top}".`, show(i), [['part', part]], top === undefined ? {} : { ask: { q: `The piece is "..". The top of the stack is "${top}". What happens?`, right: opts[1], wrong: [opts[0], opts[2]] } });
      } else {
        st.push(part);
        s(6, `"${part}" is a folder name${part === '...' ? ' (three dots are not special)' : ''}. Push it: we are one folder deeper.`, show(i), [['part', part]], asked++ < 1 ? { ask: { q: `The piece is "${part}". What happens?`, right: opts[0], wrong: [opts[1], opts[2]] } } : {});
      }
    }
    const res = '/' + st.join('/');
    s(8, st.length ? `Join the stack from bottom to top with "/": "${res}".` : 'The stack is empty, so we are at the root: "/".', show(parts.length), [['answer', res]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 394,
  ask: 'Decode a string written in a short form. A number followed by text in square brackets means: repeat that text this many times. Groups can sit inside other groups, as in 3[a2[c]].',
  signals: ['Brackets that nest, where the inner part must be finished before the outer part.', 'When a bracket closes, you need what you had before it opened.'],
  hints: ['In 3[a2[c]], which group can you decode first? What must you remember while you do it?', 'When a bracket opens, you start a new empty text. You must save the text built so far, and the number, to come back to them later.', 'Push the pair of text so far and number at each opening bracket. At each closing bracket, pop the pair and set the text to the saved text plus the current text repeated.'],
  idea: 'An opening bracket pauses the outer group and starts an inner one. The inner group always closes first, so the paused groups come back in last in, first out order. The stack stores exactly what each paused group needs: its text and its count.',
  steps: ['Keep cur (the text of the group being built), num (the number being read) and a stack.', 'Digit: num = num × 10 + digit.', 'Opening bracket: push [cur, num], then reset cur to empty and num to 0.', 'Closing bracket: pop [prev, k] and set cur = prev + cur repeated k times.', 'Letter: add it to cur.', 'At the end, cur is the answer.'],
  cx: 'O(length of the answer) time and space. The answer can be much longer than the input.',
  traps: ['Reading a number as one digit. "12[a]" needs num = num × 10 + digit.', 'Forgetting to reset num after the push. The next group would start with the old number.', 'Saving only the count. The text before the bracket is lost when cur is reset.'],
  follow: 'The same answer can be written with recursion: a function decodes one group and calls itself at each opening bracket. The call stack then does the work of this stack.',
  fn: 'decodeString',
  code: [
    'function decodeString(s) {',
    '  const st = [];',
    "  let cur = '', num = 0;",
    '  for (const c of s) {',
    "    if (c >= '0' && c <= '9') num = num * 10 + Number(c);",
    "    else if (c === '[') {",
    '      st.push([cur, num]);            // save the outer text and its count',
    "      cur = ''; num = 0;              // start the inner group",
    "    } else if (c === ']') {",
    '      const [prev, k] = st.pop();',
    '      cur = prev + cur.repeat(k);     // the group is finished: attach it',
    '    } else cur += c;',
    '  }',
    '  return cur;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: '3[a2[c]]' }, { s: '2[ab]3[c]d' }, { s: 'x12[y]' }],
  gen: () => { const g = dep => { let o = ''; const n = 1 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) o += dep < 2 && Math.random() < 0.45 ? (1 + Math.floor(Math.random() * 3)) + '[' + g(dep + 1) + ']' : pick(['a', 'b', 'c', 'xy']); return o; }; return { s: g(0) }; },
  tests: [[{ s: '3[a]2[bc]' }, 'aaabcbc'], [{ s: '3[a2[c]]' }, 'accaccacc'], [{ s: '2[abc]3[cd]ef' }, 'abcabccdcdcdef'], [{ s: 'abc' }, 'abc'], [{ s: '10[a]' }, 'aaaaaaaaaa'], [{ s: '' }, '']],
  // Slow and independent: find a group with no bracket inside it, write it out, and scan again from the start.
  brute: d => { let t = d.s; const re = /(\d+)\[([a-z]*)\]/; while (re.test(t)) t = t.replace(re, (m, k, w) => w.repeat(Number(k))); return t; },
  run(d) {
    const str = d.s, F = [], s = rec(F), st = []; let cur = '', num = 0;
    const show = i => [A('s', str.split(''), { cls: x => (x === i ? 'on' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < str.length ? [{ n: 'c', i, c: 'p1' }] : [] }), L('stack of paused groups (text before, count)', st.map(([p, k]) => `${qt(p)} × ${k}`), 'stack'), L('cur, the text of the open group', [qt(cur)])];
    const vars = () => [['cur', qt(cur)], ['num', num]];
    s(3, 'cur is the text being built. num is the number being read. The stack will hold the groups that are paused.', show(-1), vars());
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c >= '0' && c <= '9') {
        const old = num; num = num * 10 + Number(c);
        s(5, old ? `Digit ${c} continues the number: ${old} × 10 + ${c} = ${num}.` : `Digit ${c}: num = ${num}. It is the count for the next group.`, show(i), vars());
      } else if (c === '[') {
        st.push([cur, num]); const sp = cur, sk = num; cur = ''; num = 0;
        s(8, `A group opens. Save the text so far, ${qt(sp)}, with the count ${sk}. Then start the inner group with empty text.`, show(i), vars());
      } else if (c === ']') {
        const [prev, k] = st.pop(), inner = cur, done = prev + inner.repeat(k);
        const wrong = [...new Set([inner.repeat(k), prev + inner, inner, done + (inner || 'a')])].filter(w => w !== done).slice(0, 2).map(qt);
        s(10, `The group closes. Pop the top: ${prev ? 'the text before it was ' + qt(prev) : 'no text was before it'}, and its count is ${k}.`, show(i), vars().concat([['prev', qt(prev)], ['k', k]]));
        cur = done;
        s(11, `Repeat ${qt(inner)} ${k} time${k === 1 ? '' : 's'}${prev ? ' and put it after ' + qt(prev) : ''}. cur is now ${qt(cur)}.`, show(i), vars().concat([['prev', qt(prev)], ['k', k]]), done.length <= 22 ? { ask: { q: `cur is ${qt(inner)}. The popped text is ${qt(prev)} and the count is ${k}. What is cur after this line?`, right: qt(done), wrong } } : {});
      } else {
        cur += c;
        s(12, `"${c}" is a letter. Add it to cur: ${qt(cur)}.`, show(i), vars());
      }
    }
    s(14, `Every group is closed and the stack is empty. The answer is ${qt(cur)}.`, show(str.length), [['answer', qt(cur)]], { end: true });
    F.res = cur; return F;
  },
});

DSA.problem({
  num: 735,
  ask: 'Asteroids sit in a row. The size is the absolute value. A positive one moves right and a negative one moves left, all at the same speed. When two meet, the smaller explodes; equal sizes both explode. Return what is left.',
  signals: ['A new item can destroy the most recent items before it, one after another.', 'Only neighbours interact, and the survivors keep their order.'],
  hints: ['Which pairs of asteroids can ever meet? Think about the two directions.', 'Only a right mover with a left mover somewhere after it. So a new left mover fights the nearest survivor before it, then the next nearest.', 'Keep the survivors on a stack. While the new one moves left and the top moves right, compare sizes: pop the top, or drop the new one, or both. Push the new one if it lives.'],
  idea: 'The stack holds the asteroids that are still alive, in row order. A new left mover can only hit the nearest right mover, which is the top. If it wins, the next top is its new neighbour. So all fights happen at the top of the stack.',
  steps: ['For each asteroid a, mark it alive.', 'While a is alive, a moves left, and the top of the stack moves right: they meet.', 'Top smaller than a: pop the top and look at the next one.', 'Same size: pop the top, and a is gone.', 'Top bigger: a is gone.', 'If a is still alive, push it.'],
  cx: 'O(n) time, O(n) space. Each asteroid is pushed once and popped at most once.',
  traps: ['Fighting when the top moves left and the new one moves right. They move apart and never meet.', 'Using "if" where "while" is needed. One big left mover can destroy many asteroids.', 'On equal sizes, popping the top but still pushing the new one. Both must go.'],
  follow: 'They ask why it is O(n) with a loop inside a loop. Every pop removes an asteroid that was pushed once, so there are at most n pops in total.',
  fn: 'asteroidCollision',
  code: [
    'function asteroidCollision(asteroids) {',
    '  const st = [];',
    '  for (const a of asteroids) {',
    '    let alive = true;',
    '    while (alive && a < 0 && st.length && st[st.length - 1] > 0) {',
    '      const top = st[st.length - 1];       // they move towards each other',
    '      if (top < -a) st.pop();              // top is smaller: it explodes',
    '      else {',
    '        if (top === -a) st.pop();          // same size: both explode',
    '        alive = false;                     // a explodes',
    '      }',
    '    }',
    '    if (alive) st.push(a);',
    '  }',
    '  return st;',
    '}',
  ],
  call: (f, d) => f(d.a),
  presets: [{ a: [5, 10, 2, -5, -12, 7, -7] }, { a: [-2, -1, 1, 2] }, { a: [10, 2, -5] }],
  gen: () => ({ a: R(Math.floor(Math.random() * 8), 1, 9).map(v => (Math.random() < 0.5 ? v : -v)) }),
  tests: [[{ a: [5, 10, -5] }, [5, 10]], [{ a: [8, -8] }, []], [{ a: [10, 2, -5] }, [10]], [{ a: [-2, -1, 1, 2] }, [-2, -1, 1, 2]], [{ a: [] }, []], [{ a: [1, -2, -2, -2] }, [-2, -2, -2]], [{ a: [3] }, [3]]],
  // Slow and independent: find any neighbours that face each other, settle that one fight, and start again.
  brute: d => {
    const row = d.a.slice();
    for (;;) {
      const i = row.findIndex((v, x) => v > 0 && x + 1 < row.length && row[x + 1] < 0);
      if (i < 0) return row;
      const l = row[i], r = -row[i + 1];
      if (l === r) row.splice(i, 2); else if (l < r) row.splice(i, 1); else row.splice(i + 1, 1);
    }
  },
  run(d) {
    const as = d.a, F = [], s = rec(F), st = [], gone = {}; let calm = 0;
    const o = ['The top explodes', 'The new one explodes', 'Both explode', 'They never meet'];
    const dir = v => (v > 0 ? 'right' : 'left');
    const ask = (w, a, t) => ({ ask: { q: `The new one is ${a} and moves ${dir(a)}. The top of the stack is ${t} and moves ${dir(t)}. What happens?`, right: o[w], wrong: o.filter((x, k) => k !== w) } });
    const show = i => [A('asteroids (positive moves right, negative moves left)', as, { cls: x => (x === i ? 'on' : gone[x] ? 'bad' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < as.length ? [{ n: 'a', i, c: 'p1' }] : [] }), L('stack of asteroids still alive', st.map(x => as[x]), 'stack')];
    s(2, 'The stack holds the asteroids that are still alive, in row order. All fights happen at its top.', show(-1), []);
    for (let i = 0; i < as.length; i++) {
      const a = as[i]; let alive = true, fought = false;
      while (alive && a < 0 && st.length && as[st[st.length - 1]] > 0) {
        const ti = st[st.length - 1], top = as[ti]; fought = true;
        if (top < -a) { st.pop(); gone[ti] = 1; s(7, `They meet. Top ${top} is smaller than ${-a}, the size of ${a}. So ${top} explodes: pop it. ${a} keeps moving left.`, show(i), [['a', a], ['top', top], ['alive', alive]], ask(0, a, top)); }
        else if (top === -a) { st.pop(); gone[ti] = 1; gone[i] = 1; alive = false; s(10, `They meet. ${top} and ${a} have the same size. Both explode: pop ${top}, and ${a} is not alive.`, show(i), [['a', a], ['top', top], ['alive', alive]], ask(2, a, top)); }
        else { gone[i] = 1; alive = false; s(10, `They meet. Top ${top} is bigger than ${-a}, the size of ${a}. So ${a} explodes. The stack does not change.`, show(i), [['a', a], ['top', top], ['alive', alive]], ask(1, a, top)); }
      }
      if (alive) {
        const t = st.length ? as[st[st.length - 1]] : null;
        const why = a > 0 ? (t === null ? `${a} moves right and the stack is empty.` : `${a} moves right. Everything on the stack is behind it, so it meets nothing.`) : t === null ? (fought ? `Nothing is left in front of ${a}.` : `${a} moves left and nothing is before it.`) : `The top ${t} also moves left, so ${a} never meets it.`;
        st.push(i);
        s(13, `${why} Push ${a}.`, show(i), [['a', a], ['alive', true]], t !== null && !fought && calm++ < 2 ? ask(3, a, t) : {});
      }
    }
    const res = st.map(x => as[x]);
    s(15, res.length ? `No more asteroids. The ones left are [${res.join(', ')}].` : 'No asteroid is left. Return an empty list.', show(as.length), [['answer', `[${res.join(', ')}]`]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 2390,
  ask: 'A string has letters and stars. Each star removes itself and the nearest letter to its left that is still there. Return the string after all stars are used. Every star is sure to have such a letter.',
  signals: ['A special character deletes the most recent kept character, like a backspace key.', 'Only the final text matters.'],
  hints: ['When a star arrives, which of the letters read so far does it remove?', 'It removes the most recent letter that is still there. Earlier letters are not touched until that one is gone.', 'Push each letter on a stack. On a star, pop one letter. Join the stack at the end.'],
  idea: 'The nearest remaining letter to the left of a star is the letter added last and not yet removed. That is the top of a stack. So each star is one pop, and the letters left on the stack are the answer in order.',
  steps: ['Make an empty stack.', 'For a letter: push it.', 'For a star: pop the top.', 'Join the stack into a string.'],
  cx: 'O(n) time, O(n) space.',
  traps: ['Deleting from the string itself at each star. Each delete copies the string, so the total is O(n²).', 'Scanning left from each star to find a letter. With many stars that is also O(n²).'],
  follow: 'Backspace String Compare (844) uses the same idea on two strings. For O(1) space there, read both from the right and count the backspaces to skip.',
  fn: 'removeStars',
  code: [
    'function removeStars(s) {',
    '  const st = [];',
    '  for (const c of s) {',
    "    if (c === '*') st.pop();      // the star removes the nearest letter",
    '    else st.push(c);',
    '  }',
    "  return st.join('');",
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'leet**cod*e' }, { s: 'ab*c**d' }, { s: 'erase*****' }],
  gen: () => { const n = Math.floor(Math.random() * 10); let s = '', open = 0; for (let i = 0; i < n; i++) { if (open > 0 && Math.random() < 0.4) { s += '*'; open--; } else { s += pick(['a', 'b', 'c', 'd']); open++; } } return { s }; },
  tests: [[{ s: 'leet**cod*e' }, 'lecoe'], [{ s: 'erase*****' }, ''], [{ s: 'a' }, 'a'], [{ s: 'ab*c' }, 'ac'], [{ s: '' }, ''], [{ s: 'abc***' }, '']],
  // Slow and independent: delete the first "letter then star" pair from the text, again and again.
  brute: d => { let t = d.s; const re = /[^*]\*/; while (re.test(t)) t = t.replace(re, ''); return t; },
  run(d) {
    const str = d.s, F = [], s = rec(F), st = [], gone = {}; let asked = 0;
    const show = i => [A('s', str.split(''), { cls: x => (x === i ? 'on' : gone[x] ? 'bad' : x < i ? 'pre' : ''), ptrs: i >= 0 && i < str.length ? [{ n: 'c', i, c: 'p1' }] : [] }), L('stack of letters still kept', st.map(x => str[x]), 'stack')];
    s(2, 'The stack holds the letters that are still kept. Its top is the nearest letter to the left.', show(-1), []);
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c === '*') {
        const ti = st.pop(), top = ti === undefined ? null : str[ti];
        if (ti !== undefined) { gone[ti] = 1; gone[i] = 1; }
        const wrong = ['Nothing is removed'].concat(st.length ? [`The bottom of the stack, "${str[st[0]]}" from index ${st[0]}`] : []);
        s(4, top === null ? 'A star, but no letter is left to remove.' : `A star. The nearest letter still kept is "${top}" from index ${ti}, the top of the stack. Pop it.`, show(i), [['c', c]], top === null || asked++ >= 3 ? {} : { ask: { q: `The star at index ${i} arrives. What does it remove?`, right: `The top of the stack, "${top}" from index ${ti}`, wrong } });
      } else {
        st.push(i);
        s(5, `"${c}" is a letter. Push it. A later star may still remove it.`, show(i), [['c', c]]);
      }
    }
    const res = st.map(x => str[x]).join('');
    s(7, res ? `Join the stack from bottom to top: "${res}".` : 'The stack is empty, so the answer is the empty string.', show(str.length), [['answer', `"${res}"`]], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 402,
  ask: 'A number is given as a string of digits. Remove exactly k digits so that the number left is as small as possible. Return it as a string without leading zeros, or "0" if nothing is left.',
  signals: ['Remove items to make a sequence smallest or largest while keeping the order.', 'A digit should go when a smaller digit comes right after it.'],
  hints: ['Two numbers have the same length. Which digit decides which one is smaller?', 'The leftmost digit where they differ. So look for the first digit that is bigger than the digit after it. Removing it puts a smaller digit in an earlier place.', 'Keep the chosen digits on a stack. Before pushing a digit, pop every top that is bigger while k is above 0. If k is left at the end, cut from the end.'],
  idea: 'An earlier place counts more than a later one. So removing a digit that has a smaller digit right after it always makes the number smaller. While k is above 0, the pops keep the stack monotonic: its digits never fall from bottom to top. If k is still above 0 at the end, no such pair is left, and the biggest digits are at the end. Cut them there.',
  steps: ['For each digit c: while k > 0 and the top of the stack is bigger than c, pop and lower k.', 'Push c.', 'After the loop, if k is still above 0, pop k digits from the end.', 'Join the stack, drop leading zeros, and return "0" if nothing is left.'],
  cx: 'O(n) time, O(n) space. Each digit is pushed once and popped at most once.',
  traps: ['Forgetting the leftover k. For "12345" nothing is popped in the loop, so the last k digits must be cut.', 'Leaving leading zeros: "10200" with k = 1 gives "0200", which must become "200".', 'Returning an empty string when every digit is removed. The answer is "0".', 'Popping equal digits. Use "bigger than", not "bigger than or equal": removing an equal digit gains nothing and wastes k.'],
  follow: 'The same stack with the test turned around keeps the largest number. Next Greater Element (496, 739) is its relative: there each pop means "the new value is my next bigger value".',
  fn: 'removeKdigits',
  code: [
    'function removeKdigits(num, k) {',
    '  const st = [];',
    '  for (const c of num) {',
    '    while (k > 0 && st.length && st[st.length - 1] > c) {',
    '      st.pop();            // a bigger digit before a smaller one: remove it',
    '      k--;',
    '    }',
    '    st.push(c);',
    '  }',
    '  while (k > 0) { st.pop(); k--; }     // digits never fall now: cut from the end',
    "  const res = st.join('').replace(/^0+/, '');",
    "  return res || '0';",
    '}',
  ],
  call: (f, d) => f(d.num, d.k),
  presets: [{ num: '1432219', k: 3 }, { num: '10200', k: 1 }, { num: '12345', k: 2 }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 7); const num = String(1 + Math.floor(Math.random() * 9)) + R(n - 1, 0, 9).join(''); return { num, k: 1 + Math.floor(Math.random() * n) }; },
  tests: [[{ num: '1432219', k: 3 }, '1219'], [{ num: '10200', k: 1 }, '200'], [{ num: '10', k: 2 }, '0'], [{ num: '9', k: 1 }, '0'], [{ num: '12345', k: 2 }, '123'], [{ num: '112', k: 1 }, '11'], [{ num: '100', k: 1 }, '0']],
  // Slow and independent: try every way to choose which digits stay, and keep the smallest number.
  brute: d => {
    const n = d.num.length; let best = null;
    for (let mask = 0; mask < (1 << n); mask++) {
      let kept = '', cnt = 0;
      for (let i = 0; i < n; i++) if (mask & (1 << i)) { kept += d.num[i]; cnt++; }
      if (cnt !== n - d.k) continue;
      const v = BigInt(kept || '0');
      if (best === null || v < best) best = v;
    }
    return String(best);
  },
  run(d) {
    const num = d.num, F = [], s = rec(F), st = [], gone = {}; let k = d.k;
    const show = i => [A('num', num.split(''), { cls: x => (x === i ? 'on' : gone[x] ? 'bad' : st.includes(x) ? 'sel' : ''), ptrs: i >= 0 && i < num.length ? [{ n: 'c', i, c: 'p1' }] : [] }), L('stack of digits kept so far', st.map(x => num[x]), 'stack')];
    s(2, `Remove ${k} digit${k === 1 ? '' : 's'} from "${num}". The stack holds the digits kept so far. A bigger digit before a smaller one should go.`, show(-1), [['k', k]]);
    for (let i = 0; i < num.length; i++) {
      const c = num[i]; let ask = {};
      if (st.length) {
        const t = num[st[st.length - 1]], pop = k > 0 && t > c;
        ask = { ask: { q: `Digit ${c} arrives. The top of the stack is ${t} and k = ${k}. What happens first?`, right: pop ? `Pop ${t}` : `Push ${c}, no pop`, wrong: [pop ? `Push ${c}, no pop` : `Pop ${t}`] } };
      }
      while (k > 0 && st.length && num[st[st.length - 1]] > c) {
        const ti = st.pop(), t = num[ti]; gone[ti] = 1; k--;
        s(6, `${t} at index ${ti} is bigger than ${c} and stands before it. Remove it, so a smaller digit takes an earlier place. k is now ${k}.`, show(i), [['c', c], ['k', k]], ask); ask = {};
      }
      const t = st.length ? num[st[st.length - 1]] : null;
      const why = t === null ? 'The stack is empty.' : t > c ? `${t} is bigger than ${c}, but k is 0: no removal is left.` : `The top ${t} is not bigger than ${c}, so nothing is popped.`;
      st.push(i);
      s(8, `${why} Push ${c}.`, show(i), [['c', c], ['k', k]], ask);
    }
    if (k > 0) {
      const k0 = k, cut = [];
      while (k > 0) { const ti = st.pop(); gone[ti] = 1; cut.unshift(num[ti]); k--; }
      s(10, `k is still ${k0}. The kept digits never fall from left to right, so the biggest are at the end. Cut the last ${k0}: ${cut.join(', ')}.`, show(num.length), [['k', k]]);
    }
    const joined = st.map(x => num[x]).join(''), res = joined.replace(/^0+/, '');
    s(11, joined === res ? `Join the stack: "${joined}". It has no leading zeros.` : `Join the stack: "${joined}". Drop the leading zeros: "${res}".`, show(num.length), [['res', `"${res}"`]]);
    s(12, res ? `The smallest number is "${res}".` : 'No digit is left, so return "0".', show(num.length), [['answer', `"${res || '0'}"`]], { end: true });
    F.res = res || '0'; return F;
  },
});
})();
