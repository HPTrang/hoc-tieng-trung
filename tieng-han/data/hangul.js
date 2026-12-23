// Bảng chữ Hangul. Mỗi chữ: c = chữ, say = âm tiết để máy đọc, r = phiên âm,
// vi = gợi ý cách đọc, ex = [từ ví dụ, phiên âm, nghĩa].
// Các chữ cùng "same" đọc giống nhau nên không bao giờ nằm chung một câu trắc nghiệm.
window.KR = { lessons: [] };
KR.hangul = [
  {
    id: 'h1', ten: 'Nguyên âm cơ bản', mota: '10 nguyên âm, học trước tiên',
    note: 'Chữ Hàn viết theo từng khối, mỗi khối là một âm tiết. Nguyên âm không đứng một mình: khi không có phụ âm đầu, ta viết thêm ㅇ (không đọc). Vì vậy ㅏ viết thành 아. Thêm một nét ngắn là thêm âm "i" lướt nhanh ở trước: ㅏ (a) thành ㅑ (ia).',
    items: [
      { c: 'ㅏ', say: '아', r: 'a', vi: 'Như "a" tiếng Việt', ex: ['아이', 'ai', 'em bé'] },
      { c: 'ㅑ', say: '야', r: 'ya', vi: '"i" lướt nhanh sang "a"', ex: ['야구', 'yagu', 'bóng chày'] },
      { c: 'ㅓ', say: '어', r: 'eo', vi: 'Giữa "o" và "ơ", miệng mở, môi không tròn', ex: ['어머니', 'eomeoni', 'mẹ'] },
      { c: 'ㅕ', say: '여', r: 'yeo', vi: '"i" lướt nhanh sang ㅓ', ex: ['여자', 'yeoja', 'phụ nữ'] },
      { c: 'ㅗ', say: '오', r: 'o', vi: 'Như "ô", môi chu tròn', ex: ['오이', 'oi', 'dưa chuột'] },
      { c: 'ㅛ', say: '요', r: 'yo', vi: '"i" lướt nhanh sang "ô"', ex: ['요리', 'yori', 'nấu ăn'] },
      { c: 'ㅜ', say: '우', r: 'u', vi: 'Như "u" tiếng Việt', ex: ['우유', 'uyu', 'sữa'] },
      { c: 'ㅠ', say: '유', r: 'yu', vi: '"i" lướt nhanh sang "u"', ex: ['유리', 'yuri', 'thủy tinh'] },
      { c: 'ㅡ', say: '으', r: 'eu', vi: 'Như "ư", môi kéo ngang', ex: ['그림', 'geurim', 'bức tranh'] },
      { c: 'ㅣ', say: '이', r: 'i', vi: 'Như "i" tiếng Việt', ex: ['이름', 'ireum', 'tên'] }
    ]
  },
  {
    id: 'h2', ten: 'Phụ âm cơ bản', mota: '14 phụ âm, gồm 4 âm bật hơi',
    note: 'Nút nghe đọc phụ âm ghép với ㅏ, ví dụ ㄱ đọc là 가. Bốn chữ ㅋ ㅌ ㅍ ㅊ là âm bật hơi: đặt tay trước miệng phải thấy luồng hơi mạnh. ㄱ ㄷ ㅂ ㅈ ở đầu từ đọc nhẹ; nằm giữa hai nguyên âm thì đọc rung, gần với "g", "đ", "b", "j".',
    items: [
      { c: 'ㄱ', say: '가', r: 'g/k', vi: 'Gần "c/k" nhẹ; giữa từ gần "g"', ex: ['가수', 'gasu', 'ca sĩ'] },
      { c: 'ㄴ', say: '나', r: 'n', vi: 'Như "n"', ex: ['나무', 'namu', 'cây'] },
      { c: 'ㄷ', say: '다', r: 'd/t', vi: 'Gần "t" nhẹ; giữa từ gần "đ"', ex: ['다리', 'dari', 'cầu; chân'] },
      { c: 'ㄹ', say: '라', r: 'r/l', vi: 'Đầu lưỡi chạm nhẹ, giữa "r" và "l"', ex: ['라면', 'ramyeon', 'mì gói'] },
      { c: 'ㅁ', say: '마', r: 'm', vi: 'Như "m"', ex: ['머리', 'meori', 'đầu; tóc'] },
      { c: 'ㅂ', say: '바', r: 'b/p', vi: 'Gần "p" nhẹ; giữa từ gần "b"', ex: ['바다', 'bada', 'biển'] },
      { c: 'ㅅ', say: '사', r: 's', vi: 'Như "x"; trước ㅣ gần "s" cong lưỡi', ex: ['사과', 'sagwa', 'quả táo'] },
      { c: 'ㅇ', say: '아', r: 'câm/ng', vi: 'Đầu âm tiết không đọc; cuối âm tiết đọc "ng"', ex: ['아기', 'agi', 'em bé'] },
      { c: 'ㅈ', say: '자', r: 'j', vi: 'Gần "ch" nhẹ', ex: ['지도', 'jido', 'bản đồ'] },
      { c: 'ㅊ', say: '차', r: 'ch', vi: '"ch" bật hơi mạnh', ex: ['차', 'cha', 'trà; xe'] },
      { c: 'ㅋ', say: '카', r: 'k', vi: '"k" bật hơi mạnh, không phải "kh"', ex: ['커피', 'keopi', 'cà phê'] },
      { c: 'ㅌ', say: '타', r: 't', vi: 'Như "th" tiếng Việt', ex: ['토마토', 'tomato', 'cà chua'] },
      { c: 'ㅍ', say: '파', r: 'p', vi: '"p" bật hơi mạnh, không phải "ph"', ex: ['포도', 'podo', 'nho'] },
      { c: 'ㅎ', say: '하', r: 'h', vi: 'Như "h"', ex: ['하나', 'hana', 'một'] }
    ]
  },
  {
    id: 'h3', ten: 'Phụ âm căng', mota: '5 phụ âm đôi, đọc căng và không bật hơi',
    note: 'Phụ âm căng viết bằng hai chữ giống nhau. Khi đọc, căng cổ họng, không để hơi thoát ra. Người Việt có lợi thế: "c" trong "cá", "t" trong "tá", "ch" trong "chá" rất gần ㄲ ㄸ ㅉ. Hãy nghe và so sánh bộ ba 가 – 카 – 까.',
    soSanh: [['가', '카', '까'], ['다', '타', '따'], ['바', '파', '빠'], ['자', '차', '짜'], ['사', '싸']],
    items: [
      { c: 'ㄲ', say: '까', r: 'kk', vi: 'Như "c" trong "cá"', ex: ['꽃', 'kkot', 'hoa'] },
      { c: 'ㄸ', say: '따', r: 'tt', vi: 'Như "t" trong "tá"', ex: ['딸기', 'ttalgi', 'dâu tây'] },
      { c: 'ㅃ', say: '빠', r: 'pp', vi: '"p" căng, không có hơi', ex: ['빵', 'ppang', 'bánh mì'] },
      { c: 'ㅆ', say: '싸', r: 'ss', vi: '"x" căng và rít mạnh', ex: ['쌀', 'ssal', 'gạo'] },
      { c: 'ㅉ', say: '짜', r: 'jj', vi: 'Như "ch" trong "chá"', ex: ['찌개', 'jjigae', 'món canh hầm'] }
    ]
  },
  {
    id: 'h4', ten: 'Nguyên âm ghép', mota: '11 nguyên âm ghép',
    note: 'Ngày nay người Hàn đọc ㅐ và ㅔ gần như giống nhau; ㅙ, ㅚ, ㅞ cũng vậy. Nghe thì không phân biệt được, nên cần nhớ mặt chữ của từng từ.',
    items: [
      { c: 'ㅐ', say: '애', r: 'ae', vi: 'Như "e"', same: 'e', ex: ['개', 'gae', 'con chó'] },
      { c: 'ㅒ', say: '얘', r: 'yae', vi: '"i" lướt nhanh sang "e"', same: 'ye', ex: ['얘기', 'yaegi', 'câu chuyện'] },
      { c: 'ㅔ', say: '에', r: 'e', vi: 'Giữa "e" và "ê"', same: 'e', ex: ['가게', 'gage', 'cửa hàng'] },
      { c: 'ㅖ', say: '예', r: 'ye', vi: '"i" lướt nhanh sang "ê"', same: 'ye', ex: ['예', 'ye', 'vâng'] },
      { c: 'ㅘ', say: '와', r: 'wa', vi: 'Như "oa"', ex: ['과자', 'gwaja', 'bánh kẹo'] },
      { c: 'ㅙ', say: '왜', r: 'wae', vi: 'Như "oe"', same: 'we', ex: ['왜', 'wae', 'tại sao'] },
      { c: 'ㅚ', say: '외', r: 'oe', vi: 'Gần "uê"', same: 'we', ex: ['회사', 'hoesa', 'công ty'] },
      { c: 'ㅝ', say: '워', r: 'wo', vi: 'Gần "uơ", miệng mở', ex: ['뭐', 'mwo', 'cái gì'] },
      { c: 'ㅞ', say: '웨', r: 'we', vi: 'Như "uê"', same: 'we', ex: ['스웨터', 'seuweteo', 'áo len'] },
      { c: 'ㅟ', say: '위', r: 'wi', vi: 'Như "uy"', ex: ['귀', 'gwi', 'tai'] },
      { c: 'ㅢ', say: '의', r: 'ui', vi: '"ư" lướt nhanh sang "i"', ex: ['의자', 'uija', 'ghế'] }
    ]
  },
  {
    id: 'h5', ten: 'Patchim (phụ âm cuối)', mota: '7 âm cuối và quy tắc nối âm',
    note: 'Patchim là phụ âm nằm dưới đáy khối chữ. Có nhiều cách viết nhưng chỉ đọc thành 7 âm. Quy tắc nối âm: nếu âm tiết sau bắt đầu bằng ㅇ, patchim chuyển sang đó để đọc. Ví dụ 한국어 đọc là [한구거], 이름이 đọc là [이르미].',
    items: [
      { c: '악', say: '악', r: '-k', vi: 'ㄱ ㅋ ㄲ cuối đọc như "c" trong "ác"', ex: ['책', 'chaek', 'sách'] },
      { c: '안', say: '안', r: '-n', vi: 'ㄴ cuối đọc như "n" trong "an"', ex: ['산', 'san', 'núi'] },
      { c: '앋', say: '앋', r: '-t', vi: 'ㄷ ㅌ ㅅ ㅆ ㅈ ㅊ ㅎ cuối đọc như "t" trong "át"', ex: ['옷', 'ot', 'quần áo'] },
      { c: '알', say: '알', r: '-l', vi: 'ㄹ cuối: cong lưỡi chạm vòm miệng và giữ lại', ex: ['물', 'mul', 'nước'] },
      { c: '암', say: '암', r: '-m', vi: 'ㅁ cuối đọc như "m" trong "am"', ex: ['밤', 'bam', 'đêm; hạt dẻ'] },
      { c: '압', say: '압', r: '-p', vi: 'ㅂ ㅍ cuối đọc như "p" trong "áp"', ex: ['밥', 'bap', 'cơm'] },
      { c: '앙', say: '앙', r: '-ng', vi: 'ㅇ cuối đọc như "ng" trong "ang"', ex: ['방', 'bang', 'căn phòng'] }
    ]
  }
];

// Nét chữ theo thứ tự viết, khung 100 x 100
KR.net = {
  'ㅏ': ['M45 10V90', 'M45 50H75'],
  'ㅑ': ['M45 10V90', 'M45 38H75', 'M45 62H75'],
  'ㅓ': ['M25 50H58', 'M58 10V90'],
  'ㅕ': ['M25 38H58', 'M25 62H58', 'M58 10V90'],
  'ㅗ': ['M50 28V66', 'M12 66H88'],
  'ㅛ': ['M36 28V66', 'M64 28V66', 'M12 66H88'],
  'ㅜ': ['M12 36H88', 'M50 36V80'],
  'ㅠ': ['M12 36H88', 'M36 36V80', 'M64 36V80'],
  'ㅡ': ['M12 50H88'],
  'ㅣ': ['M50 10V90'],
  'ㅐ': ['M34 12V88', 'M34 50H64', 'M64 8V92'],
  'ㅒ': ['M34 12V88', 'M34 40H64', 'M34 60H64', 'M64 8V92'],
  'ㅔ': ['M18 50H42', 'M42 12V88', 'M68 8V92'],
  'ㅖ': ['M18 40H42', 'M18 60H42', 'M42 12V88', 'M68 8V92'],
  'ㅘ': ['M33 38V66', 'M8 66H58', 'M70 8V92', 'M70 48H92'],
  'ㅙ': ['M30 38V66', 'M6 66H52', 'M62 12V88', 'M62 48H84', 'M84 8V92'],
  'ㅚ': ['M35 38V66', 'M8 66H64', 'M78 8V92'],
  'ㅝ': ['M8 42H62', 'M35 42V82', 'M52 60H78', 'M78 8V92'],
  'ㅞ': ['M6 42H52', 'M29 42V82', 'M44 60H66', 'M66 12V88', 'M86 8V92'],
  'ㅟ': ['M8 44H64', 'M36 44V82', 'M78 8V92'],
  'ㅢ': ['M8 66H62', 'M78 8V92'],
  'ㄱ': ['M20 20H80V86'],
  'ㄴ': ['M22 15V80H84'],
  'ㄷ': ['M20 20H82', 'M20 20V80H84'],
  'ㄹ': ['M20 18H80V49', 'M20 49H80', 'M20 49V82H84'],
  'ㅁ': ['M22 20V80', 'M22 20H78V80', 'M22 80H78'],
  'ㅂ': ['M24 15V82', 'M76 15V82', 'M24 48H76', 'M24 82H76'],
  'ㅅ': ['M50 15Q46 62 14 86', 'M48 46Q60 72 86 86'],
  'ㅇ': ['M50 18A32 32 0 1 0 50.1 18'],
  'ㅈ': ['M18 22H80Q62 66 16 86', 'M54 54Q66 74 86 86'],
  'ㅊ': ['M50 4V18', 'M18 30H80Q62 70 16 88', 'M54 58Q66 78 86 88'],
  'ㅋ': ['M20 20H80V86', 'M20 50H80'],
  'ㅌ': ['M20 18H82', 'M20 49H80', 'M20 18V82H84'],
  'ㅍ': ['M14 20H86', 'M36 20V80', 'M64 20V80', 'M12 80H88'],
  'ㅎ': ['M50 4V18', 'M18 30H82', 'M50 44A21 21 0 1 0 50.1 44']
};
KR.netDoi = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
