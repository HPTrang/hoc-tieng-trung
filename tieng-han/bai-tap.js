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
  const co = (x, z) => ` ${x} `.includes(` ${z} `);
  const trung = (a, b) => a[0] === b[0] || y(a[2]).some(x => y(b[2]).some(z => co(x, z) || co(z, x)));

  function kho(bs) {
    const lay = f => bs.flatMap(f), sach = c => /[.?!]$/.test(c[0]) && !/"/.test(c[0]);
    const cau = lay(b => b.cau.concat(b.np.flatMap(n => n.vd), b.doc.doan, b.ht.cau.map(c => c.slice(1)))).filter(sach);
    return { tu: uniq(lay(b => b.tu), t => t[0]), cau: uniq(cau, c => c[0]), dien: lay(b => b.dien), bs };
  }
  const batchim = w => { const n = w.charCodeAt(w.length - 1) - 0xAC00; return n < 0 || n > 11171 ? -1 : n % 28; };
  // Câu đáp lấy từ bài khác, bỏ câu quá chung chung vì có thể cũng đúng
  const dapKhac = (b, tru) => shuffle(KR.lessons.filter(x => x.id !== b.id).flatMap(x => x.ht.cau)).filter(c => c[1] !== tru && c[1].length > 6 && !/^(네|아니|아,|와|그래|정말|응|어,|감사|고마)/.test(c[1])).slice(0, 3);
  const nhieu = (k, t, n) => shuffle(k.tu.filter(u => !trung(t, u))).reduce((r, u) => r.length < n && !r.some(v => trung(u, v)) ? r.concat([u]) : r, []);
  const nhieuCau = (k, c, i) => uniq(shuffle(k.cau.filter(x => x[i] !== c[i] && x[2] !== c[2])), x => x[i]).slice(0, 3).map(x => x[i]);
  const gTu = t => `${ko(t[0])} (${t[1]}): ${t[2]}`;
  const gCau = c => `${ko(c[0])}<br><span class="r">${c[1]}</span><br>${c[2]}`;
  const dai = c => c[0].split(' ').length;

  let dt;
  const DANH_TU = () => dt || (dt = new Set(KR.lessons.flatMap(KR.tuCua).filter(t => !/(다|요)$/.test(t[0])).map(t => t[0])));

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
    goCau: ['Viết câu từ nghĩa tiếng Việt', 'Viết', k => k.cau.filter(c => dai(c) < 6).map(c => () => ({ de: 'Viết câu này bằng tiếng Hàn', cau: c[2], hien: c[1], go: c[0], doc: c[0], giai: gCau(c) }))],
    ghepChu: ['Ghép âm tiết thành từ', 'Viết', k => k.tu.filter(t => new Set(t[0].replace(/ /g, '')).size > 1).map(t => () => ({ de: 'Sắp xếp âm tiết thành từ', cau: t[2], hien: t[1], xep: [...t[0].replace(/ /g, '')], doc: t[0], giai: gTu(t), w: t[0] }))],
    dien: ['Điền ngữ pháp', 'Ngữ pháp', k => k.dien.map(d => () => ({ de: 'Điền vào chỗ trống', cau: d[0], dung: d[1], sai: d[2], doc: d[1], giai: KR.mix(d[3]) }))],
    troTu: ['Chọn trợ từ đúng dạng', 'Ngữ pháp', k => k.cau.flatMap(c => {
      const ds = [];
      // Chỉ lấy danh từ có trong bảng từ để không nhầm đuôi động từ với trợ từ
      for (const m of c[0].matchAll(/([가-힣]+)(을|를|은|는|이|가)(?=[ .?!])/g)) {
        if (!DANH_TU().has(m[1])) continue;
        const co = batchim(m[1]) > 0;
        if (co !== '을은이'.includes(m[2])) continue;
        ds.push(() => ({ de: 'Chọn trợ từ đúng dạng', cau: `${c[0].slice(0, m.index + m[1].length)}___${c[0].slice(m.index + m[0].length)}`, dung: m[2], sai: shuffle(co ? ['를', '는', '가'] : ['을', '은', '이']), doc: c[0], giai: `${ko(m[1])} ${co ? 'có' : 'không có'} patchim.<br>${gCau(c)}` }));
      }
      return ds;
    })],
    dienTu: ['Điền từ còn thiếu trong câu', 'Ngữ pháp', k => k.cau.filter(c => dai(c) > 1).map(c => () => {
      const w = c[0].split(' '), i = Math.floor(rnd() * w.length), g = x => x.replace(/[.,?!]/g, ''), dau = w[i].slice(g(w[i]).length);
      const khac = uniq(shuffle(k.cau.filter(x => x !== c).flatMap(x => x[0].split(' ').map(g))).filter(x => x && x !== g(w[i]) && !w.map(g).includes(x) && batchim(x) >= 0), x => x).slice(0, 3);
      const de = w.slice(); de[i] = `___${dau}`;
      return { de: 'Điền từ để câu khớp với nghĩa', cau: de.join(' '), phu: c[2], dung: g(w[i]), sai: khac, doc: c[0], giai: gCau(c) };
    })],
    dich: ['Đọc câu, chọn nghĩa', 'Đọc', k => k.cau.map(c => () => ({ de: 'Câu này nghĩa là gì?', cau: c[0], dung: c[2], sai: nhieuCau(k, c, 2), doc: c[0], giai: gCau(c) }))],
    dungSaiCau: ['Câu và nghĩa: đúng hay sai', 'Đọc', k => k.cau.map(c => () => { const d = rnd() < 0.5; return { de: 'Nghĩa này có đúng không?', cau: c[0], phu: d ? c[2] : nhieuCau(k, c, 2)[0], dung: d ? 'Đúng' : 'Sai', sai: [d ? 'Sai' : 'Đúng'], doc: c[0], giai: gCau(c) }; })],
    docHieu: ['Đọc hiểu đoạn văn', 'Đọc', k => k.bs.flatMap(b => {
      const doan = b.doc.doan.map(c => c[0]).join(' '), h = b.doc.hoi.map(x => () => ({ de: 'Đọc đoạn văn rồi trả lời', doan, cau: x[0], dung: x[1], sai: x[2], giai: `Đáp án: ${KR.mix(x[1])}` }));
      const khac = () => shuffle(KR.lessons.filter(x => x.id !== b.id).flatMap(x => x.doc.doan)).slice(0, 3);
      const y = b.doc.doan.map(c => () => ({ de: 'Ý nào có trong đoạn văn?', doan, cau: 'Chọn ý đúng với đoạn văn.', dung: c[2], sai: khac().map(x => x[2]), giai: gCau(c) }));
      const nt = b.doc.doan.slice(1).map((c, i) => () => ({ de: 'Câu nào đứng ngay sau?', doan, cau: b.doc.doan[i][0], dung: c[0], sai: shuffle(b.doc.doan.filter((x, j) => j !== i && j !== i + 1)).slice(0, 3).map(x => x[0]), giai: gCau(c) }));
      const ht = b.ht.cau.map(c => c[1]).join('<br>');
      const yh = b.ht.cau.map(c => () => ({ de: 'Ý nào có trong hội thoại?', doan: ht, cau: 'Chọn câu nói đúng nghĩa với hội thoại.', dung: c[3], sai: shuffle(KR.lessons.filter(x => x.id !== b.id).flatMap(x => x.ht.cau)).filter(x => x[3] !== c[3] && x[3].length > 12).slice(0, 3).map(x => x[3]), giai: gCau(c.slice(1)) }));
      const trong = b.doc.doan.map(c => () => {
        const w = c[0].split(' '), i = Math.floor(rnd() * w.length), g = x => x.replace(/[.,?!"]/g, ''), t = b.doc.doan.flatMap(x => x[0].split(' ').map(g));
        return { de: 'Chọn từ điền vào câu trong đoạn văn', cau: w.map((x, j) => j === i ? '___' : x).join(' '), phu: c[2], dung: g(w[i]), sai: uniq(shuffle(t.filter(x => x && x !== g(w[i]) && !w.map(g).includes(x))), x => x).slice(0, 3), giai: gCau(c) };
      });
      return h.concat(y, nt, yh, trong);
    })],
    ngheDoan: ['Nghe đoạn văn, trả lời', 'Nghe', k => k.bs.flatMap(b => {
      const doc = b.doc.doan.map(c => c[0]).join(' '), ht = b.ht.cau.map(c => c[1]).join(' ');
      const khac = c => shuffle(KR.lessons.filter(x => x.id !== b.id).flatMap(x => x.cau)).filter(x => x[2] !== c).slice(0, 3).map(x => x[2]);
      return b.doc.hoi.map(h => () => ({ de: 'Nghe đoạn văn rồi trả lời', nghe: doc, cau: h[0], dung: h[1], sai: h[2], giai: `${ko(doc)}` }))
        .concat(b.doc.doan.map(c => () => ({ de: 'Nghe đoạn văn, chọn ý đã nghe', nghe: doc, dung: c[2], sai: khac(c[2]), giai: gCau(c) })), b.ht.cau.map(c => () => ({ de: 'Nghe hội thoại, chọn ý đã nghe', nghe: ht, dung: c[3], sai: khac(c[3]), giai: gCau(c.slice(1)) })),
          b.doc.doan.map(c => () => ({ de: 'Nghe câu trong bài đọc, chọn chữ', nghe: c[0], dung: c[0], sai: shuffle(b.doc.doan.filter(x => x !== c)).slice(0, 3).map(x => x[0]), giai: gCau(c) })));
    })],
    chinhTaCau: ['Chính tả câu', 'Nghe', k => k.cau.filter(c => dai(c) < 6).map(c => () => ({ de: 'Nghe và gõ lại cả câu', nghe: c[0], hien: c[1], phu: c[2], go: c[0], giai: gCau(c) }))],
    dapLai: ['Chọn câu đáp phù hợp', 'Nói', k => k.bs.flatMap(b => b.ht.cau.slice(0, -1).map((c, i) => () => ({ de: 'Người kia nói câu này, bạn đáp thế nào?', nghe: c[1], cau: c[1], phu: c[3], dung: b.ht.cau[i + 1][1], sai: dapKhac(b, b.ht.cau[i + 1][1]).map(x => x[1]), giai: gCau(b.ht.cau[i + 1].slice(1)) })))],
    noiTu: ['Nói từ', 'Nói', k => k.tu.map(t => () => ({ de: 'Nhìn nghĩa, nói từ tiếng Hàn', cau: t[2], hien: t[1], noi: t[0], giai: gTu(t), w: t[0] }))],
    noi: ['Nói theo câu mẫu', 'Nói', k => k.cau.filter(c => dai(c) < 8).map(c => () => ({ de: 'Nghe mẫu rồi nói lại', nghe: c[0], cau: c[0], hien: c[1], noi: c[0], giai: gCau(c) }))],
    noiDich: ['Nhìn tiếng Việt, nói tiếng Hàn', 'Nói', k => k.cau.filter(c => dai(c) < 7).map(c => () => ({ de: 'Nói câu này bằng tiếng Hàn', cau: c[2], hien: c[1], noi: c[0], giai: gCau(c) }))]
  };
  // Lấy n câu. Bài không đủ câu thì thêm câu của các bài ngay trước để ôn lại, sau cùng mới lặp với đáp án nhiễu khác.
  const rong = bs => bs.flatMap(b => b.ht2 ? [b, KR.moRong(b)] : [b]);
  // Đọc hiểu giữ câu hỏi chính lên trước, lấy xen kẽ giữa các đoạn
  const xen = ds => Array.from({ length: Math.max(...ds.map(d => d.length)) }, (_, i) => ds.map(d => d[i])).flat().filter(Boolean);
  function sinh(loai, bs, n, du, mr) {
    const f = LOAI[loai][2], lay = x => { const r = mr ? rong(x) : x; return loai === 'docHieu' ? xen(r.map(b => f(kho([b])))) : shuffle(f(kho(r))); };
    const rieng = lay(bs);
    let out = rieng.slice(0, n);
    if (du && out.length < n) {
      for (let i = KR.lessons.indexOf(bs[0]) - 1, k = 0; i >= 0 && k < 6 && out.length < n; i--, k++) out = out.concat(lay([KR.lessons[i]]).slice(0, n - out.length));
      if (loai === 'xep' && out.length < n) out = out.concat(shuffle(LOAI.ghepChu[2](kho(bs))).slice(0, n - out.length));
      if (loai === 'troTu' && out.length < n) out = out.concat(shuffle(danhTuTro(kho(bs))).slice(0, n - out.length));
      while (out.length && out.length < n) out = out.concat(shuffle(rieng.length ? rieng : out).slice(0, n - out.length));
    }
    return out.map(g => g());
  }
  // Danh từ đứng riêng + trợ từ, dùng khi bài có ít câu
  const danhTuTro = k => k.tu.filter(t => DANH_TU().has(t[0]) && batchim(t[0]) >= 0).flatMap(t => [['을', '를'], ['은', '는'], ['이', '가']].map(([a, b]) => () => {
    const co = batchim(t[0]) > 0, d = co ? a : b;
    return { de: 'Chọn trợ từ đúng dạng', cau: `${t[0]}___`, phu: t[2], dung: d, sai: co ? ['를', '는', '가'] : ['을', '은', '이'], doc: t[0] + d, giai: `${ko(t[0])} ${co ? 'có' : 'không có'} patchim nên dùng ${ko(d)}.` };
  }));
  const tron = (bs, mau) => mau.flatMap(([l, n]) => sinh(l, bs, n, false, true));

  const tronDu = (bs, mau) => mau.flatMap(([l, n]) => sinh(l, bs, n, true, true));

  // Kiểm tra cuối bài: đủ nghe, đọc, ngữ pháp, viết
  const mauBai = bs => tronDu(bs, [['ngheNghia', 4], ['ngheCau', 3], ['tuNghia', 3], ['nghiaTu', 3], ['dien', 5], ['dich', 2], ['xep', 3], ['goTu', 2]]);

  KR.bt = {
    LOAI, seeded, shuffle: a => shuffle(a),
    sinh: (loai, bs, n) => sinh(loai, bs, n),
    // Chạy fn với bộ ngẫu nhiên cố định theo mã
    coDinh(ma, fn) { rnd = seeded(ma); try { return fn(); } finally { rnd = Math.random; } },
    luyen: (loai, bs, n) => sinh(loai, bs, n || 30, true, true),
    tron: (bs, mau) => mau.flatMap(([l, n]) => sinh(l, bs, n, true)),
    chinh: b => mauBai([b]),
    onTap: bs => tron(bs, [['ngheNghia', 5], ['ngheCau', 5], ['tuNghia', 4], ['nghiaTu', 4], ['dien', 8], ['dienTu', 4], ['dich', 4], ['xep', 4], ['goTu', 2]]),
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
