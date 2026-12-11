# DSA interview handbook

A static course for learning data structures and algorithms and passing coding interviews: 19 topics, 323 problems, each with a written explanation and a step-by-step animation. No build step, no dependencies. It is served as plain files (GitHub Pages) and works offline.

## Files

| Path | Holds |
|---|---|
| `index.html` | Shell, styles and all view code (hash router: `#t-<topic>`, `#p-<slug>`, `#bank`, `#maps`, `#interview`, `#glossary`, `#cheat`) |
| `js/data.js` | `BANK` (problems), `TOPICS` (strategy cards), `TPL` (tested templates), `FAM`, `THEORY`, `GLOSS`, `STRAT` (problem number → strategy) |
| `js/engine.js` | `rPanel` (draws one panel) and the `DSA` registry and helpers. No DOM, so node loads it |
| `js/algos.js` | The 77 older strategy animations (`XALG`) and the panel helpers `A L G B TM CH TR GR` |
| `js/problems/*.js` | One `DSA.problem({...})` per problem. `arrays-1.js` is the model file |
| `labs/*.html` | Older stand-alone practice pages |
| `tools/check.js` | The test script |
| `sw.js` | Offline cache: a file list and a `VERSION` |

## Rules

1. No build step. Plain `<script src>` files that share one global scope, so wrap every problem file in `(() => { ... })();` and never add a new top-level name.
2. Run `node tools/check.js` before every commit. It must end with "All green."
3. A new file under `js/` needs a `<script>` tag in `index.html` and a line in `sw.js`. Any change to a served file needs a `VERSION` bump in `sw.js`, or returning visitors keep the old copy.
4. Plain, simple English. Short sentences, common words, one idea per sentence. No Hindi (removed by the owner's decision).
5. Problem statements are written in our own words, one or two sentences. Never copy LeetCode text.
6. The code shown to the learner is the code the test runs. Never show code that was not run.
7. Never push without asking: pushing publishes the site.

How to add a problem, a strategy or an animation, and how the checks work: `.claude/skills/dsa-course/SKILL.md`.
