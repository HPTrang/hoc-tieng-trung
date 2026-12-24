'use strict';
/* ---------- Tạo câu hỏi từ nội dung bài: Bài tập thêm, Kiểm tra, Đề thi thử ---------- */
let rnd = Math.random;
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Chạy f với bộ ngẫu nhiên cố định, để đề số 3 lúc nào cũng là đề số 3
function seeded(key, f) {
  let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return f(); } finally { rnd = Math.random; }
}
const uniq = (a, k) => { const s = new Set(); return a.filter((x) => { const v = k(x); return s.has(v) ? false : s.add(v); }); };
// Nguyên liệu của một bài
function mat(l) {
  if (l.mat) return l.mat;
  const D = l.dl.x.map((x) => [x.en, x.vi]);
  return l.mat = l.lv
    ? { W: l.words, S: [...l.S, ...D, ...l.G.flatMap((g) => g.ex), ...l.R.map((r) => [r[1], r[2]])], G: l.G, Q: l.Q.map((q) => ({ l, q })), R: l.R.map(([p, a]) => ({ p, a, l })), l }
    : { W: l.ph, S: [...l.ph.map((p) => [p.ex, p.exVi]), ...D], G: [], Q: [], R: l.rp.map(([p, a, b, c, why]) => ({ p, a, o: [b, c], why, l })), l };
}
// Gộp bài đang học với tối đa 8 bài ngay trước nó; bài đang học đứng trước
function pool(l) {
  const ls = l.review ? l.review : (() => { const a = ALL.filter((x) => !x.review && !x.pron && !x.ie); return [l, ...a.slice(0, a.indexOf(l)).reverse().slice(0, 8)]; })();
  const ms = ls.map(mat), P = { all: ls, near: l.review ? ls.length : 1 };
  for (const k of ['W', 'S', 'G', 'Q', 'R']) { const first = shuf(ms.slice(0, P.near).flatMap((m) => m[k])), rest = shuf(ms.slice(P.near).flatMap((m) => m[k])); P[k] = [...first, ...rest]; }
  P.S = uniq(P.S, (x) => x[0]);
  return P;
}
const wc = (s) => s.split(' ').length;
const near = (l) => l.level.st.flatMap((s) => s.L).filter((x) => x.words || x.ph);
const wrongW = (w, k) => shuf(uniq(near(w.l).flatMap((x) => x.words || x.ph).filter((x) => x.vi !== w.vi && x.en !== w.en), (x) => x[k])).slice(0, 3).map((x) => x[k]);
const wrongS = (P, s) => shuf(uniq(P.S.filter((x) => x[1] !== s[1]), (x) => x[1])).slice(0, 3).map((x) => x[1]);
// Bỏ trống một từ dài trong câu, ưu tiên từ đang học
function gap(en, keys) {
  const ws = [...en.matchAll(/[A-Za-z']+/g)], has = new Set(keys);
  const inP = ws.filter((m) => m[0].length > 2 && has.has(m[0].toLowerCase()));
  const m = (inP.length ? inP : ws).sort((a, c) => c[0].length - a[0].length)[0], w = m[0];
  return { w, fill: en.slice(0, m.index) + w[0] + '____' + en.slice(m.index + w.length) };
}
const keysOf = (l) => (l.words || l.ph).flatMap((w) => w.en.toLowerCase().match(/[a-z']+/g));
const K = {
  hearW: (w) => ({ h: 'Nghe rồi chọn nghĩa đúng', say: w.en, a: w.vi, o: shuf([w.vi, ...wrongW(w, 'vi')]), why: w.en, w: w.id }),
  viW: (w) => ({ h: `Tiếng Anh là gì: “${w.vi}”`, a: w.en, o: shuf([w.en, ...wrongW(w, 'en')]), why: w.ex || w.ipa, w: w.id }),
  enW: (w) => ({ h: `“${w.en}” nghĩa là gì?`, a: w.vi, o: shuf([w.vi, ...wrongW(w, 'vi')]), why: w.ex || w.ipa, w: w.id }),
  tf: (w) => { const ok = rnd() < 0.5, v = ok ? w.vi : wrongW(w, 'vi')[0]; return { h: 'Đúng hay sai?', text: w.en, sub: `Nghĩa là: ${v}`, a: ok ? 'Đúng' : 'Sai', o: ['Đúng', 'Sai'], why: `${w.en}: ${w.vi}`, w: w.id }; },
  spell: (w) => ({ h: 'Viết bằng tiếng Anh', sub: `${w.vi} (bắt đầu bằng “${w.en[0]}”)`, type: w.en, a: w.en, w: w.id }),
  fill: (s, P) => { const g = gap(s[0], P.keys || (P.keys = P.all.flatMap(keysOf))); return { h: 'Điền từ còn thiếu', sub: s[1], fill: g.fill, a: g.w, why: s[0] }; },
  arr: (s) => ({ h: 'Sắp xếp thành câu', sub: s[1], arr: s[0].split(' '), a: s[0] }),
  dict: (s) => ({ h: 'Nghe rồi chép lại cả câu', say: s[0], type: s[0], a: s[0], why: s[1], hide: 1 }),
  trans: (s) => ({ h: 'Dịch sang tiếng Anh', sub: s[1], type: s[0], a: s[0], free: 1 }),
  readS: (s, P) => ({ h: 'Câu này nghĩa là gì?', text: s[0], a: s[1], o: shuf([s[1], ...wrongS(P, s)]) }),
  hearS: (s, P) => ({ h: 'Nghe rồi chọn nghĩa đúng', say: s[0], a: s[1], o: shuf([s[1], ...wrongS(P, s)]), why: s[0] }),
  err: (g) => ({ h: 'Câu nào đúng?', a: g.x[1], o: shuf(g.x), why: `${g.n}: ${g.e}` }),
  fix: (g) => ({ h: 'Viết lại cho đúng', text: g.x[0], bad: 1, type: g.x[1], a: g.x[1], why: `${g.n}: ${g.e}` }),
  reply: (r, P) => ({ h: 'Câu đáp nào hợp nhất?', say: r.p, a: r.a, o: shuf([r.a, ...(r.o || shuf(uniq(P.R.filter((x) => x.a !== r.a), (x) => x.a)).slice(0, 2).map((x) => x.a))]), why: r.why ? `${r.p} ${r.why}` : r.p }),
  hearD: ({ l, q }) => ({ h: q[0], dlg: l, a: q[1], o: shuf(q.slice(1)), hide: 1 }),
  readD: ({ l, q }) => ({ h: q[0], dlg: l, show: 1, a: q[1], o: shuf(q.slice(1)) }),
  echo: (s) => ({ h: 'Nghe rồi nói lại', say: s[0], speak: s[0], a: s[0], why: s[1], hide: 1 }),
  tell: (s) => ({ h: 'Nói câu này bằng tiếng Anh', sub: s[1], speak: s[0], a: s[0] }),
  answer: (r) => ({ h: 'Nghe câu hỏi rồi đáp lại', say: r.p, sub: r.vi, speak: r.a, a: r.a })
};
const len = (a, b) => (s) => wc(s[0]) >= a && wc(s[0]) <= b;
// [mã, tên, mô tả, kỹ năng, nguồn, lọc]
const DRILLS = [
  ['hearW', 'Nghe chọn nghĩa', 'Nghe từ, chọn nghĩa tiếng Việt', 'Nghe', 'W'],
  ['hearS', 'Nghe hiểu câu', 'Nghe cả câu, chọn nghĩa', 'Nghe', 'S'],
  ['reply', 'Nghe chọn câu đáp', 'Nghe một câu, chọn cách đáp hợp nhất', 'Nghe', 'R'],
  ['hearD', 'Nghe hội thoại', 'Nghe hai người nói, chữ ẩn, rồi trả lời', 'Nghe', 'Q'],
  ['dict', 'Nghe chép câu', 'Nghe rồi gõ lại đúng từng từ', 'Nghe', 'S', len(3, 10)],
  ['enW', 'Chọn nghĩa của từ', 'Nhìn từ tiếng Anh, chọn nghĩa', 'Đọc', 'W'],
  ['tf', 'Đúng hay sai', 'Nghĩa đưa ra có đúng không', 'Đọc', 'W'],
  ['readD', 'Đọc hiểu', 'Đọc hội thoại rồi trả lời câu hỏi', 'Đọc', 'Q'],
  ['fill', 'Điền từ', 'Gõ từ còn thiếu trong câu', 'Đọc', 'S', len(3, 14)],
  ['spell', 'Viết từ', 'Nhìn nghĩa, viết từ tiếng Anh', 'Viết', 'W'],
  ['arr', 'Sắp xếp câu', 'Xếp các từ thành câu đúng', 'Viết', 'S', len(4, 10)],
  ['trans', 'Dịch câu', 'Nhìn tiếng Việt, viết tiếng Anh', 'Viết', 'S', len(3, 10)],
  ['fix', 'Sửa câu sai', 'Mỗi câu có một lỗi ngữ pháp', 'Viết', 'G'],
  ['echo', 'Nghe rồi nói lại', 'Chữ ẩn, nói lại đúng câu vừa nghe', 'Nói', 'S', len(3, 10)],
  ['tell', 'Nhìn nghĩa nói câu', 'Nhìn tiếng Việt, nói tiếng Anh', 'Nói', 'S', len(3, 10)]
];
function take(kind, P, n, skip = 0) {
  const d = DRILLS.find((x) => x[0] === kind) || { err: ['err', , , 'Đọc', 'G'], viW: ['viW', , , 'Đọc', 'W'] }[kind];
  return P[d[4]].filter(d[5] || (() => true)).slice(skip, skip + n).map((x) => Object.assign(K[kind](x, P), { sk: d[3] }));
}
const drill = (l, kind) => shuf(take(kind, pool(l), 30));
// Trộn nhiều dạng theo tỉ lệ; thiếu nguyên liệu thì bù bằng câu về từ và câu
function blend(l, plan, total, fallback) {
  const P = pool(l), Q = [];
  if (!l.review) for (const k of ['W', 'S', 'R', 'Q', 'G']) { const half = Math.ceil(P[k].length / 2); P[k] = shuf(P[k].slice(0, Math.max(half, 12))).concat(P[k].slice(Math.max(half, 12))); }
  let off = 0; const cut = (k, n, sk) => { const R = Object.assign({}, P, { W: P.W.slice(off).concat(P.W.slice(0, off)), S: P.S.slice(off).concat(P.S.slice(0, off)) }); R.keys = P.keys; off += n; return take(k, R, n, sk); };
  for (const [k, n, sk] of plan) Q.push(...cut(k, n, sk));
  // Bỏ câu trùng rồi bù cho đủ số câu
  const key = (q) => q.h + q.a + (q.say || q.sub || q.text || ''), U = uniq(Q, key), seen = new Set(U.map(key));
  for (const k of [fallback, 'viW', 'enW', 'hearW']) for (const q of U.length < total ? take(k, P, 99) : []) if (U.length < total && !seen.has(key(q))) { seen.add(key(q)); U.push(q); }
  return U;
}
const check = (l) => shuf(blend(l, l.n === 40
  ? [['hearW', 5], ['hearS', 5], ['reply', 5], ['hearD', 3], ['enW', 4], ['err', 6], ['fill', 4], ['arr', 4], ['spell', 4]]
  : [['hearW', 3], ['hearS', 2], ['reply', 3], ['enW', 2], ['err', 2], ['fill', 3], ['arr', 2], ['spell', 3]], l.n || 20, 'viW'));
const exam = (l, no, sp) => seeded(l.id + '#' + no, () => {
  const nghe = blend(l, [['hearW', 3], ['hearS', 2], ['reply', 2], ['hearD', 3]], 10, 'hearW');
  let kept = 0; const doc = blend(l, [['enW', 2], ['readD', 5], ['err', 2], ['fill', 2], ['tf', 2]], 13, 'viW').filter((q) => !q.dlg || (!nghe.some((x) => x.h === q.h && x.dlg === q.dlg) && kept++ < 2)).slice(0, 10);
  const viet = blend(l, [['arr', 2], ['spell', 2], ['dict', 1]], 5, 'spell');
  const noi = sp ? blend(l, [['echo', 3], ['tell', 2]], 5, 'echo') : blend(l, [['dict', 3], ['arr', 2]], 5, 'spell');
  return [['Nghe', nghe], ['Đọc', doc], ['Viết', viet], [sp ? 'Nói' : 'Viết', noi]].flatMap(([sk, q]) => q.map((x) => Object.assign(x, { sk })));
});
