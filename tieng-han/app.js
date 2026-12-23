(function () {
  'use strict';
  const app = document.getElementById('app');
  const KEY = 'tieng-han-v1'; // dùng chung tên miền với app tiếng Trung nên phải có khoá riêng
  let st = { best: {}, rom: true, slow: false, srs: {}, days: {} };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* dữ liệu hỏng thì bắt đầu lại */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* chế độ riêng tư */ } };

  // ---------- Phát âm ----------
  const synth = window.speechSynthesis;
  const koVoice = () => synth && synth.getVoices().find(v => /^ko/i.test(v.lang));
  function say(text) {
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = st.slow ? 0.55 : 0.9;
    const v = koVoice();
    if (v) u.voice = v;
    synth.speak(u);
  }
  function voiceNote() {
    const el = document.getElementById('voice');
    if (el) el.hidden = !!synth && (!synth.getVoices().length || !!koVoice());
  }
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', voiceNote);

  // ---------- Tiện ích ----------
  const shuffle = KR.bt.shuffle;
  const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const ko = s => `<span lang="ko">${s}</span>`;
  // Bọc phần chữ Hàn trong câu lẫn tiếng Việt để dùng đúng phông chữ
  const mix = s => s.replace(/[\u3131-\u318e\uac00-\ud7a3]+/g, ko);
  KR.mix = mix;
  const line = (k, r, vi, hv) =>
    `<button class="say" type="button" data-say="${attr(k)}">${ko(k)}<span class="r">${r}</span>` +
    `${hv ? `<span class="hv">Hán Việt: ${mix(hv)}</span>` : ''}<span class="vi">${vi}</span></button>`;
  const bestText = id => st.best[id] == null ? '' : `<small class="best">Điểm cao nhất: ${st.best[id]}%</small>`;

  const $ = id => document.getElementById(id);

  // ---------- Ôn từ ngắt quãng và thống kê ----------
  const TU = new Map();
  KR.lessons.forEach(b => b.tu.forEach(t => { if (!TU.has(t[0])) TU.set(t[0], t); }));
  const CACH = [0, 1, 3, 7, 14, 30, 60]; // số ngày chờ theo từng mức nhớ
  const ngay = (d = new Date()) => { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const cong = n => { const d = new Date(); d.setDate(d.getDate() + n); return ngay(d); };
  const denHan = () => Object.keys(st.srs).filter(w => TU.has(w) && st.srs[w][1] <= ngay());
  function cham(w, ok) {
    const c = st.srs[w];
    if (!ok) st.srs[w] = [0, ngay()];
    else if (!c) st.srs[w] = [1, cong(1)];
    else if (c[1] <= ngay()) { const m = Math.min(c[0] + 1, CACH.length - 1); st.srs[w] = [m, cong(CACH[m])]; }
  }
  const dem = () => { st.days[ngay()] = (st.days[ngay()] || 0) + 1; save(); };
  function chuoi() {
    let n = st.days[ngay()] ? 1 : 0;
    for (let i = 1; st.days[cong(-i)]; i++) n++;
    return n;
  }

  // ---------- Trang chủ ----------
  const CAP = [1, 2];
  const baiCap = c => KR.lessons.filter(b => b.cap === c);
  const nhom = c => [0, 4, 8].map(i => baiCap(c).slice(i, i + 4));
  function home() {
    const parts = KR.hangul.concat(KR.lessons);
    const done = parts.filter(p => st.best[p.id] >= 80).length, han = denHan().length;
    app.innerHTML = `
      <h1>Học tiếng Hàn từ số 0</h1>
      <p class="mute">Đã đạt ${done}/${parts.length} phần. Học liên tục ${chuoi()} ngày.</p>
      <div class="bar"><i style="width:${done / parts.length * 100}%"></i></div>
      <p class="note" id="voice" hidden>Máy của bạn chưa có giọng đọc tiếng Hàn nên có thể không nghe được. Hãy cài giọng tiếng Hàn trong phần cài đặt Chuyển văn bản thành giọng nói của máy.</p>
      <div class="list">
        ${item('#/on-tu', han, 'Từ cần ôn hôm nay', han ? 'Ôn đúng lúc sắp quên để nhớ lâu' : 'Chưa có từ nào đến hạn')}
        ${item('#/tu-dien', 'ㅎ', 'Tra từ', `${TU.size} từ trong các bài`)}
        ${item('#/tien-do', '%', 'Tiến độ', 'Thống kê, chuyển sang máy khác')}
      </div>
      <h2>Bảng chữ Hangul</h2>
      <div class="list">${KR.hangul.map(h => item(`#/hangul/${h.id}`, h.items[0].c, h.ten, h.mota, h.id)).join('')}
        ${item('#/ghep', '가', 'Ghép âm tiết', 'Chọn từng phần, nghe cả khối')}
        ${item('#/viet', 'ㄹ', 'Tập viết', 'Xem thứ tự nét rồi tô theo')}
      </div>
      ${CAP.map(c => `<h2>Cấp ${c}: ${c === 1 ? 'giao tiếp cơ bản' : 'giao tiếp mở rộng'}</h2>
        <div class="list">${baiCap(c).map(b => item(`#/bai/${b.id}`, b.so, `${b.ten} ${ko(b.han)}`, b.mota, b.id)).join('')}</div>
        <h3 style="margin-top:16px">Ôn tập và thi cuối cấp ${c}</h3>
        <div class="list">${nhom(c).map((g, i) => item(`#/on-tap/${c}/${i}`, 'Ôn', `Bài ${g[0].so} đến ${g[g.length - 1].so}`, '30 câu trộn từ 4 bài', `on${c}-${i}`)).join('')}
        ${item(`#/thi/${c}`, 'Thi', `Thi cuối cấp ${c}`, '5 đề, mỗi đề 46 câu')}</div>`).join('')}`;
    voiceNote();
  }
  const item = (href, ic, ten, mota, id) =>
    `<a class="item" href="${href}"><span class="ic" lang="ko">${ic}</span><span><b>${ten}</b><small>${mota}</small>${id ? bestText(id) : ''}</span></a>`;

  // ---------- Hangul ----------
  function hangul(h) {
    app.innerHTML = `
      <a href="#/">← Trang chủ</a>
      <h1>${h.ten}</h1>
      <p class="note">${mix(h.note)}</p>
      <div class="row"><button class="btn" type="button" id="quiz">Làm bài tập</button>
      ${h.id === 'h5' ? '' : `<a class="btn alt" style="text-decoration:none" href="#/viet/${h.id}">Tập viết</a>`}</div>
      ${h.soSanh ? `<h2>So sánh âm nhẹ, bật hơi, căng</h2>${h.soSanh.map(g =>
        `<div class="row">${g.map(x => `<button class="tile" type="button" lang="ko" data-say="${x}">${x}</button>`).join('')}</div>`).join('')}` : ''}
      <h2>Bấm vào chữ để nghe</h2>
      <div class="letters">${h.items.map(x => `
        <div class="card letter">
          <button class="big" type="button" lang="ko" data-say="${x.say}" aria-label="Nghe ${x.c}">${x.c}</button>
          <b>${x.r}</b><p>${mix(x.vi)}</p>
          <div class="ex">${line(x.ex[0], x.ex[1], x.ex[2])}</div>
        </div>`).join('')}</div>`;
    $('quiz').onclick = () => quiz({ id: h.id, ten: h.ten, ve: `#/hangul/${h.id}`, sinh: () => hangulQs(h) });
  }

  function hangulQs(h) {
    const wrongs = x => shuffle(h.items.filter(y => y !== x && !(x.same && y.same === x.same)));
    const qs = [];
    h.items.forEach(x => {
      const o = wrongs(x).slice(0, 3);
      // ㅇ đứng đầu là âm câm, máy đọc thành "a", nên không ra câu nghe
      if (x.c !== 'ㅇ') qs.push({ de: 'Nghe và chọn chữ đúng', nghe: x.say, dung: x.c, sai: o.map(y => y.c), hien: x.r, giai: x });
      qs.push({ de: 'Chữ này đọc thế nào?', chu: x.c, dung: x.r, sai: o.map(y => y.r), doc: x.say, giai: x });
    });
    return shuffle(qs).slice(0, 15).map(q => Object.assign(q, { giai: `${ko(q.giai.c)}: ${mix(q.giai.vi)}` }));
  }

  // ---------- Bài giao tiếp ----------
  const TABS = [['tu', 'Từ vựng'], ['the', 'Thẻ từ'], ['np', 'Ngữ pháp'], ['ht', 'Hội thoại'], ['doc', 'Bài đọc'], ['viet', 'Viết'], ['tro', 'Trò chơi'], ['bt', 'Bài tập']];
  function lesson(b, tab) {
    if (!TABS.some(t => t[0] === tab)) tab = 'tu';
    const goc = `#/bai/${b.id}`;
    app.innerHTML = `<a href="#/">← Trang chủ</a><h1>Cấp ${b.cap}, bài ${b.so}. ${b.ten}</h1>
      <div class="tabs">${TABS.map(t => `<button type="button" data-go="${goc}/${t[0]}" aria-pressed="${t[0] === tab}">${t[1]}</button>`).join('')}</div><div id="muc"></div>`;
    const m = $('muc');
    if (tab === 'tu') {
      m.innerHTML = `<p class="mute">Bấm vào từ để nghe, rồi đọc theo.</p><div class="card">${b.tu.map(t => line(...t)).join('')}</div>
        <h2>Câu mẫu</h2><div class="card">${b.cau.map(c => line(...c)).join('')}</div>`;
    } else if (tab === 'the') cards(m, b.tu.map(t => t[0]));
    else if (tab === 'np') {
      m.innerHTML = b.np.map(n => `<div class="card"><h3>${mix(n.ten)}</h3><p>${mix(n.giai)}</p>${n.vd.map(v => line(...v)).join('')}</div>`).join('');
    } else if (tab === 'ht') dialog(b, m);
    else if (tab === 'doc') {
      m.innerHTML = `<h2>${mix(b.doc.ten)}</h2><p class="mute">Đọc thử trước, bấm vào câu để nghe, rồi mở nghĩa để kiểm tra.</p>
        <div class="row"><button class="btn" type="button" id="all">Nghe cả bài</button><button class="btn alt" type="button" id="vi">Ẩn/hiện nghĩa</button></div>
        <div class="card hidevi" id="dlg">${b.doc.doan.map(c => line(...c)).join('')}</div>
        <button class="btn" type="button" id="hoi">Trả lời câu hỏi</button>`;
      $('all').onclick = () => say(b.doc.doan.map(c => c[0]).join(' '));
      $('vi').onclick = () => $('dlg').classList.toggle('hidevi');
      $('hoi').onclick = () => quiz({ id: `${b.id}:docHieu`, ten: 'Bài đọc', ve: `${goc}/doc`, sinh: () => KR.bt.luyen('docHieu', [b]) });
    } else if (tab === 'viet') writeWords(m, b);
    else if (tab === 'tro') pairs(m, b);
    else baiTap(b, m, goc);
  }

  function dialog(b, m) {
    const vai = [...new Set(b.ht.cau.map(c => c[0]))];
    m.innerHTML = `<p>${mix(b.ht.canh)}</p>
      <div class="row"><button class="btn" type="button" id="all">Nghe cả đoạn</button><button class="btn alt" type="button" id="vi">Ẩn/hiện nghĩa</button></div>
      <p class="mute">Đóng vai: chọn một người, lời của người đó sẽ bị che. Nhìn nghĩa, tự nói ra, rồi bấm để kiểm tra.</p>
      <div class="tabs" id="vai"><button type="button" data-v="" aria-pressed="true">Không che</button>${vai.map(v => `<button type="button" data-v="${v}" aria-pressed="false">Tôi là ${ko(v)}</button>`).join('')}</div>
      <div class="card dlg" id="dlg">${b.ht.cau.map(c => `<div data-ai="${c[0]}"><div class="who">${ko(c[0])}</div>${line(c[1], c[2], c[3])}</div>`).join('')}</div>`;
    $('all').onclick = () => say(b.ht.cau.map(c => c[1]).join(' '));
    $('vi').onclick = () => $('dlg').classList.toggle('hidevi');
    $('vai').onclick = e => {
      const x = e.target.closest('button');
      if (!x) return;
      [...$('vai').children].forEach(k => k.setAttribute('aria-pressed', k === x));
      $('dlg').classList.remove('hidevi');
      $('dlg').querySelectorAll('[data-ai]').forEach(d => d.classList.toggle('che', d.dataset.ai === x.dataset.v));
    };
    $('dlg').addEventListener('click', e => { const d = e.target.closest('.che'); if (d) d.classList.remove('che'); });
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function baiTap(b, m, goc) {
    const L = KR.bt.LOAI, ks = Object.keys(L).filter(k => k !== 'noi' || SR), nh = [...new Set(ks.map(k => L[k][1]))];
    const nut = (k, ten, id) => `<button class="item" type="button" data-k="${k}"><span><b>${ten}</b>${bestText(id)}</span></button>`;
    m.innerHTML = `<div class="card"><h3>Bài tập chính</h3><p>16 câu đủ dạng. Đúng từ 80% là đạt bài này.</p>${bestText(b.id)}
        <button class="btn" type="button" data-k="chinh">Bắt đầu</button></div>
      <h2>Luyện theo dạng</h2>${nh.map(g => `<h3>${g}</h3><div class="list" style="margin-bottom:14px">${ks.filter(k => L[k][1] === g).map(k => nut(k, L[k][0], `${b.id}:${k}`)).join('')}</div>`).join('')}
      ${SR ? '' : '<p class="mute">Trình duyệt này không hỗ trợ nhận giọng nói nên dạng luyện nói đang ẩn. Hãy thử Chrome hoặc Safari.</p>'}
      <h2>Đề thi thử</h2><p class="mute">10 đề cố định, mỗi đề 22 câu. Làm xong mới biết đúng sai.</p>
      <div class="list de">${Array.from({ length: 10 }, (_, i) => nut(`d${i + 1}`, `Đề ${i + 1}`, `${b.id}:d${i + 1}`)).join('')}</div>`;
    m.onclick = e => {
      const x = e.target.closest('[data-k]');
      if (!x) return;
      const k = x.dataset.k, ve = `${goc}/bt`;
      if (k === 'chinh') quiz({ id: b.id, ten: b.ten, ve, sinh: () => KR.bt.chinh(b) });
      else if (L[k]) quiz({ id: `${b.id}:${k}`, ten: L[k][0], ve, sinh: () => KR.bt.luyen(k, [b]) });
      else quiz({ id: `${b.id}:${k}`, ten: `Đề ${k.slice(1)}`, ve, thi: true, sinh: () => KR.bt.de(`${b.id}:${k}`, [b]) });
    };
  }

  function thiCap(c) {
    app.innerHTML = `<a href="#/">← Trang chủ</a><h1>Thi cuối cấp ${c}</h1><p>Mỗi đề 46 câu lấy từ 12 bài. Làm xong mới biết đúng sai.</p>
      <div class="list">${[1, 2, 3, 4, 5].map(i => `<button class="item" type="button" data-i="${i}"><span><b>Đề ${i}</b>${bestText(`cap${c}:d${i}`)}</span></button>`).join('')}</div>`;
    app.querySelectorAll('[data-i]').forEach(x => {
      const ma = `cap${c}:d${x.dataset.i}`;
      x.onclick = () => quiz({ id: ma, ten: `Thi cuối cấp ${c}`, ve: `#/thi/${c}`, thi: true, sinh: () => KR.bt.de(ma, baiCap(c), true) });
    });
  }

  // ---------- Thẻ từ ----------
  function cards(m, ws) {
    ws = shuffle(ws);
    const tong = ws.length;
    let quen = 0;
    const next = () => {
      if (!ws.length) {
        m.innerHTML = `<h2>Xong ${tong} thẻ</h2><p>${quen ? `Có ${quen} lượt quên. Những từ đó sẽ nằm trong mục Từ cần ôn.` : 'Bạn nhớ hết các từ này.'}</p><button class="btn" type="button" data-go="${location.hash}">Tiếp tục ôn</button>`;
        return;
      }
      const t = TU.get(ws[0]);
      m.innerHTML = `<p class="mute">Còn ${ws.length} thẻ</p><button class="card the" type="button" id="the"><span class="q huge" lang="ko">${t[0]}</span><span class="mute">Bấm để xem nghĩa</span></button>`;
      say(t[0]);
      $('the').onclick = () => {
        m.innerHTML = `<p class="mute">Còn ${ws.length} thẻ</p><div class="card the"><span class="q huge" lang="ko">${t[0]}</span>
          <span class="r">${t[1]}</span><b>${t[2]}</b>${t[3] ? `<span class="hv">Hán Việt: ${mix(t[3])}</span>` : ''}</div>
          <div class="row" style="justify-content:center"><button class="btn alt" type="button" id="quen">Quên</button><button class="btn alt" type="button" data-say="${attr(t[0])}">Nghe lại</button><button class="btn" type="button" id="nho">Nhớ</button></div>`;
        const xong = ok => { cham(t[0], ok); dem(); ws.shift(); if (!ok) { quen++; ws.push(t[0]); } next(); };
        $('quen').onclick = () => xong(false);
        $('nho').onclick = () => xong(true);
        $('nho').focus();
      };
    };
    next();
  }
  function onTu() {
    const w = denHan();
    app.innerHTML = `<a href="#/">← Trang chủ</a><h1>Từ cần ôn hôm nay</h1><div id="muc"></div>`;
    if (w.length) cards($('muc'), w.slice(0, 30));
    else $('muc').innerHTML = '<p>Chưa có từ nào đến hạn. Từ bạn đã học qua thẻ từ và bài tập sẽ tự quay lại đây sau 1, 3, 7, 14, 30 rồi 60 ngày.</p>';
  }

  // ---------- Trò chơi ghép cặp ----------
  function pairs(m, b) {
    const ws = shuffle(b.tu).reduce((r, t) => r.length < 6 && !r.some(u => u[2] === t[2]) ? r.concat([t]) : r, []);
    let chon = null, con = ws.length, sai = 0;
    m.innerHTML = `<p>Bấm một từ tiếng Hàn và nghĩa của nó để ghép thành cặp.</p>
      <div class="cap">${shuffle(ws.flatMap(t => [[t[0], t[0], 1], [t[0], t[2], 0]])).map(x => `<button class="tile" type="button" data-w="${attr(x[0])}" data-h="${x[2]}">${mix(x[1])}</button>`).join('')}</div><p id="kq" aria-live="polite"></p>`;
    m.querySelectorAll('.tile').forEach(x => {
      x.onclick = () => {
        if (x.dataset.h === '1') say(x.dataset.w);
        if (!chon || chon === x || chon.dataset.h === x.dataset.h) { if (chon) chon.classList.remove('dang'); chon = x; x.classList.add('dang'); return; }
        const ok = chon.dataset.w === x.dataset.w;
        chon.classList.remove('dang');
        if (ok) { chon.disabled = x.disabled = true; con--; dem(); } else { sai++; $('kq').textContent = 'Chưa khớp, thử lại nhé.'; }
        if (ok) $('kq').textContent = '';
        chon = null;
        if (!con) $('kq').innerHTML = `Xong, sai ${sai} lần. <button class="btn" type="button" data-go="${location.hash}">Chơi ván mới</button>`;
      };
    });
  }

  // ---------- Tra từ ----------
  function tuDien() {
    app.innerHTML = `<a href="#/">← Trang chủ</a><h1>Tra từ</h1><input class="o" id="tim" type="search" placeholder="Gõ tiếng Hàn, phiên âm hoặc tiếng Việt" aria-label="Tìm từ"><div class="card" id="ds"></div>`;
    const bo = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC');
    const ve = () => {
      const q = bo($('tim').value.trim());
      const r = [...TU.values()].filter(t => !q || t.slice(0, 4).some(x => bo(x).includes(q)));
      $('ds').innerHTML = r.length ? r.slice(0, 60).map(t => line(...t)).join('') + (r.length > 60 ? `<p class="mute">Còn ${r.length - 60} từ nữa, gõ thêm để lọc.</p>` : '') : '<p>Không có từ này trong các bài.</p>';
    };
    $('tim').oninput = ve;
    ve();
  }

  // ---------- Tiến độ ----------
  function tienDo() {
    const w = Object.values(st.srs), cau = Object.values(st.days).reduce((a, x) => a + x, 0);
    const tuan = Array.from({ length: 7 }, (_, i) => cong(i - 6)), max = Math.max(1, ...tuan.map(d => st.days[d] || 0));
    app.innerHTML = `<a href="#/">← Trang chủ</a><h1>Tiến độ</h1>
      <div class="card"><p>Học liên tục: <b>${chuoi()} ngày</b></p><p>Câu và thẻ đã làm: <b>${cau}</b></p><p>Từ đã gặp: <b>${w.length}/${TU.size}</b></p><p style="margin:0">Từ đã nhớ chắc (ôn đúng từ 4 lần): <b>${w.filter(x => x[0] >= 4).length}</b></p></div>
      <h2>7 ngày qua</h2><div class="card">${tuan.map(d => `<div class="ngay"><span>${d.slice(8)}/${d.slice(5, 7)}</span><div class="bar"><i style="width:${(st.days[d] || 0) / max * 100}%"></i></div><b>${st.days[d] || 0}</b></div>`).join('')}</div>
      <h2>Chuyển sang máy khác</h2><p>Ở máy cũ, bấm Tạo mã rồi chép mã. Ở máy mới, dán mã vào ô rồi bấm Nhập mã. Tiến độ trên máy mới sẽ bị thay bằng tiến độ trong mã.</p>
      <textarea class="o" id="ma" rows="4" aria-label="Mã tiến độ"></textarea>
      <div class="row"><button class="btn" type="button" id="tao">Tạo mã</button><button class="btn alt" type="button" id="nhap">Nhập mã</button></div><p id="bao" aria-live="polite"></p>`;
    $('tao').onclick = () => { $('ma').value = btoa(unescape(encodeURIComponent(JSON.stringify(st)))); $('ma').select(); $('bao').textContent = 'Đã tạo mã. Hãy chép toàn bộ mã trong ô.'; };
    $('nhap').onclick = () => {
      const laDt = x => x && typeof x === 'object' && !Array.isArray(x), so = x => typeof x === 'number' && isFinite(x);
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob($('ma').value.trim()))));
        if (![d.best, d.srs, d.days].every(laDt)) throw 0;
        // Mã do người dùng dán vào nên chỉ nhận đúng kiểu dữ liệu
        const loc = (o, f) => Object.fromEntries(Object.entries(o).filter(([, v]) => f(v)));
        st.best = loc(d.best, so); st.days = loc(d.days, so);
        st.srs = loc(d.srs, v => Array.isArray(v) && Number.isInteger(v[0]) && v[0] >= 0 && v[0] < CACH.length && /^\d{4}-\d\d-\d\d$/.test(v[1]));
        save(); tienDo(); $('bao').textContent = 'Đã nhập tiến độ.';
      } catch (e) { $('bao').textContent = 'Mã không đúng. Hãy chép lại toàn bộ mã từ máy cũ.'; }
    };
  }

  // ---------- Bộ máy bài tập ----------
  const gon = s => s.replace(/[\s.,!?"~]/g, '').normalize('NFC');
  function giong(a, b) { // độ giống nhau 0..1 theo khoảng cách sửa chữ
    a = gon(a); b = gon(b);
    let d = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const e = [i];
      for (let j = 1; j <= b.length; j++) e[j] = Math.min(e[j - 1] + 1, d[j] + 1, d[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      d = e;
    }
    return 1 - d[b.length] / Math.max(a.length, b.length, 1);
  }

  // p: { id, ten, ve: đường quay lại, sinh: hàm tạo câu hỏi, thi: chỉ chấm khi làm xong }
  function quiz(p, qs, lamLai) {
    qs = qs || p.sinh();
    let i = 0, right = 0, tn = null;
    const saiDs = [];
    const dung = () => { if (tn) { tn.onresult = tn.onerror = tn.onend = null; tn.abort(); tn = null; } };
    window.addEventListener('hashchange', dung, { once: true });

    function next() {
      dung();
      if (i >= qs.length) return end();
      const q = qs[i];
      app.innerHTML = `<button class="lui" type="button" data-go="${p.ve}">← ${p.ten}</button>
        <p class="mute" style="margin-top:12px">Câu ${i + 1}/${qs.length}. ${q.de}</p>
        <div class="bar"><i style="width:${i / qs.length * 100}%"></i></div>
        ${q.doan ? `<p class="note" lang="ko">${q.doan}</p>` : ''}
        ${q.chu ? `<div class="q huge">${ko(q.chu)}</div>` : ''}
        ${q.cau ? `<div class="q">${mix(q.cau)}</div>` : ''}
        ${q.nghe || q.hien ? `<div class="row" style="justify-content:center">${q.nghe ? `<button class="btn" type="button" data-say="${attr(q.nghe)}">Nghe lại</button>` : ''}
          ${q.hien && !p.thi ? `<button class="btn alt" type="button" id="hint">${q.nghe && !q.noi ? 'Không nghe được? Hiện phiên âm' : 'Hiện phiên âm'}</button>` : ''}</div>` : ''}
        <div id="body"></div><div class="fb" id="fb" aria-live="polite"></div>`;
      window.scrollTo(0, 0);
      const body = $('body');
      if (q.nghe) say(q.nghe);
      if ($('hint')) $('hint').onclick = e => { e.target.textContent = q.hien; };
      if (q.xep) order(q, body); else if (q.go) type(q, body); else if (q.noi) speak(q, body); else choose(q, body);
    }

    function choose(q, body) {
      body.className = 'answers';
      shuffle([q.dung].concat(q.sai)).forEach(a => {
        const bt = document.createElement('button');
        bt.type = 'button';
        bt.innerHTML = mix(a);
        bt.dataset.a = a;
        bt.onclick = () => {
          [...body.children].forEach(x => { x.disabled = true; if (!p.thi && x.dataset.a === q.dung) x.classList.add('right'); });
          if (!p.thi && a !== q.dung) bt.classList.add('wrong');
          result(q, a === q.dung);
        };
        body.append(bt);
      });
    }

    function order(q, body) {
      body.innerHTML = '<div class="slot" aria-label="Câu của bạn"></div><div class="row" id="pool"></div><button class="btn" type="button" id="check" disabled>Kiểm tra</button>';
      const slot = body.querySelector('.slot'), pool = $('pool'), check = $('check');
      let ws = shuffle(q.xep);
      for (let n = 0; n < 9 && ws.join(' ') === q.xep.join(' '); n++) ws = shuffle(q.xep);
      ws.forEach(w => {
        const t = document.createElement('button');
        t.type = 'button'; t.className = 'tile'; t.lang = 'ko'; t.textContent = w;
        t.onclick = () => { (t.parentNode === pool ? slot : pool).append(t); check.disabled = pool.children.length > 0; };
        pool.append(t);
      });
      check.onclick = () => {
        body.querySelectorAll('button').forEach(x => { x.disabled = true; });
        result(q, [...slot.children].map(x => x.textContent).join(' ') === q.xep.join(' '));
      };
    }

    function type(q, body) {
      body.innerHTML = `<form><input class="o" id="go" lang="ko" inputmode="none" autocomplete="off" autocapitalize="off" aria-label="Câu trả lời bằng chữ Hàn">
        <div id="kb"></div><div class="row"><button class="btn">Kiểm tra</button><button class="btn alt" type="button" id="may">Dùng bàn phím của máy</button></div></form>`;
      const o = $('go');
      KR.banPhim.gan($('kb'), o);
      $('may').onclick = () => { o.removeAttribute('inputmode'); $('kb').hidden = true; $('may').hidden = true; o.focus(); };
      body.querySelector('form').onsubmit = e => {
        e.preventDefault();
        if (!o.value.trim() || o.disabled) return;
        body.querySelectorAll('button,input').forEach(x => { x.disabled = true; });
        result(q, gon(o.value) === gon(q.go));
      };
    }

    function speak(q, body) {
      body.innerHTML = '<div class="row" style="justify-content:center"><button class="btn" type="button" id="mic">Bấm để nói</button><button class="btn alt" type="button" id="bo">Bỏ qua câu này</button></div><p id="nd" style="text-align:center" aria-live="polite"></p>';
      $('bo').onclick = () => { qs.splice(i, 1); next(); };
      $('mic').onclick = () => {
        dung();
        if (synth) synth.cancel();
        tn = new SR();
        tn.lang = 'ko-KR'; tn.maxAlternatives = 3;
        $('nd').textContent = 'Đang nghe bạn nói...';
        tn.onresult = e => {
          const ds = [...e.results[0]].map(x => x.transcript).sort((a, b) => giong(b, q.noi) - giong(a, q.noi)), g = giong(ds[0], q.noi);
          dung();
          $('nd').innerHTML = `Máy nghe được: <span lang="ko"></span> (giống ${Math.round(g * 100)}%)`;
          $('nd').querySelector('span').textContent = ds[0];
          body.querySelectorAll('button').forEach(x => { x.disabled = true; });
          result(q, g >= 0.7);
        };
        tn.onerror = e => { dung(); $('nd').textContent = e.error === 'not-allowed' ? 'Bạn cần cho phép trang dùng micro.' : 'Chưa nghe rõ, bấm để nói lại.'; };
        tn.onend = () => { dung(); $('nd').textContent = 'Chưa nghe rõ, bấm để nói lại.'; };
        tn.start();
      };
    }

    function result(q, ok) {
      if (ok) right++; else saiDs.push(q);
      if (q.w) cham(q.w, ok);
      dem();
      if (p.thi) { i++; next(); return; }
      if (q.doc) say(q.doc);
      const fb = $('fb');
      fb.innerHTML = `<div class="card"><p class="${ok ? 'ok' : 'no'}">${ok ? 'Đúng' : 'Chưa đúng'}</p><p>${q.giai}</p>
        <button class="btn" type="button">${i + 1 < qs.length ? 'Câu tiếp' : 'Xem kết quả'}</button></div>`;
      const n = fb.querySelector('button');
      n.onclick = () => { i++; next(); };
      n.focus({ preventScroll: true });
      fb.scrollIntoView({ block: 'nearest' });
    }

    function end() {
      if (!qs.length) { location.hash === p.ve ? route() : location.hash = p.ve; return; }
      const pc = Math.round(right / qs.length * 100);
      if (!lamLai) { st.best[p.id] = Math.max(st.best[p.id] || 0, pc); save(); }
      app.innerHTML = `<h1>Đúng ${right}/${qs.length} câu (${pc}%)</h1>
        <p>${lamLai ? 'Đây là lượt làm lại câu sai nên không tính vào điểm cao nhất.' : pc >= 80 ? 'Bạn đã đạt phần này.' : 'Cần từ 80% để đạt. Xem lại câu sai rồi làm lại nhé.'}</p>
        <div class="row">${saiDs.length ? '<button class="btn" type="button" id="lai">Làm lại câu sai</button>' : ''}<button class="btn${saiDs.length ? ' alt' : ''}" type="button" id="again">Làm lại từ đầu</button>
        <button class="btn alt" type="button" data-go="${p.ve}">Quay lại</button><button class="btn alt" type="button" data-go="#/">Trang chủ</button></div>
        ${saiDs.length ? `<h2>Câu sai</h2>${saiDs.map(q => `<div class="card"><p class="mute">${q.de}${q.cau ? `: ${mix(q.cau)}` : ''}</p>${q.dung ? `<p>Đáp án: <b>${mix(q.dung)}</b></p>` : ''}<p style="margin:0">${q.giai}</p></div>`).join('')}` : ''}`;
      window.scrollTo(0, 0);
      $('again').onclick = () => quiz(p);
      if ($('lai')) $('lai').onclick = () => quiz(Object.assign({}, p, { thi: false }), saiDs, true);
    }
    next();
  }

  // ---------- Ghép âm tiết ----------
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const compose = (c, v, t) => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(t));
  function builder() {
    const cur = { c: 'ㅎ', v: 'ㅏ', t: 'ㄴ' };
    const row = (k, arr) => `<div class="keys" data-k="${k}">${arr.map(x => `<button type="button" lang="ko" data-x="${x}"${x ? '' : ' aria-label="Không có patchim"'}>${x || '–'}</button>`).join('')}</div>`;
    app.innerHTML = `<a href="#/">← Trang chủ</a><h1>Ghép âm tiết</h1>
      <p>Mỗi khối gồm phụ âm đầu, nguyên âm, và có thể thêm patchim ở dưới. Bấm vào khối chữ để nghe lại.</p>
      <button class="build" type="button" lang="ko" id="out"></button>
      <h2>Phụ âm đầu</h2>${row('c', [...CHO])}<h2>Nguyên âm</h2>${row('v', [...JUNG])}
      <h2>Patchim</h2>${row('t', ['', 'ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ', 'ㄲ', 'ㅆ'])}`;
    const out = document.getElementById('out');
    const draw = () => {
      out.textContent = out.dataset.say = compose(cur.c, cur.v, cur.t);
      app.querySelectorAll('.keys button').forEach(x => x.setAttribute('aria-pressed', cur[x.parentNode.dataset.k] === x.dataset.x));
    };
    app.querySelectorAll('.keys button').forEach(x => { x.onclick = () => { cur[x.parentNode.dataset.k] = x.dataset.x; draw(); say(out.textContent); }; });
    draw();
  }

  // ---------- Tập viết ----------
  function strokes(c) {
    const half = KR.netDoi[c];
    if (!half) return KR.net[c].map(d => ({ d, t: '' }));
    const s = KR.net[half];
    return ['translate(4 22) scale(.46 .56)', 'translate(50 22) scale(.46 .56)'].flatMap(t => s.map(d => ({ d, t })));
  }
  // Lớp vẽ tay phủ lên ô chữ; trả về hàm xoá sạch và chỉnh lại kích thước
  function surface(pad) {
    const cv = pad.querySelector('canvas'), cx = cv.getContext('2d');
    const size = () => {
      const w = pad.clientWidth, dpr = window.devicePixelRatio || 1;
      cv.width = cv.height = w * dpr;
      cx.scale(dpr, dpr); cx.lineWidth = w * 0.06; cx.lineCap = cx.lineJoin = 'round';
      cx.strokeStyle = getComputedStyle(document.body).color;
    };
    let on = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = e => { on = true; cv.setPointerCapture(e.pointerId); cx.beginPath(); cx.moveTo(...pos(e)); cx.lineTo(...pos(e)); cx.stroke(); };
    cv.onpointermove = e => { if (on) { cx.lineTo(...pos(e)); cx.stroke(); } };
    cv.onpointerup = cv.onpointercancel = () => { on = false; };
    return size;
  }

  // Viết từng âm tiết của từ, chữ mẫu mờ dần: rõ, mờ, rồi không mẫu
  function writeWords(m, b) {
    const ws = b.tu.filter(t => !t[0].includes(' '));
    let k = 0, lan = 0;
    m.innerHTML = `<p>Mỗi từ viết 3 lượt: tô theo mẫu, tô mẫu mờ, rồi tự viết.</p><p id="info" style="text-align:center"></p><div class="pads" id="pads"></div>
      <div class="row" style="justify-content:center"><button class="btn" type="button" id="nx">Lượt tiếp</button><button class="btn alt" type="button" id="clear">Xoá</button><button class="btn alt" type="button" id="bq">Từ khác</button></div>`;
    let xoa = [];
    const ve = noi => {
      const t = ws[k];
      $('info').innerHTML = `Từ ${k + 1}/${ws.length}, lượt ${lan + 1}/3<br><b>${t[2]}</b> <span class="r">${t[1]}</span>`;
      $('pads').innerHTML = [...t[0]].map(c => `<div class="pad"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="guide" d="M50 0V100"/><path class="guide" d="M0 50H100"/><text class="mau l${lan}" lang="ko" x="50" y="80" text-anchor="middle">${c}</text></svg><canvas aria-label="Ô viết chữ"></canvas></div>`).join('');
      xoa = [...$('pads').children].map(surface);
      xoa.forEach(f => f());
      if (noi) say(t[0]);
    };
    $('nx').onclick = () => { if (++lan > 2) { lan = 0; k = (k + 1) % ws.length; dem(); } ve(true); };
    $('clear').onclick = () => xoa.forEach(f => f());
    $('bq').onclick = () => { lan = 0; k = (k + 1) % ws.length; ve(true); };
    ve(false);
  }

  function write(gid) {
    const groups = KR.hangul.slice(0, 4), g = groups.find(x => x.id === gid) || groups[0];
    let k = 0, timer;
    app.innerHTML = `<a href="#/">← Trang chủ</a><h1>Tập viết</h1>
      <div class="tabs">${groups.map(x => `<button type="button" data-go="#/viet/${x.id}" aria-pressed="${x === g}">${x.ten}</button>`).join('')}</div>
      <div class="keys">${g.items.map((x, i) => `<button type="button" lang="ko" data-i="${i}">${x.c}</button>`).join('')}</div>
      <p id="info" style="text-align:center"></p>
      <div class="pad" id="pad"><svg viewBox="0 0 100 100" aria-hidden="true"></svg><canvas aria-label="Ô tập viết"></canvas></div>
      <div class="row" style="justify-content:center">
        <button class="btn" type="button" id="show">Xem thứ tự nét</button><button class="btn alt" type="button" id="clear">Xoá</button>
        <button class="btn alt" type="button" id="model">Ẩn/hiện mẫu</button><button class="btn alt" type="button" id="nx">Chữ tiếp</button></div>`;
    const pad = $('pad'), svg = pad.querySelector('svg'), size = surface(pad);
    const draw = run => {
      const ss = strokes(g.items[k].c);
      svg.innerHTML = '<path class="guide" d="M50 0V100"/><path class="guide" d="M0 50H100"/>' +
        ss.map(s => `<path d="${s.d}" transform="${s.t}"/>`).join('') +
        (run ? ss.map((s, i) => `<path class="run" pathLength="1" d="${s.d}" transform="${s.t}" style="animation-delay:${i * .75}s"/>`).join('') : '') +
        ss.map((s, i) => {
          const at = s.d.match(/^M[\d.]+ [\d.]+/)[0], [x, y] = at.slice(1).split(' ').map(Number);
          // Hai nét bắt đầu cùng một điểm: số của nét sau đặt thấp hơn để không chồng nhau
          const same = ss.slice(0, i).some(o => o.t === s.t && o.d.startsWith(at));
          return `<g transform="${s.t}"><text x="${Math.max(0, x - 11)}" y="${same ? y + 14 : Math.max(7, y - 3)}">${i + 1}</text></g>`;
        }).join('');
    };
    const pick = i => {
      k = (i + g.items.length) % g.items.length;
      clearTimeout(timer);
      const x = g.items[k];
      document.getElementById('info').innerHTML = `${ko(x.c)} (${x.r}): ${strokes(x.c).length} nét`;
      app.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === k));
      size(); draw(false);
    };
    app.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { pick(+b.dataset.i); say(g.items[k].say); }; });
    document.getElementById('show').onclick = () => {
      size(); pad.classList.remove('hide'); draw(true); clearTimeout(timer);
      timer = setTimeout(() => { if (svg.isConnected) draw(false); }, strokes(g.items[k].c).length * 750 + 900);
    };
    document.getElementById('clear').onclick = size;
    document.getElementById('model').onclick = () => pad.classList.toggle('hide');
    document.getElementById('nx').onclick = () => { pick(k + 1); say(g.items[k].say); };
    pick(0);
  }

  // ---------- Điều hướng ----------
  function route() {
    if (synth) synth.cancel();
    const [, a, id, tab] = location.hash.split('/');
    const h = a === 'hangul' && KR.hangul.find(x => x.id === id), b = a === 'bai' && KR.lessons.find(x => x.id === id);
    const c = CAP.includes(+id) ? +id : 0, g = c && nhom(c)[tab];
    if (h) hangul(h); else if (b) lesson(b, tab); else if (a === 'ghep') builder(); else if (a === 'viet') write(id);
    else if (a === 'on-tu') onTu(); else if (a === 'tu-dien') tuDien(); else if (a === 'tien-do') tienDo();
    else if (a === 'thi' && c) thiCap(c);
    else if (a === 'on-tap' && g) quiz({ id: `on${c}-${tab}`, ten: 'Ôn tập', ve: '#/', sinh: () => KR.bt.onTap(g) });
    else home();
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-say]');
    if (s) say(s.dataset.say);
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); if (location.hash === g.dataset.go) route(); else location.hash = g.dataset.go; }
  });
  const opt = (id, k) => {
    const b = document.getElementById(id);
    const draw = () => { b.setAttribute('aria-pressed', st[k]); document.body.classList.toggle('norom', !st.rom); };
    b.onclick = () => { st[k] = !st[k]; save(); draw(); };
    draw();
  };
  opt('rom', 'rom'); opt('slow', 'slow');
  window.addEventListener('hashchange', route);
  route();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
