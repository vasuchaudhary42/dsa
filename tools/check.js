#!/usr/bin/env node
// Test script for the DSA handbook. Dev only: it is not shipped to the offline cache.
//
//   node tools/check.js            run everything
//   node tools/check.js --seed 7   use another random seed (default 1)
//   node tools/check.js --runs 300 random inputs per animation (default 300)
//   node tools/check.js --file js/problems/arrays.js   check one problem file only
//   node tools/check.js --strict   also fail when a problem has no page or no strategy
//
// Loads js/data.js, js/engine.js and js/algos.js the way the page does, checks every
// animation against its own `check`, and sends every frame through the renderer.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const arg = (name, dflt) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : dflt; };
const SEED = Number(arg('seed', 1));
const RUNS = Number(arg('runs', 300));

// Small seeded generator, so a failure can be repeated with the same seed.
function seeded(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const clone = d => JSON.parse(JSON.stringify(d));

function loadLibrary() {
  const rnd = seeded(SEED);
  const math = Object.create(Math); math.random = rnd;
  const ctx = vm.createContext({ console, Math: math, JSON });
  // Same files, same order, as index.html loads them. Top-level names are shared, as in a browser.
  for (const f of ['js/data.js', 'js/engine.js', 'js/algos.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f, timeout: 30000 });
  vm.runInContext('globalThis.__X = XALG; globalThis.__TPL = TPL; globalThis.__rPanel = rPanel; globalThis.__BANK = BANK;', ctx);
  // Templates may use the shared Heap class.
  vm.runInContext(ctx.__TPL.Heap.code + '\n;globalThis.Heap = Heap;', ctx);
  const T = {};
  for (const [k, v] of Object.entries(ctx.__TPL)) T[k] = vm.runInContext(`(() => { ${v.code}\n; return ${k}; })()`, ctx);
  return { algos: ctx.__X, T, rPanel: ctx.__rPanel, ctx };
}

// Every local file a page loads must be in the offline list of sw.js, and every listed file must exist.
function checkOfflineList() {
  const issues = [];
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const files = JSON.parse(sw.slice(sw.indexOf('['), sw.indexOf('];') + 1));
  for (const f of files) if (f !== './' && !fs.existsSync(path.join(ROOT, f))) issues.push('sw.js lists a missing file: ' + f);
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) if (!files.includes(m[1])) issues.push('index.html loads ' + m[1] + ' but sw.js does not list it');
  return issues;
}

function checkAnimation(a, T, rPanel) {
  const issues = new Set();
  const inputs = (a.presets || []).map(clone);
  for (let i = 0; i < RUNS; i++) inputs.push(a.gen());
  for (const d of inputs) {
    const tag = JSON.stringify(d).slice(0, 140);
    let F;
    try { F = a.run(clone(d)); } catch (e) { issues.add(`run threw "${e.message}" for ${tag}`); continue; }
    if (!F.length) { issues.add('no frames for ' + tag); continue; }
    F.forEach(f => {
      if (!(f.line >= 1 && f.line <= a.code.length)) issues.add(`frame line ${f.line} is outside the code (1..${a.code.length})`);
      if (!f.note) issues.add('frame with an empty note');
      for (const p of f.panels || []) {
        let h = '';
        try { h = rPanel(p); } catch (e) { issues.add(`renderer threw on a "${p.t}" panel: ${e.message}`); continue; }
        if (!h) issues.add(`renderer gave nothing for a "${p.t}" panel`);
        if (/undefined|NaN/.test(h)) issues.add(`"${p.t}" panel "${p.label}" renders undefined or NaN`);
      }
    });
    if (!F[F.length - 1].end) issues.add('last frame is not marked as the end');
    if (a.check) {
      let ok;
      try { ok = a.check.length >= 2 ? a.check(d, F, T) : a.check(d)(F); } catch (e) { issues.add(`check threw "${e.message}" for ${tag}`); continue; }
      if (!ok) issues.add(`wrong answer for ${tag}: got ${JSON.stringify(F.res).slice(0, 80)}`);
    }
  }
  return [...issues];
}

// ---------------------------------------------------------------------------
// Problems (js/problems/*.js)
// ---------------------------------------------------------------------------
const BANNED = /\b(utili[sz]e|leverage|hence|thus|trivial(ly)?|obviously|simply|straightforward|aforementioned|whereby)\b/i;
const words = t => t.trim().split(/\s+/).filter(Boolean).length;
function textIssues(label, t, maxWords) {
  const out = [];
  if (typeof t !== 'string' || !t.trim()) return [`${label} is empty`];
  if (/[ऀ-ॿ]/.test(t)) out.push(`${label} has Hindi text`);
  if (BANNED.test(t)) out.push(`${label} uses a banned word ("${t.match(BANNED)[0]}"): say it plainly`);
  for (const sen of t.split(/(?<=[.!?])\s+/)) if (words(sen) > 28) out.push(`${label} has a sentence over 28 words: "${sen.slice(0, 60)}…"`);
  if (maxWords && words(t) > maxWords) out.push(`${label} is over ${maxWords} words`);
  return out;
}

function loadProblems(ctx, only) {
  const dir = path.join(ROOT, 'js/problems');
  let files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort() : [];
  if (only) files = files.filter(f => only.includes(f));   // one file: do not load its siblings, another author may be mid-write
  const owner = {}, issues = [];
  for (const f of files) {
    const before = new Set(Object.keys(vm.runInContext('DSA.problems', ctx)));
    try { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: 'js/problems/' + f, timeout: 30000 }); }
    catch (e) { issues.push(`js/problems/${f} does not load: ${e.message}`); continue; }
    for (const k of Object.keys(vm.runInContext('DSA.problems', ctx))) if (!before.has(k)) owner[k] = f;
  }
  return { files: only ? files.filter(f => only.includes(f)) : files, owner, issues };
}

function checkProblem(p, ctx, rPanel) {
  const out = [], bank = ctx.__BANK.find(b => b.num === p.num);
  if (!bank) return [`${p.num} is not in BANK`];
  out.push(...textIssues('ask', p.ask, 45));
  for (const k of ['signals', 'hints', 'steps', 'traps']) { if (!Array.isArray(p[k]) || !p[k].length) out.push(`${k} is missing`); else p[k].forEach((x, i) => out.push(...textIssues(`${k}[${i}]`, x, k === 'hints' ? 40 : 0))); }
  if (Array.isArray(p.hints) && p.hints.length !== 3) out.push('there must be exactly 3 hints');
  if (Array.isArray(p.hints)) p.hints.slice(0, 2).forEach((h, i) => { if (/[;{}]|=>|\w\(\w*\)/.test(h.replace(/\bO\([^)]*\)/g, ''))) out.push(`hints[${i}] contains code; the first two hints must not give the code away`); });
  out.push(...textIssues('idea', p.idea), ...textIssues('cx', p.cx));
  if (p.follow) out.push(...textIssues('follow', p.follow));
  if (p.anim) { if (!ctx.__X.find(a => a.id === p.anim)) out.push(`anim "${p.anim}" does not exist`); return out; }
  for (const k of ['fn', 'code', 'call', 'presets', 'gen', 'tests', 'brute', 'run']) if (!p[k]) out.push(`${k} is missing`);
  if (out.some(x => x.endsWith('is missing'))) return out;
  p.code.forEach((ln, i) => { if (ln.length > 92) out.push(`code line ${i + 1} is over 92 characters`); });
  if (p.code.length > 45) out.push('code is over 45 lines');
  let f;
  try { f = vm.runInContext(`(() => { ${(p.uses || []).map(u => TPLCODE(ctx, u)).join('\n')}\n${p.code.join('\n')}\n; return ${p.fn}; })()`, ctx, { timeout: 5000 }); }
  catch (e) { return out.concat(`code does not compile: ${e.message}`); }
  const same = p.same || ((a, b) => JSON.stringify(a) === JSON.stringify(b));
  const safe = fn => { ctx.__job = fn; return vm.runInContext('__job()', ctx, { timeout: 3000 }); };
  const show = v => { try { return JSON.stringify(v).slice(0, 90); } catch (e) { return String(v); } };
  if (p.tests.length < 3) out.push('needs at least 3 literal tests');
  for (const [d, want] of p.tests) {
    try { const got = safe(() => p.call(f, clone(d))); if (!same(got, want, d)) out.push(`literal test fails for ${show(d)}: code gave ${show(got)}, expected ${show(want)}`); }
    catch (e) { out.push(`code threw "${e.message}" on literal test ${show(d)}`); }
    try { const b = safe(() => p.brute(clone(d))); if (!same(b, want, d)) out.push(`brute disagrees with literal test ${show(d)}: ${show(b)} vs ${show(want)}`); } catch (e) { out.push(`brute threw "${e.message}" on ${show(d)}`); }
  }
  const inputs = p.presets.map(d => [clone(d), true]).concat(p.tests.map(t => [clone(t[0]), false]));
  const seen = new Set();
  for (let i = 0; i < RUNS; i++) { let d; try { d = safe(() => p.gen()); } catch (e) { out.push(`gen threw "${e.message}"`); break; } inputs.push([d, false]); seen.add(JSON.stringify(d)); }
  if (seen.size < Math.min(20, RUNS / 4)) out.push(`gen makes only ${seen.size} different inputs in ${RUNS} tries`);
  let asks = 0, fails = 0;
  for (const [d, isPreset] of inputs) {
    if (fails > 3) break;
    const tag = show(d); let want, got, F;
    try { JSON.parse(JSON.stringify(d)); } catch (e) { out.push('an input is not plain JSON'); fails++; continue; }
    try { want = safe(() => p.brute(clone(d))); } catch (e) { out.push(`brute threw "${e.message}" for ${tag}`); fails++; continue; }
    try { got = safe(() => p.call(f, clone(d))); } catch (e) { out.push(`code threw "${e.message}" for ${tag}`); fails++; continue; }
    if (!same(got, want, d)) { out.push(`code is wrong for ${tag}: gave ${show(got)}, brute says ${show(want)}`); fails++; continue; }
    try { F = safe(() => p.run(clone(d))); } catch (e) { out.push(`run threw "${e.message}" for ${tag}`); fails++; continue; }
    if (!F || !F.length) { out.push(`run gave no frames for ${tag}`); fails++; continue; }
    if (!same(F.res, want, d)) { out.push(`animation result is wrong for ${tag}: F.res = ${show(F.res)}, expected ${show(want)}`); fails++; }
    if (isPreset && F.length > 150) out.push(`preset ${tag} makes ${F.length} frames; keep presets under 150`);
    if (F.length > 600) out.push(`${F.length} frames for ${tag}; make gen smaller`);
    if (!F[F.length - 1].end) out.push('last frame is not marked { end: true }');
    F.forEach(fr => {
      const ln = p.code[fr.line - 1];
      if (ln === undefined) out.push(`frame line ${fr.line} is outside the code`);
      else if (!/[A-Za-z0-9]/.test(ln.replace(/\/\/.*$/, ''))) out.push(`frame points at line ${fr.line}, which has no statement ("${ln.trim()}")`);
      if (!fr.note) out.push('frame with an empty note'); else if (fr.note.length > 260) out.push(`note over 260 characters: "${fr.note.slice(0, 50)}…"`);
      if (fr.ask) { asks++; const k = fr.ask; if (!k.q || k.right === undefined || !Array.isArray(k.wrong) || !k.wrong.length) out.push('ask must be { q, right, wrong: [...] }'); }
      for (const pn of fr.panels || []) { let h = ''; try { h = rPanel(pn); } catch (e) { out.push(`renderer threw on a "${pn.t}" panel: ${e.message}`); continue; } if (!h) out.push(`unknown panel type "${pn.t}"`); if (/undefined|NaN/.test(h)) out.push(`"${pn.t}" panel "${pn.label}" renders undefined or NaN for ${tag}`); }
    });
  }
  if (!asks) out.push('no Predict question: add ask: { q, right, wrong } to at least one frame at a real decision');
  return [...new Set(out)];
}
function TPLCODE(ctx, key) { const t = ctx.__TPL[key]; if (!t) throw new Error('uses: unknown helper ' + key); return t.code; }

function main() {
  const only = process.argv.includes('--file') ? [path.basename(arg('file'))] : null;
  const { algos, T, rPanel, ctx } = loadLibrary();
  let bad = 0, runs = 0;
  if (!only) for (const a of algos) {
    const issues = checkAnimation(a, T, rPanel);
    runs += (a.presets || []).length + RUNS;
    if (issues.length) { bad++; console.log(`FAIL ${a.id} (LC ${a.lc})`); issues.slice(0, 5).forEach(x => console.log('     ' + x)); }
  }
  // Shown code of the older animations: all of it must parse, and the repaired listings must give the animation's answer.
  if (!only) {
    const LISTING = vm.runInContext('LISTING', ctx);
    for (const al of algos) {
      const src = al.code.join('\n'), name = (src.match(/^(?:function|class) +(\w+)/m) || [])[1];
      let f;
      try { f = vm.runInContext(`(() => { ${src}\n; return ${name}; })()`, ctx, { timeout: 5000 }); } catch (e) { if (LISTING[al.id] || /SyntaxError/.test(e.name)) { bad++; console.log(`FAIL ${al.id}: shown code does not compile: ${e.message}`); } continue; }
      if (!LISTING[al.id]) continue;
      for (const d of al.presets) { try { const got = LISTING[al.id](f, clone(d)), want = al.run(clone(d)).res; const norm = v => JSON.stringify(Array.isArray(v) && al.id === 'wsearch2' ? v.slice().sort() : v); if (norm(got) !== norm(want)) { bad++; console.log(`FAIL ${al.id}: shown code gives ${JSON.stringify(got)}, animation gives ${JSON.stringify(want)}`); } } catch (e) { bad++; console.log(`FAIL ${al.id}: shown code threw ${e.message}`); } }
    }
  }
  const lp = loadProblems(ctx, only);
  lp.issues.forEach(x => { bad++; console.log('FAIL ' + x); });
  const probs = vm.runInContext('DSA.problems', ctx); let pc = 0, pbad = 0;
  for (const num of Object.keys(probs)) {
    if (only && !only.includes(lp.owner[num])) continue;
    pc++; const issues = checkProblem(probs[num], ctx, rPanel);
    if (issues.length) { pbad++; console.log(`FAIL problem ${num} (${lp.owner[num]})`); issues.slice(0, 8).forEach(x => console.log('     ' + x)); }
  }
  bad += pbad;
  const strat = vm.runInContext('STRAT', ctx);
  const missing = ctx.__BANK.filter(b => !probs[b.num]), noStrat = ctx.__BANK.filter(b => !strat[b.num]);
  if (!only) {
    const off = checkOfflineList(); off.forEach(x => console.log('FAIL offline list: ' + x)); bad += off.length;
    console.log(`\n${algos.length} animations, ${Object.keys(T).length} templates, ${runs} runs, seed ${SEED}.`);
    console.log(`Coverage: ${ctx.__BANK.length - missing.length} of ${ctx.__BANK.length} problems have a page; ${ctx.__BANK.length - noStrat.length} have a strategy.`);
    if (process.argv.includes('--strict') && (missing.length || noStrat.length)) { bad++; console.log('FAIL --strict: every problem needs a page and a strategy'); }
  }
  console.log(`${pc} problem pages checked, ${pbad} with issues. ${bad ? 'FAILED' : 'All green.'}`);
  process.exit(bad ? 1 : 0);
}
main();
