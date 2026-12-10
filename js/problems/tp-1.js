// Two pointers, part 1: two pointers that start at both ends and move towards each other.
// Rules are in .claude/skills/dsa-course/SKILL.md. Check with: node tools/check.js --file js/problems/tp-1.js
(() => {
const chars = s => s.split('').map(c => (c === ' ' ? '␣' : c));
const shown = c => (c === ' ' ? '␣' : c);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Pointer arrows for l and r. An index outside the array gets no arrow.
const lr = (l, r, n) => [{ n: 'l', i: l, c: 'p1' }, { n: 'r', i: r, c: 'p2' }].filter(p => p.i >= 0 && p.i < n);

DSA.problem({
  num: 11,
  ask: 'Each number is the height of a wall. Pick two walls. They hold water up to the shorter wall, across the distance between them. Return the largest amount of water any two walls can hold.',
  signals: ['The answer is a pair of positions, and its value depends on the distance between them.', 'Checking every pair is O(n²), and the array is too long for that.'],
  hints: ['Start with the two outer walls. They are the widest pair. What must improve for a narrower pair to hold more water?', 'The water level is set by the shorter wall. If you keep the shorter wall and move the other one, the area can only shrink.', 'Put l on the first wall and r on the last. Record the area. Then move the pointer on the shorter wall one step inward. Stop when they meet.'],
  idea: 'Take the shorter of the two walls. Any other partner between the pointers gives a narrower pair, and the water cannot rise above this wall. So no such pair beats the current one. That wall is finished and its pointer can move. No pair that could win is ever skipped.',
  steps: ['Set l = 0, r = n − 1 and best = 0.', 'The area is the shorter of the two walls times r − l.', 'Keep the larger of best and this area.', 'Move l right if the left wall is shorter. Otherwise move r left.', 'Repeat while l < r, then return best.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Moving the taller wall. The shorter wall still limits the water and the width got smaller, so nothing can improve.', 'Using the taller wall or the sum of both walls as the water level. The level is the shorter wall.', 'Using r − l + 1 as the width. The width is the distance between the walls, r − l.'],
  follow: 'They ask why it is safe to drop the shorter wall. Answer: its partner now is the farthest wall still in play, and that wall is at least as tall. So this is the best pair the shorter wall can ever make. Problem 42 looks similar but sums water over every bar.',
  fn: 'maxArea',
  code: [
    'function maxArea(height) {',
    '  let l = 0, r = height.length - 1, best = 0;',
    '  while (l < r) {',
    '    const area = Math.min(height[l], height[r]) * (r - l);',
    '    best = Math.max(best, area);',
    '    if (height[l] < height[r]) l++;      // the shorter wall can do no better',
    '    else r--;',
    '  }',
    '  return best;',
    '}',
  ],
  call: (f, d) => f(d.height),
  presets: [{ height: [1, 8, 6, 2, 5, 4, 8, 3, 7] }, { height: [4, 3, 2, 1, 4] }, { height: [1, 2, 1] }],
  gen: () => ({ height: R(2 + Math.floor(Math.random() * 7), 0, 9) }),
  tests: [[{ height: [1, 8, 6, 2, 5, 4, 8, 3, 7] }, 49], [{ height: [1, 1] }, 1], [{ height: [4, 3, 2, 1, 4] }, 16], [{ height: [1, 2, 1] }, 2], [{ height: [0, 5] }, 0]],
  brute: d => { let best = 0; d.height.forEach((a, i) => d.height.forEach((b, j) => { if (j > i) best = Math.max(best, (a < b ? a : b) * (j - i)); })); return best; },
  run(d) {
    const h = d.height, n = h.length, F = [], s = rec(F); let l = 0, r = n - 1, best = 0, bl = -1, br = -1, asked = 0;
    const show = () => [B('height', h, { cls: x => (x === l || x === r ? 'on' : x === bl || x === br ? 'hit' : x < l || x > r ? 'out' : ''), ptrs: lr(l, r, n) })];
    const vars = extra => [['l', l], ['r', r]].concat(extra || [], [['best', best]]);
    s(2, `Start with the widest pair: l on wall 0 and r on wall ${r}. No area is recorded yet, so best = 0.`, show(), vars());
    while (l < r) {
      const low = Math.min(h[l], h[r]), area = low * (r - l);
      s(4, `Walls ${h[l]} and ${h[r]} hold water up to ${low}. The width is ${r} − ${l} = ${r - l}. Area = ${low} × ${r - l} = ${area}.`, show(), vars([['area', area]]));
      const was = best;
      if (area > best) { best = area; bl = l; br = r; }
      s(5, area > was ? `${area} is larger than ${was}, so best = ${area}.` : `${area} is not larger than ${was}, so best stays ${best}.`, show(), vars([['area', area]]));
      const left = h[l] < h[r], a = h[l], b = h[r];
      const ask = a === b || asked++ >= 5 ? {} : { ask: { q: `The left wall is ${a} and the right wall is ${b}. Which pointer moves inward?`, right: left ? 'l, on the left wall' : 'r, on the right wall', wrong: [left ? 'r, on the right wall' : 'l, on the left wall', 'Both pointers'] } };
      if (left) { l++; s(6, `The left wall ${a} is shorter than ${b}. No narrower pair can do better with it, so l moves to index ${l}.`, show(), vars(), ask); }
      else { r--; s(7, a === b ? `Both walls are ${a}. Neither is shorter, and either one could move. The code moves r, to index ${r}.` : `The right wall ${b} is shorter than ${a}. No narrower pair can do better with it, so r moves to index ${r}.`, show(), vars(), ask); }
    }
    s(9, best ? `l and r met, so every useful pair was checked. The answer is ${best}, from the walls at indexes ${bl} and ${br}.` : 'l and r met. No pair holds any water, so the answer is 0.', show(), [['best', best]], { end: true });
    F.res = best; return F;
  },
});

DSA.problem({
  num: 15,
  ask: 'Find every group of three values in an array that adds up to 0. The three values must come from three different positions. The answer must not hold the same triplet twice.',
  signals: ['Three values must reach a target sum, and O(n²) time is accepted.', 'Only the values matter, not their positions, so sorting is allowed.', 'The words "no duplicate triplets" mean equal values must be skipped.'],
  hints: ['If you fix one value, what do the other two values have to add up to? You have met that smaller problem before.', 'Sort the array. For a fixed first value, a pointer at each end of the rest can find every pair with the needed sum.', 'Sort. For each anchor, put l right after it and r at the end. Sum too small: l moves right. Too large: r moves left. Zero: save, move both. Skip equal values.'],
  idea: 'After sorting, fix the smallest value of the triplet as an anchor. The rest is a pair sum in a sorted range. A sum that is too small can only grow by moving l right. A sum that is too large can only shrink by moving r left. Equal values sit together, so skipping them removes every repeat.',
  steps: ['Sort the array.', 'For each index i: stop if nums[i] is above 0. Skip i if it equals the value before it.', 'Set l = i + 1 and r = n − 1.', 'If the sum of the three is below 0, move l right. If it is above 0, move r left.', 'If it is 0, save the triplet and move both pointers. Then move l past values equal to the one just used.', 'Return the saved triplets.'],
  cx: 'O(n²) time: sorting is O(n log n), then one O(n) scan for each anchor. O(1) extra space besides the answer and the sort.',
  traps: ['Not skipping an anchor that equals the one before. The same triplets are found again.', 'Stopping the inner loop after the first triplet. One anchor can have several pairs.', 'After a hit, moving both pointers but not skipping equal values. [−2, 0, 0, 2, 2] then gives the same triplet twice.', 'Using a set of strings to remove repeats. It works, but interviewers expect the skip.'],
  follow: '3Sum Closest (16) uses the same loop and keeps the sum nearest to the target. 4Sum (18) adds one more outer loop. A hash set per anchor also gives O(n²) but needs extra space.',
  fn: 'threeSum',
  code: [
    'function threeSum(nums) {',
    '  nums.sort((a, b) => a - b);',
    '  const res = [];',
    '  for (let i = 0; i < nums.length - 2; i++) {',
    '    if (nums[i] > 0) break;                           // three values above 0 never sum to 0',
    '    if (i > 0 && nums[i] === nums[i - 1]) continue;   // same anchor as before',
    '    let l = i + 1, r = nums.length - 1;',
    '    while (l < r) {',
    '      const sum = nums[i] + nums[l] + nums[r];',
    '      if (sum < 0) l++;',
    '      else if (sum > 0) r--;',
    '      else {',
    '        res.push([nums[i], nums[l], nums[r]]);',
    '        l++; r--;',
    '        while (l < r && nums[l] === nums[l - 1]) l++;   // skip equal values',
    '      }',
    '    }',
    '  }',
    '  return res;',
    '}',
  ],
  call: (f, d) => f(d.nums),
  presets: [{ nums: [-1, 0, 1, 2, -1, -4] }, { nums: [-2, 0, 0, 2, 2] }, { nums: [0, 0, 0, 0] }],
  gen: () => ({ nums: R(3 + Math.floor(Math.random() * 5), -4, 4) }),
  tests: [[{ nums: [-1, 0, 1, 2, -1, -4] }, [[-1, -1, 2], [-1, 0, 1]]], [{ nums: [0, 1, 1] }, []], [{ nums: [0, 0, 0] }, [[0, 0, 0]]], [{ nums: [-2, 0, 0, 2, 2] }, [[-2, 0, 2]]], [{ nums: [3, -2, 1, 0, -1, -1] }, [[-2, -1, 3], [-1, 0, 1]]], [{ nums: [1, 2] }, []], [{ nums: [] }, []], [{ nums: [-1, -1, -1, 2, 2] }, [[-1, -1, 2]]], [{ nums: [1, 2, 3] }, []]],
  // Independent: try every three positions, and keep each sorted triplet once by its text key.
  brute: d => { const a = d.nums, seen = {}, out = []; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) if (a[i] + a[j] + a[k] === 0) { const t = [a[i], a[j], a[k]].sort((x, y) => x - y), key = t.join(','); if (!seen[key]) { seen[key] = true; out.push(t); } } return out; },
  same: DSA.same.unordered2,
  run(d) {
    const a = d.nums.slice().sort((x, y) => x - y), n = a.length, F = [], s = rec(F), res = [];
    let i = -1, l = -1, r = -1, asked = 0;
    const show = () => [A('nums (sorted)', a, { cls: x => (x === i ? 'on' : l >= 0 && (x === l || x === r) ? 'sel' : x < i ? 'pre' : l >= 0 && (x < l || x > r) ? 'out' : ''), ptrs: (i >= 0 && i < n ? [{ n: 'i', i, c: 'p3' }] : []).concat(l >= 0 ? lr(l, r, n) : []) }), L('res', res.map(t => `[${t.join(', ')}]`))];
    const vars = extra => [['i', i]].concat(l >= 0 ? [['l', l], ['r', r]] : [], extra || []);
    s(2, `Sort first: [${a.join(', ')}]. In sorted order, moving a pointer right makes a sum bigger and moving left makes it smaller.`, show(), []);
    s(3, 'res will hold the triplets that are found. It starts empty.', show(), []);
    let stopped = false;
    for (i = 0; i < n - 2; i++) {
      l = -1; r = -1;
      if (a[i] > 0) { s(5, `The anchor ${a[i]} at index ${i} is above 0. Every value after it is at least as big, so no sum can be 0. Stop.`, show(), vars()); stopped = true; break; }
      if (i > 0 && a[i] === a[i - 1]) { s(6, `The anchor ${a[i]} at index ${i} equals the anchor before it. It would give the same triplets again, so skip it.`, show(), vars()); continue; }
      l = i + 1; r = n - 1;
      s(7, `The anchor is ${a[i]} at index ${i}. The other two values must add up to ${-a[i]}. l starts right after the anchor and r at the end.`, show(), vars());
      while (l < r) {
        const sum = a[i] + a[l] + a[r];
        const opts = ['l moves right, to make the sum bigger', 'r moves left, to make the sum smaller', 'Save the triplet and move both pointers'], right = opts[sum < 0 ? 0 : sum > 0 ? 1 : 2];
        const ask = asked++ < 6 ? { ask: { q: `With l at index ${l} and r at index ${r}, the sum is ${sum}. What happens next?`, right, wrong: opts.filter(o => o !== right) } } : {};
        s(9, `With l at index ${l} and r at index ${r}: ${a[i]} + ${a[l]} + ${a[r]} = ${sum}. ${sum < 0 ? 'That is below 0.' : sum > 0 ? 'That is above 0.' : 'That is exactly 0.'}`, show(), vars([['sum', sum]]));
        if (sum < 0) { l++; s(10, `The sum ${sum} is too small. Only a bigger left value can raise it, so l moves to index ${l}.`, show(), vars(), ask); }
        else if (sum > 0) { r--; s(11, `The sum ${sum} is too large. Only a smaller right value can lower it, so r moves to index ${r}.`, show(), vars(), ask); }
        else {
          res.push([a[i], a[l], a[r]]);
          s(13, `The sum is 0, so save the triplet [${a[i]}, ${a[l]}, ${a[r]}].`, show(), vars([['sum', sum]]), ask);
          const used = a[l];
          l++; r--;
          s(14, l < r ? `Both pointers move inward: l = ${l}, r = ${r}. With this anchor, a new pair needs two new values.` : `Both pointers move inward: l = ${l}, r = ${r}. l is no longer left of r, so this anchor is done.`, show(), vars());
          const from = l;
          while (l < r && a[l] === a[l - 1]) l++;
          if (l !== from) s(15, `l skipped ${plural(l - from, 'value')} equal to ${used} and is now at index ${l}. So the same triplet is not saved twice.`, show(), vars());
        }
      }
    }
    if (!stopped) i = n;
    l = -1;
    s(19, res.length ? `${stopped ? 'The loop stopped early' : 'Every anchor is done'}. Found ${plural(res.length, 'triplet')}: ${res.map(t => `[${t.join(', ')}]`).join(' ')}.` : `${stopped ? 'The loop stopped early' : n < 3 ? 'There are fewer than three values' : 'Every anchor is done'}. No three values add up to 0, so the answer is an empty list.`, [A('nums (sorted)', a, { cls: () => 'pre' }), L('res', res.map(t => `[${t.join(', ')}]`))], [], { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 42,
  ask: 'Each number is the height of a bar of width 1. Rain falls and water stays in the dips between taller bars. Return the total amount of water that stays.',
  signals: ['What happens at one position depends on the tallest bar on its left and on its right.', 'They ask for O(1) extra space, so two arrays of maximums are not wanted.'],
  hints: ['Look at one bar only. How high can water stand above it? Think about the tallest bar on each side.', 'Water above a bar reaches the lower of the two side maximums. So you only need to know which side is the lower one.', 'Keep l and r at the ends with leftMax and rightMax. Work on the side with the lower bar: update its maximum, add maximum minus height, and move inward.'],
  idea: 'Water above a bar reaches the lower of its two side maximums. The pointer on the taller bar never moves, so the taller of the two bars is the tallest bar seen so far. When the left bar is the lower one, the right bar is at least as high as leftMax. So leftMax alone decides the water there. The same holds for the other side.',
  steps: ['Set l = 0, r = n − 1, and leftMax, rightMax and water to 0.', 'If the bar at l is lower than the bar at r, work on the left side.', 'Raise leftMax to that bar if it is taller. Add leftMax minus the bar to water. Move l right.', 'Otherwise do the same on the right side with rightMax, and move r left.', 'Repeat while l < r, then return water.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Adding the water before updating the maximum. A bar taller than the old maximum then adds a negative amount.', 'Working on the taller side. Its water level is not known yet, because the other side might be lower.', 'Mixing this up with problem 11. Here every bar takes space and the water is summed over all bars.'],
  follow: 'Two other answers are well known. Two arrays with the maximum to the left and to the right of each bar use O(n) space. A monotonic stack, which keeps bars in falling order, adds the water layer by layer.',
  fn: 'trap',
  code: [
    'function trap(height) {',
    '  let l = 0, r = height.length - 1;',
    '  let leftMax = 0, rightMax = 0, water = 0;',
    '  while (l < r) {',
    '    if (height[l] < height[r]) {              // the left bar is the lower one',
    '      leftMax = Math.max(leftMax, height[l]);',
    '      water += leftMax - height[l];',
    '      l++;',
    '    } else {',
    '      rightMax = Math.max(rightMax, height[r]);',
    '      water += rightMax - height[r];',
    '      r--;',
    '    }',
    '  }',
    '  return water;',
    '}',
  ],
  call: (f, d) => f(d.height),
  presets: [{ height: [3, 1, 0, 4, 0, 2, 1] }, { height: [4, 2, 0, 3, 2, 5] }, { height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }],
  gen: () => ({ height: R(1 + Math.floor(Math.random() * 8), 0, 6) }),
  tests: [[{ height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }, 6], [{ height: [4, 2, 0, 3, 2, 5] }, 9], [{ height: [4] }, 0], [{ height: [3, 0, 2] }, 2], [{ height: [3, 1, 0, 4, 0, 2, 1] }, 7], [{ height: [1, 2, 3] }, 0], [{ height: [] }, 0], [{ height: [2, 0, 2] }, 2], [{ height: [5, 5, 1, 7, 1, 1, 5, 2, 7, 6] }, 23]],
  // Independent: for each bar, look up the tallest bar on each side and take the lower one as the water level.
  brute: d => d.height.reduce((sum, h, i) => { const lm = Math.max(...d.height.slice(0, i + 1)), rm = Math.max(...d.height.slice(i)); return sum + Math.min(lm, rm) - h; }, 0),
  run(d) {
    const h = d.height, n = h.length, F = [], s = rec(F), w = h.map(() => '?'); let l = 0, r = n - 1, leftMax = 0, rightMax = 0, water = 0, round = 0;
    const show = () => [B('height', h, { cls: x => (x === l || x === r ? 'on' : x < l || x > r ? 'pre' : ''), ptrs: lr(l, r, n) }), A('water above each bar (? = not known yet)', w, { cls: x => (w[x] === '?' ? '' : w[x] > 0 ? 'hit' : 'pre') })];
    const vars = () => [['l', l], ['r', r], ['leftMax', leftMax], ['rightMax', rightMax], ['water', water]];
    s(2, `l starts at index 0 and r at index ${r}. The two pointers will move towards each other.`, show(), [['l', l], ['r', r]]);
    s(3, 'leftMax and rightMax are the tallest bars passed so far on each side. Nothing is passed yet, so both are 0.', show(), vars());
    while (l < r) {
      round++;
      const left = h[l] < h[r];
      const ask = round <= 5 && h[l] !== h[r] ? { ask: { q: `The height at l is ${h[l]} and the height at r is ${h[r]}. On which side can the water be settled now?`, right: left ? 'The left side, at l' : 'The right side, at r', wrong: [left ? 'The right side, at r' : 'The left side, at l', 'Neither side yet'] } } : {};
      s(5, left ? `Height ${h[l]} at l is lower than height ${h[r]} at r. So the right side has a taller wall, and leftMax alone sets the water at l.` : `Height ${h[l]} at l is not lower than height ${h[r]} at r. So the left side has a wall at least that tall, and rightMax alone sets the water at r.`, show(), vars(), ask);
      if (left) {
        const was = leftMax; leftMax = Math.max(leftMax, h[l]);
        s(6, h[l] > was ? `Height ${h[l]} is above leftMax ${was}, so leftMax = ${leftMax}.` : `Height ${h[l]} is not above leftMax, so leftMax stays ${leftMax}.`, show(), vars());
        const add = leftMax - h[l]; water += add; w[l] = add;
        s(7, add ? `Water at index ${l}: leftMax ${leftMax} − height ${h[l]} = ${add}. water = ${water}.` : `The bar at index ${l} is as tall as leftMax, so no water stands on it. water stays ${water}.`, show(), vars());
        l++;
        s(8, `Index ${l - 1} is settled, so l moves to index ${l}.`, show(), vars());
      } else {
        const was = rightMax; rightMax = Math.max(rightMax, h[r]);
        s(10, h[r] > was ? `Height ${h[r]} is above rightMax ${was}, so rightMax = ${rightMax}.` : `Height ${h[r]} is not above rightMax, so rightMax stays ${rightMax}.`, show(), vars());
        const add = rightMax - h[r]; water += add; w[r] = add;
        s(11, add ? `Water at index ${r}: rightMax ${rightMax} − height ${h[r]} = ${add}. water = ${water}.` : `The bar at index ${r} is as tall as rightMax, so no water stands on it. water stays ${water}.`, show(), vars());
        r--;
        s(12, `Index ${r + 1} is settled, so r moves to index ${r}.`, show(), vars());
      }
    }
    if (n) w[l] = 0;
    s(15, n === 0 ? 'There are no bars, so no water stays. The total is 0.' : `l and r met at index ${l}. No bar is taller than this one, so no water stands on it. The total is ${water}.`, show(), [['water', water]], { end: true });
    F.res = water; return F;
  },
});

DSA.problem({
  num: 125,
  ask: 'Decide whether a string reads the same forwards and backwards. Look only at letters and digits, and treat upper and lower case as equal. Spaces and punctuation do not count.',
  signals: ['The first character must match the last, the second must match the one before last, and so on.', 'Some characters must be ignored, and they ask for no cleaned copy of the string.'],
  hints: ['In a palindrome, which character must the first one be equal to? And the second one?', 'Compare the two ends and walk inward. A character that is not a letter or digit is stepped over on its own side.', 'Keep l at the start and r at the end. Skip a bad character at l, or else at r. Otherwise compare both in lower case: different means false, equal means both move.'],
  idea: 'A palindrome is a mirror: the k-th counted character from the left equals the k-th from the right. The two pointers visit exactly these mirror pairs, because each one steps over the characters that do not count. One wrong pair proves the answer is false.',
  steps: ['Set l = 0 and r = n − 1.', 'If the character at l is not a letter or digit, move l right.', 'Else if the character at r is not a letter or digit, move r left.', 'Else compare both in lower case. If they differ, return false.', 'Else move both inward. When l and r meet or cross, return true.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Forgetting digits. "0P" is not a palindrome, but it passes if only letters are counted.', 'Skipping with an inner loop that does not check l < r. A string of only punctuation then runs out of the string.', 'Comparing without lower case, so "A" and "a" look different.'],
  follow: 'Valid Palindrome II (680) allows one deletion. At the first wrong pair, try skipping the left character or the right one and check the rest. A cleaned and reversed copy also solves this problem, with O(n) space.',
  fn: 'isPalindrome',
  code: [
    'function isPalindrome(s) {',
    '  const ok = c => /[a-z0-9]/i.test(c);          // is c a letter or a digit?',
    '  let l = 0, r = s.length - 1;',
    '  while (l < r) {',
    '    if (!ok(s[l])) l++;                         // does not count: step over it',
    '    else if (!ok(s[r])) r--;',
    '    else if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;',
    '    else { l++; r--; }                          // a matching pair',
    '  }',
    '  return true;',
    '}',
  ],
  call: (f, d) => f(d.s),
  presets: [{ s: 'No lemon, no melon' }, { s: 'race a car' }, { s: 'Ab, b.A!' }],
  gen: () => { const half = Array.from({ length: Math.floor(Math.random() * 4) }, () => pick(['a', 'b', 'A', '1', ' ', ','])); const mid = pick(['', 'a', 'B', '.', '2']); let s = half.join('') + mid + half.slice().reverse().join(''); if (Math.random() < 0.5 && s.length) { const k = Math.floor(Math.random() * s.length); s = s.slice(0, k) + pick(['a', 'b', '1', ' ', '?']) + s.slice(k + 1); } return { s }; },
  tests: [[{ s: 'A man, a plan, a canal: Panama' }, true], [{ s: 'race a car' }, false], [{ s: ' ' }, true], [{ s: '' }, true], [{ s: '0P' }, false], [{ s: 'a.' }, true], [{ s: '.,' }, true], [{ s: 'ab_a' }, true]],
  brute: d => { const kept = d.s.toLowerCase().split('').filter(c => 'abcdefghijklmnopqrstuvwxyz0123456789'.includes(c)); return kept.join('') === kept.slice().reverse().join(''); },
  run(d) {
    const str = d.s, n = str.length, F = [], s = rec(F), st = [], ok = c => /[a-z0-9]/i.test(c); let l = 0, r = n - 1, round = 0, res = true;
    const show = () => [A('s', chars(str), { cls: x => st[x] || (x === l || x === r ? 'on' : ''), ptrs: lr(l, r, n) })];
    const vars = () => [['l', l], ['r', r]];
    const opts = ['Step over the left character', 'Step over the right character', 'They match, so both move inward', 'They differ, so return false'];
    s(3, n ? `l starts on the first character and r on the last, at index ${r}. They will meet in the middle.` : 'The string is empty. r starts at −1, so there is nothing to compare.', show(), vars());
    while (l < r) {
      round++;
      const a = str[l], b = str[r], kind = !ok(a) ? 0 : !ok(b) ? 1 : a.toLowerCase() === b.toLowerCase() ? 2 : 3;
      const ask = round <= 5 ? { ask: { q: `l is on "${shown(a)}" and r is on "${shown(b)}". What happens?`, right: opts[kind], wrong: opts.filter((o, x) => x !== kind) } } : {};
      if (kind === 0) { st[l] = 'out'; l++; s(5, `"${shown(a)}" at l is not a letter or digit. It does not count, so l steps over it to index ${l}.`, show(), vars(), ask); }
      else if (kind === 1) { st[r] = 'out'; r--; s(6, `"${shown(a)}" at l counts, but "${shown(b)}" at r is not a letter or digit. r steps over it to index ${r}.`, show(), vars(), ask); }
      else if (kind === 3) { st[l] = 'bad'; st[r] = 'bad'; res = false; s(7, `"${a}" and "${b}" both count, and they differ even in lower case. One wrong pair is enough: return false.`, show(), vars(), Object.assign({ end: true }, ask)); break; }
      else { st[l] = 'hit'; st[r] = 'hit'; l++; r--; s(8, `"${a}" and "${b}" are equal${a !== b ? ' in lower case' : ''}. This pair is fine, so both pointers move inward.`, show(), vars(), ask); }
    }
    if (res) s(10, n === 0 ? 'No pair could be wrong, so the answer is true.' : l === r ? `l and r met on "${shown(str[l])}". ${ok(str[l]) ? 'A single middle character needs no partner.' : 'It does not count, and nothing is left to compare.'} Every pair matched, so return true.` : 'l and r crossed. No pair was wrong, so return true.', show(), vars(), { end: true });
    F.res = res; return F;
  },
});

DSA.problem({
  num: 167,
  ask: 'An array is sorted from small to large. Find the two values that add up to a target. Return their two positions, counted from 1, smaller position first. Exactly one such pair exists.',
  signals: ['The array is already sorted and you need a pair with a given sum.', 'They ask for O(1) extra space, so the hash map from Two Sum is not wanted.'],
  hints: ['The array is sorted. Add the smallest and the largest value. What do you learn if that sum is too small?', 'If the smallest plus the largest is too small, the smallest value cannot be part of any answer. A sum that is too large rules out the largest value.', 'Keep l at the start and r at the end. Sum too small: move l right. Sum too large: move r left. Equal to the target: return l + 1 and r + 1.'],
  idea: 'The value at r is the largest one still in play. If even that is too small a partner for the value at l, then no partner for it exists, and l can move on. In the same way a sum that is too large rules out the value at r. Each step removes one value that cannot be in the answer.',
  steps: ['Set l = 0 and r = n − 1.', 'Add the two values.', 'If the sum equals the target, return l + 1 and r + 1.', 'If the sum is smaller, move l right. Otherwise move r left.', 'Repeat while l < r.'],
  cx: 'O(n) time, O(1) space.',
  traps: ['Returning l and r without adding 1. This problem counts positions from 1.', 'Moving the wrong pointer. A sum that is too small needs a bigger value, and bigger values are to the right of l.', 'Using the hash map from Two Sum. It works but ignores the sorted order and uses O(n) space.'],
  follow: 'A binary search for the partner of each value is O(n log n) and O(1) space, so it is slower than two pointers. If the array is not sorted (problem 1), use a hash map, because sorting would lose the positions.',
  fn: 'twoSum',
  code: [
    'function twoSum(numbers, target) {',
    '  let l = 0, r = numbers.length - 1;',
    '  while (l < r) {',
    '    const sum = numbers[l] + numbers[r];',
    '    if (sum === target) return [l + 1, r + 1];   // positions count from 1',
    '    if (sum < target) l++;                       // too small: the smallest value is out',
    '    else r--;                                    // too large: the largest value is out',
    '  }',
    '  return [];',
    '}',
  ],
  call: (f, d) => f(d.numbers, d.target),
  presets: [{ numbers: [1, 3, 4, 6, 8, 11], target: 10 }, { numbers: [2, 7, 11, 15], target: 9 }, { numbers: [-3, -1, 0, 2, 5], target: -1 }],
  gen: () => { const n = 2 + Math.floor(Math.random() * 7), a = R(n, -4, 12).sort((p, q) => p - q), i = Math.floor(Math.random() * (n - 1)), j = i + 1 + Math.floor(Math.random() * (n - 1 - i)); return { numbers: a, target: a[i] + a[j] }; },
  tests: [[{ numbers: [2, 7, 11, 15], target: 9 }, [1, 2]], [{ numbers: [2, 3, 4], target: 6 }, [1, 3]], [{ numbers: [-1, 0], target: -1 }, [1, 2]], [{ numbers: [1, 2, 4, 4], target: 8 }, [3, 4]], [{ numbers: [-5, -3, 0, 1], target: -8 }, [1, 2]], [{ numbers: [0, 0, 3, 4], target: 0 }, [1, 2]], [{ numbers: [1, 3, 4, 6, 8, 11], target: 10 }, [3, 4]]],
  // Independent: for each position, look for the missing value among the later positions.
  brute: d => { for (let i = 0; i < d.numbers.length; i++) { const j = d.numbers.indexOf(d.target - d.numbers[i], i + 1); if (j !== -1) return [i + 1, j + 1]; } return []; },
  // Random inputs can hold more than one right pair, so any valid pair of positions is accepted.
  same: (got, want, d) => (want.length === 0 ? Array.isArray(got) && got.length === 0 : Array.isArray(got) && got.length === 2 && got[0] >= 1 && got[0] < got[1] && got[1] <= d.numbers.length && d.numbers[got[0] - 1] + d.numbers[got[1] - 1] === d.target),
  run(d) {
    const a = d.numbers, t = d.target, n = a.length, F = [], s = rec(F); let l = 0, r = n - 1, res = [], found = false;
    const show = () => [A('numbers (sorted)', a, { cls: x => (found && (x === l || x === r) ? 'hit' : x === l || x === r ? 'on' : x < l || x > r ? 'out' : ''), ptrs: lr(l, r, n) })];
    const vars = extra => [['target', t], ['l', l], ['r', r]].concat(extra || []);
    s(2, `l starts on the smallest value, ${a[l]}, and r on the largest, ${a[r]}. The target is ${t}.`, show(), vars());
    while (l < r) {
      const sum = a[l] + a[r], x = a[l], y = a[r];
      const opts = ['Return these two positions', 'l moves right, to a bigger value', 'r moves left, to a smaller value'], right = opts[sum === t ? 0 : sum < t ? 1 : 2];
      const ask = { ask: { q: `${x} + ${y} = ${sum} and the target is ${t}. What happens next?`, right, wrong: opts.filter(o => o !== right) } };
      s(4, `${x} + ${y} = ${sum}. The target is ${t}.`, show(), vars([['sum', sum]]));
      if (sum === t) { found = true; res = [l + 1, r + 1]; s(5, `${sum} equals the target. The values sit at indexes ${l} and ${r}. Positions count from 1, so return [${l + 1}, ${r + 1}].`, show(), vars([['sum', sum]]), Object.assign({ end: true }, ask)); break; }
      if (sum < t) { l++; s(6, `${sum} is below ${t}. Even with the largest value left, ${x} is too small. So ${x} is out and l moves to index ${l}.`, show(), vars(), ask); }
      else { r--; s(7, `${sum} is above ${t}. Even with the smallest value left, ${y} is too large. So ${y} is out and r moves to index ${r}.`, show(), vars(), ask); }
    }
    if (!found) s(9, 'l and r met without reaching the target. No pair exists, so return an empty list.', show(), vars(), { end: true });
    F.res = res; return F;
  },
});
})();
