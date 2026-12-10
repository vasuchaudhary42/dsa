#!/usr/bin/env node
// Test script for the DSA handbook. Dev only: it is not shipped to the offline cache.
//
//   node tools/check.js            run everything
//   node tools/check.js --seed 7   use another random seed (default 1)
//   node tools/check.js --runs 300 random inputs per animation (default 300)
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

function main() {
  const { algos, T, rPanel } = loadLibrary();
  let bad = 0, runs = 0;
  for (const a of algos) {
    const issues = checkAnimation(a, T, rPanel);
    runs += (a.presets || []).length + RUNS;
    if (issues.length) { bad++; console.log(`FAIL ${a.id} (LC ${a.lc})`); issues.slice(0, 5).forEach(x => console.log('     ' + x)); }
  }
  const off = checkOfflineList(); off.forEach(x => console.log('FAIL offline list: ' + x)); bad += off.length;
  console.log(`\n${algos.length} animations, ${Object.keys(T).length} templates, ${runs} runs, seed ${SEED}: ${algos.length - bad} pass, ${bad} fail.`);
  process.exit(bad ? 1 : 0);
}
main();
