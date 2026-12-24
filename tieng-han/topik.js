// Thi thử TOPIK I và TOPIK II: có giờ, chấm điểm, quy ra cấp, xem lại câu sai.
(function () {
  'use strict';
  const { el: app, $, st, save, noi, stop, attr, dem } = KR.app, bt = KR.bt;
  const KEY = 'tieng-han-thi';
  const LOAI = {
    1: { ten: 'TOPIK I', mota: 'Cấp 1 và 2. Nghe 30 câu, đọc 40 câu, 100 phút', max: 200, moc: [[140, 2], [80, 1]], phan: { nghe: 40, doc: 60 } },
    2: { ten: 'TOPIK II', mota: 'Cấp 3 đến 6. Nghe 50 câu, viết 4 câu, đọc 50 câu, 180 phút', max: 300, moc: [[230, 6], [190, 5], [150, 4], [120, 3]], phan: { nghe: 60, viet: 50, doc: 70 } }
  };
  const TEN = { nghe: 'Nghe', viet: 'Viết', doc: 'Đọc' }, SO_DE = { 1: 6, 2: 5 };

  // ---------- Đọc dữ liệu đề ----------
  function docCau(t) {
    const cum = []; let dan = '', c = null, moi = true;
    t.trim().split('\n').forEach(l => {
      if (l[0] === '@') { dan = l.slice(2); c = null; }
      else if (l[0] === ':') { c = { dan, bai: l.slice(2), cau: [] }; cum.push(c); moi = false; }
      else if (l[0] === '?') { const [q, d, a, b, e, g] = l.slice(2).split(' | '); c.cau.push({ q, dung: d, sai: [a, b, e], giai: g }); }
      else if (c && !moi) c.bai += '\n' + l;
    });
    return cum;
  }
  function docViet(t) {
    return t.trim().split(/^@ /m).filter(Boolean).map(x => {
      const [dau, ...r] = x.trim().split('\n'), [so, diem, yc] = dau.split(' | ');
      const s = r.join('\n'), i = s.indexOf('\n* '), j = s.indexOf('\n- ');
      return { so: +so, diem: +diem, yc, de: s.slice(0, i), mau: s.slice(i + 3, j), tc: s.slice(j + 3).split('\n- ') };
    });
  }
  const VIET_TAY = {};
  KR.deThi = (loai, t, so) => { VIET_TAY[`${loai}-${so || 1}`] = t; };

  // Đề ghép từ bài học: mã đề cố định nên mở lại vẫn ra cùng câu
  function ghep(loai, so) {
    return bt.coDinh(`topik${loai}:${so}`, () => {
      const bs = KR.lessons.filter(b => loai === 1 ? b.cap < 3 : b.cap > 2), sh = bt.shuffle;
      const mot = (dan, qs) => qs.map(q => ({ dan, bai: q.nghe && !q.cau ? q.nghe : q.cau || q.chu || '', cau: [{ q: q.phu || q.de, dung: q.dung, sai: q.sai, giai: q.giai || '' }] }));
      const khac = (b, f, n) => sh(bs.filter(x => x !== b)).slice(0, n).map(f);
      const hoi = b => b.doc.hoi.map(h => ({ q: h[0], dung: h[1], sai: h[2], giai: '' }));
      const hdoan = b => b.ht.cau.map(c => `${c[0]}: ${c[1]}`).join('\n'), doan = b => b.doc.doan.map(c => c[0]).join(' ');
      const chuDe = (bai, n, ds) => ds.slice(0, n).map(b => ({ dan: 'Đoạn sau thuộc chủ đề nào?', bai: bai(b), cau: [{ q: '알맞은 주제를 고르십시오.', dung: b.han, sai: khac(b, x => x.han, 3), giai: `Chủ đề: ${b.ten}.` }] }));
      const a = sh(bs), n1 = loai === 1;
      const nghe = [
        ...mot('Nghe câu và chọn nghĩa đúng.', bt.sinh('ngheCau', bs, n1 ? 7 : 10)),
        ...chuDe(hdoan, n1 ? 8 : 10, a),
        ...a.slice(8, n1 ? 14 : 20).map(b => { const c = sh(b.ht.cau)[0]; return { dan: 'Nghe hội thoại và chọn điều có trong bài.', bai: hdoan(b), cau: [{ q: '대화에 나온 내용을 고르십시오.', dung: c[2], sai: khac(b, x => sh(x.ht.cau)[0][2], 3), giai: c[1] }] }; }),
        ...a.slice(0, n1 ? 3 : 6).map(b => ({ dan: 'Nghe đoạn văn và trả lời câu hỏi.', bai: doan(b), cau: hoi(b) }))
      ];
      const c = sh(bs);
      const thuTu = c.slice(0, n1 ? 5 : 8).map(b => {
        const s = b.doc.doan.slice(0, 4).map(x => x[0]), p = sh([0, 1, 2, 3]), CH = '가나다라';
        const ma = o => o.map(i => CH[p.indexOf(i)]).join('-'), sai = new Set();
        while (sai.size < 3) { const o = ma(sh([0, 1, 2, 3])); if (o !== ma([0, 1, 2, 3])) sai.add(o); }
        return { dan: 'Sắp xếp các câu theo đúng thứ tự.', bai: p.map((x, i) => `(${CH[i]}) ${s[x]}`).join(' '), cau: [{ q: '순서대로 맞게 나열한 것을 고르십시오.', dung: ma([0, 1, 2, 3]), sai: [...sai], giai: s.join(' ') }] };
      });
      const doc = [
        ...mot('Chọn từ hoặc đuôi câu điền vào chỗ trống.', bt.sinh('dien', bs, n1 ? 14 : 18)),
        ...thuTu,
        ...chuDe(doan, n1 ? 9 : 9, c.slice(8)),
        ...c.slice(-(n1 ? 4 : 5)).map(b => ({ dan: 'Đọc đoạn văn và trả lời câu hỏi.', bai: doan(b), cau: hoi(b) }))
      ];
      return n1 ? { nghe, doc } : { nghe, viet: docViet(KR.deViet[so % KR.deViet.length]), doc };
    });
  }
  const nho = {};
  function layDe(loai, so) {
    const k = `${loai}-${so}`;
    if (nho[k]) return nho[k];
    let d;
    if (VIET_TAY[k]) {
      d = {};
      VIET_TAY[k].trim().split(/^= /m).filter(Boolean).forEach(p => { const i = p.indexOf('\n'), t = p.slice(0, i).trim(); d[t] = (t === 'viet' ? docViet : docCau)(p.slice(i + 1)); });
    } else d = ghep(loai, so);
    // Đánh số và cố định thứ tự đáp án
    bt.coDinh(`dapan${k}`, () => ['nghe', 'doc'].forEach(p => {
      let n = p === 'doc' ? (loai === 1 ? 30 : 0) : 0;
      d[p].forEach(c => c.cau.forEach(q => { q.so = ++n; q.chon = bt.shuffle([q.dung, ...q.sai]); }));
    }));
    return nho[k] = d;
  }
  KR.topikDe = layDe; // để kiểm tra dữ liệu

  // ---------- Trạng thái bài đang làm ----------
  let lam = null, dongHo = 0;
  try { lam = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* bỏ qua */ }
  const luu = () => { try { lam ? localStorage.setItem(KEY, JSON.stringify(lam)) : localStorage.removeItem(KEY); } catch (e) { /* chế độ riêng tư */ } };
  const dsPhan = l => Object.keys(LOAI[l].phan);
  const cap = (l, d) => (LOAI[l].moc.find(m => d >= m[0]) || [0, 0])[1];
  const capTen = (l, d) => cap(l, d) ? `đạt cấp ${cap(l, d)}` : 'chưa đạt cấp nào';
  const khoa = (l, s) => `tp:${l}:${s}`;

  function trang(id, tab) {
    clearInterval(dongHo); stop();
    const m = /^([12])-(\d)$/.exec(id || '');
    if (!m || +m[2] < 1 || +m[2] > SO_DE[m[1]]) return danhSach();
    const l = +m[1], s = +m[2];
    if (tab === 'lam' && lam && lam.l === l && lam.s === s) return lam.xong ? ketQua() : lamBai();
    gioiThieu(l, s);
  }

  function danhSach() {
    app.innerHTML = `<h1>Thi thử TOPIK</h1>
      ${lam && !lam.xong ? `<div class="note"><b>Bạn đang làm dở ${LOAI[lam.l].ten}, đề ${lam.s}</b><p class="mute">Đồng hồ vẫn chạy khi bạn rời trang.</p><a class="btn" href="#/topik/${lam.l}-${lam.s}/lam" style="display:inline-block;text-decoration:none">Làm tiếp</a></div>` : ''}
      ${[1, 2].map(l => { const L = LOAI[l]; return `<h2>${L.ten}</h2><p class="mute">${L.mota}. Tối đa ${L.max} điểm: ${[...L.moc].reverse().map(x => `${x[0]} điểm đạt cấp ${x[1]}`).join(', ')}.</p>
        <div class="tp-ds">${Array.from({ length: SO_DE[l] }, (_, i) => { const s = i + 1, d = st.best[khoa(l, s)]; return `<a href="#/topik/${l}-${s}"><b>Đề ${s}</b><small>${VIET_TAY[`${l}-${s}`] ? 'Theo dạng câu của đề thật' : 'Ghép từ các bài học'}</small><small>${d == null ? 'Chưa làm' : `Cao nhất ${d}/${L.max}, ${capTen(l, d)}`}</small></a>`; }).join('')}</div>`; }).join('')}
      <p class="mute">Đề do app tự soạn, không phải đề chính thức. Điểm chia đều cho các câu nên chỉ để ước lượng. Muốn làm đề thật các năm, xem mục đề đã công bố trên topik.go.kr.</p>`;
  }

  function gioiThieu(l, s) {
    const L = LOAI[l], d = st.best[khoa(l, s)], P = dsPhan(l);
    app.innerHTML = `<button class="lui" type="button" data-go="#/topik">← Thi thử TOPIK</button><h1>${L.ten}, đề ${s}</h1>
      ${d == null ? '' : `<p>Điểm cao nhất: <b>${d}/${L.max}</b>, ${capTen(l, d)}.</p>`}
      <div class="note"><ul class="tp-ul">${P.map(p => `<li>${TEN[p]}: ${p === 'viet' ? '4 câu' : (l === 1 ? (p === 'nghe' ? 30 : 40) : 50) + ' câu'}, ${L.phan[p]} phút, 100 điểm</li>`).join('')}
      <li>Mỗi bài nghe được phát 2 lần.</li><li>Hết giờ thì tự nộp phần đang làm và chuyển sang phần sau.</li>${l === 2 ? '<li>Phần viết bạn tự chấm theo bài mẫu và tiêu chí.</li>' : ''}</ul></div>
      ${lam && !lam.xong ? '<p class="mute">Bắt đầu bài mới sẽ bỏ bài đang làm dở.</p>' : ''}
      <button class="btn" type="button" id="full">Thi cả bài</button>
      <h2>Luyện riêng một phần</h2><div class="row">${P.map(p => `<button class="btn alt" type="button" data-phan="${p}">${TEN[p]}</button>`).join('')}</div>`;
    const bd = ps => { lam = { l, s, ps, i: 0, tl: {}, ng: {}, bai: {}, het: Date.now() + L.phan[ps[0]] * 6e4 }; luu(); mo(); };
    $('full').onclick = () => bd(P);
    app.querySelectorAll('[data-phan]').forEach(b => { b.onclick = () => bd([b.dataset.phan]); });
  }
  const mo = () => { const h = `#/topik/${lam.l}-${lam.s}/lam`; if (location.hash === h) trang(`${lam.l}-${lam.s}`, 'lam'); else location.hash = h; };

  // Tách lời theo người nói; giọng nam đọc trầm hơn một chút để phân biệt
  const tach = bai => bai.split(/\n|\s(?=(?:남자|여자): )/).filter(Boolean).map(x => {
    const m = /^([가-힣]{1,6}): (.*)$/.exec(x);
    return m ? { ai: m[1], loi: m[2] } : { ai: '', loi: x };
  });
  function doc(bai) {
    const ds = tach(bai), ai = [...new Set(ds.map(d => d.ai))];
    noi(ds.map(d => [d.loi, d.ai === '남자' || (d.ai && d.ai !== '여자' && ai.indexOf(d.ai) === 1) ? 0.75 : 1.1]));
  }
  const hien = bai => tach(bai).map(d => (d.ai ? `<b>${d.ai}</b>: ` : '') + d.loi).join('<br>');

  function lamBai() {
    const de = layDe(lam.l, lam.s), p = lam.ps[lam.i], L = LOAI[lam.l];
    const tong = p === 'viet' ? 4 : de[p].reduce((t, c) => t + c.cau.length, 0);
    let dan = '';
    app.innerHTML = `<div class="tp-dau"><span><b>${L.ten} đề ${lam.s}: ${TEN[p]}</b><small id="dem"></small></span><span id="gio" role="timer"></span><button class="btn" type="button" data-nop>${lam.i < lam.ps.length - 1 ? 'Sang phần sau' : 'Nộp bài'}</button></div>` +
      (p === 'viet' ? de.viet.map((v, i) => `<div class="card"><p><b>Câu ${v.so}</b> (${v.diem} điểm). ${v.yc}</p><p lang="ko" class="tp-bai">${v.de}</p><textarea lang="ko" data-v="${i}" rows="${v.so > 53 ? 14 : v.so > 52 ? 9 : 3}" aria-label="Bài làm câu ${v.so}"></textarea><small class="mute" data-sl="${i}"></small></div>`).join('')
        : de[p].map((c, i) => { const d = c.dan !== dan ? `<h3 class="tp-dan">${KR.mix(dan = c.dan)}</h3>` : ''; return `${d}<div class="card">${p === 'nghe' ? `<button class="btn alt" type="button" data-ng="${i}"></button>` : `<p lang="ko" class="tp-bai">${c.bai}</p>`}
          ${c.cau.map(q => `<fieldset><legend>${q.so}. ${KR.mix(q.q)}</legend>${q.chon.map((o, k) => `<label><input type="radio" name="${p}${q.so}" value="${k}"><span>${KR.mix(o)}</span></label>`).join('')}</fieldset>`).join('')}</div>`; }).join('')) +
      `<button class="btn" type="button" data-nop>${lam.i < lam.ps.length - 1 ? `Nộp phần này, sang phần ${TEN[lam.ps[lam.i + 1]].toLowerCase()}` : 'Nộp bài'}</button>`;
    window.scrollTo(0, 0);
    const demCau = () => p === 'viet' ? de.viet.filter((_, i) => (lam.bai[i] || '').trim()).length : Object.keys(lam.tl).filter(k => k.startsWith(p)).length;
    const veDem = () => { $('dem').textContent = ` Đã làm ${demCau()}/${tong}`; };
    app.querySelectorAll('input[type=radio]').forEach(r => {
      if (lam.tl[r.name] === +r.value) r.checked = true;
      r.onchange = () => { lam.tl[r.name] = +r.value; luu(); veDem(); };
    });
    app.querySelectorAll('[data-ng]').forEach(b => {
      const k = `${p}${b.dataset.ng}`, ve = () => { const c = 2 - (lam.ng[k] || 0); b.textContent = c > 0 ? `▶ Nghe (còn ${c} lần)` : 'Đã nghe 2 lần'; b.disabled = c < 1; };
      ve();
      b.onclick = () => { lam.ng[k] = (lam.ng[k] || 0) + 1; luu(); ve(); doc(de[p][b.dataset.ng].bai); };
    });
    app.querySelectorAll('textarea').forEach(t => {
      const i = t.dataset.v, ve = () => { app.querySelector(`[data-sl="${i}"]`).textContent = `${t.value.length} chữ (tính cả dấu cách)`; };
      t.value = lam.bai[i] || ''; ve();
      t.oninput = () => { lam.bai[i] = t.value; luu(); ve(); veDem(); };
    });
    const nop = tuDong => {
      const con = tong - demCau();
      if (!tuDong && con && !confirm(`Còn ${con} câu chưa làm. Vẫn nộp phần này?`)) return;
      clearInterval(dongHo); stop();
      lam.i++;
      if (lam.i >= lam.ps.length) { lam.xong = true; dem(); } else lam.het = (tuDong ? lam.het : Date.now()) + L.phan[lam.ps[lam.i]] * 6e4;
      luu(); trang(`${lam.l}-${lam.s}`, 'lam');
    };
    app.querySelectorAll('[data-nop]').forEach(b => { b.onclick = () => nop(false); });
    const tich = () => {
      if (!$('gio')) return clearInterval(dongHo);
      const c = Math.max(0, Math.round((lam.het - Date.now()) / 1000));
      $('gio').textContent = `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}`;
      $('gio').classList.toggle('gap', c < 300);
      if (!c) nop(true);
    };
    clearInterval(dongHo); dongHo = setInterval(tich, 1000); veDem(); tich();
  }

  function ketQua() {
    const de = layDe(lam.l, lam.s), L = LOAI[lam.l], { ps } = lam, du = ps.length === dsPhan(lam.l).length;
    const cham = {};
    ps.filter(p => p !== 'viet').forEach(p => {
      const qs = de[p].flatMap(c => c.cau), r = qs.filter(q => q.chon[lam.tl[p + q.so]] === q.dung).length;
      cham[p] = { r, n: qs.length, d: Math.round(r / qs.length * 100) };
    });
    lam.cv = lam.cv || {};
    const tong = () => Object.values(cham).reduce((t, x) => t + x.d, 0) + (ps.includes('viet') ? de.viet.reduce((t, v, i) => t + (lam.cv[i] || 0), 0) : 0);
    const chamXong = () => !ps.includes('viet') || de.viet.every((_, i) => lam.cv[i] != null);
    const xem = p => de[p].map(c => {
      const sai = c.cau.some(q => q.chon[lam.tl[p + q.so]] !== q.dung);
      return `<div class="card ${sai ? '' : 'tp-ok'}">${p === 'nghe' ? `<button class="btn alt" type="button" data-doc="${attr(c.bai)}">Nghe lại</button>` : ''}<p lang="ko" class="tp-bai">${hien(c.bai)}</p>
        ${c.cau.map(q => { const t = q.chon[lam.tl[p + q.so]], ok = t === q.dung; return `<p><b>${q.so}. ${KR.mix(q.q)}</b><br>${ok ? '' : `<span class="tp-s">Bạn chọn: ${t ? KR.mix(t) : 'bỏ trống'}</span><br>`}<span class="tp-d">Đáp án: ${KR.mix(q.dung)}</span>${q.giai ? `<br><small class="mute">${KR.mix(q.giai)}</small>` : ''}</p>`; }).join('')}</div>`;
    }).join('');
    app.innerHTML = `<button class="lui" type="button" data-go="#/topik">← Thi thử TOPIK</button><h1>Kết quả ${L.ten}, đề ${lam.s}</h1>
      <div class="note"><p class="q" id="tong"></p><p id="capdo" style="text-align:center"></p>${ps.map(p => cham[p] ? `<p>${TEN[p]}: đúng ${cham[p].r}/${cham[p].n} câu, ${cham[p].d} điểm</p>` : '<p>Viết: <span id="dv"></span></p>').join('')}</div>
      ${ps.includes('viet') ? `<h2>Tự chấm phần viết</h2>${de.viet.map((v, i) => `<div class="card"><p><b>Câu ${v.so}</b></p><p class="tp-bai" lang="ko">${v.de}</p><p><b>Bài của bạn</b> (${(lam.bai[i] || '').length} chữ)</p><p class="tp-bai" lang="ko" data-bai="${i}"></p>
        <details><summary>Xem bài mẫu</summary><p class="tp-bai">${KR.mix(v.mau)}</p></details><p><b>Tiêu chí</b></p><ul class="tp-ul">${v.tc.map(x => `<li>${KR.mix(x)}</li>`).join('')}</ul>
        <label>Điểm tự chấm (0 đến ${v.diem}) <input type="number" min="0" max="${v.diem}" data-cv="${i}" value="${lam.cv[i] == null ? '' : lam.cv[i]}"></label></div>`).join('')}` : ''}
      ${ps.filter(p => cham[p]).map(p => `<h2>Xem lại phần ${TEN[p].toLowerCase()}</h2><label class="mute"><input type="checkbox" data-loc="${p}" checked> Chỉ hiện câu sai</label><div class="tp-xem loc" id="x-${p}">${xem(p)}</div>`).join('')}
      <a class="btn" href="#/topik/${lam.l}-${lam.s}" style="display:inline-block;text-decoration:none">Về trang đề</a>`;
    window.scrollTo(0, 0);
    app.querySelectorAll('[data-bai]').forEach(x => { x.textContent = lam.bai[x.dataset.bai] || 'Bỏ trống'; });
    app.querySelectorAll('[data-doc]').forEach(b => { b.onclick = () => doc(b.dataset.doc); });
    app.querySelectorAll('[data-loc]').forEach(c => { c.onchange = () => $(`x-${c.dataset.loc}`).classList.toggle('loc', c.checked); });
    const ve = () => {
      const t = tong(), x = chamXong();
      $('tong').textContent = `${t}/${du ? L.max : 100} điểm`;
      $('capdo').textContent = !x ? 'Hãy tự chấm phần viết bên dưới để có điểm cuối cùng.' : du ? `Theo thang điểm TOPIK: ${capTen(lam.l, t)}.` : 'Luyện riêng một phần nên không quy ra cấp.';
      if ($('dv')) $('dv').textContent = x ? `${de.viet.reduce((a, _, i) => a + lam.cv[i], 0)} điểm (tự chấm)` : 'chưa chấm';
      if (du && x) { const k = khoa(lam.l, lam.s); st.best[k] = Math.max(st.best[k] || 0, t); save(); }
    };
    app.querySelectorAll('[data-cv]').forEach(o => {
      o.onchange = () => { const m = de.viet[o.dataset.cv].diem; if (o.value === '') delete lam.cv[o.dataset.cv]; else { o.value = Math.min(m, Math.max(0, Math.round(+o.value || 0))); lam.cv[o.dataset.cv] = +o.value; } luu(); ve(); };
    });
    ve();
  }

  KR.topik = { trang };
})();
