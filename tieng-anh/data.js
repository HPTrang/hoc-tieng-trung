// Nội dung học. Mỗi dòng là một mục, các cột cách nhau bằng dấu |
// ph:  cụm từ | phiên âm khi nói liền | nghĩa | câu ví dụ | nghĩa câu ví dụ
// dl:  A/B: câu | nghĩa
// nat: câu kiểu sách vở | câu người bản xứ hay nói | vì sao
// rp:  câu nghe được | đáp đúng | đáp sai | đáp sai | giải thích
// q (phát âm): pair|a|b  (máy đọc a hoặc b, chọn cái nghe được)   hoặc   ask|câu hỏi|đúng|sai|sai|giải thích
const STAGES = [
{ id:'p', n:'Nền móng', t:'Nghe và nói như người bản xứ', d:'Trọng âm, nối âm, nuốt âm: lý do bạn biết từ mà vẫn nghe không ra', L:[
 { id:'p1', pron:1, t:'Âm cuối và âm khó', d:'Âm người Việt hay bỏ hoặc đọc nhầm',
  pts:[
   ['Đừng bỏ âm cuối','Tiếng Việt không bật âm cuối, nên người Việt hay nói "nice" thành "nai". Trong tiếng Anh, mất âm cuối là thành từ khác.',`rice|/raɪs/|cơm, kết thúc bằng tiếng xì
right|/raɪt/|đúng, lưỡi chặn hơi lại
ride|/raɪd/|đi xe, nguyên âm kéo dài hơn "right"
work, worked|/wɝːk/ /wɝːkt/|thêm /t/ rất nhẹ ở cuối`],
   ['TH: đặt lưỡi giữa hai răng','/θ/ thổi hơi, /ð/ rung cổ. Đừng thay bằng "th" hay "đ" tiếng Việt.',`think|/θɪŋk/|nghĩ, khác "sink"
three|/θriː/|ba, khác "tree"
this|/ðɪs/|cái này, cổ rung
weather|/ˈweðɚ/|thời tiết`],
   ['Nguyên âm dài và ngắn','Không chỉ khác độ dài mà khác cả khẩu hình. /iː/ miệng cười căng, /ɪ/ thả lỏng.',`sheep|/ʃiːp/|con cừu, miệng căng
ship|/ʃɪp/|con tàu, miệng lỏng
pool|/puːl/|hồ bơi, môi tròn
pull|/pʊl/|kéo, môi lỏng`]],
  q:`pair|ship|sheep
pair|rice|right
pair|think|sink
pair|three|tree
pair|pull|pool
pair|bad|bed
pair|cap|cab
pair|live|leave
ask|Từ nào kết thúc bằng âm /t/?|worked|played|needed|Sau âm vô thanh /k/, đuôi -ed đọc là /t/. "played" là /d/, "needed" là /ɪd/.`},
 { id:'p2', pron:1, t:'Trọng âm từ', d:'Sai trọng âm khó hiểu hơn sai âm',
  pts:[
   ['Một âm tiết nổi bật','Âm được nhấn đọc to hơn, cao hơn và dài hơn. Các âm còn lại lướt nhanh.',`comfortable|/ˈkʌmftɚbəl/|người Mỹ thường đọc còn 3 âm tiết
interesting|/ˈɪntrəstɪŋ/|bỏ âm "e" ở giữa
vegetable|/ˈvedʒtəbəl/|3 âm tiết, không phải 4
hotel|/hoʊˈtel/|nhấn âm hai`],
   ['Danh từ nhấn trước, động từ nhấn sau','Nhiều từ hai âm tiết đổi trọng âm theo từ loại.',`a record|/ˈrekɚd/|bản ghi (danh từ)
to record|/rɪˈkɔːrd/|ghi lại (động từ)
a present|/ˈprezənt/|món quà
to present|/prɪˈzent/|trình bày`],
   ['Danh từ ghép nhấn từ đầu','Khi hai từ ghép thành một vật, nhấn từ đầu.',`coffee shop|/ˈkɔːfi ʃɑːp/|quán cà phê
credit card|/ˈkredɪt kɑːrd/|thẻ tín dụng
parking lot|/ˈpɑːrkɪŋ lɑːt/|bãi đỗ xe`]],
  q:`ask|"hotel" nhấn vào đâu?|ho-TEL|HO-tel|Nhấn đều hai âm|Trọng âm rơi vào âm hai: /hoʊˈtel/.
ask|"I need to record this." Từ "record" nhấn vào đâu?|re-CORD|REC-ord|Nhấn đều|Ở đây là động từ nên nhấn âm hai.
ask|"comfortable" thường đọc mấy âm tiết?|3|4|5|/ˈkʌmftɚbəl/: chữ "or" gần như biến mất.
ask|"photographer" nhấn vào đâu?|pho-TOG-rapher|PHO-tographer|photogra-PHER|/fəˈtɑːɡrəfɚ/. Còn "photograph" lại nhấn âm đầu.
ask|"credit card" nhấn từ nào?|credit|card|Cả hai như nhau|Danh từ ghép nhấn từ đầu.
ask|"She gave me a present." Từ "present" nhấn vào đâu?|PRES-ent|pre-SENT|Nhấn đều|Danh từ (món quà) nhấn âm đầu.`},
 { id:'p3', pron:1, t:'Nhịp câu và âm yếu', d:'Từ quan trọng nói rõ, từ phụ nuốt đi',
  pts:[
   ['Âm schwa /ə/','Âm phổ biến nhất tiếng Anh: miệng thả lỏng, "ơ" rất ngắn. Từ ngữ pháp như to, for, of, and, can hầu như luôn dùng âm này.',`a cup of tea|/ə ˈkʌp ə ˈtiː/|"of" chỉ còn "ơ"
for you|/fɚ jə/|nhanh và nhẹ
bread and butter|/ˈbred n ˈbʌɾɚ/|"and" chỉ còn "n"`],
   ['can và can\'t','Người bản xứ phân biệt bằng nhịp chứ không bằng âm "t". "can" bị lướt, "can\'t" được nhấn.',`I can do it.|/aɪ kən ˈduː ɪt/|"can" lướt: làm được
I can't do it.|/aɪ ˈkænt ˈduː ɪt/|"can't" rõ và dài: không làm được`],
   ['Đổi chỗ nhấn là đổi ý','Cùng một câu, nhấn từ nào thì ý nằm ở từ đó.',`I didn't say HE took it.|/aɪ ˈdɪdnt seɪ ˈhiː ˈtʊk ɪt/|không phải anh ta, người khác lấy
I didn't say he TOOK it.|/aɪ ˈdɪdnt seɪ hi ˈtʊk ɪt/|không phải lấy, có thể chỉ mượn`]],
  q:`pair|I can go.|I can't go.
pair|She can help.|She can't help.
ask|Trong "a cup of tea", từ nào đọc yếu nhất?|of|cup|tea|"of" chỉ còn /ə/.
ask|"I wanted the BLUE one." Người nói muốn nhấn điều gì?|Màu xanh, không phải màu khác|Tôi muốn, không phải bạn|Một cái, không phải hai cái|Từ được nhấn mang ý đối lập.
ask|Từ nào thường được nhấn trong câu?|Danh từ và động từ chính|Mạo từ và giới từ|Trợ động từ|Từ mang nội dung thì nhấn, từ ngữ pháp thì lướt.
ask|"rock and roll" nói nhanh nghe như thế nào?|rock 'n' roll|rock AND roll|rock end roll|"and" rút còn /n/.`},
 { id:'p4', pron:1, t:'Nối âm', d:'Vì sao câu nghe như một từ dài',
  pts:[
   ['Phụ âm nối nguyên âm','Từ trước hết bằng phụ âm, từ sau mở bằng nguyên âm thì dính vào nhau.',`pick it up|/ˌpɪ kɪ ˈɾʌp/|nghe như "pi-ki-đấp"
an apple|/ə ˈnæpəl/|nghe như "ơ nap-pồ"
turn it off|/ˌtɝː nɪ ˈɾɔːf/|dính liền ba từ`],
   ['Hai phụ âm giống nhau chỉ đọc một','Giữ âm dài hơn một chút rồi đi tiếp.',`big game|/bɪˈɡeɪm/|chỉ một tiếng /ɡ/, giữ dài
some more|/səˈmɔːr/|chỉ một tiếng /m/`],
   ['Gặp "you" thì biến âm','/t/ + you thành "ch", /d/ + you thành "j".',`Nice to meet you.|/ˈnaɪs tə ˈmiː tʃə/|"mi-chờ"
Did you eat?|/ˈdɪ dʒə ˈiːt/|"đi-giờ ít"
Would you mind?|/ˈwʊ dʒə ˈmaɪnd/|"wu-giờ"`]],
  q:`ask|"Did you" nói nhanh nghe giống gì?|didja|did-dyou|dit you|/d/ gặp /j/ thành /dʒ/.
ask|"Nice to meet you": "meet you" nghe giống gì?|mee-chuh|meet-ju|mit-you|/t/ gặp /j/ thành /tʃ/.
ask|"turn it off" ngắt thế nào cho tự nhiên?|tur-ni-toff|turn. it. off.|turn-it. off|Phụ âm cuối dính sang nguyên âm sau.
ask|"some more" có mấy tiếng /m/ ở giữa?|Một, giữ hơi dài|Hai tiếng tách rời|Không có|Hai phụ âm giống nhau nhập làm một.
pair|an ice cube|a nice cube
pair|I'll pick it up.|I'll pick them up.`},
 { id:'p5', pron:1, t:'Rút gọn khi nói nhanh', d:'gonna, wanna, gotta và âm T kiểu Mỹ',
  pts:[
   ['Dạng rút gọn','Dùng khi nói và nhắn tin thân mật. Đừng viết trong email công việc.',`gonna|/ˈɡʌnə/|going to: I'm gonna call her.
wanna|/ˈwɑːnə/|want to: You wanna come?
gotta|/ˈɡɑːɾə/|have got to: I gotta go.
kinda|/ˈkaɪndə/|kind of: I'm kinda tired.
lemme|/ˈlemi/|let me: Lemme see.
dunno|/dəˈnoʊ/|don't know: I dunno.`],
   ['T giữa hai nguyên âm thành D nhẹ','Giọng Mỹ gọi là flap T, lưỡi chạm rất nhanh như "đ" lướt.',`water|/ˈwɔːɾɚ/|"wo-đờ"
better|/ˈbeɾɚ/|"be-đờ"
a lot of|/ə ˈlɑːɾə/|"ơ-la-đờ"`],
   ['T bị nuốt','Trước "n" hoặc ở cuối từ, T thường chỉ là một cú nghẹn hơi.',`button|/ˈbʌʔn/|nghẹn ở giữa
mountain|/ˈmaʊnʔn/|nghẹn ở giữa
internet|/ˈɪnɚnet/|"nt" chỉ còn "n"`]],
  q:`ask|"I'm gonna" là rút gọn của gì?|I'm going to|I'm getting to|I want to|gonna = going to + động từ.
ask|Câu nào SAI?|I'm gonna the store.|I'm gonna buy milk.|I'm going to the store.|"gonna" chỉ đi với động từ, không đi với nơi chốn.
ask|"Lemme check" nghĩa là gì?|Để tôi kiểm tra|Hãy để lại séc|Bạn kiểm tra đi|lemme = let me.
ask|"better" giọng Mỹ, chữ "tt" nghe gần âm nào?|đ lướt nhẹ|t bật mạnh|s|Đó là flap T /ɾ/.
ask|Chỗ nào KHÔNG nên viết "wanna"?|Email cho khách hàng|Tin nhắn cho bạn|Lời thoại phim|Dạng rút gọn chỉ hợp văn cảnh thân mật.
pair|I wanna go.|I wanted to go.`},
 { id:'p6', pron:1, t:'Ngữ điệu', d:'Lên, xuống giọng để không nghe như robot',
  pts:[
   ['Xuống giọng: khẳng định và câu hỏi Wh-','Nhấn cao ở từ quan trọng cuối cùng rồi rơi xuống.',`Where do you live?|/ˈwer də jə ˈlɪv ↘/|xuống giọng, không lên
I live downtown.|/aɪ ˈlɪv ˌdaʊnˈtaʊn ↘/|chắc chắn`],
   ['Lên giọng: câu hỏi có/không','Kết câu cao để mời người kia trả lời.',`Are you ready?|/ər jə ˈredi ↗/|lên giọng
You're leaving?|/jɚ ˈliːvɪŋ ↗/|câu kể nhưng lên giọng thành câu hỏi`],
   ['Câu hỏi đuôi có hai nghĩa','Xuống giọng là chờ đồng ý, lên giọng là hỏi thật.',`It's cold, isn't it? ↘|/ɪts ˈkoʊld ˈɪznt ɪt ↘/|bắt chuyện, chờ "yeah"
You sent it, didn't you? ↗|/jə ˈsent ɪt ˈdɪdn tʃə ↗/|không chắc nên hỏi`]],
  q:`ask|"What time is it?" thường kết câu thế nào?|Xuống giọng|Lên giọng|Giữ ngang|Câu hỏi Wh- xuống giọng.
ask|"Do you like it?" thường kết câu thế nào?|Lên giọng|Xuống giọng|Ngắt giữa câu|Câu hỏi có/không lên giọng.
ask|"Nice day, isn't it?" với giọng xuống là gì?|Bắt chuyện, chờ đồng ý|Hỏi vì không biết|Phàn nàn|Xuống giọng ở câu hỏi đuôi không phải là hỏi thật.
ask|"Great." nói thấp, đều đều thường có ý gì?|Thất vọng hoặc mỉa mai|Rất vui|Đang hỏi lại|Vui thật thì giọng cao và biến đổi: "GREAT!"
ask|Khi liệt kê "milk, eggs, and bread", giọng ở "milk" và "eggs" ra sao?|Lên nhẹ|Xuống hẳn|Thì thầm|Lên nhẹ báo còn nữa, từ cuối mới xuống.`}
]},
{ id:'s1', n:'Chặng 1', t:'Bắt chuyện tự nhiên', d:'Mở lời, phản ứng và giữ cuộc nói chuyện trôi chảy', L:[
 { id:'a1', t:'Chào hỏi kiểu bản xứ', d:'Quên "I\'m fine, thank you, and you?" đi',
  ph:`How's it going?|/ˌhaʊz ɪt ˈɡoʊɪŋ/|Dạo này sao rồi? (chào thân mật)|Hey Sam, how's it going?|Chào Sam, dạo này sao rồi?
What've you been up to?|/ˌwʌɾəv jə bɪn ˈʌp tə/|Dạo này bạn làm gì?|I haven't seen you in ages. What've you been up to?|Lâu lắm không gặp. Dạo này bạn làm gì?
Not much, you?|/ˌnɑːt ˈmʌtʃ ˈjuː/|Không có gì đặc biệt, còn bạn?|What's up? Not much, you?|Có gì mới không? Không có gì, còn bạn?
Can't complain.|/ˌkænt kəmˈpleɪn/|Cũng ổn, không có gì để than|How's work? Can't complain.|Công việc sao? Cũng ổn.
Long time no see!|/ˌlɔːŋ taɪm noʊ ˈsiː/|Lâu quá không gặp!|Wow, Mia! Long time no see!|Ôi Mia! Lâu quá không gặp!
I'd better get going.|/aɪd ˌbeɾɚ ɡet ˈɡoʊɪŋ/|Tôi phải đi rồi|It's getting late, so I'd better get going.|Muộn rồi nên tôi phải đi đây.
Let's catch up soon.|/lets ˌkætʃ ʌp ˈsuːn/|Hôm nào gặp nói chuyện nhé|I have to run, but let's catch up soon.|Tôi phải đi, nhưng hôm nào mình nói chuyện nhé.
Take care.|/ˌteɪk ˈker/|Giữ gìn sức khoẻ nhé (tạm biệt)|It was great seeing you. Take care!|Gặp bạn vui quá. Giữ sức khoẻ nhé!`,
  dl:['Gặp lại bạn cũ trên phố','Mia','Sam',`A:Sam? Hey! Long time no see!|Sam hả? Chào! Lâu quá không gặp!
B:Mia! Oh my gosh, how's it going?|Mia! Trời ơi, dạo này sao rồi?
A:Can't complain. What've you been up to?|Cũng ổn. Dạo này bạn làm gì?
B:Same old, same old. Just working a lot.|Vẫn vậy thôi. Làm việc nhiều.
A:Tell me about it. I barely have a weekend these days.|Tôi hiểu quá. Dạo này tôi gần như không có cuối tuần.
B:Hey, I'd better get going, but let's catch up soon.|Này, tôi phải đi rồi, nhưng hôm nào nói chuyện nhé.
A:For sure. I'll text you.|Chắc chắn rồi. Tôi sẽ nhắn bạn.
B:Sounds good. Take care!|Được đó. Giữ sức khoẻ nhé!`],
  nat:`I'm fine, thank you. And you?|Good, how about you?|Câu gốc không sai nhưng nghe như đọc sách. Người Mỹ đáp rất ngắn.
Where are you going?|Where are you headed?|"Đi đâu đấy?" để chào trong tiếng Việt nghe như tra hỏi trong tiếng Anh. Muốn chào thì dùng "Hey, how's it going?".
Goodbye.|See you around. / Take care.|"Goodbye" khá trang trọng, đôi khi như chia tay luôn.`,
  rp:`How's it going?|Pretty good, you?|I'm going to work.|It's going there.|Đây là lời chào, không hỏi bạn đi đâu.
What's up?|Not much, you?|The sky.|I'm up.|"What's up?" chỉ là chào, đáp ngắn là đủ.
I'd better get going.|No worries, take care!|Where are you going?|You are better.|Người kia muốn kết thúc cuộc nói chuyện, hãy chào tạm biệt.`},
 { id:'a2', t:'Phản ứng khi nghe chuyện', d:'Đừng chỉ nói "yes" và "really"',
  ph:`No way!|/ˌnoʊ ˈweɪ/|Không thể nào!|You got the job? No way!|Bạn được nhận hả? Không thể tin được!
Fair enough.|/ˌfer ɪˈnʌf/|Cũng hợp lý, chấp nhận được|You're tired? Fair enough, let's stay in.|Bạn mệt à? Cũng phải, vậy ở nhà thôi.
Tell me about it.|/ˈtel mi əˌbaʊɾɪt/|Tôi hiểu quá mà (đồng cảm)|Traffic was awful. Tell me about it.|Kẹt xe kinh khủng. Tôi hiểu quá mà.
That makes sense.|/ˌðæt meɪks ˈsens/|Nghe có lý|Oh, that makes sense now.|À, giờ thì tôi hiểu rồi.
Good for you!|/ˌɡʊd fɚ ˈjuː/|Hay quá, mừng cho bạn!|You quit smoking? Good for you!|Bạn bỏ thuốc rồi à? Mừng cho bạn!
That sucks.|/ˌðæt ˈsʌks/|Tệ thật (thân mật)|You lost your phone? That sucks.|Bạn mất điện thoại à? Tệ thật.
You're kidding.|/jɚ ˈkɪdɪŋ/|Bạn đùa à|You're kidding. He said that?|Bạn đùa à. Anh ta nói vậy sao?
How come?|/ˌhaʊ ˈkʌm/|Sao vậy?|You're not coming? How come?|Bạn không đến à? Sao vậy?`,
  dl:['Kể chuyện ở chỗ làm','Leo','Anna',`A:So, I quit my job yesterday.|Hôm qua tôi nghỉ việc rồi.
B:No way! How come?|Không thể nào! Sao vậy?
A:My boss wanted me to work every weekend.|Sếp muốn tôi làm mọi cuối tuần.
B:You're kidding. That sucks.|Bạn đùa à. Tệ thật.
A:Yeah, so I figured it was time to go.|Ừ, nên tôi nghĩ đã đến lúc đi.
B:Fair enough. Do you have something lined up?|Cũng phải. Bạn có chỗ nào mới chưa?
A:Actually, I start at a new place on Monday.|Thật ra thứ Hai tôi bắt đầu chỗ mới.
B:Good for you! We have to celebrate.|Mừng cho bạn! Phải ăn mừng thôi.`],
  nat:`Oh really? Oh really?|No way! / Seriously? / Huh.|Lặp "really" nghe thờ ơ. Hãy đổi câu theo cảm xúc.
I agree with you.|Totally. / Right? / For sure.|Trong chuyện phiếm, một từ là đủ.
It is very bad.|That sucks. / That's rough.|"That's rough" lịch sự hơn "That sucks", dùng được với đồng nghiệp.`,
  rp:`I just got promoted!|No way, good for you!|That sucks.|Tell me about it.|Tin vui thì mừng cho họ.
This week has been exhausting.|Tell me about it.|Good for you!|OK, I will tell you.|"Tell me about it" là đồng cảm, không phải yêu cầu kể.
I'd rather stay home tonight.|Fair enough.|No way, good for you!|You're welcome.|Chấp nhận lý do của người kia.`},
 { id:'a3', t:'Giới thiệu bản thân', d:'Kể về mình gọn và cuốn',
  ph:`I'm originally from Hanoi.|/aɪm əˈrɪdʒənəli frəm hæˈnɔɪ/|Tôi gốc Hà Nội|I'm originally from Hanoi, but I live in Austin now.|Tôi gốc Hà Nội nhưng giờ sống ở Austin.
What do you do?|/ˌwʌɾə jə ˈduː/|Bạn làm nghề gì?|So, what do you do?|Vậy bạn làm nghề gì?
I work in marketing.|/aɪ ˌwɝːk ɪn ˈmɑːrkɪɾɪŋ/|Tôi làm mảng marketing|I work in marketing for a small app company.|Tôi làm marketing cho một công ty app nhỏ.
I'm really into hiking.|/aɪm ˌrɪli ˈɪntə ˈhaɪkɪŋ/|Tôi rất mê leo núi|Lately I'm really into hiking.|Dạo này tôi rất mê leo núi.
I'm more of a cat person.|/aɪm ˌmɔːr əv ə ˈkæt ˌpɝːsən/|Tôi thuộc kiểu thích mèo hơn|Dogs are fine, but I'm more of a cat person.|Chó cũng được, nhưng tôi thích mèo hơn.
How do you know Jake?|/ˌhaʊ də jə ˈnoʊ ˌdʒeɪk/|Bạn quen Jake thế nào?|Great party. How do you know Jake?|Tiệc vui nhỉ. Bạn quen Jake thế nào?
We go way back.|/wi ˌɡoʊ weɪ ˈbæk/|Chúng tôi quen nhau lâu rồi|Jake and I go way back.|Jake và tôi quen nhau lâu lắm rồi.
It's nice to put a face to the name.|/ɪts ˌnaɪs tə pʊɾə ˈfeɪs tə ðə ˈneɪm/|Giờ mới được gặp người thật|You're Linh? It's nice to put a face to the name.|Bạn là Linh à? Giờ mới được gặp mặt.`,
  dl:['Làm quen ở bữa tiệc','Ben','Linh',`A:Hey, I don't think we've met. I'm Ben.|Chào, hình như mình chưa gặp. Tôi là Ben.
B:Hi Ben, I'm Linh. How do you know Jake?|Chào Ben, tôi là Linh. Bạn quen Jake thế nào?
A:Oh, we go way back. We were roommates in college.|À, quen lâu rồi. Hồi đại học ở chung phòng.
B:That's awesome. I work with him, actually.|Hay quá. Thật ra tôi làm cùng anh ấy.
A:Oh nice! So what do you do there?|Ồ hay! Vậy bạn làm gì ở đó?
B:I work in marketing. How about you?|Tôi làm marketing. Còn bạn?
A:I'm a teacher. Outside of work I'm really into climbing.|Tôi là giáo viên. Ngoài giờ làm tôi rất mê leo núi đá.
B:No way, I've always wanted to try that!|Thật à, tôi luôn muốn thử môn đó!`],
  nat:`My name is Linh. I am 28 years old.|Hi, I'm Linh.|Người bản xứ gần như không tự nói tuổi khi làm quen, và cũng không hỏi tuổi.
What is your job?|What do you do?|"What is your job?" nghe như phỏng vấn.
My hobby is reading books.|I'm really into reading. / I read a lot.|"My hobby is" đúng nhưng gần như chỉ có trong sách.`,
  rp:`So, what do you do?|I work in design.|I'm doing fine.|I do my homework.|Câu này hỏi nghề nghiệp.
How do you know Sarah?|We used to work together.|Yes, I know her well.|I don't know how.|Hỏi quen nhau trong hoàn cảnh nào.
I'm really into cooking lately.|Oh nice, what do you like to make?|Me too, I am a cook in it.|How old are you?|Hỏi tiếp đúng chủ đề giúp câu chuyện kéo dài.`},
 { id:'a4', t:'Khi nghe không kịp', d:'Mua thời gian và hỏi lại mà không ngại',
  ph:`Sorry, I didn't catch that.|/ˈsɑːri aɪ ˌdɪdnt ˈkætʃ ðæt/|Xin lỗi, tôi nghe không kịp|Sorry, I didn't catch that. It's loud in here.|Xin lỗi tôi nghe không kịp. Ở đây ồn quá.
Say that again?|/ˌseɪ ðæɾəˈɡen/|Nói lại được không?|Wait, say that again?|Khoan, nói lại được không?
What do you mean by that?|/ˌwʌɾə jə ˈmiːn baɪ ˌðæt/|Ý bạn là sao?|Too risky? What do you mean by that?|Quá rủi ro? Ý bạn là sao?
So you're saying we should wait?|/ˈsoʊ jɚ ˌseɪɪŋ wi ʃəd ˈweɪt/|Vậy ý bạn là mình nên đợi?|So you're saying we should wait until Friday?|Vậy ý bạn là mình nên đợi đến thứ Sáu?
Let me think.|/ˌlemi ˈθɪŋk/|Để tôi nghĩ đã|Hmm, let me think for a second.|Ừm, để tôi nghĩ chút.
How do I put this?|/ˌhaʊ də aɪ ˈpʊt ðɪs/|Nói sao nhỉ?|It was, how do I put this, not great.|Nó thì, nói sao nhỉ, không hay lắm.
It's on the tip of my tongue.|/ɪts ɑːn ðə ˌtɪp ə maɪ ˈtʌŋ/|Sắp nhớ ra rồi mà chưa bật ra|What's his name? It's on the tip of my tongue.|Anh ấy tên gì nhỉ? Sắp nhớ ra rồi.
You know what I mean?|/jə ˌnoʊ wʌɾaɪ ˈmiːn/|Bạn hiểu ý tôi không?|It just feels off, you know what I mean?|Cứ thấy sai sai, bạn hiểu ý tôi không?`,
  dl:['Trong quán ồn','Kate','Minh',`A:We should totally check out that new rooftop place.|Mình phải thử chỗ sân thượng mới đó đi.
B:Sorry, I didn't catch that. It's so loud in here.|Xin lỗi tôi nghe không kịp. Ở đây ồn quá.
A:The new rooftop bar. It's kind of a hidden gem.|Quán bar sân thượng mới. Kiểu chỗ hay mà ít người biết.
B:A hidden gem? What do you mean by that?|Hidden gem? Ý bạn là sao?
A:Like, it's really good, but not many people know about it.|Kiểu rất hay nhưng ít người biết.
B:Oh, got it. What's it called?|À, hiểu rồi. Tên gì vậy?
A:Let me think. It's on the tip of my tongue.|Để tôi nghĩ. Sắp nhớ ra rồi.
B:No worries. Just text me when you remember.|Không sao. Nhớ ra thì nhắn tôi.`],
  nat:`I don't understand. Please repeat.|Sorry, say that again?|Ngắn và lên giọng là đủ lịch sự.
What? (gằn giọng)|Sorry? / What was that?|"What?" một mình dễ nghe cộc.
Uhm... ờ... à...|Um... / Let me see... / I mean...|Lấp chỗ trống bằng tiếng Anh giúp bạn không bị coi là đã nói xong.`,
  rp:`Can you pass me the doohickey?|Sorry, the what?|Yes, I am.|Thank you very much.|Lặp lại câu đến chỗ chưa nghe ra: "the what?" rất tự nhiên.
It just feels off, you know what I mean?|Yeah, totally.|I am mean.|It is on.|Đây là câu tìm sự đồng cảm.
What should we order?|Hmm, let me think.|How do I put this?|Say that again to you.|Mua thời gian để suy nghĩ.`}
]},
{ id:'s2', n:'Chặng 2', t:'Đời sống hằng ngày', d:'Ăn uống, mua sắm, đi lại, đặt hẹn', L:[
 { id:'b1', t:'Quán cà phê và nhà hàng', d:'Gọi món gọn, lịch sự',
  ph:`Can I get a latte?|/kən aɪ ˌɡeɾə ˈlɑːteɪ/|Cho tôi một ly latte|Hi, can I get a latte with oat milk?|Chào, cho tôi một latte sữa yến mạch.
For here or to go?|/fɚ ˈhɪr ɚ tə ˈɡoʊ/|Dùng tại đây hay mang đi?|Is that for here or to go?|Dùng tại đây hay mang đi ạ?
I'll have the salmon.|/aɪl ˌhæv ðə ˈsæmən/|Tôi chọn món cá hồi|I'll have the salmon, please.|Cho tôi món cá hồi.
We're still deciding.|/wɚ ˌstɪl dɪˈsaɪdɪŋ/|Chúng tôi còn đang chọn|We're still deciding. Can we get another minute?|Chúng tôi còn đang chọn. Cho thêm một phút nhé?
What do you recommend?|/ˌwʌɾə jə ˌrekəˈmend/|Bạn gợi ý món nào?|I've never been here. What do you recommend?|Tôi chưa đến đây bao giờ. Bạn gợi ý món nào?
Could we get the check?|/kəd wi ˌɡet ðə ˈtʃek/|Cho chúng tôi tính tiền|Could we get the check, please?|Cho chúng tôi tính tiền nhé.
It's on me.|/ɪts ɑːn ˈmiː/|Để tôi trả|Put your card away. It's on me.|Cất thẻ đi. Để tôi trả.
Let's split it.|/lets ˈsplɪɾɪt/|Chia đôi nhé|No, no, let's split it.|Thôi thôi, chia đôi đi.`,
  dl:['Ăn tối ở nhà hàng','Phục vụ','Bạn',`A:Hey, are you ready to order?|Chào, bạn gọi món chưa?
B:Almost. What do you recommend?|Sắp rồi. Bạn gợi ý món nào?
A:The salmon's really popular. It comes with a side salad.|Cá hồi được gọi nhiều lắm. Có kèm salad.
B:Perfect, I'll have the salmon.|Tuyệt, cho tôi món cá hồi.
A:You got it. Anything to drink?|Có ngay. Uống gì không ạ?
B:Just water's fine, thanks.|Nước lọc là được, cảm ơn.
A:How's everything tasting so far?|Món ăn thế nào ạ?
B:It's delicious. Could we get the check when you have a second?|Ngon lắm. Khi nào rảnh cho chúng tôi tính tiền nhé?`],
  nat:`I want a coffee.|Can I get a coffee?|"I want" nghe như ra lệnh.
Give me the bill.|Could we get the check?|Người Mỹ nói "check", người Anh nói "bill".
I am full already.|I'm stuffed. / I'm good, thanks.|"I'm good" là cách từ chối nhẹ nhàng khi được mời thêm.`,
  rp:`For here or to go?|To go, please.|I'm going here.|Yes, please.|Chọn một trong hai: mang đi hoặc ngồi tại quán.
Can I get you anything else?|I'm good, thanks.|I'm fine, and you?|Yes, I'm else.|"I'm good" ở đây là "thôi, đủ rồi".
Dinner's on me tonight.|Are you sure? Thank you!|Where is it on you?|Let's eat you.|"On me" là tôi trả tiền.`},
 { id:'b2', t:'Mua sắm và đổi trả', d:'Hỏi hàng, thử đồ, trả hàng',
  ph:`I'm just looking, thanks.|/aɪm ˌdʒʌst ˈlʊkɪŋ θæŋks/|Tôi chỉ xem thôi, cảm ơn|Can I help you? I'm just looking, thanks.|Bạn cần gì không? Tôi chỉ xem thôi.
Do you have this in a medium?|/də jə ˌhæv ðɪs ɪn ə ˈmiːdiəm/|Cái này có cỡ M không?|Excuse me, do you have this in a medium?|Xin lỗi, cái này có cỡ M không?
Can I try this on?|/kən aɪ ˌtraɪ ðɪs ˈɑːn/|Tôi thử được không?|Can I try this on somewhere?|Tôi thử ở đâu được?
It's a little tight.|/ɪts ə ˌlɪɾl ˈtaɪt/|Hơi chật|I like it, but it's a little tight.|Tôi thích nhưng hơi chật.
It's out of my price range.|/ɪts ˌaʊɾə maɪ ˈpraɪs ˌreɪndʒ/|Vượt quá ngân sách của tôi|It's gorgeous, but it's out of my price range.|Đẹp lắm nhưng vượt ngân sách của tôi.
I'd like to return this.|/aɪd ˌlaɪk tə rɪˈtɝːn ðɪs/|Tôi muốn trả món này|Hi, I'd like to return this. It doesn't fit.|Chào, tôi muốn trả món này. Nó không vừa.
What a steal!|/ˌwʌɾə ˈstiːl/|Rẻ quá, hời quá!|Ten bucks? What a steal!|Mười đô? Hời quá!
It's a rip-off.|/ɪts ə ˈrɪpˌɔːf/|Đắt cắt cổ|Eight dollars for water? It's a rip-off.|Tám đô một chai nước? Đắt cắt cổ.`,
  dl:['Trả áo ở cửa hàng','Nhân viên','Bạn',`A:Hi there, how can I help you?|Chào bạn, tôi giúp gì được ạ?
B:Hi, I'd like to return this jacket.|Chào, tôi muốn trả cái áo khoác này.
A:Sure. Was there anything wrong with it?|Được ạ. Nó có vấn đề gì không?
B:No, it's just a little tight in the shoulders.|Không, chỉ là hơi chật ở vai.
A:Got it. Do you have the receipt?|Vâng. Bạn có hoá đơn không?
B:Yeah, here you go. Do you have it in a large?|Có, đây. Có cỡ L không?
A:Let me check. Yep, this is our last one.|Để tôi xem. Có, đây là cái cuối cùng.
B:Oh, lucky me. Can I try it on?|Ôi, may quá. Tôi thử được không?`],
  nat:`How much is this one?|How much is this going for? / How much is this?|Bỏ "one" khi chỉ vào món đồ. "Going for" hợp ở chợ, hàng cũ.
It is too expensive.|It's a bit out of my price range.|Nói về ngân sách của mình thì lịch sự hơn chê giá.
I want to change this shirt.|I'd like to exchange this.|"Change a shirt" là thay áo đang mặc. Đổi hàng là "exchange".`,
  rp:`Can I help you find anything?|I'm just looking, thanks.|You can't find me.|I'm good, and you?|Câu chuẩn để tự xem hàng.
How does it fit?|It's a little tight.|It's fifty dollars.|I'm very fit.|Hỏi mặc có vừa không.
I got these shoes for ten bucks.|What a steal!|You stole them?|It's a rip-off.|"A steal" là món hời, không phải ăn trộm.`},
 { id:'b3', t:'Đi lại và hỏi đường', d:'Taxi, chỉ đường, trễ giờ',
  ph:`Do you know how to get to the station?|/də jə ˌnoʊ haʊ də ˈɡet tə ðə ˈsteɪʃən/|Bạn biết đường đến ga không?|Excuse me, do you know how to get to the station?|Xin lỗi, bạn biết đường đến ga không?
It's right around the corner.|/ɪts ˌraɪɾəˌraʊnd ðə ˈkɔːrnɚ/|Ngay gần đây thôi|You can walk. It's right around the corner.|Đi bộ được. Ngay gần đây thôi.
You can't miss it.|/jə ˌkænt ˈmɪs ɪt/|Dễ thấy lắm|It's the big red building. You can't miss it.|Toà nhà đỏ lớn. Dễ thấy lắm.
Is this seat taken?|/ɪz ðɪs ˌsiːt ˈteɪkən/|Chỗ này có ai ngồi chưa?|Hi, is this seat taken?|Chào, chỗ này có ai ngồi chưa?
You can drop me off here.|/jə kən ˌdrɑːp mi ɔːf ˈhɪr/|Cho tôi xuống đây được rồi|You can drop me off here, thanks.|Cho tôi xuống đây được rồi, cảm ơn.
I'm running late.|/aɪm ˌrʌnɪŋ ˈleɪt/|Tôi đang bị trễ|Sorry, I'm running late. Start without me.|Xin lỗi, tôi đang trễ. Cứ bắt đầu trước đi.
I'm on my way.|/aɪm ɑːn maɪ ˈweɪ/|Tôi đang trên đường tới|I'm on my way. Be there in ten.|Tôi đang tới. Mười phút nữa đến.
Traffic is a nightmare.|/ˈtræfɪk ɪz ə ˈnaɪtmer/|Kẹt xe kinh khủng|Traffic is a nightmare after five.|Sau năm giờ kẹt xe kinh khủng.`,
  dl:['Hỏi đường','Du khách','Người địa phương',`A:Excuse me, do you know how to get to the art museum?|Xin lỗi, bạn biết đường đến bảo tàng mỹ thuật không?
B:Yeah, it's right around the corner, actually.|Biết, thật ra ngay gần đây thôi.
A:Oh great. Which way do I go?|Ôi hay quá. Tôi đi hướng nào?
B:Go straight for two blocks, then take a left at the light.|Đi thẳng hai dãy nhà rồi rẽ trái ở đèn giao thông.
A:Two blocks, then left. Got it.|Hai dãy nhà rồi rẽ trái. Hiểu rồi.
B:It's a big glass building. You can't miss it.|Là toà nhà kính lớn. Dễ thấy lắm.
A:Thank you so much. You're a lifesaver.|Cảm ơn nhiều lắm. Bạn cứu tôi rồi.
B:No problem. Enjoy the museum!|Không có gì. Đi bảo tàng vui nhé!`],
  nat:`I am coming to your house now.|I'm on my way.|Câu này đủ cho mọi trường hợp đang trên đường.
I will be late 10 minutes.|I'm running ten minutes late.|Thời gian đứng trước "late", không đứng sau.
Turn left at the traffic light, please.|Take a left at the light.|"Take a left" và "the light" là cách nói hằng ngày.`,
  rp:`Where are you? Everyone's here.|I'm on my way!|I'm here everyone.|It's around the corner.|Báo rằng mình đang tới.
Is this seat taken?|No, go ahead.|Yes, take it.|I'm sitting.|"Yes" nghĩa là đã có người ngồi. Muốn mời thì nói "No, go ahead".
Where should I drop you off?|Right here is fine, thanks.|I didn't drop it.|You are off.|Tài xế hỏi bạn muốn xuống đâu.`},
 { id:'b4', t:'Gọi điện và đặt hẹn', d:'Nói chuyện khi không thấy mặt',
  ph:`I'm calling about the apartment.|/aɪm ˌkɑːlɪŋ əˌbaʊt ði əˈpɑːrtmənt/|Tôi gọi về căn hộ|Hi, I'm calling about the apartment on Oak Street.|Chào, tôi gọi về căn hộ ở đường Oak.
I'd like to make an appointment.|/aɪd ˌlaɪk tə ˌmeɪkən əˈpɔɪntmənt/|Tôi muốn đặt lịch hẹn|I'd like to make an appointment with Doctor Lee.|Tôi muốn đặt hẹn với bác sĩ Lee.
Does Thursday work for you?|/dəz ˈθɝːzdeɪ ˌwɝːk fɚ jə/|Thứ Năm được không?|Does Thursday work for you, or is Friday better?|Thứ Năm được không, hay thứ Sáu tiện hơn?
Can you hold on a second?|/kən jə ˌhoʊld ɑːn ə ˈsekənd/|Chờ máy chút nhé?|Can you hold on a second? I need a pen.|Chờ chút nhé? Tôi cần cây bút.
You're breaking up.|/jɚ ˌbreɪkɪŋ ˈʌp/|Tiếng bạn bị ngắt quãng|Hello? You're breaking up.|Alô? Tiếng bạn bị ngắt quãng.
I'll call you back.|/aɪl ˌkɑːl jə ˈbæk/|Tôi gọi lại sau|I'm driving. I'll call you back.|Tôi đang lái xe. Tôi gọi lại sau.
Can we reschedule?|/kən wi ˌriːˈskedʒuːl/|Dời lịch được không?|Something came up. Can we reschedule?|Tôi có việc đột xuất. Dời lịch được không?
I'm calling to confirm.|/aɪm ˌkɑːlɪŋ tə kənˈfɝːm/|Tôi gọi để xác nhận|I'm calling to confirm my appointment tomorrow.|Tôi gọi để xác nhận lịch hẹn ngày mai.`,
  dl:['Đặt lịch nha sĩ','Lễ tân','Bạn',`A:Good morning, Bright Dental. How can I help you?|Chào buổi sáng, nha khoa Bright. Tôi giúp gì được ạ?
B:Hi, I'd like to make an appointment for a cleaning.|Chào, tôi muốn đặt lịch cạo vôi răng.
A:Sure. Does Thursday at three work for you?|Được ạ. Ba giờ thứ Năm được không?
B:Thursday's a bit tight. Do you have anything on Friday?|Thứ Năm hơi kẹt. Thứ Sáu còn lịch không?
A:Can you hold on a second? Yes, Friday at ten is open.|Chờ chút nhé? Có, mười giờ thứ Sáu còn trống.
B:That works. Friday at ten.|Được đó. Mười giờ thứ Sáu.
A:Great. Can I get your last name?|Tuyệt. Cho tôi xin họ của bạn?
B:Sure, it's Tran. T, R, A, N.|Vâng, họ Tran. T, R, A, N.`],
  nat:`Who are you?|Who's calling, please? / Who's this?|"Who are you?" qua điện thoại nghe rất cộc.
I am Linh. (qua điện thoại)|This is Linh. / It's Linh.|Khi gọi điện dùng "This is", không dùng "I am".
I am busy on that day.|That day doesn't work for me.|"Doesn't work for me" từ chối lịch mà không cần giải thích.`,
  rp:`May I ask who's calling?|This is Linh Tran.|I am calling.|You may ask.|Dùng "This is" khi xưng tên qua điện thoại.
Does Tuesday work for you?|Tuesday works great.|I don't work Tuesday job.|Yes, I am Tuesday.|"Work" ở đây là phù hợp, tiện.
Sorry, you're breaking up.|Can you hear me now?|I'm sorry about your relationship.|I didn't break it.|"Breaking up" lúc gọi điện là sóng yếu.`}
]},
{ id:'s3', n:'Chặng 3', t:'Quan hệ và cảm xúc', d:'Rủ rê, tranh luận, kể chuyện, an ủi', L:[
 { id:'c1', t:'Rủ rê và từ chối khéo', d:'Mời, nhận lời, từ chối mà không mất lòng',
  ph:`Do you wanna grab coffee?|/də jə ˌwɑːnə ɡræb ˈkɔːfi/|Đi uống cà phê không?|Do you wanna grab coffee after work?|Tan làm đi cà phê không?
Are you free this weekend?|/ɚ jə ˌfriː ðɪs ˈwiːkend/|Cuối tuần này rảnh không?|Are you free this weekend? We're having a barbecue.|Cuối tuần rảnh không? Nhà tôi làm tiệc nướng.
I'm down.|/aɪm ˈdaʊn/|Tôi tham gia, đi luôn|Pizza tonight? I'm down.|Tối nay pizza hả? Đi luôn.
Can I take a rain check?|/kən aɪ ˌteɪkə ˈreɪn tʃek/|Để dịp khác được không?|I'm beat tonight. Can I take a rain check?|Tối nay tôi mệt quá. Để dịp khác nhé?
I wish I could, but I can't.|/aɪ ˌwɪʃ aɪ ˈkʊd bəɾaɪ ˈkænt/|Tôi muốn lắm nhưng không được|I wish I could, but I can't get off work.|Tôi muốn lắm nhưng không xin nghỉ được.
I'll let you know.|/aɪl ˌletʃə ˈnoʊ/|Tôi sẽ báo bạn|Let me check my schedule and I'll let you know.|Để tôi xem lịch rồi báo bạn.
Something came up.|/ˌsʌmθɪŋ keɪm ˈʌp/|Tôi có việc đột xuất|I'm so sorry, something came up.|Xin lỗi nhiều, tôi có việc đột xuất.
I'm up for anything.|/aɪm ˌʌp fɚ ˈeniθɪŋ/|Tôi sao cũng được|You choose. I'm up for anything.|Bạn chọn đi. Tôi sao cũng được.`,
  dl:['Rủ đi chơi cuối tuần','Jess','Huy',`A:Hey, are you free this weekend?|Này, cuối tuần rảnh không?
B:I think so. What's up?|Chắc là rảnh. Có gì không?
A:A bunch of us are going to the beach. Wanna come?|Tụi tôi một nhóm đi biển. Đi không?
B:Oh, I'm down! What time are you leaving?|Ôi, đi luôn! Mấy giờ đi?
A:Super early, like six in the morning.|Sớm lắm, tầm sáu giờ sáng.
B:Ouch. Saturday or Sunday?|Ui. Thứ Bảy hay Chủ nhật?
A:Saturday. Is that a problem?|Thứ Bảy. Có sao không?
B:Ah, I have work on Saturday. Can I take a rain check?|À, thứ Bảy tôi phải làm. Để dịp khác nhé?`],
  nat:`Would you like to go to drink coffee with me?|Wanna grab coffee?|"Grab" làm lời rủ nhẹ và thoải mái.
No, I can't. I am busy.|I wish I could, but I've got a thing.|Từ chối tự nhiên gồm tiếc, lý do ngắn, rồi hẹn dịp khác.
It's up to you. (lặp lại mãi)|I'm up for anything. / I'm easy.|"It's up to you" lặp nhiều dễ nghe như không quan tâm.`,
  rp:`We're ordering pizza. You in?|I'm down!|I'm down sad.|I'm inside.|"You in?" là có tham gia không. "I'm down" là có.
Drinks after work?|Can I take a rain check? I'm beat.|It isn't raining.|I drink water.|"Rain check" là hẹn dịp khác, không liên quan đến mưa.
Can you make it on Friday?|Let me check and I'll let you know.|I can make a cake.|Friday makes it.|"Make it" là đến được.`},
 { id:'c2', t:'Nêu ý kiến, đồng ý và phản đối', d:'Bất đồng mà vẫn dễ chịu',
  ph:`If you ask me, it's too risky.|/ɪf jə ˈæsk miː ɪts ˌtuː ˈrɪski/|Theo tôi thì quá rủi ro|If you ask me, it's too risky right now.|Theo tôi thì lúc này quá rủi ro.
I see where you're coming from.|/aɪ ˌsiː wer jɚ ˈkʌmɪŋ frʌm/|Tôi hiểu vì sao bạn nghĩ vậy|I see where you're coming from, but I disagree.|Tôi hiểu quan điểm của bạn nhưng tôi không đồng ý.
I'm not so sure about that.|/aɪm ˌnɑːt soʊ ˈʃʊr əˌbaʊt ðæt/|Tôi không chắc điều đó đúng|Cheaper is better? I'm not so sure about that.|Rẻ hơn là tốt hơn? Tôi không chắc đâu.
That's a good point.|/ˌðæts ə ɡʊd ˈpɔɪnt/|Ý đó hay đấy|That's a good point. I hadn't thought of it.|Ý hay đấy. Tôi chưa nghĩ tới.
I couldn't agree more.|/aɪ ˌkʊdnt əˌɡriː ˈmɔːr/|Tôi hoàn toàn đồng ý|I couldn't agree more. It's time for a change.|Hoàn toàn đồng ý. Đến lúc thay đổi rồi.
It depends.|/ɪt dɪˈpendz/|Còn tuỳ|It depends on the weather.|Còn tuỳ thời tiết.
Let's agree to disagree.|/lets əˌɡriː tə ˌdɪsəˈɡriː/|Thôi mỗi người một ý vậy|We'll be here all night. Let's agree to disagree.|Nói cả đêm mất. Thôi mỗi người một ý.
You have a point.|/jə ˌhævə ˈpɔɪnt/|Bạn nói cũng có lý|Okay, you have a point there.|Ừ, chỗ đó bạn nói có lý.`,
  dl:['Tranh luận chuyện làm ở nhà','Dan','Thu',`A:If you ask me, everyone should work from home.|Theo tôi thì ai cũng nên làm ở nhà.
B:I'm not so sure about that. I'd miss my coworkers.|Tôi không chắc đâu. Tôi sẽ nhớ đồng nghiệp.
A:But think of all the time you'd save on the commute.|Nhưng nghĩ xem đỡ bao nhiêu thời gian đi lại.
B:That's a good point. Mine is an hour each way.|Ý hay đấy. Tôi đi mất một tiếng mỗi chiều.
A:Exactly. That's ten hours a week.|Đúng vậy. Mười tiếng một tuần đó.
B:I see where you're coming from, but I get lonely at home.|Tôi hiểu ý bạn, nhưng ở nhà tôi thấy cô đơn.
A:Fair enough. Maybe a mix of both?|Cũng phải. Hay kết hợp cả hai?
B:Yes! I couldn't agree more.|Đúng rồi! Tôi hoàn toàn đồng ý.`],
  nat:`You are wrong.|I'm not so sure about that. / I see it differently.|Nói "You're wrong" thẳng dễ thành cãi nhau.
In my opinion, I think...|I feel like... / If you ask me...|"In my opinion" và "I think" trùng ý, và khá trang trọng.
I very agree.|I totally agree.|"Very" không đi với động từ. Dùng "totally" hoặc "completely".`,
  rp:`I think we should wait a month.|I see where you're coming from, but time is tight.|I come from Vietnam.|You are wrong.|Công nhận trước, phản đối sau.
This city needs better public transit.|I couldn't agree more.|I couldn't agree.|I very agree.|"Couldn't agree more" là đồng ý hết mức. Bỏ "more" là thành không đồng ý.
Is it better to rent or buy?|It depends on how long you're staying.|Yes, it is.|It's depend.|Câu hỏi chọn lựa thì không đáp yes/no.`},
 { id:'c3', t:'Kể chuyện cho cuốn', d:'Mở đầu, dẫn dắt và chốt lại',
  ph:`You won't believe what happened.|/jə ˌwoʊnt bəˈliːv wʌt ˈhæpənd/|Bạn sẽ không tin chuyện này đâu|You won't believe what happened to me today.|Bạn sẽ không tin hôm nay tôi gặp chuyện gì đâu.
So I'm standing there.|/ˈsoʊ aɪm ˈstændɪŋ ˌðer/|Thế là tôi đang đứng đó|So I'm standing there, and this guy walks up to me.|Thế là tôi đang đứng đó thì có anh chàng bước tới.
Out of nowhere.|/ˌaʊɾə ˈnoʊwer/|Tự dưng, bất thình lình|Out of nowhere, it started pouring.|Tự dưng mưa xối xả.
And I was like, what?|/ən aɪ wəz ˌlaɪk ˈwʌt/|Và tôi kiểu: gì cơ?|She said no, and I was like, what?|Cô ấy bảo không, và tôi kiểu: gì cơ?
It turns out he was right.|/ɪt ˌtɝːnz ˈaʊt hi wəz ˈraɪt/|Hoá ra anh ấy đúng|It turns out he was right all along.|Hoá ra anh ấy đúng từ đầu.
Long story short, I missed it.|/ˌlɔːŋ stɔːri ˈʃɔːrt aɪ ˈmɪst ɪt/|Tóm lại là tôi bị lỡ|Long story short, I missed my flight.|Tóm lại là tôi lỡ chuyến bay.
Anyway, where was I?|/ˈeniweɪ ˌwer wəz ˈaɪ/|Mà tôi kể đến đâu rồi?|Sorry about that. Anyway, where was I?|Xin lỗi nhé. Mà tôi kể đến đâu rồi?
You had to be there.|/jə ˌhæd tə bi ˈðer/|Phải ở đó mới thấy vui|It's not funny now. I guess you had to be there.|Giờ kể không vui. Chắc phải ở đó mới thấy.`,
  dl:['Chuyện ở sân bay','Rosa','Nam',`A:You won't believe what happened at the airport.|Bạn không tin chuyện ở sân bay đâu.
B:Uh-oh. What happened?|Thôi rồi. Chuyện gì?
A:So I'm standing in line, and I realize my passport's gone.|Thế là tôi đang xếp hàng thì phát hiện mất hộ chiếu.
B:No! What did you do?|Trời! Rồi bạn làm sao?
A:I'm freaking out, and out of nowhere this kid taps me on the arm.|Tôi hoảng loạn, rồi tự dưng có đứa bé vỗ tay tôi.
B:And?|Rồi sao?
A:It turns out I dropped it at the coffee shop, and he picked it up!|Hoá ra tôi làm rơi ở quán cà phê và nó nhặt được!
B:Wow. You got so lucky.|Ôi. Bạn may quá.`],
  nat:`Yesterday I went... Then I saw... Then I said...|So I'm walking home, and I see...|Khi kể miệng, người bản xứ hay chuyển sang thì hiện tại để chuyện sống động.
She said to me that she was angry.|She was like, "I'm so mad."|"Was like" dùng để trích lời hoặc diễn cảm xúc, rất phổ biến khi nói.
In conclusion...|Long story short... / So yeah.|"In conclusion" là văn viết, không dùng khi kể chuyện.`,
  rp:`You won't believe what happened last night.|Uh-oh, what happened?|I don't believe you.|Yes, I will believe.|Đây là câu mồi, hãy hỏi tiếp.
Long story short, we got married.|No way! Congratulations!|It's a short story.|Please make it long.|Phản ứng với kết quả câu chuyện.
Anyway, where was I?|You were at the part where the dog ran off.|You were at home.|I don't know your address.|Họ hỏi đang kể đến đoạn nào.`},
 { id:'c4', t:'Xin lỗi, an ủi, khen ngợi', d:'Nói lời ấm áp đúng chỗ',
  ph:`My bad.|/maɪ ˈbæd/|Lỗi của tôi (lỗi nhỏ)|Oh, was that your seat? My bad.|Ôi, chỗ của bạn à? Lỗi của tôi.
I didn't mean to upset you.|/aɪ ˌdɪdnt ˈmiːn tu ʌpˈset jə/|Tôi không cố ý làm bạn buồn|I'm sorry. I didn't mean to upset you.|Xin lỗi. Tôi không cố ý làm bạn buồn.
Don't worry about it.|/ˌdoʊnt ˈwɝːri əˌbaʊɾɪt/|Đừng bận tâm|It's just a cup. Don't worry about it.|Có cái cốc thôi mà. Đừng bận tâm.
I'm here if you need to talk.|/aɪm ˈhɪr ɪf jə ˌniːd tə ˈtɑːk/|Cần nói chuyện thì có tôi|No pressure, but I'm here if you need to talk.|Không ép đâu, nhưng cần nói chuyện thì có tôi.
Hang in there.|/ˌhæŋ ɪn ˈðer/|Cố lên, ráng chịu nhé|I know it's hard. Hang in there.|Tôi biết là khó. Cố lên nhé.
You nailed it!|/jə ˈneɪld ɪt/|Bạn làm quá tốt!|That presentation was perfect. You nailed it!|Bài thuyết trình hoàn hảo. Bạn làm quá tốt!
That looks great on you.|/ˌðæt lʊks ˈɡreɪɾɑːn jə/|Bạn mặc cái đó đẹp lắm|New jacket? That looks great on you.|Áo mới à? Bạn mặc đẹp lắm.
That means a lot.|/ˌðæt ˈmiːnz ə ˈlɑːt/|Điều đó rất ý nghĩa với tôi|Thank you for coming. That means a lot.|Cảm ơn bạn đã đến. Tôi quý lắm.`,
  dl:['An ủi bạn trượt phỏng vấn','Chris','Lan',`A:Hey, you okay? You seem a little down.|Này, ổn không? Trông bạn hơi buồn.
B:I didn't get the job.|Tôi không được nhận.
A:Oh, I'm so sorry. I know how much you wanted it.|Ôi, tiếc quá. Tôi biết bạn muốn chỗ đó lắm.
B:Yeah. I really thought I nailed the interview.|Ừ. Tôi cứ tưởng mình phỏng vấn rất tốt.
A:I'm sure you did. Sometimes it's just bad luck.|Chắc chắn là vậy. Đôi khi chỉ là xui thôi.
B:Thanks. That means a lot.|Cảm ơn. Nghe vậy tôi ấm lòng lắm.
A:Hang in there. And I'm here if you need to talk.|Cố lên nhé. Cần nói chuyện thì có tôi.
B:Honestly, I could use some ice cream.|Thật ra giờ tôi chỉ thèm kem.`],
  nat:`Please forgive me. (lỗi nhỏ)|My bad. / Sorry about that.|"Forgive me" quá nặng cho lỗi nhỏ.
Don't be sad.|That must be really hard. / I'm so sorry.|Công nhận cảm xúc trước, đừng bảo họ hết buồn.
No, no, I'm not good. (khi được khen)|Thank you! That means a lot.|Khiêm tốn quá khiến người khen khó xử. Cứ cảm ơn.`,
  rp:`I love your haircut!|Thank you! I just got it done.|No, it's ugly.|You're welcome.|Nhận lời khen rồi thêm một chi tiết nhỏ.
My grandmother passed away last week.|I'm so sorry for your loss.|My bad.|Where did she pass?|"Sorry for your loss" là câu chia buồn chuẩn.
Sorry I spilled your coffee!|Don't worry about it.|Hang in there.|You nailed it!|Bỏ qua lỗi nhỏ.`}
]},
{ id:'s4', n:'Chặng 4', t:'Như người bản xứ', d:'Công việc, nói giảm, thành ngữ, tiếng lóng', L:[
 { id:'d1', t:'Họp hành và công sở', d:'Tiếng Anh thật trong phòng họp',
  ph:`Let's get started.|/lets ˌɡet ˈstɑːrɾɪd/|Bắt đầu thôi|Everyone's here, so let's get started.|Đủ người rồi, bắt đầu thôi.
Just a quick heads-up.|/ˌdʒʌst ə ˌkwɪk ˈhedzʌp/|Báo trước nhanh một chút|Just a quick heads-up, the client is joining at two.|Báo trước nhé, hai giờ khách sẽ vào họp.
Can we circle back to that?|/kən wi ˌsɝːkəl ˈbæk tə ˌðæt/|Lát quay lại chuyện đó nhé?|Good question. Can we circle back to that later?|Câu hỏi hay. Lát quay lại nhé?
We're on the same page.|/wɚ ɑːn ðə ˌseɪm ˈpeɪdʒ/|Chúng ta hiểu giống nhau|I just want to make sure we're on the same page.|Tôi chỉ muốn chắc là ta hiểu giống nhau.
I'll follow up by email.|/aɪl ˌfɑːloʊ ˈʌp baɪ ˈiːmeɪl/|Tôi sẽ gửi email tiếp|I'll follow up by email this afternoon.|Chiều nay tôi sẽ gửi email tiếp.
My plate is full.|/maɪ ˌpleɪt ɪz ˈfʊl/|Tôi đang ngập việc|I'd love to help, but my plate is full.|Tôi muốn giúp lắm nhưng đang ngập việc.
Keep me in the loop.|/ˌkiːp mi ɪn ðə ˈluːp/|Có gì cập nhật cho tôi nhé|Keep me in the loop on the budget.|Chuyện ngân sách có gì báo tôi nhé.
Let's touch base next week.|/lets ˌtʌtʃ ˈbeɪs ˌnekst ˈwiːk/|Tuần sau trao đổi nhanh nhé|Let's touch base next week before the launch.|Tuần sau trao đổi nhanh trước khi ra mắt nhé.`,
  dl:['Họp nhóm đầu tuần','Trưởng nhóm','Bạn',`A:Okay, let's get started. How's the campaign going?|Rồi, bắt đầu thôi. Chiến dịch sao rồi?
B:Pretty well. We're ahead of schedule, actually.|Khá tốt. Thật ra mình đang sớm hơn kế hoạch.
A:Love to hear it. Any blockers?|Tuyệt quá. Có gì vướng không?
B:Just a quick heads-up, the design team's swamped this week.|Báo trước chút, tuần này đội thiết kế ngập việc.
A:Got it. Should we push the launch?|Hiểu rồi. Có nên lùi ngày ra mắt không?
B:I don't think so. Can we circle back to that on Wednesday?|Tôi nghĩ là không. Thứ Tư ta bàn lại nhé?
A:Sure. Just keep me in the loop.|Được. Có gì báo tôi nhé.
B:Will do. I'll follow up by email.|Vâng. Tôi sẽ gửi email tiếp.`],
  nat:`I have a lot of work so I cannot do it.|My plate is pretty full right now. Can it wait until Monday?|Từ chối việc nên kèm phương án khác.
Please reply me soon.|Let me know when you get a chance.|"Reply me" sai ngữ pháp (phải là "reply to me") và nghe như giục.
Do you understand?|Does that make sense?|"Do you understand?" như đang nghi ngờ người nghe.`,
  rp:`Can you take on one more project?|My plate's pretty full. Can it wait until Monday?|I have a full plate of food.|No.|Từ chối kèm phương án thay thế.
Does that make sense?|Yep, we're on the same page.|What page is it?|I have sense.|Xác nhận đã hiểu giống nhau.
Keep me in the loop, okay?|Will do.|I will keep you.|The loop is okay.|"Will do" là cách nhận lời nhanh, tự nhiên.`},
 { id:'d2', t:'Nói giảm, nói khéo', d:'Lịch sự kiểu bản xứ là nói vòng một chút',
  ph:`I was wondering if you could help.|/aɪ wəz ˈwʌndɚɪŋ ɪf jə kəd ˈhelp/|Không biết bạn giúp được không|I was wondering if you could help me with something.|Không biết bạn giúp tôi việc này được không.
Would you mind closing the door?|/ˌwʊdʒə ˌmaɪnd ˈkloʊzɪŋ ðə ˈdɔːr/|Phiền bạn đóng cửa giúp|Would you mind closing the door? It's freezing.|Phiền bạn đóng cửa giúp? Lạnh quá.
It's not exactly cheap.|/ɪts ˌnɑːɾɪɡˌzæktli ˈtʃiːp/|Không hẳn là rẻ (tức là đắt)|It's nice, but it's not exactly cheap.|Đẹp đấy nhưng không rẻ chút nào.
I might have made a mistake.|/aɪ ˌmaɪɾəv ˌmeɪɾə mɪˈsteɪk/|Có lẽ tôi đã nhầm|I might have made a mistake in the report.|Có lẽ tôi đã nhầm trong báo cáo.
No offense, but it needs work.|/ˌnoʊ əˈfens bəɾɪt ˌniːdz ˈwɝːk/|Đừng giận nhé, nhưng cần sửa thêm|No offense, but it needs work.|Đừng giận nhé, nhưng cần sửa thêm.
I hate to bother you.|/aɪ ˌheɪt tə ˈbɑːðɚ jə/|Ngại làm phiền bạn quá|I hate to bother you, but is this your car?|Ngại phiền bạn quá, nhưng đây là xe bạn à?
I'd rather not talk about it.|/aɪd ˌræðɚ ˌnɑːt ˈtɑːk əˌbaʊɾɪt/|Tôi không muốn nói về chuyện đó|If it's okay, I'd rather not talk about it.|Nếu được thì tôi không muốn nói chuyện đó.
It's kind of a long story.|/ɪts ˌkaɪndəvə ˌlɔːŋ ˈstɔːri/|Chuyện dài lắm|Why did I move? It's kind of a long story.|Sao tôi chuyển nhà à? Chuyện dài lắm.`,
  dl:['Góp ý với hàng xóm','Hàng xóm','Bạn',`A:Oh, hey! What's up?|Ồ chào! Có gì không?
B:Hey, I hate to bother you, but it's about the music.|Chào, ngại phiền bạn quá, nhưng là chuyện nhạc.
A:Oh no, is it too loud?|Thôi chết, to quá à?
B:It's a little loud, yeah. I have an early morning tomorrow.|Ừ, hơi to. Mai tôi phải dậy sớm.
A:I'm so sorry. I had no idea.|Xin lỗi nhiều. Tôi không biết luôn.
B:No worries. Would you mind turning it down a bit?|Không sao. Phiền bạn vặn nhỏ chút nhé?
A:Of course not. I'll turn it off right now.|Không phiền gì. Tôi tắt ngay.
B:Thanks, I really appreciate it.|Cảm ơn, tôi rất cảm kích.`],
  nat:`Please help me.|Could you give me a hand?|"Please help me" nghe như đang kêu cứu.
The food is bad.|It's not my favorite.|Nói giảm: "not my favorite" thường nghĩa là không thích.
Can you open the window?|Would you mind opening the window?|Sau "would you mind" là V-ing. Đồng ý thì đáp "Not at all".`,
  rp:`Would you mind moving your bag?|Oh, not at all!|Yes, I mind.|I have a good mind.|"Would you mind" hỏi có phiền không, nên đồng ý là "not at all".
How was the movie?|It wasn't exactly a masterpiece.|It's exactly at nine.|I was fine.|Nói giảm để chê nhẹ.
Why did you two break up?|I'd rather not talk about it.|I rather to talk.|Because I'm rather.|Từ chối trả lời lịch sự. Sau "I'd rather not" là động từ nguyên mẫu.`},
 { id:'d3', t:'Cụm động từ và thành ngữ', d:'Những cụm nghe mỗi ngày mà sách ít dạy',
  ph:`I'll figure it out.|/aɪl ˌfɪɡjɚ ɪɾˈaʊt/|Tôi sẽ tìm ra cách|I'm not sure how yet, but I'll figure it out.|Chưa biết làm sao nhưng tôi sẽ tìm ra cách.
I ended up staying home.|/aɪ ˌendɪd ˌʌp ˌsteɪɪŋ ˈhoʊm/|Rốt cuộc tôi ở nhà|We had plans, but I ended up staying home.|Có hẹn rồi nhưng rốt cuộc tôi ở nhà.
It slipped my mind.|/ɪt ˌslɪpt maɪ ˈmaɪnd/|Tôi quên khuấy mất|I meant to call you, but it slipped my mind.|Tôi định gọi mà quên khuấy mất.
Let's play it by ear.|/lets ˌpleɪ ɪt baɪ ˈɪr/|Tới đâu tính tới đó|No plan yet. Let's play it by ear.|Chưa có kế hoạch. Tới đâu tính tới đó.
I'm under the weather.|/aɪm ˌʌndɚ ðə ˈweðɚ/|Tôi hơi mệt, không khoẻ|I'm a little under the weather today.|Hôm nay tôi hơi mệt.
It's a piece of cake.|/ɪts ə ˌpiːs ə ˈkeɪk/|Dễ như ăn bánh|Don't worry, the test is a piece of cake.|Đừng lo, bài kiểm tra dễ ợt.
I can't put up with it.|/aɪ ˌkænt pʊɾ ˈʌp wɪð ɪt/|Tôi không chịu nổi nữa|The noise is awful. I can't put up with it.|Ồn kinh khủng. Tôi không chịu nổi.
Better late than never.|/ˌbeɾɚ ˌleɪt ðən ˈnevɚ/|Muộn còn hơn không|You finally replied! Better late than never.|Cuối cùng cũng trả lời! Muộn còn hơn không.`,
  dl:['Quên sinh nhật','Tom','Vy',`A:Hey, did you call your sister? It was her birthday yesterday.|Này, gọi cho chị bạn chưa? Hôm qua sinh nhật chị ấy.
B:Oh no. It completely slipped my mind.|Thôi chết. Tôi quên khuấy mất.
A:You could still send her something.|Vẫn gửi quà được mà.
B:Yeah, better late than never. Any ideas?|Ừ, muộn còn hơn không. Có ý gì không?
A:Flowers are always a safe bet.|Hoa thì lúc nào cũng an toàn.
B:She's been under the weather, so maybe soup too.|Chị ấy đang không khoẻ, nên chắc thêm súp nữa.
A:That's really sweet. Do you know where to order it?|Dễ thương quá. Biết đặt ở đâu không?
B:Not yet, but I'll figure it out.|Chưa, nhưng tôi sẽ tìm ra cách.`],
  nat:`I will find a solution.|I'll figure it out.|"Figure out" là một trong những cụm người bản xứ dùng nhiều nhất.
Finally, I stayed at home.|I ended up staying home.|"End up + V-ing" là kết quả ngoài dự định. "Finally" là chờ mãi mới được.
It's raining cats and dogs.|It's pouring.|Thành ngữ nổi tiếng trong sách nhưng nay ít ai nói.`,
  rp:`What's the plan for tonight?|Let's play it by ear.|I don't play music.|My ear hurts.|Nghĩa là không lên kế hoạch, tuỳ tình hình.
You don't look so good.|Yeah, I'm a bit under the weather.|The weather is good.|I look at you.|Nói mình không khoẻ.
How was the driving test?|Piece of cake!|I ate a cake.|I put up with cake.|Nghĩa là rất dễ.`},
 { id:'d4', t:'Tiếng lóng và nhắn tin', d:'Hiểu bạn bè, phim và mạng xã hội',
  ph:`Not gonna lie.|/ˌnɑːt ɡənə ˈlaɪ/|Nói thật là... (nhắn tin viết tắt: ngl)|Not gonna lie, I'm exhausted.|Nói thật là tôi kiệt sức.
That's a red flag.|/ˌðæts ə ˌred ˈflæɡ/|Dấu hiệu đáng ngờ đấy|He never asks about you? That's a red flag.|Anh ta không bao giờ hỏi về bạn? Đáng ngờ đấy.
She ghosted me.|/ʃi ˈɡoʊstɪd miː/|Cô ấy biến mất, không trả lời tôi nữa|We went on two dates and then she ghosted me.|Hẹn hò hai lần rồi cô ấy lặn mất tăm.
I'm obsessed with this song.|/aɪm əbˈsest wɪð ðɪs ˈsɔːŋ/|Tôi mê bài này quá|I'm obsessed with this song right now.|Dạo này tôi mê bài này quá.
It's not a big deal.|/ɪts ˌnɑːɾə ˌbɪɡ ˈdiːl/|Không có gì to tát|Relax, it's not a big deal.|Bình tĩnh, không có gì to tát.
I'm gonna call it a night.|/aɪm ɡənə ˌkɑːl ɪɾə ˈnaɪt/|Tôi nghỉ, đi ngủ đây|I'm tired. I'm gonna call it a night.|Mệt rồi. Tôi đi nghỉ đây.
He's low-key funny.|/hiz ˌloʊ kiː ˈfʌni/|Anh ấy hài ngầm đấy|He's quiet, but he's low-key funny.|Anh ấy ít nói nhưng hài ngầm.
Hit me up later.|/ˌhɪt mi ˌʌp ˈleɪɾɚ/|Lát nhắn tôi nhé|If you get bored, hit me up later.|Chán thì lát nhắn tôi nhé.`,
  dl:['Kể chuyện hẹn hò','Zoe','My',`A:So, how did the date go?|Sao, buổi hẹn thế nào?
B:Not gonna lie, it was kind of a disaster.|Nói thật là hơi thảm hoạ.
A:Oh no. Spill the tea.|Trời. Kể hết đi.
B:He talked about his ex for an hour.|Anh ta nói về người yêu cũ cả tiếng.
A:Yikes. That's a huge red flag.|Eo. Đáng ngờ lắm đấy.
B:I know, right? I just wanted to go home.|Đúng không? Tôi chỉ muốn về nhà.
A:Are you gonna see him again?|Có gặp lại anh ta không?
B:Absolutely not. Anyway, I'm gonna call it a night.|Không đời nào. Thôi tôi đi nghỉ đây.`],
  nat:`I like it very much.|I'm obsessed. / I love it.|Bạn bè nói chuyện hay phóng đại một chút.
I will go to sleep now. Goodnight.|I'm gonna call it a night.|"Call it a night" dùng cả khi rời tiệc về nhà.
Hahaha, very funny.|lol / I'm dead|"Very funny" viết không kèm gì dễ bị hiểu là mỉa mai.`,
  rp:`Sorry I forgot to text back!|It's not a big deal.|That's a red flag.|You are a ghost.|Trấn an rằng chuyện nhỏ.
He asked me for money on the first date.|Yikes, that's a red flag.|I'm obsessed.|Hit me up later.|Cảnh báo dấu hiệu xấu.
I'm gonna call it a night.|Okay, get some rest!|Call what?|It is a night.|Người kia muốn nghỉ.`}
]}];
const rows = (s) => s.trim().split('\n').map((l) => l.split('|'));
// Các cấp A1–B2: nội dung nằm trong data/a1.js, a2.js, b1.js, b2.js
function parseLevel(k) {
  const L = []; let l;
  for (const r of RAW[k].trim().split('\n')) {
    const t = /^[AB]:/.test(r) ? 'dl' : r[0], v = r.slice(t === '@' ? 1 : 2);
    if (t === '@') { const [id, n, d] = v.split(' | '); L.push(l = { id, lv: k, t: n, d, S: [], G: [], Q: [], R: [] }); }
    else if (t === 'W') l.words = v.split('; ').map((x, i) => { const [en, vi] = x.split('='); return { id: l.id + '-w' + i, en, vi, ipa: IPA[en] ? '/' + IPA[en] + '/' : '', l }; });
    else if (t === 'S') l.S.push(v.split('|'));
    else if (t === 'G') { const [n, f, e] = v.split(' | '); l.G.push({ n, f, e, ex: [] }); }
    else if (t === '=') l.G[l.G.length - 1].ex.push(v.split('|'));
    else if (t === 'x') l.G[l.G.length - 1].x = v.split('|');
    else if (t === 'D') { const [ctx, A, B] = v.split(' | '); l.dl = { ctx, A, B, x: [] }; }
    else if (t === 'dl') { const [en, vi] = v.split('|'); l.dl.x.push({ w: r[0], en, vi }); }
    else if (t === 'Q') l.Q.push(v.split('|'));
    else if (t === 'R') l.R.push(v.split('|'));
  }
  // Ôn tập sau mỗi 3 bài và thi cuối cấp
  const out = [];
  L.forEach((x, i) => { out.push(x); if (i % 3 === 2) out.push({ id: `${k}-r${i}`, lv: k, review: L.slice(i - 2, i + 1), n: 20, t: `Ôn tập bài ${i - 1}–${i + 1}`, d: '20 câu tổng hợp, đạt 70% để qua' }); });
  out.push({ id: k + '-f', lv: k, review: L, n: 40, t: 'Kiểm tra cuối cấp ' + k.toUpperCase(), d: '40 câu tổng hợp cả 12 bài, đạt 70% để qua' });
  return out;
}
STAGES.splice(1, 0,
  { id: 'a1', n: 'A1', t: 'Căn bản', d: 'Nói về bản thân, gia đình, việc hằng ngày bằng câu ngắn', L: parseLevel('a1') },
  { id: 'a2', n: 'A2', t: 'Sơ cấp', d: 'Kể chuyện đã qua, nói kế hoạch, xử lý tình huống quen thuộc', L: parseLevel('a2') },
  { id: 'b1', n: 'B1', t: 'Trung cấp', d: 'Nêu ý kiến, kể trải nghiệm, xoay xở khi đi làm và du lịch', L: parseLevel('b1') },
  { id: 'b2', n: 'B2', t: 'Trung cao cấp', d: 'Tranh luận, đàm phán, thuyết trình, nói sắc thái', L: parseLevel('b2') },
  { id: 'c1', n: 'C1', t: 'Cao cấp', d: 'Lập luận, sắc thái và ngữ pháp cần cho band 7 đến 8', L: parseLevel('c1') });
// IELTS: 5 bài chiến lược, 4 bài Task 1, 12 chủ đề đủ 4 kỹ năng, 4 đề tính giờ
const IE_U = (() => {
  const L = []; let l, Q;
  for (const r of RAW.i.trim().split('\n')) {
    const t = r[0], v = r.slice(t === '@' ? 1 : 2);
    if (t === '@') { const [id, n, d] = v.split(' | '); L.push(l = { id, ie: 'u', name: n, t: `Chủ đề ${L.length + 1}: ${n}`, d, p: [], RQ: [], LQ: [], s1: [], s3: [], O: [], E: [] }); Q = l.RQ; }
    else if (/^[AB]:/.test(r)) l.L.x.push({ w: t, en: v });
    else if (t === 'W') l.words = v.split('; ').map((x, i) => { const [en, vi] = x.split('='); return { id: l.id + '-w' + i, en, vi, ipa: IPA[en] ? '/' + IPA[en] + '/' : '', l }; });
    else if (t === 'L') { const [ctx, A, B] = v.split(' | '); l.L = { ctx, A, B, x: [] }; Q = l.LQ; }
    else if (t === 'T') { const [q, a, why] = v.split('|'); Q.push({ t, q, a, why }); }
    else if (t === 'M') { const c = v.split('|'); Q.push({ t, q: c[0], a: c[1], o: c.slice(1, 5), why: c[5] }); }
    else if (t === 'C') { const [q, a, why] = v.split('|'); Q.push({ t, q, a, why }); }
    else if (t === '1' || t === '3') l['s' + t].push(v.split('|'));
    else if (t === '2') l.s2 = v.split('|');
    else if (t === 'P' || t === 'K') l[t] = v;
    else l[t].push(v); // p, O, E
  }
  return L;
})();
const IE_L = [];
IE_U.forEach((u, i) => { IE_L.push(u); if (i % 3 === 2) IE_L.push({ id: 'im-' + (i + 1) / 3, ie: 'm', us: IE_U.slice(i - 2, i + 1), t: `Đề tính giờ ${(i + 1) / 3}`, d: `Nghe và Đọc của chủ đề ${i - 1} đến ${i + 1}, 30 phút` }); });
STAGES.push(
  { id: 'i0', n: 'Bước 1', t: 'Hiểu đề và chiến lược', d: 'Cách tính 8.0 và cách làm từng kỹ năng', L: IELTS_GUIDE.map((g) => Object.assign(g, { ie: 'g', q: rows(g.q) })) },
  { id: 'i1', n: 'Bước 2', t: 'Writing Task 1', d: 'Biểu đồ đường, biểu đồ cột, quy trình, bản đồ', L: IELTS_T1.map((g) => Object.assign(g, { ie: 't' })) },
  { id: 'i2', n: 'Bước 3', t: '12 chủ đề, đủ 4 kỹ năng', d: 'Mỗi chủ đề có từ vựng, bài đọc, bài nghe, phần nói và một đề Task 2', L: IE_L });
// Kho luyện và đề đủ độ dài
const IE_B = [
  { id: 'ib-1', ie: 'q', bank: 'col', t: 'Kết hợp từ', d: '40 cụm từ hay dùng trong Viết và Nói' },
  { id: 'ib-2', ie: 'q', bank: 'para', t: 'Diễn đạt lại', d: 'Nhận ra hai câu cùng nghĩa, chìa khoá của Nghe và Đọc' },
  { id: 'ib-3', ie: 'q', bank: 'err', t: 'Lỗi người Việt hay mắc', d: '30 lỗi ngữ pháp kéo điểm Viết xuống' },
  { id: 'ib-4', ie: 'w', t: 'Kho 30 đề Writing Task 2', d: 'Đủ 5 dạng, có gợi ý ý tưởng' },
  { id: 'ib-5', ie: 's', t: 'Kho đề Speaking', d: '30 thẻ Part 2 kèm Part 3, 20 chủ đề Part 1' }];
const IE_F = (() => {
  const L = []; let l, Q, X;
  for (const r of RAW.f.trim().split('\n')) {
    const t = r[0], v = r.slice(t === '@' ? 1 : 2), c = v.split('|');
    if (t === '@') { const [id, n, d] = v.split(' | '); L.push(l = { id, ie: 'f', t: n, d, Ls: [], Ps: [], s1: [], s3: [], O: [], E: [], t1: FULL_T1[L.length] }); }
    else if (/^[AB]:/.test(r)) l.Ls[l.Ls.length - 1].L.x.push({ w: t, en: v });
    else if (t === 'L') { const [ctx, A, B] = v.split(' | '); Q = []; l.Ls.push({ L: { ctx, A, B, x: [] }, LQ: Q }); }
    else if (t === 'P') { Q = []; l.Ps.push({ P: v.replace(/^Reading \d: /, ''), p: [], RQ: Q, abc: 1 }); }
    else if (t === 'p') l.Ps[l.Ps.length - 1].p.push(v);
    else if (t === 'X') X = { h: c[0], o: c.slice(1) };
    else if (t === 'm') Q.push({ t, q: c[0], a: c[1], why: c[2], X });
    else if (t === 'M') Q.push({ t, q: c[0], a: c[1], o: c.slice(1, 5), why: c[5] });
    else if (t === 'T' || t === 'Y' || t === 'C') Q.push({ t, q: c[0], a: c[1], why: c[2] });
    else if (t === '1' || t === '3') l['s' + t].push(c);
    else if (t === '2') l.s2 = c;
    else if (t === 'K') l.K = v;
    else l[t].push(v); // O, E
  }
  return L;
})();
STAGES.push(
  { id: 'i3', n: 'Bước 4', t: 'Kho luyện', d: 'Kết hợp từ, diễn đạt lại, sửa lỗi, kho đề Viết và Nói', L: IE_B },
  { id: 'i4', n: 'Bước 5', t: 'Đề đủ độ dài', d: 'Số câu và thời gian như thi thật. Nên làm một phần trong một lần ngồi', L: IE_F });
const LEVELS = [['i', 'IELTS 8.0', ['i0', 'i1', 'i2', 'i3', 'i4']], ['p', 'Phát âm', ['p']], ['a1', 'A1', ['a1']], ['a2', 'A2', ['a2']], ['b1', 'B1', ['b1']], ['b2', 'B2', ['b2']], ['c1', 'C1', ['c1']], ['n', 'Bản xứ', ['s1', 's2', 's3', 's4']]]
  .map(([id, n, st]) => ({ id, n, st: st.map((x) => STAGES.find((s) => s.id === x)) }));
const ALL = [];
STAGES.forEach((s) => s.L.forEach((l) => {
  if (l.pron) { l.q = rows(l.q); l.pts = l.pts.map(([h, p, ex]) => ({ h, p, ex: rows(ex) })); }
  else if (!l.lv && !l.ie) {
    l.ph = rows(l.ph).map(([en, ipa, vi, ex, exVi], i) => ({ id: l.id + '-' + i, en, ipa, vi, ex, exVi, l }));
    l.dl = { ctx: l.dl[0], A: l.dl[1], B: l.dl[2], x: l.dl[3].trim().split('\n').map((r) => { const [en, vi] = r.slice(2).split('|'); return { w: r[0], en, vi }; }) };
    l.nat = rows(l.nat); l.rp = rows(l.rp);
  }
  ALL.push(l);
}));
LEVELS.forEach((v) => v.st.forEach((s) => s.L.forEach((l) => { l.level = v; })));
// Mọi mục đưa vào lịch ôn và tra cứu: từ của các cấp + cụm từ của phần Bản xứ
const PHRASES = ALL.flatMap((l) => l.words || l.ph || []);
