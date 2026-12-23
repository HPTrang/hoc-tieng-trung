// Sinh câu hỏi cho từng dạng bài, từ dữ liệu của một hoặc nhiều bài học.
(function () {
  'use strict';
  let rnd = Math.random;
  const seeded = str => {
    let h = 2166136261;
    for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  const shuffle = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const uniq = (a, f) => { const s = new Set(); return a.filter(x => !s.has(f(x)) && s.add(f(x))); };
  const ko = s => `<span lang="ko">${s}</span>`;
  const y = s => s.replace(/\(.*?\)/g, '').split(/[,;]/).map(x => x.trim()).filter(Boolean);
  // Hai từ có phần nghĩa trùng nhau thì không được làm đáp án nhiễu của nhau
  const trung = (a, b) => a[0] === b[0] || y(a[2]).some(x => y(b[2]).includes(x));

  function kho(bs) {
    const lay = f => bs.flatMap(f);
    const cau = lay(b => b.cau.concat(b.np.flatMap(n => n.vd), b.doc.doan, b.ht.cau.map(c => c.slice(1)))).filter(c => /[.?!]$/.test(c[0]) && !/"/.test(c[0]));
    return { tu: uniq(lay(b => b.tu), t => t[0]), cau: uniq(cau, c => c[0]), dien: lay(b => b.dien), bs };
  }
  const nhieu = (k, t, n) => shuffle(k.tu.filter(u => !trung(t, u))).reduce((r, u) => r.length < n && !r.some(v => trung(u, v)) ? r.concat([u]) : r, []);
  const nhieuCau = (k, c, i) => uniq(shuffle(k.cau.filter(x => x[i] !== c[i] && x[2] !== c[2])), x => x[i]).slice(0, 3).map(x => x[i]);
  const gTu = t => `${ko(t[0])} (${t[1]}): ${t[2]}`;
  const gCau = c => `${ko(c[0])}<br><span class="r">${c[1]}</span><br>${c[2]}`;
  const dai = c => c[0].split(' ').length;

  const LOAI = {
    ngheNghia: ['Nghe từ, chọn nghĩa', 'Nghe', k => k.tu.map(t => () => ({ de: 'Nghe và chọn nghĩa', nghe: t[0], hien: t[1], dung: t[2], sai: nhieu(k, t, 3).map(u => u[2]), giai: gTu(t), w: t[0] }))],
    ngheTu: ['Nghe, chọn từ đúng', 'Nghe', k => k.tu.map(t => () => ({ de: 'Nghe và chọn từ đúng', nghe: t[0], hien: t[1], dung: t[0], sai: nhieu(k, t, 3).map(u => u[0]), giai: gTu(t), w: t[0] }))],
    ngheCau: ['Nghe câu, chọn nghĩa', 'Nghe', k => k.cau.map(c => () => ({ de: 'Nghe câu và chọn nghĩa', nghe: c[0], hien: c[1], dung: c[2], sai: nhieuCau(k, c, 2), giai: gCau(c) }))],
    ngheXep: ['Nghe và sắp xếp câu', 'Nghe', k => k.cau.filter(c => dai(c) > 2 && dai(c) < 9).map(c => () => ({ de: 'Nghe rồi sắp xếp lại câu', nghe: c[0], hien: c[1], xep: c[0].split(' '), giai: gCau(c) }))],
    chinhTa: ['Chính tả: nghe và gõ', 'Nghe', k => k.tu.map(t => () => ({ de: 'Nghe và gõ lại bằng chữ Hàn', nghe: t[0], hien: t[1], go: t[0], giai: gTu(t), w: t[0] }))],
    tuNghia: ['Nhìn từ, chọn nghĩa', 'Từ vựng', k => k.tu.map(t => () => ({ de: 'Từ này nghĩa là gì?', chu: t[0], dung: t[2], sai: nhieu(k, t, 3).map(u => u[2]), doc: t[0], giai: gTu(t), w: t[0] }))],
    nghiaTu: ['Nhìn nghĩa, chọn từ', 'Từ vựng', k => k.tu.map(t => () => ({ de: 'Chọn từ tiếng Hàn', cau: t[2], dung: t[0], sai: nhieu(k, t, 3).map(u => u[0]), doc: t[0], giai: gTu(t), w: t[0] }))],
    phienAm: ['Nhìn phiên âm, chọn chữ', 'Từ vựng', k => k.tu.map(t => () => ({ de: 'Phiên âm này là chữ nào?', cau: t[1], dung: t[0], sai: nhieu(k, t, 6).filter(u => u[1] !== t[1]).slice(0, 3).map(u => u[0]), doc: t[0], giai: gTu(t), w: t[0] }))],
    dungSai: ['Đúng hay sai', 'Từ vựng', k => k.tu.map(t => () => { const d = rnd() < 0.5, u = d ? t : nhieu(k, t, 1)[0]; return { de: 'Từ và nghĩa có khớp nhau không?', chu: t[0], cau: u[2], dung: d ? 'Đúng' : 'Sai', sai: [d ? 'Sai' : 'Đúng'], doc: t[0], giai: gTu(t), w: t[0] }; })],
    goTu: ['Nhìn nghĩa, gõ từ', 'Viết', k => k.tu.map(t => () => ({ de: 'Gõ từ tiếng Hàn', cau: t[2], hien: t[1], go: t[0], doc: t[0], giai: gTu(t), w: t[0] }))],
    xep: ['Sắp xếp thành câu', 'Viết', k => k.cau.filter(c => dai(c) > 2 && dai(c) < 9).map(c => () => ({ de: 'Sắp xếp thành câu', cau: c[2], xep: c[0].split(' '), doc: c[0], giai: gCau(c) }))],
    dien: ['Điền vào chỗ trống', 'Ngữ pháp', k => k.dien.map(d => () => ({ de: 'Điền vào chỗ trống', cau: d[0], dung: d[1], sai: d[2], doc: d[1], giai: KR.mix(d[3]) }))],
    dich: ['Dịch câu sang tiếng Việt', 'Đọc', k => k.cau.map(c => () => ({ de: 'Câu này nghĩa là gì?', cau: c[0], dung: c[2], sai: nhieuCau(k, c, 2), doc: c[0], giai: gCau(c) }))],
    docHieu: ['Đọc hiểu', 'Đọc', k => k.bs.flatMap(b => b.doc.hoi.map(h => () => ({ de: 'Đọc đoạn văn rồi trả lời', doan: b.doc.doan.map(c => c[0]).join(' '), cau: h[0], dung: h[1], sai: h[2], giai: `Đáp án: ${KR.mix(h[1])}` })))],
    noi: ['Nói theo câu mẫu', 'Nói', k => k.cau.filter(c => dai(c) < 7).map(c => () => ({ de: 'Nghe mẫu rồi nói lại', nghe: c[0], cau: c[0], hien: c[1], noi: c[0], giai: gCau(c) }))]
  };
  function sinh(loai, bs, n) {
    const ds = LOAI[loai][2](kho(bs));
    let out = shuffle(ds);
    if (loai === 'docHieu') out = ds; // giữ câu hỏi cùng một đoạn văn đi liền nhau
    return out.slice(0, n).map(f => f());
  }
  const tron = (bs, mau) => mau.flatMap(([l, n]) => sinh(l, bs, n));

  KR.bt = {
    LOAI, seeded, shuffle: a => { const r = rnd; rnd = Math.random; const o = shuffle(a); rnd = r; return o; },
    luyen: (loai, bs) => sinh(loai, bs, 30),
    chinh: b => tron([b], [['tuNghia', 3], ['ngheTu', 3], ['nghiaTu', 3], ['dien', 4], ['xep', 3]]),
    onTap: bs => tron(bs, [['tuNghia', 5], ['ngheNghia', 5], ['nghiaTu', 5], ['dien', 6], ['ngheCau', 3], ['xep', 4], ['dich', 2]]),
    // Đề cố định: cùng một mã đề luôn ra cùng câu hỏi
    de(ma, bs, lon) {
      rnd = seeded(ma);
      try {
        const m = lon ? [['ngheNghia', 6], ['ngheCau', 6], ['tuNghia', 6], ['nghiaTu', 5], ['dien', 9], ['dich', 4], ['xep', 4]]
          : [['ngheNghia', 3], ['ngheCau', 3], ['tuNghia', 3], ['nghiaTu', 3], ['dien', 3], ['dich', 2], ['xep', 3]];
        const q = tron(bs, m);
        // Thêm trọn một hoặc hai đoạn đọc hiểu
        return q.concat(shuffle(bs).slice(0, lon ? 2 : 1).flatMap(b => sinh('docHieu', [b], 3)).slice(0, lon ? 6 : 2));
      } finally { rnd = Math.random; }
    }
  };
})();
