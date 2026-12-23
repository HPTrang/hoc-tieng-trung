KR.lessons.push({
  id: 'b3', so: 3, ten: 'Số đếm và mua hàng', han: '숫자',
  mota: 'Hai hệ số đếm, hỏi giá, gọi số lượng',
  tu: [
    ['일', 'il', '1 (số Hán Hàn)', 'nhất'],
    ['이', 'i', '2 (số Hán Hàn)', 'nhị'],
    ['삼', 'sam', '3 (số Hán Hàn)', 'tam'],
    ['사', 'sa', '4 (số Hán Hàn)', 'tứ'],
    ['오', 'o', '5 (số Hán Hàn)', 'ngũ'],
    ['육', 'yuk', '6 (số Hán Hàn)', 'lục'],
    ['칠', 'chil', '7 (số Hán Hàn)', 'thất'],
    ['팔', 'pal', '8 (số Hán Hàn)', 'bát'],
    ['구', 'gu', '9 (số Hán Hàn)', 'cửu'],
    ['십', 'sip', '10 (số Hán Hàn)', 'thập'],
    ['백', 'baek', '100', 'bách'],
    ['천', 'cheon', '1.000', 'thiên'],
    ['만', 'man', '10.000', 'vạn'],
    ['하나', 'hana', '1 (số thuần Hàn)'],
    ['둘', 'dul', '2 (số thuần Hàn)'],
    ['셋', 'set', '3 (số thuần Hàn)'],
    ['넷', 'net', '4 (số thuần Hàn)'],
    ['다섯', 'daseot', '5 (số thuần Hàn)'],
    ['여섯', 'yeoseot', '6 (số thuần Hàn)'],
    ['일곱', 'ilgop', '7 (số thuần Hàn)'],
    ['여덟', 'yeodeol', '8 (số thuần Hàn)'],
    ['아홉', 'ahop', '9 (số thuần Hàn)'],
    ['열', 'yeol', '10 (số thuần Hàn)'],
    ['개', 'gae', 'cái (từ đếm đồ vật)'],
    ['원', 'won', 'won (tiền Hàn)'],
    ['이거', 'igeo', 'cái này'],
    ['얼마', 'eolma', 'bao nhiêu (tiền)'],
    ['물', 'mul', 'nước'],
    ['주세요', 'juseyo', 'cho tôi, làm ơn']
  ],
  np: [
    {
      ten: 'Khi nào dùng hệ số nào?',
      giai: 'Số Hán Hàn (일, 이, 삼) dùng cho tiền, ngày tháng, phút, số điện thoại. Âm đọc khá gần Hán Việt nên dễ nhớ. Số thuần Hàn (하나, 둘, 셋) dùng để đếm đồ vật, đếm người, nói giờ và tuổi.',
      vd: [['삼천 원', 'samcheon won', '3.000 won'], ['세 개', 'se gae', '3 cái']]
    },
    {
      ten: 'Số đếm đổi dạng trước từ đếm',
      giai: 'Trước 개 và các từ đếm khác: 하나 thành 한, 둘 thành 두, 셋 thành 세, 넷 thành 네. Từ 5 đến 10 giữ nguyên.',
      vd: [['한 개', 'han gae', '1 cái'], ['두 개', 'du gae', '2 cái'], ['다섯 개', 'daseot gae', '5 cái']]
    },
    {
      ten: 'Ghép số lớn',
      giai: 'Ghép giống Hán Việt: 이십 là "nhị thập" (20), 십오 là "thập ngũ" (15). Khác tiếng Việt, người Hàn đếm theo đơn vị vạn: 10.000 là 만 (thường không nói 일만), 50.000 là 오만.',
      vd: [['이십오', 'isibo', '25'], ['만 원', 'man won', '10.000 won'], ['오만 원', 'oman won', '50.000 won']]
    },
    {
      ten: 'N 주세요: "cho tôi N"',
      giai: 'Dùng khi mua hàng, gọi món. Thứ tự là món đồ, số lượng, rồi 주세요.',
      vd: [['물 주세요.', 'mul juseyo', 'Cho tôi nước.'], ['이거 두 개 주세요.', 'igeo du gae juseyo', 'Cho tôi hai cái này.']]
    }
  ],
  ht: {
    canh: 'Lan mua đồ ở cửa hàng, nói chuyện với nhân viên (직원).',
    cau: [
      ['란', '이거 얼마예요?', 'igeo eolmayeyo', 'Cái này bao nhiêu tiền?'],
      ['직원', '삼천 원이에요.', 'samcheon wonieyo', '3.000 won ạ.'],
      ['란', '두 개 주세요.', 'du gae juseyo', 'Cho tôi hai cái.'],
      ['직원', '네, 육천 원이에요.', 'ne, yukcheon wonieyo', 'Vâng, 6.000 won ạ.'],
      ['란', '여기 있어요.', 'yeogi isseoyo', 'Đây ạ.'],
      ['직원', '감사합니다. 안녕히 가세요.', 'gamsahamnida. annyeonghi gaseyo', 'Cảm ơn. Chào quý khách.']
    ]
  },
  cau: [
    ['이거 두 개 주세요.', 'igeo du gae juseyo', 'Cho tôi hai cái này.'],
    ['이거 만 원이에요.', 'igeo man wonieyo', 'Cái này 10.000 won.'],
    ['이거 한 개 주세요.', 'igeo han gae juseyo', 'Cho tôi một cái này.'],
    ['네, 오천 원이에요.', 'ne, ocheon wonieyo', 'Vâng, 5.000 won ạ.']
  ],
  dien: [
    ['이거 ___ 개 주세요. (2 cái)', '두', ['둘', '이'], 'Cho tôi hai cái này.'],
    ['___ 개 주세요. (1 cái)', '한', ['하나', '일'], 'Cho tôi một cái.'],
    ['이거 ___예요?', '얼마', ['개', '원'], 'Cái này bao nhiêu tiền?'],
    ['___ 원이에요. (3.000 won)', '삼천', ['셋천', '삼백'], '3.000 won.'],
    ['___ 원이에요. (10.000 won)', '만', ['천', '백'], '10.000 won.'],
    ['물 ___.', '주세요', ['얼마예요', '있어요'], 'Cho tôi nước.']
  ]
});
