// Heaps, part 2: always take the best option (greedy by priority).
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/heap-2.js
(() => {
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Wrong answers for a Predict question: all different, and none equal to the right one.
const others = (right, list, spare) => { const out = [...new Set(list.filter(x => x !== undefined && x !== null))].filter(x => x !== right).slice(0, 2); return out.length ? out : [spare || 'Nothing happens']; };
// A small heap for the animations: the same sift up / sift down as the Heap class the shown code uses,
// so equal priorities leave it in the same order. sorted() gives the items in priority order for drawing.
class MiniHeap {
  constructor(cmp) { this.a = []; this.cmp = cmp; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this.cmp(a[i], a[p]) >= 0) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } }
  pop() { const a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l; if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return top; }
  sorted() { return this.a.slice().sort(this.cmp); }
}
const tally = list => { const count = {}; for (const x of list) count[x] = (count[x] || 0) + 1; return count; };

// ---- A problem that reuses an existing animation: text only, the code comes from the animation.
DSA.problem({
  num: 1046, anim: 'stones',
  ask: 'You have stones with weights. Each turn, smash the two heaviest together. Equal stones both vanish. Otherwise the lighter one vanishes and the heavier one loses that much weight. Return the weight of the last stone, or 0 if none is left.',
  signals: ['Every round needs the largest items of a collection that keeps changing.', 'A new item, the difference, goes back into the collection after each round.'],
  hints: ['Each turn needs the two heaviest stones. How do you find them again after the stones have changed?', 'Sorting again every turn works but is slow. A max-heap gives the heaviest stone in O(log n) and accepts new stones.', 'Push all stones into a max-heap. While two or more are left, pop two. If they differ, push the difference. Return the last stone or 0.'],
  idea: 'The rules already say which option to take: the two heaviest. So the only real work is finding them fast while the set changes. A max-heap does exactly that: pop twice, push at most once.',
  steps: ['Push every stone into a max-heap.', 'While the heap has more than one stone, pop the heaviest y and the next heaviest x.', 'If y and x differ, push y − x back.', 'Return the stone that is left, or 0 if the heap is empty.'],
  cx: 'O(n log n) time, O(n) space.',
  traps: ['Sorting the array inside the loop. That costs O(n log n) per turn and O(n² log n) in total.', 'Reading the top of an empty heap at the end. When all stones vanish, the answer is 0.', 'Using a min-heap by mistake. JavaScript has no built-in heap, so check the direction of your compare function.'],
  follow: 'They may ask how to get a max-heap from a min-heap library. Push the negative of each weight and flip the sign when you pop.',
});

// ---- Problems with their own code and animation.
DSA.problem({
  num: 502,
  ask: 'You start with capital w and may finish at most k projects, one after another. A project needs some capital to start and adds its profit to your capital when done. Return the largest capital you can end with.',
  signals: ['Options unlock as a number grows, and you always want the best unlocked one.', 'A limit of k picks with "maximise the total" suggests a greedy choice from a heap.'],
  hints: ['Starting a project costs nothing: its capital is only a minimum you must own. So which affordable project is the best one to do next?', 'Take the affordable project with the largest profit. Your capital only grows, so a project that was affordable once stays affordable.', 'Sort projects by capital needed. Before each pick, push the profits of all newly affordable projects into a max-heap. Pop the largest and add it to w.'],
  idea: 'Capital never goes down, so doing the most profitable affordable project can never block another one. It leaves you with at least as much capital as any other choice. Sorting by capital lets one pointer unlock projects in order.',
  steps: ['Sort the project indexes by the capital they need.', 'Before each pick, move the pointer forward while the next project is affordable. Push each such profit into a max-heap.', 'If the heap is empty, stop: nothing can be started.', 'Otherwise pop the largest profit, add it to w and use up one pick.', 'After k picks, or after an early stop, return w.'],
  cx: 'O(n log n) time, O(n) space. n is the number of projects.',
  traps: ['Subtracting the needed capital from w. The capital is a condition, not a price.', 'Scanning all projects for the best one before each pick. That is O(n × k) and too slow for large inputs.', 'Forgetting the early stop. If the heap is empty, popping gives undefined and w becomes NaN.'],
  follow: 'If the capital were spent and not kept, the greedy choice would fail and you would need dynamic programming. Say why: an expensive project could then block two cheaper ones.',
  fn: 'findMaximizedCapital',
  uses: ['Heap'],
  code: [
    'function findMaximizedCapital(k, w, profits, capital) {',
    '  const order = capital.map((c, i) => i).sort((a, b) => capital[a] - capital[b]);',
    '  const heap = new Heap((a, b) => b - a);    // profits we can afford, biggest first',
    '  let i = 0;                                 // first project that is still locked',
    '  while (k > 0) {',
    '    while (i < order.length && capital[order[i]] <= w) {',
    '      heap.push(profits[order[i]]);          // this project is affordable now',
    '      i++;',
    '    }',
    '    if (!heap.size) break;                   // nothing affordable is left',
    '    w += heap.pop();                         // do the most profitable one',
    '    k--;',
    '  }',
    '  return w;',
    '}',
  ],
  call: (f, d) => f(d.k, d.w, d.profits, d.capital),
  presets: [{ k: 2, w: 0, profits: [1, 2, 3], capital: [0, 1, 1] }, { k: 3, w: 1, profits: [4, 2, 6, 3], capital: [5, 1, 9, 0] }, { k: 2, w: 0, profits: [5, 4], capital: [2, 3] }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 6); return { k: 1 + Math.floor(Math.random() * 4), w: Math.floor(Math.random() * 4), profits: R(n, 1, 9), capital: R(n, 0, 7) }; },
  tests: [[{ k: 2, w: 0, profits: [1, 2, 3], capital: [0, 1, 1] }, 4], [{ k: 3, w: 0, profits: [1, 2, 3], capital: [0, 1, 2] }, 6], [{ k: 1, w: 0, profits: [5], capital: [1] }, 0], [{ k: 2, w: 1, profits: [5], capital: [1] }, 6], [{ k: 1, w: 2, profits: [1, 2, 3], capital: [1, 1, 2] }, 5]],
  // Slow and independent: try every order of affordable projects, up to k deep.
  brute: d => { const used = []; const go = (k, w) => { let best = w; if (k) d.profits.forEach((p, x) => { if (!used[x] && d.capital[x] <= w) { used[x] = true; best = Math.max(best, go(k - 1, w + p)); used[x] = false; } }); return best; }; return go(d.k, d.w); },
  run(d) {
    const { profits, capital } = d, n = profits.length, F = [], s = rec(F), done = [];
    let k = d.k, w = d.w, i = 0, asks = 0;
    const order = capital.map((c, x) => x).sort((a, b) => capital[a] - capital[b]);
    const heap = new MiniHeap((a, b) => b[0] - a[0]);     // [profit, position in order]
    const state = order.map(() => '');
    const show = () => [G('projects, sorted by the capital they need', [order.map((p, x) => ({ v: capital[p], c: state[x] })), order.map((p, x) => ({ v: profits[p], c: state[x] }))], { rh: ['capital', 'profit'] }), L('max-heap: profits we can afford, biggest first', heap.sorted().map(e => e[0])), L('profits collected', done)];
    const vars = () => [['w', w], ['k', k], ['i', i]];
    s(2, `Sort the projects by the capital they need: ${order.map(p => capital[p]).join(', ')}. The cheapest ones become affordable first.`, show(), [['w', w], ['k', k]]);
    s(4, `The max-heap will hold the profits of affordable projects. i = 0 is the first project that is still locked. w = ${w}.`, show(), vars());
    while (k > 0) {
      let pushed = 0;
      while (i < n && capital[order[i]] <= w) {
        const p = order[i]; heap.push([profits[p], i]); state[i] = 'sel'; i++; pushed++;
        s(8, `This project needs ${capital[p]}, and w is ${w}. It is affordable, so its profit ${profits[p]} goes into the heap. i = ${i}.`, show(), vars());
      }
      if (!pushed) s(6, i < n ? `The next locked project needs ${capital[order[i]]}. That is more than w = ${w}, so nothing new goes into the heap.` : 'Every project is unlocked already, so nothing new goes into the heap.', show(), vars());
      if (!heap.size) { s(10, `The heap is empty: no project can be started with w = ${w}. Stop early.`, show(), vars()); break; }
      const top = heap.peek()[0], inHeap = heap.sorted().map(e => e[0]);
      const right = `The one with profit ${top}`;
      const ask = asks++ < 4 ? { ask: { q: `w = ${w}. Affordable profits: ${inHeap.join(', ')}. Which project is done now?`, right, wrong: others(right, inHeap.slice(1).map(x => `The one with profit ${x}`).concat(i < n && profits[order[i]] !== top ? [`The locked one with profit ${profits[order[i]]}`] : []), 'None: stop here') } } : {};
      const [p, pos] = heap.pop(); w += p; state[pos] = 'hit'; done.push(p);
      s(11, `Pop the biggest affordable profit, ${p}. w = ${w - p} + ${p} = ${w}. The capital it needed is not spent.`, show(), vars(), ask);
      k--;
      s(12, k ? `One pick is used. k = ${k}, so the loop goes on.` : 'One pick is used. k = 0, so the loop stops.', show(), vars());
    }
    s(14, `Return w = ${w}. ${done.length ? 'Profits collected: ' + done.join(' + ') + '.' : 'No project could be started.'}`, show(), [['w', w]], { end: true });
    F.res = w; return F;
  },
});

DSA.problem({
  num: 621,
  ask: 'A CPU runs one task per time slot, or stays idle. Tasks have letters. Two tasks with the same letter need at least n slots between them. Return the smallest number of slots needed to run all tasks.',
  signals: ['The same kind of item must be kept apart by a gap.', 'At every step you choose among the items that are allowed right now.'],
  hints: ['Which letter causes the most idle slots: one with many copies or one with few?', 'The letter with the most copies left is the hardest to fit. Run it as early as you can, and fill its gaps with other letters.', 'Keep counts in a max-heap. Each slot, pop the largest count and run it. Park it in a queue with the slot its cooling ends, then push it back.'],
  idea: 'A letter with many copies left needs many gaps, so it should never wait without a reason. Running the ready letter with the most copies keeps the counts as even as possible. Then the fewest slots are left with nothing to run.',
  steps: ['Count the copies of each letter and push the counts into a max-heap.', 'Each slot: add 1 to time.', 'If the heap is not empty, pop the letter with the most copies and run it.', 'If it still has copies, put it in the wait queue with the last slot of its cooling, time + n.', 'If the front of the wait queue finishes cooling in this slot, move it back to the heap.', 'When heap and queue are both empty, return time.'],
  cx: 'O(T) time, where T is the answer. The heap has at most 26 entries, so each heap step is O(1). O(1) extra space.',
  traps: ['Running tasks in the order given. The order is free; only the counts matter.', 'Off by one in the cooling. A task run in slot t may run again in slot t + n + 1, not t + n.', 'Stopping when the heap is empty. Tasks in the wait queue still have to run, so the CPU idles.'],
  follow: 'There is an O(1) formula. Let m be the largest count and c the number of letters that have it. The answer is the larger of tasks.length and (m − 1) × (n + 1) + c.',
  fn: 'leastInterval',
  uses: ['Heap'],
  code: [
    'function leastInterval(tasks, n) {',
    '  const count = {};',
    '  for (const t of tasks) count[t] = (count[t] || 0) + 1;',
    '  const heap = new Heap((a, b) => b[0] - a[0]);   // [copies left, task], most copies first',
    '  for (const t in count) heap.push([count[t], t]);',
    '  const wait = [];                                // [copies left, task, last cooling slot]',
    '  let time = 0;',
    '  while (heap.size || wait.length) {',
    '    time++;',
    '    if (heap.size) {',
    '      const [left, t] = heap.pop();               // run the ready task with most copies',
    '      if (left > 1) wait.push([left - 1, t, time + n]);',
    '    }',
    '    if (wait.length && wait[0][2] === time) {     // its cooling ends with this slot',
    '      const [left, t] = wait.shift();',
    '      heap.push([left, t]);',
    '    }',
    '  }',
    '  return time;',
    '}',
  ],
  call: (f, d) => f(d.tasks, d.n),
  presets: [{ tasks: ['A', 'A', 'A', 'B', 'B', 'B'], n: 2 }, { tasks: ['A', 'A', 'A', 'B', 'C'], n: 1 }, { tasks: ['A', 'B', 'A'], n: 0 }],
  gen: () => ({ tasks: Array.from({ length: 1 + Math.floor(Math.random() * 7) }, () => pick(['A', 'A', 'B', 'B', 'C', 'D'])), n: Math.floor(Math.random() * 4) }),
  tests: [[{ tasks: ['A', 'A', 'A', 'B', 'B', 'B'], n: 2 }, 8], [{ tasks: ['A', 'A', 'A', 'B', 'B', 'B'], n: 0 }, 6], [{ tasks: ['A'], n: 3 }, 1], [{ tasks: ['A', 'A', 'B'], n: 3 }, 5], [{ tasks: ['A', 'A', 'A', 'B', 'B', 'B', 'C', 'C', 'D'], n: 2 }, 9]],
  // Slow and independent: search every schedule. cool[x] is how many coming slots letter x must still rest.
  brute: d => {
    const letters = [...new Set(d.tasks)], memo = {};
    const go = (cnt, cool) => {
      if (cnt.every(c => !c)) return 0;
      const key = cnt.join(',') + '|' + cool.join(','); if (key in memo) return memo[key];
      const tick = cool.map(c => Math.max(0, c - 1)); let best = Infinity;
      cnt.forEach((c, x) => { if (c && !cool[x]) { const c2 = cnt.slice(), k2 = tick.slice(); c2[x]--; k2[x] = d.n; best = Math.min(best, 1 + go(c2, k2)); } });
      if (cool.some((c, x) => c && cnt[x])) best = Math.min(best, 1 + go(cnt, tick));     // an idle slot
      return (memo[key] = best);
    };
    return go(letters.map(l => d.tasks.filter(t => t === l).length), letters.map(() => 0));
  },
  run(d) {
    const { tasks, n } = d, F = [], s = rec(F), count = tally(tasks), wait = [], line = [];
    const heap = new MiniHeap((a, b) => b[0] - a[0]); let time = 0, asks = 0, idle = 0;
    const tag = e => `${e[1]} × ${e[0]}`;
    const show = () => [L('schedule, slot 1 first', line), L('max-heap: tasks ready to run, most copies first', heap.sorted().map(tag)), L('wait: tasks that are cooling down', wait.map(e => `${tag(e)}, until slot ${e[2]} ends`), 'queue')];
    const vars = () => [['time', time], ['n', n]];
    s(3, `Count the copies of each task: ${Object.keys(count).map(t => `${t} × ${count[t]}`).join(', ')}.`, [L('tasks', tasks)], [['n', n]]);
    for (const t in count) heap.push([count[t], t]);
    s(5, 'Every task is ready at the start, so all of them go into the max-heap. Its top is the task with the most copies left.', show(), [['n', n]]);
    s(7, `wait will hold tasks that are cooling down. After a task runs, it must rest for n = ${n} slot${n === 1 ? '' : 's'}. time = 0.`, show(), vars());
    while (heap.size || wait.length) {
      time++;
      if (heap.size) {
        const ready = heap.sorted(), single = ready.length === 1, clear = single || ready[0][0] > ready[1][0];
        const ask = clear && (!single || wait.length) && asks < 4 && ++asks ? { ask: { q: `Slot ${time}. Ready: ${ready.map(tag).join(', ')}.${wait.length ? ' Cooling: ' + wait.map(tag).join(', ') + '.' : ''} What runs?`, right: ready[0][1], wrong: others(ready[0][1], [single ? undefined : ready[1][1], wait.length ? wait[0][1] : undefined, 'Nothing: the CPU idles']) } } : {};
        const [left, t] = heap.pop(); line.push(t);
        s(11, `Slot ${time}: run ${t}. ${single ? 'It is the only ready task.' : clear ? `It has the most copies left (${left}) of the ready tasks.` : `No ready task has more copies left than its ${left}.`}`, show(), vars().concat([['left', left], ['t', t]]), ask);
        if (left > 1) { wait.push([left - 1, t, time + n]); s(12, n ? `${t} has ${left - 1} left. It must rest for ${plural(n, 'slot')}, so it waits until slot ${time + n} ends.` : `${t} has ${left - 1} left. n is 0, so its rest ends with this same slot.`, show(), vars()); }
        else s(12, `That was the last copy of ${t}, so nothing goes into wait.`, show(), vars());
      } else {
        const w0 = wait[0]; line.push('idle'); idle++;
        const ask = asks < 4 && ++asks ? { ask: { q: `Slot ${time}. No task is ready. ${w0[1]} is cooling until slot ${w0[2]} ends. What happens in this slot?`, right: 'The CPU idles', wrong: [`${w0[1]} runs early`, 'The schedule ends here'] } } : {};
        s(10, `Slot ${time}: the heap is empty. ${w0[1]} is still cooling until slot ${w0[2]} ends, so the CPU idles.`, show(), vars(), ask);
      }
      if (wait.length && wait[0][2] === time) {
        const [left, t] = wait.shift(); heap.push([left, t]);
        s(16, `Slot ${time} is over, and the rest of ${t} ends with it. ${t} goes back into the heap with ${left} left.`, show(), vars());
      }
    }
    s(19, `The heap and wait are both empty. All ${plural(tasks.length, 'task')} ran in ${plural(time, 'slot')}${idle ? ', with ' + idle + ' idle' : ', with no idle slot'}. Return ${time}.`, show(), vars(), { end: true });
    F.res = time; return F;
  },
});

DSA.problem({
  num: 767,
  ask: 'Rearrange the letters of a string so that no two neighbours are the same letter. Return any such arrangement, or an empty string if none exists.',
  signals: ['Equal items must be kept apart.', 'The item with the most copies decides whether an answer exists at all.'],
  hints: ['Which letter is the hardest to place: one with many copies or one with few?', 'Always write the letter with the most copies left. The only exception: it must not be the letter you wrote last.', 'Keep counts in a max-heap. Pop the top and write it. Hold that letter out of the heap for one turn, then push it back if copies remain.'],
  idea: 'The letter with the most copies left needs the most other letters between its copies. Writing it at every allowed turn uses up its copies as fast as possible. If even that leaves copies over, no arrangement can place them.',
  steps: ['Count each letter and push the pairs of count and letter into a max-heap.', 'Pop the letter with the most copies left, write it and lower its count.', 'Push back the letter held out from the turn before, if it still has copies.', 'Hold the letter just written out of the heap for the next turn.', 'When the heap is empty, return the result if it has every letter. Otherwise return an empty string.'],
  cx: 'O(n log k) time for n letters of k different kinds. With 26 letters that is O(n). O(k) extra space besides the answer.',
  traps: ['Pushing the written letter straight back into the heap. It can be popped again at once, and two equal letters meet.', 'Pushing a letter with a count of 0 back. It would be written one more time than it exists.', 'Forgetting the impossible case. When the heap runs empty early, the result is too short and you must return an empty string.'],
  follow: 'A quick test tells if an answer exists: the largest count must be at most half the length, rounded up. Without a heap, fill the even indexes with the most common letter first, then continue with the rest.',
  fn: 'reorganizeString',
  uses: ['Heap'],
  code: [
    'function reorganizeString(s) {',
    '  const count = {};',
    '  for (const c of s) count[c] = (count[c] || 0) + 1;',
    '  const heap = new Heap((a, b) => b[0] - a[0]);   // [copies left, letter], most first',
    '  for (const c in count) heap.push([count[c], c]);',
    "  let out = '', prev = null;                      // prev: written last, kept out one turn",
    '  while (heap.size) {',
    '    const cur = heap.pop();                       // most copies left, and it is not prev',
    '    out += cur[1];',
    '    cur[0]--;',
    '    if (prev && prev[0] > 0) heap.push(prev);     // prev may be written again next turn',
    '    prev = cur;',
    '  }',
    "  return out.length === s.length ? out : '';",
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'aaabbc' }, { s: 'aaab' }, { s: 'aab' }],
  gen: () => ({ s: Array.from({ length: 1 + Math.floor(Math.random() * 8) }, () => pick(['a', 'a', 'a', 'b', 'b', 'c'])).join('') }),
  tests: [[{ s: 'aab' }, 'aba'], [{ s: 'aaab' }, ''], [{ s: 'a' }, 'a'], [{ s: 'aa' }, ''], [{ s: 'aabbcc' }, 'abcabc'], [{ s: 'aaabb' }, 'ababa']],
  // Any valid arrangement is accepted. An empty string is right only when no arrangement exists.
  same: (got, want, d) => typeof got === 'string' && (want === '' ? got === '' : got.length === d.s.length && got.split('').sort().join('') === d.s.split('').sort().join('') && !/(.)\1/.test(got)),
  // Slow and independent: try every arrangement letter by letter and back up on a dead end.
  brute: d => { const cnt = tally(d.s), keys = Object.keys(cnt).sort(); const go = out => { if (out.length === d.s.length) return out; for (const c of keys) if (cnt[c] && c !== out[out.length - 1]) { cnt[c]--; const r = go(out + c); cnt[c]++; if (r !== null) return r; } return null; }; const r = go(''); return r === null ? '' : r; },
  run(d) {
    const str = d.s, F = [], s = rec(F), count = tally(str), heap = new MiniHeap((a, b) => b[0] - a[0]);
    let out = '', prev = null, asks = 0;
    const tag = e => `${e[1]} × ${e[0]}`;
    const show = () => [L('out', out.split('')), L('max-heap: letters that may be written now, most copies first', heap.sorted().map(tag)), L('prev: written last, held out of the heap', prev ? [tag(prev)] : [])];
    s(3, `Count the letters: ${Object.keys(count).map(c => `${c} × ${count[c]}`).join(', ')}.`, [A('s', str.split(''))], []);
    for (const c in count) heap.push([count[c], c]);
    s(5, 'All letters go into a max-heap. The letter with the most copies left is the hardest to place, so it comes out first.', show(), []);
    s(6, 'out is empty. prev will hold the letter written last, so the same letter cannot be taken twice in a row.', show(), []);
    while (heap.size) {
      const ready = heap.sorted(), clear = ready.length === 1 || ready[0][0] > ready[1][0], held = prev && prev[0] > 0;
      let ask = {};
      if (asks < 3 && held) { asks++; ask = { ask: { q: `${prev[1]} was written last and has ${prev[0]} left. The heap holds ${ready.map(tag).join(', ')}. Which letter is written now?`, right: heap.peek()[1], wrong: others(heap.peek()[1], [prev[1], clear && ready[1] ? ready[1][1] : undefined]) } }; }
      else if (asks < 3 && !prev && clear && ready.length > 1) { asks++; ask = { ask: { q: `The heap holds ${ready.map(tag).join(', ')}. Which letter is written first?`, right: ready[0][1], wrong: others(ready[0][1], ready.slice(1).map(e => e[1])) } }; }
      const cur = heap.pop();
      s(8, `Pop ${cur[1]}: ${ready.length === 1 ? 'it is the only letter in the heap' : clear ? `it has the most copies left (${cur[0]}) in the heap` : `no letter in the heap has more copies left than its ${cur[0]}`}.${held ? ` ${prev[1]} is held out, so it cannot be taken now.` : ''}`, show(), [['cur', tag(cur)], ['prev', prev ? tag(prev) : 'null']], ask);
      out += cur[1]; cur[0]--;
      s(10, `Write ${cur[1]}: out = "${out}". ${cur[1]} now has ${cur[0]} left.`, show(), [['cur', tag(cur)], ['prev', prev ? tag(prev) : 'null']]);
      if (held) { heap.push(prev); s(11, `${prev[1]} sat out one turn and has ${prev[0]} left. It goes back into the heap.`, show(), [['cur', tag(cur)], ['prev', tag(prev)]]); }
      else s(11, prev ? `${prev[1]} has no copies left, so it does not go back into the heap.` : 'There is no earlier letter yet, so nothing goes back into the heap.', show(), [['cur', tag(cur)], ['prev', prev ? tag(prev) : 'null']]);
      prev = cur;
      s(12, `prev = ${cur[1]}. It stays out of the heap for the next turn${cur[0] ? '' : ', and it has no copies left anyway'}.`, show(), [['prev', tag(prev)]]);
    }
    const ok = out.length === str.length;
    s(14, ok ? `The heap is empty and out has all ${plural(str.length, 'letter')}. No two neighbours are equal. Return "${out}".` : `The heap is empty, but ${prev[1]} still has ${prev[0]} left. It could only go next to itself. out has ${out.length} of ${str.length} letters, so return "".`, show(), [['out', `"${out}"`]], { end: true });
    F.res = ok ? out : ''; return F;
  },
});

DSA.problem({
  num: 2336,
  ask: 'A set starts with every positive whole number. Write a class with two methods. One removes and returns the smallest number in the set. The other puts a number back if it is missing.',
  signals: ['You must return the smallest item again and again while items come back.', 'The set is endless, so you cannot store all of it. Most of it never changes.'],
  hints: ['You cannot store an endless set. Which part of it is still in its starting state after some removals?', 'Numbers leave in order 1, 2, 3 and so on. One counter can stand for "everything from here upward". Only numbers that come back need real storage.', 'Keep a counter next, a min-heap of numbers added back below next, and a set to block doubles. popSmallest takes from the heap first, else returns next++.'],
  idea: 'Every number from next upward is in the set, and every number below next is out unless it was added back. Added-back numbers are all smaller than next. So the smallest number is the heap top if the heap has one, else next.',
  steps: ['Start with next = 1, an empty min-heap and an empty hash set.', 'popSmallest: if the heap is not empty, pop its top, delete it from the hash set and return it.', 'Otherwise return next and add 1 to next.', 'addBack: if the number is next or larger, or is in the hash set, do nothing.', 'Otherwise push it into the heap and add it to the hash set.'],
  cx: 'popSmallest and addBack are O(log n), where n is the count of added-back numbers. O(n) space.',
  traps: ['Pushing an added-back number without checking for doubles. The heap then returns the same number twice.', 'Adding back a number that is next or larger. It is already in the set and must not enter the heap.', 'Returning next when the heap is not empty. Heap numbers are always smaller than next.'],
  follow: 'The limits are small (numbers up to 1000), so a sorted set or a boolean array with a scan also passes. Say that the heap version does not depend on that limit.',
  fn: 'SmallestInfiniteSet',
  uses: ['Heap'],
  code: [
    'class SmallestInfiniteSet {',
    '  constructor() {',
    '    this.next = 1;             // every number from next upward is still in the set',
    '    this.heap = new Heap();    // smaller numbers that were added back, smallest first',
    '    this.inHeap = new Set();   // the same numbers, for a fast "is it there" check',
    '  }',
    '  popSmallest() {',
    '    if (this.heap.size) {',
    '      const x = this.heap.pop();',
    '      this.inHeap.delete(x);',
    '      return x;',
    '    }',
    '    return this.next++;',
    '  }',
    '  addBack(num) {',
    '    if (num >= this.next || this.inHeap.has(num)) return;   // already in the set',
    '    this.heap.push(num);',
    '    this.inHeap.add(num);',
    '  }',
    '}',
  ],
  call: (C, d) => DSA.ops(C, d),
  presets: [
    { init: [], ops: [['addBack', 2], ['popSmallest'], ['popSmallest'], ['popSmallest'], ['addBack', 1], ['popSmallest'], ['popSmallest']] },
    { init: [], ops: [['popSmallest'], ['popSmallest'], ['popSmallest'], ['addBack', 2], ['addBack', 2], ['addBack', 1], ['popSmallest'], ['popSmallest'], ['popSmallest']] },
    { init: [], ops: [['popSmallest'], ['addBack', 5], ['addBack', 1], ['popSmallest'], ['popSmallest']] },
  ],
  gen: () => ({ init: [], ops: Array.from({ length: 3 + Math.floor(Math.random() * 6) }, () => (Math.random() < 0.6 ? ['popSmallest'] : ['addBack', 1 + Math.floor(Math.random() * 5)])) }),
  tests: [
    [{ init: [], ops: [['addBack', 2], ['popSmallest'], ['popSmallest'], ['popSmallest'], ['addBack', 1], ['popSmallest'], ['popSmallest'], ['popSmallest']] }, [null, 1, 2, 3, null, 1, 4, 5]],
    [{ init: [], ops: [['popSmallest']] }, [1]],
    [{ init: [], ops: [['popSmallest'], ['popSmallest'], ['addBack', 1], ['addBack', 1], ['addBack', 2], ['popSmallest'], ['popSmallest'], ['popSmallest']] }, [1, 2, null, null, null, 1, 2, 3]],
    [{ init: [], ops: [['popSmallest'], ['popSmallest'], ['popSmallest'], ['addBack', 3], ['addBack', 1], ['popSmallest'], ['popSmallest'], ['popSmallest']] }, [1, 2, 3, null, null, 1, 3, 4]],
  ],
  // Slow and independent: remember every removed number and scan upward from 1 on each pop.
  brute: d => { const gone = new Set(); return d.ops.map(([m, x]) => { if (m === 'addBack') { gone.delete(x); return null; } let v = 1; while (gone.has(v)) v++; gone.add(v); return v; }); },
  run(d) {
    const ops = d.ops, F = [], s = rec(F), res = [], heap = new MiniHeap((a, b) => a - b), inHeap = new Set();
    let next = 1, asks = 0, last = 5;
    const M = Math.max(ops.length + 2, ...ops.filter(o => o[0] === 'addBack').map(o => o[1]));
    const text = ops.map(o => (o[0] === 'addBack' ? `add ${o[1]}` : 'pop'));
    const show = k => [A('calls (pop = popSmallest, add = addBack)', text, { cls: x => (x === k ? 'on' : x < k ? 'pre' : '') }), G(`numbers 1 to ${M} (the set goes on for ever): faded = removed, marked = added back`, [Array.from({ length: M }, (_, x) => ({ v: x + 1, c: x + 1 === next ? 'on' : x + 1 > next ? '' : inHeap.has(x + 1) ? 'sel' : 'out' }))], { rh: ['number'] }), L('min-heap: numbers added back, smallest first', heap.sorted(), 'queue'), L('results', res.map(r => (r === null ? 'null' : r)))];
    const vars = () => [['next', next], ['heap size', heap.size]];
    const heapText = () => (heap.size ? `the heap holds ${heap.sorted().join(', ')}` : 'the heap is empty');
    s(5, 'A new set holds every positive number. next = 1 means: all numbers from 1 upward are in the set. Nothing has been added back, so the heap is empty.', show(-1), vars());
    ops.forEach((op, k) => {
      if (op[0] === 'popSmallest') {
        const fromHeap = heap.size > 0, right = String(fromHeap ? heap.peek() : next);
        const ask = asks < 3 && ++asks ? { ask: { q: `popSmallest: ${heapText()} and next = ${next}. What is returned?`, right, wrong: others(right, [String(next), String(next + 1), fromHeap ? String(heap.sorted()[heap.size - 1]) : String(Math.max(1, next - 1))]) } } : {};
        if (fromHeap) {
          s(8, `popSmallest: ${heapText()}. Heap numbers are all below next = ${next}, so the smallest number of the set is the heap top.`, show(k), vars(), ask);
          const x = heap.pop(); inHeap.delete(x); res.push(x); last = 11;
          s(11, `Pop ${x} from the heap and delete it from inHeap. Return ${x}. It is out of the set again.`, show(k), vars().concat([['x', x]]));
        } else {
          s(8, `popSmallest: the heap is empty. So no number below next = ${next} is in the set.`, show(k), vars(), ask);
          res.push(next); next++; last = 13;
          s(13, `Return ${next - 1}, the old value of next. next becomes ${next}.`, show(k), vars());
        }
      } else {
        const num = op[1], already = num >= next || inHeap.has(num);
        const ask = asks < 3 && ++asks ? { ask: { q: `addBack(${num}): next = ${next} and ${heapText()}. What happens?`, right: already ? `Nothing: ${num} is already in the set` : `${num} goes into the heap`, wrong: [already ? `${num} goes into the heap` : `Nothing: ${num} is already in the set`] } } : {};
        res.push(null); last = 16;
        s(16, already ? (num >= next ? `addBack(${num}): ${num} is not below next = ${next}, so it was never removed. Return without a change.` : `addBack(${num}): ${num} is already in the heap, so it is in the set. Return without a change.`) : `addBack(${num}): ${num} is below next = ${next} and not in the heap. So it is missing from the set.`, show(k), vars().concat([['num', num]]), ask);
        if (!already) { heap.push(num); inHeap.add(num); last = 18; s(18, `Push ${num} into the heap and note it in inHeap. ${num} is in the set again.`, show(k), vars().concat([['num', num]])); }
      }
    });
    s(last, `All ${plural(ops.length, 'call')} are done. Results: ${res.map(r => (r === null ? 'null' : r)).join(', ')}. addBack returns nothing, shown as null.`, show(ops.length), vars(), { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 2462,
  ask: 'Each worker has a hiring cost. Hire k workers in k rounds. Each round looks at the first c and the last c workers still unhired and hires the cheapest. A tie goes to the smaller index. Return the total cost.',
  signals: ['Each round takes the smallest item from two ends of a shrinking line.', 'After every pick, one new item joins the group that lost a member.'],
  hints: ['Each round only looks at two small groups. After a hire, how much do those groups change?', 'Only one worker leaves, and at most one new worker joins that same group. So you never need to build the groups again.', 'Keep a min-heap for the front group and one for the back group, with two pointers for the workers between them. Pop the smaller top, then refill that heap.'],
  idea: 'The rules fix the choice: the cheapest worker in the two groups. A min-heap per group gives that worker in O(log c). Two pointers guarantee that no worker is ever in both heaps, even when the groups meet in the middle.',
  steps: ['Set i = 0 and j = n − 1. Push up to c workers from the front into one min-heap, moving i.', 'Push up to c workers from the back into a second min-heap, moving j. Stop when i passes j.', 'Each round, compare the two heap tops. An empty heap counts as Infinity.', 'If the front top is smaller or equal, hire it and refill the front heap from i.', 'Otherwise hire the back top and refill the back heap from j.', 'After k rounds, return the total.'],
  cx: 'O((c + k) log c) time, O(c) space. c is the number of candidates per side.',
  traps: ['Putting the same worker into both heaps when 2 × c is larger than n. Always check i ≤ j before a push.', 'Breaking a tie towards the back heap. Equal costs go to the smaller index, which is the front group.', 'Reading the top of an empty heap. Treat it as Infinity so the other heap wins.'],
  follow: 'One heap of pairs of cost and index also works: the index tells which side to refill. If 2 × c ≥ n from the start, you can sort once and add up the k cheapest.',
  fn: 'totalCost',
  uses: ['Heap'],
  code: [
    'function totalCost(costs, k, candidates) {',
    '  const left = new Heap(), right = new Heap();   // cheapest of the front / back group',
    '  let i = 0, j = costs.length - 1, total = 0;    // workers i..j are in no group yet',
    '  for (let c = 0; c < candidates && i <= j; c++) left.push(costs[i++]);',
    '  for (let c = 0; c < candidates && i <= j; c++) right.push(costs[j--]);',
    '  for (let hired = 0; hired < k; hired++) {',
    '    const a = left.size ? left.peek() : Infinity;',
    '    const b = right.size ? right.peek() : Infinity;',
    '    if (a <= b) {                      // a tie goes to the smaller index: the front',
    '      total += left.pop();',
    '      if (i <= j) left.push(costs[i++]);         // the next worker joins the front group',
    '    } else {',
    '      total += right.pop();',
    '      if (i <= j) right.push(costs[j--]);        // the next worker joins the back group',
    '    }',
    '  }',
    '  return total;',
    '}',
  ],
  call: (f, d) => f(d.costs, d.k, d.candidates),
  presets: [{ costs: [17, 12, 10, 2, 7, 2, 11, 20, 8], k: 3, candidates: 4 }, { costs: [1, 2, 4, 1], k: 3, candidates: 3 }, { costs: [3, 1, 3, 1], k: 2, candidates: 1 }],
  gen: () => { const n = 1 + Math.floor(Math.random() * 8); return { costs: R(n, 1, 9), k: 1 + Math.floor(Math.random() * n), candidates: 1 + Math.floor(Math.random() * 4) }; },
  tests: [[{ costs: [17, 12, 10, 2, 7, 2, 11, 20, 8], k: 3, candidates: 4 }, 11], [{ costs: [1, 2, 4, 1], k: 3, candidates: 3 }, 4], [{ costs: [5], k: 1, candidates: 1 }, 5], [{ costs: [3, 1, 3, 1], k: 2, candidates: 1 }, 4], [{ costs: [4, 9, 1, 8, 2], k: 5, candidates: 2 }, 24]],
  // Slow and independent: keep the line of unhired workers and scan both ends in every round.
  brute: d => { const rest = d.costs.slice(); let total = 0; for (let h = 0; h < d.k; h++) { const m = rest.length; let best = -1; rest.forEach((c, p) => { if ((p < d.candidates || p >= m - d.candidates) && (best < 0 || c < rest[best])) best = p; }); total += rest[best]; rest.splice(best, 1); } return total; },
  run(d) {
    const { costs, k, candidates } = d, n = costs.length, F = [], s = rec(F), hiredList = [], st = costs.map(() => '');
    const cmp = (a, b) => a[0] - b[0] || a[1] - b[1], left = new MiniHeap(cmp), right = new MiniHeap(cmp);   // [cost, index]
    let i = 0, j = n - 1, total = 0, asks = 0;
    const ptrs = () => (i > j ? [] : i === j ? [{ n: 'i, j', i, c: 'p1' }] : [{ n: 'i', i, c: 'p1' }, { n: 'j', i: j, c: 'p2' }]);
    const show = () => [A('costs: front group and back group are marked, hired workers are done', costs, { cls: x => st[x], ptrs: ptrs() }), L('front heap, cheapest first', left.sorted().map(e => e[0]), 'queue'), L('back heap, cheapest first', right.sorted().map(e => e[0]), 'queue'), L('hired (cost)', hiredList)];
    const vars = () => [['i', i], ['j', j], ['total', total]];
    const fin = v => (v === Infinity ? 'Infinity' : v);
    s(3, `i = 0 and j = ${j} mark the workers that are in no group yet. total = 0. Each side may hold ${plural(candidates, 'candidate')}.`, show(), vars());
    let c = 0; for (; c < candidates && i <= j; c++) { left.push([costs[i], i]); st[i] = 'sel'; i++; }
    s(4, `${c === 1 ? 'The first worker goes' : 'The first ' + c + ' workers go'} into the front heap: ${costs.slice(0, c).join(', ')}. i = ${i}.`, show(), vars());
    for (c = 0; c < candidates && i <= j; c++) { right.push([costs[j], j]); st[j] = 'r2'; j--; }
    s(5, c ? `${c === 1 ? 'The last worker goes' : 'The last ' + c + ' workers go'} into the back heap: ${costs.slice(n - c).join(', ')}. j = ${j}.${i > j ? ' i has passed j, so every worker is in a group.' : ''}` : 'i has already passed j: the front group took every worker. The back heap stays empty, so nobody is in both heaps.', show(), vars());
    for (let hired = 0; hired < k; hired++) {
      const a = left.size ? left.peek()[0] : Infinity, b = right.size ? right.peek()[0] : Infinity, front = a <= b;
      const ask = asks < 4 && ++asks ? { ask: { q: `Round ${hired + 1}. Cheapest in the front heap: ${a === Infinity ? 'none' : a}. Cheapest in the back heap: ${b === Infinity ? 'none' : b}. Who is hired?`, right: front ? `The front worker for ${a}` : `The back worker for ${b}`, wrong: [front ? (b === Infinity ? 'Nobody: the back heap is empty' : `The back worker for ${b}`) : (a === Infinity ? 'Nobody: the front heap is empty' : `The front worker for ${a}`)] } } : {};
      s(9, front ? (a === b ? `Round ${hired + 1}: both tops cost ${a}. A tie goes to the smaller index, and the front group has the smaller indexes.` : `Round ${hired + 1}: a = ${a} and b = ${fin(b)}.${b === Infinity ? ' The back heap is empty, so it counts as Infinity.' : ''} a is smaller, so hire from the front.`) : `Round ${hired + 1}: a = ${fin(a)} and b = ${b}.${a === Infinity ? ' The front heap is empty, so it counts as Infinity.' : ''} b is smaller, so hire from the back.`, show(), vars().concat([['a', fin(a)], ['b', fin(b)]]), ask);
      const [cost, at] = (front ? left : right).pop(); total += cost; st[at] = 'hit'; hiredList.push(cost);
      s(front ? 10 : 13, `Hire the worker at index ${at} for ${cost}. total = ${total - cost} + ${cost} = ${total}.`, show(), vars());
      if (i <= j) {
        const at2 = front ? i : j;
        if (front) { left.push([costs[i], i]); st[i] = 'sel'; i++; } else { right.push([costs[j], j]); st[j] = 'r2'; j--; }
        s(front ? 11 : 14, `The worker at index ${at2} (cost ${costs[at2]}) was in no group. It joins the ${front ? 'front' : 'back'} heap. ${front ? 'i = ' + i : 'j = ' + j}.`, show(), vars());
      } else s(front ? 11 : 14, `i = ${i} has passed j = ${j}: no worker is outside the groups, so nothing is added.`, show(), vars());
    }
    s(17, `${plural(k, 'worker')} hired for ${hiredList.join(' + ')}. Return total = ${total}.`, show(), [['total', total]], { end: true });
    F.res = total; return F;
  },
});
})();
