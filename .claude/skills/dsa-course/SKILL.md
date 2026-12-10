---
name: dsa-course
description: How the DSA interview handbook is built and how to add to it - the DSA.problem contract for a problem page and its animation, the panel helpers, the frame rules, the plain-language writing rules, the test script, strategy cards and the release checklist. Load before writing or changing anything under js/problems, js/data.js, js/algos.js, tools/check.js or sw.js.
---

# DSA course: how to add and change content

## 1. How a problem reaches the learner

- `BANK` in `js/data.js` lists the problem (slug, num, title, diff, lists, topic).
- `STRAT[num] = [topicId, index]` ties it to one strategy card in `TOPICS[..].strat`. The owner writes this table; do not change it while writing a problem.
- A `DSA.problem({...})` call in some `js/problems/<file>.js` gives it a page (`#p-<slug>`) and an entry in its topic's Playground.
- `node tools/check.js` proves the code and the animation are right.

## 2. The problem contract

`js/problems/arrays-1.js` is the model. Read it before writing. Copy its shape exactly.

```js
(() => {
DSA.problem({
  num: 151,                               // must be in BANK
  ask: '…',                               // the problem in our own words, at most 45 words
  signals: ['…', '…'],                    // how to recognise this kind of problem
  hints: ['…', '…', '…'],                 // exactly 3, from gentle to nearly the method. No code in the first two
  idea: '…',                              // why the method is correct
  steps: ['…'],                           // the method as numbered steps
  cx: 'O(n) time, O(1) space.',
  traps: ['…'],                           // real bugs people write
  follow: '…',                            // a likely follow-up question and its short answer
  fn: 'reverseWords',                     // name of the function (or class) defined by `code`
  code: ['function reverseWords(s) {', '  …', '}'],   // one string per line; shown AND run by the test
  uses: [],                               // tested helpers from TPL placed before the code, e.g. ['Heap'], ['DSU'], ['Trie']
  call: (f, d) => f(d.s),                 // how to run the code on one input and get a plain JSON answer
  presets: [{ s: 'the sky is blue' }],    // 2 or 3 examples; the first one loads by default
  gen: () => ({ s: '…' }),                // a small random input (uses Math.random, R, pick)
  tests: [[{ s: 'a  b' }, 'b a']],        // 3 or more [input, expected] pairs typed by hand, with the smallest input
  brute: d => '…',                        // a slow, clearly correct answer, written a different way from `code`
  same: DSA.same.unordered,               // optional: how to compare answers (default: exact JSON)
  run(d) { … return F; },                 // the animation: frames, with F.res = the final answer
});
})();
```

A problem that already has an animation in `js/algos.js` (`XALG.find(a => a.lc === num)`) uses `anim: '<id>'` in place of everything from `fn` down. Only the text is written; the code comes from the animation.

### Inputs must be plain JSON

- Linked list: pass an array, build it in `call` with `DSA.ll.from(d.a)`, return `DSA.ll.to(head)`.
- Tree: pass a level-order array with `null` for a missing child. `DSA.tree.from(d.lv)` / `DSA.tree.to(root)`. For drawing, `buildTree(lv)` gives `{ nodes: [{ v, l, r, x, y }], root }` with index links (−1 for none).
- Class design: `d = { init: [...], ops: [['method', ...args], ...] }`, `call: (C, d) => DSA.ops(C, d)`. `brute` returns the same list of results (`null` for a method that returns nothing).
- More than one right answer: set `same` to `DSA.same.unordered` (any order), `DSA.same.unordered2` (list of lists, any order inside and outside), `DSA.same.approx` (decimals), or your own `(got, want, d) => boolean` that checks `got` is valid.
- If the code changes its input, `call` still gets a fresh copy every time.
- `brute` may use anything in JavaScript (BigInt, sort, JSON), as long as it returns plain JSON.
- The strategy named for a problem is the idea its page teaches. Use the standard best solution that fits that idea; mention other well-known versions in `follow`.

## 3. Animation rules

`run(d)` records frames and returns them:

```js
run(d) {
  const F = [], s = rec(F);
  s(line, note, panels, vars, extra);     // extra: { end: true } on the last frame, { ask: {...} } for Predict mode
  F.res = answer; return F;
}
```

1. `line` is the 1-based index in `code` of the statement that **just ran** in this frame. It must point at a line with a statement, never at a lone `}` or a comment.
2. Frames follow the order in which the real code runs. `run` re-implements the same algorithm as `code`, step for step. Do not animate a different algorithm than the one shown.
3. `note` is one or two short sentences saying what happened and why, with the real values. At most 260 characters.
4. `vars` is a list of `[name, value]` pairs for the variables that matter now.
5. The last frame has `{ end: true }` and states the answer. `F.res` must equal what `code` returns.
6. At least one frame at a real decision carries `ask: { q, right, wrong: [...] }`. The player shuffles the options. `right` and every `wrong` are short strings, all different.
7. Size: a preset makes at most 150 frames, any random input at most 600. Keep `gen` small (arrays of 4 to 9, grids up to 4 × 5, trees up to 9 nodes) so every step fits on screen. For long loops, record the interesting steps only.
8. `run` never changes `d` in a way that breaks a second run; copy first.
9. One frame may cover two or three short statements that belong together (`prev = cur; cur = next`). Point `line` at the last of them.
10. In Predict mode the player asks the question before it shows the frame, so the frame's own note may give the answer.
11. Name things so they cannot be confused: when values can repeat, say "the node at position 2" or use the index, not only the value.
12. `run` must handle every input in `tests`, including an empty one.

### Panels (defined in `js/algos.js`, drawn by `rPanel` in `js/engine.js`)

| Helper | Draws |
|---|---|
| `A(label, values, { cls: i => '', ptrs: [{ n: 'i', i: 3, c: 'p1' }] })` | A row of cells with indexes and pointer arrows below. `ptrs[].i` must be a valid index |
| `B(label, numbers, { cls, ptrs })` | Bars, for heights and prices. Values must be ≥ 0 |
| `L(label, items, kind)` | A list of chips. `kind`: `'list'`, `'stack'` (shows bottom/top) or `'queue'` (shows front) |
| `G(label, rows, { rh, ch })` | A table. `rows` is a list of rows of `{ v, c }`. `rh` / `ch` are optional row and column headings |
| `TM(label, items, lo, hi, mark)` | Intervals on a time line. `items`: `{ a, b, c, lab }` |
| `CH(label, values, next, { cls, ptrs })` | A linked list drawn in array order. `next[i]` is the index node i points to, or −1; one entry per value. Arrows are drawn between neighbours; any other link is listed in words under the row ("other links: 1 → 3"). A last node that points back prints "↩ to index N", so use that for real cycles only. An empty list draws "empty". Redraw in list order once the links are settled |
| `TR(label, tree, cls, lab)` | A binary tree from `buildTree(lv)`. `cls(i)` and `lab(i)` take a node index |
| `GR(label, nodes, edges)` | A graph. `nodes`: `{ id, v, x, y, c, lab }` with x, y from 0 to 1. `edges`: `{ a, b, c, dir, w }` |

Cell colour classes: `on` current, `sel` selected or window, `hit` done or best, `r2` second pointer or region, `out` ruled out, `pre` already processed, `bad` wrong or removed. Pointer colours: `p1`, `p2`, `p3`.

Other helpers: `R(n, lo, hi)` random integers, `pick(array)`, `rec(F)`, `randLevel(n, lo, hi)` random tree, `bstLevel()` random BST, `buildTree`, `toObj(tree)`.

Shown spaces: draw a space as `␣` in a cell so the learner can see it.

## 4. Writing rules (the test enforces most of them)

- Plain, simple English for a reader whose first language is not English. Short sentences (aim for under 25 words; the check fails at 29). Common words. One idea per sentence.
- Banned: utilize, leverage, hence, thus, trivial, obviously, simply, straightforward, aforementioned, whereby. Say the thing directly.
- A hard word (invariant, amortised, monotonic) is allowed only when the interview uses it, and then explain it in the same sentence.
- `ask` is our own summary. Never copy the LeetCode statement. Give no long quoted examples; the presets are the examples.
- Hints go from a question that points the right way, to the key observation, to the method in words. Hints 1 and 2 contain no code. The check treats `;`, `{`, `}`, `=>` and `word(word)` as code, so write "nodes", not "node(s)".
- `idea` explains why the method is correct, not what the code does line by line.
- `traps` are real mistakes with their cause. Not "be careful with edge cases".
- Notes in frames use the actual values: "7 is bigger than 5, so pop 5", not "compare and pop".
- No Hindi and no other second language.
- Code: readable interview JavaScript, the standard best solution, at most 45 lines of at most 92 characters. Comments only where they help.

## 5. The test script

```
node tools/check.js                                   everything
node tools/check.js --file js/problems/arrays-1.js    one file only
node tools/check.js --seed 7 --runs 500               other random inputs
node tools/check.js --strict                          also fail if a problem has no page or no strategy
```

For each problem it: compiles `code` (with `uses`), runs it on the literal `tests`, then on presets and 300 seeded random inputs against `brute`; runs the animation on the same inputs and compares `F.res`; checks every frame line, note, question and panel (no `undefined` or `NaN` in the drawing); and checks the writing rules. For the 77 older animations it runs their own `check`. It also checks that every script `index.html` loads is in the `sw.js` list.

What it cannot check, so a reviewer must: that the explanation is correct and clear, that each note matches the highlighted line, and that `brute` is truly independent of `code`.

## 6. Adding things

- **A problem**: add it to `BANK` and `STRAT`, write `DSA.problem` in the right file (at most 8 problems per file), run the check for that file.
- **A problem file**: wrap in an IIFE, add a `<script src>` after `js/algos.js` in `index.html` and a line in `sw.js`.
- **A strategy card**: append to `TOPICS[..].strat` in `js/data.js` (`n, when, idea, ex, cx, trap, steps`, optional `tpl` and `anim`). Append only: `STRAT` stores indexes.
- **A panel type**: add the helper in `js/algos.js` and the drawing branch in `rPanel`; document it in the table above.

## 7. Release checklist

1. `node tools/check.js` ends with "All green."
2. Serve locally (`python3 -m http.server 8766 --directory .`) and open the changed pages. While testing, the service worker serves old files: unregister it and clear caches in DevTools, or test in a private window.
3. Bump `VERSION` in `sw.js`.
4. Commit. Ask the owner before pushing.

## 8. Known gaps

- Three older labs remain as stand-alone pages (two pointers, sliding window, prefix sums), each with its own copy of the animation code and practice lists without progress sync. The other 15 lab files are redirects; their chooser and quiz are in `js/labs.js`.
- 16 of the 77 older animations in `js/algos.js` show code that does not run as written (rot, kahn, lcs do not parse; median, minwin, koko, heapk, islands, dijk, dsu, edit, kmerge, stones, suggest, wsearch2 call helpers that are not shown). The animations themselves are correct.
- `#selftest` has not been run in a browser since all 323 pages were added. Run it after any large change.
- A few problems sit under a strategy that fits loosely (reviewers named 217 and 383). `STRAT` in `js/data.js` is the place to change that.
- Interview mode judges the topic only, and its timer drifts when the tab is in the background.
- Re-solve is a single box; there is no 3 / 10 / 30 day review schedule.
- "Today" for progress is in UTC.
