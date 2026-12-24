(function () {
  'use strict';
  const app = document.getElementById('app');
  const KEY = 'tieng-han-v1'; // dùng chung tên miền với app tiếng Trung nên phải có khoá riêng
  let st = { best: {}, rom: true, slow: false, srs: {}, days: {}, xong: {}, mo: {}, tro: {}, mr: {}, giong: '' };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* dữ liệu hỏng thì bắt đầu lại */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* chế độ riêng tư */ } };

  // ---------- Phát âm ----------
  const synth = window.speechSynthesis;
  // Ưu tiên giọng nữ. Trình duyệt không cho biết giới tính nên phải nhận qua tên giọng.
  const NU = /yuna|sun-?hi|heami|sohee|so-?hee|seo-?hyeon|ji-?min|yu-?jin|soon-?bok|sora|suhyun|flo|sandy|shelley|grandma|google|female|x-(ism|kob)|language/i;
  const NAM = /in-?joon|hyunsu|bong-?jin|gook-?min|minsu|eddy|reed|rocko|grandpa|jong|\bmale|x-(koc|kod)/i;
  const giongHan = () => synth ? synth.getVoices().filter(v => /^ko/i.test(v.lang)) : [];
  function koVoice() {
    const ds = giongHan(), d = v => (NAM.test(v.name) ? -4 : 0) + (NU.test(v.name) ? 2 : 0) + (/yuna|sun-?hi|natural|premium|enhanced|google/i.test(v.name) ? 1 : 0);
    return ds.find(v => v.voiceURI === st.giong) || ds.slice().sort((a, b) => d(b) - d(a))[0];
  }
  function say(text) {
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = st.slow ? 0.55 : 0.9;
    const v = koVoice();
    if (v) u.voice = v;
    if (v && !st.giong && NAM.test(v.name)) u.pitch = 1.5; // máy chỉ có giọng nam thì nâng cao độ
    synth.speak(u);
  }
  // Đọc nhiều câu liền nhau, mỗi phần tử là [câu, cao độ]
  function noi(ds) {
    if (!synth) return;
    synth.cancel();
    const v = koVoice();
    ds.forEach(([t, p]) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = 0.9; u.pitch = p; if (v) u.voice = v; synth.speak(u); });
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
  KR.lessons.forEach(b => KR.tuCua(b).forEach(t => { if (!TU.has(t[0])) TU.set(t[0], t); }));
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

  // ---------- Lộ trình ----------
  const SO_CAP = Math.max(...KR.lessons.map(b => b.cap)), CAPS = Array.from({ length: SO_CAP }, (_, i) => i + 1);
  const BAC = c => c === 0 ? 'Nền móng' : c < 3 ? 'Sơ cấp' : c < 5 ? 'Trung cấp' : 'Cao cấp';
  const TEN = c => c ? `TOPIK ${c}` : 'Hangul';
  const MO_TA = ['Bảng chữ, ghép âm và patchim', 'Giao tiếp cơ bản hằng ngày', 'Sinh hoạt, công việc, thủ tục đơn giản', 'Kể chuyện, nêu lý do, truyền đạt lời người khác', 'Tin tức, công việc, các vấn đề xã hội', 'Chủ đề chuyên môn, lập luận, văn viết', 'Văn bản học thuật, sắc thái, viết luận'];
  const baiCap = c => KR.lessons.filter(b => b.cap === c);
  const duoc = id => st.best[id] >= 80;
  // Mỗi cấp là một chuỗi nút: 3 bài, ôn tập, ... rồi thi cuối cấp
  const NUT = [];
  KR.hangul.forEach(h => NUT.push({ id: h.id, cap: 0, ten: h.ten, mota: h.mota, ic: h.items[0].c, href: `#/hangul/${h.id}` }));
  NUT.push({ id: 'hkt', cap: 0, ten: 'Kiểm tra Hangul', mota: '25 câu tổng hợp, đạt 80% để vào TOPIK 1', ic: '✓', href: '#/kt-hangul' });
  CAPS.forEach(c => {
    baiCap(c).forEach((b, i) => {
      NUT.push({ id: b.id, cap: c, bai: b, ten: `Bài ${b.so} · ${b.ten}`, mota: b.mota, ic: b.so, href: `#/bai/${b.id}` });
      if (i % 3 === 2) NUT.push({ id: `r${c}-${i + 1}`, cap: c, on: i + 1, ten: `Ôn tập · Bài 1–${i + 1}`, mota: '40 câu nghe, đọc, ngữ pháp, viết', ic: '↻', href: `#/on-tap/${c}/${i + 1}` });
    });
    NUT.push({ id: `cap${c}:d1`, cap: c, ten: `Thi cuối cấp ${c}`, mota: c < SO_CAP ? `Đạt 80% để lên TOPIK ${c + 1}` : 'Đạt 80% để hoàn thành lộ trình', ic: '★', href: `#/thi/${c}` });
  });
  const nutCap = c => NUT.filter(n => n.cap === c);
  const iNut = id => NUT.findIndex(n => n.id === id);
  // Mở khi đã đạt nút liền trước, hoặc người học tự mở, hoặc đã học một nút phía sau
  const moNut = id => { const i = iNut(id); return i <= 0 || duoc(NUT[i - 1].id) || !!st.mo[id] || duoc(id); };
  const hienTai = () => NUT.find(n => !duoc(n.id) && moNut(n.id)) || NUT[NUT.length - 1];
  const pct = c => { const n = nutCap(c); return Math.round(n.filter(x => duoc(x.id)).length / n.length * 100); };
  const nhan = n => duoc(n.id) ? 'Đã đạt' : !moNut(n.id) ? 'Khoá' : n.bai && Object.keys(st.xong[n.id] || {}).length ? `${Object.keys(st.xong[n.id]).length}/${buocCua(KR.lessons.find(b => b.id === n.id)).length} bước` : 'Chưa học';

  function home(c) {
    const ht = hienTai(), han = denHan().length;
    if (c == null) c = ht.cap;
    app.innerHTML = `
      <div class="road"><h1>Lộ trình của bạn</h1><p>Đang học ${TEN(ht.cap)}: xong ${nutCap(ht.cap).filter(n => duoc(n.id)).length}/${nutCap(ht.cap).length} phần. Học liên tục ${chuoi()} ngày.</p>
        <button class="btn" type="button" data-go="${ht.href}">Học tiếp: ${ht.ten}</button></div>
      <p class="note" id="voice" hidden>Máy của bạn chưa có giọng đọc tiếng Hàn nên có thể không nghe được. Hãy cài giọng tiếng Hàn trong phần cài đặt Chuyển văn bản thành giọng nói của máy.</p>
      ${han ? `<div class="list" style="margin-bottom:12px">${item('#/on-tu', han, 'Từ cần ôn hôm nay', 'Ôn đúng lúc sắp quên để nhớ lâu')}</div>` : ''}
      <div class="tabs">${[0, ...CAPS].map(x => `<button type="button" data-go="#/cap/${x}" aria-pressed="${x === c}">${TEN(x)} <small>${pct(x)}%</small></button>`).join('')}</div>
      <p class="mute" style="margin:0">Bước ${c}, ${BAC(c).toLowerCase()}</p><h2 style="margin-top:0">${TEN(c)}</h2><p>${MO_TA[c]}</p>
      <div class="list">${nutCap(c).map(n => `<a class="item ${moNut(n.id) ? '' : 'khoa'} ${n === ht ? 'dang' : ''}" href="${n.href}"><span class="ic" lang="ko">${duoc(n.id) ? '✓' : moNut(n.id) ? n.ic : '🔒'}</span><span><b>${n.ten}</b><small>${n.mota}</small><small class="${duoc(n.id) ? 'best' : ''}">${nhan(n)}${st.best[n.id] == null ? '' : `, cao nhất ${st.best[n.id]}%`}</small></span></a>`).join('')}</div>
      ${c ? '' : `<h2>Công cụ</h2><div class="list">${item('#/ghep', '가', 'Ghép âm tiết', 'Chọn từng phần, nghe cả khối')}${item('#/viet', 'ㄹ', 'Tập viết', 'Xem thứ tự nét rồi tô theo')}</div>`}`;
    voiceNote();
  }
  const item = (href, ic, ten, mota, id) =>
    `<a class="item" href="${href}"><span class="ic" lang="ko">${ic}</span><span><b>${ten}</b><small>${mota}</small>${id ? bestText(id) : ''}</span></a>`;

  // Cây lộ trình ở thanh bên
  function cay() {
    const ht = hienTai();
    $('cay').innerHTML = `<button class="btn" type="button" data-go="${ht.href}">Học tiếp: ${ht.ten}</button>` + [0, ...CAPS].map(c => `${[0, 1, 3, 5].includes(c) ? `<p class="bac">${BAC(c)}</p>` : ''}
      <details ${c === ht.cap ? 'open' : ''}><summary><b>${TEN(c)}</b><span>${pct(c)}%</span></summary>${nutCap(c).map(n => `<a href="${n.href}" class="${n === ht ? 'dang' : ''}">${duoc(n.id) ? '✓' : moNut(n.id) ? '○' : '🔒'} ${n.ten}</a>`).join('')}</details>`).join('');
  }
  function khoaTrang(id) {
    const i = iNut(id), n = NUT[i], t = NUT[i - 1];
    app.innerHTML = `<a href="#/cap/${n.cap}">← ${TEN(n.cap)}</a><h1>${n.ten}</h1><div class="card"><h3>Phần này đang khoá</h3><p>Hãy hoàn thành "${t.ten}" trước, đạt từ 80% thì phần này tự mở.</p>
      <div class="row"><button class="btn" type="button" data-go="${hienTai().href}">Đến phần đang học</button><button class="btn alt" type="button" id="mo">Tôi đã biết phần trước, mở luôn</button></div></div>`;
    $('mo').onclick = () => { st.mo[id] = 1; save(); route(); };
  }

  // ---------- Hangul ----------
  function hangul(h) {
    app.innerHTML = `
      <a href="#/cap/0">← Hangul</a>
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
    $('quiz').onclick = () => quiz({ id: h.id, ten: h.ten, ve: `#/hangul/${h.id}`, sinh: () => hangulQs(h), tiep: tiepNut(h.id) });
  }

  function hangulQs(h, n) {
    const wrongs = x => shuffle(h.items.filter(y => y !== x && !(x.same && y.same === x.same)));
    const qs = [];
    h.items.forEach(x => {
      const o = wrongs(x).slice(0, 3);
      // ㅇ đứng đầu là âm câm, máy đọc thành "a", nên không ra câu nghe
      if (x.c !== 'ㅇ') qs.push({ de: 'Nghe và chọn chữ đúng', nghe: x.say, dung: x.c, sai: o.map(y => y.c), hien: x.r, giai: x });
      qs.push({ de: 'Chữ này đọc thế nào?', chu: x.c, dung: x.r, sai: o.map(y => y.r), doc: x.say, giai: x });
    });
    return shuffle(qs).slice(0, n || 15).map(q => Object.assign(q, { giai: `${ko(q.giai.c)}: ${mix(q.giai.vi)}` }));
  }

  // ---------- Bài học theo bước ----------
  const tiepNut = id => { const n = NUT[iNut(id) + 1]; return n && { href: n.href, ten: n.ten }; };
  const BUOC = [['tu', 'Từ khoá'], ['nghe', 'Nghe'], ['cau', 'Câu mẫu'], ['np', 'Ngữ pháp'], ['ht', 'Hội thoại'], ['noi', 'Nói'], ['doc', 'Bài đọc'], ['chu', 'Viết chữ'], ['viet', 'Viết câu'], ['kt', 'Kiểm tra']];
  // Bài có phần mở rộng thì thêm hai bước sau bài đọc
  const buocCua = b => b.them.length ? [...BUOC.slice(0, 7), ['mr', 'Từ mở rộng'], ['hd2', 'Nghe đọc thêm'], ...BUOC.slice(7)] : BUOC;
  const THEM = [['them', 'Bài tập thêm'], ['tro', 'Trò chơi'], ['de', 'Đề thi thử']];
  // Bài luyện để qua từng bước: [mẫu câu hỏi, lời dặn]
  const MAU = {
    tu: [[['tuNghia', 8], ['nghiaTu', 7]], 'Nghe và đọc theo từng từ, lật thẻ cho đến khi nhớ, rồi làm bài.'],
    nghe: [[['ngheTu', 4], ['ngheNghia', 4], ['ngheCau', 4], ['ngheXep', 3], ['ngheDoan', 3], ['chinhTa', 2]], 'Nghe từng câu 2 đến 3 lần khi chưa nhìn nghĩa. Bấm Đọc chậm ở đầu trang nếu nghe chưa kịp.'],
    cau: [[['dich', 5], ['xep', 5], ['dienTu', 5]], 'Nghe câu mẫu, đọc theo thành tiếng, chú ý thứ tự từ.'],
    np: [[['dien', 7], ['troTu', 5], ['dienTu', 3]], 'Đọc kỹ cách dùng, bấm vào ví dụ để nghe, rồi làm bài.'],
    ht: [[['dapLai', 6], ['ngheDoan', 4]], 'Nghe cả đoạn, đóng vai từng người, rồi làm bài phản xạ.'],
    noi: [[['noiTu', 5], ['noi', 5], ['noiDich', 5]], 'Nói thành tiếng từng câu. Máy có hỗ trợ thì sẽ chấm phát âm, không thì bạn tự so với mẫu.'],
    doc: [[['docHieu', 12]], 'Đọc hết bài một lượt không nhìn nghĩa, sau đó mới mở nghĩa để kiểm tra.'],
    hd2: [[['docHieu', 7], ['ngheDoan', 5], ['dapLai', 3]], 'Nghe hội thoại, đọc bài đọc, đoán nghĩa trước rồi mới mở nghĩa để kiểm tra.'],
    viet: [[['ghepChu', 4], ['goTu', 5], ['xep', 4], ['goCau', 5]], 'Gõ từ và câu bằng chữ Hàn. Có bàn phím ngay trên màn hình.']
  };
  // Hai bước mở rộng thêm sau: bài đã đạt từ trước vẫn hiện là chưa làm
  const xongBuoc = (id, k) => duoc(id) && k !== 'mr' && k !== 'hd2' || !!(st.xong[id] || {})[k];
  const ghiBuoc = (id, k) => { (st.xong[id] = st.xong[id] || {})[k] = 1; save(); };
  function lesson(b, tab) {
    if (!moNut(b.id)) return khoaTrang(b.id);
    const BUOC = buocCua(b), goc = `#/bai/${b.id}`, moB = i => i === 0 || xongBuoc(b.id, BUOC[i - 1][0]) || xongBuoc(b.id, BUOC[i][0]) || st.mo[b.id + ':buoc'];
    if (!BUOC.concat(THEM).some(t => t[0] === tab)) { const j = BUOC.findIndex(t => !xongBuoc(b.id, t[0])); tab = BUOC[j < 0 ? 0 : j][0]; }
    const i = BUOC.findIndex(t => t[0] === tab);
    app.innerHTML = `<a href="#/cap/${b.cap}">← TOPIK ${b.cap}</a><h1>Bài ${b.so}. ${b.ten}</h1><p class="mute">${b.mota}</p>
      <div class="buoc">${BUOC.map((t, j) => `<button type="button" data-go="${goc}/${t[0]}" aria-pressed="${t[0] === tab}" class="${xongBuoc(b.id, t[0]) ? 'ok' : ''}"><i>${xongBuoc(b.id, t[0]) ? '✓' : moB(j) ? j + 1 : '🔒'}</i>${t[1]}</button>`).join('')}</div>
      <div class="tabs">${THEM.map(t => `<button type="button" data-go="${goc}/${t[0]}" aria-pressed="${t[0] === tab}">${t[1]}</button>`).join('')}</div><div id="muc"></div>`;
    const nutOn = app.querySelector('.buoc [aria-pressed=true]');
    if (nutOn) nutOn.parentNode.scrollLeft = nutOn.offsetLeft - 60;
    const m = $('muc');
    if (tab === 'them') return baiTap([b], m, `${goc}/them`, b.id);
    if (tab === 'tro') return troBai(b, m);
    if (tab === 'de') return deThi(b, m, goc);
    if (!moB(i)) {
      m.innerHTML = `<div class="card"><h3>Bước này đang khoá</h3><p>Hãy xong bước "${BUOC[i - 1][1]}" trước để học chắc.</p><div class="row"><button class="btn" type="button" data-go="${goc}">Đến bước đang học</button><button class="btn alt" type="button" id="mo">Mở tất cả các bước</button></div></div>`;
      $('mo').onclick = () => { st.mo[b.id + ':buoc'] = 1; save(); route(); };
      return;
    }
    const sau = BUOC[i + 1], lam = MAU[tab];
    m.innerHTML = `<h2>Bước ${i + 1}. ${BUOC[i][1]}</h2>${lam ? `<p class="mute">${lam[1]}</p>` : ''}<div id="nd"></div>${lam ? `<div class="card"><h3>Bài luyện của bước này</h3><p>${lam[0].reduce((a, x) => a + x[1], 0)} câu, đúng từ 80% là qua bước.</p>${bestText(`${b.id}/${tab}`)}<button class="btn" type="button" id="lam">Làm bài</button></div>` : ''}`;
    if (lam) $('lam').onclick = () => quiz({ id: `${b.id}/${tab}`, ten: `Bài ${b.so}, ${BUOC[i][1]}`, ve: `${goc}/${tab}`, sinh: () => KR.bt.tron([tab === 'hd2' ? KR.moRong(b) : b], lam[0]), dat: () => ghiBuoc(b.id, tab), tiep: { href: `${goc}/${sau[0]}`, ten: `Bước ${i + 2}, ${sau[1]}` } });
    const nd = $('nd');
    if (tab === 'tu') {
      nd.innerHTML = `<div class="card">${b.tu.map(t => line(...t)).join('')}</div><h3>Thẻ từ</h3><div id="the2"><button class="btn alt" type="button" id="mt">Lật thẻ ${b.tu.length} từ</button></div><br>`;
      $('mt').onclick = () => cards($('the2'), b.tu.map(t => t[0]));
    } else if (tab === 'nghe') {
      nd.innerHTML = `<div class="card hidevi" id="dlg">${b.cau.concat(b.np.map(n => n.vd[0])).map(c => line(...c)).join('')}</div><div class="row"><button class="btn alt" type="button" id="vi">Ẩn/hiện nghĩa</button></div>`;
      $('vi').onclick = () => $('dlg').classList.toggle('hidevi');
    } else if (tab === 'cau') nd.innerHTML = `<div class="card">${b.cau.concat(b.np.flatMap(n => n.vd.slice(1))).map(c => line(...c)).join('')}</div>`;
    else if (tab === 'np') nd.innerHTML = b.np.map(n => `<div class="card"><h3>${mix(n.ten)}</h3><p>${mix(n.giai)}</p>${n.vd.map(v => line(...v)).join('')}</div>`).join('');
    else if (tab === 'ht') dialog(b.ht, nd);
    else if (tab === 'mr') moRong(b, nd, goc);
    else if (tab === 'hd2') {
      nd.innerHTML = `<h3>Hội thoại 2</h3><div id="h2"></div><h3>Bài đọc 2: ${mix(b.doc2.ten)}</h3><div class="row"><button class="btn alt" type="button" id="all2">Nghe cả bài</button><button class="btn alt" type="button" id="vi2">Ẩn/hiện nghĩa</button></div>
        <div class="card hidevi" id="dlg2">${b.doc2.doan.map(c => line(...c)).join('')}</div>`;
      dialog(b.ht2, $('h2'));
      $('all2').onclick = () => say(b.doc2.doan.map(c => c[0]).join(' '));
      $('vi2').onclick = () => $('dlg2').classList.toggle('hidevi');
    }
    else if (tab === 'doc') {
      nd.innerHTML = `<h3>${mix(b.doc.ten)}</h3><div class="row"><button class="btn alt" type="button" id="all">Nghe cả bài</button><button class="btn alt" type="button" id="vi">Ẩn/hiện nghĩa</button></div>
        <div class="card hidevi" id="dlg">${b.doc.doan.map(c => line(...c)).join('')}</div>`;
      $('all').onclick = () => say(b.doc.doan.map(c => c[0]).join(' '));
      $('vi').onclick = () => $('dlg').classList.toggle('hidevi');
    } else if (tab === 'chu') {
      writeWords(nd, b);
      m.insertAdjacentHTML('beforeend', '<div class="card"><p>Nên viết ít nhất 5 từ, mỗi từ đủ 3 lượt.</p><button class="btn" type="button" id="xg">Tôi đã viết xong</button></div>');
      $('xg').onclick = () => { ghiBuoc(b.id, 'chu'); location.hash = `${goc}/viet`; };
    } else if (tab === 'kt') {
      nd.innerHTML = `<div class="card"><p>25 câu nghe, đọc, ngữ pháp và viết. Đạt 80% là xong bài và mở phần tiếp theo. Làm xong mới biết đúng sai.</p>${bestText(b.id)}<button class="btn" type="button" id="kt">Bắt đầu kiểm tra</button></div>`;
      $('kt').onclick = () => quiz({ id: b.id, ten: `Kiểm tra bài ${b.so}`, ve: `${goc}/kt`, thi: true, sinh: () => KR.bt.chinh(b), dat: () => ghiBuoc(b.id, 'kt'), tiep: tiepNut(b.id) });
    }
  }

  // Từ mở rộng chia nhóm nhỏ, mỗi nhóm có thẻ và bài luyện riêng; đạt đủ các nhóm là xong bước
  function moRong(b, m, goc) {
    const xong = j => !!(st.mr[b.id] || {})[j], dau = b.them.findIndex((g, j) => !xong(j));
    m.innerHTML = `<p class="mute">Mỗi lần chỉ học một nhóm. Đọc theo từng từ, lật thẻ, rồi làm bài. Đạt 80% cả ${b.them.length} nhóm là qua bước.</p>
      ${b.them.map((g, j) => `<details class="card" ${j === Math.max(dau, 0) ? 'open' : ''}><summary><b>Nhóm ${j + 1}. ${g.ten}</b> <small>${g.tu.length} từ${xong(j) ? ', đã đạt ✓' : ''}</small></summary>
        ${g.tu.map(t => line(...t)).join('')}<div id="mt${j}"><div class="row"><button class="btn alt" type="button" data-the="${j}">Lật thẻ</button><button class="btn" type="button" data-lam="${j}">Làm bài 15 câu</button></div></div>${bestText(`${b.id}/mr${j}`)}</details>`).join('')}
      ${dau < 0 ? `<button class="btn" type="button" data-go="${goc}/hd2">Bước tiếp, Nghe đọc thêm</button>` : ''}`;
    m.querySelectorAll('[data-the]').forEach(x => { x.onclick = () => cards($(`mt${x.dataset.the}`), b.them[x.dataset.the].tu.map(t => t[0])); });
    m.querySelectorAll('[data-lam]').forEach(x => {
      const j = +x.dataset.lam;
      x.onclick = () => quiz({
        id: `${b.id}/mr${j}`, ten: `Bài ${b.so}, ${b.them[j].ten}`, ve: `${goc}/mr`,
        sinh: () => KR.bt.tron([Object.assign(KR.moRong(b, b.them[j].tu), { ht: { cau: [] }, doc: { doan: [], hoi: [] } })], [['tuNghia', 5], ['nghiaTu', 4], ['ngheTu', 3], ['goTu', 3]]),
        dat: () => { const r = st.mr[b.id] = st.mr[b.id] || {}; r[j] = 1; save(); if (b.them.every((g, i) => r[i])) ghiBuoc(b.id, 'mr'); },
        tiep: j + 1 < b.them.length ? { href: `${goc}/mr`, ten: `Nhóm ${j + 2}` } : { href: `${goc}/hd2`, ten: 'Nghe đọc thêm' }
      });
    });
  }

  // Trò chơi của bài: chọn chơi với tất cả hoặc từng nhóm từ
  function troBai(b, m) {
    if (!b.them.length) return KR.troChoi(m, b.tu, b.id, API);
    const ds = [['', 'Tất cả', KR.tuCua(b)], [':k', 'Từ khoá', b.tu], ...b.them.map((g, j) => [`:n${j}`, g.ten, g.tu])];
    m.innerHTML = `<div class="tabs" id="nh">${ds.map((d, j) => `<button type="button" data-n="${j}" aria-pressed="${!j}">${d[1]}</button>`).join('')}</div><div id="tr"></div>`;
    const ve = j => {
      [...$('nh').children].forEach((k, i) => k.setAttribute('aria-pressed', i === j));
      $('tr').remove(); // ván đang chơi tự dừng khi khung cũ bị gỡ
      m.insertAdjacentHTML('beforeend', '<div id="tr"></div>');
      KR.troChoi($('tr'), ds[j][2], b.id + ds[j][0], API);
    };
    $('nh').onclick = e => { const x = e.target.closest('button'); if (x) ve(+x.dataset.n); };
    ve(0);
  }

  function dialog(ht, m) {
    const vai = [...new Set(ht.cau.map(c => c[0]))];
    m.innerHTML = `<p>${mix(ht.canh)}</p>
      <div class="row"><button class="btn alt" type="button" id="all">Nghe cả đoạn</button><button class="btn alt" type="button" id="vi">Ẩn/hiện nghĩa</button></div>
      <p class="mute">Đóng vai: chọn một người, lời của người đó sẽ bị che. Nhìn nghĩa, tự nói ra, rồi bấm để kiểm tra.</p>
      <div class="tabs" id="vai"><button type="button" data-v="" aria-pressed="true">Không che</button>${vai.map(v => `<button type="button" data-v="${v}" aria-pressed="false">Tôi là ${ko(v)}</button>`).join('')}</div>
      <div class="card dlg" id="dlg">${ht.cau.map(c => `<div data-ai="${c[0]}"><div class="who">${ko(c[0])}</div>${line(c[1], c[2], c[3])}</div>`).join('')}</div>`;
    $('all').onclick = () => say(ht.cau.map(c => c[1]).join(' '));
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
  const API = { say, mix, shuffle, cham, dem, diem: k => st.tro[k], luu: (k, d) => { st.tro[k] = d; save(); } };
  const nutBt = (k, ten, id) => `<button class="item" type="button" data-k="${k}"><span><b>${ten}</b>${bestText(id)}</span></button>`;
  function baiTap(bs, m, ve, ma) {
    const L = KR.bt.LOAI, ks = Object.keys(L);
    m.innerHTML = `<p>Mỗi phần 30 câu. Phần nào bài này chưa đủ câu thì có thêm câu của các bài trước để ôn lại.</p>
      ${['Nghe', 'Nói', 'Đọc', 'Viết', 'Từ vựng', 'Ngữ pháp'].map(g => `<h2>${g}</h2><div class="list">${ks.filter(k => L[k][1] === g).map(k => nutBt(k, L[k][0], `${ma}:${k}`)).join('')}</div>`).join('')}`;
    m.onclick = e => {
      const x = e.target.closest('[data-k]');
      if (x) quiz({ id: `${ma}:${x.dataset.k}`, ten: L[x.dataset.k][0], ve, sinh: () => KR.bt.luyen(x.dataset.k, bs) });
    };
  }
  function deThi(b, m, goc) {
    m.innerHTML = `<p>10 đề cố định, mỗi đề 22 câu. Làm xong mới biết đúng sai.</p><div class="list de">${Array.from({ length: 10 }, (_, i) => nutBt(`d${i + 1}`, `Đề ${i + 1}`, `${b.id}:d${i + 1}`)).join('')}</div>`;
    m.onclick = e => {
      const x = e.target.closest('[data-k]');
      if (x) quiz({ id: `${b.id}:${x.dataset.k}`, ten: `Đề ${x.dataset.k.slice(1)}`, ve: `${goc}/de`, thi: true, sinh: () => KR.bt.de(`${b.id}:${x.dataset.k}`, [b]) });
    };
  }

  // Luyện kỹ năng và trò chơi theo cả cấp, chỉ lấy bài đã mở
  function luyen(kieu) {
    const mo = KR.lessons.filter(b => moNut(b.id)), ds = mo.length ? mo : KR.lessons.slice(0, 1), caps = [...new Set(ds.map(b => b.cap))];
    const chon = st.luyen && ds.some(b => b.id === st.luyen) || caps.includes(+st.luyen) ? st.luyen : ds[ds.length - 1].id;
    app.innerHTML = `<a href="#/">← Lộ trình</a><h1>${kieu === 'tro' ? 'Trò chơi' : 'Luyện 4 kỹ năng'}</h1>
      <label>Luyện từ của <select class="o" id="pv">${caps.map(c => `<optgroup label="TOPIK ${c}"><option value="${c}">Tất cả bài đã mở, TOPIK ${c}</option>${ds.filter(b => b.cap === c).map(b => `<option value="${b.id}">Bài ${b.so}. ${b.ten}</option>`).join('')}</optgroup>`).join('')}</select></label><div id="muc"></div>`;
    $('pv').value = chon;
    const ve = () => {
      const v = $('pv').value, bs = +v ? ds.filter(b => b.cap === +v) : ds.filter(b => b.id === v), m = $('muc');
      if (kieu === 'tro') KR.troChoi(m, bs.flatMap(KR.tuCua), +v ? `cap${v}` : v, API); else baiTap(bs, m, '#/luyen', +v ? `cap${v}` : v);
    };
    $('pv').onchange = () => { st.luyen = $('pv').value; save(); ve(); };
    ve();
  }

  function thiCap(c) {
    if (!moNut(`cap${c}:d1`)) return khoaTrang(`cap${c}:d1`);
    app.innerHTML = `<a href="#/cap/${c}">← TOPIK ${c}</a><h1>Thi cuối cấp ${c}</h1><p>Mỗi đề 46 câu lấy từ 12 bài, làm xong mới biết đúng sai. Đề 1 đạt 80% là lên cấp. Các đề còn lại để luyện thêm.</p>
      <div class="list">${[1, 2, 3, 4, 5].map(i => nutBt(i, `Đề ${i}`, `cap${c}:d${i}`)).join('')}</div>`;
    app.querySelectorAll('[data-k]').forEach(x => {
      const ma = `cap${c}:d${x.dataset.k}`;
      x.onclick = () => quiz({ id: ma, ten: `Thi cuối cấp ${c}`, ve: `#/thi/${c}`, thi: true, sinh: () => KR.bt.de(ma, baiCap(c), true), tiep: x.dataset.k === '1' ? tiepNut(ma) : null });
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
    app.innerHTML = `<a href="#/">← Lộ trình</a><h1>Từ cần ôn hôm nay</h1><div id="muc"></div>`;
    if (w.length) cards($('muc'), w.slice(0, 30));
    else $('muc').innerHTML = '<p>Chưa có từ nào đến hạn. Từ bạn đã học qua thẻ từ và bài tập sẽ tự quay lại đây sau 1, 3, 7, 14, 30 rồi 60 ngày.</p>';
  }

  // ---------- Tra từ ----------
  function tuDien() {
    app.innerHTML = `<a href="#/">← Lộ trình</a><h1>Tra từ</h1><input class="o" id="tim" type="search" placeholder="Gõ tiếng Hàn, phiên âm hoặc tiếng Việt" aria-label="Tìm từ"><div class="card" id="ds"></div>`;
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
    app.innerHTML = `<a href="#/">← Lộ trình</a><h1>Tiến độ</h1>
      <div class="card"><p>Học liên tục: <b>${chuoi()} ngày</b></p><p>Câu và thẻ đã làm: <b>${cau}</b></p><p>Từ đã gặp: <b>${w.length}/${TU.size}</b> <a href="#/tu-dien">Tra từ</a></p><p style="margin:0">Từ đã nhớ chắc (ôn đúng từ 4 lần): <b>${w.filter(x => x[0] >= 4).length}</b></p></div>
      <h2>7 ngày qua</h2><div class="card">${tuan.map(d => `<div class="ngay"><span>${d.slice(8)}/${d.slice(5, 7)}</span><div class="bar"><i style="width:${(st.days[d] || 0) / max * 100}%"></i></div><b>${st.days[d] || 0}</b></div>`).join('')}</div>
      <h2>Giọng đọc tiếng Hàn</h2>${giongHan().length ? `<label>Chọn giọng <select class="o" id="gg"><option value="">Tự chọn giọng nữ</option>${giongHan().map(v => `<option value="${attr(v.voiceURI)}">${attr(v.name)}</option>`).join('')}</select></label><button class="btn alt" type="button" id="thu">Nghe thử</button>` : '<p>Máy chưa báo có giọng tiếng Hàn nào. Khi có, danh sách giọng sẽ hiện ở đây.</p>'}
      <h2>Chuyển sang máy khác</h2><p>Ở máy cũ, bấm Tạo mã rồi chép mã. Ở máy mới, dán mã vào ô rồi bấm Nhập mã. Tiến độ trên máy mới sẽ bị thay bằng tiến độ trong mã.</p>
      <textarea class="o" id="ma" rows="4" aria-label="Mã tiến độ"></textarea>
      <div class="row"><button class="btn" type="button" id="tao">Tạo mã</button><button class="btn alt" type="button" id="nhap">Nhập mã</button></div><p id="bao" aria-live="polite"></p>`;
    if ($('gg')) { $('gg').value = st.giong; $('gg').onchange = () => { st.giong = $('gg').value; save(); say('안녕하세요? 반갑습니다.'); }; $('thu').onclick = () => say('안녕하세요? 반갑습니다.'); }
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
        const la1 = v => v === 1;
        st.mo = laDt(d.mo) ? loc(d.mo, la1) : {}; st.tro = laDt(d.tro) ? loc(d.tro, so) : {};
        st.xong = laDt(d.xong) ? Object.fromEntries(Object.entries(loc(d.xong, laDt)).map(([k, v]) => [k, loc(v, la1)])) : {};
        st.mr = laDt(d.mr) ? Object.fromEntries(Object.entries(loc(d.mr, laDt)).map(([k, v]) => [k, loc(v, la1)])) : {};
        save(); cay(); tienDo(); $('bao').textContent = 'Đã nhập tiến độ.';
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
        ${q.phu ? `<p class="mute" style="text-align:center">${mix(q.phu)}</p>` : ''}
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
      // Tự chấm khi trình duyệt không nhận giọng nói hoặc micro không dùng được
      const tuCham = loi => {
        body.innerHTML = `<p style="text-align:center">${loi || ''} Nói thành tiếng, rồi bấm xem mẫu để tự so.</p><div class="row" style="justify-content:center"><button class="btn" type="button" id="mau">Tôi nói xong, xem mẫu</button></div>`;
        $('mau').onclick = () => {
          say(q.noi);
          body.innerHTML = `<p style="text-align:center">${q.giai}</p><div class="row" style="justify-content:center"><button class="btn alt" type="button" id="k0">Chưa đúng</button><button class="btn alt" type="button" data-say="${attr(q.noi)}">Nghe mẫu</button><button class="btn" type="button" id="k1">Tôi nói đúng</button></div>`;
          const tra = ok => { body.querySelectorAll('button').forEach(x => { x.disabled = true; }); result(q, ok); };
          $('k0').onclick = () => tra(false);
          $('k1').onclick = () => tra(true);
        };
      };
      if (!SR) return tuCham();
      body.innerHTML = '<div class="row" style="justify-content:center"><button class="btn" type="button" id="mic">Bấm để nói</button><button class="btn alt" type="button" id="bo">Tự chấm</button></div><p id="nd" style="text-align:center" aria-live="polite"></p>';
      $('bo').onclick = () => { dung(); tuCham(); };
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
        tn.onerror = e => { dung(); if (/not-allowed|service|network|audio/.test(e.error)) tuCham('Không dùng được micro.'); else $('nd').textContent = 'Chưa nghe rõ, bấm để nói lại.'; };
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
      const pc = Math.round(right / qs.length * 100);
      if (!lamLai) { st.best[p.id] = Math.max(st.best[p.id] || 0, pc); save(); if (pc >= 80 && p.dat) p.dat(); cay(); }
      const len = !lamLai && pc >= 80 && p.tiep;
      app.innerHTML = `<h1>Đúng ${right}/${qs.length} câu (${pc}%)</h1>
        <p>${lamLai ? 'Đây là lượt làm lại câu sai nên không tính vào điểm cao nhất.' : pc >= 80 ? 'Bạn đã đạt phần này.' : 'Cần từ 80% để đạt. Xem lại câu sai rồi làm lại nhé.'}</p>
        ${len ? `<div class="row"><button class="btn" type="button" data-go="${len.href}">Học tiếp: ${len.ten}</button></div>` : ''}
        <div class="row">${saiDs.length ? '<button class="btn alt" type="button" id="lai">Làm lại câu sai</button>' : ''}<button class="btn alt" type="button" id="again">Làm lại từ đầu</button>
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
    app.innerHTML = `<a href="#/">← Lộ trình</a><h1>Ghép âm tiết</h1>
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
    app.innerHTML = `<a href="#/">← Lộ trình</a><h1>Tập viết</h1>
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
    const c = CAPS.includes(+id) ? +id : 0, on = c && NUT.find(n => n.id === `r${c}-${tab}`);
    document.body.classList.remove('mocay');
    document.querySelectorAll('.nav a').forEach(x => x.toggleAttribute('aria-current', x.getAttribute('href') === `#/${['luyen', 'tro-choi', 'on-tu', 'topik', 'tien-do'].includes(a) ? a : ''}`));
    const dang = document.querySelector('.nav [aria-current]');
    if (dang) dang.parentNode.scrollLeft = dang.offsetLeft - 60;
    cay();
    if (h) { if (moNut(h.id)) hangul(h); else khoaTrang(h.id); } else if (b) lesson(b, tab); else if (a === 'ghep') builder(); else if (a === 'viet') write(id);
    else if (a === 'on-tu') onTu(); else if (a === 'tu-dien') tuDien(); else if (a === 'tien-do') tienDo();
    else if (a === 'luyen') luyen(); else if (a === 'tro-choi') luyen('tro');
    else if (a === 'topik' && KR.topik) KR.topik.trang(id, tab);
    else if (a === 'cap' && (c || id === '0')) home(c);
    else if (a === 'thi' && c) thiCap(c);
    else if (a === 'kt-hangul') { if (moNut('hkt')) quiz({ id: 'hkt', ten: 'Hangul', ve: '#/cap/0', thi: true, sinh: () => shuffle(KR.hangul.flatMap(x => hangulQs(x, 5))), tiep: tiepNut('hkt') }); else khoaTrang('hkt'); }
    else if (on) { if (moNut(on.id)) quiz({ id: on.id, ten: `TOPIK ${c}`, ve: `#/cap/${c}`, thi: true, sinh: () => KR.bt.onTap(baiCap(c).slice(0, on.on)), tiep: tiepNut(on.id) }); else khoaTrang(on.id); }
    else home();
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-say]');
    if (s) say(s.dataset.say);
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); if (location.hash === g.dataset.go) route(); else location.hash = g.dataset.go; }
  });
  $('mo-cay').onclick = () => document.body.classList.toggle('mocay');
  $('man').onclick = () => document.body.classList.remove('mocay');
  Object.assign(KR, { app: { el: app, $, st, save, say, noi, stop: () => synth && synth.cancel(), mix, ko, attr, dem, item, route } });
  const opt = (id, k) => {
    const b = document.getElementById(id);
    const draw = () => { b.setAttribute('aria-pressed', st[k]); document.body.classList.toggle('norom', !st.rom); };
    b.onclick = () => { st[k] = !st[k]; save(); draw(); };
    draw();
  };
  opt('rom', 'rom'); opt('slow', 'slow');
  window.addEventListener('hashchange', route);
  document.addEventListener('DOMContentLoaded', route); // chờ các file nạp sau (thi TOPIK)
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
