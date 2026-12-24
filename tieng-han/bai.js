// Đọc file bài học (data/bai-NN.js) và tạo phiên âm tự động.
(function () {
  'use strict';
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const RC = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
  const RV = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
  const RT = { '': '', 'ㄱ': 'k', 'ㄴ': 'n', 'ㄷ': 't', 'ㄹ': 'l', 'ㅁ': 'm', 'ㅂ': 'p', 'ㅇ': 'ng' };
  const DOI = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
  const BAT = { 'ㄲ': 'ㄱ', 'ㅋ': 'ㄱ', 'ㄳ': 'ㄱ', 'ㄺ': 'ㄱ', 'ㅅ': 'ㄷ', 'ㅆ': 'ㄷ', 'ㅈ': 'ㄷ', 'ㅊ': 'ㄷ', 'ㅌ': 'ㄷ', 'ㅎ': 'ㄷ', 'ㅍ': 'ㅂ', 'ㅄ': 'ㅂ', 'ㄿ': 'ㅂ', 'ㄵ': 'ㄴ', 'ㄶ': 'ㄴ', 'ㄼ': 'ㄹ', 'ㄽ': 'ㄹ', 'ㄾ': 'ㄹ', 'ㅀ': 'ㄹ', 'ㄻ': 'ㅁ' };
  const HOI = { 'ㄱ': 'ㅋ', 'ㄷ': 'ㅌ', 'ㅂ': 'ㅍ', 'ㅈ': 'ㅊ' };
  // Từ ghép không nối âm theo quy tắc chung: 맛없다 đọc là [마덥따]
  const RIENG = { '맛없': '마덦' };

  function word(w) {
    Object.keys(RIENG).forEach(k => { w = w.split(k).join(RIENG[k]); });
    const s = [...w].map(ch => {
      const n = ch.charCodeAt(0) - 0xAC00;
      return n < 0 || n > 11171 ? { x: ch } : { c: CHO[Math.floor(n / 588)], v: JUNG[Math.floor(n % 588 / 28)], t: JONG[n % 28] };
    });
    s.forEach((a, i) => {
      if (a.x != null) return;
      const b = s[i + 1];
      if (!b || b.x != null) { a.t = BAT[a.t] || a.t; return; }
      if (a.t === 'ㅎ' || a.t === 'ㄶ' || a.t === 'ㅀ') {
        const rest = a.t === 'ㅎ' ? '' : DOI[a.t][0];
        if (HOI[b.c]) { b.c = HOI[b.c]; a.t = rest; }
        else if (b.c === 'ㅇ') a.t = rest;
        else if (b.c === 'ㅅ') { b.c = 'ㅆ'; a.t = rest; }
        else if (b.c === 'ㄴ' && !rest) a.t = 'ㄴ';
      }
      if (b.c === 'ㅇ' && a.t && a.t !== 'ㅇ') { // nối âm
        let mv = a.t;
        if (DOI[a.t]) { mv = DOI[a.t][1]; a.t = DOI[a.t][0]; } else a.t = '';
        if (b.v === 'ㅣ' && mv === 'ㄷ') mv = 'ㅈ';
        if (b.v === 'ㅣ' && mv === 'ㅌ') mv = 'ㅊ';
        b.c = mv;
        return;
      }
      a.t = BAT[a.t] || a.t;
      if (b.c === 'ㅎ' && HOI[a.t]) { b.c = HOI[a.t]; a.t = ''; }
      if (b.c === 'ㄹ' && 'ㅁㅇㄱㄷㅂ'.includes(a.t) && a.t) b.c = 'ㄴ';
      if ((b.c === 'ㄴ' || b.c === 'ㅁ') && 'ㄱㄷㅂ'.includes(a.t) && a.t) a.t = { 'ㄱ': 'ㅇ', 'ㄷ': 'ㄴ', 'ㅂ': 'ㅁ' }[a.t];
      if (a.t === 'ㄹ' && b.c === 'ㄴ') b.c = 'ㄹ';
      if (a.t === 'ㄴ' && b.c === 'ㄹ') a.t = 'ㄹ';
    });
    return s.map((a, i) => {
      if (a.x != null) return a.x;
      const p = s[i - 1], c = a.c === 'ㄹ' && p && p.t === 'ㄹ' ? 'l' : RC[CHO.indexOf(a.c)];
      return c + RV[JUNG.indexOf(a.v)] + RT[a.t];
    }).join('');
  }
  KR.phienAm = s => s.split(' ').map(word).join(' ').replace(/[.!?]+$/, '');

  // Cú pháp file bài: xem data/bai-01.js. Dòng "= mục" mở mục mới, các cột cách nhau bằng " | ".
  KR.bai = src => {
    const b = { tu: [], np: [], ht: { canh: '', cau: [] }, doc: { ten: '', doan: [], hoi: [] }, cau: [], dien: [], them: [] };
    let muc = '';
    const cot = l => l.split('|').map(x => x.trim());
    const cauHan = c => [c[0], KR.phienAm(c[0]), c[1]];
    src.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
      if (l.startsWith('# ')) {
        const c = cot(l.slice(2)), n = +c[0];
        Object.assign(b, { id: 'b' + n, cap: Math.ceil(n / 12), so: (n - 1) % 12 + 1, ten: c[1], han: c[2], mota: c[3] });
      } else if (l.startsWith('= ')) {
        const m = l.slice(2).match(/^(\S+)\s*(.*)$/);
        muc = m[1];
        if (muc === 'ht') b.ht.canh = m[2];
        if (muc === 'doc') b.doc.ten = m[2];
        // Phần mở rộng của cấp 1 và 2: nhóm từ thêm, hội thoại 2, bài đọc 2
        if (muc === 'tu2') b.them.push({ ten: m[2], tu: [] });
        if (muc === 'ht2') b.ht2 = { canh: m[2], cau: [] };
        if (muc === 'doc2') b.doc2 = { ten: m[2], doan: [], hoi: [] };
      } else if (muc === 'tu' || muc === 'tu2') {
        const c = cot(l);
        (muc === 'tu' ? b.tu : b.them[b.them.length - 1].tu).push([c[0], KR.phienAm(c[0]), c[1], c[2] || '']);
      } else if (muc === 'np') {
        if (l.startsWith('* ')) b.np.push({ ten: l.slice(2), giai: '', vd: [] });
        else if (l.startsWith('> ')) b.np[b.np.length - 1].vd.push(cauHan(cot(l.slice(2))));
        else b.np[b.np.length - 1].giai += l + ' ';
      } else if (muc === 'ht' || muc === 'ht2') {
        const i = l.indexOf(':'), c = cot(l.slice(i + 1));
        b[muc].cau.push([l.slice(0, i).trim()].concat(cauHan(c)));
      } else if (muc === 'doc' || muc === 'doc2') {
        if (l.startsWith('? ')) { const c = cot(l.slice(2)); b[muc].hoi.push([c[0], c[1], c.slice(2)]); } else b[muc].doan.push(cauHan(cot(l)));
      } else if (muc === 'cau') {
        b.cau.push(cauHan(cot(l)));
      } else if (muc === 'dien') {
        const c = cot(l);
        b.dien.push([c[0], c[1], c.slice(2, -1), c[c.length - 1]]);
      }
    });
    KR.lessons.push(b);
  };
  KR.tuCua = b => b.tu.concat(b.them.flatMap(g => g.tu));
  // Phần mở rộng nhìn như một bài riêng, để dùng chung bộ tạo câu hỏi
  KR.moRong = (b, tu) => ({ id: b.id, tu: tu || b.them.flatMap(g => g.tu), np: [], cau: [], dien: [], ht: b.ht2, doc: b.doc2 });
})();
