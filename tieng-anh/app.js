'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const M = $('#m');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Lưu tiến độ (khoá riêng, không đụng app tiếng Trung) ---------- */
const KEY = 'en-app-v1';
const DAYS = [1, 2, 4, 7, 15, 30];
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
function clean(o) {
  const d = { done: {}, srs: {}, days: {}, sp: { n: 0, sum: 0 }, bad: {}, ex: {}, best: {}, min: {}, wr: {}, opt: { acc: 'en-US', rate: 1, vi: true, lv: 'i', ie: 1, sk: {}, exam: '' } };
  if (!isObj(o)) return d;
  for (const k of ['done', 'srs', 'days', 'sp', 'bad', 'ex', 'best', 'min', 'wr', 'opt']) if (isObj(o[k])) Object.assign(d[k], o[k]);
  for (const k in d.srs) if (!isObj(d.srs[k]) || !Number.isFinite(d.srs[k].lv) || !Number.isFinite(d.srs[k].due)) delete d.srs[k];
  for (const k in d.done) if (!isObj(d.done[k])) delete d.done[k];
  for (const k in d.ex) if (!isObj(d.ex[k])) delete d.ex[k];
  for (const g of ['days', 'bad', 'best', 'min']) for (const k in d[g]) if (!Number.isFinite(d[g][k])) delete d[g][k];
  for (const k in d.wr) if (typeof d.wr[k] !== 'string') delete d.wr[k];
  if (!isObj(d.opt.sk)) d.opt.sk = {};
  if (!/^(\d{4}-\d{2}-\d{2})?$/.test(d.opt.exam)) d.opt.exam = '';
  // Người đã học bản cũ: lần đầu mở bản này thì chuyển sang tab IELTS một lần
  if (!LEVELS.some((v) => v.id === d.opt.lv) || !isObj(o.opt) || !o.opt.ie) { d.opt.lv = 'i'; d.opt.ie = 1; }
  if (!Number.isFinite(d.sp.n) || !Number.isFinite(d.sp.sum)) d.sp = { n: 0, sum: 0 };
  if (!['en-US', 'en-GB'].includes(d.opt.acc)) d.opt.acc = 'en-US';
  if (![0.75, 0.9, 1, 1.15].includes(d.opt.rate)) d.opt.rate = 1;
  return d;
}
let S;
try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = clean(null); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dueAt = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); };
const act = () => { S.days[dayKey()] = (S.days[dayKey()] || 0) + 1; save(); };
const IE_ST = { g: ['Bài học', 'Hiểu bài chưa'], t: ['Đề và cách nói', 'Tự viết', 'Bài mẫu'], u: ['Từ vựng', 'Luyện từ', 'Reading', 'Listening', 'Speaking', 'Writing'], m: ['Đề tính giờ'], q: ['Xem và học', 'Luyện'], w: ['Chọn đề và viết'], s: ['Luyện nói theo thẻ'], f: ['Listening', 'Reading', 'Writing Task 1', 'Writing Task 2', 'Speaking'] };
const steps = (l) => l.ie ? IE_ST[l.ie] : l.pron ? ['Lý thuyết', 'Luyện tai'] : l.review ? ['Kiểm tra'] : l.lv ? ['Từ vựng', 'Hội thoại', 'Câu mẫu', 'Ngữ pháp', 'Phản xạ', 'Viết câu', 'Kiểm tra'] : ['Cụm từ', 'Hội thoại', 'Nói tự nhiên', 'Bài tập', 'Đóng vai'];
const doneN = (l) => steps(l).filter((_, i) => (S.done[l.id] || {})[i]).length;
const isDone = (l) => doneN(l) === steps(l).length;
const streak = () => { let n = 0, i = S.days[dayKey()] ? 0 : -1; while (S.days[dayKey(i)]) { n++; i--; } return n; };
const due = () => PHRASES.filter((p) => S.srs[p.id] && S.srs[p.id].due <= Date.now());

/* ---------- Đọc tiếng Anh ---------- */
const TTS = 'speechSynthesis' in window;
let voices = [], tok = 0;
function loadVoices() {
  const good = /natural|neural|premium|enhanced|siri|google|aria|jenny|guy|samantha|ava|allison|alex|daniel|kate|serena/i;
  const bad = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|espeak/i;
  voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang))
    .map((v) => ({ v, s: (good.test(v.name) ? 2 : 0) - (bad.test(v.name) ? 5 : 0) })).sort((a, b) => b.s - a.s).map((x) => x.v);
}
if (TTS) { loadVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', loadVoices); }
const hush = () => { tok++; if (TTS) speechSynthesis.cancel(); };
function say(text, rate = 1, who = 'A') {
  hush();
  const my = tok;
  if (!TTS) return Promise.resolve(false);
  return new Promise((res) => {
    const u = new SpeechSynthesisUtterance(text.replace(/[↗↘]/g, '').replace(/ \/ /g, '. '));
    const mine = voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === S.opt.acc.toLowerCase());
    const v = mine[who === 'B' && mine[1] ? 1 : 0];
    if (v) u.voice = v;
    u.lang = S.opt.acc;
    u.rate = S.opt.rate * rate;
    if (who === 'B' && !mine[1]) u.pitch = 0.8;
    let t;
    const end = () => { clearTimeout(t); res(my === tok); };
    u.onend = u.onerror = end;
    t = setTimeout(end, 4000 + text.length * 160); // có trình duyệt không báo khi đọc xong
    say.u = u; // giữ tham chiếu để Chrome không huỷ giữa chừng
    speechSynthesis.speak(u);
  });
}

/* ---------- Nghe người học nói ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
const MIC = { 'not-allowed': 'Micro đang bị chặn. Hãy cho phép micro trong cài đặt trình duyệt.', 'service-not-allowed': 'Trình duyệt chặn nhận giọng nói. Trên iPhone, bật Đọc chính tả rồi mở bằng Safari.', 'no-speech': 'Chưa nghe thấy gì. Bấm nói lại nhé.', 'audio-capture': 'Không tìm thấy micro.', network: 'Nhận giọng nói cần có mạng.' };
const stopRec = () => { if (rec) { const r = rec; rec = null; try { r.abort(); } catch (e) {} } };
function hear(cb) {
  hush(); stopRec();
  const r = rec = new SR();
  let ok = false, err = '';
  r.lang = S.opt.acc; r.interimResults = false; r.maxAlternatives = 4;
  r.onresult = (e) => { if (rec !== r) return; ok = true; cb({ alts: [...e.results[0]].map((x) => x.transcript) }); };
  r.onerror = (e) => { err = MIC[e.error] || 'Chưa nhận được giọng nói. Thử lại nhé.'; };
  r.onend = () => { if (rec !== r) return; rec = null; if (!ok) cb({ err: err || MIC['no-speech'] }); };
  try { r.start(); } catch (e) { rec = null; cb({ err: 'Không bật được micro. Thử lại nhé.' }); }
}
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const EXP = { gonna: 'going to', wanna: 'want to', gotta: 'got to', kinda: 'kind of', lemme: 'let me', dunno: "do not know", "won't": 'will not', "can't": 'can not', cannot: 'can not', "what've": 'what have', okay: 'ok', yeah: 'yes', yep: 'yes' };
const exp = (w) => {
  w = w.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9']/g, '');
  if (/^\d+$/.test(w) && NUM[+w]) w = NUM[+w];
  return (EXP[w] || w.replace(/n't$/, ' not').replace(/'re$/, ' are').replace(/'m$/, ' am').replace(/'ll$/, ' will').replace(/'ve$/, ' have').replace(/'d$/, ' would').replace(/'s$/, ' is')).split(' ').filter(Boolean);
};
// So từng từ bằng dãy con chung dài nhất
function grade(target, alts) {
  const words = target.split(/[\s-]+/), T = [];
  words.forEach((w, i) => exp(w).forEach((x) => T.push([x, i])));
  let best = null;
  for (const a of alts) {
    const H = a.split(/[\s-]+/).flatMap(exp), n = T.length, m = H.length;
    const L = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = T[i][0] === H[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const miss = new Set();
    let i = 0, j = 0;
    while (i < n) { if (j < m && T[i][0] === H[j]) { i++; j++; } else if (j < m && L[i][j + 1] >= L[i + 1][j]) j++; else { miss.add(T[i][1]); i++; } }
    const pct = Math.round(100 * L[0][0] / Math.max(n, m, 1));
    if (!best || pct > best.pct) best = { pct, heard: a, html: words.map((w, k) => `<span class="${miss.has(k) ? 'miss' : 'hit'}">${esc(w)}</span>`).join(' ') };
  }
  return best;
}
// Gắn nút micro + khung kết quả vào một ô
function micBox(box, text, onScore, plain) {
  box.innerHTML = SR ? `<div class="row"><button class="btn ${plain ? '' : 'pri'} mic">Bấm để nói</button></div><div class="out" aria-live="polite"></div>`
    : `<p class="mute">Trình duyệt này không chấm giọng nói được (dùng Chrome hoặc Safari để được chấm). Bạn hãy nói to rồi so với mẫu.</p><div class="row"><button class="btn ${plain ? '' : 'pri'} self">Tôi đã nói xong</button></div>`;
  if (!SR) { $('.self', box).onclick = (e) => { e.target.disabled = true; act(); onScore && onScore(null); }; return; }
  const b = $('.mic', box), out = $('.out', box);
  const idle = () => { b.classList.remove('rec'); b.textContent = 'Nói lại'; };
  b.onclick = () => {
    if (b.classList.contains('rec')) { stopRec(); idle(); return; }
    b.classList.add('rec'); b.textContent = 'Đang nghe, bấm để dừng'; out.innerHTML = '';
    hear((r) => {
      idle();
      if (r.err) { out.innerHTML = `<div class="fb">${esc(r.err)}</div>`; return; }
      const g = grade(text, r.alts);
      S.sp.n++; S.sp.sum += g.pct; act();
      out.innerHTML = `<div class="fb"><b class="${g.pct >= 80 ? 'good' : ''}">${g.pct}% ${g.pct >= 90 ? 'Rất rõ!' : g.pct >= 70 ? 'Khá tốt, chú ý từ gạch chân.' : 'Nghe mẫu rồi thử lại nhé.'}</b><p>${g.html}</p><p class="mute">Máy nghe được: ${esc(g.heard)}</p></div>`;
      onScore && onScore(g.pct, g.heard);
    });
  };
}
const playBtns = (t, who = 'A') => `<button class="btn" data-say="${esc(t)}" data-who="${who}">Nghe</button><button class="btn" data-say="${esc(t)}" data-who="${who}" data-slow="1">Nghe chậm</button>`;

/* ---------- Điều hướng ---------- */
let view = 'home', leave = () => {};
function show(v, html) {
  leave(); leave = () => {}; hush(); stopRec();
  view = v;
  M.innerHTML = (TTS ? '' : '<div class="card"><p>Trình duyệt này không đọc được tiếng Anh. Hãy mở bằng Chrome hoặc Safari.</p></div>') + html;
  $$('nav button').forEach((b) => { if (b.dataset.go === (v === 'lesson' ? 'home' : v)) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  scrollTo(0, 0);
  const h = $('h1', M); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.go) V[b.dataset.go]();
  else if (b.dataset.game) G[b.dataset.game]();
  else if (b.dataset.lv) { S.opt.lv = b.dataset.lv; save(); V.home(); $(`[data-lv=${b.dataset.lv}]`).focus({ preventScroll: true }); }
  else if (b.dataset.les) openLesson(b.dataset.les, b.dataset.step);
  else if (b.dataset.say) say(b.dataset.say, b.dataset.slow ? 0.65 : 1, b.dataset.who || 'A');
});
const nextLesson = () => { const v = LEVELS.find((x) => x.id === S.opt.lv); return v.st.flatMap((s) => s.L).find((l) => !isDone(l)) || ALL.find((l) => !isDone(l)); };
const nextStep = (l) => Math.max(0, steps(l).findIndex((_, i) => !(S.done[l.id] || {})[i]));

const V = {
  home() {
    const n = nextLesson(), d = due().length, k = streak();
    show('home', `<div><h1>Lộ trình</h1><p class="mute">${S.opt.lv === 'i' ? 'Mục tiêu IELTS 8.0' : 'Từ căn bản đến nói như người bản xứ'}${k ? ` · Chuỗi ${k} ngày` : ''}</p></div>
    ${S.opt.lv === 'i' ? weekCard() : `<div class="card next">${n ? `<h2>${n.t}</h2><p>${n.d}</p><button class="btn" data-les="${n.id}" data-step="${nextStep(n)}">${doneN(n) ? 'Học tiếp' : 'Bắt đầu'}: ${steps(n)[nextStep(n)]}</button>` : `<h2>Bạn đã học hết lộ trình</h2><p>Giữ phản xạ bằng cách ôn tập và luyện nói mỗi ngày.</p><button class="btn" data-go="speak">Luyện nói</button>`}</div>`}
    ${d ? `<div class="card"><h2>${d} từ cần ôn hôm nay</h2><div class="row"><button class="btn pri" data-go="review">Ôn ngay</button></div></div>` : ''}
    <div class="tabs" role="group" aria-label="Cấp học">${LEVELS.map((v) => { const L = v.st.flatMap((s) => s.L), k = L.filter(isDone).length; return `<button class="btn lv" data-lv="${v.id}" aria-pressed="${v.id === S.opt.lv}">${v.n}<small>${k}/${L.length}</small></button>`; }).join('')}</div>
    ${LEVELS.find((v) => v.id === S.opt.lv).st.map((s) => `<div class="stage"><b>${s.n}</b><h2>${s.t}</h2><p class="mute">${s.d}</p></div><div class="list">${s.L.map((l, i) => `<button class="les ${l.review || l.ie === 'm' ? 'rv' : ''}" data-les="${l.id}" data-step="${isDone(l) ? 0 : nextStep(l)}"><span class="g"><b>${l.lv && !l.review ? `Bài ${l.id.split('-')[1]} · ` : ''}${l.t}</b><span class="mute">${l.d}</span></span><span class="st ${isDone(l) ? 'ok' : ''}">${isDone(l) ? '✓ Xong' : l.review || l.ie === 'm' ? 'Chưa đạt' : doneN(l) + '/' + steps(l).length}</span></button>`).join('')}</div>`).join('')}`);
    const c = $('.lv[aria-pressed=true]'); $('.tabs').scrollLeft = c.offsetLeft - 40;
  },
  review() {
    let q = shuf(due()).slice(0, 20), n = 0; const total = q.length;
    if (!total) {
      const ids = PHRASES.filter((p) => S.srs[p.id]);
      const nx = ids.length ? Math.min(...ids.map((p) => S.srs[p.id].due)) : 0;
      return show('review', `<h1>Ôn tập</h1><div class="card"><p>${ids.length ? `Hôm nay không còn từ nào cần ôn. Lượt tới: ${new Date(nx).toLocaleDateString('vi-VN')}.` : 'Học xong bước Từ vựng (hoặc Cụm từ) của một bài thì các từ sẽ vào lịch ôn sau 1, 2, 4, 7, 15, 30 ngày.'}</p><div class="row"><button class="btn pri" data-go="${ids.length ? 'speak' : 'home'}">${ids.length ? 'Luyện nói thêm' : 'Vào lộ trình'}</button></div></div>`);
    }
    show('review', `<div><h1>Ôn tập</h1><p class="mute">Nhìn nghĩa, nói to tiếng Anh rồi mới lật</p></div><div class="bar"><i></i></div><div id="c"></div>`);
    const c = $('#c');
    const go = () => {
      hush(); $('.bar i').style.width = 100 * n / total + '%';
      if (!q.length) { c.innerHTML = `<div class="card"><h2>Xong ${total} từ</h2><div class="row">${due().length ? '<button class="btn pri" data-go="review">Ôn tiếp</button>' : ''}<button class="btn" data-go="home">Về lộ trình</button></div></div>`; return; }
      const p = q[0];
      c.innerHTML = `<div class="card"><p class="en">${p.vi}</p><div class="row"><button class="btn pri" id="flip">Lật xem</button></div></div>`;
      $('#flip').onclick = () => {
        c.innerHTML = `<div class="card"><p class="mute">${p.vi}</p><p class="en">${p.en}</p><p class="ipa">${p.ipa}</p>${p.ex ? `<div class="ex"><p>${p.ex}</p><p class="mute">${p.exVi}</p></div>` : ''}<div class="row">${playBtns(p.en)}</div><div class="row"><button class="btn" id="no">Chưa nhớ</button><button class="btn pri" id="yes">Nhớ rồi</button></div></div>`;
        say(p.en); $('#yes').focus({ preventScroll: true });
        $('#yes').onclick = () => { const r = S.srs[p.id]; if (r.again) { r.lv = 0; delete r.again; } else r.lv = Math.min(r.lv + 1, DAYS.length - 1); r.due = dueAt(DAYS[r.lv]); q.shift(); n++; act(); go(); };
        $('#no').onclick = () => { S.srs[p.id].again = 1; q.push(q.shift()); act(); go(); };
      };
    };
    go();
  },
  speak() {
    const n = Object.keys(S.bad).length, B = S.best;
    const t = (k, a, d, r) => `<button class="tile" data-game="${k}"><b>${a}</b><span class="mute">${d}</span><span class="st">${r || ''}</span></button>`;
    show('speak', `<div><h1>Luyện tập</h1><p class="mute">Dùng từ và câu bạn đã học. Chưa học bài nào thì lấy ở cấp đang chọn</p></div><div class="tiles">
    ${t('talk', 'Luyện nói', 'Nghe rồi nói lại từng câu, máy chấm từng từ', S.sp.n ? 'Trung bình ' + Math.round(S.sp.sum / S.sp.n) + '%' : '')}${t('bad', 'Từ hay sai', 'Gom các từ bạn trả lời sai để luyện lại', n + ' từ')}
    ${t('match', 'Ghép cặp', 'Nối 6 từ với nghĩa', B.match != null ? 'Kỷ lục ' + B.match + ' giây' : '')}${t('dash', 'Đua 60 giây', 'Chọn nghĩa thật nhanh', B.dash != null ? 'Kỷ lục ' + B.dash + ' điểm' : '')}${t('ear', 'Nghe bắt từ', 'Nghe từ rồi chọn nghĩa, sai 3 lần là dừng', B.ear != null ? 'Kỷ lục ' + B.ear + ' điểm' : '')}</div>`);
  },
  book() {
    show('book', `<div><h1>Tra từ</h1><p class="mute">${PHRASES.length} từ và cụm từ trong các bài</p></div><input class="in" id="q" type="search" placeholder="Gõ tiếng Anh hoặc tiếng Việt" aria-label="Tìm từ"><div id="r" style="display:grid;gap:12px"></div>`);
    const nz = (s) => s.toLowerCase().replace(/’/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    const go = () => {
      const k = nz($('#q').value.trim()), f = PHRASES.filter((p) => nz(p.en + ' ' + p.vi + ' ' + (p.ex || '')).includes(k));
      $('#r').innerHTML = f.length ? f.slice(0, 60).map((p) => phraseCard(p)).join('') + (f.length > 60 ? `<p class="mute">Còn ${f.length - 60} từ nữa. Gõ thêm để lọc.</p>` : '') : '<p class="mute">Không tìm thấy. Thử từ khác ngắn hơn.</p>';
    };
    $('#q').oninput = go; go();
  },
  me() {
    const w = [-6, -5, -4, -3, -2, -1, 0].map((i) => { const d = new Date(); d.setDate(d.getDate() + i); return [i ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()] : 'Nay', S.days[dayKey(i)] || 0]; });
    const mx = Math.max(1, ...w.map((x) => x[1])), ids = Object.keys(S.srs);
    show('me', `<h1>Tiến độ</h1>
    <div class="card stats"><div><b>${ALL.filter((l) => !l.review && isDone(l)).length}/${ALL.filter((l) => !l.review).length}</b><span class="mute">Bài đã xong</span></div><div><b>${streak()}</b><span class="mute">Chuỗi ngày</span></div><div><b>${ids.length}</b><span class="mute">Từ đã học</span></div><div><b>${S.min[dayKey()] || 0}</b><span class="mute">Phút học hôm nay</span></div><div><b>${Object.values(S.min).reduce((a, c) => a + c, 0)}</b><span class="mute">Tổng số phút</span></div><div><b>${S.sp.n ? Math.round(S.sp.sum / S.sp.n) + '%' : '–'}</b><span class="mute">Điểm nói TB</span></div></div>
    <div class="card"><h2>Lượt luyện 7 ngày qua</h2><div class="week">${w.map(([d, n]) => `<div>${n}<i style="height:${Math.round(80 * n / mx)}px"></i>${d}</div>`).join('')}</div></div>
    <div class="card"><h2>Giọng đọc</h2><label>Giọng <select class="in" id="acc"><option value="en-US">Mỹ</option><option value="en-GB">Anh</option></select></label><label>Tốc độ <select class="in" id="rate"><option value="0.75">Chậm</option><option value="0.9">Hơi chậm</option><option value="1">Bình thường</option><option value="1.15">Nhanh</option></select></label><p class="mute">Phiên âm trong bài theo giọng Mỹ.</p><div class="row"><button class="btn" data-say="Hey, how's it going? What've you been up to?">Nghe thử</button></div></div>
    <div class="card"><h2>Chuyển tiến độ sang máy khác</h2><p class="mute">Tạo mã ở máy đang học, dán vào máy mới rồi bấm Nhập mã.</p><textarea class="in" id="code" aria-label="Mã tiến độ" spellcheck="false"></textarea><div class="row"><button class="btn" id="mk">Tạo mã</button><button class="btn" id="rd">Nhập mã</button></div><p id="msg" aria-live="polite"></p></div>
    <div class="row"><a class="btn" href="../">Mở app tiếng Trung</a></div>`);
    $('#acc').value = S.opt.acc; $('#rate').value = String(S.opt.rate);
    $('#acc').onchange = (e) => { S.opt.acc = e.target.value; save(); };
    $('#rate').onchange = (e) => { S.opt.rate = +e.target.value; save(); };
    $('#mk').onclick = () => { const c = $('#code'); c.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); c.select(); $('#msg').textContent = 'Đã tạo mã. Sao chép toàn bộ ô trên.'; if (navigator.clipboard) navigator.clipboard.writeText(c.value).then(() => { if ($('#msg')) $('#msg').textContent = 'Đã sao chép mã.'; }, () => {}); };
    $('#rd').onclick = () => {
      let o; try { o = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); } catch (e) {}
      if (!isObj(o) || !isObj(o.done) || !isObj(o.srs)) { $('#msg').textContent = 'Mã không đúng. Hãy sao chép lại toàn bộ mã.'; return; }
      if (!confirm('Tiến độ trên máy này sẽ bị thay bằng tiến độ trong mã. Tiếp tục?')) return;
      S = clean(o); save(); V.me(); $('#msg').textContent = 'Đã nhập tiến độ.';
    };
  }
};
const phraseCard = (p) => p.ex ? `<div class="card"><div><p class="en">${p.en}</p><p class="ipa">${p.ipa}</p><p>${p.vi}</p></div><div class="ex"><p>${p.ex}</p><p class="mute">${p.exVi}</p></div><div class="row">${playBtns(p.en)}<button class="btn" data-say="${esc(p.ex)}">Nghe câu ví dụ</button></div></div>` : `<div class="list">${wordRow(p)}</div>`;
const wordRow = (w) => `<div class="word"><div class="g"><b>${w.en}</b> <span class="ipa">${w.ipa}</span><p class="v">${w.vi}</p></div><button class="btn" data-say="${esc(w.en)}" aria-label="Nghe ${esc(w.en)}">Nghe</button></div>`;
const backTo = (l) => `<div class="row"><button class="btn" data-go="home">← Lộ trình</button></div><div><h1>${l.t}</h1><p class="mute">${l.d}</p></div>`;

/* ---------- Bài học ---------- */
const nextOf = (l) => ALL[ALL.indexOf(l) + 1];
function openLesson(id, st = 0) {
  const l = ALL.find((x) => x.id === id), N = steps(l), more = st === 'x';
  if (!more) st = +st;
  S.opt.lv = l.level.id; save();
  const extra = !l.pron && !l.review && !l.ie;
  show('lesson', `${backTo(l)}
  <div class="tabs" role="group" aria-label="Các bước">${N.map((n, i) => `<button class="btn" data-les="${id}" data-step="${i}" aria-pressed="${i === st}">${(S.done[id] || {})[i] ? '✓ ' : ''}${n}</button>`).join('')}${extra ? `<button class="btn" data-les="${id}" data-step="x" aria-pressed="${more}">Bài tập thêm</button>` : ''}</div><div id="b" class="col"></div>`);
  const cur = $('.tabs [aria-pressed=true]'); $('.tabs').scrollLeft = cur.offsetLeft - 40;
  const b = $('#b');
  if (more) return extraMenu(b, l);
  const mark = () => { (S.done[id] = S.done[id] || {})[st] = 1; save(); };
  const last = st + 1 >= N.length, n = nextOf(l);
  const forward = () => last ? (n ? openLesson(n.id, 0) : V.home()) : openLesson(id, st + 1);
  const fwdName = !last ? N[st + 1] : n ? n.t : 'Về lộ trình';
  const foot = () => {
    b.insertAdjacentHTML('beforeend', `<button class="btn pri" id="fin">Xong, tiếp: ${fwdName}</button>`);
    $('#fin').onclick = () => { mark(); act(); forward(); };
  };
  const result = (r) => {
    const pass = r.ok / r.n >= 0.7; if (pass) mark();
    b.innerHTML = `<div class="card"><h2>${r.ok}/${r.n} câu đúng</h2><p>${pass ? 'Đạt rồi. Làm tốt lắm!' : 'Cần đúng 70% để qua bước này. Xem lại rồi thử tiếp nhé.'}</p><div class="row">${pass ? `<button class="btn pri" id="f">Tiếp: ${fwdName}</button>` : ''}<button class="btn ${pass ? '' : 'pri'}" data-les="${id}" data-step="${st}">Làm lại</button>${pass && extra ? `<button class="btn" data-les="${id}" data-step="x">Bài tập thêm</button>` : ''}</div></div>${missed(r)}`;
    if (pass) $('#f').onclick = forward;
  };
  const learnt = (list) => { const f = $('#fin').onclick; $('#fin').onclick = () => { list.forEach((p) => { if (!S.srs[p.id]) S.srs[p.id] = { lv: 0, due: dueAt(1) }; }); f(); }; };
  const kind = N[st];
  if (l.ie && kind !== 'Từ vựng') return ieStep(b, l, kind, { mark, foot, result, forward, next: fwdName, st });
  if (l.review) return quiz(b, check(l), result);
  if (kind === 'Lý thuyết') {
    b.innerHTML = l.pts.map((p) => `<div class="card"><h2>${p.h}</h2><p>${p.p}</p>${p.ex.map(([en, ipa, n]) => `<div class="ex row"><div style="flex:1 1 180px"><p class="en">${en}</p><p class="ipa">${ipa}</p><p class="mute">${n}</p></div><button class="btn" data-say="${esc(en)}" aria-label="Nghe ${esc(en)}">Nghe</button></div>`).join('')}</div>`).join('');
    foot();
  } else if (kind === 'Luyện tai') quiz(b, shuf(l.q.map((q) => q[0] === 'pair'
    ? (() => { const a = q[1 + Math.floor(Math.random() * 2)]; return { h: 'Bạn nghe thấy gì?', say: a, a, o: [q[1], q[2]], why: '' }; })()
    : { h: q[1], a: q[2], o: shuf(q.slice(2, 5)), why: q[5] })), result);
  else if (kind === 'Từ vựng') {
    b.innerHTML = `<div class="row"><button class="btn pri" id="all">Nghe tất cả</button><button class="btn" id="hv" aria-pressed="false">Ẩn nghĩa để tự nhớ</button></div><div class="list">${l.words.map(wordRow).join('')}</div>`;
    let run = 0; leave = () => { run++; };
    const R = $$('.word', b);
    $('#all').onclick = async (e) => {
      const on = e.target.dataset.on, r = ++run; hush(); R.forEach((x) => x.classList.remove('on'));
      const off = () => { delete e.target.dataset.on; e.target.textContent = 'Nghe tất cả'; };
      if (on) return off();
      e.target.dataset.on = 1; e.target.textContent = 'Dừng';
      for (let i = 0; i < R.length; i++) { R[i].classList.add('on'); await say(l.words[i].en); await wait(500); R[i].classList.remove('on'); if (r !== run) return; }
      off();
    };
    $('#hv').onclick = (e) => { const h = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', h); $$('.v', b).forEach((v) => v.classList.toggle('veil', h)); };
    R.forEach((x) => { $('.g', x).onclick = () => $('.v', x).classList.remove('veil'); });
    foot(); learnt(l.words);
  } else if (kind === 'Cụm từ') { b.innerHTML = l.ph.map(phraseCard).join(''); foot(); learnt(l.ph); }
  else if (kind === 'Hội thoại') { dialogue(b, l); foot(); }
  else if (kind === 'Nói tự nhiên') { b.innerHTML = l.nat.map(([o, n, w]) => `<div class="card"><p class="old">${o}</p><p class="en">${n}</p><p>${w}</p><div class="row">${playBtns(n)}</div></div>`).join(''); foot(); }
  else if (kind === 'Câu mẫu') {
    b.innerHTML = `<p class="mute">Nghe, nói lại đến khi trôi chảy rồi mới sang câu sau.</p>` + l.S.map(([en, vi]) => `<div class="card"><p class="en">${en}</p><p class="mute">${vi}</p><div class="row">${playBtns(en)}</div><div class="mb"></div></div>`).join('');
    $$('.mb', b).forEach((x, i) => micBox(x, l.S[i][0], null, 1)); foot();
  } else if (kind === 'Ngữ pháp') {
    b.innerHTML = l.G.map((g) => `<div class="card"><h2>${g.n}</h2><p class="form">${g.f}</p><p>${g.e}</p>${g.ex.map(([en, vi]) => `<div class="ex row"><div style="flex:1 1 180px"><p class="en">${en}</p><p class="mute">${vi}</p></div><button class="btn" data-say="${esc(en)}" aria-label="Nghe ${esc(en)}">Nghe</button></div>`).join('')}<div class="ex"><p class="mute">Lỗi hay gặp</p><p class="old">${g.x[0]}</p><p><b>${g.x[1]}</b></p></div></div>`).join(''); foot();
  } else if (kind === 'Phản xạ') reflex(b, l, () => { mark(); act(); }, fwdName, forward);
  else if (kind === 'Viết câu') quiz(b, l.S.map((s) => K.trans(s)), result);
  else if (kind === 'Bài tập') quiz(b, build(l), result);
  else if (kind === 'Kiểm tra') quiz(b, check(l), result);
  else role(b, l, mark, fwdName, forward, `data-les="${id}" data-step="${st}"`);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function dialogue(b, l) {
  const X = l.dl.x;
  b.innerHTML = `<div class="row"><h2 style="flex:1 1 100%">${l.dl.ctx}</h2><button class="btn pri" id="all">Nghe cả đoạn</button><button class="btn" id="vi" aria-pressed="${!!S.opt.vi}">Hiện tiếng Việt</button></div><div class="chat">${X.map((x, i) => `<button class="line ${x.w}" data-i="${i}"><small>${l.dl[x.w]}</small><span class="en">${x.en}</span><small class="v" ${S.opt.vi ? '' : 'hidden'}>${x.vi}</small></button>`).join('')}</div><p class="mute">Chạm vào từng câu để nghe lại. Thử ẩn tiếng Việt rồi nghe thêm lần nữa.</p>`;
  let run = 0, playing = false;
  const lines = $$('.line', b), hl = (i) => lines.forEach((e, k) => e.classList.toggle('on', k === i));
  const stop = () => { run++; playing = false; hush(); hl(-1); $('#all').textContent = 'Nghe cả đoạn'; };
  leave = () => { run++; };
  lines.forEach((e, i) => { e.onclick = async () => { stop(); const r = run; hl(i); await say(X[i].en, 1, X[i].w); if (r === run) hl(-1); }; });
  $('#all').onclick = async () => {
    if (playing) return stop();
    stop(); const r = run; playing = true; $('#all').textContent = 'Dừng';
    for (let i = 0; i < X.length; i++) { hl(i); await say(X[i].en, 1, X[i].w); if (r !== run) return; }
    stop();
  };
  $('#vi').onclick = (e) => { S.opt.vi = !S.opt.vi; save(); e.target.setAttribute('aria-pressed', S.opt.vi); $$('.v', b).forEach((v) => { v.hidden = !S.opt.vi; }); };
}

// Nghe câu hỏi, tự đáp bằng lời của mình rồi so với câu mẫu
function reflex(b, l, mark, fwdName, forward) {
  let i = 0;
  const go = () => {
    stopRec(); hush();
    if (i >= l.R.length) { mark(); b.innerHTML = `<div class="card"><h2>Xong phần phản xạ</h2><p>Lần sau thử đáp ngay trong 3 giây, không dịch trong đầu.</p><div class="row"><button class="btn pri" id="f">Tiếp: ${fwdName}</button><button class="btn" id="re">Luyện lại</button></div></div>`; $('#f').onclick = forward; $('#re').onclick = () => { i = 0; go(); }; return; }
    const [p, a, vi] = l.R[i];
    b.innerHTML = `<div class="card"><p class="mute">Câu ${i + 1}/${l.R.length} · Nghe rồi đáp lại</p><p class="en" id="q" hidden>${p}</p><div class="row">${playBtns(p)}<button class="btn" id="sq">Hiện câu hỏi</button></div><p>Gợi ý ý đáp: ${vi}</p><div id="mb"></div><div id="an" class="fb" hidden><b>Câu mẫu</b><p class="en">${a}</p><div class="row">${playBtns(a, 'B')}</div></div><div class="row"><button class="btn" id="sa">Xem câu mẫu</button><button class="btn" id="nx">Câu tiếp</button></div></div>`;
    const open = () => { $('#an').hidden = false; $('#sa').hidden = true; };
    micBox($('#mb'), a, open);
    $('#sq').onclick = (e) => { $('#q').hidden = false; e.target.hidden = true; };
    $('#sa').onclick = open; $('#nx').onclick = () => { i++; go(); };
    say(p);
  };
  go();
}

/* ---------- Bài tập thêm và đề thi thử ---------- */
function extraMenu(b, l) {
  const P = pool(l), X = S.ex[l.id] || {};
  const card = (d) => { const n = Math.min(30, P[d[4]].filter(d[5] || (() => true)).length); return n ? `<button class="tile" data-dr="${d[0]}"><b>${d[1]}</b><span class="mute">${d[2]}</span><span class="st ${X[d[0]] >= 80 ? 'ok' : ''}">${X[d[0]] != null ? 'Cao nhất ' + X[d[0]] + '%' : n + ' câu'}</span></button>` : ''; };
  b.innerHTML = `<p class="mute">Không bắt buộc. Câu hỏi lấy từ bài này và các bài ngay trước, nên càng học tới càng nhiều câu.</p>${['Nghe', 'Đọc', 'Viết', 'Nói'].map((s) => `<h2>${s}</h2><div class="tiles">${DRILLS.filter((d) => d[3] === s).map(card).join('')}${s === 'Nói' ? '<button class="tile" data-dr="role"><b>Đóng vai</b><span class="mute">Nhập vai trong hội thoại của bài</span><span class="st">Cả đoạn</span></button>' : ''}</div>`).join('')}
  <h2>Đề thi thử</h2><p class="mute">10 đề cố định, mỗi đề 30 câu trong 30 phút: Nghe 10, Đọc 10, Viết 5, Nói 5. Làm xong mới biết đúng sai.</p><div class="tiles sm">${Array.from({ length: 10 }, (_, i) => `<button class="tile" data-ex="${i + 1}"><b>Đề ${i + 1}</b><span class="st ${X['de' + (i + 1)] >= 80 ? 'ok' : ''}">${X['de' + (i + 1)] != null ? 'Cao nhất ' + X['de' + (i + 1)] + '%' : 'Chưa làm'}</span></button>`).join('')}</div>`;
  const put = (k, r) => { const p = Math.round(100 * r.ok / r.n); const o = S.ex[l.id] = S.ex[l.id] || {}; o[k] = Math.max(o[k] || 0, p); save(); return p; };
  const again = (r, k, extra = '') => { const p = put(k, r); b.innerHTML = `<div class="card"><h2>${p}%</h2><p>${r.ok}/${r.n} câu đúng${r.late ? '. Hết giờ, các câu chưa làm tính là sai.' : '.'}</p>${extra}<div class="row"><button class="btn pri" id="re">Làm lại</button><button class="btn" data-les="${l.id}" data-step="x">Bài tập khác</button></div></div>${missed(r)}`; };
  const start = (k) => {
    scrollTo(0, 0);
    if (k === 'role') return role(b, l, () => {}, 'Bài tập khác', () => openLesson(l.id, 'x'), `data-les="${l.id}" data-step="x"`);
    quiz(b, drill(l, k), (r) => { again(r, k); $('#re').onclick = () => start(k); });
  };
  const sit = (n) => {
    scrollTo(0, 0);
    quiz(b, exam(l, n, !!SR), (r) => {
      const by = {}; r.log.forEach((x) => { const o = by[x.q.sk] = by[x.q.sk] || [0, 0]; o[1]++; if (x.ok) o[0]++; });
      again(r, 'de' + n, `<div class="stats">${Object.entries(by).map(([k, v]) => `<div><b>${v[0]}/${v[1]}</b><span class="mute">${k}</span></div>`).join('')}</div>`);
      $('#re').onclick = () => sit(n);
    }, { exam: 30 });
  };
  $$('[data-dr]', b).forEach((e) => { e.onclick = () => start(e.dataset.dr); });
  $$('[data-ex]', b).forEach((e) => { e.onclick = () => sit(+e.dataset.ex); });
}
const missed = (r) => { const w = r.log.filter((x) => !x.ok); return w.length ? `<h2>Xem lại câu sai</h2>${w.map(({ q, got }) => `<div class="card"><p class="mute">${q.h}${q.sub ? ': ' + q.sub : ''}</p>${q.text || (q.say && q.say !== q.a) ? `<p>${q.text || q.say}</p>` : ''}${got ? `<p class="old">${esc(got)}</p>` : ''}<p><b>${q.a}</b></p>${q.why ? `<p class="mute">${q.why}</p>` : ''}<div class="row"><button class="btn" data-say="${esc(/^(Đúng|Sai)$/.test(q.a) || VI.test(q.a) ? q.say || q.text || q.why || '' : q.a)}">Nghe</button></div></div>`).join('')}` : ''; };
const VI = /[à-ỹđ]/i;

function build(l) {
  const P = shuf(l.ph), Q = P.slice(0, 3).map(K.hearW).concat(P.slice(3, 5).map(K.viW));
  P.slice(5, 7).forEach((p) => { const g = gap(p.ex, p.en.toLowerCase().match(/[a-z']+/g)); Q.push({ h: 'Điền từ còn thiếu', sub: p.exVi, fill: g.fill, a: g.w, why: p.ex, w: p.id }); });
  shuf(l.dl.x.filter((x) => { const n = wc(x.en); return n >= 4 && n <= 9; })).slice(0, 2).forEach((x) => Q.push(K.arr([x.en, x.vi])));
  l.rp.forEach(([p, a, b, c, why]) => Q.push({ h: 'Đáp lại sao cho tự nhiên?', say: p, text: p, a, o: shuf([a, b, c]), why }));
  return shuf(Q);
}
const same = (a, b) => a.split(/[\s-]+/).flatMap(exp).join(' ') === b.split(/[\s-]+/).flatMap(exp).join(' ');
// opt.exam = số phút: không báo đúng sai từng câu, có tính giờ
function quiz(b, Q, end, opt = {}) {
  let i = 0, run = 0, timer = 0; const log = [], ex = opt.exam;
  const stopAll = () => { run++; clearInterval(timer); };
  leave = stopAll;
  const finish = (late) => {
    stopAll(); hush(); stopRec(); leave = () => {};
    if (late) Q.slice(log.length).forEach((q) => log.push({ q, ok: false, got: '' }));
    act(); end({ ok: log.filter((x) => x.ok).length, n: Q.length, log, late });
  };
  const T = ex ? Date.now() + ex * 60000 : 0;
  const clock = () => { const s = Math.max(0, Math.round((T - Date.now()) / 1000)); const e = $('#clk'); if (e) e.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (!s) finish(true); };
  if (ex) timer = setInterval(clock, 500);
  const go = () => {
    run++; hush(); stopRec();
    if (i >= Q.length) return finish(false);
    const q = Q[i], my = run;
    b.innerHTML = `<div class="bar"><i style="width:${100 * i / Q.length}%"></i></div><div class="card"><div class="row"><p class="mute" style="flex:1">Câu ${i + 1}/${Q.length}${ex ? ' · ' + q.sk : ''}</p>${ex ? '<p class="st" id="clk"></p>' : ''}</div>
    ${q.dlg ? (q.show ? `<div class="read">${q.dlg.dl.x.map((x) => `<p><b>${q.dlg.dl[x.w]}:</b> ${x.en}</p>`).join('')}</div>` : '<div class="row"><button class="btn pri" id="pd">Nghe hội thoại</button></div>') : ''}
    <h2>${q.h}</h2>${q.sub ? `<p class="mute">${q.sub}</p>` : ''}${q.text ? `<p class="en ${q.bad ? 'wrong' : ''}">${q.text}</p>` : ''}${q.say ? `<div class="row">${playBtns(q.say)}</div>` : ''}<div id="z"></div><div id="fb" aria-live="polite"></div></div>`;
    if (ex) clock();
    const z = $('#z');
    let over = false;
    const done = (good, got, html = '') => {
      if (over) return; over = true;
      const rec = { q, ok: good, got }; log.push(rec); act();
      if (q.w) { const n = (S.bad[q.w] || 0) + (good ? -1 : 2); if (n > 0) S.bad[q.w] = Math.min(n, 6); else delete S.bad[q.w]; save(); }
      if (ex) { i++; return go(); }
      const head = good ? 'Đúng' : 'Chưa đúng. Đáp án: ' + q.a;
      $('#fb').innerHTML = `<div class="fb"><b class="${good ? 'good' : 'wrong'}">${head}</b>${html}${q.why ? `<p>${q.why}</p>` : ''}${q.dlg && !q.show ? `<div class="read">${q.dlg.dl.x.map((x) => `<p><b>${q.dlg.dl[x.w]}:</b> ${x.en}</p>`).join('')}</div>` : ''}${!good && q.free ? '<button class="btn" id="mine">Câu của tôi cũng đúng nghĩa</button>' : ''}</div>`;
      if ($('#mine')) $('#mine').onclick = (e) => { rec.ok = true; e.target.disabled = true; e.target.textContent = 'Đã tính là đúng'; };
      const n = document.createElement('button'); n.className = 'btn pri'; n.textContent = i + 1 < Q.length ? 'Câu tiếp' : 'Xem kết quả'; n.onclick = () => { i++; go(); };
      $('.card', b).append(n); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
    };
    if ($('#pd')) {
      const play = async () => { const X = q.dlg.dl.x; const r = ++run; for (const x of X) { await say(x.en, 1, x.w); if (r !== run) return; } };
      $('#pd').onclick = play; if (my === run) play();
    }
    if (q.o) {
      z.className = 'opts'; z.innerHTML = q.o.map((o, k) => `<button class="btn opt" data-k="${k}">${o}</button>`).join('');
      $$('.opt', z).forEach((e) => { e.onclick = () => { const got = q.o[e.dataset.k], good = got === q.a; run++; if (!ex) { $$('.opt', z).forEach((x) => { x.disabled = true; if (q.o[x.dataset.k] === q.a) x.classList.add('good'); }); if (!good) e.classList.add('wrong'); } done(good, got); }; });
    } else if (q.fill || q.type) {
      const long = q.type && wc(q.type) > 2;
      z.innerHTML = `<form class="col">${q.fill ? `<p class="en">${q.fill}</p>` : ''}<${long ? 'textarea' : 'input'} class="in" aria-label="Câu trả lời" placeholder="${q.fill ? 'Gõ cả từ' : long ? 'Gõ cả câu tiếng Anh' : 'Gõ tiếng Anh'}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">${long ? '</textarea>' : ''}<div class="row"><button class="btn pri">${ex ? 'Nộp câu này' : 'Kiểm tra'}</button><button type="button" class="btn" id="skip">Không biết</button></div></form>`;
      const v = $('.in', z);
      if (long) v.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('form', z).requestSubmit(); } };
      const send = (val) => {
        v.disabled = true; $$('button', z).forEach((x) => { x.disabled = true; });
        const good = !!val && same(val, q.a);
        if (!ex) say(q.why && q.fill ? q.why : q.a);
        done(good, val, !good && val && long ? `<p>So từng từ: ${grade(q.a, [val]).html}</p>` : '');
      };
      $('form', z).onsubmit = (e) => { e.preventDefault(); if (!v.value.trim()) return v.focus(); send(v.value.trim()); };
      $('#skip').onclick = () => send('');
    } else if (q.speak) {
      let best = null;
      micBox(z, q.speak, (p, heard) => {
        best = best && best.p >= p ? best : { p: p === null ? 100 : p, heard: heard || '' };
        if (best.p >= 70 || ex) return done(best.p >= 70, best.heard);
      });
      z.insertAdjacentHTML('beforeend', '<div class="row"><button class="btn" id="skip">Bỏ qua</button></div>');
      $('#skip').onclick = () => { stopRec(); if (!ex) say(q.a); done(false, best ? best.heard : ''); };
    } else {
      const words = q.arr, bank = shuf(words.map((_, k) => k)), pick = []; let fin = false;
      const draw = () => {
        z.innerHTML = `<div class="col"><div class="slot row" aria-label="Câu của bạn">${pick.map((k) => `<button class="btn" data-out="${k}">${words[k]}</button>`).join('')}</div><div class="row">${bank.filter((k) => !pick.includes(k)).map((k) => `<button class="btn" data-in="${k}">${words[k]}</button>`).join('')}</div>${fin ? '' : `<div class="row"><button class="btn pri" id="ck" ${pick.length < words.length ? 'disabled' : ''}>${ex ? 'Nộp câu này' : 'Kiểm tra'}</button></div>`}</div>`;
        if (fin) { $$('button', z).forEach((x) => { x.disabled = true; }); return; }
        $$('[data-in]', z).forEach((x) => { x.onclick = () => { pick.push(+x.dataset.in); draw(); ($('[data-in]', z) || $('#ck')).focus({ preventScroll: true }); }; });
        $$('[data-out]', z).forEach((x) => { x.onclick = () => { pick.splice(pick.indexOf(+x.dataset.out), 1); draw(); $('[data-in]', z).focus({ preventScroll: true }); }; });
        $('#ck').onclick = () => { fin = true; draw(); const got = pick.map((k) => words[k]).join(' '); if (!ex) say(q.a); done(got === q.a, got); };
      };
      draw();
    }
    if (q.say) say(q.say);
  };
  go();
}

/* ---------- Trò chơi ---------- */
const known = () => { const m = PHRASES.filter((p) => S.srs[p.id]); if (m.length >= 12) return m; const v = LEVELS.find((x) => x.id === S.opt.lv); return PHRASES.filter((p) => p.l.level === (v.id === 'p' ? LEVELS.find((x) => x.id === 'a1') : v)); };
function gameFrame(t, d) { show('speak', `<div class="row"><button class="btn" data-go="speak">← Luyện tập</button></div><div><h1>${t}</h1><p class="mute">${d}</p></div><div id="b" class="col"></div>`); return $('#b'); }
const best = (k, v, low) => { const o = S.best[k]; if (o == null || (low ? v < o : v > o)) { S.best[k] = v; save(); return true; } save(); return false; };
const G = {
  match() {
    const b = gameFrame('Ghép cặp', 'Nối từ tiếng Anh với nghĩa, càng nhanh càng tốt'), P = shuf(uniq(shuf(known()), (x) => x.vi)).slice(0, 6), t0 = Date.now();
    let sel = null, left = P.length, miss = 0;
    b.innerHTML = `<div class="pairs"><div class="col">${shuf(P).map((p) => `<button class="btn" data-m="e" data-id="${p.id}">${p.en}</button>`).join('')}</div><div class="col">${shuf(P).map((p) => `<button class="btn" data-m="v" data-id="${p.id}">${p.vi}</button>`).join('')}</div></div><div id="o" aria-live="polite"></div>`;
    $$('[data-m]', b).forEach((e) => { e.onclick = () => {
      if (e.dataset.m === 'e') say(P.find((p) => p.id === e.dataset.id).en);
      if (!sel || sel.dataset.m === e.dataset.m) { if (sel) sel.setAttribute('aria-pressed', false); sel = e; e.setAttribute('aria-pressed', true); return; }
      const ok = sel.dataset.id === e.dataset.id; sel.setAttribute('aria-pressed', false);
      if (ok) { [sel, e].forEach((x) => { x.disabled = true; x.classList.add('good'); }); left--; } else { miss++; [sel, e].forEach((x) => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong'), 500); }); }
      sel = null; act();
      if (!left) { const s = Math.round((Date.now() - t0) / 1000) + miss * 3, r = best('match', s, 1); $('#o').innerHTML = `<div class="card"><h2>${s} giây</h2><p>${miss ? `Có ${miss} lần sai, mỗi lần cộng 3 giây. ` : 'Không sai lần nào! '}${r ? 'Kỷ lục mới!' : 'Kỷ lục: ' + S.best.match + ' giây.'}</p><div class="row"><button class="btn pri" data-game="match">Chơi lại</button></div></div>`; $('#o button').focus(); }
    }; });
  },
  dash(ear) {
    const b = gameFrame(ear ? 'Nghe bắt từ' : 'Đua 60 giây', ear ? 'Nghe từ, chọn nghĩa. Sai 3 lần là hết lượt' : 'Chọn nghĩa đúng, được càng nhiều càng tốt');
    let q = [], pt = 0, life = 3, T = Date.now() + 60000, over = false; const key = ear ? 'ear' : 'dash';
    const end = () => { if (over) return; over = true; clearInterval(tm); const r = best(key, pt); b.innerHTML = `<div class="card"><h2>${pt} điểm</h2><p>${r ? 'Kỷ lục mới!' : 'Kỷ lục: ' + S.best[key] + ' điểm.'}</p><div class="row"><button class="btn pri" data-game="${key}">Chơi lại</button></div></div>`; $('button', b).focus(); };
    const tm = setInterval(() => { const s = Math.ceil((T - Date.now()) / 1000); if (!ear && $('#clk')) $('#clk').textContent = s + ' giây'; if (!ear && s <= 0) end(); }, 250);
    leave = () => { over = true; clearInterval(tm); };
    const next = () => {
      if (over) return; if (!q.length) q = shuf(known()); const w = q.pop(), o = shuf([w.vi, ...wrongW(w, 'vi')]);
      b.innerHTML = `<div class="card"><div class="row"><b style="flex:1">${pt} điểm</b><span class="st" id="clk">${ear ? 'Còn ' + life + ' lượt sai' : Math.ceil((T - Date.now()) / 1000) + ' giây'}</span></div>${ear ? `<div class="row">${playBtns(w.en)}</div>` : `<p class="en">${w.en}</p>`}<div class="opts">${o.map((x, i) => `<button class="btn opt" data-k="${i}">${x}</button>`).join('')}</div></div>`;
      if (ear) say(w.en);
      $$('.opt', b).forEach((e) => { e.onclick = () => { const ok = o[e.dataset.k] === w.vi; act(); $$('.opt', b).forEach((x) => { x.disabled = true; if (o[x.dataset.k] === w.vi) x.classList.add('good'); }); if (ok) pt++; else { e.classList.add('wrong'); life--; S.bad[w.id] = Math.min((S.bad[w.id] || 0) + 1, 6); save(); } setTimeout(ear && !life ? end : next, ok ? 250 : 900); }; });
    };
    next();
  },
  ear() { G.dash(true); },
  bad() {
    const W = Object.keys(S.bad).map((id) => PHRASES.find((p) => p.id === id)).filter(Boolean);
    const b = gameFrame('Từ hay sai', 'Trả lời đúng vài lần thì từ sẽ rời danh sách');
    const go = () => quiz(b, shuf(shuf(W).slice(0, 15).flatMap((w) => [K.hearW(w), K.spell(w)])), (r) => { b.innerHTML = `<div class="card"><h2>${r.ok}/${r.n} câu đúng</h2><div class="row"><button class="btn pri" data-go="speak">Về Luyện tập</button></div></div>${missed(r)}`; });
    W.length ? go() : b.innerHTML = '<div class="card"><p>Chưa có từ nào sai. Làm bài tập rồi các từ bạn sai sẽ vào đây.</p></div>';
  },
  talk() {
    const learnt = ALL.filter((l) => !l.pron && !l.review && !l.ie && doneN(l)), src = learnt.length ? learnt : LEVELS.find((v) => v.id === ({ p: 'a1', i: 'b2' }[S.opt.lv] || S.opt.lv)).st.flatMap((s) => s.L).filter((l) => !l.review);
    const P = uniq(src.flatMap((l) => mat(l).S), (x) => x[0]).filter((s) => wc(s[0]) >= 3);
    const b = gameFrame('Luyện nói', 'Nghe, bắt chước cả nhịp và ngữ điệu, rồi nói lại'); let q = [];
    const go = () => { stopRec(); if (!q.length) q = shuf(P); const [en, vi] = q.pop(); b.innerHTML = `<div class="card"><p class="en">${en}</p><p class="mute">${vi}</p><div class="row">${playBtns(en)}</div><div id="mb"></div><div class="row"><button class="btn" id="nx">Câu khác</button></div></div>`; micBox($('#mb'), en); $('#nx').onclick = go; say(en); };
    go();
  }
};
function role(b, l, mark, fwdName, forward, again) {
  const X = l.dl.x;
  b.innerHTML = `<div class="card"><h2>${l.dl.ctx}</h2><p>Chọn vai của bạn. Máy đóng vai còn lại, đến lượt thì bạn nhìn nghĩa tiếng Việt và nói câu tiếng Anh.</p><div class="row"><button class="btn pri" data-r="B">${l.dl.B}</button><button class="btn pri" data-r="A">${l.dl.A}</button></div></div>`;
  let run = 0; leave = () => { run++; };
  $$('[data-r]', b).forEach((e) => { e.onclick = () => start(e.dataset.r); });
  function start(me) {
    let i = 0; const pts = [];
    b.innerHTML = '<div class="chat"></div><div id="turn"></div>';
    const chat = $('.chat', b), turn = $('#turn');
    const add = (x) => chat.insertAdjacentHTML('beforeend', `<button class="line ${x.w === me ? 'B' : 'A'}" data-say="${esc(x.en)}" data-who="${x.w}"><small>${l.dl[x.w]}</small><span class="en">${x.en}</span><small>${x.vi}</small></button>`);
    const step = async () => {
      stopRec();
      if (i >= X.length) {
        mark(); act();
        turn.innerHTML = `<div class="card"><h2>Bạn đã nói trọn đoạn hội thoại</h2>${pts.length ? `<p>Điểm trung bình: ${Math.round(pts.reduce((a, c) => a + c, 0) / pts.length)}%</p>` : ''}<div class="row"><button class="btn pri" id="f">Tiếp: ${fwdName}</button><button class="btn" ${again}>Đổi vai</button></div></div>`;
        $('#f').onclick = forward; $('#f').focus(); return;
      }
      const x = X[i], r = run;
      if (x.w !== me) { turn.innerHTML = ''; add(x); chat.lastChild.scrollIntoView({ block: 'center' }); await say(x.en, 1, x.w); if (r !== run) return; i++; return step(); }
      let sc = null;
      turn.innerHTML = `<div class="card"><p class="mute">Đến lượt bạn</p><p class="en">${x.vi}</p><p class="en" id="h" hidden>${x.en}</p><div class="row"><button class="btn" id="hb">Gợi ý</button>${playBtns(x.en, x.w)}</div><div id="mb"></div><div class="row"><button class="btn" id="nx">Câu tiếp</button></div></div>`;
      micBox($('#mb'), x.en, (p) => { if (p !== null) sc = sc === null ? p : Math.max(sc, p); $('#h').hidden = false; requestAnimationFrame(() => turn.scrollIntoView({ block: 'end' })); });
      $('#hb').onclick = () => { $('#h').hidden = false; };
      $('#nx').onclick = () => { hush(); if (sc !== null) pts.push(sc); add(x); i++; step(); };
      turn.scrollIntoView({ block: 'end' });
    };
    step();
  }
}
// Đếm phút học: chỉ tính khi trang đang mở và có thao tác hoặc máy đang đọc trong 2 phút qua
let touched = 0;
['pointerdown', 'keydown'].forEach((e) => addEventListener(e, () => { touched = Date.now(); }, { passive: true }));
setInterval(() => { if (view !== 'home' && !document.hidden && Date.now() - touched < 120000) { S.min[dayKey()] = (S.min[dayKey()] || 0) + 1; save(); } }, 60000);
