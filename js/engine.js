// Renderer: turns one panel of an animation frame into HTML. No DOM, so node can load it.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function cw(n) { return n <= 8 ? 44 : n <= 10 ? 38 : n <= 13 ? 32 : 26; }
function ptrLane(ptrs, W, w) { if (!ptrs.length) return ''; w = w || W; const rows = ptrs.map((p, r) => `<div class="lptr ${p.c}" style="left:${p.i * W}px;top:${r * 26}px;width:${w}px">▲ ${esc(p.n)}</div>`).join(''); return `<div class="llane" style="height:${ptrs.length * 26}px">${rows}</div>`; }
function rPanel(p) {
  const lab = p.label ? `<div class="plab">${esc(p.label)}</div>` : '';
  if (p.t === 'arr') { const w = cw(p.cells.length), W = w + 5; return `<div class="panel">${lab}<div class="lrow" style="--w:${w}px">${p.cells.map(c => `<div class="lc ${c.c}">${esc(c.v)}</div>`).join('')}</div><div class="lrow lidx" style="--w:${w}px">${p.cells.map((_, i) => `<span>${i}</span>`).join('')}</div>${ptrLane(p.ptrs, W)}</div>`; }
  if (p.t === 'bars') { const w = cw(p.vals.length), W = w + 5, mx = Math.max(1, ...p.vals), u = 110 / mx; return `<div class="panel">${lab}<div class="lbars" style="--w:${w}px">${p.vals.map((v, i) => `<div class="lbc"><div class="lb ${p.cls(i)}" style="height:${v * u}px"></div><div class="lbv" style="bottom:${v * u + 2}px">${v}</div></div>`).join('')}</div><div class="lrow lidx" style="--w:${w}px">${p.vals.map((_, i) => `<span>${i}</span>`).join('')}</div>${ptrLane(p.ptrs, W)}</div>`; }
  if (p.t === 'list') { const pre = p.kind === 'stack' ? '<span class="muted">bottom</span>' : p.kind === 'queue' ? '<span class="muted">front</span>' : ''; const post = p.kind === 'stack' ? '<span class="muted">top</span>' : ''; return `<div class="panel">${lab}<div class="lchips">${pre}${p.items.length ? p.items.map(x => `<span class="lchip">${esc(x)}</span>`).join('') : '<span class="muted">empty</span>'}${post}</div></div>`; }
  if (p.t === 'grid') { const head = p.ch ? `<tr>${p.rh ? '<th></th>' : ''}${p.ch.map(x => `<th>${esc(x)}</th>`).join('')}</tr>` : ''; return `<div class="panel">${lab}<div class="tw"><table class="lgrid">${head}${p.rows.map((r, i) => `<tr>${p.rh ? `<th>${esc(p.rh[i])}</th>` : ''}${r.map(c => `<td class="${c.c}">${esc(c.v)}</td>`).join('')}</tr>`).join('')}</table></div></div>`; }
  if (p.t === 'time') { const span = Math.max(1, p.hi - p.lo), X = v => ((v - p.lo) / span * 100); return `<div class="panel">${lab}<div class="ltime">${p.items.length ? p.items.map(it => `<div class="ltr"><div class="ltb ${it.c}" style="left:${X(it.a)}%;width:${Math.max(1.5, X(it.b) - X(it.a))}%"><span>${esc(it.lab)}</span></div></div>`).join('') : '<div class="muted">empty</div>'}${p.mark !== undefined && p.mark !== null ? `<div class="ltm" style="left:${X(p.mark)}%"></div>` : ''}<div class="ltax"><span>${p.lo}</span><span>${p.hi}</span></div></div></div>`; }
  if (p.t === 'chain') { const n = p.nodes.length; let h = ''; if (!n) return `<div class="panel">${lab}<div class="muted">empty</div></div>`;
      const far = []; for (let i = 0; i < n - 1; i++) { const t = p.next[i]; if (t === i + 1 || (t === i - 1 && i > 0)) continue; if (t === -1 || t === undefined || t === null) { if (i > 0) far.push(`${p.nodes[i].v} → ∅`); } else if (p.nodes[t]) far.push(`${p.nodes[i].v} → ${p.nodes[t].v}`); } for (let i = 0; i < n; i++) { h += `<div class="lnode ${p.nodes[i].c}">${esc(p.nodes[i].v)}</div>`; if (i < n - 1) { const r = p.next[i] === i + 1, l = p.next[i + 1] === i; h += `<div class="larw">${r && l ? '⇄' : r ? '→' : l ? '←' : ' '}</div>`; } }
      const last = p.next[n - 1], tail = last === -1 ? '→ ∅' : last === n - 2 ? '' : `↩ to index ${last}`; const head0 = `<span class="lhd">${p.next[0] === -1 && n > 1 ? '∅ ←' : ''}</span>`;
      const W = 58; return `<div class="panel">${lab}<div class="lchain">${head0}${h}<span class="muted" style="margin-left:6px">${tail}</span></div>${far.length ? `<div class="muted" style="font-size:13px;margin:2px 0 0 36px">other links: ${esc(far.join(' · '))}</div>` : ''}<div style="margin-left:36px">${ptrLane(p.ptrs, W, 40)}</div></div>`; }
  if (p.t === 'tree') { if (!p.nodes.length) return `<div class="panel">${lab}<div class="muted">empty</div></div>`; const mxx = Math.max(...p.nodes.map(n => n.x)), mxy = Math.max(...p.nodes.map(n => n.y)), sx = 46, sy = 62, Wd = (mxx + 1) * sx + 20, Ht = (mxy + 1) * sy + 20, P = n => [n.x * sx + 10 + sx / 2, n.y * sy + 28];
      const byId = Object.fromEntries(p.nodes.map(n => [n.id, n]));
      return `<div class="panel">${lab}<div class="tw"><svg class="lsvg" width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}">${p.edges.map(([a, b]) => { const A2 = P(byId[a]), B2 = P(byId[b]); return `<line x1="${A2[0]}" y1="${A2[1]}" x2="${B2[0]}" y2="${B2[1]}" class="le"/>`; }).join('')}${p.nodes.map(n => { const [x, y] = P(n); return `<g class="ln ${n.c}"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 5}" text-anchor="middle">${esc(n.v)}</text>${n.lab ? `<text class="ll" x="${x}" y="${y + 33}" text-anchor="middle">${esc(n.lab)}</text>` : ''}</g>`; }).join('')}</svg></div></div>`; }
  if (p.t === 'graph') { const Wd = 460, Ht = 300, P = n => [30 + n.x * (Wd - 60), 26 + n.y * (Ht - 60)]; const byId = Object.fromEntries(p.nodes.map(n => [n.id, n]));
      return `<div class="panel">${lab}<div class="tw"><svg class="lsvg" width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}"><defs><marker id="lar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="lam"/></marker></defs>${p.edges.map(e => { const A2 = P(byId[e.a]), B2 = P(byId[e.b]); const dx = B2[0] - A2[0], dy = B2[1] - A2[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len; const x1 = A2[0] + ux * 19, y1 = A2[1] + uy * 19, x2 = B2[0] - ux * 21, y2 = B2[1] - uy * 21; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="le ${e.c}" ${e.dir ? 'marker-end="url(#lar)"' : ''}/>${e.w !== undefined ? `<text class="lw" x="${(x1 + x2) / 2 - uy * 10}" y="${(y1 + y2) / 2 + ux * 10 + 4}" text-anchor="middle">${e.w}</text>` : ''}`; }).join('')}${p.nodes.map(n => { const [x, y] = P(n); return `<g class="ln ${n.c}"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 5}" text-anchor="middle">${esc(n.v)}</text>${n.lab ? `<text class="ll" x="${x}" y="${y + 34}" text-anchor="middle">${esc(n.lab)}</text>` : ''}</g>`; }).join('')}</svg></div></div>`; }
  return '';
}

// ---------------------------------------------------------------------------
// DSA: the registry every js/problems/*.js file writes into, plus small helpers.
// One call per problem: DSA.problem({ num, ask, signals, hints, idea, steps, cx, traps, follow, ... }).
// A problem either reuses an existing animation (anim: '<id>') or brings its own
// { fn, code, call, presets, gen, tests, brute, run }. See .claude/skills/dsa-course/SKILL.md.
// ---------------------------------------------------------------------------
const DSA = {
  problems: {},
  problem(p) {
    if (DSA.problems[p.num]) throw new Error('DSA.problem: ' + p.num + ' is registered twice');
    DSA.problems[p.num] = p;
  },
  // Linked lists as plain objects { val, next }.
  ll: {
    from(a) { let head = null; for (let i = a.length - 1; i >= 0; i--) head = { val: a[i], next: head }; return head; },
    to(head) { const out = []; let guard = 0; while (head && guard++ < 10000) { out.push(head.val); head = head.next; } return out; },
  },
  // Binary trees as { val, left, right }, written as a level-order array with null for a missing child.
  tree: {
    from(lv) {
      if (!lv.length || lv[0] === null) return null;
      const root = { val: lv[0], left: null, right: null }, q = [root]; let i = 1, h = 0;
      while (i < lv.length && h < q.length) {
        const n = q[h++];
        if (i < lv.length && lv[i] !== null) { n.left = { val: lv[i], left: null, right: null }; q.push(n.left); } i++;
        if (i < lv.length && lv[i] !== null) { n.right = { val: lv[i], left: null, right: null }; q.push(n.right); } i++;
      }
      return root;
    },
    to(root) {
      if (!root) return []; const out = [], q = [root]; let h = 0;
      while (h < q.length) { const n = q[h++]; if (!n) { out.push(null); continue; } out.push(n.val); q.push(n.left, n.right); }
      while (out.length && out[out.length - 1] === null) out.pop();
      return out;
    },
  },
  // Class-design problems: d = { init: [...], ops: [['method', ...args], ...] }. Returns the list of results.
  ops(Cls, d) { const o = new Cls(...(d.init || [])); return d.ops.map(([m, ...args]) => { const r = o[m](...args); return r === undefined ? null : r; }); },
  // Comparators for answers that are right in more than one form.
  same: {
    exact: (a, b) => JSON.stringify(a) === JSON.stringify(b),
    unordered: (a, b) => Array.isArray(a) && Array.isArray(b) && JSON.stringify(a.map(x => JSON.stringify(x)).sort()) === JSON.stringify(b.map(x => JSON.stringify(x)).sort()),
    unordered2: (a, b) => { const n = x => Array.isArray(x) ? x.map(y => JSON.stringify(Array.isArray(y) ? y.slice().sort() : y)).sort() : null; return Array.isArray(a) && Array.isArray(b) && JSON.stringify(n(a)) === JSON.stringify(n(b)); },
    approx: (a, b) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-6,
  },
  // What the player needs to play a problem: its own animation, or the existing one it points at.
  playable(num) {
    const p = DSA.problems[num]; if (!p) return null;
    if (p.anim) { const a = XALG.find(x => x.id === p.anim); return a ? Object.assign({}, a, { num }) : null; }
    if (!p.run) return null;
    return { id: 'p' + num, num, lc: num, name: p.name || '', code: p.code, presets: p.presets, gen: p.gen, run: p.run };
  },
};
