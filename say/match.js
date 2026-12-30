// 말한 글 → 품목·개수. 화면(index.html)과 시험(test.js)이 같이 쓴다.
(function (root) {
const SAID = [ // 말한 글에만 쓰는 규칙(제품 이름에는 안 씀)
  [/(백색|회색|흑색|투명|밤색|체리|우드|아이보리)\s*(\d{1,2})(?=\s+[가-힣]|\s*$|\s*,)(?!\s*(?:개|박스|봉|본|장|타|통|롤|병|미리|센치|센티|미터|부|인지|자(?!루)|에\s*\d|각))/g, '$1 $2개 , '],
  [/국기\s*봉\s*(특대|대|중|소)(?![가-힣])\s*(?:짜리)?\s*황동(?:으로)?|황동\s*국기\s*봉\s*(특대|대|중|소)(?![가-힣])/g, (m, a, b) => `국기봉 황동 ${a || b} `],
  [/목문\s*(?:실린더|시린[다더])?\s*키\s*(없음|없는\s*거?|있음|있는\s*거?)\s*(?:레바|레버)(?:로)?/g, (m, a) => `목문 레바손잡이 키 ${a[0]}음 `],
  [/(^|[\s,])(?:한|삼)\s?팔(?=\s|$)/g, (m, a) => a + '38 '],
  [/(^|[\s,])하나\s?하나(?=\s|\d|$)|(^|[\s,])일\s?점\s?일(?=\s|$)/g, '$1$2 1.1t '], [/(\d+)\s*(?:에|x|\*|곱하기)\s*(\d+)\s*각(?!도)/g, '$1*$2 사각 '],
 [/각이요/g, '각'], [/(렉산|넥산|냉산|넥슨)\s*용(?=\s|$)/g, '렉산'], [/짜리/g, ' '], [/앙카\s?반도/g, '반도'], [/(?:물\s*)?(?:모음|모름|홈)통\s*(\d+(?:\s*(?:에|\*|x)\s*\d+)?)\s*(?:뚜껑|덮개)/g, '$1 덮개'], [/(하우스노|화스너|하스너|화스노)/g, '하스노'], [/줄자\s*(\d+(?:\.\d+)?\s*(?:m|미터))(?![a-z])/g, '$1 자'], [/(\d+(?:\.\d+)?\s*(?:m|미터))\s*줄자(?!\s*\(?컬러)/g, '$1 자']
];
let RULES = []; // 채팅 계산(calc.py)의 말 규칙. make()에서 자료와 함께 들어옴
const SYN = [
  [/ㄱ\s*엘보|기역\s*(?:자\s*)?엘보/g, '기역엘보'], [/넥산|냉산|넥슨|랙산/g, '렉산'], [/뚜껑(?!0)/g, '덮개'], [/(?:물\s*)?(?:모음|모름|모듬|모임)\s?통/g, '물모음통'], [/(?:물모음통|물\s?홈통)\s*덮개/g, '덮개'], [/후드\s?(캡|켑|갭)/g, '후드캡'], // 음성 오타·다른 말 → 세이택스 말. 새로 배운 말은 여기에 더한다.
  [/칼\s?(부록|부럭|블록|블럭|브록|플럭|브라|부라)|갈브라|카르블럭/g, '칼브럭'],
  [/(핫|하|합|핟|해)\s?(캡|켑|갭|겝|켐|캪|캠)/g, '하캡'], [/상켑|상갭/g, '상캡'],
  [/수덴|스뎅|스댕|스덴|수텐|스텐레스|스테인리스|스테인레스|서스(?=\s|$)/g, '스텐'],
  [/워셔|와셔|왓샤|워샤|와사(?=\s|\d|$)/g, '와샤'], [/스\s?와샤/g, '스텐 와샤'], [/스앙카/g, '스텐 앙카'],
  [/앵커|안카|앙까/g, '앙카'], [/앨보|앨버|엘버/g, '엘보'], [/쪼인트|죠인트/g, '조인트'],
  [/후렌치|후랜지|플랜지|후레지|프렌지/g, '후렌지'], [/도어\s?(체크|클로저)|도아클로저/g, '도아체크'],
  [/라카|래커|락커/g, '락카'], [/클리너/g, '크리너'], [/세계로|새게로|세게루/g, '세게로'], [/삼공사/g, '304'], [/이공일/g, '201'], [/시리콘|실리곤/g, '실리콘'], [/앙카볼트/g, '앙카'], [/엘보우/g, '엘보'], [/경첩/g, '정첩'],
  [/흰색|하얀색|화이트/g, '백색'], [/검정색|검은색|검정|블랙/g, '흑색'], [/그레이색/g, '그레이'],
  [/실리콩|씰리콘|실리컨/g, '실리콘'], [/마그리|마구라|마꾸리/g, '마구리'], [/(?<!사각\s?)(덮개|달개|덮)\s?마구리/g, '마구리'],
  [/통엘보/g, '롱엘보'], [/이단\s?방\s?엘보/g, '이단 반엘보'], [/파\s?각도기|파\/각(?!도)|파각/g, '파/각도기'],
  [/스베이스?|스베(?=\s|\d)/g, '스텐 베이스판'], [/홀소|홀쏘/g, '초경'], [/기리비스|기리\s?피스/g, '기리피스'],
  [/각\s?(관|파이프)/g, '사각 파이프'], [/환\s?파이프|둥근\s?파이프/g, '원형 파이프'], [/(^|[,\n]\s*|스텐\s*)한봉(?=\s|\d|$)|한봉(?=\s*\d)/g, '$1환봉'],
  [/핸드폼|폼본드/g, '우레탄']
];
const CNT = '개|박스|box|봉지|봉|타스|타|본|장|각|자루|통|포|세트|셋트|마대|켤레|롤|병|줄|대|짝|조|쌍|갑|곽|ea|분|번';
const DIM = {미터:'L',m:'L',센치미터:'c',센티미터:'c',센치:'c',센티:'c',cm:'c',밀리미터:'mm',미리:'mm',밀리:'mm',파이:'mm',mm:'mm',ml:'mm','φ':'mm','㎜':'mm',티:'T',t:'T',인치:'인지',인지:'인지',부:'부',자:'자',메시:'메시',w:'w',d:'D'};
const DK = Object.keys(DIM).sort((a, b) => b.length - a.length).join('|');
const SINO = {영:0,공:0,일:1,이:2,삼:3,사:4,오:5,육:6,륙:6,칠:7,팔:8,구:9}, NAT = {하나:1,한:1,둘:2,두:2,셋:3,세:3,넷:4,네:4,다섯:5,여섯:6,일곱:7,여덟:8,여덜:8,아홉:9}, NT = {열:10,스물:20,스무:20,서른:30,마흔:40,쉰:50,예순:60,일흔:70,여든:80,아흔:90};
function ko(s) { // 한글 숫자 → 수 (못 읽으면 null)
  let m;
  if ((m = s.match(/^(.+)점(.+)$/))) { const a = ko(m[1]), b = [...m[2]].map(c => SINO[c]); return a == null || b.some(x => x == null) ? null : Number(a + '.' + b.join('')); }
  if (/^[영공일이삼사오육륙칠팔구]+$/.test(s)) return Number([...s].map(c => SINO[c]).join(''));
  let rest = s, tot = 0, hit = false;
  for (const [w, v] of [['천', 1000], ['백', 100], ['십', 10]]) if ((m = rest.match(new RegExp('^([일이삼사오육칠팔구]?)' + w)))) { tot += (m[1] ? SINO[m[1]] : 1) * v; rest = rest.slice(m[0].length); hit = true; }
  if (hit && !rest) return tot;
  if (hit && SINO[rest] > 0) return tot + SINO[rest];
  for (const w in NT) if (rest.startsWith(w)) { tot += NT[w]; rest = rest.slice(w.length); if (!rest) return tot; break; }
  return NAT[rest] ? tot + NAT[rest] : null;
}
const native = s => /[한두세네섯곱덟덜홉열물무른흔쉰순든하둘셋넷]/.test(s);
function norm(t) {
  t = ' ' + String(t).toLowerCase().replace(/[×✕＊]/g, '*') + ' ';
  for (const [a, b] of RULES) t = t.replace(a, b);
  for (const [a, b] of SAID) t = t.replace(a, b);
  for (const [a, b] of SYN) t = t.replace(a, b);
  t = t.replace(/(그리고|그다음에?|다음에|또|하고|이랑|랑)(?=[\s,])/g, ' , ').replace(/(\d)\.(?=\s)/g, '$1 , ').replace(/([가-힣])[.](?=\s)/g, '$1 , ');
  // 한글 숫자를 숫자로
  const w = t.replace(/(\d)([가-힣])/g, '$1 $2').replace(/([가-힣)])(\d)/g, '$1 $2').replace(/[,\n;]/g, ' , ').split(/\s+/).filter(Boolean);
  const suf = new RegExp('^(' + CNT + '|' + DK + '|에|곱하기)(.*)$');
  const conv = (x, i) => {
    for (let k = x.length; k > 0; k--) {
      const v = ko(x.slice(0, k)); if (v == null) continue;
      const r = x.slice(k); if (!r) {
        if (k === 1) { const n = w[i + 1]; if (n && n !== ',' && !/^\d/.test(n) && !suf.test(n) && ko(n) == null) return null; if (!n && !/\d/.test(w[i - 1] || '')) return null; }
        return native(x) && (!w[i + 1] || w[i + 1] === ',') ? v + ' 개' : String(v);
      }
      const m = r.match(suf); if (!m) continue;
      const nat = native(x.slice(0, k));
      if (!nat && v < 10 && /^(봉|타|본|장|각|통|포|롤|병|줄|대|조|갑|자)$/.test(m[1])) continue;
      if (!nat && m[1] === '자') continue;
      if (!m[2] || m[1] === '박스') return v + ' ' + r;
      if (m[1] === '에' || m[1] === '곱하기') { const z = conv(m[2], -9) ; if (z) return v + ' * ' + z; }
    }
    return null;
  };
  t = w.map((x, i) => (/^[가-힣]+$/.test(x) && conv(x, i)) || x).join(' ');
  t = t.replace(/(\d)\s*(?:에|곱하기|다시|\*|x|-)\s*(?=\d)/g, '$1*').replace(/(\d)\s*점\s*(\d)/g, '$1.$2').replace(/(\d)\s*(?:미터|m)\s+(\d\d)(?:\s*(?:센치|센티|cm))?(?=\s|$)(?!\s*(?:개|박스|봉|본|장|타|통|롤|병|분|번))/g, '$1.$2 m');
  return t.replace(/(\d+)\*(\d+)\s*각(?!도)/g, '$1*$2 사각 ')
    .replace(/(?<!(?:칼브럭|피스|용접봉)[^,가-힣]*)(^|[^\d.*])(\d{2,3})\s*각(?=\s*\d)/g, '$1$2*$2 사각 ');
}
const TOK = new RegExp('(\\d+(?:\\.\\d+)?)\\s*(' + CNT + ')(?:씩|정도|만|요|이요|주세요)*(?=[\\s,*]|$)|(\\d+(?:\\.\\d+)?)\\s*(' + DK + ')?(?=[^a-z가-힣]|$)|(\\d+(?:\\.\\d+)?)|(,)|([가-힣a-z][가-힣a-z/]*)', 'g');
const NOISE = /^(네|예|응|어|음|아|그|이|저|이거|저거|그거|요거|이것|저것|그것|그럼|그러면|그다음|그다음에|아니|아니요|아니야|있는|저기|여기|거기|더|추가|추가로|또|하고|주시고|주시면|드릴게요|드리고|드려요|드릴까요|합쳐서|얼마예요|얼마에요|얼마죠|얼마입니까|사장님|주문|파이프요|넣어줘|올려줘|해줘|주세여|줘|요|이요|짜리|짜리로|크기|사이즈|스프링|규격|길이|에|의|거|것|씩|총|합계|얼마|얼마야|이렇게|하면|손님)$/;
const U = u => /박스|box/.test(u) ? 'box' : /^(봉|봉지)$/.test(u) ? '봉' : /^타/.test(u) ? '타' : u === '마대' ? '마대' : /^[본분번]$/.test(u) ? '본' : '개';
const num = (v, k) => k === 'c' ? {v: Math.round(v) / 100, k: 'L'} : {v, k: k || ''};
function split(text) { // 글 → 품목 덩어리들
  const t = norm(text), out = []; let c = null, m;
  const cur = () => c || (c = {words: [], nums: [], mat: '', qty: null, unit: '', raw: []});
  let follow = false; // 개수 뒤에 붙은 규격(하캡 50개 25mm)은 앞 품목 것
  const end = () => { const p = out.at(-1), f = follow; follow = false; if (f && c && p && !c.words.length && c.qty == null && !p.nums.length && !c.nums.some(n => n.k === 'T')) p.nums.push(...c.nums); else if (c && (c.words.length || c.nums.length)) out.push(c); else if (c && c.qty != null && out.length && out.at(-1).qty == null) { out.at(-1).qty = c.qty; out.at(-1).unit = c.unit; } else if (c && c.qty != null && !c.raw.some(w => /^[가-힣]/.test(w) && !/^(네|예|아|아니|아니요|아니야|어|음)$/.test(w))) out.push({...c, only: true}); c = null; };
  TOK.lastIndex = 0;
  while ((m = TOK.exec(t))) {
    if (m[6]) { end(); continue; }
    if (m[1]) { const x = cur(); if (x.qty != null) { end(); } const y = cur(); y.qty = Number(m[1]); y.unit = y.unit || U(m[2]); y.raw.push(m[1] + m[2]); continue; }
    const v = m[3] ?? m[5];
    if (v != null) { if (c && c.qty != null && (c.words.length || c.nums.length)) { end(); follow = true; } const n = num(Number(v), DIM[m[4]]); const x = cur();
      if (/^(304|201|316)$/.test(v) && !m[4]) x.mat = v; else x.nums.push(n); x.raw.push(v + (m[4] || '')); continue; }
    const w = m[7];
    if (c && c.qty != null && (c.words.length || c.nums.length)) end();
    const x = cur(); x.raw.push(w); if (/^(박스|box)$/.test(w)) { x.unit = 'box'; continue; } if (NOISE.test(w)) { x.odd = x.odd || w === '스프링'; continue; }
    if (!x.words.includes(w)) x.words.push(w);
  }
  end();
  for (const x of out) {
    if (!x.words.length && x.nums.length === 2 && !x.nums[0].k && [6, 8].includes(x.nums[0].v) && /\d(각|갑|곽)$/.test(x.raw.at(-1))) x.words.push('칼브럭');
    if (/일보|일부|엘버|앨보/.test(x.words.at(-1)) && x.nums.length) x.words[x.words.length - 1] = '엘보';
  }
  for (const x of out) x.key = [...x.words, x.mat, ...x.nums.map(n => n.v + n.k), x.unit === '개' ? '' : x.unit].filter(Boolean).join(' ');
  return out;
}
// 글자 모양 비교(자모)
const jamo = s => [...s].map(c => { const k = c.charCodeAt(0) - 44032; return k < 0 || k > 11171 ? c : String.fromCharCode(0x1100 + (k / 588 | 0), 0x1161 + ((k % 588) / 28 | 0)) + (k % 28 ? String.fromCharCode(0x11a7 + k % 28) : ''); }).join('');
function sim(a, b) { a = jamo(a); b = jamo(b); const n = b.length; let p = Array.from({length: n + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return 1 - p[n] / Math.max(a.length, n); }
const AL = {100: 101, 150: 152, 125: 127, 75: 76, 60: 63, 65: 63, 30: 31, 57: 58, 32: 31, 26: 25, 40: 38, 105: 110, 24: 25, 16: 15, 13: 12, 10: 9, 20: 19, 200: 216, 115: 114, 43: 42, 49: 48, 35: 34, 102: 101, 90: 89, 64: 63, 51: 50};
function nsim(q, p) {
  if (q.k && p.k && q.k !== p.k) return 0;
  const a = q.v, b = p.v, f = q.k === p.k ? 1 : p.k === 'L' || p.k === 'T' ? .8 : .97;
  if (a === b) return f;
  if (p.k === 'L' || q.k === 'L') return 0;
  if (p.k === 'T') return (a === 1.2 && b === 1.1) || (a === 1.1 && b === 1.2) ? f * .98 : 0;
  if (b > 9 && !(b % 1 === 0) && (Math.floor(b) === a || Math.round(b) === a)) return f * .95;
  return AL[a] === Math.floor(b) ? f * .8 : 0;
}
function make(data) {
  RULES = (data.S || []).map(([a, b]) => [new RegExp(a, 'g'), b]);
  const guess = (data.G || []).map(([a, b]) => [new RegExp(a), b]), sp = data.X || {};
  const items = [], add = (n, s, v, c, cut) => {
    let base = n.toLowerCase(), hid = '', mat = (base.match(/(304|201|316)(?=\)| )/) || [])[1] || '';
    for (const [a, b] of SYN) base = base.replace(a, b);
    const body = (base + ' ' + (s && /\d/.test(s) && !new RegExp('(^|[^\\d.])' + s.toLowerCase().replace(/[^\w가-힣]/g, '\\$&') + '(?![a-z])').test(base) ? s.toLowerCase() : '')).replace(/sts\s*\d*\)?/g, ' ').replace(/^\(?(304|201|316)\)?/, ' ').replace(/\((304|201)\)/g, ' ');
    const nums = [...body.matchAll(/(\d+(?:\.\d+)?)\s*(cm|mm|m(?![a-z])|t(?![a-z가-힣])|인지|부|자(?!리)|메시|d(?![a-z]))?/g)].map(m => num(Number(m[1]), DIM[m[2]]));
    const pipe = /^sts/.test(base) || cut;
    if (/^sts/.test(base)) hid = (/\d\*\d/.test(base) ? '사각' : '원형') + '파이프스텐';
    if (cut) hid = '스텐절단매장' + (/원형|사각/.test(n) ? '파이프' : '');
    const words = (body.replace(/\d+(\.\d+)?\s*(cm|mm|m|t|인지|부|메시)?(?![a-z가-힣])/g, ' ').match(/[가-힣a-z][가-힣a-z/]*/g) || []);
    const str = words.join('');
    items.push({id: n + '|' + s, n, s, v, c, cut: !!cut, pipe, mat, nums, words, str, hid, box: /box/i.test(s) ? 'box' : /^봉/.test(s) ? '봉' : s === '타' ? '타' : s === '마대' ? '마대' : ''});
  };
  data.P.forEach(r => add(...r));
  for (const g in data.C) for (const l in data.C[g]) add(g + ' ' + l, l, data.C[g][l], 0, true);
  const vocab = [...new Set(items.flatMap(x => x.words))].filter(w => w.length > 1), memo = new Map(), byId = new Map(items.map(x => [x.id, x]));
  const near = w => { if (!memo.has(w)) { const has = vocab.some(v => v.includes(w)); memo.set(w, new Map(vocab.map(v => [v, sim(w, v)]).filter(x => x[1] >= (has ? .8 : .6)))); } return memo.get(w); };
  const parts = w => { // '실리콘백색'처럼 붙은 말 나누기
    if (w.length < 4 || vocab.some(v => v.includes(w))) return [w];
    for (let i = w.length - 2; i >= 2; i--) if (vocab.includes(w.slice(0, i)) && vocab.includes(w.slice(i))) return [w.slice(0, i), w.slice(i)];
    return [w];
  };
  function score(q) {
    const ws = q.words.flatMap(parts), nr = ws.map(near), tl = ws.reduce((a, w) => a + w.length, 0), res = [];
    if (!ws.length && !q.nums.length) return res;
    for (const x of items) {
      let W = 0, cov = 0, miss = 0;
      if (ws.length) {
        for (let i = 0; i < ws.length; i++) {
          const w = ws[i]; let s = 0;
          if (x.str.includes(w)) { s = x.words.includes(w) ? 1 : .995; cov += w.length; }
          else if (x.hid.includes(w)) s = 1;
          else { for (const v of x.words) { const z = nr[i].get(v); if (z > s) s = z; } if (s) { s *= .92; cov += w.length; } }
          if (!s) miss++; W += s * w.length / tl;
        }
        if (W < .4) continue;
      } else if (x.pipe && !/환봉|평철|앵글/.test(x.str)) W = .9; else continue;
      let N = 0, lo = 1; const used = new Set();
      for (const n of q.nums) { let b = 0, bi = -1; x.nums.forEach((p, i) => { if (used.has(i)) return; const z = nsim(n, p); if (z > b) { b = z; bi = i; } }); if (bi >= 0) used.add(bi); N += b; lo = Math.min(lo, b); }
      const nq = q.nums.length; if (nq) N /= nq;
      const L = x.str.length, unc = L ? Math.max(0, L - cov) / L : 0;
      if (nq === 1 && used.size) { const v = x.nums[[...used][0]]; x.nums.forEach((p, i) => { if (!used.has(i) && p.v === v.v && p.k === v.k) used.add(i); }); }
      const ex = x.nums.length ? (x.nums.length - used.size) / x.nums.length : 0; let S = (nq ? .5 * W + .5 * N : W) - (ws.length ? .12 * unc : 0) - .15 * ex;
      if (q.mat ? x.mat !== q.mat : /201|316/.test(x.mat) || /201|316/.test(x.n.match(/\((201|316)\)/)?.[0] || '')) S -= .12;
      if (/아연|알루미늄/.test(x.str) && !/아연|알루미늄/.test(q.words.join(''))) S -= .3; // 재질 말씀이 없으면 스텐
      const u = q.unit === '개' || q.unit === '본' ? '' : q.unit;
      if (u) S += x.box === u ? .06 : -.12; else if (x.box === 'box' || x.box === '마대') S -= .08;
      if (x.cut && q.unit === '본') S -= .1;
      res.push({x, S, R: S + .015 * Math.log10(1 + x.c) + (x.c ? .05 : 0), exact: !unc && !ex, full: miss === 0 && W >= .9 && lo > .72});
    }
    return res.sort((a, b) => b.R - a.R).slice(0, 12);
  }
  function ways(q) { // 숫자를 다르게 읽는 방법들
    const w = [{q, qty: q.qty ?? 1, pen: 0, why: ''}], big = n => Number.isInteger(n.v) && n.v >= 100 && !n.k;
    if (q.qty == null && q.nums.length && !q.nums.at(-1).k && Number.isInteger(q.nums.at(-1).v)) w.push({q: {...q, nums: q.nums.slice(0, -1)}, qty: q.nums.at(-1).v, pen: .04, why: ''});
    q.nums.forEach((n, i) => { if (big(n)) { const s = String(n.v); for (let k = 1; k < s.length; k++) if (s[k] !== '0') w.push({q: {...q, nums: [...q.nums.slice(0, i), {v: +s.slice(0, k), k: ''}, {v: +s.slice(k), k: ''}, ...q.nums.slice(i + 1)]}, qty: q.qty ?? 1, pen: .03, why: k === 1 && /칼브럭|피스/.test(q.words.join('')) ? '' : '붙은 숫자를 나눠 읽었어요'}); }
      if (n.k === 'L' && Math.abs(n.v * 10 - Math.round(n.v * 10)) > 1e-6) w.push({q: {...q, nums: q.nums.map((p, j) => j === i ? {v: Math.ceil(n.v * 10 - 1e-6) / 10, k: 'L'} : p)}, qty: q.qty ?? 1, pen: .02, why: '바로 위 10cm 길이 값이에요'}); });
    if (/피스/.test(q.words.join('')) && q.nums.length === 2 && !q.nums[1].k) for (const d of [1, -1, 2, -2]) w.push({q: {...q, nums: [q.nums[0], {v: q.nums[1].v + d, k: ''}]}, qty: q.qty ?? 1, pen: .05 + Math.abs(d) * .01, why: '그 크기가 없어 가까운 크기로 봤어요'});
    if (q.qty == null && /칼브럭|피스/.test(q.words.join('')) && q.nums.length === 2) { const n = q.nums[1], s = String(n.v); // '6에 51' = 6x5 한 갑
      if (!n.k && /^\d{2,3}$/.test(s) && s.at(-1) !== '0') w.push({q: {...q, nums: [q.nums[0], {v: +s.slice(0, -1), k: ''}]}, qty: +s.at(-1), pen: .02, why: '크기와 개수가 붙어서 나눠 읽었어요'}); }
    if (q.qty >= 100 && !q.nums.length) { const s = String(q.qty); for (let k = 1; k < s.length; k++) if (s[k] !== '0') w.push({q: {...q, nums: [{v: +s.slice(0, k), k: ''}]}, qty: +s.slice(k), pen: .08, why: '규격과 개수가 붙어서 나눠 읽었어요'}); }
    return w;
  }
  const say = new Map(); // 사장님이 부르는 말(말사전.csv)
  for (const [t, id] of data.W || []) { const q = split(t); if (q.length === 1 && byId.has(id)) say.set(sig(q[0]), id); }
  const cache = new Map();
  function special(t) { // calc.py find()과 같은 규칙: 3K·킹 힌지, 헤라 양면
    if (/힌지|흰지|한지/.test(t) && /3\s*k|kkk|[쓰스]리\s*케이|[삼3]\s*케이/.test(t)) return /8500/.test(t) ? sp[7907] : /\d{2,}/.test(t.replace('8300', '')) ? '' : sp[842];
    if (/(^|[^가-힣])킹(?![가-힣])/.test(t) && !/방수|좌/.test(t)) return /8500/.test(t) ? sp[565] : sp[64];
    if (/헤라/.test(t) && /양면/.test(t)) return /대|큰|88/.test(t.replace('헤라', '')) ? sp[7656] : sp[1202];
    for (const [g, id] of guess) if (g.test(t)) return id;
  }
  function find(q, learned) {
    const id = learned?.[q.key] || say.get(sig(q)); if (id && byId.has(id)) return {pick: byId.get(id), state: 'ok', S: 1, qty: q.qty ?? 1, list: [byId.get(id)], why: learned?.[q.key] ? '전에 고르신 품목' : ''};
    const sid = special(q.raw.join(' ')); if (sid && byId.has(sid)) return {pick: byId.get(sid), state: 'ask', qty: q.qty ?? 1, list: [byId.get(sid)], S: .9, why: '맞는지 봐 주세요'};
    const ck = q.key + '#' + q.qty + '#' + q.odd; if (cache.has(ck)) return cache.get(ck);
    let best = null;
    for (const w of ways(q)) { const l = score(w.q); if (l.length && (!best || l[0].R - w.pen > best.r)) best = {r: l[0].R - w.pen, l, w}; }
    let out;
    if (!best || best.l[0].S < .55) out = {pick: null, state: 'no', qty: q.qty ?? 1, list: best ? best.l.map(r => r.x) : [], why: best ? '비슷한 것 중에 골라 주세요' : '이런 이름의 품목이 없어요'};
    else {
      const a = best.l[0], b = best.l[1], tie = b && !a.exact && (a.S - b.S < .02 || (b.full && a.S - b.S < .08)) && a.x.v !== b.x.v, ok = a.full && !tie && !best.w.why && !q.odd;
      out = {S: a.S, pick: a.x, state: ok ? 'ok' : 'ask', qty: best.w.qty, list: best.l.map(r => r.x), why: ok ? '' : best.w.why || (tie ? '비슷한 품목이 있어요. 맞는지 봐 주세요' : '들은 말과 조금 달라요. 맞는지 봐 주세요')};
    }
    cache.set(ck, out); return out;
  }
  // 고르기 목록: 찾은 것 + 이름 앞부분이 같은 것(실리콘 백색↔밤색처럼 소리가 비슷한 순)
  function options(q, pick) {
    const l = find(q).list.slice(), said = q.words.join('') || q.raw.join('');
    if (pick) { const h = pick.n.split('(')[0].trim(); if (pick.n.includes('(')) l.splice(pick === l[0] ? 1 : 0, 0, ...items.filter(x => x !== pick && x.c && x.box === pick.box && x.n.split('(')[0].trim() === h).map(x => [x, sim(said, (x.n.match(/\(([^)]*)/) || ['', ''])[1])]).sort((a, b) => b[1] - a[1] || b[0].c - a[0].c).slice(0, 5).map(x => x[0])); }
    return [...new Set(pick ? [pick, ...l] : l)].slice(0, 9);
  }
  return {items, byId, find, options};
}
const sig = q => [...q.words.join('').split('').sort(), q.mat, ...q.nums.map(n => String(n.v)).sort(), q.unit === 'box' ? 'box' : ''].join('|');
root.Calc = {split, norm, make, sim};
})(typeof window === 'undefined' ? globalThis : window);
