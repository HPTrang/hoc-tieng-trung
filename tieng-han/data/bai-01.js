// Mẫu dữ liệu bài học. tu: [Hàn, phiên âm, nghĩa, gốc Hán Việt?, nhóm đồng nghĩa?]
// cau: [câu Hàn, phiên âm, nghĩa]; dien: [câu có ___, đáp án, [đáp án sai], nghĩa]
KR.lessons.push({
  id: 'b1', so: 1, ten: 'Chào hỏi', han: '인사',
  mota: 'Chào, cảm ơn, xin lỗi, tạm biệt',
  tu: [
    ['안녕하세요', 'annyeonghaseyo', 'xin chào', 'an ninh (안녕)'],
    ['반갑습니다', 'bangapseumnida', 'rất vui được gặp'],
    ['네', 'ne', 'vâng, đúng vậy'],
    ['아니요', 'aniyo', 'không'],
    ['감사합니다', 'gamsahamnida', 'cảm ơn', 'cảm tạ (감사)', 'camon'],
    ['고맙습니다', 'gomapseumnida', 'cảm ơn (từ thuần Hàn)', '', 'camon'],
    ['죄송합니다', 'joesonghamnida', 'xin lỗi (trang trọng)', '', 'xinloi'],
    ['미안해요', 'mianhaeyo', 'xin lỗi (thân mật hơn)', '', 'xinloi'],
    ['괜찮아요', 'gwaenchanayo', 'không sao đâu'],
    ['안녕히 가세요', 'annyeonghi gaseyo', 'tạm biệt (nói với người đi)', '', 'tambiet'],
    ['안녕히 계세요', 'annyeonghi gyeseyo', 'tạm biệt (nói với người ở lại)', '', 'tambiet'],
    ['또 봐요', 'tto bwayo', 'hẹn gặp lại'],
    ['선생님', 'seonsaengnim', 'thầy, cô giáo', 'tiên sinh (선생)']
  ],
  np: [
    {
      ten: 'Hai đuôi câu lịch sự: -요 và -ㅂ니다/습니다',
      giai: 'Người Hàn đổi đuôi câu theo mức độ lịch sự. Đuôi -요 lịch sự, dùng hằng ngày. Đuôi -ㅂ니다/습니다 trang trọng hơn, dùng ở nơi làm việc, khi phát biểu hoặc mới gặp lần đầu. Người mới học cứ dùng hai đuôi này là an toàn.',
      vd: [['미안해요.', 'mianhaeyo', 'Xin lỗi. (hằng ngày)'], ['죄송합니다.', 'joesonghamnida', 'Xin lỗi. (trang trọng)']]
    },
    {
      ten: 'Hai cách nói tạm biệt',
      giai: 'Nhìn xem người kia sẽ làm gì. Người kia đi: nói 안녕히 가세요 (가 là "đi"). Người kia ở lại: nói 안녕히 계세요 (계 là "ở"). Nếu cả hai cùng đi thì cả hai đều nói 안녕히 가세요.',
      vd: [['안녕히 가세요.', 'annyeonghi gaseyo', 'Bạn đi nhé. (người nói ở lại)'], ['안녕히 계세요.', 'annyeonghi gyeseyo', 'Bạn ở lại nhé. (người nói đi)']]
    },
    {
      ten: 'Phát âm: ㅂ đứng trước ㄴ đọc thành "m"',
      giai: 'Trong đuôi -ㅂ니다, patchim ㅂ gặp ㄴ nên đọc thành ㅁ. Vì vậy 감사합니다 đọc là [감사함니다].',
      vd: [['감사합니다.', 'gamsahamnida', 'Cảm ơn.']]
    }
  ],
  ht: {
    canh: 'Lan gặp Min-su lần đầu ở lớp học, nói chuyện xong thì Min-su ra về trước.',
    cau: [
      ['민수', '안녕하세요?', 'annyeonghaseyo', 'Xin chào.'],
      ['란', '안녕하세요! 반갑습니다.', 'annyeonghaseyo! bangapseumnida', 'Xin chào! Rất vui được gặp bạn.'],
      ['민수', '네, 반갑습니다.', 'ne, bangapseumnida', 'Vâng, rất vui được gặp bạn.'],
      ['란', '또 봐요. 안녕히 가세요.', 'tto bwayo. annyeonghi gaseyo', 'Hẹn gặp lại. Bạn đi nhé.'],
      ['민수', '네, 안녕히 계세요.', 'ne, annyeonghi gyeseyo', 'Vâng, bạn ở lại nhé.']
    ]
  },
  cau: [
    ['선생님, 안녕하세요?', 'seonsaengnim, annyeonghaseyo', 'Em chào thầy/cô ạ.'],
    ['네, 반갑습니다.', 'ne, bangapseumnida', 'Vâng, rất vui được gặp.'],
    ['아니요, 괜찮아요.', 'aniyo, gwaenchanayo', 'Không, không sao đâu.'],
    ['선생님, 안녕히 계세요.', 'seonsaengnim, annyeonghi gyeseyo', 'Em chào thầy/cô, em về ạ.']
  ],
  dien: [
    ['Bạn ra về, thầy ở lại. Bạn nói: 안녕히 ___.', '계세요', ['가세요', '봐요'], 'Tạm biệt (người kia ở lại).'],
    ['Khách ra về, bạn ở lại. Bạn nói: 안녕히 ___.', '가세요', ['계세요', '해요'], 'Tạm biệt (người kia đi).'],
    ['또 ___.', '봐요', ['가세요', '합니다'], 'Hẹn gặp lại.'],
    ['Ai đó nói "미안해요". Bạn đáp: ___.', '괜찮아요', ['반갑습니다', '안녕하세요'], 'Không sao đâu.']
  ]
});
