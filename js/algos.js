// The animation library. Each entry: { id, topic, name, lc, code, presets, gen, run(d), check }.
// ===== generic panel helpers =====
const A = (label, vals, o = {}) => ({ t: 'arr', label, cells: vals.map((v, i) => ({ v, c: o.cls ? o.cls(i, v) || '' : '' })), ptrs: o.ptrs || [] });
const L = (label, items, kind = 'list') => ({ t: 'list', label, items: items.map(String), kind });
const G = (label, rows, o = {}) => ({ t: 'grid', label, rows, rh: o.rh, ch: o.ch });
const B = (label, vals, o = {}) => ({ t: 'bars', label, vals, cls: o.cls || (() => ''), ptrs: o.ptrs || [] });
const R = (n, lo, hi) => Array.from({ length: n }, () => lo + Math.floor(Math.random() * (hi - lo + 1)));
const pick = a => a[Math.floor(Math.random() * a.length)];
function rec(F) { return (line, note, panels, vars, extra) => F.push(Object.assign({ line, note, panels, vars: vars || [] }, extra || {})); }
const ALG = [];
// ---------- arrays ----------
ALG.push({ id: 'rotate', topic: 'arrays', name: 'Rotate array by reversal', lc: 189,
  code: ['function rotate(a, k) {', '  k %= a.length;', '  reverse(a, 0, a.length - 1);', '  reverse(a, 0, k - 1);', '  reverse(a, k, a.length - 1);', '}', 'function reverse(a, i, j) {', '  while (i < j) { [a[i], a[j]] = [a[j], a[i]]; i++; j--; }', '}'],
  presets: [{ a: [1, 2, 3, 4, 5, 6, 7], k: 3 }, { a: [-1, -100, 3, 99], k: 2 }], gen: () => ({ a: R(5 + Math.floor(Math.random() * 4), 1, 9), k: 1 + Math.floor(Math.random() * 9) }),
  run(d) { const a = d.a.slice(), n = a.length, F = [], s = rec(F); const k = d.k % n;
    const show = (lo, hi, i, j) => [A('a', a, { cls: x => x >= lo && x <= hi ? 'sel' : '', ptrs: i <= j ? [{ n: 'i', i, c: 'p1' }, { n: 'j', i: j, c: 'p2' }] : [] })];
    s(2, `k = ${d.k} % ${n} = ${k}. Rotating right by k moves the last k values to the front.`, [A('a', a)], [['k', k]]);
    const rev = (lo, hi, line, why) => { let i = lo, j = hi; s(line, why, show(lo, hi, i, j), [['k', k]]); while (i < j) { [a[i], a[j]] = [a[j], a[i]]; s(8, `Swap a[${i}] and a[${j}], then move both pointers inward.`, show(lo, hi, i, j), [['i', i], ['j', j]]); i++; j--; } };
    rev(0, n - 1, 3, 'Reverse the whole array: the last k values are now at the front, but backwards.');
    rev(0, k - 1, 4, `Reverse the first k = ${k} values to put them back in order.`);
    rev(k, n - 1, 5, 'Reverse the rest. Every value is now exactly where the rotation puts it, using O(1) extra space.');
    s(6, `Done: [${a.join(', ')}].`, [A('a', a, { cls: () => 'hit' })], [], { end: true }); F.res = a; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.rotate(d.a.slice(), d.k)) });
ALG.push({ id: 'spiral', topic: 'arrays', name: 'Spiral matrix', lc: 54,
  code: ['function spiral(m) {', '  let top = 0, bot = m.length - 1, lft = 0, rgt = m[0].length - 1;', '  const out = [];', '  while (top <= bot && lft <= rgt) {', '    for (let j = lft; j <= rgt; j++) out.push(m[top][j]); top++;', '    for (let i = top; i <= bot; i++) out.push(m[i][rgt]); rgt--;', '    if (top <= bot) { for (let j = rgt; j >= lft; j--) out.push(m[bot][j]); bot--; }', '    if (lft <= rgt) { for (let i = bot; i >= top; i--) out.push(m[i][lft]); lft++; }', '  }', '  return out;', '}'],
  presets: [{ r: 3, c: 4 }, { r: 4, c: 4 }, { r: 3, c: 1 }], gen: () => ({ r: 1 + Math.floor(Math.random() * 4), c: 1 + Math.floor(Math.random() * 5) }),
  run(d) { const m = Array.from({ length: d.r }, (_, i) => Array.from({ length: d.c }, (_, j) => i * d.c + j + 1)), F = [], s = rec(F), out = [], seen = new Set();
    let top = 0, bot = d.r - 1, lft = 0, rgt = d.c - 1;
    const show = cur => [G('matrix', m.map((row, i) => row.map((v, j) => ({ v, c: cur && cur[0] === i && cur[1] === j ? 'on' : seen.has(i * d.c + j) ? 'pre' : (i < top || i > bot || j < lft || j > rgt) ? 'out' : '' })))), L('out', out)];
    const vars = () => [['top', top], ['bot', bot], ['lft', lft], ['rgt', rgt]];
    s(2, 'Four boundaries mark the unvisited rectangle. Each pass walks one edge and moves that boundary inward.', show(), vars());
    const visit = (i, j, line, why) => { out.push(m[i][j]); seen.add(i * d.c + j); s(line, why, show([i, j]), vars()); };
    while (top <= bot && lft <= rgt) {
      for (let j = lft; j <= rgt; j++) visit(top, j, 5, 'Walk the top edge left to right.'); top++;
      for (let i = top; i <= bot; i++) visit(i, rgt, 6, 'Walk the right edge top to bottom.'); rgt--;
      if (top <= bot) { for (let j = rgt; j >= lft; j--) visit(bot, j, 7, 'Walk the bottom edge right to left (only if a row is left).'); bot--; } else s(7, 'top > bot: no row left, so skip the bottom edge. This check stops a single row from being visited twice.', show(), vars());
      if (lft <= rgt) { for (let i = bot; i >= top; i--) visit(i, lft, 8, 'Walk the left edge bottom to top (only if a column is left).'); lft++; } else s(8, 'lft > rgt: no column left, so skip the left edge.', show(), vars());
    }
    s(10, `All ${d.r * d.c} cells visited exactly once: O(rows × cols).`, show(), vars(), { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.spiral(Array.from({ length: d.r }, (_, i) => Array.from({ length: d.c }, (_, j) => i * d.c + j + 1)))) });
// ---------- hash ----------
ALG.push({ id: 'twosum', topic: 'hash', name: 'Two Sum with a hash map', lc: 1,
  code: ['function twoSum(a, target) {', '  const seen = new Map();', '  for (let i = 0; i < a.length; i++) {', '    const need = target - a[i];', '    if (seen.has(need)) return [seen.get(need), i];', '    seen.set(a[i], i);', '  }', '  return null;', '}'],
  presets: [{ a: [2, 7, 11, 15], t: 9 }, { a: [3, 2, 4, 8, 1], t: 9 }, { a: [5, 1, 4, 2], t: 20 }], gen: () => { const a = R(6, 1, 12); return { a, t: a[Math.floor(Math.random() * 3)] + a[3 + Math.floor(Math.random() * 3)] }; },
  run(d) { const a = d.a, F = [], s = rec(F), seen = new Map();
    const show = (i, hit) => [A('a', a, { cls: x => hit && hit.includes(x) ? 'hit' : x < i ? 'pre' : '', ptrs: i < a.length ? [{ n: 'i', i, c: 'p1' }] : [] }), L('seen (value → index)', [...seen].map(([k, v]) => `${k} → ${v}`), 'map')];
    s(2, 'For each value, ask the map whether its complement has already appeared. One pass, O(1) per lookup.', show(0), [['target', d.t]]);
    for (let i = 0; i < a.length; i++) {
      const need = d.t - a[i];
      s(4, `need = ${d.t} − ${a[i]} = ${need}.`, show(i), [['i', i], ['a[i]', a[i]], ['need', need]]);
      const has = seen.has(need);
      const ask = { q: `Is ${need} already in the map?`, opts: ['Yes: return the pair', 'No: store a[i] and continue'], ans: has ? 0 : 1 };
      if (has) { s(5, `${need} was seen at index ${seen.get(need)}. Return [${seen.get(need)}, ${i}].`, show(i, [seen.get(need), i]), [['need', need]], { ask, end: true }); F.res = [seen.get(need), i]; return F; }
      s(5, `${need} is not in the map yet.`, show(i), [['need', need]], { ask });
      seen.set(a[i], i); s(6, `Store ${a[i]} → ${i}. Checking before storing stops a value from pairing with itself.`, show(i), [['need', need]]);
    }
    s(8, 'No pair found. Return null.', show(a.length), [], { end: true }); F.res = null; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.twoSum(d.a, d.t)) });
ALG.push({ id: 'consec', topic: 'hash', name: 'Longest consecutive sequence', lc: 128,
  code: ['function longestConsecutive(a) {', '  const s = new Set(a); let best = 0;', '  for (const x of s) {', '    if (s.has(x - 1)) continue;', '    let y = x;', '    while (s.has(y + 1)) y++;', '    best = Math.max(best, y - x + 1);', '  }', '  return best;', '}'],
  presets: [{ a: [100, 4, 200, 1, 3, 2] }, { a: [0, 3, 7, 2, 5, 8, 4, 6, 0, 1] }], gen: () => ({ a: R(8, 0, 12) }),
  run(d) { const set = new Set(d.a), xs = [...set], sorted = [...set].sort((p, q) => p - q), F = [], s = rec(F); let best = 0;
    const show = (cur, run) => [A('set (shown sorted)', sorted, { cls: (_, v) => run && v >= run[0] && v <= run[1] ? 'sel' : v === cur ? 'on' : '' })];
    s(2, 'Put every value in a set. Only start counting at x when x − 1 is missing: then each run is walked once.', show(), [['best', 0]]);
    for (const x of xs) {
      const ask = { q: `Is ${x - 1} in the set?`, opts: [`Yes: ${x} is not the start of a run, skip it`, `No: ${x} starts a run, walk it`], ans: set.has(x - 1) ? 0 : 1 };
      if (set.has(x - 1)) { s(4, `${x - 1} is in the set, so ${x} is inside a run that will be counted from its start. Skip.`, show(x), [['x', x], ['best', best]], { ask }); continue; }
      s(4, `${x - 1} is missing: ${x} starts a run.`, show(x), [['x', x], ['best', best]], { ask });
      let y = x; while (set.has(y + 1)) { y++; s(6, `${y} is in the set, so the run grows to ${x}..${y}.`, show(x, [x, y]), [['x', x], ['y', y], ['best', best]]); }
      best = Math.max(best, y - x + 1); s(7, `Run ${x}..${y} has length ${y - x + 1}. best = ${best}.`, show(x, [x, y]), [['best', best]]);
    }
    s(9, `Return ${best}. Every value is visited at most twice, so this is O(n) without sorting.`, show(), [['best', best]], { end: true }); F.res = best; return F; },
  check: (d, F, T) => F.res === T.longestConsecutive(d.a) });
// ---------- sliding window ----------
ALG.push({ id: 'lsub', topic: 'sw', name: 'Longest substring without repeats', lc: 3,
  code: ['function lengthOfLongestSubstring(s) {', '  const last = new Map(); let left = 0, best = 0;', '  for (let i = 0; i < s.length; i++) {', '    if (last.has(s[i]) && last.get(s[i]) >= left)', '      left = last.get(s[i]) + 1;', '    last.set(s[i], i);', '    best = Math.max(best, i - left + 1);', '  }', '  return best;', '}'],
  presets: [{ s: 'abcabcbb' }, { s: 'pwwkew' }, { s: 'abba' }], gen: () => ({ s: R(9, 0, 3).map(x => 'abcd'[x]).join('') }),
  run(d) { const str = d.s, F = [], s = rec(F), last = new Map(); let left = 0, best = 0, bl = 0;
    const show = i => [A('s', str.split(''), { cls: x => x >= left && x <= i ? 'sel' : x >= bl && x < bl + best ? 'best' : '', ptrs: [{ n: 'left', i: left, c: 'p1' }, { n: 'i', i: Math.min(i, str.length - 1), c: 'p2' }] }), L('last seen', [...last].map(([k, v]) => `${k} → ${v}`), 'map')];
    s(2, 'The window [left, i] never contains a repeat. The map remembers where each character was last seen.', show(-1), [['best', 0]]);
    for (let i = 0; i < str.length; i++) {
      const c = str[i], inWin = last.has(c) && last.get(c) >= left;
      const ask = { q: `'${c}' at index ${i}: is it already inside the window?`, opts: ['Yes: jump left past its last position', 'No: just extend the window'], ans: inWin ? 0 : 1 };
      if (inWin) { s(4, `'${c}' was last at ${last.get(c)}, inside the window.`, show(i), [['i', i], ['left', left]], { ask }); left = last.get(c) + 1; s(5, `left jumps to ${left}. It never moves backwards, which is why the check needs last.get(s[i]) >= left.`, show(i), [['left', left]]); }
      else s(4, last.has(c) ? `'${c}' was seen at ${last.get(c)}, but that is before left = ${left}, so it does not matter.` : `'${c}' has not been seen.`, show(i), [['i', i], ['left', left]], { ask });
      last.set(c, i); if (i - left + 1 > best) { best = i - left + 1; bl = left; }
      s(7, `Window "${str.slice(left, i + 1)}" has length ${i - left + 1}. best = ${best}.`, show(i), [['left', left], ['i', i], ['best', best]]);
    }
    s(9, `Return ${best}. Each index enters the window once and left only moves forward: O(n).`, show(str.length - 1), [['best', best]], { end: true }); F.res = best; return F; },
  check: (d, F, T) => F.res === T.longestUnique(d.s) });
ALG.push({ id: 'minwin', topic: 'sw', name: 'Minimum window substring', lc: 76,
  code: ['function minWindow(s, t) {', '  const need = countChars(t); let missing = need.size, l = 0, best = [0, Infinity];', '  for (let r = 0; r < s.length; r++) {', '    if (need.has(s[r])) { need.set(s[r], need.get(s[r]) - 1); if (need.get(s[r]) === 0) missing--; }', '    while (missing === 0) {', '      if (r - l < best[1] - best[0]) best = [l, r];', '      if (need.has(s[l])) { need.set(s[l], need.get(s[l]) + 1); if (need.get(s[l]) > 0) missing++; }', '      l++;', '    }', '  }', '  return best[1] === Infinity ? "" : s.slice(best[0], best[1] + 1);', '}'],
  presets: [{ s: 'ADOBECODEBANC', t: 'ABC' }, { s: 'aabdcab', t: 'abc' }], gen: () => ({ s: R(10, 0, 3).map(x => 'abcd'[x]).join(''), t: R(2, 0, 2).map(x => 'abc'[x]).join('') }),
  run(d) { const str = d.s, F = [], s = rec(F), need = new Map(); for (const c of d.t) need.set(c, (need.get(c) || 0) + 1); let missing = need.size, l = 0, best = [0, Infinity];
    const show = r => [A('s', str.split(''), { cls: x => x >= l && x <= r ? 'sel' : best[1] !== Infinity && x >= best[0] && x <= best[1] ? 'best' : '', ptrs: [{ n: 'l', i: Math.min(l, str.length - 1), c: 'p1' }, { n: 'r', i: Math.max(0, r), c: 'p2' }] }), L('still needed (char → count)', [...need].map(([k, v]) => `${k} → ${v}`), 'map')];
    const vars = r => [['l', l], ['r', r], ['missing', missing], ['best', best[1] === Infinity ? '–' : `"${str.slice(best[0], best[1] + 1)}"`]];
    s(2, `Count what t = "${d.t}" needs. missing = ${missing} distinct characters still uncovered.`, show(-1), vars(-1));
    for (let r = 0; r < str.length; r++) {
      const c = str[r]; if (need.has(c)) { need.set(c, need.get(c) - 1); if (need.get(c) === 0) missing--; }
      s(4, need.has(c) ? `Take '${c}'. Its count becomes ${need.get(c)}${need.get(c) === 0 ? ', fully covered, so missing drops' : ''}.` : `'${c}' is not needed; just extend.`, show(r), vars(r));
      while (missing === 0) {
        if (r - l < best[1] - best[0]) best = [l, r];
        s(6, `The window is valid. Record "${str.slice(l, r + 1)}" if it is the shortest so far, then try to shrink.`, show(r), vars(r));
        const dch = str[l]; if (need.has(dch)) { need.set(dch, need.get(dch) + 1); if (need.get(dch) > 0) missing++; }
        l++; s(8, missing ? `Dropping '${dch}' uncovered it: stop shrinking and grow again.` : `Dropped '${dch}'; still valid, keep shrinking.`, show(r), vars(r));
      }
    }
    const res = best[1] === Infinity ? '' : str.slice(best[0], best[1] + 1);
    s(11, `Return "${res}". Each index enters and leaves once: O(|s| + |t|).`, show(str.length - 1), vars(str.length - 1), { end: true }); F.res = res; return F; },
  check: (d, F, T) => F.res.length === T.minWindow(d.s, d.t).length });
// ---------- prefix ----------
ALG.push({ id: 'subk', topic: 'prefix', name: 'Subarray sum equals k', lc: 560,
  code: ['function subarraySum(a, k) {', '  const seen = new Map([[0, 1]]); let p = 0, count = 0;', '  for (const x of a) {', '    p += x;', '    count += seen.get(p - k) || 0;', '    seen.set(p, (seen.get(p) || 0) + 1);', '  }', '  return count;', '}'],
  presets: [{ a: [1, 1, 1], k: 2 }, { a: [3, 4, 7, 2, -3, 1, 4, 2], k: 7 }, { a: [1, -1, 0], k: 0 }], gen: () => ({ a: R(7, -3, 5), k: R(1, -2, 6)[0] }),
  run(d) { const a = d.a, F = [], s = rec(F), seen = new Map([[0, 1]]), pre = []; let p = 0, count = 0;
    const show = i => [A('a', a, { cls: x => x === i ? 'on' : x < i ? 'pre' : '', ptrs: i >= 0 && i < a.length ? [{ n: 'i', i, c: 'p1' }] : [] }), A('prefix sums so far', pre), L('seen (prefix → count)', [...seen].map(([k, v]) => `${k} → ${v}`), 'map')];
    s(2, 'A subarray (j, i] sums to k exactly when P[i] − P[j] = k. So for each prefix, count earlier prefixes equal to P[i] − k. The seed {0: 1} covers subarrays that start at index 0.', show(-1), [['k', d.k]]);
    a.forEach((x, i) => {
      p += x; pre.push(p); s(4, `p = ${p}.`, show(i), [['p', p], ['k', d.k], ['count', count]]);
      const add = seen.get(p - d.k) || 0; count += add;
      s(5, add ? `${add} earlier prefix(es) equal ${p} − ${d.k} = ${p - d.k}: each one starts a subarray ending here. count = ${count}.` : `No earlier prefix equals ${p - d.k}.`, show(i), [['p', p], ['p − k', p - d.k], ['count', count]]);
      seen.set(p, (seen.get(p) || 0) + 1); s(6, `Record prefix ${p}.`, show(i), [['count', count]]);
    });
    s(8, `Return ${count}. One pass, O(n). A sliding window would fail here because negative numbers break monotonicity.`, show(a.length), [['count', count]], { end: true }); F.res = count; return F; },
  check: (d, F, T) => F.res === T.subarraySumK(d.a, d.k) });
ALG.push({ id: 'diffarr', topic: 'prefix', name: 'Difference array for range updates', lc: 1109,
  code: ['function applyUpdates(n, updates) {', '  const d = new Array(n + 1).fill(0);', '  for (const [l, r, v] of updates) { d[l] += v; d[r + 1] -= v; }', '  const out = []; let run = 0;', '  for (let i = 0; i < n; i++) { run += d[i]; out.push(run); }', '  return out;', '}'],
  presets: [{ n: 6, u: [[1, 3, 2], [2, 5, 3], [0, 1, -1]] }, { n: 5, u: [[0, 4, 1], [1, 2, 5]] }], gen: () => { const n = 6; return { n, u: Array.from({ length: 3 }, () => { const l = Math.floor(Math.random() * n), r = l + Math.floor(Math.random() * (n - l)); return [l, r, R(1, -3, 5)[0]]; }) }; },
  run(d) { const n = d.n, F = [], s = rec(F), df = new Array(n + 1).fill(0), out = []; let run = 0;
    const show = (hl, i) => [L('updates [l, r, v]', d.u.map(x => `[${x.join(', ')}]`)), A('d (difference array)', df, { cls: x => hl && hl.includes(x) ? 'on' : '' }), A('out', out, { cls: x => x === i ? 'on' : '' })];
    s(2, `Each update “add v to [l, r]” costs O(1): +v at l and −v at r + 1. One running sum at the end applies them all.`, show(), []);
    for (const [l, r, v] of d.u) { df[l] += v; df[r + 1] -= v; s(3, `Update [${l}, ${r}, ${v}]: d[${l}] += ${v}, d[${r + 1}] −= ${v}.`, show([l, r + 1]), [['l', l], ['r', r], ['v', v]]); }
    for (let i = 0; i < n; i++) { run += df[i]; out.push(run); s(5, `run += d[${i}] → ${run}. out[${i}] = ${run}.`, show([i], i), [['i', i], ['run', run]]); }
    s(6, `Done: [${out.join(', ')}]. O(1) per update and O(n) once, instead of O(n) per update.`, show(), [], { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.diffArray(d.n, d.u)) });
// ---------- sorting ----------
ALG.push({ id: 'msort', topic: 'sort', name: 'Merge sort, bottom-up', lc: 912,
  code: ['function mergeSort(a) {', '  for (let w = 1; w < a.length; w *= 2)', '    for (let lo = 0; lo < a.length - w; lo += 2 * w)', '      merge(a, lo, lo + w, Math.min(lo + 2 * w, a.length));', '  return a;', '}', 'function merge(a, lo, mid, hi) {', '  const L = a.slice(lo, mid), R = a.slice(mid, hi);', '  let i = 0, j = 0, k = lo;', '  while (i < L.length && j < R.length) a[k++] = L[i] <= R[j] ? L[i++] : R[j++];', '  while (i < L.length) a[k++] = L[i++];', '  while (j < R.length) a[k++] = R[j++];', '}'],
  presets: [{ a: [38, 27, 43, 3, 9, 82, 10] }, { a: [5, 1, 4, 2, 8, 6] }], gen: () => ({ a: R(8, 1, 50) }),
  run(d) { const a = d.a.slice(), n = a.length, F = [], s = rec(F);
    const show = (lo, mid, hi, k) => [A('a', a, { cls: x => x >= lo && x < mid ? 'sel' : x >= mid && x < hi ? 'r2' : '', ptrs: k !== undefined ? [{ n: 'k', i: k, c: 'p1' }] : [] })];
    s(2, 'Width 1: every single element is a sorted run. Each pass merges neighbouring runs into runs twice as long.', show(-1, -1, -1), [['w', 1]]);
    for (let w = 1; w < n; w *= 2) { for (let lo = 0; lo < n - w; lo += 2 * w) { const mid = lo + w, hi = Math.min(lo + 2 * w, n);
      const Lf = a.slice(lo, mid), Rt = a.slice(mid, hi); let i = 0, j = 0, k = lo;
      s(4, `Merge the runs [${Lf.join(', ')}] and [${Rt.join(', ')}].`, show(lo, mid, hi), [['w', w], ['lo', lo], ['mid', mid], ['hi', hi]]);
      while (i < Lf.length && j < Rt.length) { const tk = Lf[i] <= Rt[j]; a[k] = tk ? Lf[i++] : Rt[j++]; s(10, `Take ${a[k]} from the ${tk ? 'left' : 'right'} run${tk ? ' (<= keeps equal values in order: stable)' : ''}.`, show(lo, mid, hi, k), [['w', w], ['i', i], ['j', j]]); k++; }
      while (i < Lf.length) { a[k] = Lf[i++]; s(11, `Copy the rest of the left run: ${a[k]}.`, show(lo, mid, hi, k), [['w', w]]); k++; }
      while (j < Rt.length) { a[k] = Rt[j++]; s(12, `Copy the rest of the right run: ${a[k]}.`, show(lo, mid, hi, k), [['w', w]]); k++; } } }
    s(5, `Sorted: [${a.join(', ')}]. log n passes of O(n) each: O(n log n).`, [A('a', a, { cls: () => 'hit' })], [], { end: true }); F.res = a; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.mergeSort(d.a)) });
ALG.push({ id: 'qsel', topic: 'sort', name: 'Quickselect: k-th largest', lc: 215,
  code: ['function findKthLargest(a, k) {', '  let lo = 0, hi = a.length - 1; const target = a.length - k;', '  while (true) {', '    const p = a[hi]; let w = lo;', '    for (let i = lo; i < hi; i++)', '      if (a[i] < p) { [a[i], a[w]] = [a[w], a[i]]; w++; }', '    [a[w], a[hi]] = [a[hi], a[w]];', '    if (w === target) return a[w];', '    if (w < target) lo = w + 1; else hi = w - 1;', '  }', '}'],
  presets: [{ a: [3, 2, 1, 5, 6, 4], k: 2 }, { a: [3, 2, 3, 1, 2, 4, 5, 5, 6], k: 4 }], gen: () => { const a = R(8, 1, 20); return { a, k: 1 + Math.floor(Math.random() * a.length) }; },
  run(d) { const a = d.a.slice(), F = [], s = rec(F); let lo = 0, hi = a.length - 1; const target = a.length - d.k;
    const show = (w, i) => [A('a', a, { cls: x => x < lo || x > hi ? 'out' : x === hi ? 'r2' : x < w ? 'sel' : '', ptrs: [{ n: 'w', i: w, c: 'p1' }].concat(i !== undefined ? [{ n: 'i', i, c: 'p2' }] : []) })];
    s(2, `The k-th largest sits at index n − k = ${target} in sorted order. Partition, then keep only the side that contains index ${target}.`, show(lo), [['target', target]]);
    while (true) { const p = a[hi]; let w = lo; s(4, `Pivot = a[hi] = ${p}. w marks the end of the “smaller than pivot” region.`, show(w), [['lo', lo], ['hi', hi], ['pivot', p]]);
      for (let i = lo; i < hi; i++) { const sm = a[i] < p; if (sm) { [a[i], a[w]] = [a[w], a[i]]; w++; } s(6, sm ? `${a[w - 1]} < ${p}: swap it into the smaller region; w = ${w}.` : `${a[i]} ≥ ${p}: leave it.`, show(w, i), [['pivot', p], ['w', w]]); }
      [a[w], a[hi]] = [a[hi], a[w]]; s(7, `Put the pivot at index ${w}: everything left is smaller, everything right is at least ${p}.`, show(w), [['pivot', p], ['w', w]]);
      if (w === target) { s(8, `w = ${target}: the pivot ${a[w]} is the ${d.k}-th largest.`, [A('a', a, { cls: x => x === w ? 'hit' : 'out' })], [['answer', a[w]]], { end: true }); F.res = a[w]; return F; }
      if (w < target) lo = w + 1; else hi = w - 1; s(9, `Index ${target} is to the ${w < target ? 'right' : 'left'}; discard the other side. Average O(n) because each step keeps about half.`, show(lo), [['lo', lo], ['hi', hi]]); } },
  check: (d, F, T) => F.res === T.quickselect(d.a, d.k) });


const TM = (label, items, lo, hi, mark) => ({ t: 'time', label, items, lo, hi, mark });
const CH = (label, vals, next, o = {}) => ({ t: 'chain', label, nodes: vals.map((v, i) => ({ v, c: o.cls ? o.cls(i) || '' : '' })), next, ptrs: o.ptrs || [] });
// ---------- binary search ----------
ALG.push({ id: 'lbound', topic: 'bs', name: 'Lower bound from an invariant', lc: 35,
  code: ['function lowerBound(a, x) {', '  let lo = 0, hi = a.length;      // [lo, hi) still unknown', '  while (lo < hi) {', '    const mid = (lo + hi) >> 1;', '    if (a[mid] >= x) hi = mid;    // mid could be the answer', '    else lo = mid + 1;            // mid and everything left are too small', '  }', '  return lo;', '}'],
  presets: [{ a: [1, 3, 5, 5, 5, 8, 9, 12], x: 5 }, { a: [2, 4, 6, 8], x: 9 }, { a: [1, 3, 5, 6], x: 0 }], gen: () => ({ a: R(9, 1, 20).sort((p, q) => p - q), x: R(1, 0, 22)[0] }),
  run(d) { const a = d.a, F = [], s = rec(F); let lo = 0, hi = a.length;
    const show = mid => [A('a (sorted)', a.concat(['end']), { cls: i => i < lo ? 'out' : i >= hi ? 'r2' : i === mid ? 'on' : '', ptrs: [{ n: 'lo', i: lo, c: 'p1' }, { n: 'hi', i: hi, c: 'p2' }].concat(mid !== undefined ? [{ n: 'mid', i: mid, c: 'p3' }] : []) })];
    s(2, `Find the first index with a[i] ≥ ${d.x}. Invariant: everything left of lo is < ${d.x}; everything from hi on is ≥ ${d.x}.`, show(), [['x', d.x]]);
    while (lo < hi) { const mid = (lo + hi) >> 1; s(4, `mid = (${lo} + ${hi}) >> 1 = ${mid}; a[mid] = ${a[mid]}.`, show(mid), [['lo', lo], ['hi', hi], ['mid', mid]]);
      const ok = a[mid] >= d.x; const ask = { q: `a[mid] = ${a[mid]}, x = ${d.x}. Which bound moves?`, opts: ['hi = mid: mid could be the answer', 'lo = mid + 1: mid is too small'], ans: ok ? 0 : 1 };
      if (ok) { hi = mid; s(5, `${a[mid]} ≥ ${d.x}: mid could be the first one, so keep it: hi = ${hi}.`, show(), [['lo', lo], ['hi', hi]], { ask }); } else { lo = mid + 1; s(6, `${a[mid]} < ${d.x}: mid and everything left are too small: lo = ${lo}.`, show(), [['lo', lo], ['hi', hi]], { ask }); } }
    s(8, `lo = hi = ${lo}${lo === a.length ? ': every value is smaller, so the insertion point is the end' : `: a[${lo}] = ${a[lo]} is the first value ≥ ${d.x}`}. O(log n).`, show(), [['answer', lo]], { end: true }); F.res = lo; return F; },
  check: (d, F, T) => F.res === T.lowerBound(d.a, d.x) });
ALG.push({ id: 'koko', topic: 'bs', name: 'Binary search on the answer', lc: 875,
  code: ['function minEatingSpeed(piles, h) {', '  let lo = 1, hi = Math.max(...piles);', '  while (lo < hi) {', '    const mid = Math.floor((lo + hi) / 2);', '    if (hoursAt(mid) <= h) hi = mid;   // fast enough: try slower', '    else lo = mid + 1;                // too slow', '  }', '  return lo;', '}'],
  presets: [{ p: [3, 6, 7, 11], h: 8 }, { p: [30, 11, 23, 4, 20], h: 6 }], gen: () => { const p = R(4, 2, 15); return { p, h: p.length + Math.floor(Math.random() * 6) }; },
  run(d) { const p = d.p, F = [], s = rec(F), hrs = k => p.reduce((t, x) => t + Math.ceil(x / k), 0); let lo = 1, hi = Math.max(...p); const sp = Array.from({ length: hi }, (_, i) => i + 1), known = new Map();
    const show = mid => [L('piles', p), A('candidate speeds', sp, { cls: i => known.has(i + 1) ? (known.get(i + 1) ? 'hit' : 'bad') : (i + 1 < lo || i + 1 > hi) ? 'out' : i + 1 === mid ? 'on' : '', ptrs: [{ n: 'lo', i: lo - 1, c: 'p1' }, { n: 'hi', i: hi - 1, c: 'p2' }].concat(mid ? [{ n: 'mid', i: mid - 1, c: 'p3' }] : []) })];
    s(2, `The answer is a speed between 1 and ${hi}. “Can she finish within ${d.h} hours at speed k?” is false for slow speeds and true for fast ones, so binary search the speed.`, show(), [['h', d.h]]);
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2), t = hrs(mid); s(4, `Try speed ${mid}: ${t} hours.`, show(mid), [['lo', lo], ['hi', hi], ['mid', mid], ['hours', t]]);
      const ok = t <= d.h; known.set(mid, ok); const ask = { q: `Speed ${mid} needs ${t} hours, limit ${d.h}. Next?`, opts: ['Fast enough: hi = mid, try slower', 'Too slow: lo = mid + 1'], ans: ok ? 0 : 1 };
      if (ok) { hi = mid; s(5, `${t} ≤ ${d.h}: speed ${mid} works, and so does anything faster. hi = ${mid}.`, show(), [['lo', lo], ['hi', hi]], { ask }); } else { lo = mid + 1; s(6, `${t} > ${d.h}: too slow, and so is anything slower. lo = ${lo}.`, show(), [['lo', lo], ['hi', hi]], { ask }); } }
    s(8, `Minimum speed = ${lo}. O(n log max): each check is one pass over the piles.`, show(), [['answer', lo]], { end: true }); F.res = lo; return F; },
  check: (d, F, T) => F.res === T.minFeasible(1, Math.max(...d.p), k => d.p.reduce((t, x) => t + Math.ceil(x / k), 0) <= d.h) });
// ---------- intervals ----------
ALG.push({ id: 'mergeiv', topic: 'intervals', name: 'Merge intervals', lc: 56,
  code: ['function merge(intervals) {', '  intervals.sort((x, y) => x[0] - y[0]);', '  const out = [];', '  for (const [a, b] of intervals) {', '    const last = out[out.length - 1];', '    if (last && a <= last[1]) last[1] = Math.max(last[1], b);', '    else out.push([a, b]);', '  }', '  return out;', '}'],
  presets: [{ iv: [[1, 3], [8, 10], [2, 6], [15, 18]] }, { iv: [[1, 4], [4, 5], [6, 7], [0, 2]] }], gen: () => ({ iv: Array.from({ length: 5 }, () => { const a = R(1, 0, 16)[0]; return [a, a + R(1, 1, 4)[0]]; }) }),
  run(d) { const iv = d.iv.map(x => x.slice()).sort((x, y) => x[0] - y[0]), F = [], s = rec(F), out = []; const lo = Math.min(...iv.map(x => x[0])), hi = Math.max(...iv.map(x => x[1]));
    const show = cur => [TM('input, sorted by start', iv.map((x, i) => ({ a: x[0], b: x[1], c: i === cur ? 'on' : i < cur ? 'pre' : '', lab: `[${x[0]}, ${x[1]}]` })), lo, hi), TM('merged output', out.map(x => ({ a: x[0], b: x[1], c: 'hit', lab: `[${x[0]}, ${x[1]}]` })), lo, hi)];
    s(2, 'Sort by start. Then an interval overlaps the merged one before it exactly when its start is at most that one’s end.', show(-1), []);
    iv.forEach(([a, b], i) => { const last = out[out.length - 1], ov = last && a <= last[1];
      const ask = { q: `[${a}, ${b}] against the last merged interval${last ? ` [${last[0]}, ${last[1]}]` : ' (none)'}. Overlap?`, opts: ['Yes: extend the last one', 'No: start a new one'], ans: ov ? 0 : 1 };
      if (ov) { last[1] = Math.max(last[1], b); s(6, `${a} ≤ ${last[1]}: overlap. Extend to [${last[0]}, ${last[1]}].`, show(i), [['a', a], ['b', b]], { ask }); } else { out.push([a, b]); s(7, last ? `${a} > ${last[1]}: a gap. Start a new merged interval.` : 'The first interval starts the output.', show(i), [['a', a], ['b', b]], { ask }); } });
    s(9, `${out.length} merged interval(s). O(n log n) for the sort, then one pass.`, show(iv.length), [], { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.mergeIntervals(d.iv)) });
ALG.push({ id: 'rooms', topic: 'intervals', name: 'Meeting rooms by event sweep', lc: 253,
  code: ['function minMeetingRooms(iv) {', '  const ev = [];', '  for (const [a, b] of iv) ev.push([a, 1], [b, -1]);', '  ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]);   // ends first on ties', '  let cur = 0, best = 0;', '  for (const [, d] of ev) { cur += d; best = Math.max(best, cur); }', '  return best;', '}'],
  presets: [{ iv: [[0, 30], [5, 10], [15, 20]] }, { iv: [[1, 5], [2, 6], [4, 8], [5, 7], [8, 9]] }], gen: () => ({ iv: Array.from({ length: 5 }, () => { const a = R(1, 0, 14)[0]; return [a, a + R(1, 1, 5)[0]]; }) }),
  run(d) { const iv = d.iv, F = [], s = rec(F), ev = []; for (const [a, b] of iv) ev.push([a, 1], [b, -1]); ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]); let cur = 0, best = 0; const lo = Math.min(...iv.map(x => x[0])), hi = Math.max(...iv.map(x => x[1]));
    const show = (k, t) => [TM('meetings', iv.map(x => ({ a: x[0], b: x[1], c: t !== undefined && x[0] <= t && t < x[1] ? 'on' : '', lab: `[${x[0]}, ${x[1]})` })), lo, hi, t), L('events (time, +1 start / −1 end)', ev.map(([tt, dd], i) => `${i === k ? '▶ ' : ''}(${tt}, ${dd > 0 ? '+1' : '−1'})`))];
    s(4, 'Each meeting becomes +1 at its start and −1 at its end. Sorted by time, with ends before starts on ties, so a meeting ending at 10 frees its room for one starting at 10.', show(-1), []);
    ev.forEach(([t, dd], k) => { cur += dd; best = Math.max(best, cur); s(6, `Time ${t}: ${dd > 0 ? 'a meeting starts' : 'a meeting ends'}. ${cur} room(s) in use; best = ${best}.`, show(k, t), [['time', t], ['cur', cur], ['best', best]]); });
    s(7, `Minimum rooms = ${best}: the peak number of overlapping meetings. O(n log n).`, show(-1), [['best', best]], { end: true }); F.res = best; return F; },
  check: (d, F, T) => F.res === T.minRooms(d.iv) });
// ---------- stacks ----------
ALG.push({ id: 'ngreater', topic: 'stack', name: 'Next greater element (monotonic stack)', lc: 739,
  code: ['function nextGreater(a) {', '  const res = new Array(a.length).fill(-1), st = [];  // indices', '  for (let i = 0; i < a.length; i++) {', '    while (st.length && a[st[st.length - 1]] < a[i])', '      res[st.pop()] = a[i];', '    st.push(i);', '  }', '  return res;', '}'],
  presets: [{ a: [73, 74, 75, 71, 69, 72, 76, 73] }, { a: [2, 1, 2, 4, 3] }], gen: () => ({ a: R(8, 1, 9) }),
  run(d) { const a = d.a, F = [], s = rec(F), res = new Array(a.length).fill(-1), st = [];
    const show = i => [A('a', a, { cls: x => x === i ? 'on' : st.includes(x) ? 'sel' : '', ptrs: i < a.length ? [{ n: 'i', i, c: 'p1' }] : [] }), L('stack (index: value), top on the right', st.map(x => `${x}: ${a[x]}`), 'stack'), A('res', res, { cls: x => res[x] !== -1 ? 'hit' : '' })];
    s(2, 'The stack holds indices still waiting for a greater value, in decreasing order of value. A new larger value answers all smaller ones on top.', show(-1), []);
    for (let i = 0; i < a.length; i++) { s(3, `Look at a[${i}] = ${a[i]}.`, show(i), [['i', i]]);
      while (st.length && a[st[st.length - 1]] < a[i]) { const j = st.pop(); res[j] = a[i]; s(5, `${a[j]} < ${a[i]}: index ${j} has found its next greater value. Pop it.`, show(i), [['i', i]]); }
      st.push(i); s(6, `Push index ${i}. The stack stays decreasing.`, show(i), [['i', i]]); }
    s(8, 'Indices left on the stack have no greater value: −1. Each index is pushed and popped once: O(n).', show(a.length), [], { end: true }); F.res = res; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.nextGreater(d.a)) });
ALG.push({ id: 'histo', topic: 'stack', name: 'Largest rectangle in a histogram', lc: 84,
  code: ['function largestRectangleArea(h) {', '  const st = [], H = h.concat([0]); let best = 0;  // 0 flushes the stack', '  for (let i = 0; i < H.length; i++) {', '    while (st.length && H[st[st.length - 1]] >= H[i]) {', '      const top = H[st.pop()];', '      const left = st.length ? st[st.length - 1] : -1;', '      best = Math.max(best, top * (i - left - 1));', '    }', '    st.push(i);', '  }', '  return best;', '}'],
  presets: [{ h: [2, 1, 5, 6, 2, 3] }, { h: [2, 4] }, { h: [3, 6, 5, 7, 4, 8, 1, 0] }], gen: () => ({ h: R(7, 0, 7) }),
  run(d) { const H = d.h.concat([0]), F = [], s = rec(F), st = []; let best = 0, bestR = null;
    const show = (i, rect) => [B('heights (last bar 0 is a sentinel)', H, { cls: x => rect && x > rect[0] && x < rect[1] ? 'sel' : bestR && x > bestR[0] && x < bestR[1] ? 'best' : x === i ? 'on' : '', ptrs: i < H.length ? [{ n: 'i', i, c: 'p1' }] : [] }), L('stack (index: height)', st.map(x => `${x}: ${H[x]}`), 'stack')];
    s(2, 'The stack keeps bars in increasing height. When a lower bar arrives, each taller bar on top learns its right boundary (i) and its left boundary (the new top).', show(-1), [['best', 0]]);
    for (let i = 0; i < H.length; i++) { s(3, `Bar ${i}, height ${H[i]}.`, show(i), [['i', i], ['best', best]]);
      while (st.length && H[st[st.length - 1]] >= H[i]) { const j = st.pop(), top = H[j], left = st.length ? st[st.length - 1] : -1, area = top * (i - left - 1); if (area > best) { best = area; bestR = [left, i]; }
        s(7, `Pop bar ${j} (height ${top}). It extends from ${left + 1} to ${i - 1}: width ${i - left - 1}, area ${area}. best = ${best}.`, show(i, [left, i]), [['i', i], ['area', area], ['best', best]]); }
      st.push(i); s(9, `Push bar ${i}.`, show(i), [['best', best]]); }
    s(11, `Largest area = ${best}. Each bar is pushed and popped once: O(n).`, show(H.length), [['best', best]], { end: true }); F.res = best; return F; },
  check: (d, F, T) => F.res === T.largestRect(d.h) });
ALG.push({ id: 'wmax', topic: 'stack', name: 'Sliding window maximum (monotonic deque)', lc: 239,
  code: ['function maxSlidingWindow(a, k) {', '  const dq = [], out = []; let head = 0;          // indices, values decreasing', '  for (let i = 0; i < a.length; i++) {', '    while (dq.length > head && a[dq[dq.length - 1]] <= a[i]) dq.pop();', '    dq.push(i);', '    if (dq[head] <= i - k) head++;               // front left the window', '    if (i >= k - 1) out.push(a[dq[head]]);', '  }', '  return out;', '}'],
  presets: [{ a: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 }, { a: [9, 8, 7, 6, 5, 4], k: 2 }], gen: () => ({ a: R(9, 0, 9), k: 2 + Math.floor(Math.random() * 3) }),
  run(d) { const a = d.a, k = d.k, F = [], s = rec(F), dq = [], out = []; let head = 0;
    const show = i => [A('a', a, { cls: x => x === (dq.length > head ? dq[head] : -9) && i >= 0 ? 'hit' : x > i - k && x <= i ? 'sel' : '', ptrs: i >= 0 ? [{ n: 'i', i, c: 'p1' }] : [] }), L('deque (index: value), front on the left', dq.slice(head).map(x => `${x}: ${a[x]}`), 'queue'), L('out', out)];
    s(2, `Window size ${k}. The deque keeps indices whose values decrease from front to back, so the front is always the window maximum.`, show(-1), []);
    for (let i = 0; i < a.length; i++) { let popped = 0; while (dq.length > head && a[dq[dq.length - 1]] <= a[i]) { dq.pop(); popped++; }
      s(4, popped ? `${a[i]} beats ${popped} smaller value(s) at the back: they can never be a maximum again. Pop them.` : `${a[i]} is smaller than the back; nothing to pop.`, show(i - 1), [['i', i]]);
      dq.push(i); s(5, `Push index ${i}.`, show(i), [['i', i]]);
      if (dq[head] <= i - k) { head++; s(6, 'The front index has left the window: drop it (head++ instead of shift, which is O(n)).', show(i), [['i', i]]); }
      if (i >= k - 1) { out.push(a[dq[head]]); s(7, `Window [${i - k + 1}, ${i}] maximum = ${a[dq[head]]}.`, show(i), [['i', i]]); } }
    s(9, `Done: [${out.join(', ')}]. Each index enters and leaves the deque once: O(n).`, show(a.length - 1), [], { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.windowMax(d.a, d.k)) });
// ---------- linked lists ----------
ALG.push({ id: 'revll', topic: 'll', name: 'Reverse a linked list', lc: 206,
  code: ['function reverseList(head) {', '  let prev = null, cur = head;', '  while (cur) {', '    const next = cur.next;   // save the rest first', '    cur.next = prev;         // turn the arrow around', '    prev = cur;', '    cur = next;', '  }', '  return prev;', '}'],
  presets: [{ a: [1, 2, 3, 4, 5] }, { a: [7, 9] }], gen: () => ({ a: R(5, 1, 9) }),
  run(d) { const n = d.a.length, nx = d.a.map((_, i) => i + 1 < n ? i + 1 : -1), F = [], s = rec(F); let prev = -1, cur = 0;
    const ptr = () => [].concat(prev >= 0 ? [{ n: 'prev', i: prev, c: 'p1' }] : []).concat(cur >= 0 && cur < n ? [{ n: 'cur', i: cur, c: 'p2' }] : []);
    const show = () => [CH('list (arrows show next)', d.a, nx.slice(), { cls: i => i <= prev && prev >= 0 && i >= 0 && (cur === -1 || i < cur) ? 'pre' : '', ptrs: ptr() })];
    s(2, 'prev starts at null, cur at the head. Each step turns one arrow around.', show(), [['prev', 'null'], ['cur', d.a[0]]]);
    while (cur !== -1) { const next = nx[cur]; s(4, `Save next = ${next === -1 ? 'null' : d.a[next]} before touching cur.next, or the rest of the list is lost.`, show(), [['cur', d.a[cur]], ['next', next === -1 ? 'null' : d.a[next]]]);
      nx[cur] = prev; s(5, `cur.next = prev: node ${d.a[cur]} now points ${prev === -1 ? 'to null' : `back to ${d.a[prev]}`}.`, show(), [['cur', d.a[cur]]]);
      prev = cur; cur = next; s(7, 'Advance prev and cur.', show(), [['prev', prev === -1 ? 'null' : d.a[prev]], ['cur', cur === -1 ? 'null' : d.a[cur]]]); }
    s(9, `cur is null. Return prev: the new head ${d.a[prev]}. O(n) time, O(1) space.`, show(), [], { end: true }); const out = []; let p = prev; while (p !== -1) { out.push(d.a[p]); p = nx[p]; } F.res = out; return F; },
  check: (d, F) => JSON.stringify(F.res) === JSON.stringify(d.a.slice().reverse()) });
ALG.push({ id: 'floydll', topic: 'll', name: 'Cycle detection and cycle start', lc: 142,
  code: ['function detectCycle(head) {', '  let slow = head, fast = head;', '  while (fast && fast.next) {', '    slow = slow.next; fast = fast.next.next;', '    if (slow === fast) {', '      slow = head;                       // phase 2', '      while (slow !== fast) { slow = slow.next; fast = fast.next; }', '      return slow;                       // cycle entry', '    }', '  }', '  return null;', '}'],
  presets: [{ a: [3, 2, 0, -4, 5, 8], pos: 1 }, { a: [1, 2, 3, 4], pos: -1 }, { a: [1, 2, 3, 4, 5, 6, 7], pos: 3 }], gen: () => ({ a: R(7, 1, 9), pos: Math.random() < 0.8 ? Math.floor(Math.random() * 6) : -1 }),
  run(d) { const n = d.a.length, nx = d.a.map((_, i) => i + 1 < n ? i + 1 : d.pos), F = [], s = rec(F); let slow = 0, fast = 0;
    const show = (ph) => [CH(d.pos >= 0 ? `list (the last node points back to index ${d.pos})` : 'list (no cycle)', d.a, nx, { cls: i => i === d.pos ? 'r2' : '', ptrs: [{ n: 'slow', i: slow, c: 'p1' }].concat(fast >= 0 ? [{ n: 'fast', i: fast, c: 'p2' }] : []) })];
    s(2, 'slow moves one step, fast moves two. If there is a cycle, fast laps slow and they meet inside it.', show(1), []);
    while (fast !== -1 && nx[fast] !== -1) { slow = nx[slow]; fast = nx[nx[fast]]; s(4, `slow → index ${slow}, fast → ${fast === -1 ? 'null' : 'index ' + fast}.`, show(1), [['slow', slow], ['fast', fast]]);
      if (slow === fast) { s(5, `They meet at index ${slow}: there is a cycle.`, show(1), [['meet', slow]]); slow = 0; s(6, 'Phase 2: restart slow at the head. The head is as far from the cycle entry as the meeting point is (going around the cycle).', show(2), [['slow', slow], ['fast', fast]]);
        while (slow !== fast) { slow = nx[slow]; fast = nx[fast]; s(7, `Both move one step: slow = ${slow}, fast = ${fast}.`, show(2), [['slow', slow], ['fast', fast]]); }
        s(8, `They meet at index ${slow}: the start of the cycle. O(n) time, O(1) space.`, show(2), [['entry', slow]], { end: true }); F.res = slow; return F; } }
    s(11, 'fast reached the end: no cycle. Return null.', show(1), [], { end: true }); F.res = -1; return F; },
  check: (d, F) => F.res === d.pos });
// ---------- backtracking ----------
ALG.push({ id: 'subsets', topic: 'bt', name: 'Subsets: include or exclude', lc: 78,
  code: ['function subsets(a) {', '  const out = [], path = [];', '  const go = i => {', '    if (i === a.length) { out.push([...path]); return; }', '    path.push(a[i]); go(i + 1); path.pop();   // include a[i]', '    go(i + 1);                                // exclude a[i]', '  };', '  go(0);', '  return out;', '}'],
  presets: [{ a: [1, 2, 3] }, { a: [4, 5] }], gen: () => ({ a: R(3, 1, 9) }),
  run(d) { const a = d.a, F = [], s = rec(F), out = [], path = [], calls = [];
    const show = i => [A('a', a, { cls: x => x < i ? 'pre' : '', ptrs: i <= a.length ? [{ n: 'i', i: Math.min(i, a.length - 1), c: 'p1' }] : [] }), L('call stack (depth: decision so far)', calls.slice(), 'stack'), L('path', path), L('results', out.map(x => `[${x.join(',')}]`))];
    s(2, 'Each element is either in or out: a binary decision tree with 2ⁿ leaves. Every leaf is one subset.', show(0), []);
    const go = i => { calls.push(`go(${i})  path=[${path.join(',')}]`);
      if (i === a.length) { out.push([...path]); s(4, `i = n: record [${path.join(', ')}]. Copy it, or later pops would change it.`, show(i), [['depth', i], ['subsets', out.length]]); calls.pop(); return; }
      path.push(a[i]); s(5, `Choose: include ${a[i]}.`, show(i), [['depth', i]]); go(i + 1); path.pop(); s(5, `Unchoose: remove ${a[i]} again.`, show(i), [['depth', i]]);
      s(6, `Now the branch without ${a[i]}.`, show(i), [['depth', i]]); go(i + 1); calls.pop(); };
    go(0); s(9, `${out.length} subsets = 2^${a.length}. O(n · 2ⁿ) including the copies.`, show(a.length + 1), [], { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.subsets(d.a)) });
ALG.push({ id: 'combsum', topic: 'bt', name: 'Combination sum with pruning', lc: 39,
  code: ['function combinationSum(c, target) {', '  c.sort((x, y) => x - y); const out = [], path = [];', '  const go = (start, rem) => {', '    if (rem === 0) { out.push([...path]); return; }', '    for (let i = start; i < c.length && c[i] <= rem; i++) {   // prune', '      path.push(c[i]); go(i, rem - c[i]); path.pop();        // i, not i + 1: reuse allowed', '    }', '  };', '  go(0, target);', '  return out;', '}'],
  presets: [{ c: [2, 3, 6, 7], t: 7 }, { c: [2, 3, 5], t: 8 }], gen: () => ({ c: [...new Set(R(3, 2, 6))], t: R(1, 5, 10)[0] }),
  run(d) { const c = d.c.slice().sort((x, y) => x - y), F = [], s = rec(F), out = [], path = [];
    const show = (i, rem) => [A('candidates (sorted)', c, { cls: x => x === i ? 'on' : rem !== undefined && c[x] > rem ? 'out' : '' }), L('path', path), L('results', out.map(x => `[${x.join(',')}]`))];
    s(2, 'Sort first. A start index stops the same combination appearing in different orders; sorting lets the loop stop as soon as a candidate is bigger than what is left.', show(-1), [['target', d.t]]);
    const go = (start, rem) => { if (rem === 0) { out.push([...path]); s(4, `Remaining is 0: record [${path.join(', ')}].`, show(-1, rem), [['rem', rem]]); return; }
      for (let i = start; i < c.length; i++) { if (c[i] > rem) { s(5, `${c[i]} > remaining ${rem}: every later candidate is larger too, so stop the loop here (pruning).`, show(i, rem), [['rem', rem]]); break; }
        path.push(c[i]); s(6, `Take ${c[i]}; remaining ${rem - c[i]}. Recurse with start = ${i}, so ${c[i]} can be reused.`, show(i, rem - c[i]), [['rem', rem - c[i]]]); go(i, rem - c[i]); path.pop(); s(6, `Back out: remove ${c[i]}.`, show(i, rem), [['rem', rem]]); } };
    go(0, d.t); s(10, `${out.length} combination(s).`, show(-1), [], { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.combinationSum(d.c, d.t)) });


// tree helpers: build from level order, layout by inorder index
function buildTree(lv) { if (!lv.length || lv[0] === null) return { nodes: [], root: -1 }; const nodes = [{ v: lv[0], l: -1, r: -1 }]; const q = [0]; let i = 1, h = 0;
  while (h < q.length && i < lv.length) { const p = q[h++]; if (i < lv.length && lv[i] !== null) { nodes.push({ v: lv[i], l: -1, r: -1 }); nodes[p].l = nodes.length - 1; q.push(nodes.length - 1); } i++; if (i < lv.length && lv[i] !== null) { nodes.push({ v: lv[i], l: -1, r: -1 }); nodes[p].r = nodes.length - 1; q.push(nodes.length - 1); } i++; }
  let k = 0; const lay = (x, dep) => { if (x < 0) return; lay(nodes[x].l, dep + 1); nodes[x].x = k++; nodes[x].y = dep; lay(nodes[x].r, dep + 1); }; lay(0, 0); return { nodes, root: 0 }; }
const TR = (label, tr, cls, lab) => ({ t: 'tree', label, nodes: tr.nodes.map((n, i) => ({ id: i, v: n.v, x: n.x, y: n.y, c: cls ? cls(i) || '' : '', lab: lab ? lab(i) || '' : '' })), edges: tr.nodes.flatMap((n, i) => [n.l, n.r].filter(x => x >= 0).map(x => [i, x])) });
const toObj = tr => { const mk = i => i < 0 ? null : { val: tr.nodes[i].v, left: mk(tr.nodes[i].l), right: mk(tr.nodes[i].r) }; return mk(tr.root); };
const randLevel = (n, lo, hi) => { const a = [R(1, lo, hi)[0]]; for (let i = 1; i < n; i++) a.push(Math.random() < 0.2 ? null : R(1, lo, hi)[0]); return a; };
const bstLevel = () => { const vals = [...new Set(R(7, 1, 30))]; let root = null; const ins = (n, v) => n ? (v < n.v ? (n.l = ins(n.l, v), n) : (n.r = ins(n.r, v), n)) : { v, l: null, r: null }; vals.forEach(v => root = ins(root, v)); const out = [], q = [root]; while (q.length) { const n = q.shift(); out.push(n ? n.v : null); if (n) q.push(n.l, n.r); } while (out[out.length - 1] === null) out.pop(); if (Math.random() < 0.5 && out.length > 2) { const i = 1 + Math.floor(Math.random() * (out.length - 1)); if (out[i] !== null) out[i] = R(1, 1, 30)[0]; } return out; };
ALG.push({ id: 'level', topic: 'tree', name: 'Level order traversal (BFS)', lc: 102,
  code: ['function levelOrder(root) {', '  if (!root) return [];', '  const out = []; let q = [root];', '  while (q.length) {', '    out.push(q.map(n => n.val));', '    const next = [];', '    for (const n of q) { if (n.left) next.push(n.left); if (n.right) next.push(n.right); }', '    q = next;', '  }', '  return out;', '}'],
  presets: [{ lv: [3, 9, 20, null, null, 15, 7] }, { lv: [1, 2, 3, 4, 5, null, 6, 7] }], gen: () => ({ lv: randLevel(9, 1, 9) }),
  run(d) { const tr = buildTree(d.lv), F = [], s = rec(F), out = []; let q = tr.root >= 0 ? [tr.root] : [], depth = 0;
    const show = (cur, nextq) => [TR('tree', tr, i => cur && cur.includes(i) ? 'on' : nextq && nextq.includes(i) ? 'sel' : out.flat().length && done.has(i) ? 'pre' : ''), L('current level (queue)', (cur || []).map(i => tr.nodes[i].v), 'queue'), L('output', out.map(x => `[${x.join(',')}]`))];
    const done = new Set();
    s(3, 'Process the tree one level at a time. The queue holds exactly one level; its children become the next level.', show(q), []);
    while (q.length) { out.push(q.map(i => tr.nodes[i].v)); q.forEach(i => done.add(i)); s(5, `Level ${depth}: [${q.map(i => tr.nodes[i].v).join(', ')}]. (The last value of each level is the right side view.)`, show(q), [['depth', depth]]);
      const next = []; for (const i of q) { if (tr.nodes[i].l >= 0) next.push(tr.nodes[i].l); if (tr.nodes[i].r >= 0) next.push(tr.nodes[i].r); }
      s(7, next.length ? `Collect the children: [${next.map(i => tr.nodes[i].v).join(', ')}].` : 'No children: this was the last level.', show(q, next), [['depth', depth]]); q = next; depth++; }
    s(10, `${out.length} levels. Every node is queued once: O(n).`, show([]), [], { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.levelOrder(toObj(buildTree(d.lv)))) });
ALG.push({ id: 'diam', topic: 'tree', name: 'Diameter: return one thing, update another', lc: 543,
  code: ['function diameterOfBinaryTree(root) {', '  let best = 0;', '  const height = n => {', '    if (!n) return 0;', '    const L = height(n.left), R = height(n.right);', '    best = Math.max(best, L + R);     // path through n uses both sides', '    return 1 + Math.max(L, R);        // a parent can extend only one side', '  };', '  height(root);', '  return best;', '}'],
  presets: [{ lv: [1, 2, 3, 4, 5] }, { lv: [1, 2, null, 3, 4, 5, null, null, 6, 7] }], gen: () => ({ lv: randLevel(10, 1, 9) }),
  run(d) { const tr = buildTree(d.lv), F = [], s = rec(F), H = {}; let best = 0, bestAt = -1;
    const show = cur => [TR('tree (label = height returned)', tr, i => i === cur ? 'on' : i === bestAt ? 'hit' : H[i] !== undefined ? 'pre' : '', i => H[i] !== undefined ? `h=${H[i]}` : '')];
    s(2, 'Contract: height(n) returns the longest downward path from n, and updates best with the path that bends at n: left height + right height.', show(-1), [['best', 0]]);
    const h = i => { if (i < 0) return 0; s(4, `Visit ${tr.nodes[i].v}.`, show(i), [['best', best]]); const l = h(tr.nodes[i].l), r = h(tr.nodes[i].r);
      if (l + r > best) { best = l + r; bestAt = i; } H[i] = 1 + Math.max(l, r);
      s(7, `At ${tr.nodes[i].v}: left ${l}, right ${r}. Path through it = ${l + r} edges; best = ${best}. Return height ${H[i]}.`, show(i), [['L', l], ['R', r], ['best', best]]); return H[i]; };
    h(tr.root); s(10, `Diameter = ${best} edges. Each node is visited once: O(n).`, show(-1), [['best', best]], { end: true }); F.res = best; return F; },
  check: (d, F, T) => F.res === T.diameter(toObj(buildTree(d.lv))) });
ALG.push({ id: 'isbst', topic: 'tree', name: 'Validate a BST with bounds', lc: 98,
  code: ['function isValidBST(n, lo = -Infinity, hi = Infinity) {', '  if (!n) return true;', '  if (n.val <= lo || n.val >= hi) return false;', '  return isValidBST(n.left, lo, n.val)    // left: below n.val', '      && isValidBST(n.right, n.val, hi);  // right: above n.val', '}'],
  presets: [{ lv: [5, 3, 8, 1, 4, 7, 9] }, { lv: [5, 1, 4, null, null, 3, 6] }, { lv: [10, 5, 15, null, null, 6, 20] }], gen: () => ({ lv: bstLevel() }),
  run(d) { const tr = buildTree(d.lv), F = [], s = rec(F), B2 = {}; let bad = -1;
    const fmt = x => x === Infinity ? '∞' : x === -Infinity ? '−∞' : x;
    const show = cur => [TR('tree (label = allowed range)', tr, i => i === bad ? 'bad' : i === cur ? 'on' : B2[i] ? 'pre' : '', i => B2[i] ? `(${fmt(B2[i][0])}, ${fmt(B2[i][1])})` : '')];
    s(1, 'Every node must lie strictly inside a range inherited from all its ancestors, not just its parent.', show(-1), []);
    const go = (i, lo, hi) => { if (i < 0) return true; B2[i] = [lo, hi]; const v = tr.nodes[i].v, ok = v > lo && v < hi;
      const ask = { q: `Node ${v}, allowed range (${fmt(lo)}, ${fmt(hi)}). Valid?`, opts: ['Yes, inside the range', 'No, outside the range'], ans: ok ? 0 : 1 };
      if (!ok) { bad = i; s(3, `${v} is outside (${fmt(lo)}, ${fmt(hi)}): not a valid BST. A parent-only check would miss this.`, show(i), [['val', v]], { ask }); return false; }
      s(3, `${v} is inside (${fmt(lo)}, ${fmt(hi)}). Left children must be below ${v}; right children above it.`, show(i), [['val', v]], { ask });
      return go(tr.nodes[i].l, lo, v) && go(tr.nodes[i].r, v, hi); };
    const res = go(tr.root, -Infinity, Infinity); s(5, res ? 'Every node is inside its range: valid BST. O(n).' : 'Return false.', show(-1), [['valid', res]], { end: true }); F.res = res; return F; },
  check: (d, F, T) => F.res === T.isBST(toObj(buildTree(d.lv))) });
// heap
ALG.push({ id: 'heapk', topic: 'heap', name: 'K-th largest with a size-k min-heap', lc: 703,
  code: ['function kthLargest(nums, k) {', '  const h = new MinHeap();', '  for (const x of nums) {', '    h.push(x);                // sift up', '    if (h.size > k) h.pop();  // drop the smallest: it cannot be in the top k', '  }', '  return h.peek();', '}'],
  presets: [{ a: [3, 2, 1, 5, 6, 4], k: 2 }, { a: [7, 10, 4, 3, 20, 15], k: 3 }], gen: () => { const a = R(8, 1, 30); return { a, k: 1 + Math.floor(Math.random() * 4) }; },
  run(d) { const h = [], F = [], s = rec(F); let seen = 0;
    const tr = () => { const nodes = h.map((v, i) => ({ v, l: 2 * i + 1 < h.length ? 2 * i + 1 : -1, r: 2 * i + 2 < h.length ? 2 * i + 2 : -1 })); let k = 0; const lay = (x, dep) => { if (x < 0) return; lay(nodes[x].l, dep + 1); nodes[x].x = k++; nodes[x].y = dep; lay(nodes[x].r, dep + 1); }; if (nodes.length) lay(0, 0); return { nodes, root: nodes.length ? 0 : -1 }; };
    const show = (hl) => [A('stream', d.a, { cls: i => i < seen ? 'pre' : '', ptrs: seen < d.a.length ? [{ n: 'next', i: seen, c: 'p1' }] : [] }), TR('min-heap as a tree', tr(), i => hl && hl.includes(i) ? 'on' : i === 0 ? 'hit' : ''), A('the same heap as an array (parent of i is (i − 1) >> 1)', h, { cls: i => hl && hl.includes(i) ? 'on' : '' })];
    s(2, `Keep the k = ${d.k} largest values seen so far in a min-heap. Its root is the smallest of them: the k-th largest.`, show(), []);
    for (const x of d.a) { seen++; h.push(x); let i = h.length - 1; s(4, `Push ${x} at the end.`, show([i]), [['size', h.length]]);
      while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; s(4, `${h[p]} < its parent: swap up.`, show([p, i]), [['size', h.length]]); i = p; }
      if (h.length > d.k) { const top = h[0]; h[0] = h[h.length - 1]; h.pop(); s(5, `Size ${h.length + 1} > k: pop the root ${top}, the smallest, which cannot be in the top k. Move the last value to the root.`, show([0]), [['size', h.length]]);
        let j = 0; for (;;) { const l = 2 * j + 1, r = l + 1; let m = j; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === j) break; [h[j], h[m]] = [h[m], h[j]]; s(5, 'Sift down: swap with the smaller child.', show([j, m]), [['size', h.length]]); j = m; } } }
    s(7, `The root ${h[0]} is the ${d.k}-th largest. O(n log k).`, show([0]), [['answer', h[0]]], { end: true }); F.res = h[0]; return F; },
  check: (d, F, T) => F.res === T.kthLargest(d.a, d.k) });
// graphs
const GR = (label, nodes, edges) => ({ t: 'graph', label, nodes, edges });
const circ = n => Array.from({ length: n }, (_, i) => ({ x: 0.5 + 0.38 * Math.cos(2 * Math.PI * i / n - Math.PI / 2), y: 0.5 + 0.38 * Math.sin(2 * Math.PI * i / n - Math.PI / 2) }));
ALG.push({ id: 'islands', topic: 'graph', name: 'Number of islands (DFS on a grid)', lc: 200,
  code: ['function numIslands(g) {', '  let count = 0;', '  for (let i = 0; i < g.length; i++) for (let j = 0; j < g[0].length; j++) {', '    if (g[i][j] !== "1" || seen[i][j]) continue;', '    count++;                                  // a new island', '    const st = [[i, j]]; seen[i][j] = true;    // mark on push', '    while (st.length) {', '      const [x, y] = st.pop();', '      for (const [a, b] of neighbours(x, y))', '        if (g[a][b] === "1" && !seen[a][b]) { seen[a][b] = true; st.push([a, b]); }', '    }', '  }', '  return count;', '}'],
  presets: [{ g: ['11000', '11000', '00100', '00011'] }, { g: ['11110', '11010', '11000', '00001'] }], gen: () => ({ g: Array.from({ length: 4 }, () => Array.from({ length: 6 }, () => Math.random() < 0.45 ? '1' : '0').join('')) }),
  run(d) { const g = d.g.map(r => r.split('')), Rn = g.length, Cn = g[0].length, F = [], s = rec(F), id = g.map(r => r.map(() => 0)); let count = 0;
    const show = (cur, st) => [G('grid (land 1, water 0; colour = island)', g.map((row, i) => row.map((v, j) => ({ v, c: cur && cur[0] === i && cur[1] === j ? 'on' : id[i][j] ? `isl${(id[i][j] - 1) % 6}` : v === '1' ? '' : 'water' })))), L('stack', (st || []).map(([a, b]) => `(${a},${b})`), 'stack')];
    s(2, 'Scan every cell. An unvisited land cell starts a new island; a DFS from it marks the whole island so it is never counted again.', show(), [['islands', 0]]);
    for (let i = 0; i < Rn; i++) for (let j = 0; j < Cn; j++) { if (g[i][j] !== '1' || id[i][j]) continue; count++; id[i][j] = count; const st = [[i, j]];
      s(5, `Unvisited land at (${i}, ${j}): island ${count}.`, show([i, j], st), [['islands', count]]);
      while (st.length) { const [x, y] = st.pop(); for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (a >= 0 && b >= 0 && a < Rn && b < Cn && g[a][b] === '1' && !id[a][b]) { id[a][b] = count; st.push([a, b]); }
        s(10, `Pop (${x}, ${y}); push its unvisited land neighbours. Marking on push stops a cell being pushed twice.`, show([x, y], st), [['islands', count]]); } }
    s(13, `${count} island(s). Every cell is visited a constant number of times: O(rows × cols). An explicit stack avoids recursion depth limits.`, show(), [['islands', count]], { end: true }); F.res = count; return F; },
  check: (d, F, T) => F.res === T.numIslands(d.g.map(r => r.split(''))) });
ALG.push({ id: 'rot', topic: 'graph', name: 'Multi-source BFS: rotting oranges', lc: 994,
  code: ['function orangesRotting(g) {', '  let q = all rotten cells, fresh = count of fresh, minutes = 0;', '  while (q.length && fresh) {', '    const next = [];', '    for (const [x, y] of q)', '      for (const [a, b] of neighbours(x, y))', '        if (g[a][b] === 1) { g[a][b] = 2; fresh--; next.push([a, b]); }', '    q = next; minutes++;', '  }', '  return fresh ? -1 : minutes;', '}'],
  presets: [{ g: [[2, 1, 1], [1, 1, 0], [0, 1, 1]] }, { g: [[2, 1, 1], [0, 1, 1], [1, 0, 1]] }, { g: [[2, 1, 0, 2], [1, 0, 1, 1], [1, 1, 0, 1]] }], gen: () => ({ g: Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => pickW())) }),
  run(d) { const g = d.g.map(r => r.slice()), Rn = g.length, Cn = g[0].length, F = [], s = rec(F), t = g.map(r => r.map(v => v === 2 ? 0 : -1)); let q = [], fresh = 0, minutes = 0;
    g.forEach((r, i) => r.forEach((v, j) => { if (v === 2) q.push([i, j]); if (v === 1) fresh++; }));
    const show = () => [G('grid (number = minute it rotted)', g.map((row, i) => row.map((v, j) => ({ v: v === 0 ? '' : t[i][j] >= 0 ? t[i][j] : '•', c: v === 0 ? 'water' : v === 2 ? (t[i][j] === minutes ? 'on' : 'bad') : '' }))))];
    s(2, `Start BFS from every rotten orange at once (minute 0). Each BFS level is one minute. Fresh oranges: ${fresh}.`, show(), [['minutes', 0], ['fresh', fresh]]);
    while (q.length && fresh) { const next = []; for (const [x, y] of q) for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (a >= 0 && b >= 0 && a < Rn && b < Cn && g[a][b] === 1) { g[a][b] = 2; fresh--; t[a][b] = minutes + 1; next.push([a, b]); }
      q = next; minutes++; s(8, `Minute ${minutes}: ${next.length} orange(s) rot. Fresh left: ${fresh}.`, show(), [['minutes', minutes], ['fresh', fresh]]); }
    const res = fresh ? -1 : minutes; s(10, fresh ? `${fresh} fresh orange(s) can never be reached: return −1.` : `All rotten after ${minutes} minute(s). BFS visits cells in order of distance from the nearest source: O(rows × cols).`, show(), [['answer', res]], { end: true }); F.res = res; return F; },
  check: (d, F) => { const g = d.g.map(r => r.slice()); const R2 = g.length, C2 = g[0].length; const dist = g.map(r => r.map(() => Infinity)); const q = []; g.forEach((r, i) => r.forEach((v, j) => { if (v === 2) { dist[i][j] = 0; q.push([i, j]); } })); let h = 0; while (h < q.length) { const [x, y] = q[h++]; for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (a >= 0 && b >= 0 && a < R2 && b < C2 && g[a][b] === 1 && dist[a][b] === Infinity) { dist[a][b] = dist[x][y] + 1; q.push([a, b]); } } let m = 0, bad = false; g.forEach((r, i) => r.forEach((v, j) => { if (v === 1) { if (dist[i][j] === Infinity) bad = true; else m = Math.max(m, dist[i][j]); } })); return F.res === (bad ? -1 : m); } });
function pickW() { const r = Math.random(); return r < 0.15 ? 2 : r < 0.75 ? 1 : 0; }
ALG.push({ id: 'kahn', topic: 'graph', name: 'Topological sort (Kahn’s algorithm)', lc: 210,
  code: ['function findOrder(n, prerequisites) {', '  build adj and indegree;           // [a, b] means b → a', '  const q = nodes with indegree 0, order = [];', '  while (q.length) {', '    const u = q.shift(); order.push(u);', '    for (const v of adj[u])', '      if (--indeg[v] === 0) q.push(v);   // all prerequisites of v are done', '  }', '  return order.length === n ? order : [];  // leftovers mean a cycle', '}'],
  presets: [{ n: 6, pre: [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3], [5, 3]] }, { n: 4, pre: [[1, 0], [2, 1], [0, 2], [3, 0]] }], gen: () => { const n = 6, pre = []; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && Math.random() < (b < a ? 0.3 : 0.04)) pre.push([a, b]); return { n, pre }; },
  run(d) { const n = d.n, adj = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0); for (const [a, b] of d.pre) { adj[b].push(a); indeg[a]++; } const pos = circ(n), F = [], s = rec(F), order = [], q = []; for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i); let h = 0;
    const show = (u, hot) => [GR('dependency graph (label = remaining in-degree)', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: i === u ? 'on' : order.includes(i) ? 'pre' : indeg[i] === 0 ? 'sel' : '', lab: order.includes(i) ? 'done' : `in=${indeg[i]}` })), d.pre.map(([a, b]) => ({ a: b, b: a, dir: true, c: hot && hot.includes(a) && b === u ? 'on' : order.includes(b) ? 'pre' : '' }))), L('queue (in-degree 0)', q.slice(h), 'queue'), L('order', order)];
    s(3, 'An edge b → a means b must come before a. Start with every node that has no prerequisites (in-degree 0).', show(-1), []);
    while (h < q.length) { const u = q[h++]; order.push(u); s(5, `Take ${u}: all its prerequisites are done. Append it to the order.`, show(u), [['u', u]]);
      const hot = []; for (const v of adj[u]) { indeg[v]--; hot.push(v); if (indeg[v] === 0) q.push(v); }
      s(7, adj[u].length ? `Remove ${u}’s outgoing edges. ${adj[u].filter(v => indeg[v] === 0).length ? `Now free: ${adj[u].filter(v => indeg[v] === 0).join(', ')}.` : 'Nothing new is free yet.'}` : `${u} has no outgoing edges.`, show(u, hot), [['u', u]]); }
    const ok = order.length === n; s(9, ok ? `All ${n} nodes ordered: [${order.join(', ')}]. O(V + E).` : `Only ${order.length} of ${n} nodes could be ordered: the rest are in a cycle, so no valid order exists.`, show(-1), [['valid', ok]], { end: true }); F.res = ok ? order : []; return F; },
  check: (d, F, T) => (F.res.length === 0) === (T.topoOrder(d.n, d.pre).length === 0) && (F.res.length === 0 || (() => { const p = new Map(F.res.map((v, i) => [v, i])); return d.pre.every(([a, b]) => p.get(b) < p.get(a)); })()) });
ALG.push({ id: 'dijk', topic: 'graph', name: 'Dijkstra’s shortest paths', lc: 743,
  code: ['function dijkstra(n, edges, src) {', '  const dist = new Array(n).fill(Infinity); dist[src] = 0;', '  const h = new MinHeap(); h.push([0, src]);', '  while (h.size) {', '    const [du, u] = h.pop();', '    if (du > dist[u]) continue;                  // stale entry', '    for (const [v, w] of adj[u])', '      if (du + w < dist[v]) { dist[v] = du + w; h.push([dist[v], v]); }', '  }', '  return dist;', '}'],
  presets: [{ n: 6, e: [[0, 1, 7], [0, 2, 9], [0, 5, 14], [1, 2, 10], [1, 3, 15], [2, 3, 11], [2, 5, 2], [3, 4, 6], [4, 5, 9]] }, { n: 5, e: [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5], [3, 4, 3]] }], gen: () => { const n = 6, e = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < 0.4) e.push([i, j, R(1, 1, 9)[0]]); return { n, e }; },
  run(d) { const n = d.n, adj = Array.from({ length: n }, () => []); for (const [u, v, w] of d.e) { adj[u].push([v, w]); adj[v].push([u, w]); } const pos = circ(n), dist = new Array(n).fill(Infinity), done = new Set(), F = [], s = rec(F); dist[0] = 0; let H = [[0, 0]];
    const fmt = x => x === Infinity ? '∞' : x;
    const show = (u, ev) => [GR('weighted graph (label = best known distance)', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: i === u ? 'on' : done.has(i) ? 'pre' : dist[i] < Infinity ? 'sel' : '', lab: `d=${fmt(dist[i])}` })), d.e.map(([a, b, w]) => ({ a, b, w, c: ev && ((ev[0] === a && ev[1] === b) || (ev[0] === b && ev[1] === a)) ? 'on' : '' }))), L('min-heap (distance, node)', H.slice().sort((x, y) => x[0] - y[0]).map(([a, b]) => `(${a}, ${b})`))];
    s(2, 'Always settle the closest node not yet settled. With non-negative weights, its distance can never improve later.', show(-1), []);
    while (H.length) { H.sort((x, y) => x[0] - y[0]); const [du, u] = H.shift();
      if (du > dist[u]) { s(6, `(${du}, ${u}) is stale: a shorter distance ${dist[u]} was already found. Skip.`, show(u), [['u', u]]); continue; }
      done.add(u); s(5, `Settle node ${u} at distance ${du}.`, show(u), [['u', u], ['dist', du]]);
      for (const [v, w] of adj[u]) { const better = du + w < dist[v]; if (better) { dist[v] = du + w; H.push([dist[v], v]); }
        s(8, better ? `Relax ${u} → ${v}: ${du} + ${w} = ${du + w} beats the old distance. Update and push.` : `${u} → ${v}: ${du} + ${w} = ${du + w} is no better than ${fmt(dist[v])}.`, show(u, [u, v]), [['u', u], ['v', v]]); } }
    s(10, `Shortest distances from 0: [${dist.map(fmt).join(', ')}]. O((V + E) log V) with a heap.`, show(-1), [], { end: true }); F.res = dist; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.dijkstra(d.n, d.e.flatMap(([u, v, w]) => [[u, v, w], [v, u, w]]), 0)) });
ALG.push({ id: 'dsu', topic: 'graph', name: 'Union-Find: redundant connection', lc: 684,
  code: ['function findRedundantConnection(edges) {', '  const parent = [...Array(n + 1).keys()];', '  const find = x => parent[x] === x ? x : (parent[x] = find(parent[x]));  // path compression', '  for (const [a, b] of edges) {', '    const ra = find(a), rb = find(b);', '    if (ra === rb) return [a, b];   // already connected: this edge closes a cycle', '    parent[ra] = rb;                // union', '  }', '}'],
  presets: [{ e: [[1, 2], [1, 3], [2, 3]] }, { e: [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]] }, { e: [[1, 4], [3, 4], [1, 3], [1, 2], [4, 5]] }], gen: () => { const n = 6, e = []; for (let i = 2; i <= n; i++) e.push([1 + Math.floor(Math.random() * (i - 1)), i]); let a, b; do { a = R(1, 1, n)[0]; b = R(1, 1, n)[0]; } while (a === b || e.some(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a))); e.splice(Math.floor(Math.random() * (e.length + 1)), 0, [Math.min(a, b), Math.max(a, b)]); return { e }; },
  run(d) { const n = Math.max(...d.e.flat()), par = Array.from({ length: n + 1 }, (_, i) => i), F = [], s = rec(F), pos = circ(n), used = [];
    const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    const show = (ev, bad) => [GR('graph (edges added so far)', pos.map((p, i) => ({ id: i + 1, v: i + 1, x: p.x, y: p.y, c: ev && ev.includes(i + 1) ? (bad ? 'bad' : 'on') : '', lab: `root ${find(i + 1)}` })), used.map(([a, b]) => ({ a, b, c: '' })).concat(ev ? [{ a: ev[0], b: ev[1], c: bad ? 'bad' : 'on' }] : [])), A('parent (index = node)', par.slice(1), { cls: i => par[i + 1] === i + 1 ? 'hit' : '' })];
    s(2, 'Each node starts as its own set. For each edge, if both ends already share a root, the edge closes a cycle; otherwise union the two sets.', show(), []);
    for (const [a, b] of d.e) { const ra = find(a), rb = find(b); const ask = { q: `Edge ${a}–${b}: roots ${ra} and ${rb}. What happens?`, opts: ['Different roots: union them', 'Same root: this edge is redundant'], ans: ra === rb ? 1 : 0 };
      if (ra === rb) { s(6, `find(${a}) = find(${b}) = ${ra}: ${a} and ${b} are already connected. [${a}, ${b}] is the redundant edge.`, show([a, b], true), [['edge', `${a}–${b}`]], { ask, end: true }); F.res = [a, b]; return F; }
      par[ra] = rb; used.push([a, b]); s(7, `Different roots ${ra} and ${rb}: union them (parent[${ra}] = ${rb}).`, show([a, b]), [['edge', `${a}–${b}`]], { ask }); }
    s(8, 'No redundant edge.', show(), [], { end: true }); F.res = null; return F; },
  check: (d, F, T) => { const n = Math.max(...d.e.flat()); const ds = new T.DSU(n + 1); let r = null; for (const [a, b] of d.e) if (!ds.union(a, b)) { r = [a, b]; break; } return JSON.stringify(F.res) === JSON.stringify(r); } });


// greedy
ALG.push({ id: 'jump', topic: 'greedy', name: 'Jump game: furthest reach', lc: 55,
  code: ['function canJump(a) {', '  let reach = 0;', '  for (let i = 0; i < a.length; i++) {', '    if (i > reach) return false;          // stuck: i cannot be reached', '    reach = Math.max(reach, i + a[i]);', '  }', '  return true;', '}'],
  presets: [{ a: [2, 3, 1, 1, 4] }, { a: [3, 2, 1, 0, 4] }], gen: () => ({ a: R(7, 0, 3) }),
  run(d) { const a = d.a, F = [], s = rec(F); let reach = 0;
    const show = i => [A('a (max jump from each index)', a, { cls: x => x === i ? 'on' : x <= reach ? 'sel' : 'out', ptrs: [{ n: 'i', i: Math.max(0, Math.min(i, a.length - 1)), c: 'p1' }, { n: 'reach', i: Math.min(reach, a.length - 1), c: 'p2' }] })];
    s(2, 'Track the furthest index reachable so far. Any index up to it can be reached, because you can always take a shorter jump.', show(0), [['reach', 0]]);
    for (let i = 0; i < a.length; i++) { const ask = { q: `Index ${i}, reach ${reach}. Is index ${i} reachable?`, opts: ['Yes: update reach', 'No: return false'], ans: i > reach ? 1 : 0 };
      if (i > reach) { s(4, `${i} > reach ${reach}: index ${i} can never be reached. Return false.`, show(i), [['i', i], ['reach', reach]], { ask, end: true }); F.res = false; return F; }
      reach = Math.max(reach, i + a[i]); s(5, `From ${i} you can reach ${i + a[i]}. reach = ${reach}.`, show(i), [['i', i], ['reach', reach]], { ask }); }
    s(7, 'Every index was reachable. Return true. O(n), and no DP table needed.', show(a.length - 1), [['reach', reach]], { end: true }); F.res = true; return F; },
  check: (d, F, T) => F.res === T.jumpGame(d.a) });
ALG.push({ id: 'gas', topic: 'greedy', name: 'Gas station: reset on failure', lc: 134,
  code: ['function canCompleteCircuit(gas, cost) {', '  let total = 0, tank = 0, start = 0;', '  for (let i = 0; i < gas.length; i++) {', '    const d = gas[i] - cost[i];', '    total += d; tank += d;', '    if (tank < 0) { start = i + 1; tank = 0; }   // no start in [start, i] works', '  }', '  return total < 0 ? -1 : start;', '}'],
  presets: [{ g: [1, 2, 3, 4, 5], c: [3, 4, 5, 1, 2] }, { g: [2, 3, 4], c: [3, 4, 3] }], gen: () => ({ g: R(6, 0, 6), c: R(6, 0, 6) }),
  run(d) { const n = d.g.length, F = [], s = rec(F); let total = 0, tank = 0, start = 0;
    const show = i => [A('gas', d.g), A('cost', d.c), A('gain = gas − cost', d.g.map((x, k) => x - d.c[k]), { cls: k => k === i ? 'on' : k >= start && k < i ? 'sel' : '', ptrs: [{ n: 'start', i: Math.min(start, n - 1), c: 'p1' }].concat(i >= 0 ? [{ n: 'i', i, c: 'p2' }] : []) })];
    s(2, 'Drive around once, keeping the tank balance from the current start.', show(-1), []);
    for (let i = 0; i < n; i++) { const dd = d.g[i] - d.c[i]; total += dd; tank += dd;
      if (tank < 0) { s(6, `Tank goes negative at ${i}. Every start between ${start} and ${i} arrives here with no more fuel than this one, so none of them works. Restart at ${i + 1}.`, show(i), [['tank', tank], ['total', total]]); start = i + 1; tank = 0; }
      else s(5, `Gain ${dd}; tank ${tank}.`, show(i), [['tank', tank], ['total', total]]); }
    const res = total < 0 ? -1 : start; s(8, total < 0 ? `Total gain ${total} < 0: no start can complete the circuit.` : `Total gain ${total} ≥ 0, so the last start (${start}) completes the circuit. O(n).`, show(-1), [['answer', res]], { end: true }); F.res = res; return F; },
  check: (d, F, T) => F.res === T.gasStation(d.g, d.c) });
// dp
ALG.push({ id: 'rob', topic: 'dp', name: 'House robber: take or skip', lc: 198,
  code: ['function rob(a) {', '  let take = 0, skip = 0;   // best so far if we take / skip the last house', '  for (const x of a) {', '    [take, skip] = [skip + x, Math.max(take, skip)];', '  }', '  return Math.max(take, skip);', '}'],
  presets: [{ a: [2, 7, 9, 3, 1] }, { a: [1, 2, 3, 1] }], gen: () => ({ a: R(7, 1, 9) }),
  run(d) { const a = d.a, F = [], s = rec(F), T1 = [], T2 = []; let take = 0, skip = 0;
    const show = i => [A('houses', a, { cls: k => k === i ? 'on' : '' }), G('dp table', [T1.map(v => ({ v, c: '' })), T2.map(v => ({ v, c: '' }))].map(r => r.map((c, k) => ({ v: c.v, c: k === i ? 'on' : '' }))), { rh: ['take i', 'skip i'], ch: a.map((_, k) => k) })];
    s(2, 'State: take = best total if we rob the current house; skip = best if we do not. Robbing house i forbids house i − 1.', show(-1), []);
    a.forEach((x, i) => { [take, skip] = [skip + x, Math.max(take, skip)]; T1.push(take); T2.push(skip);
      s(4, `House ${i} (${x}): take = previous skip + ${x} = ${take}; skip = max(previous take, previous skip) = ${skip}.`, show(i), [['take', take], ['skip', skip]]); });
    const res = Math.max(take, skip); s(6, `Answer max(${take}, ${skip}) = ${res}. Only two numbers are kept: O(n) time, O(1) space.`, show(-1), [['answer', res]], { end: true }); F.res = res; return F; },
  check: (d, F, T) => F.res === T.houseRobber(d.a) });
ALG.push({ id: 'coin', topic: 'dp', name: 'Coin change: fewest coins', lc: 322,
  code: ['function coinChange(coins, amount) {', '  const dp = new Array(amount + 1).fill(Infinity); dp[0] = 0;', '  for (let s = 1; s <= amount; s++)', '    for (const c of coins)', '      if (c <= s && dp[s - c] + 1 < dp[s]) dp[s] = dp[s - c] + 1;', '  return dp[amount] === Infinity ? -1 : dp[amount];', '}'],
  presets: [{ c: [1, 2, 5], amt: 11 }, { c: [1, 3, 4], amt: 6 }, { c: [2], amt: 3 }], gen: () => ({ c: [...new Set(R(3, 1, 6))], amt: R(1, 3, 13)[0] }),
  run(d) { const amt = d.amt, dp = new Array(amt + 1).fill(Infinity), F = [], s = rec(F); dp[0] = 0; const fmt = x => x === Infinity ? '∞' : x;
    const show = (cur, from) => [L('coins', d.c), A('dp[s] = fewest coins for amount s', dp.map(fmt), { cls: i => i === cur ? 'on' : i === from ? 'sel' : '' })];
    s(2, 'State: dp[s] is the fewest coins that make amount s. dp[0] = 0. Transition: the last coin c leaves s − c, so dp[s] = 1 + min over coins of dp[s − c].', show(0), []);
    for (let x = 1; x <= amt; x++) { for (const c of d.c) if (c <= x) { const cand = dp[x - c] + 1; if (cand < dp[x]) { dp[x] = cand; s(5, `dp[${x}]: last coin ${c} leaves ${x - c}, which takes ${fmt(dp[x - c])}. New best ${cand}.`, show(x, x - c), [['s', x], ['coin', c]]); } }
      if (dp[x] === Infinity) s(5, `No coin combination makes ${x}.`, show(x), [['s', x]]); }
    const res = dp[amt] === Infinity ? -1 : dp[amt]; s(6, `Answer ${res}. O(amount × coins). Greedy would fail on [1, 3, 4] for 6: it takes 4 + 1 + 1, but 3 + 3 is better.`, show(amt), [['answer', res]], { end: true }); F.res = res; return F; },
  check: (d, F, T) => F.res === T.coinChange(d.c, d.amt) });
ALG.push({ id: 'lcs', topic: 'dp', name: 'Longest common subsequence (2D table)', lc: 1143,
  code: ['function longestCommonSubsequence(s, t) {', '  const dp = (s.length + 1) × (t.length + 1) table of 0;', '  for (let i = 1; i <= s.length; i++)', '    for (let j = 1; j <= t.length; j++)', '      dp[i][j] = s[i - 1] === t[j - 1]', '        ? dp[i - 1][j - 1] + 1                  // match: extend the diagonal', '        : Math.max(dp[i - 1][j], dp[i][j - 1]); // drop a character from one side', '  return dp[s.length][t.length];', '}'],
  presets: [{ s: 'abcde', t: 'ace' }, { s: 'abcba', t: 'abcbcba' }], gen: () => ({ s: R(5, 0, 2).map(x => 'abc'[x]).join(''), t: R(6, 0, 2).map(x => 'abc'[x]).join('') }),
  run(d) { const S = d.s, Tt = d.t, m = S.length, n = Tt.length, dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0)), F = [], s = rec(F), filled = new Set(['0,0']);
    for (let i = 0; i <= m; i++) filled.add(`${i},0`); for (let j = 0; j <= n; j++) filled.add(`0,${j}`);
    const show = (ci, cj, src) => [G('dp[i][j] = LCS of the first i chars of s and first j chars of t', dp.map((row, i) => row.map((v, j) => ({ v: filled.has(`${i},${j}`) ? v : '', c: i === ci && j === cj ? 'on' : src && src.some(([a, b]) => a === i && b === j) ? 'sel' : '' }))), { rh: ['∅'].concat(S.split('')), ch: ['∅'].concat(Tt.split('')) })];
    s(2, 'Row 0 and column 0 are 0: an empty string has nothing in common with anything.', show(), []);
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) { const mt = S[i - 1] === Tt[j - 1]; dp[i][j] = mt ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]); filled.add(`${i},${j}`);
      s(mt ? 6 : 7, mt ? `s[${i - 1}] = t[${j - 1}] = '${S[i - 1]}': take the diagonal + 1 = ${dp[i][j]}.` : `'${S[i - 1]}' ≠ '${Tt[j - 1]}': best of dropping one character, max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}.`, show(i, j, mt ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]]), [['i', i], ['j', j]]); }
    s(8, `LCS length = ${dp[m][n]}. O(m · n) time; two rows are enough for O(n) space.`, show(m, n), [['answer', dp[m][n]]], { end: true }); F.res = dp[m][n]; return F; },
  check: (d, F, T) => F.res === T.lcs(d.s, d.t) });
ALG.push({ id: 'edit', topic: 'dp', name: 'Edit distance (2D table)', lc: 72,
  code: ['function minDistance(s, t) {', '  dp[i][0] = i; dp[0][j] = j;                 // delete or insert everything', '  for (let i = 1; i <= s.length; i++)', '    for (let j = 1; j <= t.length; j++)', '      dp[i][j] = s[i - 1] === t[j - 1]', '        ? dp[i - 1][j - 1]                      // same character: free', '        : 1 + Math.min(dp[i - 1][j - 1],         // replace', '                       dp[i - 1][j],             // delete', '                       dp[i][j - 1]);            // insert', '  return dp[s.length][t.length];', '}'],
  presets: [{ s: 'horse', t: 'ros' }, { s: 'intent', t: 'execut' }], gen: () => ({ s: R(4, 0, 2).map(x => 'abc'[x]).join(''), t: R(5, 0, 2).map(x => 'abc'[x]).join('') }),
  run(d) { const S = d.s, Tt = d.t, m = S.length, n = Tt.length, dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0)), F = [], s = rec(F), filled = new Set();
    for (let i = 0; i <= m; i++) filled.add(`${i},0`); for (let j = 0; j <= n; j++) filled.add(`0,${j}`);
    const show = (ci, cj, src) => [G('dp[i][j] = edits to turn the first i chars of s into the first j chars of t', dp.map((row, i) => row.map((v, j) => ({ v: filled.has(`${i},${j}`) ? v : '', c: i === ci && j === cj ? 'on' : src && src.some(([a, b]) => a === i && b === j) ? 'sel' : '' }))), { rh: ['∅'].concat(S.split('')), ch: ['∅'].concat(Tt.split('')) })];
    s(2, 'Base cases: turning i characters into nothing takes i deletes; nothing into j characters takes j inserts.', show(), []);
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) { const mt = S[i - 1] === Tt[j - 1]; dp[i][j] = mt ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]); filled.add(`${i},${j}`);
      s(mt ? 6 : 7, mt ? `'${S[i - 1]}' = '${Tt[j - 1]}': no edit needed, copy the diagonal (${dp[i][j]}).` : `'${S[i - 1]}' ≠ '${Tt[j - 1]}': 1 + min(replace ${dp[i - 1][j - 1]}, delete ${dp[i - 1][j]}, insert ${dp[i][j - 1]}) = ${dp[i][j]}.`, show(i, j, mt ? [[i - 1, j - 1]] : [[i - 1, j - 1], [i - 1, j], [i, j - 1]]), [['i', i], ['j', j]]); }
    s(10, `Edit distance = ${dp[m][n]}. O(m · n).`, show(m, n), [['answer', dp[m][n]]], { end: true }); F.res = dp[m][n]; return F; },
  check: (d, F, T) => F.res === T.editDistance(d.s, d.t) });
// trie
ALG.push({ id: 'trie', topic: 'trie', name: 'Trie: insert and search', lc: 208,
  code: ['class Trie {', '  insert(w) {', '    let n = this.root;', '    for (const c of w) n = n[c] || (n[c] = {});   // create missing children', '    n.end = true;                               // mark a whole word', '  }', '  search(w) { const n = this.walk(w); return !!(n && n.end); }', '  startsWith(p) { return !!this.walk(p); }', '}'],
  presets: [{ words: ['app', 'apple', 'apt', 'bat'], q: ['app', 'ap', 'bad'] }, { words: ['tea', 'ten', 'to', 'inn'], q: ['te', 'ten', 'in'] }], gen: () => ({ words: Array.from({ length: 4 }, () => R(1 + Math.floor(Math.random() * 3), 0, 2).map(x => 'abc'[x]).join('')), q: Array.from({ length: 3 }, () => R(1 + Math.floor(Math.random() * 3), 0, 2).map(x => 'abc'[x]).join('')) }),
  run(d) { const nodes = [{ ch: '·', kids: {}, end: false }], F = [], s = rec(F), res = [];
    const tr = () => { const nn = nodes.map(x => ({ v: x.ch, kids: Object.values(x.kids) })); let k = 0; const pos = []; const lay = (i, dep) => { const ks = nn[i].kids; if (!ks.length) { pos[i] = { x: k++, y: dep }; return; } ks.forEach(c => lay(c, dep + 1)); pos[i] = { x: (pos[ks[0]].x + pos[ks[ks.length - 1]].x) / 2, y: dep }; }; lay(0, 0); return { nodes: nn.map((x, i) => ({ v: x.v, x: pos[i].x, y: pos[i].y, l: -1, r: -1 })), edges: nn.flatMap((x, i) => x.kids.map(c => [i, c])) }; };
    const show = (path, bad) => { const t = tr(); return [{ t: 'tree', label: 'trie (green = end of a word)', nodes: t.nodes.map((n, i) => ({ id: i, v: n.v, x: n.x, y: n.y, c: path && path.includes(i) ? (bad ? 'bad' : 'on') : nodes[i].end ? 'hit' : '', lab: '' })), edges: t.edges }, L('results', res)]; };
    s(1, 'Each node is one character; the path from the root spells a prefix. Words that share a prefix share nodes.', show(), []);
    for (const w of d.words) { let cur = 0; const path = [0]; for (const c of w) { if (!nodes[cur].kids[c]) { nodes.push({ ch: c, kids: {}, end: false }); nodes[cur].kids[c] = nodes.length - 1; } cur = nodes[cur].kids[c]; path.push(cur); }
      nodes[cur].end = true; s(5, `insert("${w}"): walk or create one node per character, then mark the last node as the end of a word.`, show(path), [['word', w]]); }
    for (const q of d.q) { let cur = 0; const path = [0]; let ok = true; for (const c of q) { if (!nodes[cur].kids[c]) { ok = false; break; } cur = nodes[cur].kids[c]; path.push(cur); }
      const word = ok && nodes[cur].end; res.push(`search("${q}") = ${word}, startsWith = ${ok}`);
      s(7, !ok ? `"${q}": the path breaks, so it is neither a word nor a prefix.` : word ? `"${q}": the path exists and ends at a word marker: it is a word.` : `"${q}": the path exists but has no end marker: a prefix only.`, show(path, !ok), [['query', q]]); }
    s(8, 'Every operation is O(length of the word), whatever the number of words stored.', show(), [], { end: true }); F.res = res; return F; },
  check: (d, F, T) => { const t = new T.Trie(); d.words.forEach(w => t.insert(w)); return d.q.every((q, i) => F.res[i] === `search("${q}") = ${t.search(q)}, startsWith = ${t.startsWith(q)}`); } });
// math
const bits = (x, w = 8) => (x >>> 0).toString(2).padStart(w, '0').slice(-w).split('');
ALG.push({ id: 'xor', topic: 'math', name: 'Single number with XOR', lc: 136,
  code: ['function singleNumber(a) {', '  let acc = 0;', '  for (const x of a) acc ^= x;   // pairs cancel: x ^ x = 0', '  return acc;', '}'],
  presets: [{ a: [4, 1, 2, 1, 2] }, { a: [7, 3, 5, 3, 7] }], gen: () => { const u = [...new Set(R(4, 1, 15))]; const a = u.slice(0, -1).flatMap(x => [x, x]).concat([u[u.length - 1]]); return { a: a.sort(() => Math.random() - 0.5) }; },
  run(d) { const F = [], s = rec(F); let acc = 0; const rows = [];
    const show = i => [A('a', d.a, { cls: k => k === i ? 'on' : k < i ? 'pre' : '' }), G('bits', rows.concat([{ lab: `acc = ${acc}`, b: bits(acc) }]).map(r => r.b.map(v => ({ v, c: v === '1' ? 'sel' : '' }))), { rh: rows.map(r => r.lab).concat([`acc = ${acc}`]), ch: [7, 6, 5, 4, 3, 2, 1, 0].map(b => `2^${b}`) })];
    s(2, 'x ^ x = 0 and x ^ 0 = x, in any order. XOR everything: every pair cancels, and the single value is left.', show(-1), []);
    d.a.forEach((x, i) => { rows.push({ lab: `^ ${x}`, b: bits(x) }); acc ^= x; s(3, `acc ^= ${x} → ${acc}. Each bit flips where x has a 1.`, show(i), [['acc', acc]]); });
    s(4, `Return ${acc}. O(n) time, O(1) space.`, show(d.a.length), [['answer', acc]], { end: true }); F.res = acc; return F; },
  check: (d, F, T) => F.res === T.singleNumber(d.a) });
ALG.push({ id: 'pop', topic: 'math', name: 'Count set bits with x & (x − 1)', lc: 191,
  code: ['function hammingWeight(x) {', '  let count = 0;', '  while (x) {', '    x &= x - 1;    // clears the lowest set bit', '    count++;', '  }', '  return count;', '}'],
  presets: [{ x: 11 }, { x: 128 }, { x: 237 }], gen: () => ({ x: R(1, 1, 255)[0] }),
  run(d) { const F = [], s = rec(F); let x = d.x, count = 0; const rows = [];
    const show = low => [G('bits of x, one row per step', rows.concat([bits(x)]).map((b, ri) => b.map((v, k) => ({ v, c: ri === rows.length && k === low ? 'on' : v === '1' ? 'sel' : '' }))), { rh: rows.map((_, i) => `step ${i}`).concat([`x = ${x}`]), ch: [7, 6, 5, 4, 3, 2, 1, 0].map(b => `2^${b}`) })];
    const lowIdx = v => { const b = bits(v); return b.lastIndexOf('1'); };
    s(2, 'x − 1 flips the lowest 1-bit and every 0 below it. ANDing with x clears exactly that one bit, so the loop runs once per set bit.', show(lowIdx(x)), [['x', x], ['count', 0]]);
    while (x) { rows.push(bits(x)); x &= x - 1; count++; s(4, `x &= x − 1 → ${x}. count = ${count}.`, show(lowIdx(x)), [['x', x], ['count', count]]); }
    s(7, `${count} set bit(s). O(number of set bits). Use x >>> 0 first for negative numbers in JavaScript.`, show(-1), [['answer', count]], { end: true }); F.res = count; return F; },
  check: (d, F, T) => F.res === T.popcount(d.x) });
const NEW1 = (() => {
const NEW = [];
const push = x => NEW.push(x);
// ---------- arrays ----------
push({ topic: 'arrays', si: 2, id: 'disap', name: 'Find all numbers disappeared (index as storage)', lc: 448,
  code: ['function findDisappearedNumbers(a) {', '  for (const x of a) {', '    const i = Math.abs(x) - 1;', '    if (a[i] > 0) a[i] = -a[i];        // mark value i + 1 as seen', '  }', '  const out = [];', '  for (let i = 0; i < a.length; i++) if (a[i] > 0) out.push(i + 1);', '  return out;', '}'],
  presets: [{ a: [4, 3, 2, 7, 8, 2, 3, 1] }, { a: [1, 1] }], gen: () => { const n = 8; return { a: R(n, 1, n) }; },
  run(d) { const a = d.a.slice(), F = [], s = rec(F), out = [];
    const show = (i, j) => [A('a (a negative sign means “the value at this index + 1 was seen”)', a, { cls: k => k === j ? 'on' : a[k] < 0 ? 'sel' : '', ptrs: i >= 0 ? [{ n: 'read', i, c: 'p1' }] : [] }), L('missing', out)];
    s(2, 'Values are in [1, n], so value v can use index v − 1 as its “seen” flag. Flipping the sign stores the flag without losing the value.', show(-1), []);
    for (let k = 0; k < a.length; k++) { const i = Math.abs(a[k]) - 1; const was = a[i] > 0; if (was) a[i] = -a[i]; s(4, `Value ${Math.abs(a[k])} → mark index ${i}${was ? '' : ' (already marked: a duplicate)'}. Read with Math.abs, because the cell may already be negative.`, show(k, i), [['value', Math.abs(a[k])], ['index', i]]); }
    for (let i = 0; i < a.length; i++) if (a[i] > 0) { out.push(i + 1); s(7, `a[${i}] is still positive: value ${i + 1} never appeared.`, show(-1, i), [['missing', i + 1]]); }
    s(8, `Missing: [${out.join(', ')}]. O(n) time and O(1) extra space: the array was the hash set.`, show(-1), [], { end: true }); F.res = out; return F; },
  check: d => F => { const s = new Set(d.a), ex = []; for (let v = 1; v <= d.a.length; v++) if (!s.has(v)) ex.push(v); return JSON.stringify(F.res) === JSON.stringify(ex); } });
push({ topic: 'arrays', si: 3, id: 'zeroes', name: 'Set matrix zeroes (markers in row 0 and column 0)', lc: 73,
  code: ['function setZeroes(m) {', '  const R = m.length, C = m[0].length; let col0 = false;', '  for (let i = 0; i < R; i++) { if (m[i][0] === 0) col0 = true;', '    for (let j = 1; j < C; j++) if (m[i][j] === 0) m[i][0] = m[0][j] = 0; }  // flags', '  for (let i = R - 1; i >= 0; i--) {', '    for (let j = C - 1; j >= 1; j--) if (m[i][0] === 0 || m[0][j] === 0) m[i][j] = 0;', '    if (col0) m[i][0] = 0;', '  }', '}'],
  presets: [{ m: [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]] }, { m: [[1, 1, 1], [1, 0, 1], [1, 1, 1]] }], gen: () => ({ m: Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => Math.random() < 0.15 ? 0 : R(1, 1, 9)[0])) }),
  run(d) { const m = d.m.map(r => r.slice()), Rn = m.length, Cn = m[0].length, F = [], s = rec(F); let col0 = false;
    const show = (ci, cj, flags) => [G('matrix (row 0 and column 0 double as flags)', m.map((row, i) => row.map((v, j) => ({ v, c: ci === i && cj === j ? 'on' : flags && (i === 0 || j === 0) && v === 0 ? 'r2' : v === 0 ? 'bad' : '' }))))];
    s(2, 'Zeroing cells immediately would create new zeros that spread wrongly. Store the decisions in row 0 and column 0 instead; one extra flag covers column 0 itself, because cell (0, 0) cannot hold two flags.', show(-1, -1), []);
    for (let i = 0; i < Rn; i++) { if (m[i][0] === 0) { col0 = true; s(3, `Row ${i} starts with 0: column 0 must be zeroed at the end (col0 = true).`, show(i, 0, true), [['col0', col0]]); }
      for (let j = 1; j < Cn; j++) if (m[i][j] === 0) { m[i][0] = 0; m[0][j] = 0; s(4, `Zero at (${i}, ${j}): flag row ${i} in m[${i}][0] and column ${j} in m[0][${j}].`, show(i, j, true), [['col0', col0]]); } }
    for (let i = Rn - 1; i >= 0; i--) { for (let j = Cn - 1; j >= 1; j--) if (m[i][0] === 0 || m[0][j] === 0) m[i][j] = 0; if (col0) m[i][0] = 0;
      s(6, `Row ${i}: zero every cell whose row or column is flagged. Going bottom-up keeps row 0’s flags intact until they are no longer needed.`, show(i, -1), [['row', i]]); }
    s(8, 'Done in O(rows × cols) time and O(1) extra space.', show(-1, -1), [], { end: true }); F.res = m; return F; },
  check: d => F => { const zr = new Set(), zc = new Set(); d.m.forEach((r, i) => r.forEach((v, j) => { if (!v) { zr.add(i); zc.add(j); } })); return JSON.stringify(F.res) === JSON.stringify(d.m.map((r, i) => r.map((v, j) => zr.has(i) || zc.has(j) ? 0 : v))); } });
push({ topic: 'arrays', si: 4, id: 'bm', name: 'Majority element (Boyer–Moore voting)', lc: 169,
  code: ['function majorityElement(a) {', '  let cand = null, count = 0;', '  for (const x of a) {', '    if (count === 0) cand = x;          // start a new candidate', '    count += x === cand ? 1 : -1;       // pair off different values', '  }', '  return cand;', '}'],
  presets: [{ a: [2, 2, 1, 1, 1, 2, 2] }, { a: [3, 2, 3] }], gen: () => { const n = 7 + Math.floor(Math.random() * 3), maj = R(1, 1, 5)[0], k = Math.floor(n / 2) + 1; const a = Array(k).fill(maj).concat(R(n - k, 1, 5)); return { a: a.sort(() => Math.random() - 0.5) }; },
  run(d) { const a = d.a, F = [], s = rec(F); let cand = null, count = 0;
    const show = i => [A('a', a, { cls: k => k === i ? 'on' : k < i ? (a[k] === cand ? 'sel' : 'pre') : '' })];
    s(2, 'Pair off two different values and cancel them. Because the majority has more than half the elements, it cannot be fully cancelled, so it is the candidate left at the end.', show(-1), []);
    a.forEach((x, i) => { const reset = count === 0; if (reset) cand = x; count += x === cand ? 1 : -1; s(reset ? 4 : 5, `${reset ? `count was 0: ${x} becomes the candidate. ` : ''}${x === cand ? `${x} matches the candidate: count up` : `${x} differs: it cancels one vote`}. count = ${count}.`, show(i), [['cand', cand], ['count', count]]); });
    s(7, `Candidate ${cand}. O(n) time, O(1) space. If a majority is not guaranteed, a second pass must verify it.`, show(a.length), [['answer', cand]], { end: true }); F.res = cand; return F; },
  check: d => F => d.a.filter(x => x === F.res).length > d.a.length / 2 });
// ---------- hash ----------
push({ topic: 'hash', si: 1, id: 'anagrams', name: 'Group anagrams (canonical key)', lc: 49,
  code: ['function groupAnagrams(words) {', '  const g = new Map();', '  for (const w of words) {', '    const c = new Array(26).fill(0);', '    for (const ch of w) c[ch.charCodeAt(0) - 97]++;', '    const key = c.join("#");                // same letters, same key', '    if (!g.has(key)) g.set(key, []);', '    g.get(key).push(w);', '  }', '  return [...g.values()];', '}'],
  presets: [{ w: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'] }, { w: ['ab', 'ba', 'abc', 'cab', 'a'] }], gen: () => ({ w: Array.from({ length: 6 }, () => R(2 + Math.floor(Math.random() * 2), 0, 2).map(x => 'abc'[x]).join('')) }),
  run(d) { const F = [], s = rec(F), g = new Map(), readable = c => c.map((v, i) => v ? String.fromCharCode(97 + i) + v : '').join('');
    const show = (i, key) => [A('words', d.w, { cls: k => k === i ? 'on' : k < i ? 'pre' : '' }), L('groups (key → words)', [...g].map(([k, v]) => `${readable(k.split('#').map(Number))} → ${v.join(', ')}`), 'map')];
    s(2, 'Anagrams contain the same letters the same number of times. Turn each word into its letter counts: that is a key every anagram shares.', show(-1), []);
    d.w.forEach((w, i) => { const c = new Array(26).fill(0); for (const ch of w) c[ch.charCodeAt(0) - 97]++; const key = c.join('#'); const isNew = !g.has(key); if (isNew) g.set(key, []); g.get(key).push(w);
      s(isNew ? 7 : 8, `"${w}" → key ${readable(c)}. ${isNew ? 'A new group.' : 'Joins an existing group.'} The # separator stops counts like [1, 11] and [11, 1] colliding.`, show(i), [['word', w]]); });
    s(10, `${g.size} group(s). O(n · k) with count keys, against O(n · k log k) for sorted keys.`, show(d.w.length), [], { end: true }); F.res = [...g.values()]; return F; },
  check: d => F => { const key = w => w.split('').sort().join(''); const ex = new Map(); d.w.forEach(w => { if (!ex.has(key(w))) ex.set(key(w), []); ex.get(key(w)).push(w); }); return JSON.stringify(F.res.map(x => x.join()).sort()) === JSON.stringify([...ex.values()].map(x => x.join()).sort()); } });
push({ topic: 'hash', si: 3, id: 'topk', name: 'Top k frequent (bucket by frequency)', lc: 347,
  code: ['function topKFrequent(a, k) {', '  const cnt = new Map(); for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1);', '  const bucket = Array.from({ length: a.length + 1 }, () => []);', '  for (const [x, c] of cnt) bucket[c].push(x);     // index = frequency', '  const out = [];', '  for (let c = a.length; c > 0 && out.length < k; c--) out.push(...bucket[c]);', '  return out.slice(0, k);', '}'],
  presets: [{ a: [1, 1, 1, 2, 2, 3], k: 2 }, { a: [4, 4, 5, 6, 6, 6, 4, 7], k: 2 }], gen: () => ({ a: R(9, 1, 5), k: 1 + Math.floor(Math.random() * 2) }),
  run(d) { const a = d.a, F = [], s = rec(F), cnt = new Map(), bucket = Array.from({ length: a.length + 1 }, () => []), out = [];
    const show = c => [A('a', a), L('counts (value → frequency)', [...cnt].map(([x, v]) => `${x} → ${v}`), 'map'), G('buckets: index = frequency', [bucket.map((b, i) => ({ v: b.join(',') || '·', c: i === c ? 'on' : '' }))], { ch: bucket.map((_, i) => i) }), L('output', out)];
    s(2, 'Count each value. Frequencies are at most n, so they can index an array of buckets: no sorting needed.', show(-1), []);
    for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1); s(2, 'Counting done in one pass.', show(-1), []);
    for (const [x, c] of cnt) { bucket[c].push(x); s(4, `Put ${x} into bucket ${c}.`, show(c), []); }
    for (let c = a.length; c > 0 && out.length < d.k; c--) { if (bucket[c].length) { out.push(...bucket[c]); s(6, `Bucket ${c}: take [${bucket[c].join(', ')}].`, show(c), [['taken', out.length]]); } }
    const res = out.slice(0, d.k); s(7, `Top ${d.k}: [${res.join(', ')}]. O(n) with buckets, against O(n log k) with a heap.`, show(-1), [], { end: true }); F.res = res; return F; },
  check: d => F => { const c = new Map(); d.a.forEach(x => c.set(x, (c.get(x) || 0) + 1)); const fr = [...c.values()].sort((x, y) => y - x).slice(0, d.k); return F.res.length === d.k && JSON.stringify(F.res.map(x => c.get(x)).sort((x, y) => y - x)) === JSON.stringify(fr); } });
push({ topic: 'hash', si: 4, id: 'rset', name: 'Insert, delete, getRandom in O(1)', lc: 380,
  code: ['class RandomizedSet {', '  insert(x) { if (this.pos.has(x)) return false; this.pos.set(x, this.vals.length); this.vals.push(x); return true; }', '  remove(x) {', '    if (!this.pos.has(x)) return false;', '    const i = this.pos.get(x), last = this.vals.at(-1);', '    this.vals[i] = last; this.pos.set(last, i);    // move the last value into the hole', '    this.vals.pop(); this.pos.delete(x); return true;', '  }', '  getRandom() { return this.vals[Math.floor(Math.random() * this.vals.length)]; }', '}'],
  presets: [{ ops: [['insert', 1], ['insert', 5], ['insert', 3], ['remove', 5], ['insert', 7], ['remove', 1], ['insert', 3]] }], gen: () => ({ ops: Array.from({ length: 8 }, () => [Math.random() < 0.6 ? 'insert' : 'remove', R(1, 1, 9)[0]]) }),
  run(d) { const vals = [], pos = new Map(), F = [], s = rec(F), log = [];
    const show = hl => [A('vals (array: random access)', vals, { cls: i => hl && hl.includes(i) ? 'on' : '' }), L('pos (value → index)', [...pos].map(([k, v]) => `${k} → ${v}`), 'map'), L('operations', log)];
    s(1, 'The array gives O(1) random picks; the map gives O(1) lookups of where each value lives. Deleting from the middle of an array is O(n), so swap the value with the last one and pop instead.', show(), []);
    for (const [op, x] of d.ops) { if (op === 'insert') { const ok = !pos.has(x); if (ok) { pos.set(x, vals.length); vals.push(x); } log.push(`insert(${x}) → ${ok}`); s(2, ok ? `insert(${x}): append at index ${vals.length - 1} and record it.` : `insert(${x}): already present, return false.`, show(ok ? [vals.length - 1] : null), []); }
      else { if (!pos.has(x)) { log.push(`remove(${x}) → false`); s(4, `remove(${x}): not present.`, show(), []); continue; } const i = pos.get(x), last = vals[vals.length - 1]; vals[i] = last; pos.set(last, i); vals.pop(); pos.delete(x); log.push(`remove(${x}) → true`);
        s(6, `remove(${x}): move the last value ${last} into index ${i}, update its position, then pop. No shifting, so O(1).`, show([i]), []); } }
    s(9, 'getRandom picks any index of vals uniformly. Every operation is O(1) on average.', show(), [], { end: true }); F.res = vals.slice(); F.pos = pos; return F; },
  check: d => F => { const set = new Set(); for (const [op, x] of d.ops) op === 'insert' ? set.add(x) : set.delete(x); return F.res.length === set.size && F.res.every((v, i) => set.has(v) && F.pos.get(v) === i); } });
// ---------- sorting ----------
push({ topic: 'sort', si: 0, id: 'hidx', name: 'H-index (sort, then scan)', lc: 274,
  code: ['function hIndex(c) {', '  c.sort((a, b) => b - a);                    // most cited first', '  let h = 0;', '  while (h < c.length && c[h] >= h + 1) h++;  // h + 1 papers with ≥ h + 1 citations?', '  return h;', '}'],
  presets: [{ c: [3, 0, 6, 1, 5] }, { c: [1, 3, 1] }], gen: () => ({ c: R(7, 0, 9) }),
  run(d) { const c = d.c.slice().sort((x, y) => y - x), F = [], s = rec(F); let h = 0;
    const show = () => [A('citations, sorted descending', c, { cls: i => i < h ? 'hit' : i === h ? 'on' : '' })];
    s(2, 'After sorting from most cited, the first h + 1 papers are the best candidates for an h-index of h + 1, so one scan finds the answer.', show(), []);
    while (h < c.length && c[h] >= h + 1) { h++; s(4, `Paper ${h} has ${c[h - 1]} ≥ ${h} citations, so at least ${h} papers have ≥ ${h}. h = ${h}.`, show(), [['h', h]]); }
    s(5, h < c.length ? `Paper ${h + 1} has only ${c[h]} citations < ${h + 1}: stop. h-index = ${h}.` : `Every paper qualifies: h-index = ${h}.`, show(), [['answer', h]], { end: true }); F.res = h; return F; },
  check: d => F => { let b = 0; for (let h = 0; h <= d.c.length; h++) if (d.c.filter(x => x >= h).length >= h) b = h; return F.res === b; } });
push({ topic: 'sort', si: 1, id: 'largestnum', name: 'Largest number (a custom comparator)', lc: 179,
  code: ['function largestNumber(nums) {', '  const s = nums.map(String);', '  s.sort((a, b) => ((b + a) > (a + b) ? 1 : (b + a) < (a + b) ? -1 : 0));  // a first if a + b is larger', '  const out = s.join("");', '  return out[0] === "0" ? "0" : out;', '}'],
  presets: [{ a: [3, 30, 34, 5, 9] }, { a: [10, 2] }, { a: [0, 0] }], gen: () => ({ a: R(5, 0, 99) }),
  run(d) { const s0 = d.a.map(String), arr = s0.slice(), F = [], s = rec(F);
    const show = (i, j) => [A('strings (shown as an insertion sort; the engine’s sort uses the same comparator)', arr, { cls: k => k === i || k === j ? 'on' : '' })];
    s(3, 'Compare by concatenation: a goes first when a + b > b + a. This is a valid total order, so any sort that uses it gives the largest number.', show(-1, -1), []);
    for (let i = 1; i < arr.length; i++) { let j = i; while (j > 0) { const a = arr[j - 1], b = arr[j], sw = b + a > a + b; s(3, `Compare "${a}${b}" with "${b}${a}": ${sw ? `"${b}" should come first, swap` : `"${a}" stays first`}.`, show(j - 1, j), [['a + b', a + b], ['b + a', b + a]]); if (!sw) break; [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]]; j--; } }
    const out = arr.join(''), res = out[0] === '0' ? '0' : out; s(5, `Result "${res}"${out[0] === '0' ? ': all zeros collapse to "0"' : ''}. O(n log n) comparisons, each O(digits).`, show(-1, -1), [['answer', res]], { end: true }); F.res = res; return F; },
  check: d => F => { const s = d.a.map(String).sort((a, b) => (b + a > a + b ? 1 : b + a < a + b ? -1 : 0)).join(''); return F.res === (s[0] === '0' ? '0' : s); } });
push({ topic: 'sort', si: 4, id: 'countsort', name: 'Relative sort array (counting sort)', lc: 1122,
  code: ['function relativeSortArray(a, order) {', '  const cnt = new Array(1001).fill(0);', '  for (const x of a) cnt[x]++;                                     // count each value', '  const out = [];', '  for (const x of order) while (cnt[x]-- > 0) out.push(x);          // values in the given order', '  for (let v = 0; v <= 1000; v++) while (cnt[v]-- > 0) out.push(v);  // the rest ascending', '  return out;', '}'],
  presets: [{ a: [2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], o: [2, 1, 4, 3, 9, 6] }, { a: [5, 3, 5, 1, 8, 3], o: [5, 1] }], gen: () => { const a = R(9, 0, 9); return { a, o: [...new Set(a)].slice(0, 3) }; },
  run(d) { const mx = Math.max(...d.a), cnt = new Array(mx + 1).fill(0), out = [], F = [], s = rec(F);
    const show = v => [A('a', d.a), A('cnt (index = value)', cnt, { cls: i => i === v ? 'on' : cnt[i] ? 'sel' : 'out' }), L('order', d.o), L('out', out)];
    s(2, 'Values are small integers, so count them instead of comparing: O(n + range), no comparison sort.', show(-1), []);
    for (const x of d.a) cnt[x]++; s(3, 'One pass counts every value.', show(-1), []);
    for (const x of d.o) { while (cnt[x] > 0) { cnt[x]--; out.push(x); } s(5, `Emit every ${x}, in the order given.`, show(x), []); }
    for (let v = 0; v <= mx; v++) if (cnt[v] > 0) { while (cnt[v] > 0) { cnt[v]--; out.push(v); } s(6, `${v} is not in the order list: emit it in ascending position.`, show(v), []); }
    s(7, `Done: [${out.join(', ')}]. O(n + range) time.`, show(-1), [], { end: true }); F.res = out; return F; },
  check: d => F => { const pos = new Map(d.o.map((x, i) => [x, i])); const ex = d.a.slice().sort((x, y) => (pos.has(x) ? pos.get(x) : 1e9 + x) - (pos.has(y) ? pos.get(y) : 1e9 + y)); return JSON.stringify(F.res) === JSON.stringify(ex); } });
// ---------- binary search ----------
push({ topic: 'bs', si: 2, id: 'rotated', name: 'Search in a rotated sorted array', lc: 33,
  code: ['function search(a, x) {', '  let lo = 0, hi = a.length - 1;', '  while (lo <= hi) {', '    const m = (lo + hi) >> 1;', '    if (a[m] === x) return m;', '    if (a[lo] <= a[m]) {                                  // left half is sorted', '      if (a[lo] <= x && x < a[m]) hi = m - 1; else lo = m + 1;', '    } else {                                              // right half is sorted', '      if (a[m] < x && x <= a[hi]) lo = m + 1; else hi = m - 1;', '    }', '  }', '  return -1;', '}'],
  presets: [{ a: [4, 5, 6, 7, 0, 1, 2], x: 0 }, { a: [4, 5, 6, 7, 0, 1, 2], x: 3 }, { a: [6, 7, 1, 2, 3, 4, 5], x: 6 }], gen: () => { const u = [...new Set(R(9, 0, 30))].sort((p, q) => p - q), k = Math.floor(Math.random() * u.length); const a = u.slice(k).concat(u.slice(0, k)); return { a, x: Math.random() < 0.7 ? a[Math.floor(Math.random() * a.length)] : 31 }; },
  run(d) { const a = d.a, F = [], s = rec(F); let lo = 0, hi = a.length - 1;
    const show = (m, half) => [A('a (sorted, then rotated)', a, { cls: i => i < lo || i > hi ? 'out' : i === m ? 'on' : half === 'L' && i >= lo && i < m ? 'sel' : half === 'R' && i > m && i <= hi ? 'sel' : '', ptrs: [{ n: 'lo', i: Math.min(lo, a.length - 1), c: 'p1' }, { n: 'hi', i: Math.max(hi, 0), c: 'p2' }].concat(m !== undefined ? [{ n: 'mid', i: m, c: 'p3' }] : []) })];
    s(2, `Find ${d.x}. The array is not sorted overall, but at any mid one of the two halves always is. Check whether ${d.x} lies inside the sorted half.`, show(), [['x', d.x]]);
    while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m] === d.x) { s(5, `a[${m}] = ${d.x}. Found.`, show(m), [['answer', m]], { end: true }); F.res = m; return F; }
      const leftSorted = a[lo] <= a[m]; const ask = { q: `a[lo] = ${a[lo]}, a[mid] = ${a[m]}. Which half is sorted?`, opts: ['The left half [lo, mid]', 'The right half [mid, hi]'], ans: leftSorted ? 0 : 1 };
      if (leftSorted) { const inside = a[lo] <= d.x && d.x < a[m]; s(6, `a[${lo}] ≤ a[${m}]: the left half is sorted, from ${a[lo]} to ${a[m]}. ${inside ? `${d.x} is inside it: go left.` : `${d.x} is not inside it: go right.`}`, show(m, 'L'), [['lo', lo], ['hi', hi], ['mid', m]], { ask }); if (inside) hi = m - 1; else lo = m + 1; }
      else { const inside = a[m] < d.x && d.x <= a[hi]; s(8, `The right half is sorted, from ${a[m]} to ${a[hi]}. ${inside ? `${d.x} is inside it: go right.` : `${d.x} is not inside it: go left.`}`, show(m, 'R'), [['lo', lo], ['hi', hi], ['mid', m]], { ask }); if (inside) lo = m + 1; else hi = m - 1; } }
    s(12, `${d.x} is not present. O(log n).`, show(), [['answer', -1]], { end: true }); F.res = -1; return F; },
  check: d => F => F.res === d.a.indexOf(d.x) });
push({ topic: 'bs', si: 3, id: 'peak', name: 'Find a peak element', lc: 162,
  code: ['function findPeakElement(a) {', '  let lo = 0, hi = a.length - 1;', '  while (lo < hi) {', '    const mid = (lo + hi) >> 1;', '    if (a[mid] < a[mid + 1]) lo = mid + 1;   // uphill to the right: a peak is there', '    else hi = mid;                           // downhill: mid or the left has a peak', '  }', '  return lo;', '}'],
  presets: [{ a: [1, 2, 1, 3, 5, 6, 4] }, { a: [1, 2, 3, 1] }], gen: () => { const a = [R(1, 0, 9)[0]]; for (let i = 1; i < 9; i++) { let v; do v = R(1, 0, 9)[0]; while (v === a[i - 1]); a.push(v); } return { a }; },
  run(d) { const a = d.a, F = [], s = rec(F); let lo = 0, hi = a.length - 1;
    const show = m => [{ t: 'bars', label: 'a (neighbours always differ; outside the array counts as −∞)', vals: a, cls: i => i < lo || i > hi ? '' : i === m ? 'on' : 'sel', ptrs: [{ n: 'lo', i: lo, c: 'p1' }, { n: 'hi', i: hi, c: 'p2' }].concat(m !== undefined ? [{ n: 'mid', i: m, c: 'p3' }] : []) }];
    s(2, 'The array is not sorted, but comparing a[mid] with a[mid + 1] still tells you which side must contain a peak.', show(), []);
    while (lo < hi) { const m = (lo + hi) >> 1, up = a[m] < a[m + 1]; const ask = { q: `a[mid] = ${a[m]}, a[mid + 1] = ${a[m + 1]}. Which side has a peak?`, opts: ['Right: we are going uphill', 'Left, including mid: we are going downhill'], ans: up ? 0 : 1 };
      if (up) { lo = m + 1; s(5, `${a[m]} < ${a[m + 1]}: walking right keeps going up until it must come down (the edge counts as −∞), so a peak exists to the right. lo = ${lo}.`, show(m), [['lo', lo], ['hi', hi]], { ask }); } else { hi = m; s(6, `${a[m]} > ${a[m + 1]}: mid itself or something to its left is a peak. hi = ${hi}.`, show(m), [['lo', lo], ['hi', hi]], { ask }); } }
    s(8, `Peak at index ${lo} (value ${a[lo]}). O(log n) even though the array is unsorted.`, show(lo), [['answer', lo]], { end: true }); F.res = lo; return F; },
  check: d => F => { const i = F.res, a = d.a; return (i === 0 || a[i] > a[i - 1]) && (i === a.length - 1 || a[i] > a[i + 1]); } });
push({ topic: 'bs', si: 4, id: 'median2', name: 'Median of two sorted arrays (partition search)', lc: 4,
  code: ['function findMedianSortedArrays(A, B) {', '  if (A.length > B.length) [A, B] = [B, A];             // search the shorter array', '  const m = A.length, n = B.length, half = (m + n + 1) >> 1;', '  let lo = 0, hi = m;', '  while (lo <= hi) {', '    const i = (lo + hi) >> 1, j = half - i;            // i from A, j from B on the left', '    const Al = i ? A[i - 1] : -Infinity, Ar = i < m ? A[i] : Infinity;', '    const Bl = j ? B[j - 1] : -Infinity, Br = j < n ? B[j] : Infinity;', '    if (Al <= Br && Bl <= Ar) return (m + n) % 2 ? Math.max(Al, Bl) : (Math.max(Al, Bl) + Math.min(Ar, Br)) / 2;', '    if (Al > Br) hi = i - 1; else lo = i + 1;', '  }', '}'],
  presets: [{ A: [1, 3, 8, 9, 15], B: [7, 11, 18, 19, 21, 25] }, { A: [1, 2], B: [3, 4] }], gen: () => ({ A: R(1 + Math.floor(Math.random() * 5), 0, 30).sort((p, q) => p - q), B: R(1 + Math.floor(Math.random() * 6), 0, 30).sort((p, q) => p - q) }),
  run(d) { let A = d.A, B = d.B; if (A.length > B.length) [A, B] = [B, A]; const m = A.length, n = B.length, half = (m + n + 1) >> 1, F = [], s = rec(F); let lo = 0, hi = m;
    const fmt = x => x === Infinity ? '∞' : x === -Infinity ? '−∞' : x;
    const show = (i, j) => [A2('A (shorter; violet = left part)', A, i), A2('B (violet = left part)', B, j)];
    function A2(label, arr, cut) { return { t: 'arr', label, cells: arr.map((v, k) => ({ v, c: cut !== undefined && k < cut ? 'sel' : '' })), ptrs: [] }; }
    s(3, `The median splits the ${m + n} values into a left half of ${half} and a right half. Choose i values from A; then j = ${half} − i must come from B. Binary search i.`, show(), [['half', half]]);
    while (lo <= hi) { const i = (lo + hi) >> 1, j = half - i; const Al = i ? A[i - 1] : -Infinity, Ar = i < m ? A[i] : Infinity, Bl = j ? B[j - 1] : -Infinity, Br = j < n ? B[j] : Infinity;
      s(6, `Try i = ${i}, j = ${j}: left part ends with A ${fmt(Al)} and B ${fmt(Bl)}; right part starts with A ${fmt(Ar)} and B ${fmt(Br)}.`, show(i, j), [['i', i], ['j', j]]);
      if (Al <= Br && Bl <= Ar) { const res = (m + n) % 2 ? Math.max(Al, Bl) : (Math.max(Al, Bl) + Math.min(Ar, Br)) / 2; s(9, `Both cross-checks hold (${fmt(Al)} ≤ ${fmt(Br)} and ${fmt(Bl)} ≤ ${fmt(Ar)}): every left value is ≤ every right value. Median = ${res}.`, show(i, j), [['answer', res]], { end: true }); F.res = res; return F; }
      if (Al > Br) { hi = i - 1; s(10, `${fmt(Al)} > ${fmt(Br)}: too many values taken from A. hi = ${hi}.`, show(i, j), [['lo', lo], ['hi', hi]]); } else { lo = i + 1; s(10, `${fmt(Bl)} > ${fmt(Ar)}: too few taken from A. lo = ${lo}.`, show(i, j), [['lo', lo], ['hi', hi]]); } } },
  check: d => F => { const all = d.A.concat(d.B).sort((p, q) => p - q), N = all.length; const med = N % 2 ? all[(N - 1) / 2] : (all[N / 2 - 1] + all[N / 2]) / 2; return F.res === med; } });
return NEW;

})();
const NEW2 = (() => {
const NEW = []; const push = x => NEW.push(x);
const ivGen = () => Array.from({ length: 5 }, () => { const a = R(1, 0, 14)[0]; return [a, a + R(1, 1, 5)[0]]; });
// ---------- intervals ----------
push({ topic: 'intervals', si: 1, id: 'erase', name: 'Non-overlapping intervals (earliest end first)', lc: 435,
  code: ['function eraseOverlapIntervals(iv) {', '  iv.sort((a, b) => a[1] - b[1]);       // earliest end first', '  let end = -Infinity, keep = 0;', '  for (const [s, e] of iv) {', '    if (s >= end) { keep++; end = e; }   // fits after the last kept interval', '  }', '  return iv.length - keep;', '}'],
  presets: [{ iv: [[1, 2], [2, 3], [3, 4], [1, 3]] }, { iv: [[1, 100], [11, 22], [1, 11], [2, 12]] }], gen: () => ({ iv: ivGen() }),
  run(d) { const iv = d.iv.map(x => x.slice()).sort((a, b) => a[1] - b[1]), F = [], s = rec(F), kept = new Set(), drop = new Set(); let end = -Infinity, keep = 0; const lo = Math.min(...iv.map(x => x[0])), hi = Math.max(...iv.map(x => x[1]));
    const show = (cur) => [TM('intervals, sorted by end', iv.map((x, i) => ({ a: x[0], b: x[1], c: i === cur ? 'on' : kept.has(i) ? 'hit' : drop.has(i) ? 'pre' : '', lab: `[${x[0]}, ${x[1]}]${drop.has(i) ? ' removed' : ''}` })), lo, hi, end === -Infinity ? null : end)];
    s(2, 'To keep as many intervals as possible, always keep the one that ends first. Exchange argument: swapping any first choice for the earliest-ending one leaves at least as much room for the rest.', show(-1), []);
    iv.forEach(([a, b], i) => { const fits = a >= end; const ask = { q: `[${a}, ${b}] and the last kept end ${end === -Infinity ? '−∞' : end}. Keep it?`, opts: ['Keep: it starts after the last end', 'Remove: it overlaps'], ans: fits ? 0 : 1 };
      if (fits) { keep++; end = b; kept.add(i); s(5, `${a} ≥ the last end: keep it. The new end is ${b} (dashed line).`, show(i), [['kept', keep], ['end', end]], { ask }); } else { drop.add(i); s(5, `${a} < ${end}: it overlaps a kept interval that ends no later, so removing this one is never worse.`, show(i), [['kept', keep], ['end', end]], { ask }); } });
    const res = iv.length - keep; s(7, `Remove ${res}. O(n log n). Sorting by start instead gives wrong answers.`, show(-1), [['answer', res]], { end: true }); F.res = res; return F; },
  check: (d, F, T) => F.res === T.eraseOverlap(d.iv) });
push({ topic: 'intervals', si: 3, id: 'insertiv', name: 'Insert interval (three phases)', lc: 57,
  code: ['function insert(iv, nw) {', '  const out = []; let i = 0;', '  while (i < iv.length && iv[i][1] < nw[0]) out.push(iv[i++]);      // ends before: copy', '  while (i < iv.length && iv[i][0] <= nw[1]) {                        // overlaps: merge', '    nw = [Math.min(nw[0], iv[i][0]), Math.max(nw[1], iv[i][1])]; i++;', '  }', '  out.push(nw);', '  while (i < iv.length) out.push(iv[i++]);                           // the rest', '  return out;', '}'],
  presets: [{ iv: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], nw: [4, 8] }, { iv: [[1, 3], [6, 9]], nw: [2, 5] }], gen: () => { const iv = []; let t = R(1, 0, 2)[0]; for (let k = 0; k < 5; k++) { const a = t + R(1, 1, 3)[0], b = a + R(1, 0, 2)[0]; iv.push([a, b]); t = b; } const a = R(1, 0, t)[0]; return { iv, nw: [a, a + R(1, 0, 6)[0]] }; },
  run(d) { const iv = d.iv, F = [], s = rec(F), out = []; let nw = d.nw.slice(), i = 0; const lo = Math.min(nw[0], ...iv.map(x => x[0])), hi = Math.max(nw[1], ...iv.map(x => x[1]));
    const show = cur => [TM('existing intervals (sorted, disjoint)', iv.map((x, k) => ({ a: x[0], b: x[1], c: k === cur ? 'on' : k < i ? 'pre' : '', lab: `[${x[0]}, ${x[1]}]` })), lo, hi), TM('new interval (growing as it merges)', [{ a: nw[0], b: nw[1], c: 'sel', lab: `[${nw[0]}, ${nw[1]}]` }], lo, hi), TM('output', out.map(x => ({ a: x[0], b: x[1], c: 'hit', lab: `[${x[0]}, ${x[1]}]` })), lo, hi)];
    s(2, 'The list is already sorted and disjoint, so no re-sort is needed: copy what ends before, merge what overlaps, copy the rest.', show(-1), []);
    while (i < iv.length && iv[i][1] < nw[0]) { out.push(iv[i]); s(3, `[${iv[i][0]}, ${iv[i][1]}] ends before ${nw[0]}: copy it.`, show(i), []); i++; }
    while (i < iv.length && iv[i][0] <= nw[1]) { nw = [Math.min(nw[0], iv[i][0]), Math.max(nw[1], iv[i][1])]; s(5, `[${iv[i][0]}, ${iv[i][1]}] overlaps: absorb it into [${nw[0]}, ${nw[1]}].`, show(i), []); i++; }
    out.push(nw); s(7, `Place the merged interval [${nw[0]}, ${nw[1]}].`, show(-1), []);
    while (i < iv.length) { out.push(iv[i]); s(8, `[${iv[i][0]}, ${iv[i][1]}] starts after: copy it.`, show(i), []); i++; }
    s(9, 'Done in O(n).', show(-1), [], { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.mergeIntervals(d.iv.concat([d.nw]))) });
// ---------- stacks ----------
push({ topic: 'stack', si: 0, id: 'parens', name: 'Valid parentheses', lc: 20,
  code: ['function isValid(s) {', '  const st = [], pair = { ")": "(", "]": "[", "}": "{" };', '  for (const c of s) {', '    if (!pair[c]) st.push(c);                  // opener: wait for its closer', '    else if (st.pop() !== pair[c]) return false;', '  }', '  return st.length === 0;', '}'],
  presets: [{ s: '({[]})[]' }, { s: '([)]' }, { s: '((()' }], gen: () => ({ s: R(8, 0, 5).map(x => '()[]{}'[x]).join('') }),
  run(d) { const F = [], s = rec(F), st = [], pair = { ')': '(', ']': '[', '}': '{' };
    const show = i => [A('s', d.s.split(''), { cls: k => k === i ? 'on' : k < i ? 'pre' : '' }), L('stack of unmatched openers', st, 'stack')];
    s(2, 'Brackets nest, so the most recently opened one must close first: last in, first out, a stack.', show(-1), []);
    for (let i = 0; i < d.s.length; i++) { const c = d.s[i];
      if (!pair[c]) { st.push(c); s(4, `'${c}' opens: push it and wait for its closer.`, show(i), []); }
      else { const top = st.pop(); const ok = top === pair[c]; const ask = { q: `'${c}' closes. The top of the stack is ${top ? `'${top}'` : 'empty'}. Does it match?`, opts: ['Yes: pop and continue', 'No: invalid'], ans: ok ? 0 : 1 };
        if (!ok) { s(5, `'${c}' needs '${pair[c]}' on top, but found ${top ? `'${top}'` : 'nothing'}. Return false.`, show(i), [], { ask, end: true }); F.res = false; return F; } s(5, `'${c}' matches '${top}': pop.`, show(i), [], { ask }); } }
    const res = st.length === 0; s(7, res ? 'Every opener was closed. Return true. O(n).' : `${st.length} opener(s) were never closed. Return false.`, show(d.s.length), [['answer', res]], { end: true }); F.res = res; return F; },
  check: d => F => { let t = d.s, p; do { p = t; t = t.replace(/\(\)|\[\]|\{\}/g, ''); } while (t !== p); return F.res === (t === ''); } });
push({ topic: 'stack', si: 4, id: 'rpn', name: 'Evaluate reverse Polish notation', lc: 150,
  code: ['function evalRPN(tokens) {', '  const st = [];', '  for (const t of tokens) {', '    if (!"+-*/".includes(t)) { st.push(Number(t)); continue; }', '    const b = st.pop(), a = st.pop();          // order matters for − and /', '    st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : Math.trunc(a / b));', '  }', '  return st[0];', '}'],
  presets: [{ t: ['2', '1', '+', '3', '*'] }, { t: ['4', '13', '5', '/', '+'] }, { t: ['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+'] }],
  gen: () => { const t = [], st = []; const push2 = () => { const v = R(1, 1, 9)[0]; t.push(String(v)); st.push(v); }; push2(); push2(); for (let k = 0; k < 4; k++) { if (Math.random() < 0.5) push2(); while (st.length >= 2 && Math.random() < 0.7) { const b = st.pop(), a = st.pop(); let op = '+-*/'[Math.floor(Math.random() * 4)]; if (op === '/' && b === 0) op = '+'; t.push(op); st.push(op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.trunc(a / b)); } } while (st.length >= 2) { const b = st.pop(), a = st.pop(); t.push('+'); st.push(a + b); } return { t }; },
  run(d) { const F = [], s = rec(F), st = [];
    const show = i => [A('tokens', d.t, { cls: k => k === i ? 'on' : k < i ? 'pre' : '' }), L('operand stack', st, 'stack')];
    s(2, 'In postfix, every operator applies to the two most recent values. A stack keeps exactly those.', show(-1), []);
    d.t.forEach((t, i) => { if (!'+-*/'.includes(t) || (t === '-' && false)) { st.push(Number(t)); s(4, `${t} is a number: push it.`, show(i), []); return; }
      const b = st.pop(), a = st.pop(), v = t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b); st.push(v); s(6, `${t}: pop b = ${b}, then a = ${a}; push ${a} ${t} ${b} = ${v}${t === '/' ? ' (Math.trunc rounds toward zero)' : ''}.`, show(i), []); });
    s(8, `Result ${st[0]}. O(n).`, show(d.t.length), [['answer', st[0]]], { end: true }); F.res = st[0]; return F; },
  check: d => F => { const st = []; for (const t of d.t) { if (!'+-*/'.includes(t) || /^-?\d+$/.test(t)) { if (/^-?\d+$/.test(t)) { st.push(Number(t)); continue; } } const b = st.pop(), a = st.pop(); st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b)); } return F.res === st[0]; } });
// ---------- linked lists ----------
push({ topic: 'll', si: 1, id: 'merge2', name: 'Merge two sorted lists (dummy head)', lc: 21,
  code: ['function mergeTwoLists(a, b) {', '  const dummy = { next: null }; let tail = dummy;', '  while (a && b) {', '    if (a.val <= b.val) { tail.next = a; a = a.next; }', '    else { tail.next = b; b = b.next; }', '    tail = tail.next;', '  }', '  tail.next = a || b;              // attach whatever is left', '  return dummy.next;               // no special case for the head', '}'],
  presets: [{ a: [1, 2, 4], b: [1, 3, 4] }, { a: [2, 6, 7, 9], b: [1, 8] }], gen: () => ({ a: R(1 + Math.floor(Math.random() * 4), 0, 9).sort((p, q) => p - q), b: R(1 + Math.floor(Math.random() * 4), 0, 9).sort((p, q) => p - q) }),
  run(d) { const F = [], s = rec(F), out = ['D']; let i = 0, j = 0;
    const chain = (lab, vals, ptr, done) => CH(lab, vals, vals.map((_, k) => k + 1 < vals.length ? k + 1 : -1), { cls: k => k < done ? 'pre' : '', ptrs: ptr !== null && ptr < vals.length ? [{ n: lab === 'list a' ? 'a' : 'b', i: ptr, c: lab === 'list a' ? 'p1' : 'p2' }] : [] });
    const show = () => [chain('list a', d.a, i, i), chain('list b', d.b, j, j), CH('merged (D = dummy head)', out, out.map((_, k) => k + 1 < out.length ? k + 1 : -1), { cls: k => k === 0 ? 'pre' : '', ptrs: [{ n: 'tail', i: out.length - 1, c: 'p3' }] })];
    s(2, 'A dummy node in front of the result means the first real node is attached like every other one: no special case for the head.', show(), []);
    while (i < d.a.length && j < d.b.length) { const ta = d.a[i] <= d.b[j]; const ask = { q: `a = ${d.a[i]}, b = ${d.b[j]}. Which node goes next?`, opts: ['a: it is smaller or equal', 'b: it is smaller'], ans: ta ? 0 : 1 };
      if (ta) { out.push(d.a[i]); i++; s(4, `${d.a[i - 1]} ≤ ${d.b[j]}: attach a’s node and advance a.`, show(), [], { ask }); } else { out.push(d.b[j]); j++; s(5, `${d.b[j - 1]} < ${d.a[i]}: attach b’s node and advance b.`, show(), [], { ask }); } }
    const rest = i < d.a.length ? d.a.slice(i) : d.b.slice(j); out.push(...rest); i = d.a.length; j = d.b.length; s(8, rest.length ? `One list is empty: attach the rest of the other in one step: ${rest.join(' → ')}.` : 'Both lists are used up.', show(), []);
    s(9, `Return dummy.next. O(m + n) time, O(1) extra space.`, show(), [], { end: true }); F.res = out.slice(1); return F; },
  check: d => F => JSON.stringify(F.res) === JSON.stringify(d.a.concat(d.b).sort((p, q) => p - q)) });
push({ topic: 'll', si: 2, id: 'nthend', name: 'Remove the n-th node from the end (gap pointers)', lc: 19,
  code: ['function removeNthFromEnd(head, n) {', '  const dummy = { next: head }; let fast = dummy, slow = dummy;', '  for (let i = 0; i <= n; i++) fast = fast.next;   // open a gap of n + 1', '  while (fast) { fast = fast.next; slow = slow.next; }', '  slow.next = slow.next.next;                       // slow is just before the target', '  return dummy.next;', '}'],
  presets: [{ a: [1, 2, 3, 4, 5], n: 2 }, { a: [1], n: 1 }, { a: [1, 2], n: 2 }], gen: () => { const a = R(2 + Math.floor(Math.random() * 5), 1, 9); return { a, n: 1 + Math.floor(Math.random() * a.length) }; },
  run(d) { const vals = ['D'].concat(d.a), F = [], s = rec(F), N = vals.length; let fast = 0, slow = 0; const nx = vals.map((_, k) => k + 1 < N ? k + 1 : -1);
    const show = () => [CH('list with a dummy head D', vals, nx.slice(), { ptrs: [{ n: 'slow', i: slow, c: 'p1' }].concat(fast < N ? [{ n: 'fast', i: fast, c: 'p2' }] : []) })];
    s(2, `Both pointers start at the dummy. If fast runs n + 1 = ${d.n + 1} nodes ahead, then when fast falls off the end, slow sits just before the n-th node from the end.`, show(), [['n', d.n]]);
    for (let k = 0; k <= d.n; k++) { fast++; s(3, `fast moves ahead: gap ${k + 1}.`, show(), [['gap', k + 1]]); }
    while (fast < N) { fast++; slow++; s(4, 'Move both together; the gap stays the same.', show(), []); }
    const removed = vals[slow + 1]; nx[slow] = nx[slow + 1]; s(5, `slow.next = slow.next.next: node ${removed} is unlinked. The dummy makes removing the head work the same way.`, [CH('list with a dummy head D', vals, nx, { cls: k => k === slow + 1 ? 'bad' : '', ptrs: [{ n: 'slow', i: slow, c: 'p1' }] })], [['removed', removed]], {});
    const out = []; let p = nx[0]; while (p !== -1) { out.push(vals[p]); p = nx[p]; } s(6, `Result: ${out.join(' → ') || 'empty'}. One pass, O(1) space.`, [CH('result', out.length ? out : ['∅'], out.length ? out.map((_, k) => k + 1 < out.length ? k + 1 : -1) : [-1])], [], { end: true }); F.res = out; return F; },
  check: d => F => { const ex = d.a.slice(); ex.splice(d.a.length - d.n, 1); return JSON.stringify(F.res) === JSON.stringify(ex); } });
// ---------- backtracking ----------
push({ topic: 'bt', si: 1, id: 'perm', name: 'Permutations (choose any unused)', lc: 46,
  code: ['function permute(a) {', '  const out = [], path = [], used = new Array(a.length).fill(false);', '  const go = () => {', '    if (path.length === a.length) { out.push([...path]); return; }', '    for (let i = 0; i < a.length; i++) {', '      if (used[i]) continue;', '      used[i] = true; path.push(a[i]);   // choose', '      go();                              // explore', '      path.pop(); used[i] = false;       // unchoose', '    }', '  };', '  go();', '  return out;', '}'],
  presets: [{ a: [1, 2, 3] }, { a: [5, 7] }], gen: () => ({ a: [...new Set(R(3, 1, 9))] }),
  run(d) { const a = d.a, F = [], s = rec(F), out = [], path = [], used = new Array(a.length).fill(false);
    const show = i => [A('a (violet = used in the current path)', a, { cls: k => k === i ? 'on' : used[k] ? 'sel' : '' }), L('path', path), L('results', out.map(x => `[${x.join(',')}]`))];
    s(2, `Each level of the recursion picks one unused value. n choices, then n − 1, …: n! = ${[1, 1, 2, 6, 24][a.length]} leaves.`, show(-1), []);
    const go = () => { if (path.length === a.length) { out.push([...path]); s(4, `Full length: record [${path.join(', ')}].`, show(-1), [['results', out.length]]); return; }
      for (let i = 0; i < a.length; i++) { if (used[i]) continue; used[i] = true; path.push(a[i]); s(7, `Choose ${a[i]} (depth ${path.length}).`, show(i), []); go(); path.pop(); used[i] = false; s(9, `Unchoose ${a[i]}: it is free again for the next branch.`, show(i), []); } };
    go(); s(13, `${out.length} permutations. O(n · n!).`, show(-1), [], { end: true }); F.res = out; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.permute(d.a)) });
push({ topic: 'bt', si: 3, id: 'subdup', name: 'Subsets II (skip duplicate siblings)', lc: 90,
  code: ['function subsetsWithDup(a) {', '  a.sort((x, y) => x - y); const out = [], path = [];', '  const go = start => {', '    out.push([...path]);                         // every node is a subset', '    for (let i = start; i < a.length; i++) {', '      if (i > start && a[i] === a[i - 1]) continue;   // same value, same branch', '      path.push(a[i]); go(i + 1); path.pop();', '    }', '  };', '  go(0);', '  return out;', '}'],
  presets: [{ a: [1, 2, 2] }, { a: [4, 4, 4, 1] }], gen: () => ({ a: R(4, 1, 3) }),
  run(d) { const a = d.a.slice().sort((x, y) => x - y), F = [], s = rec(F), out = [], path = [];
    const show = (i, st) => [A('a (sorted)', a, { cls: k => k === i ? 'on' : st !== undefined && k < st ? 'out' : '' }), L('path', path), L('subsets', out.map(x => `[${x.join(',')}]`))];
    s(2, 'Sort so equal values sit together. At one depth, taking the second copy of a value would rebuild exactly the branch the first copy already built, so skip it.', show(-1), []);
    const go = st => { out.push([...path]); s(4, `Record [${path.join(', ')}].`, show(-1, st), []);
      for (let i = st; i < a.length; i++) { if (i > st && a[i] === a[i - 1]) { s(6, `a[${i}] = ${a[i]} equals the previous sibling: skip. (i > start, not i > 0, so a value can still be used deeper.)`, show(i, st), []); continue; }
        path.push(a[i]); s(7, `Choose ${a[i]}.`, show(i, st), []); go(i + 1); path.pop(); } };
    go(0); s(11, `${out.length} unique subsets.`, show(-1), [], { end: true }); F.res = out; return F; },
  check: d => F => { const set = new Set(); const a = d.a.slice().sort((x, y) => x - y); for (let m = 0; m < 1 << a.length; m++) set.add(a.filter((_, i) => m >> i & 1).join(',')); return F.res.length === set.size && new Set(F.res.map(x => x.join(','))).size === set.size; } });
push({ topic: 'bt', si: 4, id: 'queens', name: 'N-Queens (constraint backtracking)', lc: 51,
  code: ['function solveNQueens(n) {', '  const cols = new Set(), d1 = new Set(), d2 = new Set(); let count = 0;', '  const place = r => {', '    if (r === n) { count++; return; }', '    for (let c = 0; c < n; c++) {', '      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;   // attacked', '      cols.add(c); d1.add(r - c); d2.add(r + c);', '      place(r + 1);', '      cols.delete(c); d1.delete(r - c); d2.delete(r + c);', '    }', '  };', '  place(0);', '  return count;', '}'],
  presets: [{ n: 4 }, { n: 5 }], gen: () => ({ n: 4 + Math.floor(Math.random() * 2) }),
  run(d) { const n = d.n, F = [], s = rec(F), cols = new Set(), d1 = new Set(), d2 = new Set(), qr = []; let count = 0;
    const show = (r, c, bad) => [G('board', Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ({ v: qr[i] === j ? '♛' : '', c: i === r && j === c ? (bad ? 'bad' : 'on') : qr[i] === j ? 'hit' : (cols.has(j) || d1.has(i - j) || d2.has(i + j)) && i >= qr.length ? 'out' : '' })))), L('solutions found', [String(count)])];
    s(2, 'One queen per row. Three sets (columns, and the two diagonals r − c and r + c) make each attack check O(1), and attacked squares are pruned before recursing.', show(-1, -1), [['n', n]]);
    const place = r => { if (r === n) { count++; s(4, `All ${n} queens placed: solution ${count}.`, show(-1, -1), [['solutions', count]]); return; }
      for (let c = 0; c < n; c++) { if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) { s(6, `(${r}, ${c}) is attacked: skip it.`, show(r, c, true), [['row', r]]); continue; }
        cols.add(c); d1.add(r - c); d2.add(r + c); qr[r] = c; s(7, `Place a queen at (${r}, ${c}).`, show(r, c), [['row', r]]); place(r + 1); cols.delete(c); d1.delete(r - c); d2.delete(r + c); qr.length = r; s(9, `Remove it and try the next column in row ${r}.`, show(r, c), [['row', r]]); } };
    place(0); s(13, `${count} solutions for n = ${n}.`, show(-1, -1), [['answer', count]], { end: true }); F.res = count; return F; },
  check: d => F => F.res === ({ 4: 2, 5: 10, 6: 4 })[d.n] });
// ---------- trees ----------
const randLv = (n) => { const a = [R(1, 1, 9)[0]]; for (let i = 1; i < n; i++) a.push(Math.random() < 0.2 ? null : R(1, 1, 9)[0]); return a; };
const bstLv = () => { const vals = [...new Set(R(8, 1, 30))]; let root = null; const ins = (n, v) => n ? (v < n.v ? (n.l = ins(n.l, v), n) : (n.r = ins(n.r, v), n)) : { v, l: null, r: null }; vals.forEach(v => root = ins(root, v)); const out = [], q = [root]; while (q.length) { const x = q.shift(); out.push(x ? x.v : null); if (x) q.push(x.l, x.r); } while (out[out.length - 1] === null) out.pop(); return out; };
push({ topic: 'tree', si: 3, id: 'lca', name: 'Lowest common ancestor (return-value contract)', lc: 236,
  code: ['function lowestCommonAncestor(root, p, q) {', '  if (!root || root === p || root === q) return root;', '  const L = lowestCommonAncestor(root.left, p, q);', '  const R = lowestCommonAncestor(root.right, p, q);', '  if (L && R) return root;     // p and q are on different sides', '  return L || R;               // pass up whichever side found something', '}'],
  presets: [{ lv: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 1, q: 9 }, { lv: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 1, q: 10 }], gen: () => { const lv = randLv(10), tr = buildTree(lv); const n = tr.nodes.length; return { lv, p: Math.floor(Math.random() * n), q: Math.floor(Math.random() * n) }; },
  run(d) { const tr = buildTree(d.lv), F = [], s = rec(F), ret = {}; const P = Math.min(d.p, tr.nodes.length - 1), Q = Math.min(d.q, tr.nodes.length - 1);
    const lab = i => ret[i] === undefined ? (i === P ? 'p' : i === Q ? 'q' : '') : ret[i] === -1 ? '→ null' : `→ ${tr.nodes[ret[i]].v}`;
    const show = cur => [TR('tree (label = what each call returns)', tr, i => i === cur ? 'on' : i === P || i === Q ? 'r2' : ret[i] !== undefined && ret[i] !== -1 ? 'sel' : '', lab)];
    s(1, `p = node ${tr.nodes[P].v}, q = node ${tr.nodes[Q].v} (orange). Contract: a call returns p or q if its subtree contains one of them, the LCA if it contains both, and null otherwise.`, show(-1), []);
    const go = i => { if (i < 0) return -1; if (i === P || i === Q) { ret[i] = i; s(2, `Node ${tr.nodes[i].v} is ${i === P ? 'p' : 'q'}: return it. Anything below cannot be a lower common ancestor that includes this node.`, show(i), []); return i; }
      const l = go(tr.nodes[i].l), r = go(tr.nodes[i].r); if (l >= 0 && r >= 0) { ret[i] = i; s(5, `Both sides found something: node ${tr.nodes[i].v} is the lowest common ancestor. Return it.`, show(i), []); return i; }
      ret[i] = l >= 0 ? l : r; s(6, ret[i] >= 0 ? `Only one side found something: pass ${tr.nodes[ret[i]].v} up.` : `Neither side found p or q: return null.`, show(i), []); return ret[i]; };
    const res = go(tr.root); s(6, `LCA = node ${tr.nodes[res].v}. Each node is visited once: O(n).`, show(res), [['answer', tr.nodes[res].v]], { end: true }); F.res = res; F.tr = tr; F.P = P; F.Q = Q; return F; },
  check: d => F => { const tr = F.tr, par = {}; tr.nodes.forEach((n, i) => { if (n.l >= 0) par[n.l] = i; if (n.r >= 0) par[n.r] = i; }); const anc = x => { const s = []; while (x !== undefined) { s.push(x); x = par[x]; } return s; }; const ap = anc(F.P), aq = new Set(anc(F.Q)); return F.res === ap.find(x => aq.has(x)); } });
push({ topic: 'tree', si: 4, id: 'kth', name: 'K-th smallest in a BST (iterative inorder)', lc: 230,
  code: ['function kthSmallest(root, k) {', '  const st = []; let cur = root;', '  while (cur || st.length) {', '    while (cur) { st.push(cur); cur = cur.left; }   // go as far left as possible', '    cur = st.pop();                                 // next value in sorted order', '    if (--k === 0) return cur.val;', '    cur = cur.right;', '  }', '}'],
  presets: [{ lv: [5, 3, 6, 2, 4, null, null, 1], k: 3 }, { lv: [3, 1, 4, null, 2], k: 1 }], gen: () => { const lv = bstLv(); return { lv, k: 1 + Math.floor(Math.random() * lv.filter(x => x !== null).length) }; },
  run(d) { const tr = buildTree(d.lv), F = [], s = rec(F), st = [], seen = []; let cur = tr.root, k = d.k;
    const show = c => [TR('BST', tr, i => i === c ? 'on' : seen.includes(i) ? 'pre' : st.includes(i) ? 'sel' : ''), L('stack (path of pending ancestors)', st.map(i => tr.nodes[i].v), 'stack'), L('visited in order', seen.map(i => tr.nodes[i].v))];
    s(2, 'An inorder traversal of a BST visits values in increasing order, so the k-th node visited is the k-th smallest. The explicit stack lets it stop early.', show(-1), [['k', d.k]]);
    while (cur >= 0 || st.length) { while (cur >= 0) { st.push(cur); s(4, `Push ${tr.nodes[cur].v} and go left.`, show(cur), [['k left', k]]); cur = tr.nodes[cur].l; }
      cur = st.pop(); seen.push(cur); k--; s(5, `Pop ${tr.nodes[cur].v}: the next value in sorted order (visit ${seen.length}).`, show(cur), [['k left', k]]);
      if (k === 0) { s(6, `That is the ${d.k}-th smallest: ${tr.nodes[cur].v}. O(h + k), without visiting the whole tree.`, show(cur), [['answer', tr.nodes[cur].v]], { end: true }); F.res = tr.nodes[cur].v; return F; } cur = tr.nodes[cur].r; s(7, 'Continue with its right subtree.', show(cur), []); } },
  check: d => F => F.res === d.lv.filter(x => x !== null).sort((p, q) => p - q)[d.k - 1] });
push({ topic: 'tree', si: 5, id: 'build', name: 'Construct a tree from preorder and inorder', lc: 105,
  code: ['function buildTree(pre, ino) {', '  const at = new Map(ino.map((v, i) => [v, i])); let p = 0;', '  const build = (lo, hi) => {                 // build from ino[lo..hi]', '    if (lo > hi) return null;', '    const root = { val: pre[p++] };           // preorder: the next value is the root', '    const m = at.get(root.val);               // inorder: left of m / right of m', '    root.left = build(lo, m - 1);', '    root.right = build(m + 1, hi);', '    return root;', '  };', '  return build(0, ino.length - 1);', '}'],
  presets: [{ pre: [3, 9, 20, 15, 7], ino: [9, 3, 15, 20, 7] }, { pre: [1, 2, 4, 5, 3, 6], ino: [4, 2, 5, 1, 3, 6] }], gen: () => { const vals = [...new Set(R(7, 1, 20))]; let root = null; const ins = (n, v) => n ? (Math.random() < 0.5 ? (n.l = ins(n.l, v), n) : (n.r = ins(n.r, v), n)) : { v, l: null, r: null }; vals.forEach(v => root = ins(root, v)); const pre = [], ino = []; const po = n => { if (!n) return; pre.push(n.v); po(n.l); po(n.r); }; const io = n => { if (!n) return; io(n.l); ino.push(n.v); io(n.r); }; po(root); io(root); return { pre, ino }; },
  run(d) { const at = new Map(d.ino.map((v, i) => [v, i])), F = [], s = rec(F), nodes = []; let p = 0, root = -1;
    const tree = () => { const t = { nodes: nodes.map(n => ({ v: n.v, l: n.l, r: n.r })), root }; let k = 0; const lay = (x, dep) => { if (x < 0) return; lay(t.nodes[x].l, dep + 1); t.nodes[x].x = k++; t.nodes[x].y = dep; lay(t.nodes[x].r, dep + 1); }; if (root >= 0) lay(root, 0); return t; };
    const show = (lo, hi, m) => [A('preorder (the next unused value is the next root)', d.pre, { cls: i => i < p ? 'pre' : i === p ? 'on' : '' }), A('inorder (violet = range being built)', d.ino, { cls: i => i === m ? 'hit' : i >= lo && i <= hi ? 'sel' : '' }), TR('tree so far', tree(), i => i === nodes.length - 1 ? 'on' : '')];
    s(2, 'Preorder lists each root before its subtrees; inorder places a root between its left and right subtrees. A map from value to inorder index makes each split O(1).', show(-1, -1), []);
    const build = (lo, hi, par, side) => { if (lo > hi) return -1; const v = d.pre[p], m = at.get(v); nodes.push({ v, l: -1, r: -1 }); const id = nodes.length - 1; if (root < 0) root = id; else nodes[par][side] = id; p++;
      s(6, `Root ${v}. In inorder it sits at ${m}: [${d.ino.slice(lo, m).join(', ')}] goes left, [${d.ino.slice(m + 1, hi + 1).join(', ')}] goes right.`, show(lo, hi, m), []);
      nodes[id].l = build(lo, m - 1, id, 'l'); nodes[id].r = build(m + 1, hi, id, 'r'); return id; };
    build(0, d.ino.length - 1); s(11, `Built ${nodes.length} nodes in O(n). Slicing arrays in each call instead of passing index ranges would make it O(n²).`, show(-1, -1), [], { end: true });
    const pre2 = [], ino2 = []; const po = x => { if (x < 0) return; pre2.push(nodes[x].v); po(nodes[x].l); po(nodes[x].r); }; const io = x => { if (x < 0) return; io(nodes[x].l); ino2.push(nodes[x].v); io(nodes[x].r); }; po(root); io(root); F.res = [pre2, ino2]; return F; },
  check: d => F => JSON.stringify(F.res) === JSON.stringify([d.pre, d.ino]) });
return NEW;

})();
const NEW3 = (() => {
const NEW = []; const push = x => NEW.push(x);
class H { constructor(c) { this.a = []; this.c = c; } get size() { return this.a.length; } peek() { return this.a[0]; } push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this.c(a[i], a[p]) >= 0) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } } pop() { const a = this.a, t = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { const x = 2 * i + 1, y = x + 1; let m = i; if (x < a.length && this.c(a[x], a[m]) < 0) m = x; if (y < a.length && this.c(a[y], a[m]) < 0) m = y; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return t; } sorted() { return this.a.slice().sort(this.c); } }
// ---------- heaps ----------
push({ topic: 'heap', si: 2, id: 'median', name: 'Median of a stream (two heaps)', lc: 295,
  code: ['addNum(x) {', '  this.lo.push(x);                     // max-heap: the smaller half', '  this.hi.push(this.lo.pop());         // move the largest of lo across', '  if (this.hi.size > this.lo.size) this.lo.push(this.hi.pop());   // keep lo ≥ hi', '}', 'findMedian() {', '  return this.lo.size > this.hi.size ? this.lo.peek()', '       : (this.lo.peek() + this.hi.peek()) / 2;', '}'],
  presets: [{ xs: [5, 15, 1, 3, 8, 7] }, { xs: [2, 3, 4] }], gen: () => ({ xs: R(7, 0, 20) }),
  run(d) { const lo = new H((a, b) => b - a), hi = new H((a, b) => a - b), F = [], s = rec(F), med = [];
    const show = i => [A('stream', d.xs, { cls: k => k === i ? 'on' : k < i ? 'pre' : '' }), L('lo: max-heap of the smaller half (top on the right)', lo.sorted().reverse(), 'stack'), L('hi: min-heap of the larger half (top on the left)', hi.sorted(), 'queue'), L('medians after each insert', med)];
    s(1, 'lo holds the smaller half with its maximum on top; hi holds the larger half with its minimum on top. Keep sizes equal or lo one larger: the median is then read from the tops.', show(-1), []);
    d.xs.forEach((x, i) => { lo.push(x); s(2, `Push ${x} into lo.`, show(i), []); const mv = lo.pop(); hi.push(mv); s(3, `Move lo’s maximum ${mv} into hi, so every value in lo stays ≤ every value in hi.`, show(i), []);
      if (hi.size > lo.size) { const b = hi.pop(); lo.push(b); s(4, `hi is now bigger: move its minimum ${b} back to lo.`, show(i), []); }
      const m = lo.size > hi.size ? lo.peek() : (lo.peek() + hi.peek()) / 2; med.push(m); s(7, `Median = ${m}.`, show(i), [['median', m]]); });
    s(8, 'O(log n) per insert, O(1) per median.', show(d.xs.length), [], { end: true }); F.res = med; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.medianStream(d.xs)) });
push({ topic: 'heap', si: 3, id: 'kmerge', name: 'Merge k sorted lists (k-way merge)', lc: 23,
  code: ['function mergeKLists(lists) {', '  const h = new MinHeap((a, b) => a.val - b.val), out = [];', '  for (const node of lists) if (node) h.push(node);   // one head per list', '  while (h.size) {', '    const n = h.pop();                                 // smallest head overall', '    out.push(n.val);', '    if (n.next) h.push(n.next);                        // its successor joins', '  }', '  return out;', '}'],
  presets: [{ ls: [[1, 4, 5], [1, 3, 4], [2, 6]] }, { ls: [[2, 9], [3, 5, 7], [1], [4, 8]] }], gen: () => ({ ls: Array.from({ length: 3 }, () => R(1 + Math.floor(Math.random() * 3), 0, 20).sort((p, q) => p - q)) }),
  run(d) { const h = new H((a, b) => a[0] - b[0] || a[1] - b[1]), F = [], s = rec(F), out = [], ptr = d.ls.map(() => 0);
    const show = () => [...d.ls.map((l, k) => A(`list ${k}`, l, { cls: i => i < ptr[k] ? 'pre' : i === ptr[k] ? 'on' : '' })), L('heap (value, list), smallest first', h.sorted().map(([v, k]) => `(${v}, list ${k})`)), L('merged', out)];
    s(2, `Only the current head of each list can be the next smallest value, so the heap holds at most k = ${d.ls.length} entries.`, show(), []);
    d.ls.forEach((l, k) => { if (l.length) h.push([l[0], k]); }); s(3, 'Push the head of every list.', show(), []);
    while (h.size) { const [v, k] = h.pop(); out.push(v); ptr[k]++; s(6, `Pop the smallest head ${v} from list ${k}.`, show(), []); if (ptr[k] < d.ls[k].length) { h.push([d.ls[k][ptr[k]], k]); s(7, `List ${k}’s next value ${d.ls[k][ptr[k]]} joins the heap.`, show(), []); } }
    s(9, `Merged ${out.length} values in O(N log k), against O(N log N) for concatenating and sorting.`, show(), [], { end: true }); F.res = out; return F; },
  check: d => F => JSON.stringify(F.res) === JSON.stringify(d.ls.flat().sort((p, q) => p - q)) });
push({ topic: 'heap', si: 4, id: 'stones', name: 'Last stone weight (greedy by priority)', lc: 1046,
  code: ['function lastStoneWeight(stones) {', '  const h = new MaxHeap(); stones.forEach(x => h.push(x));', '  while (h.size > 1) {', '    const y = h.pop(), x = h.pop();       // the two heaviest', '    if (y !== x) h.push(y - x);', '  }', '  return h.size ? h.peek() : 0;', '}'],
  presets: [{ st: [2, 7, 4, 1, 8, 1] }, { st: [1] }], gen: () => ({ st: R(6, 1, 12) }),
  run(d) { const h = new H((a, b) => b - a), F = [], s = rec(F); d.st.forEach(x => h.push(x));
    const show = () => [L('max-heap, heaviest first', h.sorted())];
    s(2, 'Each round needs the two heaviest stones: a max-heap gives them in O(log n) instead of sorting every round.', show(), []);
    while (h.size > 1) { const y = h.pop(), x = h.pop(); s(4, `Smash ${y} and ${x}.`, show(), [['y', y], ['x', x]]); if (y !== x) { h.push(y - x); s(5, `${y} − ${x} = ${y - x} goes back into the heap.`, show(), []); } else s(5, 'Equal weights: both are destroyed.', show(), []); }
    const res = h.size ? h.peek() : 0; s(7, `Result ${res}. O(n log n).`, show(), [['answer', res]], { end: true }); F.res = res; return F; },
  check: d => F => { let a = d.st.slice(); while (a.length > 1) { a.sort((p, q) => q - p); const [y, x] = a.splice(0, 2); if (y !== x) a.push(y - x); } return F.res === (a[0] || 0); } });
// ---------- graphs ----------
const circ = n => Array.from({ length: n }, (_, i) => ({ x: 0.5 + 0.38 * Math.cos(2 * Math.PI * i / n - Math.PI / 2), y: 0.5 + 0.38 * Math.sin(2 * Math.PI * i / n - Math.PI / 2) }));
push({ topic: 'graph', si: 5, id: 'bipart', name: 'Is graph bipartite? (two-colouring with BFS)', lc: 785,
  code: ['function isBipartite(adj) {', '  const color = new Array(adj.length).fill(-1);', '  for (let s = 0; s < adj.length; s++) {', '    if (color[s] !== -1) continue; color[s] = 0;       // a new component', '    const q = [s]; let head = 0;', '    while (head < q.length) {', '      const u = q[head++];', '      for (const v of adj[u]) {', '        if (color[v] === -1) { color[v] = 1 - color[u]; q.push(v); }', '        else if (color[v] === color[u]) return false;   // an odd cycle', '      }', '    }', '  }', '  return true;', '}'],
  presets: [{ n: 6, e: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5]] }, { n: 5, e: [[0, 1], [1, 2], [2, 0], [3, 4]] }], gen: () => { const n = 6, e = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < 0.3) e.push([i, j]); return { n, e }; },
  run(d) { const adj = Array.from({ length: d.n }, () => []); d.e.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); }); const color = new Array(d.n).fill(-1), pos = circ(d.n), F = [], s = rec(F);
    const show = (u, bad) => [GR('graph (violet = colour A, orange = colour B)', pos.map((p, i) => ({ id: i, v: i, x: p.x, y: p.y, c: i === u ? 'on' : color[i] === 0 ? 'sel' : color[i] === 1 ? 'r2' : '', lab: color[i] === -1 ? '' : color[i] ? 'B' : 'A' })), d.e.map(([a, b]) => ({ a, b, c: bad && ((bad[0] === a && bad[1] === b) || (bad[0] === b && bad[1] === a)) ? 'bad' : '' })))];
    s(2, 'A graph is bipartite when its nodes can be split into two colours with every edge joining different colours. BFS colours each neighbour the opposite colour; a clash means an odd cycle.', show(-1), []);
    for (let st = 0; st < d.n; st++) { if (color[st] !== -1) continue; color[st] = 0; s(4, `Node ${st} starts a new component: colour A.`, show(st), []); const q = [st]; let head = 0;
      while (head < q.length) { const u = q[head++]; for (const v of adj[u]) { if (color[v] === -1) { color[v] = 1 - color[u]; q.push(v); s(9, `${v} gets the opposite colour of ${u}: ${color[v] ? 'B' : 'A'}.`, show(u), []); }
          else if (color[v] === color[u]) { s(10, `${u} and ${v} have the same colour and share an edge: not bipartite.`, show(u, [u, v]), [['answer', false]], { end: true }); F.res = false; return F; } } } }
    s(14, 'Every edge joins different colours: bipartite. O(V + E).', show(-1), [['answer', true]], { end: true }); F.res = true; return F; },
  check: d => F => { const n = d.n; for (let m = 0; m < 1 << n; m++) if (d.e.every(([a, b]) => ((m >> a) & 1) !== ((m >> b) & 1))) return F.res === true; return F.res === false; } });
// ---------- greedy ----------
push({ topic: 'greedy', si: 2, id: 'cookies', name: 'Assign cookies (exchange argument)', lc: 455,
  code: ['function findContentChildren(g, s) {', '  g.sort((a, b) => a - b); s.sort((a, b) => a - b);', '  let i = 0;                                   // next child to satisfy', '  for (const size of s)', '    if (i < g.length && size >= g[i]) i++;     // the smallest cookie that works', '  return i;', '}'],
  presets: [{ g: [1, 2, 3], s: [1, 1] }, { g: [1, 2, 7, 4], s: [1, 5, 3, 2, 3] }], gen: () => ({ g: R(5, 1, 8), s: R(5, 1, 8) }),
  run(d) { const g = d.g.slice().sort((a, b) => a - b), c = d.s.slice().sort((a, b) => a - b), F = [], s = rec(F); let i = 0;
    const show = j => [A('greed (sorted)', g, { cls: k => k < i ? 'hit' : k === i ? 'on' : '' }), A('cookie sizes (sorted)', c, { cls: k => k === j ? 'on' : k < j ? 'pre' : '' })];
    s(2, 'Give each child the smallest cookie that satisfies them. Exchange argument: in any optimal assignment, swapping in a smaller sufficient cookie keeps every child satisfied and leaves bigger cookies free.', show(-1), []);
    c.forEach((size, j) => { const ok = i < g.length && size >= g[i]; if (ok) { i++; s(5, `Cookie ${size} satisfies the least greedy child left (greed ${g[i - 1]}).`, show(j), [['satisfied', i]]); } else s(5, i < g.length ? `Cookie ${size} is too small for greed ${g[i]}, and every other child is greedier: skip it.` : 'Every child is satisfied.', show(j), [['satisfied', i]]); });
    s(6, `${i} child(ren) satisfied. O(n log n) for the sorts.`, show(c.length), [['answer', i]], { end: true }); F.res = i; return F; },
  check: d => F => { const g = d.g.slice().sort((a, b) => a - b), c = d.s.slice().sort((a, b) => a - b); let best = 0; const used = new Array(c.length).fill(false); const go = (k, cnt) => { if (k === g.length) { best = Math.max(best, cnt); return; } go(k + 1, cnt); for (let j = 0; j < c.length; j++) if (!used[j] && c[j] >= g[k]) { used[j] = true; go(k + 1, cnt + 1); used[j] = false; } }; go(0, 0); return F.res === best; } });
push({ topic: 'greedy', si: 3, id: 'candy', name: 'Candy (two passes)', lc: 135,
  code: ['function candy(r) {', '  const c = new Array(r.length).fill(1);', '  for (let i = 1; i < r.length; i++)              // left neighbour rule', '    if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;', '  for (let i = r.length - 2; i >= 0; i--)         // right neighbour rule', '    if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);', '  return c.reduce((a, b) => a + b, 0);', '}'],
  presets: [{ r: [1, 0, 2] }, { r: [1, 3, 4, 5, 2] }, { r: [1, 2, 87, 87, 87, 2, 1] }], gen: () => ({ r: R(7, 0, 5) }),
  run(d) { const r = d.r, c = new Array(r.length).fill(1), F = [], s = rec(F);
    const show = i => [A('ratings', r, { cls: k => k === i ? 'on' : '' }), A('candies', c, { cls: k => k === i ? 'on' : '' })];
    s(2, 'Two constraints: a higher rating than the left neighbour, and than the right one. Satisfy each in its own pass, keeping the larger requirement.', show(-1), []);
    for (let i = 1; i < r.length; i++) if (r[i] > r[i - 1]) { c[i] = c[i - 1] + 1; s(4, `${r[i]} > ${r[i - 1]}: child ${i} needs one more than the left: ${c[i]}.`, show(i), []); }
    for (let i = r.length - 2; i >= 0; i--) if (r[i] > r[i + 1]) { const old = c[i]; c[i] = Math.max(c[i], c[i + 1] + 1); s(6, `${r[i]} > ${r[i + 1]}: child ${i} needs more than the right: max(${old}, ${c[i + 1] + 1}) = ${c[i]}.`, show(i), []); }
    const res = c.reduce((a, b) => a + b, 0); s(7, `Total ${res}. Two O(n) passes.`, show(-1), [['answer', res]], { end: true }); F.res = res; return F; },
  check: d => F => { const n = d.r.length, c = new Array(n).fill(1); let ch = true; while (ch) { ch = false; for (let i = 0; i < n; i++) { if (i > 0 && d.r[i] > d.r[i - 1] && c[i] <= c[i - 1]) { c[i] = c[i - 1] + 1; ch = true; } if (i < n - 1 && d.r[i] > d.r[i + 1] && c[i] <= c[i + 1]) { c[i] = c[i + 1] + 1; ch = true; } } } return F.res === c.reduce((a, b) => a + b, 0); } });
// ---------- dp ----------
push({ topic: 'dp', si: 3, id: 'lis', name: 'Longest increasing subsequence (tails + binary search)', lc: 300,
  code: ['function lengthOfLIS(a) {', '  const tails = [];                    // tails[k] = smallest tail of an increasing run of length k + 1', '  for (const x of a) {', '    let lo = 0, hi = tails.length;', '    while (lo < hi) { const m = (lo + hi) >> 1; if (tails[m] < x) lo = m + 1; else hi = m; }', '    tails[lo] = x;                     // extend, or lower an existing tail', '  }', '  return tails.length;', '}'],
  presets: [{ a: [10, 9, 2, 5, 3, 7, 101, 18] }, { a: [0, 1, 0, 3, 2, 3] }], gen: () => ({ a: R(9, 0, 20) }),
  run(d) { const a = d.a, tails = [], F = [], s = rec(F);
    const show = (i, pos) => [A('a', a, { cls: k => k === i ? 'on' : k < i ? 'pre' : '' }), A('tails', tails.length ? tails : ['·'], { cls: k => k === pos ? 'hit' : '' })];
    s(2, 'tails[k] is the smallest possible last value of an increasing subsequence of length k + 1. A smaller tail is always better, because more values can extend it. tails stays sorted, so binary search finds where each value goes.', show(-1), []);
    a.forEach((x, i) => { let lo = 0, hi = tails.length; while (lo < hi) { const m = (lo + hi) >> 1; if (tails[m] < x) lo = m + 1; else hi = m; } const ext = lo === tails.length; tails[lo] = x;
      s(6, ext ? `${x} is larger than every tail: it extends the longest run to length ${tails.length}.` : `${x} replaces tails[${lo}]: a run of length ${lo + 1} can now end with the smaller value ${x}.`, show(i, lo), [['length', tails.length]]); });
    s(8, `LIS length = ${tails.length}. O(n log n). tails itself is not necessarily a real subsequence; only its length is.`, show(a.length), [['answer', tails.length]], { end: true }); F.res = tails.length; return F; },
  check: (d, F, T) => F.res === T.lis(d.a) });
push({ topic: 'dp', si: 5, id: 'minpath', name: 'Minimum path sum (grid DP)', lc: 64,
  code: ['function minPathSum(g) {', '  const R = g.length, C = g[0].length, dp = [];', '  for (let i = 0; i < R; i++) {', '    dp.push([]);', '    for (let j = 0; j < C; j++) {', '      const up = i ? dp[i - 1][j] : Infinity, left = j ? dp[i][j - 1] : Infinity;', '      dp[i][j] = g[i][j] + (i || j ? Math.min(up, left) : 0);   // you arrive from above or the left', '    }', '  }', '  return dp[R - 1][C - 1];', '}'],
  presets: [{ g: [[1, 3, 1], [1, 5, 1], [4, 2, 1]] }, { g: [[1, 2, 3], [4, 5, 6]] }], gen: () => ({ g: Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => R(4, 0, 9)) }),
  run(d) { const g = d.g, Rn = g.length, Cn = g[0].length, dp = g.map(r => r.map(() => '')), F = [], s = rec(F);
    const show = (ci, cj, src) => [G('grid costs', g.map((row, i) => row.map((v, j) => ({ v, c: i === ci && j === cj ? 'on' : '' })))), G('dp[i][j] = cheapest cost to reach (i, j)', dp.map((row, i) => row.map((v, j) => ({ v, c: i === ci && j === cj ? 'on' : src && src.some(([a, b]) => a === i && b === j) ? 'sel' : '' }))))];
    s(2, 'You can only move right or down, so a cell is reached from above or from the left. Its cheapest cost is its own cost plus the cheaper of those two.', show(-1, -1), []);
    for (let i = 0; i < Rn; i++) for (let j = 0; j < Cn; j++) { const up = i ? dp[i - 1][j] : Infinity, left = j ? dp[i][j - 1] : Infinity; dp[i][j] = g[i][j] + (i || j ? Math.min(up, left) : 0);
      s(7, i || j ? `dp[${i}][${j}] = ${g[i][j]} + min(above ${up === Infinity ? '–' : up}, left ${left === Infinity ? '–' : left}) = ${dp[i][j]}.` : `The start costs ${g[0][0]}.`, show(i, j, [[i - 1, j], [i, j - 1]]), [['i', i], ['j', j]]); }
    s(10, `Cheapest path = ${dp[Rn - 1][Cn - 1]}. O(rows × cols); one row of dp is enough for O(cols) space.`, show(Rn - 1, Cn - 1), [['answer', dp[Rn - 1][Cn - 1]]], { end: true }); F.res = dp[Rn - 1][Cn - 1]; return F; },
  check: d => F => { const go = (i, j) => i === d.g.length - 1 && j === d.g[0].length - 1 ? d.g[i][j] : d.g[i][j] + Math.min(i + 1 < d.g.length ? go(i + 1, j) : Infinity, j + 1 < d.g[0].length ? go(i, j + 1) : Infinity); return F.res === go(0, 0); } });
push({ topic: 'dp', si: 6, id: 'cooldown', name: 'Stock with cooldown (state machine DP)', lc: 309,
  code: ['function maxProfit(p) {', '  let hold = -Infinity, sold = 0, rest = 0;   // best profit in each state', '  for (const x of p) {', '    const h = Math.max(hold, rest - x);        // keep holding, or buy after resting', '    const s = hold + x;                        // sell today', '    const r = Math.max(rest, sold);            // rest; a sale forces one rest day', '    [hold, sold, rest] = [h, s, r];', '  }', '  return Math.max(sold, rest);', '}'],
  presets: [{ p: [1, 2, 3, 0, 2] }, { p: [1] }, { p: [6, 1, 3, 2, 4, 7] }], gen: () => ({ p: R(7, 0, 9) }),
  run(d) { const p = d.p, F = [], s = rec(F), H = [], S = [], Rr = []; let hold = -Infinity, sold = 0, rest = 0; const fm = v => v === -Infinity ? '−∞' : v;
    const show = i => [A('prices', p, { cls: k => k === i ? 'on' : '' }), G('best profit by state at the end of each day', [H, S, Rr].map(r => r.map((v, k) => ({ v: fm(v), c: k === i ? 'on' : '' }))), { rh: ['hold', 'sold', 'rest'], ch: p.map((_, k) => `day ${k}`) })];
    s(2, 'Each day you are in one of three states: holding a share, having just sold (so tomorrow must be a rest day), or resting with no share. Each state’s best profit comes from yesterday’s states.', show(-1), []);
    p.forEach((x, i) => { const h = Math.max(hold, rest - x), sv = hold + x, r = Math.max(rest, sold); [hold, sold, rest] = [h, sv, r]; H.push(h); S.push(sv); Rr.push(r);
      s(7, `Day ${i} (price ${x}): hold = max(keep ${fm(H[i - 1] ?? -Infinity)}, buy after rest) = ${fm(h)}; sold = hold + ${x} = ${fm(sv)}; rest = ${r}.`, show(i), [['hold', fm(hold)], ['sold', fm(sold)], ['rest', rest]]); });
    const res = Math.max(sold, rest); s(9, `Answer ${res}. O(n) time, O(1) space: the whole table is three numbers.`, show(-1), [['answer', res]], { end: true }); F.res = res; return F; },
  check: d => F => { const memo = new Map(); const go = (i, st) => { if (i >= d.p.length) return 0; const k = i * 3 + st; if (memo.has(k)) return memo.get(k); let v; if (st === 0) v = Math.max(go(i + 1, 0), go(i + 1, 1) - d.p[i]); else v = Math.max(go(i + 1, 1), go(i + 2, 0) + d.p[i]); memo.set(k, v); return v; }; return F.res === go(0, 0); } });
// ---------- tries ----------
function trieShow(nodes, path, bad, label) { const nn = nodes.map(x => ({ v: x.ch, kids: Object.keys(x.kids).sort().map(c => x.kids[c]) })); let k = 0; const pos = []; const lay = (i, dep) => { const ks = nn[i].kids; if (!ks.length) { pos[i] = { x: k++, y: dep }; return; } ks.forEach(c => lay(c, dep + 1)); pos[i] = { x: (pos[ks[0]].x + pos[ks[ks.length - 1]].x) / 2, y: dep }; }; lay(0, 0);
  return { t: 'tree', label, nodes: nn.map((x, i) => ({ id: i, v: x.v, x: pos[i].x, y: pos[i].y, c: path && path.includes(i) ? (bad ? 'bad' : 'on') : nodes[i].end ? 'hit' : '', lab: '' })), edges: nn.flatMap((x, i) => x.kids.map(c => [i, c])) }; }
push({ topic: 'trie', si: 2, id: 'suggest', name: 'Search suggestions (prefix collection)', lc: 1268,
  code: ['function suggestedProducts(products, word) {', '  const root = buildTrie(products), out = []; let node = root;', '  for (const c of word) {', '    node = node && node[c];                   // walk one level per typed letter', '    out.push(node ? firstThree(node) : []);   // DFS in letter order, stop at 3', '  }', '  return out;', '}'],
  presets: [{ p: ['mobile', 'mouse', 'moneypot', 'monitor', 'mousepad'], w: 'mouse' }, { p: ['bags', 'baggage', 'banner', 'box', 'cloths'], w: 'bags' }], gen: () => ({ p: Array.from({ length: 5 }, () => R(2 + Math.floor(Math.random() * 3), 0, 2).map(x => 'abc'[x]).join('')), w: R(3, 0, 2).map(x => 'abc'[x]).join('') }),
  run(d) { const nodes = [{ ch: '·', kids: {}, end: false, word: null }], F = [], s = rec(F), out = [];
    for (const w of d.p) { let c = 0; for (const ch of w) { if (!nodes[c].kids[ch]) { nodes.push({ ch, kids: {}, end: false }); nodes[c].kids[ch] = nodes.length - 1; } c = nodes[c].kids[ch]; } nodes[c].end = true; nodes[c].word = w; }
    const collect = i => { const res = []; const dfs = x => { if (res.length === 3) return; if (nodes[x].end) res.push(nodes[x].word); for (const ch of Object.keys(nodes[x].kids).sort()) { if (res.length === 3) return; dfs(nodes[x].kids[ch]); } }; dfs(i); return res; };
    const show = (path, bad) => [trieShow(nodes, path, bad, 'trie of products (green = end of a word)'), L('suggestions per prefix', out.map((x, i) => `"${d.w.slice(0, i + 1)}": ${x.join(', ') || '—'}`))];
    s(2, 'Build a trie of all products. As each letter is typed, walk one level down; the suggestions are the first three words below that node in alphabetical order.', show([0]), []);
    let cur = 0; const path = [0]; for (let i = 0; i < d.w.length; i++) { cur = cur >= 0 && nodes[cur].kids[d.w[i]] !== undefined ? nodes[cur].kids[d.w[i]] : -1; if (cur >= 0) path.push(cur);
      out.push(cur >= 0 ? collect(cur) : []); s(5, cur >= 0 ? `Typed "${d.w.slice(0, i + 1)}": collect up to 3 words below this node.` : `No product starts with "${d.w.slice(0, i + 1)}": no suggestions from here on.`, show(path.slice(), cur < 0), [['prefix', d.w.slice(0, i + 1)]]); }
    s(7, 'O(total characters) to build; each query walks one level and collects at most three words.', show(), [], { end: true }); F.res = out; return F; },
  check: d => F => { const ps = d.p.slice().sort(); return JSON.stringify(F.res) === JSON.stringify(d.w.split('').map((_, i) => [...new Set(ps.filter(x => x.startsWith(d.w.slice(0, i + 1))))].slice(0, 3))); } });
push({ topic: 'trie', si: 1, id: 'wsearch2', name: 'Word search II (trie plus DFS)', lc: 212,
  code: ['function findWords(board, words) {', '  const root = buildTrie(words), out = [];', '  const dfs = (i, j, node) => {', '    const c = board[i]?.[j], next = node[c];', '    if (!next) return;                          // no word has this prefix: prune', '    if (next.word) { out.push(next.word); next.word = null; }   // found, report once', '    board[i][j] = "#";                          // mark visited', '    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) dfs(a, b, next);', '    board[i][j] = c;                            // restore', '  };', '  for (let i = 0; i < board.length; i++) for (let j = 0; j < board[0].length; j++) dfs(i, j, root);', '  return out;', '}'],
  presets: [{ b: ['oaan', 'etae', 'ihkr'], w: ['oath', 'pea', 'eat', 'rain'] }, { b: ['abc', 'aed', 'afg'], w: ['abcdefg', 'gfedcbaaa', 'eaabcdgfa', 'befa'] }], gen: () => ({ b: Array.from({ length: 3 }, () => R(3, 0, 2).map(x => 'abc'[x]).join('')), w: Array.from({ length: 4 }, () => R(2 + Math.floor(Math.random() * 2), 0, 2).map(x => 'abc'[x]).join('')) }),
  run(d) { const bd = d.b.map(r => r.split('')), Rn = bd.length, Cn = bd[0].length, nodes = [{ ch: '·', kids: {}, end: false, word: null }], F = [], s = rec(F), out = [];
    for (const w of d.w) { let c = 0; for (const ch of w) { if (!nodes[c].kids[ch]) { nodes.push({ ch, kids: {}, end: false, word: null }); nodes[c].kids[ch] = nodes.length - 1; } c = nodes[c].kids[ch]; } nodes[c].end = true; nodes[c].word = w; }
    const path = [], tpath = [0];
    const show = () => [G('board (violet = current path)', bd.map((row, i) => row.map((v, j) => ({ v, c: path.some(([a, b]) => a === i && b === j) ? (path[path.length - 1][0] === i && path[path.length - 1][1] === j ? 'on' : 'sel') : '' })))), trieShow(nodes, tpath.slice(), false, 'trie of words'), L('found', out)];
    s(2, 'Searching each word separately repeats work for shared prefixes. Walk the board and the trie together instead: a path is abandoned the moment no word starts with it.', show(), []);
    let steps = 0;
    const dfs = (i, j, node) => { if (i < 0 || j < 0 || i >= Rn || j >= Cn) return; const c = bd[i][j]; const nx = c === '#' ? undefined : nodes[node].kids[c]; if (nx === undefined) return; steps++;
      path.push([i, j]); tpath.push(nx); bd[i][j] = '#';
      if (nodes[nx].word) { out.push(nodes[nx].word); s(6, `The path spells "${nodes[nx].word}": a word. Report it and clear it so it is not reported twice.`, show(), [['found', out.length]]); nodes[nx].word = null; }
      else s(7, `“${tpath.slice(1).map(k => nodes[k].ch).join('')}” is a prefix of some word: keep going.`, show(), []);
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) dfs(a, b, nx);
      bd[i][j] = c; path.pop(); tpath.pop(); };
    for (let i = 0; i < Rn; i++) for (let j = 0; j < Cn; j++) dfs(i, j, 0);
    s(12, `Found ${out.length} word(s). Each cell starts a DFS only along paths that are prefixes of a word.`, show(), [['answer', out.length]], { end: true }); F.res = out; return F; },
  check: d => F => { const Rn = d.b.length, Cn = d.b[0].length; const has = w => { const vis = new Set(); const go = (i, j, k) => { if (k === w.length) return true; if (i < 0 || j < 0 || i >= Rn || j >= Cn || vis.has(i * Cn + j) || d.b[i][j] !== w[k]) return false; vis.add(i * Cn + j); const r = go(i + 1, j, k + 1) || go(i - 1, j, k + 1) || go(i, j + 1, k + 1) || go(i, j - 1, k + 1); vis.delete(i * Cn + j); return r; }; for (let i = 0; i < Rn; i++) for (let j = 0; j < Cn; j++) if (go(i, j, 0)) return true; return false; }; const ex = [...new Set(d.w)].filter(has).sort(); return JSON.stringify(F.res.slice().sort()) === JSON.stringify(ex); } });
// ---------- bits and math ----------
const bits = (x, w = 5) => (x >>> 0).toString(2).padStart(w, '0').slice(-w).split('');
push({ topic: 'math', si: 2, id: 'cbits', name: 'Counting bits (bit DP)', lc: 338,
  code: ['function countBits(n) {', '  const r = [0];', '  for (let i = 1; i <= n; i++)', '    r.push(r[i >> 1] + (i & 1));   // i without its last bit, plus that bit', '  return r;', '}'],
  presets: [{ n: 8 }, { n: 5 }], gen: () => ({ n: R(1, 2, 15)[0] }),
  run(d) { const r = [0], F = [], s = rec(F);
    const show = i => [G('i in binary', Array.from({ length: d.n + 1 }, (_, k) => bits(k).map(v => ({ v, c: k === i ? 'on' : k === i >> 1 && i > 0 ? 'sel' : '' }))), { rh: Array.from({ length: d.n + 1 }, (_, k) => `${k}`), ch: ['16', '8', '4', '2', '1'] }), A('r[i] = number of 1 bits', r, { cls: k => k === i ? 'on' : k === i >> 1 && i > 0 ? 'sel' : '' })];
    s(2, 'i >> 1 is i with its last bit removed, and it is smaller than i, so its answer is already known. Add the last bit (i & 1).', show(0), []);
    for (let i = 1; i <= d.n; i++) { r.push(r[i >> 1] + (i & 1)); s(4, `r[${i}] = r[${i >> 1}] + (${i} & 1) = ${r[i >> 1]} + ${i & 1} = ${r[i]}.`, show(i), [['i', i]]); }
    s(5, 'O(n) total, O(1) per number.', show(-1), [], { end: true }); F.res = r; return F; },
  check: (d, F, T) => JSON.stringify(F.res) === JSON.stringify(T.countBits(d.n)) });
push({ topic: 'math', si: 3, id: 'fpow', name: 'Pow(x, n) by fast exponentiation', lc: 50,
  code: ['function myPow(x, n) {', '  if (n < 0) { x = 1 / x; n = -n; }', '  let result = 1;', '  while (n > 0) {', '    if (n & 1) result *= x;     // this bit of n is set: include the current power', '    x *= x;                     // x, x², x⁴, x⁸, …', '    n = Math.floor(n / 2);', '  }', '  return result;', '}'],
  presets: [{ x: 2, n: 10 }, { x: 3, n: 13 }, { x: 2, n: -3 }], gen: () => ({ x: R(1, 2, 3)[0], n: R(1, -6, 20)[0] }),
  run(d) { let x = d.x, n = d.n, result = 1; const F = [], s = rec(F), rows = [];
    const show = () => [G('bits of n, lowest first', [bits(Math.abs(d.n), 6).reverse().map((v, k) => ({ v, c: k < rows.length ? (v === '1' ? 'hit' : 'pre') : '' }))], { ch: Array.from({ length: 6 }, (_, k) => `2^${k}`) }), L('steps', rows)];
    s(2, n < 0 ? `n is negative: compute (1/${d.x})^${-n} instead.` : `Write n = ${d.n} in binary. x^n is the product of x^(2^k) for every set bit k.`, show(), []); if (n < 0) { x = 1 / x; n = -n; }
    s(3, 'Square the base and halve n each step: O(log n) multiplications instead of n.', show(), [['result', result]]);
    while (n > 0) { const take = n & 1; if (take) result *= x; rows.push(`bit ${take}: ${take ? `result ×= ${+x.toFixed(6)} → ${+result.toFixed(6)}` : 'skip'}`); s(5, take ? `This bit is 1: multiply result by the current power ${+x.toFixed(6)}.` : 'This bit is 0: skip.', show(), [['result', +result.toFixed(6)], ['n', n]]); x *= x; n = Math.floor(n / 2); s(6, `Square the base and halve n (n = ${n}).`, show(), [['n', n]]); }
    s(9, `${d.x}^${d.n} = ${+result.toFixed(6)}. O(log n).`, show(), [['answer', +result.toFixed(6)]], { end: true }); F.res = result; return F; },
  check: d => F => Math.abs(F.res - Math.pow(d.x, d.n)) < 1e-9 * Math.max(1, Math.abs(Math.pow(d.x, d.n))) });
push({ topic: 'math', si: 4, id: 'gcd', name: 'Euclid’s algorithm for the GCD', lc: 1979,
  code: ['function findGCD(nums) {', '  let a = Math.min(...nums), b = Math.max(...nums);', '  while (b !== 0) [a, b] = [b, a % b];   // gcd(a, b) = gcd(b, a mod b)', '  return a;', '}'],
  presets: [{ a: [2, 5, 6, 9, 10] }, { a: [12, 48, 36] }, { a: [252, 105] }], gen: () => ({ a: R(4, 1, 300) }),
  run(d) { let a = Math.min(...d.a), b = Math.max(...d.a); const F = [], s = rec(F), rows = [];
    const show = () => [A('nums', d.a), L('steps (a, b)', rows)];
    s(2, `The GCD of the array is the GCD of its smallest and largest values: gcd(${a}, ${b}).`, show(), []);
    while (b !== 0) { rows.push(`(${a}, ${b}) → (${b}, ${a % b})`); [a, b] = [b, a % b]; s(3, `Any common divisor of a and b also divides a mod b, so gcd(a, b) = gcd(b, a mod b). Now (${a}, ${b}).`, show(), [['a', a], ['b', b]]); }
    s(4, `b = 0: the GCD is ${a}. O(log min(a, b)) steps.`, show(), [['answer', a]], { end: true }); F.res = a; return F; },
  check: (d, F, T) => F.res === T.gcd(Math.min(...d.a), Math.max(...d.a)) });
return NEW;

})();
const XALG = ALG.concat(NEW1, NEW2, NEW3);

// ---------------------------------------------------------------------------
// Listing fixes. Some older animations showed code that could not run as written:
// a line in plain words, or a helper that was never shown. Each fix below replaces
// such a line in place (so frame line numbers stay the same) and adds the helpers
// AFTER the last line. tools/check.js runs every listing named here on its presets.
// ---------------------------------------------------------------------------
const LISTING = {};   // id -> how to call the shown code: (fn, d) => answer
(() => {
  const fix = (id, lines, tail, call) => { const a = XALG.find(x => x.id === id); Object.entries(lines).forEach(([n, s]) => { a.code[n - 1] = s; }); a.code.push(...tail); LISTING[id] = call; };
  const HEAP = '// Heap is the class from the Heaps topic, card “Write the heap”. new Heap(cmp) keeps the smallest by cmp on top.';
  const NB = ['function neighbours(g, x, y) {              // the up, down, left and right cells that are inside the grid', '  return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < g.length && b < g[0].length);', '}'];
  const TRIE = ['function buildTrie(words) {                   // one object per node; node.word marks the end of a word', '  const root = {};', '  for (const w of words) { let n = root; for (const c of w) n = n[c] || (n[c] = {}); n.word = w; }', '  return root;', '}'];
  fix('minwin', {}, ['function countChars(t) {                      // how many of each letter are needed', '  const m = new Map(); for (const c of t) m.set(c, (m.get(c) || 0) + 1); return m;', '}'], (f, d) => f(d.s, d.t));
  fix('koko', { 5: '    if (hoursAt(piles, mid) <= h) hi = mid;   // fast enough: try slower' }, ['function hoursAt(piles, speed) {               // hours needed at this speed', '  let hours = 0; for (const p of piles) hours += Math.ceil(p / speed); return hours;', '}'], (f, d) => f(d.p, d.h));
  fix('heapk', { 2: '  const h = new Heap((a, b) => a - b);   // min-heap' }, [HEAP], (f, d) => f(d.a, d.k));
  fix('stones', { 2: '  const h = new Heap((a, b) => b - a); stones.forEach(x => h.push(x));   // max-heap' }, [HEAP], (f, d) => f(d.st));
  fix('kmerge', { 2: '  const h = new Heap((a, b) => a.val - b.val), out = [];' }, [HEAP], (f, d) => f(d.ls.map(l => { let head = null; for (let i = l.length - 1; i >= 0; i--) head = { val: l[i], next: head }; return head; })));
  fix('dijk', { 3: '  const adj = buildAdj(n, edges), h = new Heap((a, b) => a[0] - b[0]); h.push([0, src]);' }, ['function buildAdj(n, edges) {                  // undirected: each edge [u, v, w] goes both ways', '  const adj = Array.from({ length: n }, () => []);', '  for (const [u, v, w] of edges) { adj[u].push([v, w]); adj[v].push([u, w]); }', '  return adj;', '}', HEAP], (f, d) => f(d.n, d.e, d.s === undefined ? 0 : d.s));
  fix('islands', { 2: '  let count = 0; const seen = g.map(row => Array.from(row, () => false));', 9: '      for (const [a, b] of neighbours(g, x, y))' }, NB, (f, d) => f(d.g));
  fix('rot', { 2: '  let q = cells(g, 2), fresh = cells(g, 1).length, minutes = 0;   // rotten cells; count of fresh', 6: '      for (const [a, b] of neighbours(g, x, y))' }, ['function cells(g, v) {                         // every [row, column] that holds v', '  const out = []; g.forEach((row, i) => row.forEach((x, j) => { if (x === v) out.push([i, j]); })); return out;', '}'].concat(NB), (f, d) => f(d.g.map(r => r.slice())));
  fix('kahn', { 2: '  const [adj, indeg] = buildGraph(n, prerequisites);   // [a, b] means b → a', 3: '  const q = indeg.map((_, v) => v).filter(v => indeg[v] === 0), order = [];' }, ['function buildGraph(n, pre) {', '  const adj = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);', '  for (const [a, b] of pre) { adj[b].push(a); indeg[a]++; }', '  return [adj, indeg];', '}'], (f, d) => f(d.n, d.pre));
  fix('lcs', { 2: '  const dp = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));' }, [], (f, d) => f(d.s, d.t));
  fix('suggest', {}, TRIE.concat(['function firstThree(node, out = []) {           // words below node, in letter order, at most 3', '  if (node.word && out.length < 3) out.push(node.word);', "  for (const c of Object.keys(node).sort()) if (c !== 'word' && out.length < 3) firstThree(node[c], out);", '  return out;', '}']), (f, d) => f(d.p, d.w));
  fix('wsearch2', {}, TRIE, (f, d) => f(d.b.map(r => r.split('')), d.w));
  // The median listing was two loose methods. It becomes a class: two lines are added on top, so its frames move down by two.
  const m = XALG.find(x => x.id === 'median'), run0 = m.run;
  m.code = ['class MedianFinder {', '  constructor() { this.lo = new Heap((a, b) => b - a); this.hi = new Heap((a, b) => a - b); }'].concat(m.code.map(l => '  ' + l), ['}', HEAP]);
  m.run = d => { const F = run0(d); F.forEach(f => { f.line += 2; }); return F; };
  LISTING.median = (C, d) => { const o = new C(); return d.xs.map(x => { o.addNum(x); return o.findMedian(); }); };
})();
