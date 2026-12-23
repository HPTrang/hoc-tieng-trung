(function () {
  'use strict';
  const app = document.getElementById('app');
  const KEY = 'tieng-han-v1'; // dùng chung tên miền với app tiếng Trung nên phải có khoá riêng
  let st = { best: {}, rom: true, slow: false };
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
  const shuffle = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const ko = s => `<span lang="ko">${s}</span>`;
  // Bọc phần chữ Hàn trong câu lẫn tiếng Việt để dùng đúng phông chữ
  const mix = s => s.replace(/[\u3131-\u318e\uac00-\ud7a3]+/g, ko);
  const line = (k, r, vi, hv) =>
    `<button class="say" type="button" data-say="${attr(k)}">${ko(k)}<span class="r">${r}</span>` +
    `${hv ? `<span class="hv">Hán Việt: ${mix(hv)}</span>` : ''}<span class="vi">${vi}</span></button>`;
  const bestText = id => st.best[id] == null ? '' : `<small class="best">Điểm cao nhất: ${st.best[id]}%</small>`;

  // ---------- Trang chủ ----------
  function home() {
    const parts = KR.hangul.concat(KR.lessons);
    const done = parts.filter(p => st.best[p.id] >= 80).length;
    app.innerHTML = `
      <h1>Học tiếng Hàn từ số 0</h1>
      <p class="mute">Đã đạt ${done}/${parts.length} phần. Làm bài tập đúng từ 80% là đạt.</p>
      <div class="bar"><i style="width:${done / parts.length * 100}%"></i></div>
      <p class="note" id="voice" hidden>Máy của bạn chưa có giọng đọc tiếng Hàn nên có thể không nghe được. Hãy cài giọng tiếng Hàn trong phần cài đặt Chuyển văn bản thành giọng nói của máy.</p>
      <h2>1. Bảng chữ Hangul</h2>
      <div class="list">${KR.hangul.map(h => item(`#/hangul/${h.id}`, h.items[0].c, h.ten, h.mota, h.id)).join('')}</div>
      <h2>2. Luyện chữ</h2>
      <div class="list">
        ${item('#/ghep', '가', 'Ghép âm tiết', 'Chọn từng phần, nghe cả khối')}
        ${item('#/viet', 'ㄹ', 'Tập viết', 'Xem thứ tự nét rồi tô theo')}
      </div>
      <h2>3. Bài giao tiếp</h2>
      <div class="list">${KR.lessons.map(b => item(`#/bai/${b.id}`, b.so, `${b.ten} ${ko(b.han)}`, b.mota, b.id)).join('')}</div>`;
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
    document.getElementById('quiz').onclick = () => quiz(h, hangulQs(h));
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
  const TABS = [['tu', 'Từ vựng'], ['np', 'Ngữ pháp'], ['ht', 'Hội thoại'], ['bt', 'Bài tập']];
  function lesson(b, tab) {
    let body = '';
    if (tab === 'np') {
      body = b.np.map(n => `<div class="card"><h3>${mix(n.ten)}</h3><p>${mix(n.giai)}</p>${n.vd.map(v => line(...v)).join('')}</div>`).join('');
    } else if (tab === 'ht') {
      body = `<p>${mix(b.ht.canh)}</p>
        <div class="row"><button class="btn" type="button" id="all">Nghe cả đoạn</button><button class="btn alt" type="button" id="vi">Ẩn/hiện nghĩa</button></div>
        <div class="card dlg" id="dlg">${b.ht.cau.map(c => `<div class="who">${ko(c[0])}</div>${line(c[1], c[2], c[3])}`).join('')}</div>`;
    } else if (tab === 'bt') {
      quiz(b, lessonQs(b));
      return;
    } else {
      tab = 'tu';
      body = `<p class="mute">Bấm vào từ để nghe, rồi đọc theo.</p><div class="card">${b.tu.map(t => line(t[0], t[1], t[2], t[3])).join('')}</div>`;
    }
    app.innerHTML = `<a href="#/">← Trang chủ</a><h1>Bài ${b.so}. ${b.ten}</h1>
      <div class="tabs">${TABS.map(t => `<button type="button" data-go="#/bai/${b.id}/${t[0]}" aria-pressed="${t[0] === tab}">${t[1]}</button>`).join('')}</div>${body}`;
    if (tab === 'ht') {
      document.getElementById('all').onclick = () => say(b.ht.cau.map(c => c[1]).join(' '));
      document.getElementById('vi').onclick = () => document.getElementById('dlg').classList.toggle('hidevi');
    }
  }

  function lessonQs(b) {
    const wrongs = t => shuffle(b.tu.filter(u => u !== t && !(t[4] && u[4] === t[4]))).slice(0, 3);
    const g = t => `${ko(t[0])} (${t[1]}): ${t[2]}`;
    const tu = shuffle(b.tu).slice(0, 9).map((t, i) => {
      const o = wrongs(t);
      if (i % 3 === 0) return { de: 'Từ này nghĩa là gì?', chu: t[0], dung: t[2], sai: o.map(u => u[2]), doc: t[0], giai: g(t) };
      if (i % 3 === 1) return { de: 'Nghe và chọn từ đúng', nghe: t[0], dung: t[0], sai: o.map(u => u[0]), hien: t[1], giai: g(t) };
      return { de: 'Chọn từ tiếng Hàn', cau: t[2], dung: t[0], sai: o.map(u => u[0]), doc: t[0], giai: g(t) };
    });
    const dien = shuffle(b.dien).slice(0, 4).map(d => ({ de: 'Điền vào chỗ trống', cau: d[0], dung: d[1], sai: d[2], doc: d[1], giai: mix(d[3]) }));
    const xep = shuffle(b.cau).slice(0, 3).map(c => ({ de: 'Sắp xếp thành câu', cau: c[2], xep: c[0].split(' '), doc: c[0], giai: `${ko(c[0])} (${c[1]})` }));
    return tu.concat(dien, xep);
  }

  // ---------- Bộ máy bài tập ----------
  function quiz(part, qs) {
    let i = 0, right = 0;
    const back = part.so ? `#/bai/${part.id}/tu` : `#/hangul/${part.id}`;
    const again = () => quiz(part, part.so ? lessonQs(part) : hangulQs(part));

    function next() {
      if (i >= qs.length) return end();
      const q = qs[i];
      app.innerHTML = `<a href="${back}" data-go="${back}">← ${part.ten}</a>
        <p class="mute" style="margin-top:12px">Câu ${i + 1}/${qs.length}. ${q.de}</p>
        <div class="bar"><i style="width:${i / qs.length * 100}%"></i></div>
        ${q.chu ? `<div class="q huge">${ko(q.chu)}</div>` : ''}
        ${q.cau ? `<div class="q">${mix(q.cau)}</div>` : ''}
        ${q.nghe ? `<div class="row" style="justify-content:center"><button class="btn" type="button" data-say="${attr(q.nghe)}">Nghe lại</button>
          <button class="btn alt" type="button" id="hint">Không nghe được? Hiện phiên âm</button></div>` : ''}
        <div id="body"></div><div class="fb" id="fb" aria-live="polite"></div>`;
      const body = document.getElementById('body');
      if (q.nghe) {
        say(q.nghe);
        document.getElementById('hint').onclick = e => { e.target.textContent = q.hien; };
      }
      if (q.xep) order(q, body); else choose(q, body);
    }

    function choose(q, body) {
      body.className = 'answers';
      shuffle([q.dung].concat(q.sai)).forEach(a => {
        const bt = document.createElement('button');
        bt.type = 'button';
        bt.innerHTML = mix(a);
        bt.dataset.a = a;
        bt.onclick = () => {
          [...body.children].forEach(x => { x.disabled = true; if (x.dataset.a === q.dung) x.classList.add('right'); });
          if (a !== q.dung) bt.classList.add('wrong');
          result(q, a === q.dung);
        };
        body.append(bt);
      });
    }

    function order(q, body) {
      body.innerHTML = '<div class="slot" aria-label="Câu của bạn"></div><div class="row" id="pool"></div><button class="btn" type="button" id="check" disabled>Kiểm tra</button>';
      const slot = body.querySelector('.slot'), pool = body.querySelector('#pool'), check = body.querySelector('#check');
      let mixd = shuffle(q.xep);
      for (let n = 0; n < 9 && mixd.join(' ') === q.xep.join(' '); n++) mixd = shuffle(q.xep);
      mixd.forEach(w => {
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

    function result(q, ok) {
      if (ok) right++;
      if (q.doc) say(q.doc);
      const fb = document.getElementById('fb');
      fb.innerHTML = `<div class="card"><p class="${ok ? 'ok' : 'no'}">${ok ? 'Đúng' : 'Chưa đúng'}</p><p>${q.giai}</p>
        <button class="btn" type="button">${i + 1 < qs.length ? 'Câu tiếp' : 'Xem kết quả'}</button></div>`;
      const n = fb.querySelector('button');
      n.onclick = () => { i++; next(); };
      n.focus();
    }

    function end() {
      const pc = Math.round(right / qs.length * 100);
      st.best[part.id] = Math.max(st.best[part.id] || 0, pc);
      save();
      app.innerHTML = `<h1>Đúng ${right}/${qs.length} câu (${pc}%)</h1>
        <p>${pc >= 80 ? 'Bạn đã đạt phần này, có thể học phần tiếp theo.' : 'Cần từ 80% để đạt. Xem lại bài rồi làm lại nhé.'}</p>
        <div class="row"><button class="btn" type="button" id="again">Làm lại</button>
        <button class="btn alt" type="button" data-go="${back}">Xem lại bài</button><button class="btn alt" type="button" data-go="#/">Trang chủ</button></div>`;
      document.getElementById('again').onclick = again;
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
    const pad = document.getElementById('pad'), svg = pad.querySelector('svg'), cv = pad.querySelector('canvas'), cx = cv.getContext('2d');
    const size = () => {
      const w = pad.clientWidth, dpr = window.devicePixelRatio || 1;
      cv.width = cv.height = w * dpr;
      cx.scale(dpr, dpr); cx.lineWidth = w * 0.07; cx.lineCap = cx.lineJoin = 'round';
      cx.strokeStyle = getComputedStyle(document.body).color;
    };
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
    let on = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = e => { on = true; cv.setPointerCapture(e.pointerId); cx.beginPath(); cx.moveTo(...pos(e)); cx.lineTo(...pos(e)); cx.stroke(); };
    cv.onpointermove = e => { if (on) { cx.lineTo(...pos(e)); cx.stroke(); } };
    cv.onpointerup = cv.onpointercancel = () => { on = false; };
    pick(0);
  }

  // ---------- Điều hướng ----------
  function route() {
    if (synth) synth.cancel();
    const [, a, id, tab] = location.hash.split('/');
    const h = a === 'hangul' && KR.hangul.find(x => x.id === id), b = a === 'bai' && KR.lessons.find(x => x.id === id);
    if (h) hangul(h); else if (b) lesson(b, tab); else if (a === 'ghep') builder(); else if (a === 'viet') write(id); else home();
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
