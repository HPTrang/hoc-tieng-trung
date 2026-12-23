'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const M = $('#m');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Lưu tiến độ (khoá riêng, không đụng app tiếng Trung) ---------- */
const KEY = 'en-app-v1';
const DAYS = [1, 2, 4, 7, 15, 30];
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
function clean(o) {
  const d = { done: {}, srs: {}, days: {}, sp: { n: 0, sum: 0 }, opt: { acc: 'en-US', rate: 1, vi: true } };
  if (!isObj(o)) return d;
  for (const k of ['done', 'srs', 'days', 'sp', 'opt']) if (isObj(o[k])) Object.assign(d[k], o[k]);
  for (const k in d.srs) if (!isObj(d.srs[k]) || !Number.isFinite(d.srs[k].lv) || !Number.isFinite(d.srs[k].due)) delete d.srs[k];
  for (const k in d.done) if (!isObj(d.done[k])) delete d.done[k];
  for (const k in d.days) if (!Number.isFinite(d.days[k])) delete d.days[k];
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
const steps = (l) => l.pron ? ['Lý thuyết', 'Luyện tai'] : ['Cụm từ', 'Hội thoại', 'Nói tự nhiên', 'Bài tập', 'Đóng vai'];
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
function micBox(box, text, onScore) {
  box.innerHTML = SR ? `<div class="row"><button class="btn pri mic">Bấm để nói</button></div><div class="out" aria-live="polite"></div>`
    : `<p class="mute">Trình duyệt này không chấm giọng nói được (dùng Chrome hoặc Safari để được chấm). Bạn hãy nói to rồi so với mẫu.</p><div class="row"><button class="btn pri self">Tôi đã nói xong</button></div>`;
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
      onScore && onScore(g.pct);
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
  else if (b.dataset.les) openLesson(b.dataset.les, b.dataset.step);
  else if (b.dataset.say) say(b.dataset.say, b.dataset.slow ? 0.65 : 1, b.dataset.who || 'A');
});
const nextLesson = () => ALL.find((l) => !isDone(l));
const nextStep = (l) => Math.max(0, steps(l).findIndex((_, i) => !(S.done[l.id] || {})[i]));

const V = {
  home() {
    const n = nextLesson(), d = due().length, k = streak();
    show('home', `<div><h1>Lộ trình</h1><p class="mute">Nói tiếng Anh như người bản xứ${k ? ` · Chuỗi ${k} ngày` : ''}</p></div>
    <div class="card next">${n ? `<h2>${n.t}</h2><p>${n.d}</p><button class="btn" data-les="${n.id}" data-step="${nextStep(n)}">${doneN(n) ? 'Học tiếp' : 'Bắt đầu'}: ${steps(n)[nextStep(n)]}</button>` : `<h2>Bạn đã học hết lộ trình</h2><p>Giữ phản xạ bằng cách ôn tập và luyện nói mỗi ngày.</p><button class="btn" data-go="speak">Luyện nói</button>`}</div>
    ${d ? `<div class="card"><h2>${d} cụm từ cần ôn hôm nay</h2><div class="row"><button class="btn pri" data-go="review">Ôn ngay</button></div></div>` : ''}
    ${STAGES.map((s) => `<div class="stage"><b>${s.n}</b><h2>${s.t}</h2><p class="mute">${s.d}</p></div><div class="list">${s.L.map((l) => `<button class="les" data-les="${l.id}" data-step="${isDone(l) ? 0 : nextStep(l)}"><span class="g"><b>${l.t}</b><span class="mute">${l.d}</span></span><span class="st ${isDone(l) ? 'ok' : ''}">${isDone(l) ? '✓ Xong' : doneN(l) + '/' + steps(l).length}</span></button>`).join('')}</div>`).join('')}`);
  },
  review() {
    let q = shuf(due()).slice(0, 20), n = 0; const total = q.length;
    if (!total) {
      const ids = PHRASES.filter((p) => S.srs[p.id]);
      const nx = ids.length ? Math.min(...ids.map((p) => S.srs[p.id].due)) : 0;
      return show('review', `<h1>Ôn tập</h1><div class="card"><p>${ids.length ? `Hôm nay không còn cụm nào cần ôn. Lượt tới: ${new Date(nx).toLocaleDateString('vi-VN')}.` : 'Học xong bước Cụm từ của một bài thì các cụm sẽ vào lịch ôn sau 1, 2, 4, 7, 15, 30 ngày.'}</p><div class="row"><button class="btn pri" data-go="${ids.length ? 'speak' : 'home'}">${ids.length ? 'Luyện nói thêm' : 'Vào lộ trình'}</button></div></div>`);
    }
    show('review', `<div><h1>Ôn tập</h1><p class="mute">Nhìn nghĩa, nói to câu tiếng Anh rồi mới lật</p></div><div class="bar"><i></i></div><div id="c"></div>`);
    const c = $('#c');
    const go = () => {
      hush(); $('.bar i').style.width = 100 * n / total + '%';
      if (!q.length) { c.innerHTML = `<div class="card"><h2>Xong ${total} cụm từ</h2><div class="row">${due().length ? '<button class="btn pri" data-go="review">Ôn tiếp</button>' : ''}<button class="btn" data-go="home">Về lộ trình</button></div></div>`; return; }
      const p = q[0];
      c.innerHTML = `<div class="card"><p class="en">${p.vi}</p><div class="row"><button class="btn pri" id="flip">Lật xem</button></div></div>`;
      $('#flip').onclick = () => {
        c.innerHTML = `<div class="card"><p class="mute">${p.vi}</p><p class="en">${p.en}</p><p class="ipa">${p.ipa}</p><div class="ex"><p>${p.ex}</p><p class="mute">${p.exVi}</p></div><div class="row">${playBtns(p.en)}</div><div class="row"><button class="btn" id="no">Chưa nhớ</button><button class="btn pri" id="yes">Nhớ rồi</button></div></div>`;
        say(p.en); $('#yes').focus({ preventScroll: true });
        $('#yes').onclick = () => { const r = S.srs[p.id]; if (r.again) { r.lv = 0; delete r.again; } else r.lv = Math.min(r.lv + 1, DAYS.length - 1); r.due = dueAt(DAYS[r.lv]); q.shift(); n++; act(); go(); };
        $('#no').onclick = () => { S.srs[p.id].again = 1; q.push(q.shift()); act(); go(); };
      };
    };
    go();
  },
  speak() {
    const mine = PHRASES.filter((p) => S.srs[p.id]);
    const pool = mine.length >= 8 ? mine : PHRASES;
    let q = [];
    show('speak', `<div><h1>Luyện nói</h1><p class="mute">Nghe, bắt chước cả nhịp và ngữ điệu, rồi nói lại. ${mine.length >= 8 ? 'Câu lấy từ các bài bạn đã học.' : 'Câu lấy từ mọi bài.'}</p></div><div id="c"></div>`);
    const go = () => {
      stopRec(); if (!q.length) q = shuf(pool);
      const p = q.pop();
      $('#c').innerHTML = `<div class="card"><p class="en">${p.ex}</p><p class="mute">${p.exVi}</p><p class="ipa">${p.en} ${p.ipa}</p><div class="row">${playBtns(p.ex)}</div><div id="mb"></div><div class="row"><button class="btn" id="nx">Câu khác</button></div></div>`;
      micBox($('#mb'), p.ex); $('#nx').onclick = go; say(p.ex);
    };
    go();
  },
  book() {
    show('book', `<div><h1>Tra cụm từ</h1><p class="mute">${PHRASES.length} cụm từ trong các bài</p></div><input class="in" id="q" type="search" placeholder="Gõ tiếng Anh hoặc tiếng Việt" aria-label="Tìm cụm từ"><div id="r" style="display:grid;gap:12px"></div>`);
    const nz = (s) => s.toLowerCase().replace(/’/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    const go = () => {
      const k = nz($('#q').value.trim()), f = PHRASES.filter((p) => nz(p.en + ' ' + p.vi + ' ' + p.ex).includes(k));
      $('#r').innerHTML = f.length ? f.map((p) => phraseCard(p)).join('') : '<p class="mute">Không tìm thấy. Thử từ khác ngắn hơn.</p>';
    };
    $('#q').oninput = go; go();
  },
  me() {
    const w = [-6, -5, -4, -3, -2, -1, 0].map((i) => { const d = new Date(); d.setDate(d.getDate() + i); return [i ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()] : 'Nay', S.days[dayKey(i)] || 0]; });
    const mx = Math.max(1, ...w.map((x) => x[1])), ids = Object.keys(S.srs);
    show('me', `<h1>Tiến độ</h1>
    <div class="card stats"><div><b>${ALL.filter(isDone).length}/${ALL.length}</b><span class="mute">Bài đã xong</span></div><div><b>${streak()}</b><span class="mute">Chuỗi ngày</span></div><div><b>${ids.length}</b><span class="mute">Cụm từ đã học</span></div><div><b>${S.sp.n ? Math.round(S.sp.sum / S.sp.n) + '%' : '–'}</b><span class="mute">Điểm nói TB</span></div></div>
    <div class="card"><h2>Lượt luyện 7 ngày qua</h2><div class="week">${w.map(([d, n]) => `<div>${n}<i style="height:${Math.round(80 * n / mx)}px"></i>${d}</div>`).join('')}</div></div>
    <div class="card"><h2>Giọng đọc</h2><label>Giọng <select class="in" id="acc"><option value="en-US">Mỹ</option><option value="en-GB">Anh</option></select></label><label>Tốc độ <select class="in" id="rate"><option value="0.75">Chậm</option><option value="0.9">Hơi chậm</option><option value="1">Bình thường</option><option value="1.15">Nhanh</option></select></label><p class="mute">Phiên âm trong bài theo giọng Mỹ.</p><div class="row"><button class="btn" data-say="Hey, how's it going? What've you been up to?">Nghe thử</button></div></div>
    <div class="card"><h2>Chuyển tiến độ sang máy khác</h2><p class="mute">Tạo mã ở máy đang học, dán vào máy mới rồi bấm Nhập mã.</p><textarea class="in" id="code" aria-label="Mã tiến độ" spellcheck="false"></textarea><div class="row"><button class="btn" id="mk">Tạo mã</button><button class="btn" id="rd">Nhập mã</button></div><p id="msg" aria-live="polite"></p></div>
    <div class="row"><a class="btn" href="../">Mở app tiếng Trung</a></div>`);
    $('#acc').value = S.opt.acc; $('#rate').value = String(S.opt.rate);
    $('#acc').onchange = (e) => { S.opt.acc = e.target.value; save(); };
    $('#rate').onchange = (e) => { S.opt.rate = +e.target.value; save(); };
    $('#mk').onclick = () => { const c = $('#code'); c.value = btoa(JSON.stringify(S)); c.select(); $('#msg').textContent = 'Đã tạo mã. Sao chép toàn bộ ô trên.'; if (navigator.clipboard) navigator.clipboard.writeText(c.value).then(() => { if ($('#msg')) $('#msg').textContent = 'Đã sao chép mã.'; }, () => {}); };
    $('#rd').onclick = () => {
      let o; try { o = JSON.parse(atob($('#code').value.trim())); } catch (e) {}
      if (!isObj(o) || !isObj(o.done) || !isObj(o.srs)) { $('#msg').textContent = 'Mã không đúng. Hãy sao chép lại toàn bộ mã.'; return; }
      if (!confirm('Tiến độ trên máy này sẽ bị thay bằng tiến độ trong mã. Tiếp tục?')) return;
      S = clean(o); save(); V.me(); $('#msg').textContent = 'Đã nhập tiến độ.';
    };
  }
};
const phraseCard = (p) => `<div class="card"><div><p class="en">${p.en}</p><p class="ipa">${p.ipa}</p><p>${p.vi}</p></div><div class="ex"><p>${p.ex}</p><p class="mute">${p.exVi}</p></div><div class="row">${playBtns(p.en)}<button class="btn" data-say="${esc(p.ex)}">Nghe câu ví dụ</button></div></div>`;

/* ---------- Bài học ---------- */
function openLesson(id, st = 0) {
  st = +st;
  const l = ALL.find((x) => x.id === id), N = steps(l);
  show('lesson', `<div class="row"><button class="btn" data-go="home">← Lộ trình</button></div><div><h1>${l.t}</h1><p class="mute">${l.d}</p></div>
  <div class="tabs" role="group" aria-label="Các bước">${N.map((n, i) => `<button class="btn" data-les="${id}" data-step="${i}" aria-pressed="${i === st}">${(S.done[id] || {})[i] ? '✓ ' : ''}${n}</button>`).join('')}</div><div id="b" style="display:grid;gap:14px"></div>`);
  const cur = $('.tabs [aria-pressed=true]'); $('.tabs').scrollLeft = cur.offsetLeft - 40;
  const b = $('#b');
  const mark = () => { (S.done[id] = S.done[id] || {})[st] = 1; save(); };
  const forward = () => {
    if (st + 1 < N.length) return openLesson(id, st + 1);
    const n = ALL[ALL.indexOf(l) + 1]; n ? openLesson(n.id, 0) : V.home();
  };
  const fwdName = st + 1 < N.length ? N[st + 1] : ALL[ALL.indexOf(l) + 1] ? 'Bài sau' : 'Về lộ trình';
  const foot = () => {
    b.insertAdjacentHTML('beforeend', `<button class="btn pri" id="fin">Xong, tiếp: ${fwdName}</button>`);
    $('#fin').onclick = () => { mark(); act(); forward(); };
  };
  const result = (ok, tot) => {
    const pass = ok / tot >= 0.7; if (pass) mark();
    b.innerHTML = `<div class="card"><h2>${ok}/${tot} câu đúng</h2><p>${pass ? 'Đạt rồi. Làm tốt lắm!' : 'Cần đúng 70% để qua bước này. Xem lại rồi thử tiếp nhé.'}</p><div class="row">${pass ? `<button class="btn pri" id="f">Tiếp: ${fwdName}</button>` : ''}<button class="btn ${pass ? '' : 'pri'}" data-les="${id}" data-step="${st}">Làm lại</button></div></div>`;
    if (pass) $('#f').onclick = forward;
  };
  if (l.pron) {
    if (st === 0) {
      b.innerHTML = l.pts.map((p) => `<div class="card"><h2>${p.h}</h2><p>${p.p}</p>${p.ex.map(([en, ipa, n]) => `<div class="ex row"><div style="flex:1 1 180px"><p class="en">${en}</p><p class="ipa">${ipa}</p><p class="mute">${n}</p></div><button class="btn" data-say="${esc(en)}" aria-label="Nghe ${esc(en)}">Nghe</button></div>`).join('')}</div>`).join('');
      foot();
    } else quiz(b, shuf(l.q.map((q) => q[0] === 'pair'
      ? (() => { const a = q[1 + Math.floor(Math.random() * 2)]; return { h: 'Bạn nghe thấy gì?', say: a, a, o: [q[1], q[2]], why: '' }; })()
      : { h: q[1], a: q[2], o: shuf(q.slice(2, 5)), why: q[5] })), result);
    return;
  }
  if (st === 0) {
    b.innerHTML = l.ph.map(phraseCard).join(''); foot();
    const f = $('#fin').onclick;
    $('#fin').onclick = () => { l.ph.forEach((p) => { if (!S.srs[p.id]) S.srs[p.id] = { lv: 0, due: dueAt(1) }; }); f(); };
  } else if (st === 1) {
    const X = l.dl.x;
    b.innerHTML = `<div class="row"><h2 style="flex:1 1 100%">${l.dl.ctx}</h2><button class="btn pri" id="all">Nghe cả đoạn</button><button class="btn" id="vi" aria-pressed="${!!S.opt.vi}">Hiện tiếng Việt</button></div><div class="chat">${X.map((x, i) => `<button class="line ${x.w}" data-i="${i}"><small>${l.dl[x.w]}</small><span class="en">${x.en}</span><small class="v" ${S.opt.vi ? '' : 'hidden'}>${x.vi}</small></button>`).join('')}</div><p class="mute">Chạm vào từng câu để nghe lại. Thử ẩn tiếng Việt rồi nghe thêm lần nữa.</p>`;
    let run = 0; const lines = $$('.line', b), hl = (i) => lines.forEach((e, k) => e.classList.toggle('on', k === i));
    const stop = () => { run++; hush(); hl(-1); $('#all').textContent = 'Nghe cả đoạn'; };
    leave = () => { run++; };
    lines.forEach((e, i) => { e.onclick = async () => { stop(); const r = run; hl(i); await say(X[i].en, 1, X[i].w); if (r === run) hl(-1); }; });
    let playing = false;
    $('#all').onclick = async () => {
      if (playing) { playing = false; stop(); return; }
      stop(); const r = run; playing = true; $('#all').textContent = 'Dừng';
      for (let i = 0; i < X.length; i++) { hl(i); await say(X[i].en, 1, X[i].w); if (r !== run) { return; } }
      playing = false; stop();
    };
    lines.forEach((e) => e.addEventListener('click', () => { playing = false; }));
    $('#vi').onclick = (e) => { S.opt.vi = !S.opt.vi; save(); e.target.setAttribute('aria-pressed', S.opt.vi); $$('.v', b).forEach((v) => { v.hidden = !S.opt.vi; }); };
    foot();
  } else if (st === 2) {
    b.innerHTML = l.nat.map(([o, n, w]) => `<div class="card"><p class="old">${o}</p><p class="en">${n}</p><p>${w}</p><div class="row">${playBtns(n)}</div></div>`).join(''); foot();
  } else if (st === 3) quiz(b, build(l), result);
  else role(b, l, () => { mark(); }, fwdName, forward, id);
}

// Bỏ trống từ dài nhất của cụm từ trong câu ví dụ
function gap(p) {
  const has = p.en.toLowerCase().match(/[a-z']+/g), ws = [...p.ex.matchAll(/[A-Za-z']+/g)];
  const inP = ws.filter((m) => m[0].length > 2 && has.includes(m[0].toLowerCase()));
  const m = (inP.length ? inP : ws).sort((a, c) => c[0].length - a[0].length)[0], w = m[0];
  return { w, fill: p.ex.slice(0, m.index) + w[0] + '____' + p.ex.slice(m.index + w.length) };
}
function build(l) {
  const P = shuf(l.ph), other = (p, k) => shuf(l.ph.filter((x) => x !== p)).slice(0, 3).map((x) => x[k]);
  const Q = [];
  P.slice(0, 3).forEach((p) => Q.push({ h: 'Nghe rồi chọn nghĩa đúng', say: p.en, a: p.vi, o: shuf([p.vi, ...other(p, 'vi')]), why: p.en }));
  P.slice(3, 5).forEach((p) => Q.push({ h: `Nói thế nào: “${p.vi}”`, a: p.en, o: shuf([p.en, ...other(p, 'en')]), why: p.ex }));
  P.slice(5, 7).forEach((p) => {
    const g = gap(p);
    Q.push({ h: 'Điền từ còn thiếu', sub: p.exVi, fill: g.fill, a: g.w, why: p.ex });
  });
  shuf(l.dl.x.filter((x) => { const n = x.en.split(' ').length; return n >= 4 && n <= 9; })).slice(0, 2).forEach((x) => Q.push({ h: 'Sắp xếp thành câu', sub: x.vi, arr: x.en.split(' '), a: x.en }));
  l.rp.forEach(([p, a, b, c, why]) => Q.push({ h: 'Đáp lại sao cho tự nhiên?', say: p, text: p, a, o: shuf([a, b, c]), why }));
  return shuf(Q);
}
function quiz(b, Q, end) {
  let i = 0, ok = 0;
  const go = () => {
    hush();
    if (i >= Q.length) return end(ok, Q.length);
    const q = Q[i];
    b.innerHTML = `<div class="bar"><i style="width:${100 * i / Q.length}%"></i></div><div class="card"><p class="mute">Câu ${i + 1}/${Q.length}</p><h2>${q.h}</h2>${q.sub ? `<p class="mute">${q.sub}</p>` : ''}${q.text ? `<p class="en">${q.text}</p>` : ''}${q.say ? `<div class="row">${playBtns(q.say)}</div>` : ''}<div id="z"></div><div id="fb" aria-live="polite"></div></div>`;
    const z = $('#z');
    const done = (good) => {
      if (good) ok++; act();
      $('#fb').innerHTML = `<div class="fb"><b class="${good ? 'good' : 'wrong'}">${good ? 'Đúng' : 'Chưa đúng. Đáp án: ' + q.a}</b>${q.why ? `<p>${q.why}</p>` : ''}</div>`;
      const n = document.createElement('button'); n.className = 'btn pri'; n.textContent = i + 1 < Q.length ? 'Câu tiếp' : 'Xem kết quả'; n.onclick = () => { i++; go(); };
      $('.card', b).append(n); n.focus();
    };
    if (q.o) {
      z.className = 'opts'; z.innerHTML = q.o.map((o, k) => `<button class="btn opt" data-k="${k}">${o}</button>`).join('');
      $$('.opt', z).forEach((e) => { e.onclick = () => { const good = q.o[e.dataset.k] === q.a; $$('.opt', z).forEach((x) => { x.disabled = true; if (q.o[x.dataset.k] === q.a) x.classList.add('good'); }); if (!good) e.classList.add('wrong'); done(good); }; });
    } else if (q.fill) {
      z.innerHTML = `<form style="display:grid;gap:10px"><p class="en">${q.fill}</p><input class="in" aria-label="Từ còn thiếu" placeholder="Gõ cả từ" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><div class="row"><button class="btn pri">Kiểm tra</button></div></form>`;
      const n = (s) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z']/g, '');
      $('form', z).onsubmit = (e) => { e.preventDefault(); const v = $('input', z); if (!n(v.value)) return v.focus(); v.disabled = true; $('button', z).disabled = true; const g = n(v.value) === n(q.a); say(q.why); done(g); };
    } else {
      const words = q.arr, bank = shuf(words.map((_, k) => k)), pick = []; let over = false;
      const draw = () => {
        z.innerHTML = `<div style="display:grid;gap:12px"><div class="slot row" aria-label="Câu của bạn">${pick.map((k) => `<button class="btn" data-out="${k}">${words[k]}</button>`).join('')}</div><div class="row">${bank.filter((k) => !pick.includes(k)).map((k) => `<button class="btn" data-in="${k}">${words[k]}</button>`).join('')}</div>${over ? '' : `<div class="row"><button class="btn pri" id="ck" ${pick.length < words.length ? 'disabled' : ''}>Kiểm tra</button></div>`}</div>`;
        if (over) { $$('button', z).forEach((x) => { x.disabled = true; }); return; }
        $$('[data-in]', z).forEach((x) => { x.onclick = () => { pick.push(+x.dataset.in); draw(); ($('[data-in]', z) || $('#ck')).focus(); }; });
        $$('[data-out]', z).forEach((x) => { x.onclick = () => { pick.splice(pick.indexOf(+x.dataset.out), 1); draw(); $('[data-in]', z).focus(); }; });
        $('#ck').onclick = () => { over = true; draw(); say(q.a); done(pick.map((k) => words[k]).join(' ') === q.a); };
      };
      draw();
    }
    if (q.say) say(q.say);
  };
  go();
}
function role(b, l, mark, fwdName, forward, id) {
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
        turn.innerHTML = `<div class="card"><h2>Bạn đã nói trọn đoạn hội thoại</h2>${pts.length ? `<p>Điểm trung bình: ${Math.round(pts.reduce((a, c) => a + c, 0) / pts.length)}%</p>` : ''}<div class="row"><button class="btn pri" id="f">Tiếp: ${fwdName}</button><button class="btn" data-les="${id}" data-step="4">Đổi vai</button></div></div>`;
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
V.home();
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
