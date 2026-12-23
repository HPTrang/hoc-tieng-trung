// Năm trò chơi luyện từ. KR.troChoi(host, tu, ma, api): tu là danh sách từ của bài hoặc của cả cấp.
(function () {
  'use strict';
  KR.troChoi = (host, tu, ma, A) => {
    const TRO = [
      ['cap', 'Ghép cặp', 'Nối 6 từ với nghĩa, càng nhanh càng tốt', 'giây', true],
      ['the', 'Lật thẻ', 'Nhớ vị trí, lật đúng từ và nghĩa', 'lượt', true],
      ['mua', 'Mưa chữ', 'Chọn nghĩa trước khi chữ rơi xuống đất', 'điểm'],
      ['ds', 'Đúng hay sai 60 giây', 'Trả lời thật nhanh trong 1 phút', 'điểm'],
      ['lap', 'Lắp chữ', 'Bấm âm tiết đúng thứ tự để tạo từ', 'điểm'],
      ['nghe', 'Nghe bắt chữ', 'Nghe rồi bấm đúng từ, sai 3 lần là hết', 'điểm']
    ];
    let song = 0; // mỗi ván có một số riêng, đổi màn thì ván cũ tự dừng
    const con = n => n === song && host.isConnected;
    const lay = n => A.shuffle(tu).reduce((r, t) => r.length < n && !r.some(u => u[2] === t[2] || u[0] === t[0]) ? r.concat([t]) : r, []);
    const khac = (t, n) => A.shuffle(tu.filter(u => u[0] !== t[0] && u[2] !== t[2])).slice(0, n);
    const kq = id => `${ma}:${id}`;
    const nut = (cls, html, data) => `<button class="${cls}" type="button" ${data || ''}>${html}</button>`;

    function menu() {
      song++;
      host.innerHTML = `<p>Trò chơi dùng ${tu.length} từ của phần này. Từ nào sai sẽ vào mục Ôn từ.</p><div class="list">${TRO.map(t => `<button class="item" type="button" data-tro="${t[0]}"><span><b>${t[1]}</b><small>${t[2]}</small>${A.diem(kq(t[0])) == null ? '' : `<small class="best">Kỷ lục: ${A.diem(kq(t[0]))} ${t[3]}</small>`}</span></button>`).join('')}</div>`;
      host.querySelectorAll('[data-tro]').forEach(x => { x.onclick = () => choi(x.dataset.tro); });
    }
    function xong(id, d) {
      const t = TRO.find(x => x[0] === id), cu = A.diem(kq(id)), moi = cu == null || (t[4] ? d < cu : d > cu);
      if (moi) A.luu(kq(id), d);
      song++;
      host.innerHTML = `<div class="card the"><h2>${t[1]}</h2><p class="q">${d} ${t[3]}</p><p>${moi ? 'Kỷ lục mới!' : `Kỷ lục của bạn: ${cu} ${t[3]}`}</p></div><div class="row">${nut('btn', 'Chơi lại', 'id="lai"')}${nut('btn alt', 'Trò khác', 'id="menu"')}</div>`;
      host.querySelector('#lai').onclick = () => choi(id);
      host.querySelector('#menu').onclick = menu;
    }
    const khung = (id, html) => {
      host.innerHTML = `<div class="row">${nut('btn alt', '← Trò khác', 'id="menu"')}<b id="so" style="align-self:center"></b></div>${html}`;
      host.querySelector('#menu').onclick = menu;
      return s => { host.querySelector('#so').textContent = s; };
    };
    const ghi = (t, ok) => { A.cham(t[0], ok); A.dem(); };

    function choi(id) {
      const v = ++song;
      ({ cap, the, mua, ds, lap, nghe })[id](v);
    }

    function cap(v) {
      const ws = lay(6), t0 = Date.now();
      let chon = null, c = ws.length;
      const so = khung('cap', `<div class="cap">${A.shuffle(ws.flatMap(t => [[t, 0], [t, 2]])).map(([t, i]) => nut('tile', A.mix(t[i]), `data-w="${t[0]}" data-h="${i}"`)).join('')}</div>`);
      so('Bấm từ và nghĩa của nó');
      host.querySelectorAll('.tile').forEach(x => {
        x.onclick = () => {
          if (x.dataset.h === '0') A.say(x.dataset.w);
          if (!chon || chon.dataset.h === x.dataset.h) { if (chon) chon.classList.remove('dang'); chon = x; x.classList.add('dang'); return; }
          const ok = chon.dataset.w === x.dataset.w, t = ws.find(u => u[0] === x.dataset.w);
          chon.classList.remove('dang');
          ghi(t, ok);
          if (ok) { chon.disabled = x.disabled = true; c--; so(`Còn ${c} cặp`); } else so('Chưa khớp, thử lại');
          chon = null;
          if (!c && con(v)) xong('cap', Math.round((Date.now() - t0) / 1000));
        };
      });
    }

    function the(v) {
      const ws = lay(6);
      let mo = [], luot = 0, c = ws.length, khoa = false;
      const so = khung('the', `<div class="lat">${A.shuffle(ws.flatMap(t => [[t, 0], [t, 2]])).map(([t, i]) => nut('tile up', '?', `data-w="${t[0]}" data-h="${i}" aria-label="Thẻ úp"`)).join('')}</div>`);
      so('0 lượt');
      host.querySelectorAll('.lat .tile').forEach(x => {
        x.onclick = () => {
          if (khoa || mo.includes(x)) return;
          const t = ws.find(u => u[0] === x.dataset.w);
          x.classList.remove('up'); x.removeAttribute('aria-label'); x.innerHTML = A.mix(t[+x.dataset.h]);
          if (x.dataset.h === '0') A.say(t[0]);
          mo.push(x);
          if (mo.length < 2) return;
          so(`${++luot} lượt`);
          const [a, b] = mo;
          mo = [];
          if (a.dataset.w === b.dataset.w) { a.disabled = b.disabled = true; c--; A.dem(); if (!c) setTimeout(() => con(v) && xong('the', luot), 500); return; }
          khoa = true;
          setTimeout(() => { khoa = false; [a, b].forEach(y => { y.classList.add('up'); y.textContent = '?'; y.setAttribute('aria-label', 'Thẻ úp'); }); }, 900);
        };
      });
    }

    function mua(v) {
      let diem = 0, mang = 3, t, y, truoc, nghi = false;
      const so = khung('mua', '<div class="troi"><b id="roi" lang="ko"></b></div><div class="answers" id="da"></div>');
      const roi = host.querySelector('#roi'), da = host.querySelector('#da');
      const moi = () => {
        nghi = false;
        t = A.shuffle(tu)[0]; y = 0; truoc = 0;
        roi.textContent = t[0]; roi.className = '';
        so(`${diem} điểm, còn ${mang} mạng`);
        da.innerHTML = '';
        A.shuffle([t].concat(khac(t, 3))).forEach(u => { const b = document.createElement('button'); b.type = 'button'; b.textContent = u[2]; b.onclick = () => tra(u === t, b); da.append(b); });
      };
      const tra = (ok, b) => {
        if (nghi) return;
        nghi = true;
        ghi(t, ok);
        if (ok) { diem++; A.say(t[0]); } else mang--;
        if (b) b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) [...da.children].forEach(x => { if (x.textContent === t[2]) x.classList.add('right'); });
        setTimeout(() => { if (con(v)) { if (mang) moi(); else xong('mua', diem); } }, ok ? 350 : 1300);
      };
      const chay = n => {
        if (!con(v)) return;
        if (!nghi) {
          y += truoc ? Math.min(n - truoc, 100) / Math.max(3500, 9000 - diem * 250) : 0;
          roi.style.top = `${Math.min(y, 1) * 82}%`;
          if (y >= 1) tra(false);
        }
        truoc = n;
        requestAnimationFrame(chay);
      };
      moi();
      requestAnimationFrame(chay);
    }

    function ds(v) {
      let diem = 0, het = Date.now() + 60000;
      const so = khung('ds', `<div id="cau"></div><div class="answers">${nut('', 'Đúng', 'data-d="1"')}${nut('', 'Sai', 'data-d="0"')}</div>`);
      let t, u;
      const moi = () => { t = A.shuffle(tu)[0]; u = Math.random() < 0.5 ? t : khac(t, 1)[0]; host.querySelector('#cau').innerHTML = `<div class="q huge" lang="ko">${t[0]}</div><div class="q">${u[2]}</div>`; };
      host.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { const ok = (b.dataset.d === '1') === (u === t); ghi(t, ok); diem = Math.max(0, diem + (ok ? 1 : -1)); moi(); }; });
      const dh = () => { if (!con(v)) return; const s = Math.ceil((het - Date.now()) / 1000); if (s <= 0) { xong('ds', diem); return; } so(`${s} giây, ${diem} điểm`); setTimeout(dh, 200); };
      moi(); dh();
    }

    function lap(v) {
      const ws = lay(tu.length).filter(t => t[0].replace(/ /g, '').length > 1).slice(0, 10);
      let i = 0, diem = 0;
      const so = khung('lap', '<div id="o"></div>'), o = host.querySelector('#o');
      const moi = () => {
        if (i >= ws.length) { xong('lap', diem); return; }
        const t = ws[i], dich = [...t[0].replace(/ /g, '')], nhieu = A.shuffle([...new Set(tu.flatMap(u => [...u[0].replace(/ /g, '')]))].filter(c => !dich.includes(c))).slice(0, 3);
        let k = 0, sai = false;
        so(`Từ ${i + 1}/${ws.length}, ${diem} điểm`);
        o.innerHTML = `<div class="q">${t[2]}</div><div class="q huge" lang="ko" id="dich">${dich.map(() => '_').join(' ')}</div><div class="row" style="justify-content:center">${A.shuffle(dich.concat(nhieu)).map(c => nut('tile', c, `lang="ko" data-c="${c}"`)).join('')}</div>`;
        o.querySelectorAll('.tile').forEach(b => {
          b.onclick = () => {
            if (b.dataset.c !== dich[k]) { sai = true; b.classList.add('dang'); setTimeout(() => b.classList.remove('dang'), 300); return; }
            b.disabled = true; k++;
            o.querySelector('#dich').textContent = dich.map((c, j) => j < k ? c : '_').join(' ');
            if (k === dich.length) { ghi(t, !sai); if (!sai) diem++; A.say(t[0]); i++; setTimeout(() => con(v) && moi(), 900); }
          };
        });
      };
      moi();
    }

    function nghe(v) {
      let diem = 0, mang = 3;
      const so = khung('nghe', '<div class="row" style="justify-content:center"><button class="btn" type="button" id="lai">Nghe lại</button></div><div class="answers" id="da"></div>'), da = host.querySelector('#da');
      const moi = () => {
        const t = A.shuffle(tu)[0];
        let xg = false;
        so(`${diem} điểm, còn ${mang} mạng`);
        host.querySelector('#lai').onclick = () => A.say(t[0]);
        A.say(t[0]);
        da.innerHTML = '';
        A.shuffle([t].concat(khac(t, 5))).forEach(u => {
          const b = document.createElement('button');
          b.type = 'button'; b.lang = 'ko'; b.textContent = u[0];
          b.onclick = () => {
            if (xg) return;
            xg = true;
            const ok = u === t;
            ghi(t, ok);
            if (ok) diem++; else mang--;
            b.classList.add(ok ? 'right' : 'wrong');
            if (!ok) [...da.children].forEach(x => { if (x.textContent === t[0]) x.classList.add('right'); });
            setTimeout(() => { if (con(v)) { if (mang) moi(); else xong('nghe', diem); } }, ok ? 500 : 1400);
          };
          da.append(b);
        });
      };
      moi();
    }
    menu();
  };
})();
