// Kho luyện IELTS: dạng đề, kết hợp từ, diễn đạt lại, lỗi hay gặp, đề Viết và Nói
IELTS_GUIDE.push(
{ id:'ig-6', t:'5 dạng đề Task 2', d:'Nhận ra dạng đề và chọn bố cục', guide:[
 ['Đồng ý hay không','Đề hỏi: To what extent do you agree or disagree?',['Chọn rõ một phía, hoặc đồng ý một phần nhưng phải nói rõ phần nào','Thân 1: lý do mạnh nhất. Thân 2: lý do thứ hai, hoặc nhượng bộ rồi bác lại','Câu nêu quan điểm: I largely agree with this view, although...']],
 ['Bàn hai quan điểm','Đề hỏi: Discuss both views and give your own opinion.',['Thân 1: quan điểm thứ nhất và lý do. Thân 2: quan điểm thứ hai','Ý kiến của bạn phải có từ mở bài và nhắc lại ở kết']],
 ['Lợi và hại','Đề hỏi: Do the advantages outweigh the disadvantages?',['Không chỉ liệt kê: phải nói bên nào nặng hơn và vì sao','Viết bên yếu trước, bên mạnh sau']],
 ['Nguyên nhân và giải pháp','Đề hỏi: What are the causes? What can be done?',['Mỗi giải pháp nên khớp với một nguyên nhân đã nêu','Nói ai làm và làm thế nào, tránh "government should do something"']],
 ['Hai câu hỏi trực tiếp','Đề có hai câu hỏi khác nhau, ví dụ: Why is this? Is it a positive or negative development?',['Mỗi thân bài trả lời đúng một câu hỏi','Trả lời ngắn cả hai câu ngay ở mở bài']]],
 q:`ask|"To what extent do you agree or disagree?" Bài viết cần gì nhất?|Quan điểm rõ và nhất quán|Danh sách lợi và hại|Số liệu thống kê|Đổi quan điểm giữa bài làm mất điểm trả lời đề.
ask|"Discuss both views and give your own opinion". Nên nêu ý kiến ở đâu?|Mở bài và kết bài|Chỉ câu cuối|Không cần nêu|Người đọc phải biết quan điểm của bạn từ đầu.
ask|"Do the advantages outweigh the disadvantages?" Câu nào trả lời đúng?|I believe the benefits are considerably greater.|There are advantages and disadvantages.|Advantages are good for people.|Phải nói bên nào nặng hơn.
ask|Đề hỏi nguyên nhân và giải pháp. Bạn viết ba nguyên nhân, không có giải pháp. Kết quả?|Thiếu một nửa yêu cầu|Vẫn đủ|Được cộng điểm|Phải trả lời mọi phần của đề.
ask|"Why is this happening? Is it a positive development?" là dạng nào?|Hai câu hỏi trực tiếp|Lợi và hại|Bàn hai quan điểm|Mỗi thân bài trả lời một câu.` },
{ id:'ig-7', t:'Các dạng câu hỏi Reading còn lại', d:'YES/NO, ghép tiêu đề, tìm đoạn, ghép vế câu', guide:[
 ['YES, NO, NOT GIVEN','Giống TRUE, FALSE nhưng hỏi ý kiến của tác giả, không hỏi sự thật.',['Tìm từ thể hiện thái độ: unfortunately, it would be wrong to, surprisingly','Ý kiến của người khác được trích trong bài không phải là của tác giả']],
 ['Ghép tiêu đề đoạn','Có nhiều tiêu đề hơn số đoạn.',['Đọc cả đoạn rồi tự nói ý chính bằng 5 từ, sau đó mới nhìn tiêu đề','Làm đoạn dễ trước, gạch tiêu đề đã dùng','Tiêu đề đúng bao trùm cả đoạn, không chỉ một câu']],
 ['Thông tin nằm ở đoạn nào','Câu trả lời không theo thứ tự bài, và một đoạn có thể dùng hai lần.',['Để dạng này làm sau cùng, khi đã quen bài','Chú ý danh từ chung: an example of, a reason for, a comparison between']],
 ['Ghép vế câu','Vế sau phải đúng cả ngữ pháp lẫn ý.',['Tìm vế đầu trong bài trước, rồi mới xem các lựa chọn','Loại lựa chọn đúng về đời thực nhưng bài không nói']]],
 q:`ask|Bài: "Some critics call the plan a waste. In fact, it has saved money." Câu: "The writer thinks the plan is a waste."|NO|YES|NOT GIVEN|Đó là ý của critics. Tác giả nói ngược lại.
ask|Khi ghép tiêu đề, một tiêu đề có đúng từ xuất hiện trong đoạn thì sao?|Có thể là bẫy, cần kiểm tra ý chính|Chắc chắn đúng|Chắc chắn sai|Trùng từ chưa chắc trùng ý.
ask|Dạng "Which paragraph contains..." nên làm khi nào?|Sau cùng|Đầu tiên|Bỏ qua|Lúc đó bạn đã đọc bài nhiều lần nên tìm nhanh hơn.
ask|"Hardly anyone supported the idea" tương đương câu nào?|Very few people supported it.|Most people supported it.|It was hard to support it.|hardly anyone nghĩa là gần như không ai.
ask|YES/NO/NOT GIVEN khác TRUE/FALSE/NOT GIVEN ở đâu?|Hỏi ý kiến tác giả|Luôn khó hơn|Không có NOT GIVEN|Cách làm giống nhau, chỉ khác là hỏi quan điểm.` });
IELTS_T1.push(
{ id:'it-5', t:'Task 1: biểu đồ tròn', d:'Tỉ lệ và phần của tổng thể', cmd:'The charts below show the sources of electricity in one country in 1990 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
 chart:{ type:'pie', unit:'%', x:['1990','2020'], s:[['Coal',[58,21]],['Gas',[17,30]],['Nuclear',[20,18]],['Renewables',[5,31]]] },
 lang:[['made up more than half of','chiếm hơn một nửa của'],['a fifth of','một phần năm của'],['The proportion of ... fell to','tỉ lệ ... giảm xuống còn'],['a sixfold increase','tăng gấp sáu lần'],['overtook','vượt qua'],['remained relatively stable','tương đối ổn định']],
 model:['The two pie charts compare the sources from which one country generated its electricity in 1990 and 2020.','Overall, the country became much less dependent on coal, which was by far the largest source at the beginning of the period. By 2020 it had been overtaken by renewables and gas, while the contribution of nuclear power remained relatively stable.','In 1990, coal made up well over half of all electricity (58%). Nuclear power provided a fifth of the total and gas a slightly smaller share, at 17%. Renewable sources played only a minor role, accounting for one unit in twenty.','Thirty years later, the pattern was very different. The proportion of electricity produced from coal had fallen to 21%, roughly a third of its former level. Renewables, by contrast, had seen a sixfold increase to 31%, which made them the leading source, just ahead of gas, whose share had grown to 30%. Nuclear power had declined slightly, by two percentage points, and was now the least important of the four.'] },
{ id:'it-6', t:'Task 1: bảng số liệu', d:'Chọn số đáng nói trong nhiều số', cmd:'The table below shows the average number of books borrowed per person each year from public libraries in four towns. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
 chart:{ type:'table', unit:' cuốn', x:['2005','2010','2015','2020'], s:[['Alford',[9,8,6,4]],['Burnley Park',[5,5,6,6]],['Carton',[12,11,11,10]],['Denby',[3,4,6,8]]] },
 lang:[['the highest figure throughout','con số cao nhất trong suốt giai đoạn'],['more than halved','giảm hơn một nửa'],['showed the opposite trend','có xu hướng ngược lại'],['changed very little','thay đổi rất ít'],['stood at','ở mức'],['the gap narrowed','khoảng cách thu hẹp']],
 model:['The table gives information about how many books were borrowed per person from public libraries in four towns between 2005 and 2020.','Overall, borrowing declined in two of the towns and increased in the other two. Residents of Carton borrowed the most books throughout the period, but the gap between the towns became narrower.','In 2005, the average person in Carton borrowed twelve books a year. Although this figure fell gradually, it still stood at ten in 2020. The decrease was much sharper in Alford, where the number more than halved, from nine books to four, so that the town moved from second place to last.','Denby showed the opposite trend. It began with the lowest average, at only three books per person, but the figure doubled within ten years and reached eight in 2020, the second highest of the four. In Burnley Park, borrowing changed very little, rising from five books in the first half of the period to six in the second.'] });
// câu có chỗ trống|đúng|sai|sai|nghĩa
const BANK_COL = `____ a decision|make|do|take part|đưa ra quyết định
____ progress|make|do|get up|tiến bộ
____ research into something|carry out|make|build|tiến hành nghiên cứu
____ attention to detail|pay|give out|spend|chú ý đến chi tiết
____ a solution|find|discover out|catch|tìm giải pháp
____ an important role in|play|do|act|đóng vai trò quan trọng trong
____ responsibility for|take|make|do|chịu trách nhiệm về
____ advantage of an opportunity|take|make|have|tận dụng cơ hội
____ measures to reduce waste|take|do|make up|thực hiện biện pháp giảm rác
____ a problem|tackle|attack on|answer|giải quyết vấn đề
____ an impact on|have|make|do|có tác động đến
____ awareness of an issue|raise|rise|grow|nâng cao nhận thức về một vấn đề
____ a crime|commit|make|do|phạm tội
____ knowledge|acquire|learn|study|tiếp thu kiến thức
____ a need|meet|reach|touch|đáp ứng nhu cầu
____ a goal|achieve|arrive|success|đạt mục tiêu
____ the benefits|reap|harvest up|collect up|gặt hái lợi ích
____ a balance between work and family|strike|hit|do|cân bằng công việc và gia đình
____ pressure on public services|put|make|do|gây áp lực lên dịch vụ công
____ a living|earn|win|do|kiếm sống
____ a risk|run|make|do|chịu rủi ro
____ to a conclusion|come|arrive|get up|đi đến kết luận
____ rise to conflict|give|make|take|gây ra xung đột
____ a habit|break|destroy|stop off|bỏ một thói quen
a ____ increase|sharp|thick|tall|mức tăng mạnh
a ____ smoker|heavy|big|strong|người nghiện thuốc nặng
____ rain|heavy|strong|big|mưa to
a ____ majority of people|vast|strong|heavy|đại đa số người dân
a ____ standard of living|high|tall|big|mức sống cao
a ____ -reaching change|far|long|wide|thay đổi sâu rộng
____ aware of the danger|fully|heavily|strongly|nhận thức đầy đủ về mối nguy
____ recommended|highly|heavily|thickly|rất nên dùng
____ dependent on imports|heavily|largely to|tightly|phụ thuộc nặng vào nhập khẩu
____ different from|completely|heavily|strongly|hoàn toàn khác với
be ____ to happen|likely|probably|maybe|có khả năng xảy ra
result ____ higher prices|in|to|for|dẫn đến giá cao hơn
an increase ____ demand|in|of|on|sự gia tăng nhu cầu
a solution ____ the problem|to|of|for to|giải pháp cho vấn đề
have access ____ clean water|to|with|of|được dùng nước sạch
be responsible ____ the damage|for|of|to|chịu trách nhiệm về thiệt hại`;
// câu gốc|câu cùng nghĩa|sai|sai|giải thích
const BANK_PARA = `Few students failed the exam.|Most students passed.|Many students failed.|A few students passed.|few (không có a) nghĩa là hầu như không.
The price doubled in ten years.|It cost twice as much a decade later.|The price fell by half in ten years.|It rose by ten per cent.|doubled = twice as much; ten years = a decade.
Smoking is prohibited in the building.|You are not allowed to smoke inside.|Smoking is not recommended inside.|You must smoke inside.|prohibited = not allowed.
The bridge was closed because of the storm.|Bad weather caused the closure of the bridge.|The bridge was destroyed in the storm.|The storm began after the bridge closed.|closed thành danh từ closure.
She has no intention of moving.|She does not plan to move.|She is not able to move.|She moved unintentionally.|intention = plan.
The museum attracts visitors of all ages.|Both young and old people go to the museum.|The museum is very old.|Only adults visit the museum.|of all ages = young and old.
Water is scarce in the region.|There is a shortage of water there.|Water there is dangerous.|The region has plenty of water.|scarce = shortage.
The results were contrary to expectations.|The findings were surprising.|The findings were as predicted.|Nobody expected any results.|contrary to = ngược với.
It is virtually impossible to predict earthquakes.|Earthquakes can hardly be predicted.|Computers can predict earthquakes.|Earthquakes are easy to predict.|virtually = gần như.
The company was founded by two sisters.|Two sisters set up the business.|Two sisters bought the business.|Two sisters work for the company.|founded = set up.
Employees may work from home on Fridays.|Staff can do their jobs remotely once a week.|Staff must stay at home on Fridays.|Staff do not work on Fridays.|may = được phép.
The law came into force in 2015.|The law took effect in 2015.|The law was cancelled in 2015.|The law was first discussed in 2015.|came into force = took effect.
He seldom eats meat.|He rarely has meat.|He never has meat.|He often has meat.|seldom = rarely, chưa phải never.
Children benefit from outdoor play.|Playing outside is good for children.|Children prefer to play outside.|Children pay to play outside.|benefit from = tốt cho.
The population has remained stable.|The number of inhabitants has hardly changed.|The population has grown steadily.|The people are calm.|stable = không đổi, khác steadily.
Only a minority support the plan.|Less than half of people are in favour.|Everyone supports the plan.|Most people are in favour.|minority = dưới một nửa.
The medicine has no known side effects.|No harmful results of the drug have been found.|The medicine does not work.|Nobody knows the medicine.|side effects = tác dụng phụ.
Demand exceeds supply.|People want more than is available.|There is more than people want.|Supply and demand are equal.|exceeds = vượt quá.
The two methods are equally effective.|Neither method is better than the other.|Neither method works.|One method is slightly better.|equally = như nhau.
The author was initially sceptical.|At first, the writer had doubts.|The writer was finally convinced by doubts.|The writer never believed it.|initially = at first; sceptical = có nghi ngờ.
The decline was gradual.|It decreased little by little.|It dropped suddenly.|It rose slowly.|gradual = little by little.
Parking is free of charge for residents.|Local people do not pay to park.|Local people cannot park.|There is always space for residents.|free of charge = không mất tiền.
The work was abandoned due to lack of funds.|They stopped because there was not enough money.|They finished the work cheaply.|The money was lost at work.|lack of funds = thiếu tiền.
All but one of the experiments succeeded.|A single experiment failed.|Only one experiment succeeded.|All the experiments succeeded.|all but one = tất cả trừ một.`;
// sai|đúng|giải thích
const BANK_ERR = `People is more busy than before.|People are busier than before.|people là số nhiều; busy có so sánh hơn là busier.
I very like this city.|I really like this city.|very không đứng trước động từ.
Although it is expensive, but many people buy it.|Although it is expensive, many people buy it.|Đã có although thì bỏ but.
Children need more informations.|Children need more information.|information không đếm được.
The government should provide a good educations.|The government should provide a good education.|a đi với danh từ số ít.
There have many cars in the city.|There are many cars in the city.|"Có" ở đâu đó là there is/are.
Nowadays, people depend to technology.|Nowadays, people depend on technology.|depend on.
In my opinion, I think that cars should be banned.|I think that cars should be banned.|in my opinion và I think trùng nghĩa.
The number of tourists have increased.|The number of tourists has increased.|the number of đi với động từ số ít.
Many people lack of money.|Many people lack money.|lack là động từ thì không có of.
We should discuss about this problem.|We should discuss this problem.|discuss không có about.
He suggested me to study abroad.|He suggested that I study abroad.|suggest không đi với người + to V.
Parents should not let children to use phones.|Parents should not let children use phones.|let + người + động từ nguyên mẫu.
Most of students work part-time.|Most students work part-time.|most of cần the: most of the students.
It is a good chance for improve skills.|It is a good chance to improve skills.|chance to + V.
Life in the city is more cheaper.|Life in the city is cheaper.|Không dùng more với tính từ đã có -er.
The problem become more serious every year.|The problem becomes more serious every year.|Chủ ngữ số ít, hiện tại đơn thêm s.
Because the traffic is heavy. People are late.|Because the traffic is heavy, people are late.|because + mệnh đề không đứng một mình thành câu.
Technology effects our lives.|Technology affects our lives.|affect là động từ, effect là danh từ.
Young people spend much time to play games.|Young people spend a lot of time playing games.|spend time + V-ing.
Everyone have the right to education.|Everyone has the right to education.|everyone đi với động từ số ít.
The advantages is greater than the drawbacks.|The advantages are greater than the drawbacks.|advantages là số nhiều.
Governments should to invest in health.|Governments should invest in health.|should + động từ nguyên mẫu, không to.
Last year, the price has increased sharply.|Last year, the price increased sharply.|Mốc quá khứ đã xong dùng quá khứ đơn.
It is depend on the situation.|It depends on the situation.|depend là động từ thường, không có be.
The rich peoples pay more tax.|The rich pay more tax.|the rich đã nghĩa là người giàu.
This is one of the biggest problem.|This is one of the biggest problems.|one of + danh từ số nhiều.
Students who works hard succeed.|Students who work hard succeed.|who thay cho students, số nhiều.
Despite it was raining, the match continued.|Although it was raining, the match continued.|despite + danh từ; có mệnh đề thì dùng although.
Pollution is harmful for the health.|Pollution is harmful to health.|harmful to; health nói chung không có the.`;
// loại|đề|ý thứ nhất|ý thứ hai
const BANK_W2 = `1|Employers should give more importance to social skills than to academic qualifications. To what extent do you agree or disagree?|Kỹ năng mềm quyết định làm việc nhóm, chăm khách, và khó dạy hơn kiến thức|Nghề như bác sĩ, kỹ sư không thể thiếu bằng cấp
1|Children should not be given homework. To what extent do you agree or disagree?|Bài tập nhiều làm mất giờ ngủ, chơi, và thiệt cho trẻ không có ai kèm|Ôn lại ngắn giúp nhớ lâu và tập tính tự giác
1|All public transport should be free. To what extent do you agree or disagree?|Bớt xe riêng, giúp người thu nhập thấp|Tiền thuế lớn; chất lượng và số chuyến mới là điều kéo người đi
1|It is better to learn about other cultures by reading than by travelling. To what extent do you agree or disagree?|Đọc rẻ, sâu, nhiều góc nhìn|Đi mới có tiếp xúc trực tiếp, phá định kiến
1|Zoos have no place in the modern world. To what extent do you agree or disagree?|Nuôi nhốt gây khổ, video có thể thay|Nhân giống loài hiếm, gây quỹ bảo tồn
1|Rich countries should accept more responsibility for climate change. To what extent do you agree or disagree?|Họ thải nhiều nhất trong lịch sử và có tiền|Nước đang phát triển cũng cần hành động, nên hỗ trợ công nghệ
2|Some people prefer to live in the same place all their lives. Others like to move. Discuss both views and give your own opinion.|Ở một nơi: gắn bó, có hỗ trợ của gia đình|Chuyển đi: cơ hội, tự lập, mở rộng tầm nhìn
2|Some think that competition is good for children. Others believe that cooperation matters more. Discuss both views and give your own opinion.|Cạnh tranh tạo động lực và sức bật|Hợp tác là kỹ năng dùng cả đời, ít gây áp lực
2|Some people believe that museums should be entertaining. Others think that their purpose is to educate. Discuss both views and give your own opinion.|Vui thì mới kéo được khách trẻ|Quá vui thì mất chiều sâu; hai mục đích có thể kết hợp
2|Some say that famous people should be examples to others. Others think that their private lives are their own business. Discuss both views and give your own opinion.|Người trẻ bắt chước họ, họ hưởng lợi từ hình ảnh|Tài năng không đồng nghĩa đạo đức; quyền riêng tư
2|Some believe that new buildings should follow a traditional style. Others prefer modern design. Discuss both views and give your own opinion.|Giữ bản sắc và cảnh quan|Đáp ứng nhu cầu mới, tiết kiệm năng lượng
2|Some people think that parents should teach children to be good members of society. Others believe that school is the place to learn this. Discuss both views and give your own opinion.|Cha mẹ là hình mẫu đầu tiên|Trường cho trẻ sống với người khác mình
3|In some countries, more people are living alone than ever before. Do the advantages outweigh the disadvantages?|Tự do, tự lập|Cô đơn, tốn nhà ở và năng lượng hơn
3|Many students take a year off between school and university. Do the advantages outweigh the disadvantages?|Trưởng thành, biết mình muốn gì, có tiền|Mất đà học, có thể không quay lại
3|More and more people are buying goods online instead of in shops. Do the advantages outweigh the disadvantages?|Tiện, rẻ, nhiều lựa chọn|Cửa hàng địa phương đóng cửa, rác bao bì
3|Some companies allow employees to work four days a week. Do the advantages outweigh the disadvantages?|Khoẻ hơn, tập trung hơn, dễ giữ người giỏi|Khó áp dụng cho bệnh viện, dịch vụ
3|English is becoming the main language of science and business. Do the advantages outweigh the disadvantages?|Trao đổi nhanh, hợp tác quốc tế|Thiệt cho người không nói tiếng Anh, ngôn ngữ khác mất vị thế
3|Artificial intelligence is increasingly used in medicine. Do the advantages outweigh the disadvantages?|Phát hiện bệnh sớm, giúp nơi thiếu bác sĩ|Lỗi khó giải thích, lộ dữ liệu, ai chịu trách nhiệm
4|Many young people today do not get enough sleep. What are the causes, and what can be done about it?|Điện thoại, áp lực học, giờ vào lớp sớm|Vào học muộn hơn, cất điện thoại ngoài phòng, giảm bài tập
4|In many countries, people throw away large amounts of food. What are the causes, and what can be done about it?|Mua quá nhiều, tiêu chuẩn hình thức, hiểu sai hạn dùng|Ghi nhãn rõ, tặng đồ thừa, lên kế hoạch bữa ăn
4|Fewer young people are interested in becoming teachers. What are the causes, and what can be done about it?|Lương thấp, việc nhiều, ít được tôn trọng|Tăng lương, giảm giấy tờ, hỗ trợ giáo viên mới
4|Many old people suffer from loneliness. What are the causes, and what can be done about it?|Con cái ở xa, bạn mất, đi lại khó|Câu lạc bộ, tình nguyện viên, nhà ở nhiều thế hệ
4|Traffic accidents are increasing in many cities. What are the causes, and what can be done about it?|Dùng điện thoại, chạy nhanh, đường kém|Phạt nghiêm, làn riêng, dạy lái xe tốt hơn
4|Many species of animals are disappearing. What are the causes, and what can be done about it?|Mất rừng, săn bắt, khí hậu|Khu bảo tồn, chặn buôn bán, trả tiền cho dân giữ rừng
5|Many people now spend more time with their phones than with their families. Why is this? Is it a positive or negative development?|Ứng dụng thiết kế để giữ chân, công việc theo về nhà|Phần lớn tiêu cực, dù giúp giữ liên lạc với người ở xa
5|In some countries, people can choose from a very wide range of products. Is there too much choice? What effects does this have?|Đồng ý phần nào: tốn thời gian, dễ hối hận|Có lợi khi có cạnh tranh và nhu cầu riêng
5|People are doing more of their own repairs and home projects. Why is this? Is it a positive or negative development?|Video hướng dẫn, dịch vụ đắt, thích tự làm|Tích cực: ít rác, có kỹ năng; nhưng điện, gas thì nguy hiểm
5|Many adults continue to play video games. Why is this? Is it a positive or negative development?|Lớn lên cùng trò chơi, giải toả căng thẳng, chơi với bạn|Vô hại nếu điều độ, đáng lo khi thay thế giấc ngủ và vận động
5|News is increasingly delivered in very short videos. Why is this? What problems does it cause?|Người xem ít thời gian, nền tảng ưu tiên video ngắn|Thiếu bối cảnh, tin sai lan nhanh; cần dạy kiểm chứng
5|In many cities, local shops are closing. Why is this? How does it affect the community?|Mua sắm trên mạng, tiền thuê cao|Mất việc làm, mất chỗ gặp gỡ, người già khó mua đồ`;
const W2_T = { 1: 'Đồng ý hay không', 2: 'Bàn hai quan điểm', 3: 'Lợi và hại', 4: 'Nguyên nhân và giải pháp', 5: 'Hai câu hỏi' };
// thẻ Part 2|gạch đầu dòng|câu Part 3; câu Part 3
const BANK_S2 = `Describe a person who taught you something useful.|who the person is; what they taught you; how they taught you; why it was useful|What makes a good teacher?; Can people teach themselves anything today?
Describe a time when you helped someone.|who you helped; why they needed help; what you did; how you felt afterwards|Why do some people volunteer?; Are people in cities less willing to help?
Describe a book that you enjoyed.|what it is about; when you read it; why you chose it; why you enjoyed it|Will printed books survive?; How can parents encourage children to read?
Describe a meal that you remember well.|where you had it; who you were with; what you ate; why you remember it|Is it important for families to eat together?; How have eating habits changed in your country?
Describe a journey that did not go as planned.|where you were going; what went wrong; what you did; how it ended|Why do people enjoy travelling?; Should governments limit the number of tourists?
Describe a small success that made you proud.|what it was; how you achieved it; who you told; why you were proud|How should success be measured?; Do parents praise children too much?
Describe a quiet place you like to go to.|where it is; how you found it; what you do there; why you like it|Is it harder to find quiet in modern life?; How does noise affect people?
Describe a piece of good news you received.|what the news was; how you received it; who you shared it with; why it was good|Do people prefer good or bad news in the media?; How do people share news today?
Describe a habit you would like to change.|what the habit is; when it began; how it affects you; how you could change it|Why are bad habits hard to break?; Are habits formed in childhood?
Describe a historical place in your country.|where it is; what happened there; when you visited it; why it is important|Should old buildings be protected?; How can history be made interesting?
Describe a time when you changed your mind.|what you first thought; what made you change; what you did; how you feel about it now|Is changing your mind a sign of weakness?; What influences people's opinions?
Describe a film or series that made you think.|what it was about; when you watched it; who you watched it with; what it made you think about|Can films change society?; Why do people like sad stories?
Describe a friend you have known for a long time.|how you met; what you do together; how you are different; why you are still friends|Is it easier to make friends when you are young?; Can online friendships be real?
Describe a time when you made a mistake.|what the mistake was; why you made it; what happened; what you learned|Should companies punish mistakes?; Do people learn more from failure or success?
Describe something you bought that was a waste of money.|what it was; why you bought it; what was wrong with it; what you did with it|Why do people buy things they do not need?; Should children be taught about money?
Describe a sport or activity you would like to try.|what it is; how you learned about it; what you would need; why you want to try it|Why are some sports more popular than others?; Should sport be compulsory at school?
Describe a time when you had to speak in public.|when it was; what you talked about; how you prepared; how you felt|Why are people afraid of public speaking?; What makes a speech memorable?
Describe a change that would improve your local area.|what the change is; how it could be made; who would benefit; why it is needed|Who should decide how a neighbourhood develops?; Why do people resist change?
Describe a gift you gave to someone.|what it was; who you gave it to; how you chose it; how they reacted|Is giving money as a present acceptable?; Has gift giving become too commercial?
Describe a job that you think is difficult.|what the job is; what the person does; what skills are needed; why it is difficult|Should difficult jobs be better paid?; Which jobs will disappear in future?
Describe a time when technology failed you.|what you were doing; what went wrong; how you solved it; how you felt|Are we too dependent on technology?; How can older people be helped to use it?
Describe an animal that interests you.|what it looks like; where it lives; how you learned about it; why it interests you|Why do people keep pets?; Should animals be used in research?
Describe a time when you had to make a difficult choice.|what the choice was; what the options were; how you decided; whether it was the right choice|Do young people have too many choices?; Is it better to decide quickly or slowly?
Describe a celebration in your country.|when it takes place; how people prepare; what they do; what you like about it|Are traditional festivals losing their meaning?; Why do people need celebrations?
Describe a skill that will be important in the future.|what it is; how people can learn it; who will need it; why it will be important|Should schools teach more practical subjects?; Is a university degree still worth it?
Describe a time when you were very busy.|when it was; what you had to do; how you managed; how you felt when it was over|Why do people feel busier than in the past?; Is being busy a status symbol?
Describe a song or piece of music you like.|what it is; when you first heard it; when you listen to it; why you like it|How does music affect people?; Should music be taught at school?
Describe a rule at school or work that you disliked.|what the rule was; who made it; whether you followed it; why you disliked it|Are rules necessary for children?; What happens when rules are too strict?
Describe an interesting conversation with a stranger.|where you met; what you talked about; how long it lasted; why it was interesting|Is it safe to talk to strangers?; Is small talk useful?
Describe a place you would like to live in the future.|where it is; what it is like; who you would live with; why you would like to live there|Why do people move to other countries?; What makes a city a good place to live?`;
const BANK_S1 = `Home|What do you like about your home?|Is there anything you would change?|Who does the housework?
Weather|What is your favourite season?|Does the weather affect your mood?|Do you check the forecast?
Food|What did you eat as a child?|Do you like trying new food?|Who cooks in your family?
Sleep|How many hours do you sleep?|Do you take naps?|What do you do when you cannot sleep?
Music|What kind of music do you like?|Have you ever learned an instrument?|Do you listen while you work?
Friends|How often do you see your friends?|What do you do together?|Do you prefer a few close friends or many?
Shopping|Do you enjoy shopping?|Do you prefer shops or websites?|What did you last buy?
Transport|How do you usually get around?|Is public transport good where you live?|Do you enjoy long journeys?
Reading|What do you like to read?|Did you read much as a child?|Do you prefer paper or screens?
Sport|Do you play any sport?|What sport is popular in your country?|Do you watch sport on television?
Phones|How often do you use your phone?|Could you live without it for a week?|When did you get your first phone?
Photos|Do you like taking photos?|What do you photograph?|Do you print them?
Holidays|What do you do on holiday?|Do you prefer the sea or the mountains?|Do you plan your trips carefully?
Clothes|What do you like to wear?|Do you care about fashion?|Do you wear different clothes at work?
Time|Are you usually on time?|How do you organise your day?|What do you do when you are bored?
Neighbours|Do you know your neighbours?|Have they ever helped you?|What makes a good neighbour?
Languages|Why are you learning English?|Is it difficult for you?|Would you like to learn another language?
Animals|Do you like animals?|Have you ever had a pet?|What animals are common in your area?
Walking|Do you walk a lot?|Where do you like to walk?|Do people walk less than before?
Colours|What is your favourite colour?|Do colours matter when you buy things?|What colour is your room?`;
