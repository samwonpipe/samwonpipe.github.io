// 말 → 줄 목록. 화면(index.html)과 시험(test_say.js)이 같이 씀. 같은 품목을 되짚어 말하면 개수는 나중 말로(12/29 18:40 사장님), '더'라고 하면 더함.
(function (root) {
const NEW = /(새\s*손님|다음\s*손님|리\s*셋|처음부터\s*다시)/, OUT = /빼\s*(?:줘|주세요|고|버려|요)|취소\s*(?:해|할게|요)?|삭제/;
const cp = l => ({...l});
function units(q, p) { const w = (q.raw || []).join(' ').match(/\d\s*(박스|봉지|봉|타|본|각|갑|롤|장|통|자루|세트|켤레|포|개)(?=\s|$)/); return w ? w[1] : p && /^STS/.test(p.n) && !p.cut ? '본' : p && /box/i.test(p.s) ? '박스' : '개'; }
// prev: 지금 줄들, text: 새로 들은 말 → {lines, clear, score, heard}
function apply(M, prev, text, learned) {
  let clear = false; const n = text.match(NEW);
  if (n) { clear = true; prev = []; text = text.slice(n.index + n[0].length); }
  const lines = prev.map(cp); let sum = 0, cnt = 0; const touched = [], miss = [];
  for (const part of cutOut(text)) {
    const more = /(^|\s)(더|추가)(\s|로|해|$)/.test(part.t);
    if (part.out) { // '엘보 빼 줘', '방금 거 빼 줘'
      const qs = Calc.split(part.t).filter(q => !q.only), q = qs.at(-1);
      let i = -1;
      if (/방금|마지막/.test(part.t)) i = lines.length - 1;
      else if (q && q.words.length) { const r = M.find(q, learned); i = lines.findLastIndex(l => l.id && r.pick && l.id === r.pick.id); if (i < 0) i = lines.findLastIndex(l => q.words.every(w => (l.name + l.raw).replace(/\s/g, '').includes(w))); }
      else if (/그거|그건|이거|^\s*$/.test(part.t)) i = lines.length - 1;
      if (i >= 0) { lines.splice(i, 1); sum++; cnt++; }
      continue;
    }
    for (let q of Calc.split(part.t)) {
      const last = lines.at(-1);
      if (q.only) { if (last) { last.qty = q.qty; last.said = true; last.unit = units(q, M.byId.get(last.id)); touched.push(last.k); sum++; cnt++; } continue; }
      // '19 하나'처럼 숫자만 있으면 앞 품목 이름을 이어 붙임
      if (!q.words.length && q.nums.length === 1 && !/^[LT]$/.test(q.nums[0].k) && last?.q?.words.length && last.q.nums.length && last.q.nums.length < 3 && !last.q.nums.some(x => /^[LT]$/.test(x.k))) {
        const nums = last.q.nums.slice(); nums[nums.length - 1] = q.nums[0];
        q = {...q, words: last.q.words, mat: last.q.mat, nums, raw: [...last.q.words, ...nums.map(x => String(x.v)), ...q.raw.slice(1)]};
        q.key = [...q.words, q.mat, ...nums.map(x => x.v + x.k), q.unit === '개' ? '' : q.unit].filter(Boolean).join(' ');
      }
      const r = M.find(q, learned), said = q.qty != null || r.qty !== 1, bare = !q.nums.length && q.qty == null;
      if (r.state === 'no' && (bare || !q.words.length)) continue;               // 손님과 나눈 잡담
      if (r.state === 'no' && !r.list.length && !q.nums.length && q.words.length > 2) continue;
      if (r.state === 'ask' && (bare || !q.nums.length && q.words.length > 2) && r.S < .75) continue;
      sum += r.state === 'ok' ? 1 : r.state === 'ask' ? .5 + .3 * r.S : 0; cnt++;
      const id = r.pick?.id || '', same = lines.find(l => id ? l.id === id : l.key === q.key);
      if (r.state === 'no') miss.push(q.raw.join(' '));
      if (same) { if (said) { same.qty = more ? same.qty + r.qty : r.qty; same.said = true; } touched.push(same.k); lines.splice(lines.indexOf(same), 1); lines.push(same); continue; }
      const l = {k: 'l' + (++seq), id, st: r.state, qty: r.qty, said, unit: units(q, r.pick), raw: q.raw.join(' '), key: q.key, q: {words: q.words, nums: q.nums, mat: q.mat, unit: q.unit, qty: q.qty, key: q.key, raw: q.raw, odd: q.odd}, name: r.pick ? r.pick.n : '', why: r.why};
      lines.push(l); touched.push(l.k);
    }
  }
  return {lines, clear, score: cnt ? sum / cnt : 0, cnt, touched, miss};
}
let seq = Date.now() % 1e9;
function cutOut(t) { // '빼 줘' 앞의 한 품목만 빼는 말로 떼어 냄
  const m = OUT.exec(t); if (!m) return [{t}];
  const head = t.slice(0, m.index), parts = head.split(/(?<=(?:\d|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|십|백)\s*(?:개|박스|본|각|갑|봉지|봉|롤|장|타))\s+|,|\.\s/).filter(x => x.trim()), last = parts.pop() || '';
  return [...(parts.length ? [{t: parts.join(', ')}] : []), {t: last.replace(/(는|은|을|를|거|건)(?=\s|$)/g, ' ').replace(/^\s*(방금|그|이)\s*$/, '방금'), out: true}, ...cutOut(t.slice(m.index + m[0].length)).filter(x => x.t.trim())];
}
// 음성 인식이 준 여러 후보 가운데 가게 품목과 가장 잘 맞는 것
function best(M, prev, alts, learned) {
  let b = null;
  alts.forEach((t, i) => { const r = apply(M, prev, t, learned), v = r.score + Math.min(r.cnt, 9) * .01 - i * .04; if (!b || v > b.v + 1e-9) b = {...r, v, i, text: t}; });
  return b;
}
root.List = {apply, best};
})(typeof window === 'undefined' ? globalThis : window);
