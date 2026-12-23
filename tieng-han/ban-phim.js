// Bàn phím tiếng Hàn trên màn hình (bố cục 2 hàng chuẩn) và bộ ghép chữ.
(function () {
  'use strict';
  const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const CAP = { 'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ', 'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ', 'ㅡㅣ': 'ㅢ', 'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ', 'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ', 'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ', 'ㅂㅅ': 'ㅄ' };
  const TACH = Object.fromEntries(Object.entries(CAP).map(([a, b]) => [b, a]));
  const ghep = (c, v, t) => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(t || ''));
  const tach = ch => {
    const n = (ch || ' ').charCodeAt(0) - 0xAC00;
    return n < 0 || n > 11171 ? null : [CHO[Math.floor(n / 588)], JUNG[Math.floor(n % 588 / 28)], JONG[n % 28]];
  };
  function them(s, j) {
    const last = s.slice(-1), head = s.slice(0, -1), p = tach(last);
    if (JUNG.includes(j)) {
      if (CHO.includes(last)) return head + ghep(last, j);
      if (p && !p[2] && CAP[p[1] + j]) return head + ghep(p[0], CAP[p[1] + j]);
      if (p && p[2]) {
        const d = TACH[p[2]];
        return d ? head + ghep(p[0], p[1], d[0]) + ghep(d[1], j) : head + ghep(p[0], p[1]) + ghep(p[2], j);
      }
      return s + j;
    }
    if (p && !p[2] && JONG.includes(j)) return head + ghep(p[0], p[1], j);
    if (p && p[2] && CAP[p[2] + j]) return head + ghep(p[0], p[1], CAP[p[2] + j]);
    return s + j;
  }
  function xoa(s) {
    const head = s.slice(0, -1), p = tach(s.slice(-1));
    if (!p) return head;
    if (p[2]) return head + ghep(p[0], p[1], TACH[p[2]] ? TACH[p[2]][0] : '');
    return head + (TACH[p[1]] ? ghep(p[0], TACH[p[1]][0]) : p[0]);
  }
  const HANG = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ'];
  const SHIFT = { 'ㅂ': 'ㅃ', 'ㅈ': 'ㅉ', 'ㄷ': 'ㄸ', 'ㄱ': 'ㄲ', 'ㅅ': 'ㅆ', 'ㅐ': 'ㅒ', 'ㅔ': 'ㅖ' };
  function gan(host, input) {
    let sh = false;
    const ve = () => {
      host.innerHTML = HANG.map((h, i) => `<div class="kb">${i === 2 ? `<button type="button" data-f="s" aria-pressed="${sh}" aria-label="Phím Shift">⇧</button>` : ''}${[...h].map(x => {
        const y = sh && SHIFT[x] || x; return `<button type="button" lang="ko" data-j="${y}">${y}</button>`;
      }).join('')}${i === 2 ? '<button type="button" data-f="x" aria-label="Xoá">⌫</button>' : ''}</div>`).join('') +
        '<div class="kb"><button type="button" class="cach" data-f="c">Dấu cách</button></div>';
    };
    host.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.f === 's') { sh = !sh; ve(); return; }
      input.value = b.dataset.f === 'x' ? xoa(input.value) : b.dataset.f === 'c' ? input.value + ' ' : them(input.value, b.dataset.j);
      if (sh) { sh = false; ve(); }
    };
    ve();
  }
  KR.banPhim = { gan, them, xoa };
})();
