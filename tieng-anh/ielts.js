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
  ['Giai đoạn 3', 'Từ 6.5 đến 7.5: đủ ý, đủ từ theo chủ đề', 'Giai đoạn dài nhất. Điểm lên nhờ sửa lỗi, không nhờ làm thật nhiều đề.', ['Học 12 chủ đề: mỗi tuần 1 chủ đề, làm đủ 6 bước', 'Ghi nhật ký lỗi cho từng câu Nghe và Đọc sai', 'Ghi âm phần Nói mỗi ngày, nghe lại', 'Mỗi tuần nhờ giáo viên chấm một bài viết', 'Cuối tuần làm một đề đầy đủ trong sách Cambridge IELTS'], [['Chủ đề 1: Giáo dục', 'i-1'], ['Đề tính giờ 1', 'im-1']]],
  ['Giai đoạn 4', 'Từ 7.5 đến 8.0: bớt lỗi, giữ ổn định', 'Mục tiêu là lặp lại được 35/40 ở Nghe và Đọc qua nhiều đề liên tiếp.', ['Mỗi tuần 2 đề đầy đủ, bấm giờ, làm liền một mạch', 'Viết: nhắm 7.0 đến 7.5, bài nào cũng viết lại sau khi được chấm', 'Nói: thi thử với người thật mỗi tuần, học phần Bản xứ để nói tự nhiên', 'Chỉ đăng ký thi khi 3 đề gần nhất đều đạt mục tiêu'], [['Đề tính giờ 4', 'im-4'], ['Phần Bản xứ', 's1']]]
];
V.plan = () => {
  const k = S.opt.sk, v = SKILLS.map(([x]) => +k[x] || 0), full = v.every(Boolean), o = full ? overall(v) : 0;
  const cur = !full ? -1 : o < 5 ? 0 : o < 6.5 ? 1 : o < 7.5 ? 2 : 3;
  const d = S.opt.exam ? Math.round((new Date(S.opt.exam + 'T00:00') - new Date(dayKey() + 'T00:00')) / 864e5) : null;
  const low = full ? SKILLS.filter((_, i) => v[i] === Math.min(...v)).map((x) => x[1]) : [];
  const need = full ? Math.max(0, 31 - v.reduce((a, c) => a + c, 0)) : 0; // tổng 31 = trung bình 7.75, làm tròn thành 8.0
  const first = STAGES.find((s) => s.id === 's1').L[0].id;
  show('lesson', `<div class="row"><button class="btn" data-go="home">← Lộ trình</button></div><div><h1>Lộ trình IELTS 8.0</h1><p class="mute">Nhập điểm hiện tại để biết bạn đang ở giai đoạn nào</p></div>
  <div class="card"><h2>Điểm hiện tại</h2><p class="mute">Lấy từ lần thi hoặc đề thử gần nhất. Chưa có thì làm một đề Cambridge IELTS trước.</p><div class="four">${SKILLS.map(([x, n]) => `<label>${n}<select class="in" data-sk="${x}"><option value="">–</option>${Array.from({ length: 13 }, (_, i) => 3 + i / 2).map((b) => `<option value="${b}" ${+k[x] === b ? 'selected' : ''}>${b.toFixed(1)}</option>`).join('')}</select></label>`).join('')}</div>
  <label>Ngày dự định thi<input class="in" type="date" id="ed" value="${esc(S.opt.exam || '')}"></label>
  <div class="fb" aria-live="polite">${full ? `<b>Điểm chung: ${o.toFixed(1)}</b><p>${o >= 8 ? 'Bạn đã ở mức mục tiêu. Giữ phong độ bằng đề tính giờ.' : `Cần thêm tổng cộng ${need} điểm ở 4 kỹ năng để được 8.0. ${low.length < 4 ? `Thấp nhất: ${low.join(', ')}.` : ''}`}</p>` : '<p>Chọn đủ 4 kỹ năng để xem điểm chung.</p>'}${d != null ? `<p>${d > 0 ? `Còn ${d} ngày đến ngày thi.` : d === 0 ? 'Hôm nay là ngày thi. Chúc bạn làm bài tốt!' : 'Ngày thi đã qua. Chọn ngày mới nếu bạn thi lại.'}</p>` : ''}</div></div>
  ${PHASES.map(([a, t, p, li, go], i) => `<div class="card ${i === cur ? 'now' : ''}"><div class="row"><b class="g" style="flex:1">${a}</b>${i === cur ? '<span class="st ok">Bạn đang ở đây</span>' : ''}</div><h2>${t}</h2><p>${p}</p><ul>${li.map((x) => `<li>${x}</li>`).join('')}</ul><div class="row">${go.map(([n, id]) => `<button class="btn" data-les="${id === 's1' ? first : id}" data-step="0">${n}</button>`).join('')}</div></div>`).join('')}
  <div class="card"><h2>Một ngày học 2 giờ</h2><ul><li>10 phút: ôn từ đến hạn</li><li>30 phút: Nghe hoặc Đọc, bấm giờ</li><li>20 phút: xem lại từng câu sai, ghi lý do sai</li><li>40 phút: Viết (ngày lẻ) hoặc sửa bài cũ (ngày chẵn)</li><li>20 phút: Nói, ghi âm rồi nghe lại</li></ul></div>
  <div class="card"><h2>Mất bao lâu?</h2><p>Tuỳ xuất phát điểm và số giờ học đều mỗi ngày. Lên một cấp như B1 lên B2 thường cần khoảng 200 giờ học, và càng lên cao càng chậm. App giúp phần nền, từ vựng, dạng câu hỏi và ý tưởng. Muốn chắc 8.0, bạn vẫn cần đề thi thật trong sách Cambridge IELTS và một người chấm Viết, Nói.</p></div>`);
  $$('[data-sk]').forEach((e) => { e.onchange = () => { S.opt.sk[e.dataset.sk] = +e.value || 0; save(); const y = scrollY; V.plan(); scrollTo(0, y); $(`[data-sk=${e.dataset.sk}]`).focus({ preventScroll: true }); }; });
  $('#ed').onchange = (e) => { S.opt.exam = e.target.value; save(); const y = scrollY; V.plan(); scrollTo(0, y); };
};
const planCard = () => `<div class="card"><h2>Lộ trình IELTS 8.0</h2><p>4 giai đoạn từ nền tảng đến phòng thi. Nhập điểm hiện tại để biết nên bắt đầu ở đâu.</p><div class="row"><button class="btn pri" data-go="plan">Xem lộ trình</button></div></div>`;

/* ---------- Làm bài đọc và nghe: mọi câu trên một trang như đề thật ---------- */
const okAns = (q, v) => q.t === 'C' ? q.a.split('/').some((a) => same(a, v)) : v === q.a;
// parts: [{ k: 'r' | 'l', u, h }]
function paper(b, parts, end, opt = {}) {
  let no = 0; const all = [];
  const qHtml = (q) => {
    const i = no++; all.push(q);
    const o = q.t === 'T' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : q.t === 'M' ? seeded(q.q, () => shuf(q.o)) : null;
    const id = 'q' + i;
    return `<div class="card pq" data-i="${i}"><p id="${id}"><b>${i + 1}.</b> ${q.q.replace('____', '<span class="blank">……</span>')}</p>${o ? `<div class="opts" role="radiogroup" aria-labelledby="${id}">${o.map((x) => `<label class="btn opt"><input type="radio" name="${id}" value="${esc(x)}">${x}</label>`).join('')}</div>` : `<input class="in" aria-labelledby="${id}" placeholder="Một từ hoặc một số" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">`}<div class="rs"></div></div>`;
  };
  const group = (Q) => ['T', 'M', 'C'].map((t) => { const G = Q.filter((q) => q.t === t); return G.length ? `<p class="form">${{ T: 'TRUE nếu bài nói vậy, FALSE nếu bài nói ngược lại, NOT GIVEN nếu bài không nói', M: 'Chọn một đáp án đúng', C: 'Điền MỘT TỪ hoặc MỘT SỐ lấy từ bài' }[t]}</p>${G.map(qHtml).join('')}` : ''; }).join('');
  b.innerHTML = `${opt.min ? '<div class="clock"><span>Thời gian còn lại</span><b id="clk"></b></div>' : ''}${parts.map((p, i) => p.k === 'r'
    ? `<h2>${p.h || p.u.P}</h2><div class="card passage">${p.h ? `<h3>${p.u.P}</h3>` : ''}${p.u.p.map((x) => `<p>${x}</p>`).join('')}</div>${group(p.u.RQ)}`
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
      $$('input', c).forEach((x) => { x.disabled = true; if (x.type === 'radio') { if (x.value === q.a) x.parentNode.classList.add('good'); else if (x.checked) x.parentNode.classList.add('wrong'); } });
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
  const { type, unit, x, s } = l.chart, W = 340, H = 230, L = 34, R = 10, T = 12, B = 26, iw = W - L - R, ih = H - T - B, y = (v) => T + ih * (1 - v / 100);
  const tip = (n, i, v) => `<title>${n}, ${x[i]}: ${v}${unit}</title>`;
  const grid = [0, 25, 50, 75, 100].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  let g = '';
  if (type === 'line') {
    const px = (i) => L + 14 + (iw - 28) * i / (x.length - 1);
    g = x.map((t, i) => `<text x="${px(i)}" y="${H - 8}" text-anchor="middle">${t}</text>`).join('') + s.map(([n, d], k) => `<polyline points="${d.map((v, i) => px(i) + ',' + y(v)).join(' ')}" class="s${k + 1}"/>${d.map((v, i) => `<g><circle cx="${px(i)}" cy="${y(v)}" r="14" fill="transparent"/><circle cx="${px(i)}" cy="${y(v)}" r="4.5" class="d${k + 1}"/>${tip(n, i, v)}</g>`).join('')}`).join('');
  } else {
    const gw = iw / x.length, bw = 24;
    g = x.map((t, i) => { const x0 = L + gw * i + (gw - (bw + 2) * s.length) / 2; return `<text x="${L + gw * (i + 0.5)}" y="${H - 8}" text-anchor="middle">${t}</text>` + s.map(([n, d], k) => { const a = x0 + k * (bw + 2), h = ih * d[i] / 100, t0 = y(d[i]); return `<g><path d="M${a} ${t0 + h}V${t0 + 4}q0-4 4-4h${bw - 8}q4 0 4 4V${t0 + h}z" class="d${k + 1}"/><text x="${a + bw / 2}" y="${t0 - 5}" text-anchor="middle" class="vl">${d[i]}</text>${tip(n, i, d[i])}</g>`; }).join(''); }).join('');
  }
  return `<figure class="card fig"><figcaption class="legend">${s.map(([n], k) => `<span><i class="k${k + 1}"></i>${n}</span>`).join('')}<span class="mute">Đơn vị: ${unit}</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ, số liệu có trong bảng bên dưới">${grid}${g}</svg>
  <details><summary>Xem bảng số liệu</summary><table><tr><th></th>${x.map((t) => `<th>${t}</th>`).join('')}</tr>${s.map(([n, d]) => `<tr><th>${n}</th>${d.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></details></figure>`;
}
const t1Data = (l) => l.steps ? 'Các bước: ' + l.steps.join(' → ') : l.maps ? l.maps.map(([y, c]) => `${y}, hàng trên: ${c.slice(0, 3).map((x) => x.split(' / ')[1]).join(', ')}; hàng dưới: ${c.slice(3).map((x) => x.split(' / ')[1]).join(', ')}`).join('\n') : l.chart.s.map(([n, d]) => n + ': ' + d.map((v, i) => `${l.chart.x[i]} = ${v}%`).join(', ')).join('\n');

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
  else if (kind === 'Reading') paper(b, [{ k: 'r', u: l }], got);
  else if (kind === 'Listening') paper(b, [{ k: 'l', u: l }], got);
  else if (kind === 'Đề tính giờ') {
    b.innerHTML = `<div class="card"><h2>${l.us.length * 5} câu Nghe, ${l.us.length * 8} câu Đọc trong 30 phút</h2><p>Gồm các chủ đề: ${l.us.map((u) => u.name).join(', ')}. Làm Nghe trước, mỗi bài chỉ nghe được một lần. Hết giờ app tự nộp.</p><p class="mute">Nên làm sau khi học xong ba chủ đề này ít nhất vài ngày. Thoát giữa chừng thì phải làm lại từ đầu.</p><div class="row"><button class="btn pri" id="go">Bắt đầu tính giờ</button></div></div>`;
    $('#go').onclick = () => { scrollTo(0, 0); paper(b, [...l.us.map((u, i) => ({ k: 'l', u, h: 'Listening ' + (i + 1) })), ...l.us.map((u, i) => ({ k: 'r', u, h: 'Reading ' + (i + 1) }))], (r, el) => {
      const pt = (Q) => { const s = new Set(Q), x = r.log.filter((y) => s.has(y.q)); return [x.filter((y) => y.ok).length, x.length]; };
      const a = pt(l.us.flatMap((u) => u.LQ)), c = pt(l.us.flatMap((u) => u.RQ)), pass = r.ok / r.n >= 0.7; if (pass) h.mark();
      const p = Math.round(100 * r.ok / r.n); S.ex[l.id] = { cao: Math.max((S.ex[l.id] || {}).cao || 0, p) }; save();
      el.innerHTML = `<div class="card"><h2>${r.ok}/${r.n} câu đúng</h2>${r.late ? '<p>Hết giờ, câu chưa làm tính là sai.</p>' : ''}<div class="stats"><div><b>${a[0]}/${a[1]}</b><span class="mute">Nghe, tương đương ${bandOf(...a)}</span></div><div><b>${c[0]}/${c[1]}</b><span class="mute">Đọc, tương đương ${bandOf(...c)}</span></div><div><b>${S.ex[l.id].cao}%</b><span class="mute">Cao nhất</span></div></div><p class="mute">Bài trong app ngắn và ít câu hơn đề thật, nên điểm này chỉ để theo dõi tiến bộ. Muốn biết band thật, hãy làm đề Cambridge IELTS.</p><div class="row"><button class="btn ${pass ? 'pri' : ''}" id="f">Tiếp: ${h.next}</button><button class="btn" data-les="${l.id}" data-step="0">Làm lại</button></div></div>`;
      $('#f').onclick = h.forward;
    }, { min: 30, once: true }); };
  } else if (kind === 'Speaking') {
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
