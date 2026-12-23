KR.lessons.push({
  id: 'b2', so: 2, ten: 'Giới thiệu bản thân', han: '자기소개',
  mota: 'Tên, quốc tịch, nghề nghiệp',
  tu: [
    ['저', 'jeo', 'tôi (khiêm nhường, lịch sự)'],
    ['제', 'je', 'của tôi'],
    ['이름', 'ireum', 'tên'],
    ['사람', 'saram', 'người'],
    ['나라', 'nara', 'đất nước'],
    ['베트남', 'beteunam', 'Việt Nam'],
    ['한국', 'hanguk', 'Hàn Quốc', 'Hàn Quốc'],
    ['학생', 'haksaeng', 'học sinh, sinh viên', 'học sinh'],
    ['회사원', 'hoesawon', 'nhân viên công ty', 'hội xã viên'],
    ['의사', 'uisa', 'bác sĩ', 'y sư'],
    ['친구', 'chingu', 'bạn bè', 'thân cựu'],
    ['뭐', 'mwo', 'cái gì'],
    ['어느', 'eoneu', 'nào'],
    ['씨', 'ssi', 'anh, chị (đặt sau tên)', 'thị']
  ],
  np: [
    {
      ten: 'N은/는: nêu chủ đề của câu',
      giai: 'Gắn vào sau danh từ để nói "về N thì...". Danh từ có patchim dùng 은, không có patchim dùng 는.',
      vd: [['저는 학생이에요.', 'jeoneun haksaengieyo', 'Tôi là học sinh.'], ['제 이름은 란이에요.', 'je ireumeun ranieyo', 'Tên tôi là Lan.']]
    },
    {
      ten: 'N이에요/예요: "là N"',
      giai: 'Tiếng Hàn đặt "là" ở cuối câu. Danh từ có patchim dùng 이에요, không có patchim dùng 예요. Câu hỏi giữ nguyên, chỉ lên giọng ở cuối.',
      vd: [['베트남 사람이에요.', 'beteunam saramieyo', 'Tôi là người Việt Nam.'], ['의사예요?', 'uisayeyo', 'Bạn là bác sĩ à?']]
    },
    {
      ten: 'N이/가 아니에요: "không phải là N"',
      giai: 'Có patchim dùng 이, không có patchim dùng 가, rồi thêm 아니에요. Đừng nhầm với 아니요 (không) dùng để trả lời.',
      vd: [['저는 학생이 아니에요.', 'jeoneun haksaengi anieyo', 'Tôi không phải là học sinh.'], ['의사가 아니에요.', 'uisaga anieyo', 'Tôi không phải là bác sĩ.']]
    }
  ],
  ht: {
    canh: 'Min-su hỏi chuyện Lan trong buổi gặp mặt.',
    cau: [
      ['민수', '안녕하세요? 저는 민수예요. 이름이 뭐예요?', 'annyeonghaseyo? jeoneun minsuyeyo. ireumi mwoyeyo', 'Xin chào. Tôi là Min-su. Bạn tên gì?'],
      ['란', '제 이름은 란이에요.', 'je ireumeun ranieyo', 'Tên tôi là Lan.'],
      ['민수', '란 씨는 어느 나라 사람이에요?', 'ran ssineun eoneu nara saramieyo', 'Chị Lan là người nước nào?'],
      ['란', '저는 베트남 사람이에요.', 'jeoneun beteunam saramieyo', 'Tôi là người Việt Nam.'],
      ['민수', '학생이에요?', 'haksaengieyo', 'Chị là sinh viên à?'],
      ['란', '아니요, 학생이 아니에요. 회사원이에요.', 'aniyo, haksaengi anieyo. hoesawonieyo', 'Không, tôi không phải sinh viên. Tôi là nhân viên công ty.']
    ]
  },
  cau: [
    ['저는 베트남 사람이에요.', 'jeoneun beteunam saramieyo', 'Tôi là người Việt Nam.'],
    ['제 이름은 란이에요.', 'je ireumeun ranieyo', 'Tên tôi là Lan.'],
    ['어느 나라 사람이에요?', 'eoneu nara saramieyo', 'Bạn là người nước nào?'],
    ['저는 학생이 아니에요.', 'jeoneun haksaengi anieyo', 'Tôi không phải là học sinh.'],
    ['민수 씨는 제 친구예요.', 'minsu ssineun je chinguyeyo', 'Min-su là bạn tôi.']
  ],
  dien: [
    ['저___ 회사원이에요.', '는', ['은', '가'], 'Tôi là nhân viên công ty. (저 không có patchim)'],
    ['제 이름___ 민수예요.', '은', ['는', '가'], 'Tên tôi là Min-su. (이름 có patchim)'],
    ['저는 학생___.', '이에요', ['예요', '요'], 'Tôi là học sinh. (학생 có patchim)'],
    ['란 씨는 의사___?', '예요', ['이에요', '이'], 'Chị Lan là bác sĩ à? (의사 không có patchim)'],
    ['저는 의사___ 아니에요.', '가', ['이', '은'], 'Tôi không phải là bác sĩ.'],
    ['이름이 ___예요?', '뭐', ['어느', '씨'], 'Bạn tên là gì?']
  ]
});
