'use strict';
/* ---------- Phần IELTS: lộ trình 8.0, đọc, nghe, nói, viết, đề tính giờ ---------- */
// Quy đổi gần đúng theo thang 40 câu
const bandOf = (ok, n) => { const r = ok / n * 40; return [[39, '9.0'], [37, '8.5'], [35, '8.0'], [33, '7.5'], [30, '7.0'], [27, '6.5'], [23, '6.0'], [19, '5.5'], [15, '5.0']].find((x) => r >= x[0] - 1e-9)?.[1] || 'dưới 5.0'; };
const overall = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length * 2) / 2;
const words = (s) => (s.trim().match(/\S+/g) || []).length;
const mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

const SKILLS = [['l', 'Nghe'], ['r', 'Đọc'], ['w', 'Viết'], ['s', 'Nói']];
const PHASES = [
  ['Giai đoạn 1', 'Dưới 5.0: xây nền', 'Chưa cần luyện đề. Làm đề lúc này chỉ nản vì thiếu từ và ngữ pháp.', ['Học hết A1, A2, B1 trong app, bắt đầu từ cấp bạn đạt dưới 70% bài cuối cấp', 'Học phần Phát âm song song, 10 phút mỗi ngày', 'Ôn từ đến hạn mỗi ngày'], [['Kiểm tra cuối A1', 'a1-f'], ['Kiểm tra cuối A2', 'a2-f'], ['Kiểm tra cuối B1', 'b1-f']]],
  ['Giai đoạn 2', 'Từ 5.0 đến 6.5: biết dạng đề', 'Vừa lên B2 vừa làm quen cách ra đề.', ['Học B2 trong app, mỗi tuần 2 đến 3 bài', 'Học 5 bài Chiến lược và 4 bài Task 1', 'Viết 2 bài mỗi tuần, sửa kỹ từng bài', 'Đọc một bài báo tiếng Anh mỗi ngày'], [['Hiểu đề và cách tính 8.0', 'ig-1'], ['Kiểm tra cuối B2', 'b2-f']]],
  ['Giai đoạn 3', 'Từ 6.5 đến 7.5: đủ ý, đủ từ theo chủ đề', 'Giai đoạn dài nhất. Điểm lên nhờ sửa lỗi, không nhờ làm thật nhiều đề.', ['Mỗi tuần 1 chủ đề IELTS đủ 6 bước và 1 bài C1', 'Ghi nhật ký lỗi cho từng câu Nghe và Đọc sai', 'Ghi âm phần Nói mỗi ngày, nghe lại', 'Mỗi tuần nhờ giáo viên chấm một bài viết', 'Cuối tuần làm một đề đầy đủ trong sách Cambridge IELTS'], [['Chủ đề 1: Giáo dục', 'i-1'], ['C1 bài 1', 'c1-1'], ['Kết hợp từ', 'ib-1']]],
  ['Giai đoạn 4', 'Từ 7.5 đến 8.0: bớt lỗi, giữ ổn định', 'Mục tiêu là lặp lại được 35/40 ở Nghe và Đọc qua nhiều đề liên tiếp.', ['Làm 2 đề đầy đủ trong app, rồi mỗi tuần 2 đề Cambridge IELTS, bấm giờ, liền một mạch', 'Viết: nhắm 7.0 đến 7.5, bài nào cũng viết lại sau khi được chấm', 'Nói: thi thử với người thật mỗi tuần, học phần Bản xứ để nói tự nhiên', 'Chỉ đăng ký thi khi 3 đề gần nhất đều đạt mục tiêu'], [['Đề đầy đủ 1', 'f-1'], ['Kho đề Viết', 'ib-4'], ['Kho đề Nói', 'ib-5'], ['Phần Bản xứ', 's1']]]
];
V.plan = () => {
  const k = S.opt.sk, v = SKILLS.map(([x]) => +k[x] || 0), full = v.every(Boolean), o = full ? overall(v) : 0;
  const cur = !full ? -1 : o < 5 ? 0 : o < 6.5 ? 1 : o < 7.5 ? 2 : 3;
  const d = S.opt.exam ? Math.round((new Date(S.opt.exam + 'T00:00') - new Date(dayKey() + 'T00:00')) / 864e5) : null;
  const low = full ? SKILLS.filter((_, i) => v[i] === Math.min(...v)).map((x) => x[1]) : [];
  const need = full ? Math.max(0, 31 - v.reduce((a, c) => a + c, 0)) : 0; // tổng 31 = trung bình 7.75, làm tròn thành 8.0
  const first = STAGES.find((s) => s.id === 's1').L[0].id;
  show('lesson', `<div class="row"><button class="btn" data-go="home">← Lộ trình</button></div><div><h1>Lộ trình IELTS 8.0</h1><p class="mute">Nhập điểm hiện tại để biết bạn đang ở giai đoạn nào</p></div>
  <div class="card"><h2>Điểm hiện tại</h2><p class="mute">Lấy từ lần thi hoặc đề thử gần nhất. Chưa có thì làm một đề Cambridge IELTS trước.</p><div class="four">${SKILLS.map(([x, n]) => `<label>${n}<select class="in" data-sk="${x}"><option value="">–</option><option value="1" ${+k[x] === 1 ? 'selected' : ''}>Mới học</option>${Array.from({ length: 13 }, (_, i) => 3 + i / 2).map((b) => `<option value="${b}" ${+k[x] === b ? 'selected' : ''}>${b.toFixed(1)}</option>`).join('')}</select></label>`).join('')}</div>
  <label>Ngày dự định thi<input class="in" type="date" id="ed" value="${esc(S.opt.exam || '')}"></label>
  <div class="fb" aria-live="polite">${full ? `<b>Điểm chung: ${o.toFixed(1)}</b><p>${o >= 8 ? 'Bạn đã ở mức mục tiêu. Giữ phong độ bằng đề tính giờ.' : `Cần thêm tổng cộng ${need} điểm ở 4 kỹ năng để được 8.0. ${low.length < 4 ? `Thấp nhất: ${low.join(', ')}.` : ''}`}</p>` : '<p>Chọn đủ 4 kỹ năng để xem điểm chung.</p>'}${d != null ? `<p>${d > 0 ? `Còn ${d} ngày đến ngày thi.` : d === 0 ? 'Hôm nay là ngày thi. Chúc bạn làm bài tốt!' : 'Ngày thi đã qua. Chọn ngày mới nếu bạn thi lại.'}</p>` : ''}</div></div>
  ${PHASES.map(([a, t, p, li, go], i) => `<div class="card ${i === cur ? 'now' : ''}"><div class="row"><b class="g" style="flex:1">${a}</b>${i === cur ? '<span class="st ok">Bạn đang ở đây</span>' : ''}</div><h2>${t}</h2><p>${p}</p><ul>${li.map((x) => `<li>${x}</li>`).join('')}</ul><div class="row">${go.map(([n, id]) => `<button class="btn" data-les="${id === 's1' ? first : id}" data-step="0">${n}</button>`).join('')}</div></div>`).join('')}
  <div class="card"><h2>Một ngày học 2 giờ</h2><ul><li>10 phút: ôn từ đến hạn</li><li>30 phút: Nghe hoặc Đọc, bấm giờ</li><li>20 phút: xem lại từng câu sai, ghi lý do sai</li><li>40 phút: Viết (ngày lẻ) hoặc sửa bài cũ (ngày chẵn)</li><li>20 phút: Nói, ghi âm rồi nghe lại</li></ul></div>
  <div class="card"><h2>Mất bao lâu?</h2><p>Tuỳ xuất phát điểm và số giờ học đều mỗi ngày. Lên một cấp như B1 lên B2 thường cần khoảng 200 giờ học, và càng lên cao càng chậm. App giúp phần nền, từ vựng, dạng câu hỏi và ý tưởng. Muốn chắc 8.0, bạn vẫn cần đề thi thật trong sách Cambridge IELTS và một người chấm Viết, Nói.</p></div>`);
  $$('[data-sk]').forEach((e) => { e.onchange = () => { S.opt.sk[e.dataset.sk] = +e.value || 0; save(); const y = scrollY; V.plan(); scrollTo(0, y); $(`[data-sk=${e.dataset.sk}]`).focus({ preventScroll: true }); }; });
  $('#ed').onchange = (e) => { S.opt.exam = e.target.value; save(); const y = scrollY; V.plan(); scrollTo(0, y); };
};

/* ---------- Lịch học từng tuần, bắt đầu từ số 0 ---------- */
const WEEKS = (() => {
  const W = [], st = (id) => STAGES.find((s) => s.id === id).L.map((l) => l.id), add = (g, ids, note) => W.push({ g, ids, note });
  const P = st('p');
  // A1 đi cùng Phát âm; hai bài một tuần
  add('A1', [...P.slice(0, 3), 'a1-1'], 'Nghe và nhại lại từng âm, chưa cần nói nhanh'); add('A1', [...P.slice(3), 'a1-2'], 'Mỗi sáng đọc to 5 phút các câu đã học');
  add('A1', ['a1-3', 'a1-r2', 'a1-4'], 'Chép tay 5 câu mỗi ngày'); add('A1', ['a1-5', 'a1-6', 'a1-r5'], 'Nghe chép câu trong Bài tập thêm');
  add('A1', ['a1-7', 'a1-8'], 'Tự giới thiệu bản thân 1 phút, ghi âm lại'); add('A1', ['a1-9', 'a1-r8', 'a1-10'], 'Tả nhà bạn bằng 8 câu');
  add('A1', ['a1-11', 'a1-12', 'a1-r11'], 'Làm một đề thi thử của bài 12'); add('A1', ['a1-f'], 'Ôn mục Từ hay sai, đạt 70% rồi mới sang A2');
  const A = ['Viết nhật ký 5 câu mỗi tối', 'Xem một video ngắn có phụ đề tiếng Anh', 'Kể lại cuối tuần của bạn, ghi âm 1 phút', 'Đóng vai cả hai vai trong hội thoại', 'Nghe chép 5 câu mỗi ngày', 'Viết một email ngắn cho bạn', 'Kể lại một chuyến đi trong 2 phút'];
  [['1', '2'], ['3', 'r2', '4'], ['5', '6', 'r5'], ['7', '8'], ['9', 'r8', '10'], ['11', '12', 'r11'], ['f']].forEach((x, i) => add('A2', x.map((n) => 'a2-' + n), A[i]));
  // B1, B2: một bài một tuần, làm hết Bài tập thêm
  const B = ['Đọc một bài báo dễ, ghi 5 từ mới', 'Viết đoạn 100 từ về chủ đề của bài', 'Nói 2 phút về chủ đề của bài, ghi âm', 'Nghe một podcast cho người học, tóm tắt 3 câu'];
  for (const [k, g] of [['b1', 'B1'], ['b2', 'B2']]) { for (let i = 1; i <= 12; i++) add(g, [`${k}-${i}`, ...(i % 3 ? [] : [`${k}-r${i - 1}`])], B[(i - 1) % 4] + '. Làm hết Bài tập thêm của bài'); add(g, [k + '-f'], 'Làm lại các bài dưới 70%'); }
  add('Chiến lược', ['ig-1', 'ig-2', 'ig-3', 'it-1'], 'Làm một đề Cambridge IELTS để biết điểm đầu vào'); add('Chiến lược', ['ig-4', 'ig-6', 'it-2', 'it-5'], 'Viết 1 bài Task 1 và 1 bài Task 2, nhờ người chấm');
  add('Chiến lược', ['ig-5', 'ig-7', 'it-6'], 'Ghi âm 3 thẻ Part 2'); add('Chiến lược', ['ib-1', 'ib-2', 'ib-3', 'it-3', 'it-4'], 'Làm lại Kết hợp từ đến khi đúng 90%');
  for (let i = 1; i <= 12; i++) add('12 chủ đề và C1', ['i-' + i, 'c1-' + i, ...(i % 3 ? [] : ['c1-r' + (i - 1), 'im-' + i / 3])], i % 2 ? 'Viết 1 đề Task 2 trong kho, nhờ người chấm' : 'Làm 1 đề Cambridge IELTS phần Nghe và Đọc, bấm giờ');
  add('12 chủ đề và C1', ['c1-f'], 'Xem lại nhật ký lỗi, tìm 3 lỗi lặp lại nhiều nhất');
  const N = ['s1', 's2', 's3', 's4'].flatMap(st);
  add('Luyện thi', ['f-1', ...N.slice(0, 3)], 'Làm đề đầy đủ đúng giờ, rồi dành gấp đôi thời gian để xem lại'); add('Luyện thi', ['ib-4', ...N.slice(3, 6)], 'Viết 3 đề Task 2, mỗi đề viết lại sau khi được chấm');
  add('Luyện thi', ['ib-5', ...N.slice(6, 9)], 'Thi thử Nói với người thật ít nhất một lần'); add('Luyện thi', ['f-2', ...N.slice(9, 12)], 'So với đề 1: phần nào chưa lên?');
  add('Luyện thi', N.slice(12), 'Từ tuần này: mỗi tuần 2 đề Cambridge IELTS, 2 bài Viết, 1 buổi Nói, đến khi 3 đề liên tiếp đạt 8.0');
  return W;
})();
const FROM = [['A1', 'Từ số 0'], ['A2', 'Xong A1'], ['B1', 'Xong A2'], ['B2', 'Xong B1'], ['Chiến lược', 'Xong B2'], ['12 chủ đề và C1', 'Khoảng 6.5']];
const les = (id) => ALL.find((l) => l.id === id);
const wDone = (w) => w.ids.every((id) => isDone(les(id)));
const wStart = () => Math.max(0, WEEKS.findIndex((w) => w.g === (S.opt.from || 'A1')));
const wNow = () => { const s = wStart(), i = WEEKS.findIndex((w, k) => k >= s && !wDone(w)); return i; };
const wRows = (w) => `<div class="list">${w.ids.map((id) => { const l = les(id), d = isDone(l), k = nextStep(l); return `<button class="les" data-les="${id}" data-step="${d ? 0 : k}"><span class="g"><b>${l.lv && !l.review ? l.lv.toUpperCase() + ' bài ' + id.split('-')[1] + ': ' : ''}${l.t}</b><span class="mute">${d ? l.d : 'Bước tới: ' + steps(l)[k]}</span></span><span class="st ${d ? 'ok' : ''}">${d ? '✓ Xong' : doneN(l) + '/' + steps(l).length}</span></button>`; }).join('')}</div>`;
const weekCard = () => { const i = wNow(); return i < 0
  ? '<div class="card"><h2>Bạn đã đi hết lịch học</h2><p>Mỗi tuần làm 2 đề Cambridge IELTS, viết 2 bài và nói 1 buổi cho đến ngày thi.</p><div class="row"><button class="btn pri" data-go="week">Xem lịch học</button></div></div>'
  : `<div class="card next"><p>Tuần ${i + 1 - wStart()} trong ${WEEKS.length - wStart()} · ${WEEKS[i].g}</p><h2>Tuần này học</h2><p>${WEEKS[i].note}.</p></div>${wRows(WEEKS[i])}<div class="row"><button class="btn" data-go="week">Lịch cả lộ trình</button><button class="btn" data-go="plan">Điểm và mục tiêu 8.0</button></div>`; };
V.week = () => {
  const s = wStart(), now = wNow(), gs = [...new Set(WEEKS.slice(s).map((w) => w.g))];
  show('lesson', `<div class="row"><button class="btn" data-go="home">← Lộ trình</button></div><div><h1>Lịch học từng tuần</h1><p class="mute">${WEEKS.length - s} tuần, mỗi ngày khoảng 2 giờ. Học ít giờ hơn thì cứ đi chậm lại, app tự nhớ bạn đang ở tuần nào</p></div>
  <label class="card">Bạn bắt đầu từ đâu?<select class="in" id="fr">${FROM.map(([v, n]) => `<option value="${v}" ${v === (S.opt.from || 'A1') ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <div class="card"><h2>Mỗi ngày</h2><ul><li>15 phút: Ôn tập từ đến hạn, làm trước tiên</li><li>60 phút: 1 đến 2 bước của bài trong tuần, nói to theo mọi câu</li><li>30 phút: Bài tập thêm, ưu tiên Nghe chép câu</li><li>15 phút: xem hoặc nghe tiếng Anh cho vui</li></ul></div>
  ${gs.map((g) => { const W = WEEKS.map((w, i) => [w, i]).filter(([w, i]) => i >= s && w.g === g), d = W.filter(([w]) => wDone(w)).length; return `<div class="stage"><h2>${g}</h2><p class="mute">Xong ${d}/${W.length} tuần</p></div>${W.map(([w, i]) => `<details class="card ${i === now ? 'now' : ''}" ${i === now ? 'open' : ''}><summary>Tuần ${i + 1 - s}${wDone(w) ? ' ✓' : i === now ? ' · đang học' : ''}<span class="wk">${w.ids.map(les).filter((l, k, A) => !l.review || A.length === 1).slice(-2).map((l) => l.t).join(', ')}</span></summary><p>${w.note}.</p>${wRows(w)}</details>`).join('')}`; }).join('')}`);
  $('#fr').onchange = (e) => { S.opt.from = e.target.value; save(); V.week(); };
};

/* ---------- Làm bài đọc và nghe: mọi câu trên một trang như đề thật ---------- */
const okAns = (q, v) => q.t === 'C' ? q.a.split('/').some((a) => same(a, v)) : v === q.a;
// parts: [{ k: 'r' | 'l', u, h }]
function paper(b, parts, end, opt = {}) {
  let no = 0; const all = [];
  const qHtml = (q) => {
    const i = no++; all.push(q);
    const o = q.t === 'T' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : q.t === 'Y' ? ['YES', 'NO', 'NOT GIVEN'] : q.t === 'M' ? seeded(q.q, () => shuf(q.o)) : null;
    const id = 'q' + i;
    return `<div class="card pq" data-i="${i}"><p id="${id}"><b>${i + 1}.</b> ${q.q.replace('____', '<span class="blank">……</span>')}</p>${o ? `<div class="opts" role="radiogroup" aria-labelledby="${id}">${o.map((x) => `<label class="btn opt"><input type="radio" name="${id}" value="${esc(x)}">${x}</label>`).join('')}</div>` : q.X ? `<select class="in" aria-labelledby="${id}"><option value="">Chọn</option>${q.X.o.map((x) => `<option>${x}</option>`).join('')}</select>` : `<input class="in" aria-labelledby="${id}" placeholder="Một từ hoặc một số" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">`}<div class="rs"></div></div>`;
  };
  // Gom các câu liền nhau cùng dạng, giữ thứ tự của đề
  const head = { T: 'TRUE nếu bài nói vậy, FALSE nếu bài nói ngược lại, NOT GIVEN nếu bài không nói', Y: 'YES nếu đúng ý tác giả, NO nếu trái ý tác giả, NOT GIVEN nếu tác giả không nói', M: 'Chọn một đáp án đúng', C: 'Điền MỘT TỪ hoặc MỘT SỐ lấy từ bài' };
  const group = (Q) => Q.map((q, i) => { const p = Q[i - 1], nw = !p || p.t !== q.t || p.X !== q.X; return (nw ? `<p class="form">${q.X ? q.X.h : head[q.t]}</p>${q.X && q.X.o[0].length > 1 ? `<ul class="card">${q.X.o.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}` : '') + qHtml(q); }).join('');
  b.innerHTML = `${opt.min ? '<div class="clock"><span>Thời gian còn lại</span><b id="clk"></b></div>' : ''}${parts.map((p, i) => p.k === 'r'
    ? `<h2>${p.h || p.u.P}</h2><div class="card passage">${p.h ? `<h3>${p.u.P}</h3>` : ''}${p.u.p.map((x, n) => p.u.abc ? `<p><b class="abc">${'ABCDEFGH'[n]}</b>${x}</p>` : `<p>${x}</p>`).join('')}</div>${group(p.u.RQ)}`
    : `<h2>${p.h || p.u.L.ctx}</h2><div class="card"><p>${p.h ? p.u.L.ctx + '. ' : ''}Đọc câu hỏi trước, rồi mới bấm nghe. ${opt.once ? 'Chỉ được nghe một lần như thi thật.' : 'Thi thật chỉ nghe một lần, nên cố trả lời hết ở lượt đầu.'}</p><div class="row"><button class="btn pri" data-pl="${i}">Bắt đầu nghe</button></div><div class="tr" data-tr="${i}"></div></div>${group(p.u.LQ)}`).join('')}<button class="btn pri" id="sub">Nộp bài</button>`;
  let run = 0, timer = 0, over = false; const T = Date.now() + (opt.min || 0) * 60000, t0 = Date.now();
  leave = () => { run++; clearInterval(timer); };
  const plays = $$('[data-pl]', b); let on = null;
  const quiet = () => { run++; hush(); if (on) { on.textContent = opt.once && !over ? 'Đã nghe' : 'Nghe lại'; on = null; } };
  plays.forEach((e) => { e.onclick = async () => {
    if (on === e) { if (!opt.once || over) quiet(); return; }
    if (on && opt.once && !over) return;
    quiet(); const r = run; on = e; e.textContent = opt.once && !over ? 'Đang nghe…' : 'Dừng';
    if (opt.once && !over) e.disabled = true;
    for (const x of parts[e.dataset.pl].u.L.x) { await say(x.en, 1, x.w); if (r !== run) return; }
    on = null; e.textContent = opt.once && !over ? 'Đã nghe' : 'Nghe lại';
  }; });
  const val = (c) => { const t = $('.in', c); if (t) return t.value.trim(); const r = $('input:checked', c); return r ? r.value : ''; };
  const submit = (late) => {
    if (over) return; quiet(); over = true; clearInterval(timer); act();
    const cs = $$('.pq', b), log = cs.map((c, i) => { const q = all[i], v = val(c), ok = okAns(q, v); return { q, ok, v }; });
    cs.forEach((c, i) => {
      const { q, ok, v } = log[i];
      $$('input,select', c).forEach((x) => { x.disabled = true; if (x.type === 'radio') { if (x.value === q.a) x.parentNode.classList.add('good'); else if (x.checked) x.parentNode.classList.add('wrong'); } });
      $('.rs', c).innerHTML = `<div class="fb"><b class="${ok ? 'good' : 'wrong'}">${ok ? 'Đúng' : (v ? 'Chưa đúng' : 'Bỏ trống') + '. Đáp án: ' + q.a.replace('/', ' hoặc ')}</b><p>${q.why}</p></div>`;
    });
    $$('[data-tr]', b).forEach((e) => { const L = parts[e.dataset.tr].u.L; e.innerHTML = `<div class="read">${L.x.map((x) => `<p><b>${L[x.w]}:</b> ${x.en}</p>`).join('')}</div>`; });
    plays.forEach((e) => { e.disabled = false; e.textContent = 'Nghe lại'; });
    if ($('.clock', b)) $('.clock', b).remove();
    $('#sub').remove();
    b.insertAdjacentHTML('afterbegin', '<div id="sum"></div>');
    end({ ok: log.filter((x) => x.ok).length, n: log.length, log, late, sec: Math.round((Date.now() - t0) / 1000) }, $('#sum'));
    scrollTo(0, 0);
  };
  $('#sub').onclick = () => { const left = $$('.pq', b).filter((c) => !val(c)).length; if (left && !confirm(`Còn ${left} câu chưa làm. Vẫn nộp bài?`)) return; submit(false); };
  if (opt.min) { const tick = () => { const s = Math.max(0, Math.round((T - Date.now()) / 1000)); $('#clk').textContent = mmss(s); if (!s) submit(true); }; tick(); timer = setInterval(tick, 500); }
}

/* ---------- Ghi âm để tự nghe lại (không gửi đi đâu, không lưu) ---------- */
let mic = null;
const micOff = () => { if (mic) { const m = mic; mic = null; clearInterval(m.t); if (m.r && m.r.state !== 'inactive') m.r.stop(); m.s.getTracks().forEach((t) => t.stop()); } };
function recBox(box, max, prep) {
  if (!(navigator.mediaDevices && window.MediaRecorder)) { box.innerHTML = '<p class="mute">Trình duyệt này không ghi âm được. Bạn hãy nói to và tự bấm giờ.</p>'; return; }
  box.innerHTML = `<div class="row">${prep ? '<button class="btn" data-p>Chuẩn bị 1 phút</button>' : ''}<button class="btn pri" data-r>Ghi âm câu trả lời</button></div><p class="mute" aria-live="polite"></p><audio controls hidden></audio>`;
  const r = $('[data-r]', box), p = $('[data-p]', box), out = $('p', box), au = $('audio', box); let pt = 0, busy = false;
  if (p) p.onclick = () => { clearInterval(pt); let s = 60; const f = () => { if (!box.isConnected) return clearInterval(pt); out.textContent = s > 0 ? `Ghi từ khoá, còn ${s} giây` : 'Hết giờ chuẩn bị. Bắt đầu nói nhé.'; if (s-- <= 0) clearInterval(pt); }; f(); pt = setInterval(f, 1000); };
  r.onclick = async () => {
    if (r.classList.contains('rec')) return micOff();
    if (busy) return; busy = true; clearInterval(pt); micOff(); hush();
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { busy = false; out.textContent = MIC['not-allowed']; return; }
    busy = false;
    if (!box.isConnected) return s.getTracks().forEach((t) => t.stop());
    micOff();
    const m = new MediaRecorder(s), ch = [], t0 = Date.now();
    m.ondataavailable = (e) => ch.push(e.data);
    m.onstop = () => {
      if (!box.isConnected) return;
      r.classList.remove('rec'); r.textContent = 'Ghi âm lại';
      const n = Math.round((Date.now() - t0) / 1000);
      out.textContent = `Bạn nói ${mmss(n)}.${prep && n < 90 ? ' Nên nói gần 2 phút: thêm cảm xúc hoặc một chi tiết cụ thể.' : ' Nghe lại và để ý chỗ bạn ngừng tìm từ.'}`;
      if (au.src) URL.revokeObjectURL(au.src);
      au.src = URL.createObjectURL(new Blob(ch, { type: m.mimeType })); au.hidden = false; act();
    };
    mic = { r: m, s, t: setInterval(() => { const n = Math.round((Date.now() - t0) / 1000); out.textContent = `Đang ghi ${mmss(n)} / ${mmss(max)}`; if (n >= max) micOff(); }, 500) };
    m.start(); r.classList.add('rec'); r.textContent = 'Dừng'; out.textContent = 'Đang ghi 0:00 / ' + mmss(max);
  };
}

/* ---------- Viết: bấm giờ, đếm từ, tự lưu nháp ---------- */
function writeBox(box, id, cmd, min, need, extra) {
  box.innerHTML = `<div class="card"><h2>${need === 150 ? 'Task 1' : 'Task 2'}</h2><p>${cmd}</p><p class="mute">Viết ít nhất ${need} từ trong khoảng ${min} phút.</p></div>${extra || ''}
  <div class="card"><div class="row"><span class="st" id="wc" style="flex:1"></span><button class="btn" id="tm">Bấm giờ ${min} phút</button></div><textarea class="in essay" id="es" aria-label="Bài viết của bạn" placeholder="Viết bài ở đây. App tự lưu nháp trên máy này."></textarea>
  <div class="row"><button class="btn" id="cp">Sao chép để nhờ Claude chấm</button></div><p class="mute" id="cm" aria-live="polite">Dán vào claude.ai để được nhận xét theo 4 tiêu chí. Điểm AI chấm chỉ để tham khảo.</p></div>
  <div class="card"><h2>Tự soát trước khi xem bài mẫu</h2>${['Tôi đã trả lời đủ mọi phần của đề', need === 150 ? 'Có đoạn tổng quan nêu xu hướng chính' : 'Quan điểm rõ từ mở bài đến kết bài', 'Mỗi đoạn chỉ có một ý chính', 'Đã soát thì, mạo từ a/the, số ít và số nhiều'].map((x) => `<label class="ck"><input type="checkbox">${x}</label>`).join('')}</div>`;
  const e = $('#es'), cnt = () => { const n = words(e.value); $('#wc').textContent = `${n}/${need} từ`; $('#wc').classList.toggle('ok', n >= need); };
  e.value = S.wr[id] || ''; cnt();
  e.oninput = () => { cnt(); if (e.value.trim()) S.wr[id] = e.value; else delete S.wr[id]; save(); };
  let t = 0; const old = leave; leave = () => { clearInterval(t); old(); };
  $('#tm').onclick = (x) => { clearInterval(t); const T = Date.now() + min * 60000, f = () => { const s = Math.max(0, Math.round((T - Date.now()) / 1000)); x.target.textContent = s ? 'Còn ' + mmss(s) : 'Hết giờ. Bấm giờ lại'; if (!s) clearInterval(t); }; f(); t = setInterval(f, 500); e.focus(); };
  $('#cp').onclick = async () => {
    if (!e.value.trim()) { $('#cm').textContent = 'Bạn chưa viết gì để sao chép.'; return; }
    const txt = `Bạn là giám khảo IELTS nghiêm khắc. Hãy chấm bài Writing ${need === 150 ? 'Task 1' : 'Task 2'} (Academic) dưới đây theo 4 tiêu chí chính thức, cho band từng tiêu chí và giải thích bằng tiếng Việt. Sau đó: (1) liệt kê từng lỗi ngữ pháp, từ vựng kèm cách sửa; (2) nêu 3 việc quan trọng nhất cần làm để lên 8.0; (3) viết lại một đoạn yếu nhất ở mức 8.0 mà vẫn giữ ý của tôi.\n\nĐỀ:\n${cmd}\n${box.dataset.more || ''}\nBÀI CỦA TÔI (${words(e.value)} từ):\n${e.value}`;
    try { await navigator.clipboard.writeText(txt); $('#cm').textContent = 'Đã sao chép. Mở claude.ai, dán vào rồi gửi.'; } catch (x) { $('#cm').textContent = 'Trình duyệt chặn sao chép. Bạn chọn bài viết và sao chép bằng tay nhé.'; }
  };
}
const fold = (t, h) => `<details class="card"><summary>${t}</summary>${h}</details>`;

/* ---------- Hình đề Task 1 ---------- */
function t1Fig(l) {
  if (l.steps) return `<ol class="card flow">${l.steps.map((x) => `<li>${x}</li>`).join('')}</ol>`;
  if (l.maps) return `<div class="maps">${l.maps.map(([y, c]) => `<div class="card"><h3>${y === 'Today' ? 'Today (ngày nay)' : y}</h3><div class="map">${c.map((x) => { const [v, en] = x.split(' / '); return `<div><b>${en}</b><small>${v}</small></div>`; }).join('')}</div></div>`).join('')}</div>`;
  const tbl = ({ unit, x, s }) => `<div class="tw"><table><tr><th>${unit === '%' ? '%' : 'Đơn vị: ' + unit.trim()}</th>${x.map((t) => `<th>${t}</th>`).join('')}</tr>${s.map(([n, d]) => `<tr><th>${n}</th>${d.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if (l.chart.type === 'table') return `<figure class="card fig">${tbl(l.chart)}</figure>`;
  if (l.chart.type === 'pie') {
    const { x, s, unit } = l.chart, pie = (i) => { let a = -Math.PI / 2; return s.map(([n, d], k) => { const b = a + d[i] / 50 * Math.PI, m = (a + b) / 2, c = (r, t) => (100 + r * Math.cos(t)).toFixed(1) + ' ' + (100 + r * Math.sin(t)).toFixed(1); const p = `<g><path d="M100 100L${c(72, a)}A72 72 0 ${d[i] > 50 ? 1 : 0} 1 ${c(72, b)}z" class="d${k + 1} sl"/><text x="${(100 + 87 * Math.cos(m)).toFixed(1)}" y="${(104 + 87 * Math.sin(m)).toFixed(1)}" text-anchor="middle" class="vl">${d[i]}%</text><title>${n}, ${x[i]}: ${d[i]}${unit}</title></g>`; a = b; return p; }).join(''); };
    return `<figure class="card fig"><figcaption class="legend">${s.map(([n], k) => `<span><i class="k${k + 1}"></i>${n}</span>`).join('')}</figcaption><div class="pies">${x.map((t, i) => `<div><h3>${t}</h3><svg viewBox="0 0 200 200" role="img" aria-label="Biểu đồ tròn ${t}, số liệu có trong bảng bên dưới">${pie(i)}</svg></div>`).join('')}</div><details><summary>Xem bảng số liệu</summary>${tbl(l.chart)}</details></figure>`;
  }
  const { type, unit, x, s } = l.chart, W = 340, H = 230, L = 34, R = 10, T = 12, B = 26, iw = W - L - R, ih = H - T - B, mx = l.chart.max || 100, y = (v) => T + ih * (1 - v / mx);
  const tip = (n, i, v) => `<title>${n}, ${x[i]}: ${v}${unit}</title>`;
  const grid = [0, 1, 2, 3, 4].map((k) => k * mx / 4).map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  let g = '';
  if (type === 'line') {
    const px = (i) => L + 14 + (iw - 28) * i / (x.length - 1);
    g = x.map((t, i) => `<text x="${px(i)}" y="${H - 8}" text-anchor="middle">${t}</text>`).join('') + s.map(([n, d], k) => `<polyline points="${d.map((v, i) => px(i) + ',' + y(v)).join(' ')}" class="s${k + 1}"/>${d.map((v, i) => `<g><circle cx="${px(i)}" cy="${y(v)}" r="14" fill="transparent"/><circle cx="${px(i)}" cy="${y(v)}" r="4.5" class="d${k + 1}"/>${tip(n, i, v)}</g>`).join('')}`).join('');
  } else {
    const gw = iw / x.length, bw = 24;
    g = x.map((t, i) => { const x0 = L + gw * i + (gw - (bw + 2) * s.length) / 2; return `<text x="${L + gw * (i + 0.5)}" y="${H - 8}" text-anchor="middle">${t}</text>` + s.map(([n, d], k) => { const a = x0 + k * (bw + 2), h = ih * d[i] / mx, t0 = y(d[i]); return `<g><path d="M${a} ${t0 + h}V${t0 + 4}q0-4 4-4h${bw - 8}q4 0 4 4V${t0 + h}z" class="d${k + 1}"/><text x="${a + bw / 2}" y="${t0 - 5}" text-anchor="middle" class="vl">${d[i]}</text>${tip(n, i, d[i])}</g>`; }).join(''); }).join('');
  }
  return `<figure class="card fig"><figcaption class="legend">${s.map(([n], k) => `<span><i class="k${k + 1}"></i>${n}</span>`).join('')}<span class="mute">Đơn vị: ${unit.trim()}</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ, số liệu có trong bảng bên dưới">${grid}${g}</svg>
  <details><summary>Xem bảng số liệu</summary>${tbl(l.chart)}</details></figure>`;
}
const t1Data = (l) => l.steps ? 'Các bước: ' + l.steps.join(' → ') : l.maps ? l.maps.map(([y, c]) => `${y}, hàng trên: ${c.slice(0, 3).map((x) => x.split(' / ')[1]).join(', ')}; hàng dưới: ${c.slice(3).map((x) => x.split(' / ')[1]).join(', ')}`).join('\n') : l.chart.s.map(([n, d]) => n + ': ' + d.map((v, i) => `${l.chart.x[i]} = ${v}${l.chart.unit}`).join(', ')).join('\n');

/* ---------- Từng bước của bài IELTS ---------- */
function ieStep(b, l, kind, h) {
  const got = (r, el) => {
    const pass = r.ok / r.n >= 0.7; if (pass) h.mark();
    el.innerHTML = `<div class="card"><h2>${r.ok}/${r.n} câu đúng</h2><p>${r.late ? 'Hết giờ. ' : ''}${pass ? 'Đạt rồi.' : 'Cần đúng 70% để qua bước này.'} Để tới 8.0 bạn cần đúng khoảng 9 trên 10 câu.${r.sec > 90 && !r.late ? ` Bạn làm trong ${Math.round(r.sec / 60)} phút.` : ''}</p><p class="mute">Kéo xuống xem giải thích từng câu.</p><div class="row">${pass ? `<button class="btn pri" id="f">Tiếp: ${h.next}</button>` : ''}<button class="btn" data-les="${l.id}" data-step="${h.st}">Làm lại</button></div></div>`;
    if (pass) $('#f').onclick = h.forward;
  };
  if (kind === 'Bài học') { b.innerHTML = l.guide.map(([t, p, li]) => `<div class="card"><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}<ul>${li.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join(''); h.foot(); }
  else if (kind === 'Hiểu bài chưa') quiz(b, shuf(l.q.map((q) => ({ h: q[1], a: q[2], o: shuf(q.slice(2, 5)), why: q[5] }))), h.result);
  else if (kind === 'Luyện từ') { const W = shuf(l.words); quiz(b, [...W.slice(0, 5).map(K.hearW), ...W.slice(5, 10).map(K.viW), ...shuf(l.words).slice(0, 8).map(K.spell)], h.result); }
  else if (l.ie === 'u' && kind === 'Reading') paper(b, [{ k: 'r', u: l }], got);
  else if (l.ie === 'u' && kind === 'Listening') paper(b, [{ k: 'l', u: l }], got);
  else if (kind === 'Đề tính giờ') {
    b.innerHTML = `<div class="card"><h2>${l.us.length * 5} câu Nghe, ${l.us.length * 8} câu Đọc trong 30 phút</h2><p>Gồm các chủ đề: ${l.us.map((u) => u.name).join(', ')}. Làm Nghe trước, mỗi bài chỉ nghe được một lần. Hết giờ app tự nộp.</p><p class="mute">Nên làm sau khi học xong ba chủ đề này ít nhất vài ngày. Thoát giữa chừng thì phải làm lại từ đầu.</p><div class="row"><button class="btn pri" id="go">Bắt đầu tính giờ</button></div></div>`;
    $('#go').onclick = () => { scrollTo(0, 0); paper(b, [...l.us.map((u, i) => ({ k: 'l', u, h: 'Listening ' + (i + 1) })), ...l.us.map((u, i) => ({ k: 'r', u, h: 'Reading ' + (i + 1) }))], (r, el) => {
      const pt = (Q) => { const s = new Set(Q), x = r.log.filter((y) => s.has(y.q)); return [x.filter((y) => y.ok).length, x.length]; };
      const a = pt(l.us.flatMap((u) => u.LQ)), c = pt(l.us.flatMap((u) => u.RQ)), pass = r.ok / r.n >= 0.7; if (pass) h.mark();
      const p = Math.round(100 * r.ok / r.n); S.ex[l.id] = { cao: Math.max((S.ex[l.id] || {}).cao || 0, p) }; save();
      el.innerHTML = `<div class="card"><h2>${r.ok}/${r.n} câu đúng</h2>${r.late ? '<p>Hết giờ, câu chưa làm tính là sai.</p>' : ''}<div class="stats"><div><b>${a[0]}/${a[1]}</b><span class="mute">Nghe, tương đương ${bandOf(...a)}</span></div><div><b>${c[0]}/${c[1]}</b><span class="mute">Đọc, tương đương ${bandOf(...c)}</span></div><div><b>${S.ex[l.id].cao}%</b><span class="mute">Cao nhất</span></div></div><p class="mute">Bài trong app ngắn và ít câu hơn đề thật, nên điểm này chỉ để theo dõi tiến bộ. Muốn biết band thật, hãy làm đề Cambridge IELTS.</p><div class="row"><button class="btn ${pass ? 'pri' : ''}" id="f">Tiếp: ${h.next}</button><button class="btn" data-les="${l.id}" data-step="0">Làm lại</button></div></div>`;
      $('#f').onclick = h.forward;
    }, { min: 30, once: true }); };
  } else if (l.ie === 'f' && kind !== 'Speaking') fullStep(b, l, kind, h);
  else if (l.ie === 'q') bankStep(b, l, kind, h);
  else if (l.ie === 'w') w2Bank(b, l, h);
  else if (l.ie === 's') s2Bank(b, l, h);
  else if (kind === 'Speaking') {
    leave = micOff;
    const card = (q, a, max, pts) => `<div class="card"><p class="en">${q}</p>${pts ? `<ul>${pts.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}<div class="row"><button class="btn" data-say="${esc(q)}">Nghe câu hỏi</button></div><div class="rb" data-max="${max}" ${pts ? 'data-prep' : ''}></div><details><summary>Trả lời mẫu</summary><p>${a}</p><div class="row"><button class="btn" data-say="${esc(a)}" data-who="B">Nghe bài mẫu</button></div></details></div>`;
    b.innerHTML = `<p class="mute">Tự nói trước rồi mới mở bài mẫu. Mượn cách nói, đừng học thuộc cả bài. Bản ghi chỉ nằm trên máy bạn và mất khi rời trang.</p><h2>Part 1: 2 đến 3 câu</h2>${l.s1.map(([q, a]) => card(q, a, 45)).join('')}<h2>Part 2: nói gần 2 phút</h2>${card(l.s2[0], l.s2[2], 120, l.s2[1].split('; '))}<h2>Part 3: nêu ý, giải thích, ví dụ</h2>${l.s3.map(([q, a]) => card(q, a, 90)).join('')}`;
    $$('.rb', b).forEach((x) => recBox(x, +x.dataset.max, 'prep' in x.dataset)); h.foot();
  } else if (kind === 'Writing') {
    writeBox(b, l.id, l.K, 40, 250, fold('Gợi ý dàn ý', `<ul>${l.O.map((x) => `<li>${x}</li>`).join('')}</ul>`));
    b.insertAdjacentHTML('beforeend', fold('Bài mẫu', `<p class="mute">Để tham khảo cách triển khai ý. App tự soạn, chưa được giám khảo chấm.</p>${l.E.map((x) => `<p>${x}</p>`).join('')}`)); h.foot();
  } else if (kind === 'Đề và cách nói') {
    b.innerHTML = `<div class="card"><p>${l.cmd}</p></div>${t1Fig(l)}<h2>Cách nói nên dùng</h2><div class="list">${l.lang.map(([en, vi]) => `<div class="word"><div class="g"><b>${en}</b><p>${vi}</p></div><button class="btn" data-say="${esc(en)}" aria-label="Nghe ${esc(en)}">Nghe</button></div>`).join('')}</div><div class="card"><h2>Bố cục 4 đoạn</h2><ul><li>Diễn đạt lại đề bằng lời của mình</li><li>Tổng quan: 2 điểm nổi bật nhất, không cần số liệu</li><li>Hai đoạn chi tiết: chọn số liệu quan trọng và so sánh, không kể hết</li><li>Không nêu ý kiến riêng, không đoán nguyên nhân</li></ul></div>`; h.foot();
  } else if (kind === 'Tự viết') { b.dataset.more = '\nSỐ LIỆU TRONG HÌNH:\n' + t1Data(l) + '\n'; writeBox(b, l.id, l.cmd, 20, 150, t1Fig(l)); h.foot(); }
  else { b.innerHTML = `${t1Fig(l)}<div class="card"><h2>Bài mẫu, ${words(l.model.join(' '))} từ</h2><p class="mute">App tự soạn, chưa được giám khảo chấm.</p>${l.model.map((x, i) => `<p class="tag">${['Mở bài', 'Tổng quan', 'Chi tiết 1', 'Chi tiết 2'][i]}</p><p>${x}</p>`).join('')}</div>`; h.foot(); }
}

/* ---------- Đề đủ độ dài ---------- */
function fullStep(b, l, kind, h) {
  if (kind === 'Writing Task 1') { b.dataset.more = '\nSỐ LIỆU TRONG HÌNH:\n' + t1Data(l.t1) + '\n'; writeBox(b, l.id + '-1', l.t1.cmd, 20, 150, t1Fig(l.t1)); b.insertAdjacentHTML('beforeend', fold('Bài mẫu', l.t1.model.map((x) => `<p>${x}</p>`).join(''))); return h.foot(); }
  if (kind === 'Writing Task 2') { writeBox(b, l.id + '-2', l.K, 40, 250, fold('Gợi ý dàn ý', `<ul>${l.O.map((x) => `<li>${x}</li>`).join('')}</ul>`)); b.insertAdjacentHTML('beforeend', fold('Bài mẫu', l.E.map((x) => `<p>${x}</p>`).join(''))); return h.foot(); }
  const li = kind === 'Listening', key = li ? 'l' : 'r', old = (S.ex[l.id] || {})[key];
  b.innerHTML = `<div class="card"><h2>${li ? '4 phần Nghe, 40 câu, 40 phút' : '3 bài Đọc, 40 câu, 60 phút'}</h2><p>${li ? 'Mỗi phần chỉ bấm nghe được một lần. Đọc câu hỏi của phần đó trước rồi mới bấm.' : 'Bài sau khó hơn bài trước. Kẹt quá 90 giây thì đoán rồi đi tiếp.'} Hết giờ app tự nộp. Thoát ra giữa chừng thì phải làm lại từ đầu.</p>${old != null ? `<p>Lần tốt nhất: ${old}/40, tương đương ${bandOf(old, 40)}.</p>` : ''}<div class="row"><button class="btn pri" id="go">Bắt đầu tính giờ</button></div></div>`;
  $('#go').onclick = () => { scrollTo(0, 0); paper(b, (li ? l.Ls : l.Ps).map((u, i) => ({ k: key, u, h: li ? u.L.ctx.replace(/^Part \d: ./, (x) => x.slice(0, -1) + x.slice(-1).toUpperCase()) : 'Reading ' + (i + 1) })), (r, el) => {
    const o = S.ex[l.id] = S.ex[l.id] || {}; o[key] = Math.max(o[key] || 0, r.ok); h.mark();
    const ps = li ? l.Ls : l.Ps;
    el.innerHTML = `<div class="card"><h2>${r.ok}/40 câu đúng, khoảng band ${bandOf(r.ok, 40)}</h2>${r.late ? '<p>Hết giờ, câu chưa làm tính là sai.</p>' : ''}<div class="stats">${ps.map((u, i) => { const s = new Set(li ? u.LQ : u.RQ), x = r.log.filter((y) => s.has(y.q)); return `<div><b>${x.filter((y) => y.ok).length}/${x.length}</b><span class="mute">${li ? 'Phần' : 'Bài'} ${i + 1}</span></div>`; }).join('')}</div><p class="mute">Quy đổi gần đúng. Đề do app tự soạn, chưa được cân độ khó như đề thật.</p><div class="row"><button class="btn pri" id="f">Tiếp: ${h.next}</button><button class="btn" data-les="${l.id}" data-step="${h.st}">Làm lại</button></div></div>`;
    $('#f').onclick = h.forward;
  }, { min: li ? 40 : 60, once: li }); };
}

/* ---------- Kho luyện ---------- */
const BANK = { col: rows(BANK_COL), para: rows(BANK_PARA), err: rows(BANK_ERR) };
function bankStep(b, l, kind, h) {
  const R = BANK[l.bank], full = (r) => r[0].replace('____', r[1]).replace('_ -', '-').replace(' -', '-');
  if (kind === 'Luyện') return quiz(b, shuf(R).slice(0, 20).map((r, i) => l.bank === 'col' ? { h: 'Điền từ đúng', sub: r[4], text: r[0], a: r[1], o: shuf(r.slice(1, 4)), why: full(r) }
    : l.bank === 'para' ? { h: 'Câu nào cùng nghĩa?', text: r[0], a: r[1], o: shuf(r.slice(1, 4)), why: r[4] }
      : i % 2 ? { h: 'Viết lại cho đúng', text: r[0], bad: 1, type: r[1], a: r[1], why: r[2] } : { h: 'Câu nào đúng?', a: r[1], o: shuf(r.slice(0, 2)), why: r[2] }), h.result);
  b.innerHTML = `<div class="list">${R.map((r) => { const en = l.bank === 'col' ? full(r) : r[1]; return `<div class="word"><div class="g">${l.bank === 'err' ? `<p class="old">${r[0]}</p>` : l.bank === 'para' ? `<p>${r[0]}</p>` : ''}<b>${en}</b><p class="mute">${l.bank === 'col' ? r[4] : l.bank === 'para' ? r[4] : r[2]}</p></div><button class="btn" data-say="${esc(en)}" aria-label="Nghe ${esc(en)}">Nghe</button></div>`; }).join('')}</div>`; h.foot();
}
const W2 = rows(BANK_W2), S2 = rows(BANK_S2), S1 = rows(BANK_S1);
function w2Bank(b, l, h) {
  const list = () => {
    leave(); leave = () => {};
    b.innerHTML = Object.entries(W2_T).map(([k, n]) => `<h2>${n}</h2><div class="list">${W2.map((r, i) => [r, i]).filter(([r]) => r[0] === k).map(([r, i]) => { const c = words(S.wr['w2-' + i] || ''); return `<button class="les" data-w="${i}"><span class="g">${r[1]}</span><span class="st ${c >= 250 ? 'ok' : ''}">${c ? c + ' từ' : ''}</span></button>`; }).join('')}</div>`).join('');
    $$('[data-w]', b).forEach((e) => { e.onclick = () => open(+e.dataset.w); }); h.foot();
  };
  const open = (i) => {
    writeBox(b, 'w2-' + i, W2[i][1], 40, 250, fold('Gợi ý ý tưởng', `<ul><li>${W2[i][2]}</li><li>${W2[i][3]}</li></ul>`));
    b.insertAdjacentHTML('afterbegin', '<div class="row"><button class="btn" id="bk">← Danh sách đề</button></div>'); $('#bk').onclick = () => { list(); scrollTo(0, 0); }; scrollTo(0, 0);
  };
  list();
}
function s2Bank(b, l, h) {
  let i = -1, k = -1;
  const pick = (n, o) => { let x; do x = Math.floor(Math.random() * n); while (x === o); return x; };
  const go = () => {
    micOff(); hush(); leave = micOff; i = pick(S2.length, i); k = pick(S1.length, k);
    const [q, pts, p3] = S2[i], [t, ...q1] = S1[k];
    const card = (x, max, li) => `<div class="card"><p class="en">${x}</p>${li ? `<ul>${li.map((y) => `<li>${y}</li>`).join('')}</ul>` : ''}<div class="row"><button class="btn" data-say="${esc(x)}">Nghe câu hỏi</button></div><div class="rb" data-max="${max}" ${li ? 'data-prep' : ''}></div></div>`;
    b.innerHTML = `<div class="row"><button class="btn pri" id="nw">Đổi đề khác</button></div><p class="mute">Mỗi lần mở là một buổi thi mới, lấy ngẫu nhiên. Trả lời liền mạch, xong mới nghe lại.</p><h2>Part 1: ${t}</h2>${q1.map((x) => card(x, 45)).join('')}<h2>Part 2</h2>${card(q, 120, pts.split('; '))}<h2>Part 3</h2>${p3.split('; ').map((x) => card(x, 90)).join('')}`;
    $$('.rb', b).forEach((x) => recBox(x, +x.dataset.max, 'prep' in x.dataset)); $('#nw').onclick = () => { go(); scrollTo(0, 0); }; h.foot();
  };
  go();
}
