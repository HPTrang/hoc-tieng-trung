{
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Path data: lessons & words come from data/*.js (one file per level) */
const STAGES=[
 {k:'p',n:'Phát âm',band:0,sub:'Nền móng: thanh điệu, phụ âm, vần và biến điệu'},
 {k:'1',n:'HSK 1',band:0,sub:'Giao tiếp sinh tồn: chào hỏi, mua bán, ăn uống, đi lại'},
 {k:'2',n:'HSK 2',band:0,sub:'Cuộc sống hằng ngày và du lịch'},
 {k:'3',n:'HSK 3',band:0,sub:'Công việc cơ bản, kể chuyện, nêu ý kiến'},
 {k:'4',n:'HSK 4',band:1,sub:'Trao đổi công việc, thảo luận'},
 {k:'5',n:'HSK 5',band:1,sub:'Họp, trình bày, đàm phán đơn giản'},
 {k:'6',n:'HSK 6',band:1,sub:'Giao tiếp tự nhiên trong hầu hết tình huống'},
 {k:'7',n:'HSK 7',band:2,sub:'Cao cấp'},
 {k:'8',n:'HSK 8',band:2,sub:'Cao cấp'},
 {k:'9',n:'HSK 9',band:2,sub:'Cao cấp: thành thạo, chuyên ngành'}];
const BANDS=['Sơ cấp','Trung cấp','Cao cấp'];
const PRACT=new Set(['Phát âm từ','Viết chữ','Chính tả','Luyện nghe','Bài đọc']);
function rdParse(r){return{t:r.t.trim().split('\n').map(x=>{const a=x.split('|');return{h:a[0],p:a[1],v:a[2]}}),q:r.q.trim().split('\n').map(x=>{const a=x.split('|');return{h:a[0],p:a[1],v:a[2],opts:[{t:a[3],ok:1}].concat(a[4].split('/').map(t=>({t})))}})}}
function addPract(l,RD){const st=l.steps;if(st.some(x=>x.t==='pw'||x.t==='ls'))return;let wi=-1;st.forEach((x,i)=>{if(x.t==='words')wi=i});if(wi<0)return;
  st.splice(wi+1,0,{t:'pw',name:'Phát âm từ'},{t:'hw',name:'Viết chữ'},{t:'dw',name:'Chính tả'});
  let di=st.findIndex(x=>x.t==='dialog');if(di<0)di=st.findIndex(x=>x.t==='compose'||x.t==='claude'||x.t==='check');if(di<0)di=st.length;
  st.splice(di,0,{t:'ls',name:'Luyện nghe'});const r=RD&&RD[l.id];if(r)st.unshift({t:'rd',name:'Bài đọc',rd:rdParse(r)})}
const SOON={},LESSONS=[],W=[];
for(const s of STAGES){const d=HSK.L[s.k];if(!d)continue;
  if(d.soon&&d.soon.length)SOON[s.k]=d.soon;
  for(const l of d.lessons||[]){l.stage=s.k;if(s.k!=='p'&&!l.final)addPract(l,d.read);if(s.k!=='p'&&!l.steps.some(x=>x.t==='check'))l.steps.push({t:'check',name:'Kiểm tra bài'});LESSONS.push(l)}
  if(s.k==='p')continue;
  for(const line of (d.words||'').trim().split('\n')){if(!line.trim())continue;const[h,p,m]=line.split('|');if(!W.some(o=>o.h===h))W.push({i:W.length,h,p,m,lv:s.k})}
  for(const l of d.lessons||[])l.steps.filter(x=>x.t==='words').forEach(x=>x.items.forEach(w=>{const o=W.find(o=>o.h===w.h);if(o){if(!o.hv)o.hv=w.hv}else W.push({i:W.length,h:w.h,p:w.p,m:w.v,hv:w.hv,lv:s.k})}));
}
let LV='1';try{const v=localStorage.getItem('hsk-level');if(v&&W.some(w=>w.lv===v))LV=v}catch(e){}
const AW=()=>W.filter(w=>w.lv===LV);

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MARK={'̄':1,'́':2,'̌':3,'̀':4};
const toneOf=p=>{for(const c of p.normalize('NFD'))if(MARK[c])return MARK[c];return 0};
const strip=p=>p.normalize('NFD').replace(/[̄́̌̀]/g,'').normalize('NFC');
const rnd=n=>Math.floor(Math.random()*n);


let S={known:[],tab:'home',order:W.map(w=>w.i),pos:0,onlyNew:false,viFirst:false,qOk:0,qBad:0,qStr:0,tOk:0,tBad:0};
const KEY='hsk1-vi-v1';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({known:S.known,knownH:S.known.map(i=>W[i]&&W[i].h).filter(Boolean),onlyNew:S.onlyNew,viFirst:S.viFirst}))}catch(e){}};

function start(d){
  try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');if(Array.isArray(s.knownH))S.known=s.knownH.map(h=>W.findIndex(w=>w.h===h)).filter(i=>i>=0);else if(Array.isArray(s.known))S.known=s.known;S.onlyNew=!!s.onlyNew;S.viFirst=!!s.viFirst}catch(e){}
  if(d&&d.order)Object.assign(S,d);
  if(S.tab==='lesson')S.tab='home';
  if(!Array.isArray(S.order)||S.order.length!==W.length)S.order=W.map(w=>w.i);
  $('tot').textContent=AW().length;
  $('onlyNew').checked=S.onlyNew;$('viFirst').checked=S.viFirst;
  sFill();sRender();
  setTab(S.tab);renderProg();renderCard();newQ();newT();renderList();
}
window.claude?.hot?.snapshot?.(()=>S);

const isKnown=i=>S.known.includes(i);
function renderProg(){const a=AW(),k=S.known.filter(i=>W[i]&&W[i].lv===LV).length;$('kn').textContent=k;$('tot').textContent=a.length;$('barI').style.width=(a.length?k/a.length*100:0)+'%';}

/* Speech */
const FEM=/ting|mei-?jia|sinji|lili|lilian|yu-?shu|shasha|yue|xiao|yaoyao|huihui|hiumaan|hiugaai|hsiaochen|hsiaoyu|tracy|danny?a|female|女/i;
const MALE=/kangkang|yun|han\b|li-?mu|zhiwei|wanlung|male|男/i;
const VK='hsk1-voice-v1';
let V={name:'',pitch:1.15,rate:.8};
try{Object.assign(V,JSON.parse(localStorage.getItem(VK)||'{}'))}catch(e){}
const saveV=()=>{try{localStorage.setItem(VK,JSON.stringify(V))}catch(e){}};
let voices=[],zh=null;
const isWu=v=>/^wuu|shanghai|上海/i.test(v.lang+' '+v.name);
const sex=v=>FEM.test(v.name)&&!MALE.test(v.name)?1:MALE.test(v.name)?-1:0;
function region(v){const l=v.lang.toLowerCase();
  if(isWu(v))return 'Thượng Hải (tiếng Ngô)';
  if(/hk|yue/.test(l))return 'Hồng Kông (tiếng Quảng)';
  if(/tw/.test(l))return 'Đài Loan';
  return 'Phổ thông'}
const CV=[['claude:airy','Claude · Airy (nhẹ, thoáng)'],['claude:glassy','Claude · Glassy (trong)'],['claude:buttery','Claude · Buttery (mềm)'],['claude:rounded','Claude · Rounded (ấm)']];
let tts=null,dict=null;
const isC=()=>tts&&V.name.startsWith('claude:');
function loadVoices(){
  try{voices='speechSynthesis' in window?speechSynthesis.getVoices().filter(v=>/^(zh|cmn|yue|wuu)/i.test(v.lang)||isWu(v)):[]}catch(e){voices=[]}
  const rank=v=>(/cn|cmn/i.test(v.lang)?0:isWu(v)?1:2)*10-sex(v)*3-(/natural|premium|enhanced|neural/i.test(v.name)?1:0);
  voices.sort((a,b)=>rank(a)-rank(b));
  zh=voices.find(v=>v.name===V.name)||voices.find(v=>sex(v)===1&&/cn/i.test(v.lang))||voices[0]||null;
  const sel=$('vSel');
  const dev=voices.map(v=>`<option value="${esc(v.name)}">${esc(v.name.replace(/^Microsoft |^Google /,''))} · ${esc(region(v))}${sex(v)===1?' · nữ':sex(v)===-1?' · nam':''}</option>`).join('');
  sel.innerHTML=(tts?`<optgroup label="Giọng Claude">${CV.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('')}</optgroup>`:'')+
    (dev?`<optgroup label="Giọng trên máy">${dev}</optgroup>`:(tts?'':'<option>Chưa có giọng tiếng Trung trên máy</option>'));
  if(isC())sel.value=V.name;else if(zh)sel.value=zh.name;
  const wu=voices.some(isWu);
  $('vInfo').textContent=!voices.length&&!tts?'Máy chưa có giọng đọc tiếng Trung. Trên iPad: Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Trung, tải giọng nữ (ví dụ Tingting, Lili).':
    wu?'Giọng Thượng Hải đọc theo tiếng Ngô (Thượng Hải), khác cách đọc phổ thông của pinyin HSK.':
    (tts?'Giọng Claude không chỉnh được độ cao; dùng thanh Tốc độ. ':'')+'Độ cao giọng chỉ áp dụng cho giọng trên máy.';
}
function syncV(){$('vPitch').value=V.pitch;$('vRate').value=V.rate;$('vPitchO').textContent=(+V.pitch).toFixed(2);$('vRateO').textContent=(+V.rate).toFixed(2)}
loadVoices();if('speechSynthesis' in window)speechSynthesis.onvoiceschanged=loadVoices;
syncV();
const CL=window.claude;
if(CL&&CL.use){
  CL.use('tts').then(t=>{if(t){tts=t;loadVoices()}}).catch(()=>{});
  CL.use('dictation').then(d=>{if(d){dict=d;speakReady()}}).catch(()=>{});
}
function micTip(m){let t=$('micTip');if(!t){t=document.createElement('div');t.id='micTip';t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);width:min(560px,92vw);background:#0f1a33;color:#fff;padding:12px 16px;border-radius:12px;font-size:15px;line-height:1.45;z-index:9999;box-shadow:0 8px 30px rgba(0,0,0,.25);cursor:pointer';t.onclick=()=>{t.hidden=true};document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>{t.hidden=true},10000)}
const isCriOS=/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);let micTold=false;
const MICERR={'not-allowed':'Trang chưa được phép dùng micro. Trên iPad: Cài đặt › Safari › Micro › Cho phép (dùng Chrome thì vào Cài đặt › Chrome › Micro), rồi tải lại trang.','service-not-allowed':'Nhận giọng nói đang tắt. Vào Cài đặt › Cài đặt chung › Bàn phím › bật Đọc chính tả, rồi mở trang bằng Safari.','audio-capture':'Không lấy được tiếng từ micro. Kiểm tra micro hoặc tai nghe rồi thử lại.','network':'Nhận giọng nói cần mạng. Kiểm tra kết nối rồi thử lại.','no-speech':'Chưa nghe thấy giọng. Bấm lại, nói to và gần micro hơn.'};
function webDict(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
  let r=null,P=()=>{},F=()=>{},SS=()=>{},on=false,wd=0,got=false,last='';
  const mk=()=>{r=new SR();r.lang='zh-CN';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;got=false;last='';
    r.onstart=()=>{clearTimeout(wd);on=true;SS({state:'listening'})};
    r.onresult=e=>{let it='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal){got=true;last='';F({text:t})}else it+=t}if(it)last=it;P({text:it})};
    r.onerror=e=>{clearTimeout(wd);const m=MICERR[e.error];if(m)micTip(m);
      if(e.error==='not-allowed'||e.error==='service-not-allowed'){dict=null;setTimeout(()=>{try{sRender()}catch(x){}try{if(!$('lesson').hidden)renderLesson()}catch(x){}},50)}};
    r.onend=()=>{clearTimeout(wd);if(!got&&last){F({text:last});last=''}const was=on;on=false;SS({state:'idle'})}};
  return{start:()=>{try{mk();r.start();
      if(isCriOS&&!micTold){micTold=true;micTip('Bạn đang dùng Chrome. Nhận giọng nói trên iPad chạy ổn nhất khi mở trang bằng Safari.')}
      wd=setTimeout(()=>{if(on)return;try{r.abort()}catch(e){}micTip('Micro không phản hồi. Trên iPad nên mở trang bằng Safari và bật Đọc chính tả (Cài đặt › Cài đặt chung › Bàn phím). Hoặc bấm vào ô gõ rồi dùng nút micro trên bàn phím để đọc.');SS({state:'idle'})},4000);
      return Promise.resolve()}catch(e){micTip('Chưa bật được micro. Hãy mở trang bằng Safari, bật Đọc chính tả, hoặc dùng nút micro trên bàn phím.');return Promise.reject(e)}},
    stop:()=>{clearTimeout(wd);try{r&&on&&r.stop()}catch(e){}return Promise.resolve()},
    onPartial:f=>{P=f},onFinal:f=>{F=f},onState:f=>{SS=f}}}
setTimeout(()=>{if(!dict){const d=webDict();if(d){dict=d;try{speakReady()}catch(e){}}}},1500);
$('vSel').onchange=e=>{const v=e.target.value;if(v.startsWith('claude:')){V.name=v}else{zh=voices.find(x=>x.name===v)||zh;V.name=zh?zh.name:''}saveV();say('你好，我是你的汉语老师。')};
$('vPitch').oninput=e=>{V.pitch=+e.target.value;syncV();saveV()};
$('vRate').oninput=e=>{V.rate=+e.target.value;syncV();saveV()};
$('vTest').onclick=()=>say('你好，很高兴认识你。');
$('vSoft').onclick=()=>{
  const nat=['xiaochen','xiaoxiao','xiaoyi','xiaohan','xiaomo'].map(n=>voices.find(v=>/cn/i.test(v.lang)&&new RegExp(n,'i').test(v.name)&&/natural|neural|online/i.test(v.name))).find(Boolean);
  const prem=voices.find(v=>sex(v)===1&&/cn/i.test(v.lang)&&/premium|enhanced|cao cấp|nâng cao/i.test(v.name));
  const fem=voices.find(v=>sex(v)===1&&/cn/i.test(v.lang))||voices.find(v=>sex(v)===1);
  const f=nat||(tts?null:prem||fem);
  if(f){zh=f;V.name=f.name}else if(tts){V.name='claude:airy'}else if(prem||fem){zh=prem||fem;V.name=zh.name}
  $('vSel').value=V.name;V.pitch=1.1;V.rate=.85;syncV();saveV();
  $('vInfo').textContent=nat?'Đang dùng giọng Natural '+nat.name.replace(/^Microsoft /,'')+'.':isC()?'Đang dùng giọng Claude Airy. Mở bằng Edge trên máy tính để có giọng Xiaochen / Xiaoxiao tự nhiên hơn.':'Mở bằng Edge trên máy tính để có giọng Xiaochen / Xiaoxiao tự nhiên hơn.';
  say('您好，欢迎来到北京。很高兴认识您。')};
function sayDevice(t,mul){
  return new Promise(res=>{
  try{
    if(!('speechSynthesis' in window))throw 0;
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=zh?zh.lang:'zh-CN';u.rate=V.rate*mul;u.pitch=V.pitch;if(zh)u.voice=zh;
    u.onend=u.onerror=()=>res();setTimeout(res,600+t.length*450/mul);speechSynthesis.speak(u);
    $('voiceNote').textContent=zh?'':'Nếu không nghe thấy, hãy cài giọng đọc tiếng Trung trong cài đặt máy.';
  }catch(e){$('voiceNote').textContent='Trình duyệt này không hỗ trợ đọc thành tiếng.';res()}
  });
}
function say(t,mul=1){
  if(isC()){
    const rate=Math.min(1.5,Math.max(.7,V.rate*mul));$('voiceNote').textContent='';
    return tts.speak(t,{voice:V.name.slice(7),language:'zh',rate}).catch(err=>{if(!err||err.code!=='viewer_stopped'&&err.code!=='busy')return sayDevice(t,mul)});
  }
  return sayDevice(t,mul);
}

/* Stats & home */
const STK='hsk1-stats-v1';const ST={days:{},wrong:{},ok:0,bad:0};
try{Object.assign(ST,JSON.parse(localStorage.getItem(STK)||'{}'));if(ST.wrongH){ST.wrong={};for(const[h,n]of Object.entries(ST.wrongH)){const i=W.findIndex(w=>w.h===h);if(i>=0)ST.wrong[i]=n}}}catch(e){}
const dkey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>dkey(new Date());
function track(ok,wi,clear){
  ST.days[today()]=(ST.days[today()]||0)+1;
  if(ok)ST.ok++;else ST.bad++;
  if(wi!=null&&W[wi]&&typeof srAns==='function')srAns(W[wi].h,ok);
  if(wi!=null){if(ok){if(ST.wrong[wi]){ST.wrong[wi]--;if(clear||!ST.wrong[wi])delete ST.wrong[wi]}}else ST.wrong[wi]=(ST.wrong[wi]||0)+1}
  try{ST.wrongH=Object.fromEntries(Object.entries(ST.wrong).filter(([i])=>W[i]).map(([i,n])=>[W[i].h,n]));localStorage.setItem(STK,JSON.stringify(ST))}catch(e){}
  $('streakTop').textContent=streak();
}
function streak(){let n=0;const d=new Date();if(!ST.days[dkey(d)])d.setDate(d.getDate()-1);while(ST.days[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n}
const GOAL=20;
var TMK='study-time-v2',TM=(()=>{try{const o=JSON.parse(localStorage.getItem(TMK)||'null');return o&&o.d?o:{d:{}}}catch(e){return{d:{}}}})(),TMG=30,tmAct=Date.now(),tmLast=Date.now(),tmDirty=0,tmSum=null;
{const k=today();if(TM.seen&&TM.seen!==k&&TM.d[TM.seen]>=30)tmSum=TM.seen;TM.seen=k;try{localStorage.setItem(TMK,JSON.stringify(TM))}catch(e){}}
const tmOn=()=>document.visibilityState==='visible'&&!!S.tab&&S.tab!=='home'&&Date.now()-tmAct<=3e5;
const TMDW=20;let tmScr='',tmSAt=Date.now(),tmPend=0;
const tmKey=()=>S.tab+(S.tab==='lesson'&&LS?':'+LS.id+':'+LS.i:'');
const tmLive=()=>tmOn()&&Date.now()-tmSAt>=TMDW*1000;
const tmDay=k=>{const p=k.split('-').map(Number),x=new Date(p[0],p[1]-1,p[2]);return['CN','T2','T3','T4','T5','T6','T7'][x.getDay()]+' '+p[2]+'/'+p[1]+'/'+p[0]};
const tmSave=()=>{try{localStorage.setItem(TMK,JSON.stringify(TM))}catch(e){}};
const tmFmt=(s,sh)=>{const m=Math.floor((s||0)/60);if(m<60)return sh?m+'p':m+' phút';const h=Math.floor(m/60),r=m%60;return sh?h+'g'+(r?r+'p':''):h+' giờ'+(r?' '+r+' phút':'')};
function tmTop(){const e=$('timeTop');if(e){e.textContent=tmFmt(TM.d[today()],true);const c=e.closest('.chip');c.classList.toggle('tmon',tmLive());c.title=tmLive()?'Đang tính thời gian học':tmOn()?'Ở màn này 20 giây thì bắt đầu tính':'Tạm dừng'}const x=$('tmToday');if(x&&!$('home').hidden)x.textContent=tmFmt(TM.d[today()])}
function tmRender(){let box=$('tmBox');const st=document.querySelector('#home .stats');if(!st)return;
  if(!box){box=document.createElement('div');box.id='tmBox';const h=st.previousElementSibling&&st.previousElementSibling.classList.contains('h2')?st.previousElementSibling:st;h.parentNode.insertBefore(box,h)}
  const d=new Date(),days=[];for(let i=6;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-i);days.push({k:dkey(x),l:i?['CN','T2','T3','T4','T5','T6','T7'][x.getDay()]+' '+x.getDate()+'/'+(x.getMonth()+1):'Hôm nay',s:TM.d[dkey(x)]||0})}
  const t=TM.d[today()]||0,wk=days.reduce((a,x)=>a+x.s,0),tot=Object.values(TM.d).reduce((a,b)=>a+b,0),mx=Math.max(TMG*60,...days.map(x=>x.s));
  const hist=Object.entries(TM.d).filter(([k,s])=>s>=30&&k!==today()).sort((a,b)=>a[0]<b[0]?1:-1).slice(0,60);
  box.innerHTML=`<h2 class="h2">Thời gian học</h2>${tmSum?`<div class="panel" style="display:flex;align-items:center;gap:12px;margin-bottom:12px;border-color:var(--blue)"><div style="flex:1"><b>Tổng kết ${tmDay(tmSum)}</b><p class="sub" style="margin:4px 0 0">Bạn đã học <b>${tmFmt(TM.d[tmSum])}</b>${TM.d[tmSum]>=TMG*60?' · đạt mục tiêu ngày!':' · mục tiêu là '+TMG+' phút'}</p></div><button class="btn" id="tmSumX">Đóng</button></div>`:''}<div class="stats st4"><div class="stat"><small>Hôm nay</small><b id="tmToday">${tmFmt(t)}</b> <span>/ ${TMG} phút</span><div class="mini"><i style="width:${Math.min(100,t/(TMG*60)*100)}%"></i></div></div><div class="stat"><small>7 ngày qua</small><b>${tmFmt(wk)}</b></div><div class="stat"><small>Trung bình/ngày</small><b>${tmFmt(wk/7)}</b></div><div class="stat"><small>Tổng cộng</small><b>${tmFmt(tot)}</b></div></div>
  <div class="panel" style="margin-top:12px">${days.map(x=>`<div style="display:grid;grid-template-columns:5.5em minmax(0,1fr) 5.5em;align-items:center;gap:10px;margin:6px 0"><small>${x.l}</small><div style="height:12px;border-radius:6px;background:var(--line);overflow:hidden"><i style="display:block;height:100%;width:${x.s/mx*100}%;background:${x.s>=TMG*60?'var(--ok)':'var(--blue)'};border-radius:6px"></i></div><small style="text-align:end">${tmFmt(x.s)}</small></div>`).join('')}<p class="sub" style="margin:10px 0 0">Tính khi bạn đang học: trong bài học và các mục luyện (thẻ từ, nghe, nói, đọc, viết, ôn tập…). Phải ở một màn từ 20 giây trở lên mới bắt đầu tính (có cộng cả 20 giây đó), nên bấm lướt qua để xem thì không tính. Dừng khi về Lộ trình, thoát màn hình, chuyển ứng dụng hay tab, khoá màn hình, hoặc 5 phút không chạm vào trang.</p></div>${hist.length?`<details class="panel" style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Tổng số phút học từng ngày (${hist.length} ngày)</summary>${hist.map(([k,s])=>`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>${tmDay(k)}</span><b>${tmFmt(s)}</b></div>`).join('')}</details>`:''}`;
  const sx=$('tmSumX');if(sx)sx.onclick=()=>{tmSum=null;tmRender()}}
{const sc=$('streakTop')&&$('streakTop').closest('.chip');if(sc&&!$('timeTop')){const c=document.createElement('span');c.className='chip tmchip';c.title='Thời gian học hôm nay';c.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg><b id="timeTop">0p</b><span class="tmlbl">hôm nay</span>';sc.parentNode.insertBefore(c,sc.nextSibling);
  const s=document.createElement('style');s.textContent='.tmchip{color:var(--mut,#8a94a6)}.tmchip.tmon{color:var(--blue);border-color:var(--blue)}@media(max-width:700px){.tmlbl{display:none}}';document.head.appendChild(s)}}
['pointerdown','keydown','touchstart','wheel','scroll','input'].forEach(ev=>addEventListener(ev,()=>{tmAct=Date.now()},{passive:true,capture:true}));
setInterval(()=>{const now=Date.now(),dt=Math.min(now-tmLast,5000);tmLast=now;const sk=tmKey();if(sk!==tmScr){tmScr=sk;tmSAt=now;tmPend=0}if(!tmOn()){tmPend=0;tmSAt=now;tmTop();return}tmPend+=dt/1000;if(now-tmSAt<TMDW*1000){tmTop();return}const k=today();TM.d[k]=(TM.d[k]||0)+tmPend;tmPend=0;if(++tmDirty>=10){tmDirty=0;tmSave()}tmTop()},1000);
document.addEventListener('visibilitychange',()=>{tmLast=Date.now();if(document.visibilityState==='visible')tmAct=Date.now();else tmSave()});
addEventListener('pagehide',tmSave);
function renderHome(){tmRender();tmTop();
  const t=ST.days[today()]||0;$('sToday').textContent=t;$('sGoal').textContent=GOAL;$('sTodayBar').style.width=Math.min(100,t/GOAL*100)+'%';
  const sk=streak();$('sStreak').textContent=sk;$('streakTop').textContent=sk;
  const tot=ST.ok+ST.bad;$('sAcc').textContent=tot?Math.round(ST.ok/tot*100)+'%':'–';$('sAccN').textContent=tot?`${tot} câu`:'chưa có';
  const sv=Object.values(SP);$('sSpk').textContent=sv.length?Math.round(sv.reduce((a,b)=>a+b,0)/sv.length)+'%':'–';$('sSpkN').textContent=sv.length?`${sv.length} câu`:'chưa luyện';
  const weak=Object.entries(ST.wrong).sort((a,b)=>b[1]-a[1]).slice(0,12);
  $('hWeak').innerHTML=weak.length?weak.map(([i,n])=>`<button data-i="${i}"><span class="hz">${esc(W[i].h)}</span>${esc(W[i].p)}<em>sai ${n}</em></button>`).join(''):'<p class="note" style="margin:0">Chưa có từ nào sai. Làm vài câu trắc nghiệm để trang biết bạn cần ôn gì.</p>';
  const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d});
  const mx=Math.max(GOAL,...days.map(d=>ST.days[dkey(d)]||0));const DN=['CN','T2','T3','T4','T5','T6','T7'];
  $('hWeek').innerHTML=days.map((d,i)=>{const v=ST.days[dkey(d)]||0;return`<div class="${i===6?'today':''}"><span>${v||''}</span><i style="height:${Math.max(3,v/mx*70)}px;${v?'':'opacity:.25'}"></i>${i===6?'Hôm nay':DN[d.getDay()]}</div>`}).join('');
  if(typeof renderPath==='function')renderPath();
}
$('hWeak').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;S.onlyNew=false;$('onlyNew').checked=false;if(W[i].lv!==LV)setLevel(W[i].lv);S.pos=deck().indexOf(i);setTab('cards');renderCard();say(W[i].h)};

/* Tabs */
const TT={lesson:['Bài học',''],gram:['Ngữ pháp','Công thức câu, ví dụ có đọc mẫu, bài tập điền từ'],home:['Lộ trình','Phát âm → HSK 1 → HSK 2 → … → HSK 9, học để giao tiếp'],cards:['Thẻ từ','Lật thẻ, nghe phát âm, đánh dấu từ đã thuộc'],quiz:['Trắc nghiệm','Ưu tiên những từ bạn hay nhầm'],memo:['Nhớ chữ','Nhớ mặt chữ Hán và phiên âm: Hán Việt, nghe, chọn, tự gõ pinyin'],review:['Ôn tập','Ôn lại các từ đến hạn để nhớ lâu'],listen:['Luyện nghe','Nghe câu, nghe điền từ, nghe chọn từ'],read:['Luyện đọc','Đọc hiểu câu, sắp xếp câu, đọc hội thoại'],write:['Luyện viết','Xem nét, tô theo, tự viết, chính tả nghe-viết, luyện lại chữ hay sai'],tone:['Thanh điệu','Nhận đúng 4 thanh của tiếng phổ thông'],speak:['Luyện nói','Luyện theo các bài trong lộ trình: nói theo, phản xạ, hội thoại'],list:['Từ vựng','Tra cứu toàn bộ từ của cấp này']};
function setTab(t){
  if(t==='speak'&&typeof sFill==='function'&&AW().length){sFill();if(sMode!=='c')sRender()}
  if(S.tab==='write'&&t!=='write'&&typeof wStop==='function')wStop();
  $('lvWrap').hidden=t==='home'||t==='lesson';
  S.tab=t;$('tTitle').textContent=TT[t][0];$('tSub').textContent=TT[t][1];if(t==='home'){renderHome();if(typeof renderRvCard==='function')renderRvCard()}window.scrollTo(0,0);
  if(t!=='lesson')PB.tmp=null;if(typeof drawRoad==='function'&&t!=='home'&&t!=='lesson')drawRoad();
  const prac=t!=='home'&&t!=='lesson'&&t!=='review';$('pnav').hidden=!prac;
  if(prac){const st=STAGES.find(x=>x.k===LV);$('pLv').textContent=st.n;$('tSub').textContent=`${st.n} · ${TT[t][1]}`}
  const gp=grpOf(t);for(const b of document.querySelectorAll('.ptools button'))b.setAttribute('aria-selected',String(!!gp&&b.dataset.g===gp[0]));
  if(gp&&gp[2].length>1){$('psub').hidden=false;$('psub').innerHTML=gp[2].map(x=>`<button data-t="${x}" aria-selected="${x===t}">${SUBN[x]}</button>`).join('')}else $('psub').hidden=true;
  if(t==='memo'&&typeof mmOpen==='function')setTimeout(mmOpen,0);
  if(t==='listen'&&AW().length&&typeof lnOpen==='function')setTimeout(lnOpen,0);
  if(t==='read'&&AW().length&&typeof rdOpen==='function')setTimeout(rdOpen,0);
  if(t==='gram'&&AW().length&&typeof grOpen==='function')setTimeout(grOpen,0);
  const empty=prac&&!AW().length;
  for(const s of document.querySelectorAll('main section'))s.hidden=empty?s.id!=='lvSoon':s.id!==t;
  if(t==='write'&&!empty&&typeof wOpen==='function')setTimeout(wOpen,0);
  if(empty){const st=STAGES.find(x=>x.k===LV);$('lvSoonT').textContent=`${st.n} chưa có nội dung`;$('lvSoonP').textContent=`Hiện đã soạn xong Phát âm, HSK 1, HSK 2, HSK 3, HSK 4, HSK 5, HSK 6, HSK 7, HSK 8 và HSK 9. Từ vựng, câu mẫu và hội thoại của ${st.n} sẽ được thêm sau, khi đó tab này tự có bài cho ${st.n}.`}
}
for(const b of document.querySelectorAll('.ptools button'))b.onclick=()=>setTab(b.dataset.t);
$('psub').onclick=e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.t)};
$('pBack').onclick=()=>{selStage=LV;PB.exp=LV;setTab('home')};

/* Cards */
let flipped=false;
const deck=()=>S.order.filter(i=>W[i]&&W[i].lv===LV&&(!S.onlyNew||!isKnown(i)));
function renderCard(){
  const d=deck();flipped=false;
  if(!d.length){$('front').textContent='';$('front').innerHTML='<span style="font-size:22px;font-family:Be Vietnam Pro,sans-serif;padding:20px;text-align:center">Bạn đã thuộc hết! Bỏ chọn “Chỉ hiện từ chưa thuộc” để ôn lại.</span>';$('back').hidden=true;$('star').hidden=true;$('pos').textContent='';return}
  if(S.pos>=d.length)S.pos=0;if(S.pos<0)S.pos=d.length-1;
  const w=W[d[S.pos]];
  const f=$('front');
  if(S.viFirst){f.textContent=w.m;f.style.fontSize='clamp(24px,5vw,34px)';f.style.fontFamily='"Be Vietnam Pro",sans-serif';f.style.fontWeight='700';f.style.textAlign='center';f.style.padding='20px'}
  else{f.textContent=w.h;f.style.fontSize=(w.h.length>2?'clamp(56px,12vw,110px)':w.h.length>1?'clamp(80px,17vw,160px)':'clamp(140px,30vw,260px)');f.style.fontFamily='';f.style.fontWeight='';f.style.padding='0'}
  $('bHz').textContent=w.h;$('bPy').textContent=w.p;$('bVi').textContent=w.m;
  $('back').hidden=true;$('star').hidden=!isKnown(w.i);
  $('pos').textContent=`Thẻ ${S.pos+1} / ${d.length}`;
  const m=$('mark');m.classList.toggle('on',isKnown(w.i));m.textContent=isKnown(w.i)?'Đã thuộc ✓':'Đánh dấu thuộc';
}
const cur=()=>{const d=deck();return d.length?W[d[S.pos]]:null};
function flip(){if(!cur())return;flipped=!flipped;$('back').hidden=!flipped;if(flipped)say(cur().h)}
function move(n){S.pos+=n;renderCard()}
$('card').onclick=flip;
$('card').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip()}};
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
$('say').onclick=()=>{const w=cur();if(w)say(w.h)};
$('mark').onclick=()=>{const w=cur();if(!w)return;if(!isKnown(w.i))track(true,w.i,true);
  if(isKnown(w.i))S.known=S.known.filter(x=>x!==w.i);else S.known.push(w.i);
  save();renderProg();renderList();
  if(S.onlyNew&&isKnown(w.i))renderCard();else renderCard();
};
$('onlyNew').onchange=e=>{S.onlyNew=e.target.checked;S.pos=0;save();renderCard()};
$('viFirst').onchange=e=>{S.viFirst=e.target.checked;save();renderCard()};
$('shuf').onclick=()=>{S.order=shuffle(W.map(w=>w.i));S.pos=0;renderCard()};
let armed=false;
$('reset').onclick=()=>{const b=$('reset');
  if(!armed){armed=true;b.textContent='Bấm lần nữa để xoá';setTimeout(()=>{armed=false;b.textContent='Xoá tiến độ'},3000);return}
  armed=false;b.textContent='Xoá tiến độ';S.known=[];save();renderProg();renderCard();renderList();
};
document.addEventListener('keydown',e=>{
  if(S.tab!=='cards'||e.target.closest('input'))return;
  if(e.key==='ArrowRight')move(1);else if(e.key==='ArrowLeft')move(-1);
  else if(e.key===' '&&e.target===document.body){e.preventDefault();flip()}
});

/* Quiz */
let Q=null;
function pickOthers(w,n,key){const out=[],seen=new Set([w[key]]);for(const x of shuffle(AW())){if(out.length>=n)break;if(!seen.has(x[key])){seen.add(x[key]);out.push(x)}}return out}
function newQ(){
  const A=AW();const weak=A.filter(w=>(ST.wrong[w.i]||0)>0);const pool=A.filter(w=>!isKnown(w.i));const src=pool.length>=4?pool:A;
  const w=weak.length&&Math.random()<.4?weak[rnd(weak.length)]:src[rnd(src.length)];const dir=rnd(2);
  Q={w,dir,done:false};
  const opts=shuffle([w,...pickOthers(w,3,dir?'h':'m')]);
  const p=$('qPrompt');
  if(dir===0){$('qAsk').textContent='Từ này nghĩa là gì?';p.className='prompt hz';p.textContent=w.h}
  else{$('qAsk').textContent='Chọn chữ Hán đúng cho nghĩa:';p.className='prompt vi';p.textContent=w.m}
  $('qOpts').innerHTML=opts.map(o=>`<button class="btn ${dir?'hzb':''}" data-i="${o.i}">${esc(dir?o.h:o.m)}</button>`).join('');
  $('qFb').textContent='';
}
$('qOpts').onclick=e=>{
  const b=e.target.closest('button');if(!b||Q.done)return;Q.done=true;
  const ok=+b.dataset.i===Q.w.i;
  for(const x of $('qOpts').children){if(+x.dataset.i===Q.w.i)x.classList.add('right')}
  if(!ok)b.classList.add('wrong');
  if(ok){S.qOk++;S.qStr++}else{S.qBad++;S.qStr=0}track(ok,Q.w.i);
  $('qFb').style.color=ok?'var(--ok)':'var(--bad)';
  $('qFb').textContent=(ok?'Chính xác! ':'Chưa đúng. ')+`${Q.w.h} · ${Q.w.p} · ${Q.w.m}`;
  $('qOk').textContent=S.qOk;$('qBad').textContent=S.qBad;$('qStr').textContent=S.qStr;
  say(Q.w.h);
};
$('qNext').onclick=newQ;

/* Tones */
const TWf=()=>AW().filter(w=>[...w.h].length===1&&toneOf(w.p)>0);
const TN=[['Thanh 1','ngang, cao','M4 6 H42'],['Thanh 2','đi lên','M4 22 L42 4'],['Thanh 3','xuống rồi lên','M4 10 Q20 30 42 4'],['Thanh 4','đi xuống','M4 4 L42 22']];
$('tOpts').innerHTML=TN.map((t,i)=>`<button class="btn" data-t="${i+1}"><svg viewBox="0 0 46 26" aria-hidden="true"><path d="${t[2]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>${t[0]}<small>${t[1]}</small></button>`).join('');
let T=null;
function newT(){
  const TW=TWf();const w=TW[rnd(TW.length)];T={w,t:toneOf(w.p),done:false};
  $('tPrompt').textContent=w.h;$('tPy').textContent=strip(w.p);$('tFb').textContent='';
  for(const b of $('tOpts').children)b.classList.remove('right','wrong');
}
$('tOpts').onclick=e=>{
  const b=e.target.closest('button');if(!b||T.done)return;T.done=true;
  const ok=+b.dataset.t===T.t;
  for(const x of $('tOpts').children)if(+x.dataset.t===T.t)x.classList.add('right');
  if(!ok)b.classList.add('wrong');
  ok?S.tOk++:S.tBad++;track(ok,T.w.i);$('tOk').textContent=S.tOk;$('tBad').textContent=S.tBad;
  $('tFb').style.color=ok?'var(--ok)':'var(--bad)';
  $('tFb').textContent=(ok?'Đúng rồi! ':'Chưa đúng. ')+`${T.w.h} đọc là ${T.w.p} (thanh ${T.t}) · ${T.w.m}`;
  say(T.w.h);
};
$('tNext').onclick=newT;$('tSay').onclick=()=>T&&say(T.w.h);

/* Speaking */
const parse=(txt,pre)=>txt.split('\n').map((l,i)=>{const[h,p,m]=l.split('|');return{k:pre+i,h,p,m}});
const SENT=parse(`你好！|nǐ hǎo|Xin chào!
谢谢你。|xièxie nǐ|Cảm ơn bạn.
不客气。|bú kèqi|Không có gì.
对不起。|duìbuqǐ|Xin lỗi.
没关系。|méi guānxi|Không sao đâu.
你叫什么名字？|nǐ jiào shénme míngzi|Bạn tên là gì?
我叫小明。|wǒ jiào Xiǎomíng|Tôi tên là Tiểu Minh.
很高兴认识你。|hěn gāoxìng rènshi nǐ|Rất vui được quen bạn.
你是哪国人？|nǐ shì nǎ guó rén|Bạn là người nước nào?
我是越南人。|wǒ shì Yuènán rén|Tôi là người Việt Nam.
你会说汉语吗？|nǐ huì shuō Hànyǔ ma|Bạn biết nói tiếng Trung không?
我会说一点儿。|wǒ huì shuō yìdiǎnr|Tôi biết nói một chút.
我喜欢喝茶。|wǒ xǐhuan hē chá|Tôi thích uống trà.
这个多少钱？|zhège duōshao qián|Cái này bao nhiêu tiền?
现在几点？|xiànzài jǐ diǎn|Bây giờ là mấy giờ?
今天天气很好。|jīntiān tiānqì hěn hǎo|Hôm nay thời tiết rất đẹp.
我想去中国。|wǒ xiǎng qù Zhōngguó|Tôi muốn đi Trung Quốc.
你住在哪儿？|nǐ zhù zài nǎr|Bạn sống ở đâu?
我在学校学习。|wǒ zài xuéxiào xuéxí|Tôi học ở trường.
我们去饭馆吃饭。|wǒmen qù fànguǎn chī fàn|Chúng ta đi quán ăn cơm.
她是我的朋友。|tā shì wǒ de péngyou|Cô ấy là bạn của tôi.
明天见！|míngtiān jiàn|Mai gặp lại!
再见！|zàijiàn|Tạm biệt!`,'s');
/* question | pinyin | nghĩa || answer | pinyin | nghĩa || keys (any one passes) */
const QA=`你好！|nǐ hǎo|Xin chào!||你好！|nǐ hǎo|Xin chào!||好
你叫什么名字？|nǐ jiào shénme míngzi|Bạn tên là gì?||我叫小明。|wǒ jiào Xiǎomíng|Tôi tên là Tiểu Minh.||叫,名字
你是哪国人？|nǐ shì nǎ guó rén|Bạn là người nước nào?||我是越南人。|wǒ shì Yuènán rén|Tôi là người Việt Nam.||人
你多大了？|nǐ duō dà le|Bạn bao nhiêu tuổi rồi?||我二十岁。|wǒ èrshí suì|Tôi hai mươi tuổi.||岁
你会说汉语吗？|nǐ huì shuō Hànyǔ ma|Bạn biết nói tiếng Trung không?||我会说一点儿。|wǒ huì shuō yìdiǎnr|Tôi biết nói một chút.||会,不会
你喜欢喝什么？|nǐ xǐhuan hē shénme|Bạn thích uống gì?||我喜欢喝茶。|wǒ xǐhuan hē chá|Tôi thích uống trà.||喝,喜欢
现在几点？|xiànzài jǐ diǎn|Bây giờ là mấy giờ?||现在八点。|xiànzài bā diǎn|Bây giờ là tám giờ.||点
今天天气怎么样？|jīntiān tiānqì zěnmeyàng|Hôm nay thời tiết thế nào?||今天天气很好。|jīntiān tiānqì hěn hǎo|Hôm nay thời tiết rất đẹp.||好,热,冷,下雨
你住在哪儿？|nǐ zhù zài nǎr|Bạn sống ở đâu?||我住在北京。|wǒ zhù zài Běijīng|Tôi sống ở Bắc Kinh.||住,在
你家有几个人？|nǐ jiā yǒu jǐ ge rén|Nhà bạn có mấy người?||我家有四个人。|wǒ jiā yǒu sì ge rén|Nhà tôi có bốn người.||个人,口人,有
这个多少钱？|zhège duōshao qián|Cái này bao nhiêu tiền?||十块钱。|shí kuài qián|Mười đồng.||块,钱
你在做什么？|nǐ zài zuò shénme|Bạn đang làm gì?||我在学习汉语。|wǒ zài xuéxí Hànyǔ|Tôi đang học tiếng Trung.||在,学习
你明天去哪儿？|nǐ míngtiān qù nǎr|Mai bạn đi đâu?||我明天去商店。|wǒ míngtiān qù shāngdiàn|Mai tôi đi cửa hàng.||去
你想吃什么？|nǐ xiǎng chī shénme|Bạn muốn ăn gì?||我想吃米饭。|wǒ xiǎng chī mǐfàn|Tôi muốn ăn cơm.||吃
你是学生吗？|nǐ shì xuésheng ma|Bạn là học sinh à?||是，我是学生。|shì, wǒ shì xuésheng|Vâng, tôi là học sinh.||是,不是
你爸爸做什么工作？|nǐ bàba zuò shénme gōngzuò|Bố bạn làm nghề gì?||我爸爸是医生。|wǒ bàba shì yīshēng|Bố tôi là bác sĩ.||是
你喜欢猫吗？|nǐ xǐhuan māo ma|Bạn thích mèo không?||我很喜欢猫。|wǒ hěn xǐhuan māo|Tôi rất thích mèo.||喜欢
谢谢你！|xièxie nǐ|Cảm ơn bạn!||不客气。|bú kèqi|Không có gì.||客气,不用
对不起！|duìbuqǐ|Xin lỗi!||没关系。|méi guānxi|Không sao đâu.||没关系,没事
再见！|zàijiàn|Tạm biệt!||明天见！|míngtiān jiàn|Mai gặp lại!||见`.split('\n').map((l,i)=>{const[q,a,k]=l.split('||');const[qh,qp,qm]=q.split('|');const[h,p,m]=a.split('|');return{k:'q'+i,qh,qp,qm,h,p,m,keys:k.split(',')}});
const SK='hsk1-speak-v1';let SP={};try{SP=JSON.parse(localStorage.getItem(SK)||'{}')}catch(e){}
const SO={time:5,showQ:false,auto:false};try{Object.assign(SO,JSON.parse(localStorage.getItem('hsk1-speak-opt')||'{}'))}catch(e){}
const saveSO=()=>{try{localStorage.setItem('hsk1-speak-opt',JSON.stringify(SO))}catch(e){}};
let sMode='s',sIdx=0,sLive=false,sBuf='',phase='idle',cdTimer=null,cdEnd=0,sOrder={};
const reflex=()=>sMode==='r'||sMode==='q';
const PL=()=>LESSONS.filter(l=>l.stage===LV);
function sPool(){const v=$('sLes').value;let ls=PL();if(v==='learned'||!v){const d=ls.filter(l=>l.steps.some((_,i)=>stepDone(l.id,i)));ls=d.length?d:ls.slice(0,1)}else ls=ls.filter(l=>l.id===v);return ls}
function sFill(){const sel=$('sLes'),cur=sel.value||'learned';const ls=PL();const d=ls.filter(l=>l.steps.some((_,i)=>stepDone(l.id,i))).length;
  sel.innerHTML=`<option value="learned">${d?`Các bài đã học (${d} bài)`:'Bài 1 (bạn chưa học bài nào)'}</option>`+ls.map(l=>`<option value="${l.id}">${esc(STAGES.find(x=>x.k===l.stage).n)} · ${esc(l.title)}</option>`).join('');
  sel.value=[...sel.options].some(o=>o.value===cur)?cur:'learned';}
function sBase(){const ls=sPool();
  if(sMode==='q')return ls.flatMap(l=>l.steps.filter(x=>x.t==='dialog').flatMap((x,di)=>x.turns.map((t,j)=>({k:'q'+l.id+(di?'d'+di+'-':'')+j,qh:t.h,qp:t.p,qm:t.v,h:t.a.h,p:t.a.p,m:t.a.v,keys:t.keys}))));
  if(sMode==='w')return ls.flatMap(l=>l.steps.filter(x=>x.t==='words').flatMap(x=>x.items.map((w,j)=>({k:'w'+l.id+j,h:w.h,p:w.p,m:w.v}))));
  return ls.flatMap(l=>l.steps.filter(x=>x.t==='lines').flatMap((x,si)=>x.items.map((w,j)=>({k:'s'+l.id+si+'-'+j,h:w.h,p:w.p,m:w.v}))));}
function sList(){
  const base=sBase();
  if(!reflex())return base;
  if(!sOrder[sMode])sOrder[sMode]=shuffle(base.slice());
  return sOrder[sMode];
}
const sCur=()=>sList()[sIdx];
const sKey=it=>(sMode==='r'?'r':'')+it.k;
const hanOnly=t=>[...t].filter(c=>/\p{Script=Han}/u.test(c));
const saveSP=(k,v)=>{track(v>=60);SP[k]=Math.max(SP[k]||0,v);try{localStorage.setItem(SK,JSON.stringify(SP))}catch(e){}};
function lcsMarks(target,said){
  const tH=hanOnly(target),sH=hanOnly(said),n=tH.length,m=sH.length,D=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=tH[i]===sH[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  const ok=new Set();let i=0,j=0;while(i<n&&j<m){if(tH[i]===sH[j]){ok.add(i);i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}
  let hi=0;const marks=[...target].map(c=>/\p{Script=Han}/u.test(c)?(ok.has(hi++)?1:0):-1);
  return{marks,pct:n?Math.round(D[0][0]/Math.max(n,m)*100):0};
}
const hzHTML=(t,marks)=>marks?[...t].map((c,i)=>`<span class="${marks[i]===1?'hit':marks[i]===0?'miss':''}">${esc(c)}</span>`).join(''):esc(t);
function scoreView(pct,label){const e=$('sScore');e.textContent=label||pct+'%';e.style.fontSize='';e.style.color=pct>=80?'var(--ok)':pct>=50?'var(--gold)':'var(--bad)'}
function stopCd(){clearInterval(cdTimer);cdTimer=null;$('sCdW').hidden=true}
function startCd(sec,onEnd){
  stopCd();$('sCdW').hidden=false;cdEnd=Date.now()+sec*1000;
  const tick=()=>{const left=Math.max(0,cdEnd-Date.now());$('sCd').style.width=(left/sec/10)+'%';$('sCdT').textContent=(left/1000).toFixed(1)+' giây';if(!left){stopCd();onEnd()}};
  tick();cdTimer=setInterval(tick,100);
}
function sRender(){
  stopCd();phase='idle';sBuf='';
  $('spkMain').hidden=sMode==='c';$('conv').hidden=sMode!=='c';if(sMode==='c'){if(typeof convIdle==='function')convIdle();return}
  if(sLive&&dict)dict.stop().catch(()=>{});
  const it=sCur(),R=reflex();
  $('sQ').innerHTML='';$('sSaid').textContent='';$('sScore').textContent='';
  $('sVi').className='vi2';
  if(sMode==='r'){$('sHz').textContent='？';$('sPy').textContent='';$('sVi').textContent=it.m;$('sVi').className='vi2 big2'}
  else if(sMode==='q'){$('sHz').textContent=SO.showQ?it.qh:'？';$('sPy').textContent=SO.showQ?it.qp:'';$('sVi').textContent=SO.showQ?it.qm:'Nghe câu hỏi rồi trả lời bằng tiếng Trung.'}
  else{$('sHz').textContent=it.h;$('sPy').textContent=it.p;$('sVi').textContent=it.m;
    const b=SP[sKey(it)];if(b!=null){$('sScore').textContent=`Tốt nhất: ${b}%`;$('sScore').style.fontSize='16px';$('sScore').style.color='var(--mute)'}}
  $('sGo').hidden=!R;$('sGo').textContent=sMode==='q'?'Nghe câu hỏi':'Bắt đầu';
  $('sListen').textContent=sMode==='q'?'Nghe lại câu hỏi':'Nghe mẫu';
  $('sSlow').hidden=sMode==='q';
  $('sListen').disabled=sMode==='r';$('sSlow').disabled=sMode==='r';
  $('sMic').hidden=!dict||R;$('sSelf').hidden=!!dict||R;
  $('sOpt').hidden=!R;
  $('sNote').textContent=sMode==='r'?`Bấm Bắt đầu, nói câu tiếng Trung trong ${SO.time} giây.${dict?' Micro tự bật.':' Nói to rồi so với đáp án.'}`:
    sMode==='q'?`Bấm Nghe câu hỏi, rồi trả lời trong ${SO.time} giây.${dict?' Bấm micro để trả lời.':''}`:
    dict?'Nghe mẫu, rồi bấm nút đỏ và đọc to. Trang so chữ máy nghe được với câu gốc.':'Nghe mẫu, đọc to theo 3 lần, rồi tự chấm.';
  $('sPos').textContent=`${sIdx+1} / ${sList().length}`;
  const L=sList(),done=L.filter(x=>(SP[sKey(x)]||0)>=80).length;
  $('sStat').textContent=`${done} / ${L.length} ${sMode==='w'?'từ':'câu'} đạt từ 80% trở lên ở chế độ này.`;
}
function reveal(){
  stopCd();phase='reveal';const it=sCur();
  if(sMode==='q'){$('sQ').innerHTML='<span class="hz">'+esc(it.qh)+'</span> '+esc(it.qm)}
  let marks=null;
  if(sBuf){
    if(sMode==='q'){
      const sh=hanOnly(sBuf).join(''),ok=it.keys.some(k=>sh.includes(k));
      const r=lcsMarks(it.h,sBuf);const pct=ok?Math.max(80,r.pct):Math.min(r.pct,40);
      saveSP(sKey(it),pct);scoreView(pct,ok?'Đạt':'Chưa đạt');
      $('sSaid').innerHTML='Bạn trả lời: <span class="hz">'+esc(sBuf)+'</span>';
      $('sNote').textContent=ok?'Trả lời hợp lý! Dưới đây là một câu trả lời mẫu, đọc theo nhé.':'Câu trả lời chưa khớp ý câu hỏi. Nghe câu mẫu và đọc theo.';
    }else{
      const r=lcsMarks(it.h,sBuf);marks=r.marks;saveSP(sKey(it),r.pct);scoreView(r.pct);
      $('sSaid').innerHTML='Máy nghe ra: <span class="hz">'+esc(sBuf)+'</span>';
      $('sNote').textContent=r.pct>=80?'Phản xạ tốt!':'Chữ gạch đỏ là chỗ còn thiếu hoặc sai. Nghe mẫu rồi nói lại.';
    }
  }else if(!dict){$('sSaid').textContent='';$('sSelf').hidden=false;$('sNote').textContent='Bạn đã nói kịp và đúng chưa? Tự chấm nhé.'}
  else{$('sSaid').textContent='Hết giờ, chưa nghe thấy câu trả lời.';scoreView(0,'Hết giờ')}
  $('sHz').innerHTML=hzHTML(it.h,marks);$('sPy').textContent=it.p;$('sVi').textContent=it.m;$('sVi').className='vi2';
  $('sGo').hidden=true;$('sListen').disabled=false;$('sSlow').disabled=false;$('sSlow').hidden=false;$('sListen').textContent='Nghe mẫu';
  $('sMic').hidden=!dict;$('sMicT').textContent='Đọc lại theo mẫu';
  Promise.resolve(say(it.h)).then(()=>{if(SO.auto&&phase==='reveal'&&sCur()===it)setTimeout(()=>{if(phase==='reveal'&&sCur()===it){sIdx=(sIdx+1)%sList().length;sRender()}},1500)});
}
function shadowScore(){
  const it=sCur();if(!sBuf)return;
  if(!hanOnly(sBuf).length){$('sSaid').textContent=`Máy nghe ra: “${sBuf}”. Chưa nhận được chữ Hán, hãy nói lại rõ hơn.`;return}
  const r=lcsMarks(it.h,sBuf);
  if(!reflex())saveSP(sKey(it),r.pct);
  $('sHz').innerHTML=hzHTML(it.h,r.marks);
  $('sSaid').innerHTML='Máy nghe ra: <span class="hz">'+esc(sBuf)+'</span>';scoreView(r.pct);
  $('sNote').textContent=r.pct>=80?'Rất tốt! Chuyển câu tiếp.':'Chữ gạch đỏ là chỗ máy chưa nghe đúng. Nghe chậm rồi thử lại.';
}
function micStart(){
  try{tts&&tts.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}
  sBuf='';
  dict.start().catch(err=>{const c=err&&err.code||err;
    if(c==='not_granted'){dict=null;sRender();$('sNote').textContent='Micro chưa được cho phép. Bạn vẫn có thể luyện và tự chấm.'}
    else $('sSaid').textContent='Chưa bật được micro, bấm lại thử.'});
}
function speakReady(){
  dict.onPartial(({text})=>{if(lRoute){lRoute('p',text);return}if(sMode==='c'){cPartial(text);return}$('sSaid').textContent='… '+sBuf+text});
  dict.onFinal(({text})=>{if(lRoute){lRoute('f',text);return}if(sMode==='c'){C.buf+=text;cPartial('');return}sBuf+=text;$('sSaid').textContent=sBuf});
  dict.onState(({state})=>{
    if(lRoute){lRoute('s',state);return}
    if(sMode==='c'){cState(state);return}
    sLive=state==='listening';$('sMic').classList.toggle('live',sLive);
    if(sLive)$('sMicT').textContent='Đang nghe… bấm để dừng';
    else{$('sMicT').textContent=phase==='reveal'?'Đọc lại theo mẫu':'Bấm rồi nói';
      if(phase==='think'&&sBuf)reveal();else if(phase!=='think')shadowScore()}
  });
  sRender();
}
$('sGo').onclick=()=>{
  if(phase==='think'){if(sLive)dict.stop().catch(()=>{});else reveal();return}
  if(sMode==='r'){
    phase='think';$('sGo').textContent='Xong';$('sSaid').textContent=dict?'Hãy nói…':'Nói to câu tiếng Trung…';
    if(dict)micStart();
    startCd(SO.time,()=>{if(sLive)dict.stop().catch(()=>{});else reveal()});
  }else{
    $('sGo').disabled=true;$('sSaid').textContent='Đang đọc câu hỏi…';
    Promise.resolve(say(sCur().qh)).then(()=>{
      $('sGo').disabled=false;phase='think';$('sGo').textContent='Xem đáp án';
      $('sSaid').textContent=dict?'Bấm micro và trả lời!':'Trả lời to bằng tiếng Trung!';
      if(dict){$('sMic').hidden=false;$('sMicT').textContent='Trả lời'}
      startCd(SO.time,()=>{if(sLive)dict.stop().catch(()=>{});else reveal()});
    });
  }
};
$('sMic').onclick=()=>{
  if(!dict)return;
  if(sLive){dict.stop().catch(()=>{});return}
  if(phase==='think'){cdEnd+=4000;micStart();$('sSaid').textContent='Hãy nói…';return}
  if(phase!=='reveal')sRender();
  micStart();$('sSaid').textContent='Hãy nói…';
};
$('sSelf').onclick=e=>{const b=e.target.closest('button');if(!b)return;saveSP(sKey(sCur()),+b.dataset.r);sIdx=(sIdx+1)%sList().length;sRender()};
$('sListen').onclick=()=>say(sMode==='q'&&phase!=='reveal'?sCur().qh:sCur().h);
$('sSlow').onclick=()=>say(sCur().h,.7);
$('sNext').onclick=()=>{sIdx=(sIdx+1)%sList().length;sRender()};
$('sPrev').onclick=()=>{sIdx=(sIdx-1+sList().length)%sList().length;sRender()};
for(const b of document.querySelectorAll('.seg button'))b.onclick=()=>{sMode=b.dataset.m;sIdx=0;for(const x of document.querySelectorAll('.seg button'))x.classList.toggle('on',x===b);sRender()};
const syncSO=()=>{$('sTime').value=SO.time;$('sTimeO').textContent=SO.time+' giây';$('sShowQ').checked=SO.showQ;$('sAuto').checked=SO.auto};
$('sTime').oninput=e=>{SO.time=+e.target.value;syncSO();saveSO();if(phase==='idle')sRender()};
$('sShowQ').onchange=e=>{SO.showQ=e.target.checked;saveSO();if(phase==='idle')sRender()};
$('sAuto').onchange=e=>{SO.auto=e.target.checked;saveSO()};
syncSO();
$('sLes').onchange=()=>{sOrder={};sIdx=0;const v=$('sLes').value;if(v!=='learned'&&!C.active){C.sc='L'+v;saveC()}sRender()};

/* Conversation */
const SCN={},SCNL={};LESSONS.filter(l=>l.stage!=='p').forEach(l=>{SCN['L'+l.id]=l.scene;SCNL['L'+l.id]=l.title.replace(/^Bài (\d+) · /,'Bài $1 · ')});SCN.free='Nói chuyện tự do về cuộc sống hằng ngày, chỉ dùng từ vựng và mẫu câu của các bài đã học';SCNL.free='Tự do (ôn tổng hợp)';
let samp=null;const MAXT=10;
const C={sc:'Lh1-1',log:[],busy:false,active:false,tStart:0,timer:null,times:[],oks:0,users:0,show:false,buf:'',live:false,typedAt:0,lastAi:null};
try{const o=JSON.parse(localStorage.getItem('hsk1-conv-opt')||'{}');if(o.sc&&SCN[o.sc])C.sc=o.sc;C.show=!!o.show}catch(e){}
const saveC=()=>{try{localStorage.setItem('hsk1-conv-opt',JSON.stringify({sc:C.sc,show:C.show}))}catch(e){}};
if(CL&&CL.use)CL.use('sample').then(x=>{samp=x||null;convIdle()}).catch(()=>{});
const str=v=>typeof v==='string'?v:'';
function scnList(){const ks=Object.keys(SCN).filter(k=>k==='free'||LESSONS.some(l=>'L'+l.id===k&&l.stage===LV&&!l.final));if(!C.active&&!ks.includes(C.sc))C.sc=ks[0]||'free';$('cScn').innerHTML=ks.map(k=>`<button class="btn${k===C.sc?' on':''}" data-sc="${k}" title="${esc(SCN[k])}">${esc(SCNL[k]||k)}</button>`).join('')}
scnList();
function convIdle(){scnList();
  for(const b of $('cScn').children)b.classList.toggle('on',b.dataset.sc===C.sc);
  $('cShow').checked=C.show;
  $('cDock').hidden=!C.active;
  $('cGo').textContent=C.active?'Kết thúc':'Bắt đầu hội thoại';
  $('cGo').classList.toggle('pri',!C.active);
  $('cMic').hidden=!dict;
  $('cIn').placeholder=dict?'Hoặc gõ câu trả lời…':'Gõ, hoặc bấm micro trên bàn phím để nói';
  if(!C.active&&!C.log.length)$('cLog').innerHTML=samp?`<div class="cempty"><b>Luyện phản xạ hội thoại</b><p>Chọn tình huống rồi bấm Bắt đầu. Claude nói một câu, bạn trả lời ngay trong ${SO.time+3} giây. Claude sửa lỗi và hỏi tiếp, khoảng ${MAXT} lượt.</p><p>${dict?'Bấm nút micro để trả lời bằng giọng nói.':'Trên iPad: chạm vào ô nhập rồi bấm biểu tượng micro trên bàn phím để nói tiếng Trung (cần thêm bàn phím Tiếng Trung giản thể).'}</p></div>`:`<div class="cempty"><b>Luyện phản xạ hội thoại (theo kịch bản bài học)</b><p>Chọn tình huống rồi bấm Bắt đầu. Người Bắc Kinh nói một câu, bạn trả lời ngay trong ${SO.time+3} giây. Trang so câu bạn nói với các ý cần có và đưa câu mẫu để sửa.</p><p>${dict?'Bấm nút micro để trả lời bằng giọng nói.':'Chạm vào ô nhập rồi bấm micro trên bàn phím để nói tiếng Trung (cần bàn phím Tiếng Trung giản thể).'}</p><p class="sub">Ở bản này chưa có Claude trò chuyện tự do, nên hội thoại đi theo các đoạn hội thoại của bài.</p></div>`;
}
function bubble(x,i){
  if(x.r==='me'){
    const fb=x.fix||x.fb?`<div class="cfb ${x.ok?'good':'bad'}">${x.ok?'Tốt! ':''}${esc(x.fb||'')}${x.fix?`<div class="hz cfix">${esc(x.fix)}</div>`:''}</div>`:(x.ok?'<div class="cfb good">Tốt!</div>':'');
    return`<div class="msg me"><div class="bub"><div class="hz">${esc(x.zh)}</div>${x.t!=null?`<span class="rt ${x.t<=SO.time*1000?'fast':'slow'}">phản xạ ${(x.t/1000).toFixed(1)} giây</span>`:''}</div>${fb}</div>`;
  }
  if(x.r==='hint')return`<div class="msg hint"><div class="bub"><small>Gợi ý trả lời</small><div class="hz">${esc(x.zh)}</div><div class="py">${esc(x.py)}</div><div class="vi">${esc(x.vi)}</div></div></div>`;
  const vis=C.show||x.open;
  return`<div class="msg ai"><div class="av">汉</div><div class="bub">${vis?`<div class="hz">${esc(x.zh)}</div><div class="py">${esc(x.py)}</div><div class="vi">${esc(x.vi)}</div>`:'<div class="hidden">Nghe và trả lời. Chữ đang ẩn.</div>'}<div class="bact"><button data-a="play" data-i="${i}">Nghe lại</button>${vis?'':`<button data-a="open" data-i="${i}">Xem chữ</button>`}</div></div></div>`;
}
function renderLog(typing){
  $('cLog').innerHTML=C.log.map(bubble).join('')+(typing?'<div class="msg ai"><div class="av">汉</div><div class="bub typing"><i></i><i></i><i></i></div></div>':'');
  $('cLog').lastElementChild?.scrollIntoView({block:'nearest',behavior:'smooth'});
}
$('cLog').onclick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const x=C.log[+b.dataset.i];if(b.dataset.a==='play')say(x.zh);else{x.open=true;renderLog()}};
function cStat(t){$('cStat').textContent=t}
function stopTimer(){clearInterval(C.timer);C.timer=null;$('cCd').style.width='0%'}
function startTimer(){
  stopTimer();C.tStart=Date.now();C.typedAt=0;const sec=SO.time+3;
  cStat('Đến lượt bạn! Trả lời ngay…');
  if(innerWidth<800)$('cDock').scrollIntoView({block:'end',behavior:'smooth'});
  C.timer=setInterval(()=>{const el=Date.now()-C.tStart,left=Math.max(0,sec*1000-el);$('cCd').style.width=(left/sec/10)+'%';
    if(!left){stopTimer();cStat('Hết giờ phản xạ. Xem gợi ý rồi trả lời nhé.');showHint()}},100);
}
function showHint(){const a=C.lastAi;if(!a||!a.hint||C.log[C.log.length-1].r==='hint')return;C.log.push({r:'hint',zh:a.hint,py:a.hintPy,vi:a.hintVi});renderLog()}
function buildPrompt(){
  const lvN=(()=>{const id=C.sc&&C.sc[0]==='L'?C.sc.slice(1):'';return'HSK '+(LB[id]?LB[id].stage:LV)})();
  const tr=C.log.filter(x=>x.r!=='hint').map(x=>(x.r==='ai'?'Bạn: ':'Người học: ')+x.zh).join('\n');
  return`Bạn đóng vai một cô gái Bắc Kinh thân thiện, lịch sự, nói chuyện bằng tiếng Trung phổ thông với một người Việt đang học ${lvN}. Tình huống: ${SCN[C.sc]}.
Quy tắc:
- Mỗi lượt của bạn chỉ 1 đến 2 câu rất ngắn (tối đa 15 chữ Hán), dùng từ vựng ${lvN} trở xuống (từ khó hơn chỉ khi thật cần), và luôn kết thúc bằng một câu hỏi đơn giản để người học trả lời tiếp.
- Người học nói qua nhận dạng giọng nói nên có thể sai chữ đồng âm hoặc thiếu dấu câu: hiểu theo ý hợp lý nhất, không bắt lỗi chữ đồng âm hay dấu câu.
- Nhận xét câu cuối của người học: ok=true nếu hiểu được và đúng ngữ pháp cơ bản. Nếu chưa đúng hoặc người học nói tiếng Việt, ok=false, feedback ngắn bằng tiếng Việt (tối đa 20 từ), fix là câu đúng bằng tiếng Trung. Nếu đúng, feedback có thể là một lời khen rất ngắn hoặc rỗng, fix rỗng.
- Đây là lượt ${C.users+1} trên ${MAXT}. Nếu đã tới lượt ${MAXT}, hãy chào tạm biệt và đặt end=true.
Đoạn hội thoại đến giờ:
${tr||'(chưa có; hãy mở đầu bằng lời chào và một câu hỏi)'}
Chỉ trả về đúng một đối tượng JSON, không có chữ nào khác:
{"ok":true,"feedback":"","fix":"","zh":"","py":"","vi":"","hint":"","hintPy":"","hintVi":"","end":false}
zh, py, vi là câu tiếp theo của bạn (chữ Hán giản thể, pinyin có dấu thanh, nghĩa tiếng Việt). hint, hintPy, hintVi là một câu trả lời mẫu ngắn mà người học có thể nói tiếp.`;
}
function scriptBuild(){const ls=C.sc==='free'?PL().filter(l=>!l.final&&l.steps.some((_,i)=>stepDone(l.id,i))):[LB[C.sc.slice(1)]].filter(Boolean);
  const src=(ls.length?ls:PL().slice(0,1));let T=[];
  for(const l of src)for(const st of l.steps)if(st.t==='dialog')T.push(...st.turns.filter(t=>t.a));
  if(C.sc==='free')T=shuffle(T).slice(0,MAXT);C.script=T;C.k=0}
function scriptJudge(said,t){const sh=hanOnly(said),ah=hanOnly(t.a.h);if(!sh.length)return false;
  const keys=(t.keys||[]).filter(Boolean);if(keys.some(k=>said.includes(k))&&sh.length>=2)return true;
  const set=new Set(sh);const hit=ah.filter(c=>set.has(c)).length;return hit/ah.length>=.5}
function scriptTurn(){const prev=C.script[C.k-1],me=[...C.log].reverse().find(x=>x.r==='me');
  const r={ok:true,feedback:'',fix:''};
  if(prev&&me&&me.ok==null){const ok=scriptJudge(me.zh,prev);r.ok=ok;r.feedback=ok?'':'Chưa đúng ý. Câu mẫu:';r.fix=ok?'':prev.a.h;if(ok&&!hanOnly(me.zh).every(c=>hanOnly(prev.a.h).includes(c)))r.feedback='Câu mẫu khác: '+prev.a.h}
  const t=C.script[C.k++];
  if(!t)return Object.assign(r,{zh:'好的，今天就到这儿。再见！',py:'hǎo de, jīntiān jiù dào zhèr. zàijiàn!',vi:'Được rồi, hôm nay đến đây thôi. Tạm biệt!',end:true});
  return Object.assign(r,{zh:t.h,py:t.p,vi:t.v,hint:t.a.h,hintPy:t.a.p,hintVi:t.a.v,end:false})}
async function ask(){
  C.busy=true;renderLog(true);cStat(samp?'Claude đang nghĩ…':'');stopTimer();
  let r;
  if(!samp){await new Promise(z=>setTimeout(z,500));r=scriptTurn()}
  else try{
    const opts={modelTier:'quick',cache:false};
    if(typeof samp.json==='function')r=await samp.json(buildPrompt(),opts);
    else{const o=await samp(buildPrompt(),opts);const t=o.text||'';r=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}
  }catch(e){
    C.busy=false;renderLog();
    cStat(e&&e.code==='rate_limited'?'Claude đang bận, đợi một lát rồi gửi lại.':e&&e.code==='not_granted'?'Bạn chưa cho phép trang hỏi Claude.':'Chưa nhận được trả lời, hãy gửi lại.');
    if(e&&e.code==='not_granted'){C.active=false;convIdle()}
    return false;
  }
  C.busy=false;
  const me=[...C.log].reverse().find(x=>x.r==='me');
  if(me&&me.ok==null){me.ok=r.ok!==false;me.fb=str(r.feedback);me.fix=r.ok===false?str(r.fix):'';if(me.ok)C.oks++}
  const ai={r:'ai',zh:str(r.zh)||'……',py:str(r.py),vi:str(r.vi),hint:str(r.hint),hintPy:str(r.hintPy),hintVi:str(r.hintVi)};
  C.log.push(ai);C.lastAi=ai;renderLog();
  cStat('Đang nghe Claude nói…');
  await Promise.resolve(say(ai.zh)).catch(()=>{});
  if(r.end||C.users>=MAXT){finish();return true}
  if(C.active)startTimer();
  return true;
}
function finish(){
  stopTimer();C.active=false;convIdle();
  const avg=C.times.length?(C.times.reduce((a,b)=>a+b,0)/C.times.length/1000).toFixed(1):'–';
  const fast=C.times.filter(t=>t<=SO.time*1000).length;
  $('cLog').insertAdjacentHTML('beforeend',`<div class="csum"><b>Kết thúc hội thoại</b><div class="csg"><div><small>Lượt trả lời</small><b>${C.users}</b></div><div><small>Câu đúng</small><b>${C.oks}/${C.users}</b></div><div><small>Phản xạ trung bình</small><b>${avg} giây</b></div><div><small>Kịp giờ</small><b>${fast}/${C.times.length}</b></div></div></div>`);
  $('cLog').lastElementChild.scrollIntoView({block:'nearest',behavior:'smooth'});
  cStat('');
}
function sendUser(text,t){
  text=text.trim();if(!text||C.busy||!C.active)return;
  stopTimer();C.users++;
  if(t!=null)C.times.push(t);
  if(C.log.length&&C.log[C.log.length-1].r==='hint'){}
  C.log.push({r:'me',zh:text,t});track(true);
  ask();
}
$('cGo').onclick=()=>{
  if(C.active){finish();return}
  Object.assign(C,{log:[],active:true,times:[],oks:0,users:0,lastAi:null});if(!samp)scriptBuild();convIdle();ask();
};
$('cScn').onclick=e=>{const b=e.target.closest('button');if(!b||C.active)return;C.sc=b.dataset.sc;saveC();convIdle()};
$('cShow').onchange=e=>{C.show=e.target.checked;saveC();if(C.log.length)renderLog()};
$('cHint').onclick=()=>{showHint();const a=C.lastAi;if(a&&a.hint)say(a.hint)};
$('cAgain').onclick=()=>{if(C.lastAi)say(C.lastAi.zh)};
$('cIn').oninput=()=>{if(!C.typedAt&&C.tStart)C.typedAt=Date.now()};
$('cForm').onsubmit=e=>{e.preventDefault();const v=$('cIn').value;if(!v.trim())return;const t=C.tStart?((C.typedAt||Date.now())-C.tStart):null;C.tStart=0;$('cIn').value='';sendUser(v,t)};
$('cMic').onclick=()=>{
  if(!dict||C.busy||!C.active)return;
  if(C.live){dict.stop().catch(()=>{});return}
  try{tts&&tts.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}
  C.react=C.tStart?Date.now()-C.tStart:null;C.tStart=0;stopTimer();C.buf='';
  dict.start().catch(err=>{const c=err&&err.code||err;if(c==='not_granted'){dict=null;convIdle();cStat('Micro chưa được cho phép, hãy gõ câu trả lời.')}else cStat('Chưa bật được micro, bấm lại thử.')});
};
function cPartial(t){$('cLive').textContent=(C.buf+t)||'Hãy nói…'}
function cState(state){
  C.live=state==='listening';$('cMic').classList.toggle('live',C.live);$('cMicT').textContent=C.live?'Đang nghe… bấm khi nói xong':'Bấm để trả lời';
  $('cLive').hidden=!C.live&&!C.buf;
  if(C.live)cPartial('');
  else if(C.buf){const b=C.buf;C.buf='';$('cLive').hidden=true;sendUser(b,C.react)}
}
convIdle();

/* Lessons engine */
const LPK='path-v1';let LP={};try{LP=JSON.parse(localStorage.getItem(LPK)||'{}')}catch(e){}
const LB=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
const LNK='path-names-v1';
const saveLP=()=>{try{localStorage.setItem(LPK,JSON.stringify(LP));localStorage.setItem(LNK,JSON.stringify(Object.fromEntries(LESSONS.map(l=>[l.id,l.steps.map(x=>x.name)]))))}catch(e){}};
(()=>{let N=null;try{N=JSON.parse(localStorage.getItem(LNK)||'null')}catch(e){}let ch=false;
  for(const l of LESSONS){const a=LP[l.id];if(!Array.isArray(a)||!a.some(Boolean))continue;
    const cur=l.steps.map(x=>x.name);let old=N&&N[l.id];if(N&&!old)continue;
    const NEWS=n=>n.startsWith('Từ mở rộng')||n==='Ngữ pháp'||PRACT.has(n);if(!old){if(!cur.some(NEWS))continue;old=cur.filter(n=>!NEWS(n))}
    if(old.join('|')===cur.join('|'))continue;
    const na=cur.map(n=>{const k=old.indexOf(n);return k>=0&&!!a[k]});
    if(a[old.length-1])cur.forEach((n,i)=>{if(!old.includes(n)&&!PRACT.has(n))na[i]=true});
    LP[l.id]=na;ch=true}
  if(ch||!N)saveLP()})();
const stepDone=(id,i)=>!!(LP[id]&&LP[id][i]);
const lessonPct=l=>l.steps.filter((_,i)=>stepDone(l.id,i)).length/l.steps.length;
const stageLessons=k=>LESSONS.filter(l=>l.stage===k);
function stagePct(k){const ls=stageLessons(k);if(!ls.length)return 0;return ls.reduce((a,l)=>a+lessonPct(l),0)/(ls.length+(SOON[k]||[]).length)}
function stageState(k){const ls=stageLessons(k);if(!ls.length)return'soon';return stagePct(k)>=1?'done':'open'}
function curStageIdx(){const i=STAGES.findIndex(s=>stageState(s.k)!=='done');return i<0?STAGES.length-1:i}
function markStep(id,i){LP[id]=LP[id]||[];if(!LP[id][i]){LP[id][i]=true;track(true)}LP.last={id,i};saveLP();{const L=LB[id];if(L&&L.steps[i]&&L.steps[i].t==='words'&&typeof srSeed==='function')srSeed(L)}if(typeof drawRoad==='function')drawRoad()}
function nextTarget(){for(const s of STAGES)for(const l of stageLessons(s.k)){const i=l.steps.findIndex((_,j)=>!stepDone(l.id,j));if(i>=0)return{id:l.id,i}}return null}
let selStage=null;
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* Home: roadmap */
function stageLabel(s){return s.k==='p'?'Phát âm':s.n}
const CHEV='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const GROUPS=[["listen", "Luyện nghe", ["listen", "tone"]], ["speak", "Luyện nói", ["speak"]], ["read", "Luyện đọc", ["read"]], ["gram", "Ngữ pháp", ["gram"]], ["write", "Luyện viết", ["write"]], ["vocab", "Từ vựng", ["cards", "memo", "quiz", "list"]]];
const GDESC={listen:'Nghe câu, điền từ, nghe thanh điệu',speak:'Nói theo, phản xạ, hỏi đáp, hội thoại',read:'Đọc hiểu, sắp xếp câu, đọc hội thoại',gram:'Công thức, ví dụ, bài tập điền từ',write:'Thứ tự nét, tô, tự viết, trang luyện',vocab:'Thẻ từ, nhớ chữ, trắc nghiệm, danh sách từ'};
const SUBN={listen:"Nghe câu & từ",tone:"Thanh điệu",cards:"Thẻ từ",memo:"Nhớ chữ",quiz:"Trắc nghiệm",list:"Danh sách từ"};
const grpOf=t=>GROUPS.find(g=>g[2].includes(t));
const TOOLS=GROUPS.map(g=>[g[2][0],g[1],g[0]]);
const TICON={"gram":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16M4 12h10M4 18h7\"/><path d=\"M17 14l3 3-3 3\"/></svg>","listen":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 14v-2a8 8 0 0 1 16 0v2\"/><rect x=\"3\" y=\"14\" width=\"4\" height=\"6\" rx=\"1.5\"/><rect x=\"17\" y=\"14\" width=\"4\" height=\"6\" rx=\"1.5\"/></svg>","read":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z\"/><path d=\"M12 6v14\"/></svg>","vocab":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"13\" height=\"16\" rx=\"2\"/><path d=\"M19 7v12a2 2 0 0 1-2 2H8\"/></svg>","write":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20l4.5-1L19 8.5 15.5 5 5 15.5z\"/><path d=\"M13.5 7l3.5 3.5\"/></svg>","home": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z\"/></svg>", "cards": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"13\" height=\"16\" rx=\"2\"/><path d=\"M19 7v12a2 2 0 0 1-2 2H8\"/></svg>", "quiz": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8.5 12l2.5 2.5 4.5-5\"/></svg>", "tone": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12c3-6 6-6 9 0s6 6 9 0\"/></svg>", "speak": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/></svg>", "list": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01\"/></svg>"};
let PB={mini:false,exp:null,drawer:false,tmp:null};try{PB.mini=localStorage.getItem('pb-mini')==='1'}catch(e){}
const narrow=()=>matchMedia('(max-width:1000px)').matches;
function pbMini(){return PB.tmp!=null?PB.tmp:(S.tab==='lesson'||S.tab==='write'||PB.mini)}
function pbApply(){const pb=$('pb'),m=pbMini()&&!narrow();pb.classList.toggle('mini',m);pb.classList.toggle('drawer',PB.drawer);$('pbShade').classList.toggle('on',PB.drawer);
  $('pbTog').setAttribute('aria-expanded',String(!m));$('pbTog').title=m?'Mở lộ trình':'Thu gọn lộ trình';}
function drawRoad(){
  const cur=curStageIdx(),nt=nextTarget(),cs=STAGES[cur];
  if(PB.exp==null)PB.exp=(S.tab==='lesson'&&LS.id?LB[LS.id].stage:cs.k);
  const ls=stageLessons(cs.k),dn=ls.filter(l=>lessonPct(l)>=1).length;
  $('pbSub').textContent=ls.length?`Đang học ${stageLabel(cs)} · ${dn}/${ls.length+(SOON[cs.k]||[]).length} bài`:`Đang ở ${stageLabel(cs)}`;
  $('pbGo').textContent=nt?`▶  Học tiếp: ${LB[nt.id].title.replace(/^Bài \d+ · /,'')}`:'Đã học hết nội dung hiện có';$('pbGo').disabled=!nt;
  let h='',band=-1;const inL=S.tab==='lesson'?LS.id:null;
  STAGES.forEach((s,i)=>{
    const lab=s.k==='p'?'Nền móng':BANDS[s.band];if(lab!==(band===-1?null:band)){h+=`<div class="pbband">${lab}</div>`;band=lab}
    const st=stageState(s.k),isCur=i===cur,pct=Math.round(stagePct(s.k)*100),ls=stageLessons(s.k),open=PB.exp===s.k;
    const sm=isCur?`Đang học · ${pct}%`:st==='done'?'Hoàn thành':st==='soon'?'Sắp có':`${pct}%`;
    h+=`<div class="pbs ${st} ${isCur?'cur':''} ${open?'exp':''} ${s.k===selStage&&S.tab==='home'?'pick':''}"><button class="pbn" data-st="${s.k}" aria-expanded="${open}" title="${stageLabel(s)}"><span class="pbc">${st==='done'?'✓':s.k==='p'?'音':s.k}</span><span class="pbl"><b>${stageLabel(s)}</b><small>${sm}</small>${ls.length&&st!=='done'?`<div class="pbmeter"><i style="width:${pct}%"></i></div>`:''}</span>${CHEV}</button>`;
    if(ls.length)h+=`<div class="pbls">${ls.map(l=>{const d=l.steps.filter((_,j)=>stepDone(l.id,j)).length,n=l.steps.length;return`<button class="pbli ${d===n?'done':d?'go':''} ${l.id===inL?'on':''} ${unlocked(l)?'':'lock'}" data-l="${l.id}"><i class="d"></i><span>${esc(l.title)}</span><small>${unlocked(l)?(d===n?'✓':`${d}/${n}`):'🔒'}</small></button>`}).join('')}${(SOON[s.k]||[]).map(t=>`<div class="pbli soon"><i class="d"></i><span>${esc(t)}</span><small>sắp có</small></div>`).join('')}</div>`;
    else if(open)h+=`<p class="pbempty">Nội dung ${esc(s.n)} đang được soạn.</p>`;
    if(open&&W.some(w=>w.lv===s.k))h+=`<div class="pbtools"><small>Luyện tập ${esc(s.n)}</small>${TOOLS.map(([t,n,g])=>`<button class="pbtool ${grpOf(S.tab)?.[0]===g&&LV===s.k?'on':''}" data-tool="${t}" data-st="${s.k}">${TICON[g]}<span>${n}</span></button>`).join('')}</div>`;
    h+='</div>';
  });
  $('pbTree').innerHTML=h;pbApply();
  if(open1st){open1st=false;$('pbTree').querySelector('.pbs.cur')?.scrollIntoView({block:'center'})}
}
let open1st=true;
function pbClose(){if(PB.drawer){PB.drawer=false;pbApply()}}
$('pbTree').onclick=e=>{
  const n=e.target.closest('.pbn');
  if(n){const k=n.dataset.st;
    if(pbMini()&&!narrow()){PB.tmp=false;PB.exp=k}else PB.exp=PB.exp===k?null:k;
    selStage=k;if(k!=='p')setLevel(k);
    if(S.tab==='home'){renderStage()}
    drawRoad();return}
  const tl=e.target.closest('.pbtool');
  if(tl){if(LV!==tl.dataset.st)setLevel(tl.dataset.st);pbClose();setTab(tl.dataset.tool);drawRoad();return}
  const l=e.target.closest('.pbli[data-l]');
  if(l){const L=LB[l.dataset.l];const i=L.steps.findIndex((_,j)=>!stepDone(L.id,j));selStage=L.stage;pbClose();openLesson(L.id,i<0?0:i)}
};
$('pbTog').onclick=()=>{const m=!pbMini();if(S.tab==='lesson')PB.tmp=m;else{PB.mini=m;PB.tmp=null;try{localStorage.setItem('pb-mini',m?'1':'0')}catch(e){}}pbApply()};
$('pbOpen').onclick=()=>{PB.drawer=true;open1st=true;drawRoad();setTimeout(()=>$('pbX').focus(),50)};
$('pbX').onclick=pbClose;$('pbHome').onclick=()=>{pbClose();setTab('home')};$('pbShade').onclick=pbClose;
addEventListener('keydown',e=>{if(e.key==='Escape')pbClose()});
$('pbGo').onclick=()=>{const nt=nextTarget();if(nt){pbClose();openLesson(nt.id,nt.i)}};
addEventListener('resize',()=>{if(!narrow())PB.drawer=false;pbApply()});
function renderStage(){
  const s=STAGES.find(x=>x.k===selStage)||STAGES[0];
  const hasW=W.some(w=>w.lv===s.k);
  $('stTools').innerHTML=hasW?`<h2 class="h2">Luyện tập ${esc(s.n)}</h2><div class="stools">${TOOLS.map(([t,n,g])=>`<button class="stool" data-tool="${t}">${TICON[g]}<b>${n}</b><small>${esc(GDESC[g])}</small></button>`).join('')}</div>`:'';
  $('stBand').textContent=s.k==='p'?'Bước 0 · Nền móng':BANDS[s.band];
  $('stTitle').textContent=s.k==='p'?'Phát âm':`${s.n} · ${s.sub.split(':')[0]}`;
  $('stSub').textContent=s.sub;
  const ls=stageLessons(s.k);
  if(!ls.length){$('lessons').innerHTML=`<div class="panel soonp"><b>Nội dung ${esc(s.n)} đang được soạn</b><p>Bài học sẽ được thêm dần theo tiến độ của bạn. Trong lúc chờ, hãy hoàn thành các cấp trước và luyện thêm ở Luyện nói.</p></div>`;return}
  $('lessons').innerHTML=ls.map(l=>{const d=l.steps.filter((_,i)=>stepDone(l.id,i)).length,n=l.steps.length;
    const lk=!unlocked(l);return`<button class="lcard ${d===n?'done':d?'go':''} ${lk?'lock':''}" data-l="${l.id}"><div class="lct"><b>${lk?'🔒 ':''}${esc(l.title)}</b><span class="chipst">${lk?'Khoá':d===n?'Đã xong':passed(l)?'Đã đạt':d?`${d}/${n} bước`:'Chưa học'}</span></div><p>${esc(l.desc)}</p><div class="dots">${l.steps.map((x,i)=>`<i class="${stepDone(l.id,i)?'on':''}" title="${esc(x.name)}"></i>`).join('')}<small>${l.steps.map(x=>x.name).join(' · ')}</small></div></button>`}).join('')+
    (SOON[s.k]||[]).map(t=>`<div class="lcard soon"><div class="lct"><b>${esc(t)}</b><span class="chipst">Sắp có</span></div><p>Sẽ thêm sau khi bạn học xong các bài trên.</p></div>`).join('');
}
function renderPath(){
  const cur=curStageIdx();if(!selStage)selStage=STAGES[cur].k;
  const nt=nextTarget();const cs=STAGES[cur];const ls=stageLessons(cs.k);
  const dn=ls.filter(l=>lessonPct(l)>=1).length;
  $('rSub').textContent=ls.length?`Đang học ${stageLabel(cs)}: xong ${dn}/${ls.length} bài${(SOON[cs.k]||[]).length?' (còn bài sắp có)':''}`:`Đang ở ${stageLabel(cs)}`;
  $('rGo').textContent=nt?`Học tiếp: ${LB[nt.id].title.replace(/^Bài \d+ · /,'')}`:'Đã học hết nội dung hiện có';
  $('rGo').disabled=!nt;
  drawRoad();renderStage();
}
$('rGo').onclick=()=>{const nt=nextTarget();if(nt)openLesson(nt.id,nt.i)};
$('stTools').onclick=e=>{const b=e.target.closest('.stool');if(!b)return;if(LV!==selStage)setLevel(selStage);setTab(b.dataset.tool)};
$('lessons').onclick=e=>{const b=e.target.closest('.lcard[data-l]');if(!b)return;const l=LB[b.dataset.l];const i=l.steps.findIndex((_,j)=>!stepDone(l.id,j));openLesson(l.id,i<0?0:i)};

/* Lesson view */
let LS={id:null,i:0},X={},LTOK=0,lRoute=null,lLive=false;
const B=$('lBody');
function cleanup(){LTOK++;clearInterval(X.timer);X={};if(lLive&&dict)dict.stop().catch(()=>{});lRoute=null;try{tts&&tts.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
function openLesson(id,i){cleanup();LS={id,i};PB.tmp=null;PB.exp=LB[id].stage;setTab('lesson');renderLesson()}
function renderLesson(){
  const l=LB[LS.id],s=l.steps[LS.i],st=STAGES.find(x=>x.k===l.stage);
  $('tTitle').textContent=l.title;$('tSub').textContent=`${stageLabel(st)} · ${l.desc}`;
  $('lSteps').innerHTML=l.steps.map((x,i)=>`<button class="stp ${i===LS.i&&!LS.x?'on':''} ${stepDone(l.id,i)?'ok':''}" data-i="${i}"><span>${stepDone(l.id,i)?'✓':!unlocked(l)&&x.t!=='check'?'🔒':i+1}</span>${esc(x.name)}</button>`).join('')+(!l.final&&xtRd(l)?`<button class="stp xt ${LS.x?'on':''}" data-x="1"><span>★</span>Bài tập thêm</button>`:'');
  if(LS.x&&xtRd(l))rXtra(l);else if(!unlocked(l)&&s.t!=='check')rLocked(s,l);else ({learn:rLearn,pick:rPick,words:rWords,lines:rLines,dialog:rDialog,claude:rClaude,check:rCheck,gram:rGram,compose:rCompose,pw:rPw,hw:rHw,dw:rDw,ls:rLs,rd:rRd})[s.t](s,l);
  drawRoad();
}
$('lSteps').onclick=e=>{const b=e.target.closest('.stp');if(!b)return;cleanup();if(b.dataset.x){LS.x=1}else{LS.x=0;LS.i=+b.dataset.i}renderLesson()};
$('lBack').onclick=()=>{cleanup();setTab('home')};
function goNext(){const l=LB[LS.id];cleanup();if(LS.i<l.steps.length-1){LS.i++;renderLesson();window.scrollTo(0,0)}else{const nt=nextTarget();if(nt&&nt.id!==l.id){LS={id:nt.id,i:nt.i};renderLesson();window.scrollTo(0,0)}else setTab('home')}}
const nextLabel=()=>{const l=LB[LS.id];return LS.i<l.steps.length-1?`Bước tiếp: ${l.steps[LS.i+1].name} →`:'Sang bài tiếp →'};
function finishBar(msg){return`<div class="lnext">${msg?`<p>${msg}</p>`:''}<button class="btn pri" data-act="next">${nextLabel()}</button></div>`}

function rLearn(s){
  B.innerHTML=`<div class="lgrid">${s.blocks.map(b=>`<div class="panel lblock"><h3>${esc(b.h)}</h3><p>${esc(b.d)}</p><div class="exs">${b.ex.map(e=>`<button class="ex" data-say="${esc(e[0])}"><span class="hz">${esc(e[0])}</span><b>${esc(e[1])}</b><small>${esc(e[2])}</small></button>`).join('')}</div></div>`).join('')}</div><p class="note">Bấm vào từng ví dụ để nghe. Đọc to theo mỗi ví dụ 2–3 lần.</p><div class="lnext"><button class="btn pri" data-act="learnDone">Đã hiểu, sang luyện tập →</button></div>`;
}

function rPick(s){
  if(!X.items)X={items:shuffle(s.items.slice()).slice(0,s.n),i:0,ok:0,ans:false,started:false};
  const it=X.items[X.i];
  if(!X.started){B.innerHTML=`<div class="q pk"><p class="sub">${esc(s.ask)}</p><div class="pkbig">${X.items.length} câu</div><p class="sub">${s.show?'Mỗi câu hiện một từ, chọn cách đọc đúng khi nói.':'Mỗi câu phát một âm, bạn chọn pinyin đúng. Có thể bấm nghe lại nhiều lần.'}</p><button class="btn pri wide" data-act="pkStart">Bắt đầu</button></div>`;return}
  if(X.i>=X.items.length){
    const pct=Math.round(X.ok/X.items.length*100),pass=pct>=80;if(pass)markStep(LS.id,LS.i);
    B.innerHTML=`<div class="q pk"><p class="sub">Kết quả</p><div class="pkbig" style="color:${pass?'var(--ok)':'var(--bad)'}">${pct}%</div><p>${X.ok}/${X.items.length} câu đúng. ${pass?'Đạt yêu cầu!':'Cần đạt 80% để hoàn thành bước này.'}</p><div class="row" style="justify-content:center"><button class="btn" data-act="pkAgain">Làm lại</button>${pass?`<button class="btn pri" data-act="next">${nextLabel()}</button>`:''}</div></div>`;return}
  B.innerHTML=`<div class="q pk"><div class="pkbar"><i style="width:${X.i/X.items.length*100}%"></i></div><p class="sub">Câu ${X.i+1}/${X.items.length} · ${esc(s.ask)}</p>
  ${s.show?`<div class="prompt hz">${esc(it.h)}</div>`:''}<button class="play" data-act="pkPlay" aria-label="Nghe lại"><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
  <div class="opts">${shuffle(it.o.slice()).map(o=>`<button class="btn" data-pk="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="fb" id="pkFb"></div><div class="row" style="justify-content:center"><button class="btn pri" data-act="pkNext" ${X.ans?'':'hidden'}>Câu tiếp →</button></div></div>`;
}
function pickAnswer(o){
  if(X.ans)return;X.ans=true;const it=X.items[X.i],ok=o===it.a;if(ok)X.ok++;
  for(const b of B.querySelectorAll('[data-pk]')){if(b.dataset.pk===it.a)b.classList.add('right');else if(b.dataset.pk===o)b.classList.add('wrong')}
  $('pkFb').style.color=ok?'var(--ok)':'var(--bad)';$('pkFb').textContent=ok?`Đúng! ${it.h} · ${it.a}`:`Chưa đúng. ${it.h} đọc là ${it.a}`;
  B.querySelector('[data-act=pkNext]').hidden=false;if(!ok)say(it.h);
}

function rWords(s){
  if(X.mode==='quiz'){
    const q=X.q[X.i];
    if(X.i>=X.q.length){const pct=Math.round(X.ok/X.q.length*100),pass=pct>=80;if(pass)markStep(LS.id,LS.i);
      B.innerHTML=`<div class="q pk"><p class="sub">Kết quả kiểm tra từ khoá</p><div class="pkbig" style="color:${pass?'var(--ok)':'var(--bad)'}">${pct}%</div><p>${X.ok}/${X.q.length} từ đúng. ${pass?'Tốt lắm!':'Cần đạt 80%. Xem lại từ rồi thử lại nhé.'}</p><div class="row" style="justify-content:center"><button class="btn" data-act="wList">Xem lại từ</button><button class="btn" data-act="wQuiz">Làm lại</button>${pass?`<button class="btn pri" data-act="next">${nextLabel()}</button>`:''}</div></div>`;return}
    const opts=shuffle([q,...shuffle(s.items.filter(x=>x!==q)).slice(0,3)]);
    B.innerHTML=`<div class="q pk"><div class="pkbar"><i style="width:${X.i/X.q.length*100}%"></i></div><p class="sub">Từ ${X.i+1}/${X.q.length} · Từ này nghĩa là gì?</p><div class="prompt hz">${esc(q.h)}</div><div class="opts">${opts.map(o=>`<button class="btn" data-wq="${esc(o.h)}">${esc(o.v)}</button>`).join('')}</div><div class="fb" id="wqFb"></div><div class="row" style="justify-content:center"><button class="btn pri" data-act="wqNext" hidden>Tiếp →</button></div></div>`;return}
  B.innerHTML=`<p class="note" style="margin:0 0 12px">Bấm vào từ để nghe. Dòng chữ nhỏ là âm Hán Việt, giúp bạn đoán và nhớ nghĩa nhanh hơn.</p><div class="wgrid">${s.items.map(w=>`<button class="wc" data-say="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><b>${esc(w.p)}</b><span class="m">${esc(w.v)}</span><small>${esc(w.hv)}</small></button>`).join('')}</div><div class="lnext"><p>Thuộc rồi thì làm bài kiểm tra nhanh (đạt 80% là xong bước).</p><button class="btn pri" data-act="wQuiz">Kiểm tra ${s.items.length} từ khoá</button></div>`;
}

function rLines(s){
  B.innerHTML=`<div class="ltool"><button class="btn" data-act="shadow">${X.sh?'Dừng luyện nhại':'Luyện nhại tự động'}</button><span class="note" style="margin:0">Trang đọc từng câu rồi dừng để bạn nói lại theo.</span></div>
  <div class="lns">${s.items.map((x,i)=>`<div class="ln" data-i="${i}"><div class="lt"><div class="hz">${esc(x.h)}</div><div class="py">${esc(x.p)}</div><div class="vi">${esc(x.v)}</div><div class="lres"></div></div><div class="la"><button class="btn" data-say="${esc(x.h)}">Nghe</button><button class="btn" data-slow="${esc(x.h)}">Chậm</button>${dict?`<button class="btn pri" data-mic="${i}">Nói</button>`:`<button class="btn pri" data-rec="${i}">🎤 Nói</button>`}</div></div>`).join('')}</div>
  ${finishBar(dict?'Bấm “Nói” để trang chấm cách bạn đọc từng câu.':'Bấm “🎤 Nói” để ghi âm rồi so giọng mình với mẫu.')}`;
}
async function shadowAll(s){
  if(X.sh){X.sh=false;rLines(s);return}
  X.sh=true;const tok=LTOK;rLines(s);
  for(let i=0;i<s.items.length;i++){
    if(!X.sh||tok!==LTOK)return;
    const row=B.querySelector(`.ln[data-i="${i}"]`);B.querySelectorAll('.ln').forEach(r=>r.classList.toggle('hl',r===row));row?.scrollIntoView({block:'center',behavior:'smooth'});
    await Promise.resolve(say(s.items[i].h)).catch(()=>{});
    if(!X.sh||tok!==LTOK)return;
    await wait(Math.max(1600,[...s.items[i].h].length*520));
  }
  if(tok===LTOK){X.sh=false;rLines(s)}
}
function lineMic(btn,i,s){
  if(!dict)return;if(lLive){dict.stop().catch(()=>{});return}
  try{tts&&tts.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}
  const row=btn.closest('.ln'),res=row.querySelector('.lres'),hz=row.querySelector('.hz'),it=s.items[i];let buf='';res.textContent='Đang bật micro…';
  lRoute=(t,v)=>{if(t==='p')res.textContent='… '+buf+v;else if(t==='f')buf+=v;else if(t==='s'){lLive=v==='listening';btn.textContent=lLive?'Dừng':'Nói';
    if(!lLive){lRoute=null;if(!buf){res.textContent='Chưa nghe thấy, thử lại nhé.';return}const r=lcsMarks(it.h,buf);hz.innerHTML=hzHTML(it.h,r.marks);res.innerHTML=`<b style="color:${r.pct>=80?'var(--ok)':r.pct>=50?'var(--warn)':'var(--bad)'}">${r.pct}%</b> · máy nghe: <span class="hz">${esc(buf)}</span>`;track(r.pct>=60)}}};
  dict.start().catch(()=>{lRoute=null;res.textContent='Chưa bật được micro.'});
}

function rDialog(s){
  if(!X.turns){X={turns:s.turns,i:-1,res:[],log:[],show:false,phase:'idle',timer:null}}
  B.innerHTML=`<div class="dintro"><p>Bạn sẽ nói chuyện với <b>${esc(s.role)}</b>. Nghe câu, rồi trả lời ngay trong ${SO.time+3} giây. Chữ được ẩn để luyện nghe thật.</p><label class="chk"><input type="checkbox" id="dShow" ${X.show?'checked':''}> Hiện chữ</label></div>
  <div class="chat" id="dLog"></div>
  <div class="cdock" id="dDock">
    <div class="ccd"><i id="dCd"></i></div><p class="cstat" id="dStat"></p><div class="clive" id="dLive" hidden></div>
    <div class="crow"><button class="btn" data-act="dAgain">Nghe lại</button>${dict?'<button class="mic cmic" data-act="dMic"><span id="dMicT">Bấm để trả lời</span></button>':'<button class="btn pri" data-act="dSelf">Tôi đã trả lời</button>'}<button class="btn" data-act="dHint">Gợi ý</button></div>
    <form class="cform" id="dForm"><input id="dIn" type="text" autocomplete="off" lang="zh-CN" placeholder="${dict?'Hoặc gõ câu trả lời…':'Gõ, hoặc bấm micro trên bàn phím để nói'}"><button class="btn pri" type="submit">Gửi</button></form>
  </div><div id="dEnd"></div>`;
  $('dShow').onchange=e=>{X.show=e.target.checked;dRender()};
  $('dForm').onsubmit=e=>{e.preventDefault();const v=$('dIn').value.trim();if(!v)return;$('dIn').value='';dAnswer(v,X.tStart?Date.now()-X.tStart:null)};
  dRender();
  if(X.phase==='idle'){$('dStat').innerHTML='<button class="btn pri" data-act="dStart">Bắt đầu hội thoại</button>';$('dDock').classList.add('idle')}
}
function dRender(){
  const L=$('dLog');if(!L)return;
  L.innerHTML=X.log.map((x,i)=>{
    if(x.r==='ai'){const vis=X.show||x.open;return`<div class="msg ai"><div class="av">汉</div><div class="bub">${vis?`<div class="hz">${esc(x.h)}</div><div class="py">${esc(x.p)}</div><div class="vi">${esc(x.v)}</div>`:'<div class="hidden">Nghe và trả lời. Chữ đang ẩn.</div>'}<div class="bact"><button data-dsay="${i}">Nghe lại</button>${vis?'':`<button data-dopen="${i}">Xem chữ</button>`}</div></div></div>`}
    if(x.r==='hint')return`<div class="msg hint"><div class="bub"><small>Gợi ý trả lời</small><div class="hz">${esc(x.a.h)}</div><div class="py">${esc(x.a.p)}</div><div class="vi">${esc(x.a.v)}</div></div></div>`;
    const fb=x.ok===null?`<div class="cfb">Câu mẫu: <span class="hz cfix">${esc(x.a.h)}</span><br>${esc(x.a.p)} · ${esc(x.a.v)}</div>`:x.ok?'<div class="cfb good">Tốt! Đúng ý.</div>':`<div class="cfb bad">Chưa khớp ý câu hỏi. Có thể nói:<div class="hz cfix">${esc(x.a.h)}</div>${esc(x.a.p)} · ${esc(x.a.v)}</div>`;
    return`<div class="msg me"><div class="bub"><div class="hz">${esc(x.text)}</div>${x.t!=null?`<span class="rt ${x.t<=SO.time*1000?'fast':'slow'}">phản xạ ${(x.t/1000).toFixed(1)} giây</span>`:''}</div>${fb}</div>`;
  }).join('')||'<div class="cempty"><p>Bấm “Bắt đầu hội thoại” bên dưới.</p></div>';
  L.scrollTop=L.scrollHeight;
}
function dTimer(){
  clearInterval(X.timer);X.tStart=Date.now();X.hinted=false;const sec=SO.time+3;
  $('dStat').textContent='Đến lượt bạn! Trả lời ngay…';
  if(innerWidth<800)$('dDock').scrollIntoView({block:'end',behavior:'smooth'});
  X.timer=setInterval(()=>{const left=Math.max(0,sec*1000-(Date.now()-X.tStart));const cd=$('dCd');if(cd)cd.style.width=(left/sec/10)+'%';
    if(!left){clearInterval(X.timer);$('dStat').textContent='Hết giờ. Xem gợi ý rồi trả lời nhé.';dHint()}},100);
}
function dHint(){const t=X.turns[X.i];if(!t||X.phase!=='answer'||X.hinted)return;X.hinted=true;X.log.push({r:'hint',a:t.a});dRender()}
async function dNext(){
  const tok=LTOK;X.i++;
  if(X.i>=X.turns.length){dEnd();return}
  const t=X.turns[X.i];X.log.push({r:'ai',h:t.h,p:t.p,v:t.v});X.phase='listen';dRender();
  $('dStat').textContent='Đang nghe…';
  await Promise.resolve(say(t.h)).catch(()=>{});
  if(tok!==LTOK)return;X.phase='answer';dTimer();
}
async function dAnswer(text,t){
  if(X.phase!=='answer')return;X.phase='result';clearInterval(X.timer);const tok=LTOK;
  const turn=X.turns[X.i];let ok=null;
  if(text!==null){const hz=hanOnly(text).join('');ok=turn.keys.some(k=>hz.includes(k));track(ok)}
  X.res.push({ok,t});X.log.push({r:'me',text:text===null?'(Đã trả lời bằng lời)':text,ok,t,a:turn.a});dRender();
  $('dStat').textContent=ok===false?'Nghe câu mẫu…':'';
  if(ok===false)await Promise.resolve(say(turn.a.h)).catch(()=>{});
  await wait(900);if(tok!==LTOK)return;dNext();
}
function dEnd(){
  clearInterval(X.timer);X.phase='end';markStep(LS.id,LS.i);
  const ts=X.res.filter(r=>r.t!=null).map(r=>r.t),avg=ts.length?(ts.reduce((a,b)=>a+b,0)/ts.length/1000).toFixed(1):'–';
  const okN=X.res.filter(r=>r.ok).length,chk=X.res.filter(r=>r.ok!==null).length;
  $('dDock').hidden=true;
  $('dEnd').innerHTML=`<div class="csum"><b>Hoàn thành hội thoại</b><div class="csg"><div><small>Lượt</small><b>${X.res.length}</b></div><div><small>Đúng ý</small><b>${chk?okN+'/'+chk:'tự chấm'}</b></div><div><small>Phản xạ TB</small><b>${avg} giây</b></div><div><small>Kịp giờ</small><b>${ts.filter(t=>t<=SO.time*1000).length}/${ts.length}</b></div></div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn" data-act="dRestart">Luyện lại</button><button class="btn pri" data-act="next">${nextLabel()}</button></div></div>`;
}
function dMic(btn){
  if(!dict||X.phase!=='answer'&&!lLive)return;
  if(lLive){dict.stop().catch(()=>{});return}
  try{tts&&tts.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}
  const t=X.tStart?Date.now()-X.tStart:null;clearInterval(X.timer);let buf='';const live=$('dLive');
  lRoute=(k,v)=>{if(k==='p'){live.hidden=false;live.textContent=buf+v||'Hãy nói…'}else if(k==='f')buf+=v;else if(k==='s'){lLive=v==='listening';btn.classList.toggle('live',lLive);$('dMicT').textContent=lLive?'Đang nghe… bấm khi nói xong':'Bấm để trả lời';
    if(!lLive){lRoute=null;live.hidden=true;if(buf)dAnswer(buf,t);else{$('dStat').textContent='Chưa nghe thấy, bấm lại và nói nhé.'}}}};
  dict.start().catch(()=>{lRoute=null;$('dStat').textContent='Chưa bật được micro, hãy gõ câu trả lời.'});
}

function rClaude(s,l){
  B.innerHTML=`<div class="panel cl"><h3>Hội thoại tự do với Claude</h3><p>Claude đóng vai người Bắc Kinh, nói chuyện theo đúng chủ đề bài này, sửa lỗi cho bạn và hỏi tiếp. Mỗi cuộc khoảng 10 lượt.</p><p class="note">Chủ đề: ${esc(l.scene)}</p><p class="note">Bước này dùng lượt sử dụng Claude của bạn (khoảng 12.000–14.000 token mỗi cuộc). Có thể bỏ qua nếu muốn tiết kiệm.</p><div class="row">${samp?'<button class="btn pri" data-act="claudeGo">Mở hội thoại với Claude</button>':'<span class="note">Hội thoại với Claude chưa dùng được ở đây.</span>'}<button class="btn" data-act="claudeSkip">Bỏ qua, hoàn thành bài</button></div></div>`;
}

const keyW=l=>{const s=l.steps.find(x=>x.t==='words');return s?s.items:[]};
const allW=l=>l.steps.filter(x=>x.t==='words').reduce((a,x)=>a.concat(x.items),[]);
const allS=l=>{const m=new Map();l.steps.filter(x=>x.t==='lines').forEach(x=>x.items.forEach(s=>m.set(s.h,s)));return[...m.values()]};
const pBar=(i,n)=>`<div class="pkbar"><i style="width:${i/n*100}%"></i></div>`;
function pRes(title,pct,pass,msg,extra){return`<div class="q pk"><p class="sub">${title}</p><div class="pkbig" style="color:${pass?'var(--ok)':'var(--bad)'}">${pct}%</div><p>${msg}</p>${extra||''}<div class="row" style="justify-content:center"><button class="btn" id="pAgain">Làm lại</button>${pass?`<button class="btn pri" data-act="next">${nextLabel()}</button>`:''}</div></div>`}
const stopSay=()=>{try{tts&&tts.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}};
/* Phát âm từng từ */
function rPw(s,l){
  if(!X.pw)X={pw:keyW(l).slice(),i:0,sc:{},fail:{}};
  const L=X.pw;
  if(X.i>=L.length){const pct=Math.round(L.reduce((a,w)=>a+(X.sc[w.h]||0),0)/L.length),pass=pct>=70;if(pass)markStep(l.id,LS.i);
    B.innerHTML=pRes('Kết quả phát âm từ khoá',pct,pass,pass?'Đạt! Bạn đã đọc được các từ khoá của bài.':'Cần trung bình từ 70% trở lên. Bấm vào từ còn đỏ để luyện lại.',
      `<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px;margin:10px 0">${L.map((w,i)=>`<button class="btn" data-j="${i}" style="color:${(X.sc[w.h]||0)>=70?'var(--ok)':'var(--bad)'}"><span class="hz">${esc(w.h)}</span> ${X.sc[w.h]||0}%</button>`).join('')}</div>`);
    $('pAgain').onclick=()=>{X.i=0;X.sc={};rPw(s,l)};B.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{X.i=+b.dataset.j;X.one=true;rPw(s,l)});return}
  const w=L[X.i],sc=X.sc[w.h];
  B.innerHTML=`<div class="q pk">${pBar(X.i,L.length)}<p class="sub">Từ ${X.i+1}/${L.length} · Nghe rồi đọc to theo, chú ý thanh điệu</p>
  <div class="prompt hz" id="pwHz">${esc(w.h)}</div><p style="font-size:26px;font-weight:700;margin:4px 0">${esc(w.p)}</p><p style="margin:0 0 12px">${esc(w.v)}${w.hv?` <small class="sub">· ${esc(w.hv)}</small>`:''}</p>
  <div class="row" style="justify-content:center"><button class="btn" data-say="${esc(w.h)}">Nghe</button><button class="btn" data-slow="${esc(w.h)}">Nghe chậm</button><button class="btn pri" id="pwMic">🎤 Bấm để nói</button></div>
  <div class="fb" id="pwFb">${sc!=null?`Điểm của từ này: <b>${sc}%</b>`:''}</div>
  ${dict?`<div class="row" style="justify-content:center"><button class="btn" id="pwSelf" ${X.fail[w.h]?'':'hidden'}>Máy nghe nhầm, tôi đọc đúng</button></div>`:`<p class="sub" style="margin:6px 0 0">Bấm 🎤, đọc to rồi bấm Dừng: máy chấm thanh điệu và vẽ đường giọng của bạn so với chuẩn.</p>`}
  <form id="pwForm" class="cform" style="max-width:440px;margin:10px auto 0"><input id="pwIn" type="text" autocomplete="off" lang="zh-CN" placeholder="Bấm vào đây, rồi bấm 🎤 trên bàn phím và đọc"><button class="btn" type="submit">Chấm</button></form>
  <div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="pwPrev" ${X.i&&!X.one?'':'disabled'}>← Từ trước</button><button class="btn" id="pwNext">${X.one||X.i>=L.length-1?'Xem kết quả':'Từ tiếp →'}</button></div></div>`;
  const go=d=>{if(lLive&&dict)dict.stop().catch(()=>{});lRoute=null;try{REC&&REC.state==='recording'&&REC.stop()}catch(e){}if(X.one){X.one=false;X.i=L.length}else X.i+=d;rPw(s,l)};
  $('pwPrev').onclick=()=>go(-1);$('pwNext').onclick=()=>go(1);
  if(!dict)$('pwMic').onclick=()=>recRun($('pwMic'),$('pwFb'),w.h,ok=>{X.sc[w.h]=ok?Math.max(X.sc[w.h]||0,90):(X.sc[w.h]||0);track(ok);if(ok)go(1);else{$('pwFb').innerHTML='Nghe chậm mẫu rồi bấm 🎤 thử lại nhé.';say(w.h,.7)}},(blob,mine)=>pwTone(w,blob,mine,()=>go(1)));
  $('pwForm').onsubmit=e=>{e.preventDefault();const v=$('pwIn').value.trim();if(!v)return;$('pwIn').value='';$('pwIn').blur();pwScore(w,v)};{let tm=0;$('pwIn').oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{const v=$('pwIn').value.trim();if(/[\u3400-\u9fff]/.test(v)){$('pwIn').value='';pwScore(w,v)}},1600)}}
  if(dict){$('pwMic').onclick=()=>pwMic(w);$('pwSelf').onclick=()=>{X.sc[w.h]=Math.max(X.sc[w.h]||0,75);go(1)}}
  setTimeout(()=>{if(X.pw===L&&L[X.i]===w&&!lLive)say(w.h)},300)}
let REC=null;
const canRec=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
async function recRun(btn,fb,txt,rate,auto){
  if(REC&&REC.state==='recording'){REC.stop();return}
  if(!canRec()){fb.textContent='Trình duyệt này không ghi âm được. Hãy mở trang bằng Safari.';return}
  stopSay();let st;fb.textContent='Đang bật micro…';
  try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){fb.textContent='Chưa dùng được micro.';micTip('Trang chưa được phép dùng micro. Trên iPad: Cài đặt › Chrome (hoặc Safari) › Micro › bật, rồi tải lại trang.');return}
  const ch=[],lbl=btn.textContent;let r;try{r=new MediaRecorder(st)}catch(e){st.getTracks().forEach(t=>t.stop());fb.textContent='Trình duyệt này không ghi âm được. Hãy mở trang bằng Safari.';return}
  REC=r;r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  r.onstop=()=>{clearTimeout(r._t);st.getTracks().forEach(t=>t.stop());btn.textContent=lbl;btn.classList.remove('rec');if(REC===r)REC=null;
    if(!ch.length){fb.textContent='Chưa ghi được tiếng, thử lại nhé.';return}
    const blob=new Blob(ch,{type:r.mimeType||'audio/mp4'}),url=URL.createObjectURL(blob),mine=()=>{const a=new Audio(url);a.play().catch(()=>{})};
    if(auto){auto(blob,mine);return}
    fb.innerHTML=`<div style="margin:6px 0">Nghe giọng bạn rồi so với mẫu:</div><div class="row" style="justify-content:center"><button class="btn" data-rm="1">▶ Giọng tôi</button><button class="btn" data-say="${esc(txt)}">▶ Giọng mẫu</button></div><div style="margin:8px 0 4px">Bạn thấy giống mẫu chưa (nhất là thanh điệu)?</div><div class="row" style="justify-content:center"><button class="btn" data-rr="0">Chưa giống</button><button class="btn pri" data-rr="1">Giống rồi</button></div>`;
    fb.querySelector('[data-rm]').onclick=mine;fb.querySelectorAll('[data-rr]').forEach(b=>b.onclick=()=>rate(b.dataset.rr==='1'));mine()};
  r.start();btn.textContent='⏹ Dừng';btn.classList.add('rec');fb.textContent='Đang ghi âm… đọc to rồi bấm Dừng';r._t=setTimeout(()=>{if(r.state==='recording')r.stop()},6000)}
/* Chấm thanh điệu ngay trên máy: đo cao độ (YIN), tách âm tiết, so dáng thanh */
const TV='[aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]';
const PYRE=new RegExp('(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?('+TV+'+)(ng(?!'+TV+')|n(?!'+TV+')|r(?!'+TV+'))?','gi');
function pySyl(p){return(String(p).toLowerCase().replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+/g,' ').match(PYRE)||[])}
function sylTone(s){if(/[āēīōūǖ]/.test(s))return 1;if(/[áéíóúǘ]/.test(s))return 2;if(/[ǎěǐǒǔǚ]/.test(s))return 3;if(/[àèìòùǜ]/.test(s))return 4;return 0}
function yinF0(x,sr){const W=Math.round(sr*.04),H=Math.round(sr*.01),minL=Math.floor(sr/500),maxL=Math.ceil(sr/70),out=[];
  let mx=0;const rms=[];for(let i=0;i+W+maxL<x.length;i+=H){let e=0;for(let j=0;j<W;j++)e+=x[i+j]*x[i+j];e=Math.sqrt(e/W);rms.push(e);if(e>mx)mx=e}
  const d=new Float32Array(maxL+1);
  for(let f=0,i=0;f<rms.length;f++,i+=H){if(rms[f]<Math.max(.008,mx*.12)){out.push({f0:0,e:rms[f]});continue}
    let run=0,tau=-1;d[0]=1;for(let t=1;t<=maxL;t++){let s=0;for(let j=0;j<W;j++){const v=x[i+j]-x[i+j+t];s+=v*v}run+=s;d[t]=run?s*t/run:1}
    for(let t=minL;t<maxL;t++){if(d[t]<.15){while(t+1<maxL&&d[t+1]<d[t])t++;tau=t;break}}
    if(tau<0){out.push({f0:0,e:rms[f]});continue}
    const a=d[tau-1],b=d[tau],c=d[tau+1],den=a-2*b+c,tt=den?tau+(a-c)/(2*den):tau;out.push({f0:sr/tt,e:rms[f]})}
  return out}
function toneAnalyze(x,sr,exp){
  // giảm mẫu về ~12 kHz
  const k=Math.max(1,Math.floor(sr/12000));if(k>1){const y=new Float32Array(Math.floor(x.length/k));for(let i=0;i<y.length;i++){let s=0;for(let j=0;j<k;j++)s+=x[i*k+j];y[i]=s/k}x=y;sr=sr/k}
  const fr=yinF0(x,sr);let st=fr.map(o=>o.f0?12*Math.log2(o.f0/100):null);
  // lọc nhảy quãng tám
  const med=a=>{const b=a.filter(v=>v!=null).sort((p,q)=>p-q);return b.length?b[b.length>>1]:null};
  st=st.map((v,i)=>{if(v==null)return null;const m=med(st.slice(Math.max(0,i-3),i+4));return m!=null&&Math.abs(v-m)>5?null:v});
  const ref=med(st);if(ref==null)return{err:'quiet'};
  // tách âm tiết theo đoạn có cao độ
  let isl=[],cur=null;st.forEach((v,i)=>{if(v!=null){if(cur&&i-cur[1]<=3)cur[1]=i;else{cur=[i,i];isl.push(cur)}}});
  isl=isl.filter(a=>a[1]-a[0]>=4);const N=exp.length;if(!isl.length)return{err:'quiet'};
  while(isl.length>N){let bi=1,bg=1e9;for(let i=1;i<isl.length;i++){const g=isl[i][0]-isl[i-1][1];if(g<bg){bg=g;bi=i}}isl[bi-1]=[isl[bi-1][0],isl[bi][1]];isl.splice(bi,1)}
  let guard=0;while(isl.length<N&&guard++<20){let li=0;isl.forEach((a,i)=>{if(a[1]-a[0]>isl[li][1]-isl[li][0])li=i});const a=isl[li],L=a[1]-a[0];if(L<8)break;
    let cut=a[0]+Math.round(L/2),me=1e9;for(let i=a[0]+Math.round(L*.25);i<=a[0]+Math.round(L*.75);i++){if(fr[i].e<me){me=fr[i].e;cut=i}}isl.splice(li,1,[a[0],cut-1],[cut+1,a[1]])}
  if(isl.length!==N)return{err:'count',got:isl.length,ref,st,isl};
  const res=isl.map((a,si)=>{const L=a[1]-a[0],t0=a[0]+Math.round(L*.08),t1=a[1]-Math.round(L*.12);const v=[];for(let i=t0;i<=t1;i++)if(st[i]!=null)v.push(st[i]-ref);
    const c=[0,1,2,3,4].map(j=>{const s=v.slice(Math.floor(j*v.length/5),Math.max(Math.floor((j+1)*v.length/5),Math.floor(j*v.length/5)+1));return s.reduce((p,q)=>p+q,0)/s.length});
    const mn=Math.min(...c),mxv=Math.max(...c),imn=c.indexOf(mn),s=c[4]-c[0],drop=c[0]-mn,rise=c[4]-mn,rng=mxv-mn,mean=c.reduce((p,q)=>p+q,0)/5;
    const fall=s<=-2.5&&imn>=3,rs=s>=2&&imn<=1,dip=drop>=1.3&&rise>=1&&imn>=1&&imn<=3&&rng>=1.5,flat=rng<2.2&&!fall,low=N>1&&mean<=-1.2;
    const e=exp[si],fin=si===N-1,nx3=exp[si+1]===3;
    let ok;if(e===0)ok=true;else if(e===1)ok=flat&&!low;else if(e===2)ok=(rs||(s>=1.5&&imn<=2&&!fall))&&drop<1.3;
    else if(e===3)ok=dip||(!fin&&(low||s<=-1)&&!rs)||(fin&&rise>=2&&drop>=.8)||(nx3&&(rs||(s>=1.5&&imn<=2)))||(N>1&&low&&!rs);
    else ok=fall||s<=-3;
    const got=fall?4:dip?3:rs?2:flat?1:0;return{c,ok,got,exp:e}});
  return{res,ref,st,isl,pct:Math.round(res.filter(r=>r.ok).length/N*100)}}
window.toneAnalyze=toneAnalyze;window.pySyl=pySyl;window.toneScoreT=(b,w)=>toneScore(b,w);
function decodeBlob(blob){return blob.arrayBuffer?blob.arrayBuffer():new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsArrayBuffer(blob)})}
let ACX=null;
function decodeAudio(buf){const C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.reject(new Error('noac'));ACX=ACX||new C();
  return new Promise((ok,no)=>{try{const p=ACX.decodeAudioData(buf,ok,no);if(p&&p.then)p.then(ok,no)}catch(e){no(e)}})}
const TNM=['nhẹ','ngang (1)','lên (2)','xuống-lên (3)','xuống (4)'];
function toneDraw(cv,r,exp){const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);if(!r||!r.res)return;
  const N=r.res.length,cw=W/N,yy=v=>H/2-v*H/16;g.lineWidth=2;
  const tpl={1:[4,4,4,4,4],2:[-1,0,1.5,3,4.5],3:[-1,-3,-4.5,-3.5,-1],4:[4,2,0,-2,-4],0:[0,0,0,0,0]};
  r.res.forEach((o,i)=>{const x0=i*cw+cw*.1,dx=cw*.8/4;
    if(i){g.strokeStyle='rgba(120,140,180,.3)';g.setLineDash([3,4]);g.beginPath();g.moveTo(i*cw,4);g.lineTo(i*cw,H-4);g.stroke()}
    g.setLineDash([6,5]);g.strokeStyle='rgba(120,140,180,.7)';g.beginPath();tpl[exp[i]].forEach((v,j)=>j?g.lineTo(x0+j*dx,yy(v)):g.moveTo(x0,yy(v)));g.stroke();
    g.setLineDash([]);g.strokeStyle=o.ok?'#1a9e5a':'#d93b3b';g.lineWidth=4;g.beginPath();o.c.forEach((v,j)=>j?g.lineTo(x0+j*dx,yy(v)):g.moveTo(x0,yy(v)));g.stroke();g.lineWidth=2})}
async function toneScore(blob,w){const syl=pySyl(w.p),exp=syl.map(sylTone);if(!exp.length)return null;
  const ab=await decodeAudio(await decodeBlob(blob));const x=ab.getChannelData(0);return{r:toneAnalyze(x,ab.sampleRate,exp),exp,syl}}

async function pwTone(w,blob,mine,next){const fb=$('pwFb');fb.textContent='Đang chấm…';let o=null;
  try{o=await toneScore(blob,w)}catch(e){o=null}
  const play=`<div class="row" style="justify-content:center;margin-top:8px"><button class="btn" data-rm="1">▶ Giọng tôi</button><button class="btn" data-say="${esc(w.h)}">▶ Giọng mẫu</button></div>`;
  if(!o||!o.r||o.r.err){const m=!o?'Chưa chấm được bản ghi này.':o.r.err==='quiet'?'Chưa nghe rõ giọng. Đọc to, gần micro hơn rồi bấm 🎤 lại.':`Máy tách được ${o.r.got} âm, từ này có ${o.exp.length} âm. Đọc rõ từng âm rồi thử lại.`;
    fb.innerHTML=`<div style="color:var(--bad)">${m}</div>${play}`;fb.querySelector('[data-rm]').onclick=mine;return}
  const r=o.r,pct=r.pct;X.sc[w.h]=Math.max(X.sc[w.h]||0,pct);track(pct>=70);if(pct<70)X.fail[w.h]=1;
  const rows=r.res.map((x,i)=>`<span style="display:inline-block;margin:2px 8px"><b>${esc(o.syl[i])}</b> ${x.exp===0?'<span class="sub">(thanh nhẹ)</span>':x.ok?'<b style="color:var(--ok)">✓</b>':`<b style="color:var(--bad)">✗</b> <span class="sub">cần ${TNM[x.exp]}${x.got?', bạn đọc giống '+TNM[x.got]:''}</span>`}</span>`).join('');
  fb.innerHTML=`<div><b style="font-size:22px;color:${pct>=70?'var(--ok)':'var(--bad)'}">Thanh điệu ${pct}%</b>${pct>=70?' · Tốt!':' · Nghe chậm mẫu rồi thử lại.'}</div><div style="margin:4px 0">${rows}</div>
  <canvas id="pwCv" width="${Math.min(520,(B.clientWidth||520)-40)}" height="120" style="max-width:100%;background:var(--card,#fff);border:1px solid var(--line);border-radius:10px"></canvas>
  <div class="sub" style="font-size:13px">Nét liền: giọng bạn · nét đứt: dáng thanh chuẩn</div>${play}
  ${pct<70?'<div class="row" style="justify-content:center;margin-top:6px"><button class="btn" data-ovr="1">Máy chấm sai, tôi đọc đúng</button></div>':''}`;
  fb.querySelector('[data-rm]').onclick=mine;const ov=fb.querySelector('[data-ovr]');if(ov)ov.onclick=()=>{X.sc[w.h]=Math.max(X.sc[w.h]||0,75);next()};
  toneDraw($('pwCv'),r,o.exp);if(pct<70)say(w.h,.7)}
function pwScore(w,said){const fb=$('pwFb'),r=lcsMarks(w.h,said),pct=r.pct;X.sc[w.h]=Math.max(X.sc[w.h]||0,pct);$('pwHz').innerHTML=hzHTML(w.h,r.marks);
  if(pct<70){X.fail[w.h]=1;const b=$('pwSelf');if(b)b.hidden=false}
  fb.innerHTML=`<b style="color:${pct>=70?'var(--ok)':'var(--bad)'}">${pct}%</b> · máy nghe: <span class="hz">${esc(said)}</span>${pct>=70?' · Tốt!':' · Nghe lại rồi thử lần nữa.'}`;track(pct>=70)}
function pwMic(w){const btn=$('pwMic'),fb=$('pwFb');if(!dict){rPw(LB[LS.id].steps[LS.i],LB[LS.id]);return}if(lLive){dict.stop().catch(()=>{});return}fb.textContent='Đang bật micro…';
  stopSay();let buf='';
  lRoute=(t,v)=>{if(t==='p')fb.textContent='… '+buf+v;else if(t==='f')buf+=v;else if(t==='s'){lLive=v==='listening';btn.textContent=lLive?'Dừng':'Bấm để nói';if(lLive)fb.textContent='Đang nghe… hãy đọc to';
    if(!lLive){lRoute=null;if(!buf){fb.textContent='Chưa nghe thấy, thử lại nhé.';return}
      pwScore(w,buf)}}};
  dict.start().catch(()=>{lRoute=null;fb.textContent='Chưa bật được micro.'})}
/* Viết chữ */
async function rHw(s,l){
  if(!X.hw){const seen=new Set(),cs=[];keyW(l).forEach(w=>hanChars(w.h).forEach(c=>{if(!seen.has(c)){seen.add(c);cs.push({c,w})}}));X={hw:cs,i:0,ok:{}}}
  const L=X.hw;
  if(X.i>=L.length){const n=L.filter(x=>X.ok[x.c]).length,pct=Math.round(n/L.length*100),pass=pct>=80;if(pass)markStep(l.id,LS.i);
    B.innerHTML=pRes('Kết quả viết chữ',pct,pass,`Viết đủ 20 lần và tự viết đạt ${n}/${L.length} chữ. ${pass?'Đạt!':'Cần đạt 80% số chữ. Bấm vào chữ còn đỏ để luyện lại.'}`,
      `<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px;margin:10px 0">${L.map((x,i)=>`<button class="btn hz" data-j="${i}" style="font-size:22px;color:${X.ok[x.c]?'var(--ok)':'var(--bad)'}">${esc(x.c)}</button>`).join('')}</div>`);
    $('pAgain').onclick=()=>{X.i=0;X.ok={};rHw(s,l)};B.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{X.i=+b.dataset.j;X.one=true;rHw(s,l)});return}
  const it=L[X.i],tok=LTOK;(X.cells||[]).forEach(x=>{try{x.wr.cancelQuiz()}catch(e){}});X.cells=null;
  const Wd=Math.min(B.clientWidth||700,980),cols=Wd>=820?7:Wd>=640?6:Wd>=480?5:4,gap=8,cell=Math.min(150,Math.floor((Wd-(cols-1)*gap)/cols));
  const kinds=['demo'].concat(Array(5).fill('t1'),Array(5).fill('t2'),Array(10).fill('self')),lab={demo:'Mẫu',t1:'Tô',t2:'Tô nhạt',self:'Viết'};
  B.innerHTML=`<div class="q pk">${pBar(X.i,L.length)}<p class="sub">Chữ ${X.i+1}/${L.length} · trong từ <span class="hz" style="font-size:20px">${esc(it.w.h)}</span> ${esc(it.w.p)} · ${esc(it.w.v)} ${X.ok[it.c]?'<b style="color:var(--ok)">✓</b>':''}</p>
  <p class="note" style="margin:4px 0 10px">Viết 20 lần: ô 1–5 tô theo mẫu mờ, ô 6–10 mẫu nhạt hơn, ô 11–20 tự viết không có mẫu. Viết xong ô này tự sang ô sau; chạm ô nào để viết lại ô đó, chạm ô Mẫu để xem lại cách viết.</p>
  <div class="sgrid" id="hwGrid" style="--cols:${cols};--cell:${cell}px;--gap:${gap}px">${kinds.map((k,i)=>`<div class="scell ${k==='demo'?'demo':''}" data-hc="${i}"><svg class="tzg" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0v100M0 50h100M0 0l100 100M100 0L0 100"/></svg><i>${i?i+' · ':''}${lab[k]}</i><div id="hwc${i}"></div><b class="m"></b></div>`).join('')}</div>
  <p class="wstat" id="hwSt">Đang tải nét chữ…</p>
  <div class="row" style="justify-content:center"><button class="btn" data-say="${esc(it.w.h)}">Nghe từ</button><button class="btn" id="hwPrev" ${X.i&&!X.one?'':'disabled'}>← Chữ trước</button><button class="btn" id="hwNext">${X.one||X.i>=L.length-1?'Xem kết quả':'Chữ tiếp →'}</button></div></div>`;
  const go=d=>{(X.cells||[]).forEach(x=>{try{x.wr.cancelQuiz()}catch(e){}});X.cells=null;if(X.one){X.one=false;X.i=L.length}else X.i+=d;rHw(s,l);window.scrollTo(0,0)};
  $('hwPrev').onclick=()=>go(-1);$('hwNext').onclick=()=>go(1);
  const st=$('hwSt');let data;
  try{await hwLoad();data=await strokesFor(l.stage)}catch(e){if(tok===LTOK&&X.hw===L)st.textContent='Chưa tải được nét chữ. Kiểm tra mạng rồi thử lại.';return}
  if(tok!==LTOK||X.hw!==L||L[X.i]!==it)return;
  const d=data[it.c];if(!d){st.textContent='Chữ này chưa có dữ liệu nét, bấm “Chữ tiếp”.';X.ok[it.c]=1;return}
  const ink=getComputedStyle(document.body).color||'#0f1a33',n=d.strokes.length;
  const cells=kinds.map((k,i)=>({k,done:false,m:0,wr:HanziWriter.create('hwc'+i,it.c,{width:cell,height:cell,padding:Math.round(cell*.08),showCharacter:k==='demo',showOutline:k==='t1'||k==='t2',strokeColor:ink,outlineColor:k==='t2'?'rgba(120,140,180,.14)':'rgba(120,140,180,.34)',drawingColor:'#1f5be0',drawingWidth:Math.max(8,cell/16),highlightColor:'#3d8bff',strokeAnimationSpeed:1.2,delayBetweenStrokes:200,charDataLoader:(ch,f)=>f(data[ch])})}));
  X.cells=cells;let act=-1;const alive=()=>tok===LTOK&&X.cells===cells;
  const el=i=>B.querySelector(`[data-hc="${i}"]`);
  const sGood=()=>cells.filter(y=>y.k==='self'&&y.done&&y.m<=2).length;
  const upd=()=>{st.className='wstat';st.textContent=`Chữ ${it.c} · ${n} nét · đã viết ${cells.filter((y,j)=>j&&y.done).length}/20 ô · tự viết đúng ${sGood()}/10`};
  function activate(i){if(act>=0&&act!==i){try{cells[act].wr.cancelQuiz()}catch(e){}}act=i;B.querySelectorAll('#hwGrid .scell').forEach((e,j)=>e.classList.toggle('on',j===i));
    const x=cells[i],e=el(i);if(x.done){x.wr.hideCharacter();x.done=false;e.classList.remove('ok','meh');e.querySelector('.m').textContent=''}x.m=0;
    x.wr.quiz({showHintAfterMisses:x.k==='self'?3:2,leniency:x.k==='self'?1.1:1.2,highlightOnComplete:false,
      onMistake:()=>{if(alive())x.m++},
      onComplete:()=>{if(!alive())return;x.done=true;const good=x.m<=2;e.classList.add(good?'ok':'meh');e.querySelector('.m').textContent=x.m?'sai '+x.m:'✓';track(good);upd();
        if(i===10){st.className='wstat good';st.textContent='Tốt! Từ ô 11 trở đi tự viết, không còn mẫu.'}
        const nx=cells.findIndex((y,j)=>j>i&&!y.done),nx2=nx>0?nx:cells.findIndex((y,j)=>j&&!y.done);
        if(nx2>0)setTimeout(()=>{if(alive()&&act===i)activate(nx2)},350);else finChar()}})}
  function finChar(){const sg=sGood(),ok=sg>=7;weRec(it.c,ok);if(ok){X.ok[it.c]=1;WR[it.c]=Math.max(WR[it.c]||0,2);saveW()}
    st.className='wstat '+(ok?'good':'bad');st.textContent=ok?`Xong 20 lần! Tự viết đúng ${sg}/10. Sang chữ tiếp…`:`Tự viết đúng ${sg}/10, cần ít nhất 7. Chạm các ô màu cam để viết lại.`;
    if(ok)setTimeout(()=>{if(alive())go(1)},1600)}
  $('hwGrid').onclick=e=>{const c=e.target.closest('[data-hc]');if(!c||!alive())return;const i=+c.dataset.hc;if(i===0){cells[0].wr.animateCharacter();return}if(i!==act)activate(i)};
  upd();say(it.w.h);setTimeout(()=>{if(alive())cells[0].wr.animateCharacter()},300);activate(1)}
/* Luyện nghe */
function lsBuild(l){const ws=allW(l),kw=keyW(l),ss=allS(l),Q=[];
  const qw=shuffle(kw.slice());
  qw.slice(0,5).forEach(w=>Q.push({h:w.h,p:w.p,v:w.v,top:'Nghe từ và chọn nghĩa đúng',opts:shuffle([{t:w.v,ok:1}].concat(pick(ws,3,x=>x.h===w.h||x.v===w.v).map(x=>({t:x.v}))))}));
  qw.slice(5,9).forEach(w=>Q.push({h:w.h,p:w.p,v:w.v,hz:1,top:'Nghe và chọn chữ Hán đúng',opts:shuffle([{t:w.h,ok:1}].concat(pick(ws,3,x=>x.h===w.h).map(x=>({t:x.h}))))}));
  const sp=shuffle(ss.slice());
  sp.slice(0,4).forEach(x=>Q.push({h:x.h,p:x.p,v:x.v,top:'Nghe câu và chọn nghĩa đúng',opts:shuffle([{t:x.v,ok:1}].concat(pick(ss,3,y=>y.h===x.h||y.v===x.v).map(y=>({t:y.v}))))}));
  sp.slice(4,7).forEach(x=>Q.push({h:x.h,p:x.p,v:x.v,hz:1,top:'Nghe câu và chọn câu đúng',opts:shuffle([{t:x.h,ok:1}].concat(pick(ss,3,y=>y.h===x.h).map(y=>({t:y.h}))))}));
  return Q}
function rLs(s,l){
  if(!X.ls)X={ls:lsBuild(l),i:0,ok:0,ans:false};
  const Q=X.ls;
  if(X.i>=Q.length){const pct=Math.round(X.ok/Q.length*100),pass=pct>=80;if(pass)markStep(l.id,LS.i);
    B.innerHTML=pRes('Kết quả luyện nghe',pct,pass,`${X.ok}/${Q.length} câu đúng. ${pass?'Đạt!':'Cần đạt 80%. Làm lại với bộ câu mới nhé.'}`);
    $('pAgain').onclick=()=>{X={};rLs(s,l)};return}
  const q=Q[X.i];
  B.innerHTML=`<div class="q pk">${pBar(X.i,Q.length)}<p class="sub">Câu ${X.i+1}/${Q.length} · ${q.top}</p>
  <button class="play" data-say="${esc(q.h)}" aria-label="Nghe lại"><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
  <div class="row" style="justify-content:center;margin-top:8px"><button class="btn" data-slow="${esc(q.h)}">Nghe chậm</button></div>
  <div class="opts">${q.opts.map((o,j)=>`<button class="btn" data-lo="${j}"${q.hz?' style="font-size:20px"':''}>${q.hz?`<span class="hz">${esc(o.t)}</span>`:esc(o.t)}</button>`).join('')}</div>
  <div class="fb" id="lsFb"></div><div class="row" style="justify-content:center"><button class="btn pri" id="lsNx" hidden>${X.i<Q.length-1?'Câu tiếp →':'Xem kết quả'}</button></div></div>`;
  B.querySelectorAll('[data-lo]').forEach(b=>b.onclick=()=>{if(X.ans)return;X.ans=true;const o=q.opts[+b.dataset.lo];if(o.ok)X.ok++;track(!!o.ok);
    B.querySelectorAll('[data-lo]').forEach(x=>{if(q.opts[+x.dataset.lo].ok)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
    const fb=$('lsFb');fb.style.color=o.ok?'var(--ok)':'var(--bad)';fb.innerHTML=`${o.ok?'Đúng!':'Chưa đúng.'} <span class="hz">${esc(q.h)}</span> · ${esc(q.p)} · ${esc(q.v)}`;$('lsNx').hidden=false;if(!o.ok)say(q.h)});
  $('lsNx').onclick=()=>{X.i++;X.ans=false;rLs(s,l);window.scrollTo(0,0)};
  setTimeout(()=>{if(X.ls===Q&&Q[X.i]===q&&!X.ans)say(q.h)},300)}
/* Bài đọc */
function rdDict(l){const m={};const add=(h,p,v)=>{if(h&&/^[\u3400-\u9fff]+$/.test(h)&&!m[h])m[h]={p,v}};
  l.steps.forEach(x=>{if(x.t==='words')x.items.forEach(w=>add(w.h,w.p,w.v))});W.forEach(w=>add(w.h,w.p,w.m));m._L=Math.max(1,...Object.keys(m).map(k=>k.length));return m}
function rdWords(s,m){let o='',i=0;while(i<s.length){let hit=null;if(/[\u3400-\u9fff]/.test(s[i]))for(let L=Math.min(m._L,s.length-i);L>=1;L--){const w=s.substr(i,L);if(m[w]){hit=w;break}}
  if(hit){o+=`<span class="rw" data-rw="${esc(hit)}">${esc(hit)}</span>`;i+=hit.length}else{o+=esc(s[i]);i++}}return o}
function rRd(s,l){
  const R=s.rd;if(!X.rd)X={rd:R,ph:'read',py:true,vi:false,pl:false};if(!X.dict)X.dict=rdDict(l);
  const need=Math.ceil(R.q.length*.75);
  const text=(py,vi)=>R.t.map((x,i)=>`<div class="rdl" data-i="${i}" data-say="${esc(x.h)}" style="padding:10px 6px;border-bottom:1px solid var(--line);cursor:pointer;border-radius:8px"><div class="hz" style="font-size:24px;line-height:1.6">${rdWords(x.h,X.dict)}</div>${py?`<div class="py">${esc(x.p)}</div>`:''}${vi?`<div class="vi">${esc(x.v)}</div>`:''}</div>`).join('');
  if(X.ph==='read'){
    B.innerHTML=`<div class="ltool"><button class="btn" id="rdAll">${X.pl?'Dừng đọc':'Nghe cả bài'}</button><label class="chk"><input type="checkbox" id="rdPy" ${X.py?'checked':''}> Pinyin</label><label class="chk"><input type="checkbox" id="rdVi" ${X.vi?'checked':''}> Nghĩa</label></div>
    <p class="note" style="margin:0 0 10px"><b>Bài đọc mở đầu</b> chứa tất cả từ khoá, từ mở rộng, mẫu câu và ngữ pháp của bài này. Đọc để làm quen trước, chưa hiểu hết cũng không sao: <b>bấm vào một từ</b> để xem pinyin và nghĩa, bấm chỗ khác trong câu để nghe cả câu. Sau đó các bước sau sẽ dạy kỹ từng phần.</p>
    <div class="panel">${text(X.py,X.vi)}</div>
    <div class="lnext"><p>Đọc xong, trả lời ${R.q.length} câu hỏi (đúng ít nhất ${need} câu là xong bước).</p><button class="btn pri" id="rdGo">Trả lời câu hỏi →</button></div>`;
    $('rdPy').onchange=e=>{X.py=e.target.checked;rRd(s,l)};$('rdVi').onchange=e=>{X.vi=e.target.checked;rRd(s,l)};
    $('rdAll').onclick=()=>rdAll(s,l);
    $('rdGo').onclick=()=>{X.pl=false;stopSay();X.ph='q';X.i=0;X.ok=0;X.ans=false;X.qs=shuffle(R.q.map(q=>Object.assign({},q,{opts:shuffle(q.opts.slice())})));rRd(s,l);window.scrollTo(0,0)};return}
  const Q=X.qs;
  if(X.i>=Q.length){const pass=X.ok>=need,pct=Math.round(X.ok/Q.length*100);if(pass)markStep(l.id,LS.i);
    B.innerHTML=pRes('Kết quả bài đọc',pct,pass,`${X.ok}/${Q.length} câu đúng. ${pass?'Đạt!':`Cần đúng ít nhất ${need} câu. Đọc lại bài rồi thử lại nhé.`}`,`<div class="row" style="justify-content:center;margin-bottom:8px"><button class="btn" id="rdBack">Đọc lại bài</button></div>`);
    $('pAgain').onclick=()=>{X.ph='read';$('rdGo')||0;X.i=0;rRd(s,l);const g=$('rdGo');g&&g.click()};$('rdBack').onclick=()=>{X.ph='read';rRd(s,l)};return}
  const q=Q[X.i];
  B.innerHTML=`<div class="q pk">${pBar(X.i,Q.length)}<p class="sub">Câu hỏi ${X.i+1}/${Q.length}</p>
  <div class="hz" style="font-size:28px;margin:6px 0">${esc(q.h)}</div><p class="sub" style="margin:0">${esc(q.p)}</p><p class="sub" style="margin:2px 0 8px">${esc(q.v)}</p>
  <div class="opts">${q.opts.map((o,j)=>`<button class="btn" data-ro="${j}" style="font-size:20px"><span class="hz">${esc(o.t)}</span></button>`).join('')}</div>
  <div class="fb" id="rdFb"></div><div class="row" style="justify-content:center"><button class="btn pri" id="rdNx" hidden>${X.i<Q.length-1?'Câu tiếp →':'Xem kết quả'}</button></div>
  <details style="margin-top:14px;text-align:left"><summary style="cursor:pointer">Xem lại bài đọc</summary><div class="panel" style="margin-top:8px">${text(false,false)}</div></details></div>`;
  B.querySelectorAll('[data-ro]').forEach(b=>b.onclick=()=>{if(X.ans)return;X.ans=true;const o=q.opts[+b.dataset.ro];if(o.ok)X.ok++;track(!!o.ok);
    B.querySelectorAll('[data-ro]').forEach(x=>{if(q.opts[+x.dataset.ro].ok)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
    const fb=$('rdFb'),a=q.opts.find(x=>x.ok);fb.style.color=o.ok?'var(--ok)':'var(--bad)';fb.innerHTML=o.ok?'Đúng!':`Chưa đúng. Đáp án: <span class="hz">${esc(a.t)}</span>`;$('rdNx').hidden=false});
  $('rdNx').onclick=()=>{X.i++;X.ans=false;rRd(s,l)}}
async function rdAll(s,l){if(X.pl){X.pl=false;stopSay();rRd(s,l);return}
  X.pl=true;const tok=LTOK,R=X.rd;rRd(s,l);
  for(let i=0;i<R.t.length;i++){if(!X.pl||tok!==LTOK||X.rd!==R)return;
    B.querySelectorAll('.rdl').forEach(r=>r.style.background=+r.dataset.i===i?'color-mix(in srgb,var(--blue) 12%,transparent)':'');
    await Promise.resolve(say(R.t[i].h)).catch(()=>{});await wait(350)}
  if(tok===LTOK&&X.rd===R){X.pl=false;rRd(s,l)}}
B.onclick=e=>{
  const l=LB[LS.id],s=l&&l.steps[LS.i];
  const rw=e.target.closest('[data-rw]');if(rw&&X.dict&&X.ph==='read'){const w=rw.dataset.rw,d=X.dict[w];say(w);B.querySelectorAll('.rw.on').forEach(x=>x.classList.remove('on'));rw.classList.add('on');micTip(`${w}  ·  ${d.p}  ·  ${d.v}`);return}
  const sy=e.target.closest('[data-say]');if(sy){say(sy.dataset.say);return}
  const sl=e.target.closest('[data-slow]');if(sl){say(sl.dataset.slow,.7);return}
  const pk=e.target.closest('[data-pk]');if(pk){pickAnswer(pk.dataset.pk);return}
  const wq=e.target.closest('[data-wq]');if(wq){if(X.ans)return;X.ans=true;const q=X.q[X.i],ok=wq.dataset.wq===q.h;if(ok)X.ok++;else track(false);
    for(const b of B.querySelectorAll('[data-wq]')){if(b.dataset.wq===q.h)b.classList.add('right');else if(b===wq)b.classList.add('wrong')}
    $('wqFb').style.color=ok?'var(--ok)':'var(--bad)';$('wqFb').textContent=`${q.h} · ${q.p} · ${q.v} (${q.hv})`;say(q.h);B.querySelector('[data-act=wqNext]').hidden=false;return}
  const mic=e.target.closest('[data-mic]');if(mic){lineMic(mic,+mic.dataset.mic,s);return}
  const rc=e.target.closest('[data-rec]');if(rc){const it=s.items[+rc.dataset.rec],res=rc.closest('.ln').querySelector('.lres');recRun(rc,res,it.h,ok=>{track(ok);res.innerHTML=ok?'<b style="color:var(--ok)">Tốt!</b>':'Nghe chậm rồi thử lại nhé.';if(!ok)say(it.h,.7)});return}
  const ds=e.target.closest('[data-dsay]');if(ds){say(X.log[+ds.dataset.dsay].h);return}
  const dop=e.target.closest('[data-dopen]');if(dop){X.log[+dop.dataset.dopen].open=true;dRender();return}
  const a=e.target.closest('[data-act]');if(!a)return;
  switch(a.dataset.act){
    case'next':goNext();break;
    case'learnDone':markStep(LS.id,LS.i);goNext();break;
    case'pkStart':X.started=true;rPick(s);say(X.items[0].h);break;
    case'pkPlay':say(X.items[X.i].h);break;
    case'pkNext':X.i++;X.ans=false;rPick(s);if(X.i<X.items.length)say(X.items[X.i].h);break;
    case'pkAgain':X={};rPick(s);break;
    case'wQuiz':X={mode:'quiz',q:shuffle(s.items.slice()),i:0,ok:0,ans:false};rWords(s);say(X.q[0].h);break;
    case'wqNext':X.i++;X.ans=false;rWords(s);if(X.i<X.q.length)say(X.q[X.i].h);break;
    case'wList':X={};rWords(s);break;
    case'shadow':shadowAll(s);break;
    case'dStart':$('dDock').classList.remove('idle');dNext();break;
    case'dAgain':{const t=X.turns&&X.turns[X.i];if(t)say(t.h);break}
    case'dHint':{dHint();const t=X.turns[X.i];if(t)say(t.a.h);break}
    case'dSelf':dAnswer(null,X.tStart?Date.now()-X.tStart:null);break;
    case'dMic':dMic(a);break;
    case'dRestart':cleanup();rDialog(s);break;
    case'claudeGo':{markStep(LS.id,LS.i);const key='L'+l.id;SCN[key]=l.scene;cleanup();if(!C.active){C.sc=key}setTab('speak');const b=document.querySelector('.seg button[data-m=c]');b&&b.click();break}
    case'claudeSkip':markStep(LS.id,LS.i);goNext();break;
  }
};


/* Level picker */
function fillLv(){$('lvSel').innerHTML=STAGES.filter(x=>x.k!=='p').map(x=>{const n=W.filter(w=>w.lv===x.k).length;return`<option value="${x.k}">${x.n}${n?'':' ·'}</option>`}).join('');$('lvSel').value=LV}
function setLevel(v){if(!STAGES.some(x=>x.k===v&&x.k!=='p'))return;LV=v;try{scnList()}catch(e){}fillLv();renderProg();if(!AW().length){if(S.tab!=='home'&&S.tab!=='lesson')setTab(S.tab);return}try{localStorage.setItem('hsk-level',v)}catch(e){}S.pos=0;renderProg();renderCard();newQ();newT();renderList();if(typeof sFill==='function'){sOrder={};sIdx=0;sFill()}if(S.tab!=='home'&&S.tab!=='lesson')setTab(S.tab)}
$('lvSel').onchange=e=>setLevel(e.target.value);
$('lvBack1').onclick=()=>setLevel('1');$('lvRoad').onclick=()=>setTab('home');
fillLv();


/* Writing practice (stroke order via Hanzi Writer, loaded on demand) */
const WO={mode:'trace'};try{Object.assign(WO,JSON.parse(localStorage.getItem('write-opt')||'{}'))}catch(e){}
let WR={};try{WR=JSON.parse(localStorage.getItem('write-v1')||'{}')}catch(e){}
const saveW=()=>{try{localStorage.setItem('write-opt',JSON.stringify(WO));localStorage.setItem('write-v1',JSON.stringify(WR))}catch(e){}};
const WS={lv:null,list:[],idx:0,ci:0,mist:0,writer:null,tok:0,shuf:false,done:[]};
const STRK={};let hwP=null;
function hwLoad(){if(window.HanziWriter)return Promise.resolve();if(!hwP)hwP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/hanzi-writer.min.js';s.onload=ok;s.onerror=()=>{hwP=null;no(new Error('lib'))};document.head.appendChild(s)});return hwP}
function strokesFor(lv){if(window['STROKES'+lv])return Promise.resolve(window['STROKES'+lv]);if(!STRK[lv])STRK[lv]=fetch(`data/hsk${lv}-strokes.json`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{delete STRK[lv];throw e});return STRK[lv]}
const hanChars=s=>[...s].filter(c=>/\p{Script=Han}/u.test(c));
const REQ=()=>{const s=(HSK.L[LV]||{}).write;if(!s)return[];return s.trim().split('\n').map(l=>{const[h,p,m]=l.split('|');const o=W.find(w=>w.h===h);if(o)return o;const c=W.find(w=>w.lv===LV&&w.h.includes(h));return{h,p,m,i:c?c.i:null}})};
const reqDone=()=>REQ().filter(w=>(WR[w.h]||0)>=2||WR['#'+w.h]).length;
function wFill(){const sel=$('wLes');const cur=sel.value;lesFill(sel,`Tất cả ${AW().length} từ ${STAGES.find(x=>x.k===LV).n}`,true);if(sel.options[0].value==='learned')sel.options[0].textContent=`Các bài đã mở (${PL().filter(l=>!l.final&&unlocked(l)).length})`;
  const r=REQ();if(r.length){sel.insertAdjacentHTML('afterbegin',`<option value="req">★ ${r.length} chữ phải viết tay (đã thuộc ${reqDone()})</option>`);if(cur==='req')sel.value='req'}}
function wBuild(data){const v=$('wLes').value;let ws=v==='req'?REQ():wordsOf(v);
  ws=ws.filter(w=>{const cs=hanChars(w.h);return cs.length&&cs.length<=6&&cs.every(c=>data[c])});
  if(WS.shuf)ws=shuffle(ws.slice());
  WS.list=ws;WS.idx=Math.min(WS.idx,Math.max(0,ws.length-1))}
function padSize(){const box=$('write');const w=Math.min(box.clientWidth||360,innerWidth-32);const h=innerHeight-260;return Math.max(240,Math.min(460,w,Math.max(h,300)))}
async function wOpen(){
  if(!AW().length)return;wFill();
  $('wStat').className='wstat';$('wStat').textContent='Đang tải dữ liệu nét chữ…';
  let data;try{await hwLoad();data=await strokesFor(LV)}catch(e){$('wStat').textContent='Chưa tải được dữ liệu nét chữ. Kiểm tra mạng rồi mở lại tab này.';return}
  WS.data=data;if(WS.lv!==LV){WS.lv=LV;WS.idx=0}wBuild(data);wShow()}
function wStop(){WS.tok++;if(typeof dwStop==='function')dwStop();try{WS.writer&&WS.writer.cancelQuiz()}catch(e){}if(typeof shStop==='function')shStop()}
const wCnt=()=>$('wLes').value==='req'?`Chữ ${WS.idx+1}/${WS.list.length} · đã tự viết thuộc ${reqDone()}/${WS.list.length} chữ`:`Từ ${WS.idx+1}/${WS.list.length} · đã viết được ${WS.list.filter(x=>WR[x.h]).length} từ`;
function wWord(){return WS.list[WS.idx]}
function wShow(){
  wStop();const w=wWord();
  for(const b of $('wMode').querySelectorAll('button'))b.classList.toggle('on',b.dataset.m===WO.mode);
  const sh=WO.mode==='sheet',dm=WO.mode==='dict'||WO.mode==='err';$('wSheet').hidden=!sh;$('wDict').hidden=!dm;document.querySelector('#write .wgrid').hidden=sh||dm;if(sh){shShow();return}if(dm){wdShow();return}
  if(!w){$('wChars').innerHTML='';$('wPy').textContent='';$('wVi').textContent='Chưa có từ để luyện viết.';$('wPad').innerHTML='';return}
  WS.ci=0;WS.mist=0;WS.done=[];
  $('wPy').textContent=w.p;$('wVi').textContent=w.m;
  const n=WS.list.filter(x=>WR[x.h]).length;
  $('wCount').textContent=wCnt();
  $('wTip').textContent={see:'Xem kỹ thứ tự nét: ngang trước sổ sau, trên trước dưới, trái trước phải. Xem xong chuyển sang "Tô theo".',trace:'Tô theo nét mờ bằng ngón tay hoặc Apple Pencil. Viết sai thứ tự nét sẽ không được tính.',self:'Không có nét mờ. Sai 3 lần ở một nét thì hiện gợi ý.'}[WO.mode];
  $('wHint').hidden=WO.mode==='see';$('wAgain').textContent=WO.mode==='see'?'Xem lại':'Viết lại';
  wChar();
}
function wChips(){const cs=hanChars(wWord().h);$('wChars').innerHTML=cs.map((c,i)=>{const ok=i<WS.ci||WS.done[i];return`<span class="${ok?'ok':''} ${i===WS.ci?'on':''}">${WO.mode==='self'&&!ok?'？':c}</span>`}).join('')}
function wChar(){
  const tok=++WS.tok;const w=wWord(),cs=hanChars(w.h),c=cs[WS.ci];wChips();
  const sz=padSize();$('wPadWrap').style.setProperty('--pad',sz+'px');$('wPad').innerHTML='';
  const css=getComputedStyle(document.body);
  const ink=css.color||'#0f1a33';
  const wr=HanziWriter.create('wPad',c,{width:sz,height:sz,padding:Math.round(sz*.06),showCharacter:false,showOutline:WO.mode!=='self',
    strokeColor:ink,outlineColor:'rgba(120,140,180,.28)',drawingColor:'#1f5be0',drawingWidth:Math.max(14,sz/22),highlightColor:'#3d8bff',radicalColor:null,
    strokeAnimationSpeed:1,delayBetweenStrokes:250,charDataLoader:(ch,ok)=>ok(WS.data[ch])});
  WS.writer=wr;const st=$('wStat');st.className='wstat';
  const nS=WS.data[c].strokes.length,m0=WS.mist;
  if(WO.mode==='see'){st.textContent=`Chữ ${c} có ${nS} nét`;wr.showCharacter?.();
    const run=()=>{if(tok!==WS.tok)return;wr.animateCharacter({onComplete:()=>{if(tok!==WS.tok)return;if(WS.ci<cs.length-1)setTimeout(()=>{if(tok!==WS.tok)return;WS.done[WS.ci]=true;WS.ci++;wChar()},700);else{st.className='wstat good';st.textContent='Xem xong. Bấm "Tô theo" để tự tay viết.'}}})};
    if(WS.ci===0)say(w.h);run();return}
  st.textContent=`Chữ ${WS.ci+1}/${cs.length} · ${nS} nét`;
  if(WS.ci===0)say(w.h);
  wr.quiz({showHintAfterMisses:WO.mode==='self'?3:2,leniency:1.1,highlightOnComplete:true,
    onMistake:d=>{if(tok!==WS.tok)return;WS.mist++;st.className='wstat bad';st.textContent=`Nét ${d.strokeNum+1}/${nS}: chưa đúng, thử lại`},
    onCorrectStroke:d=>{if(tok!==WS.tok)return;st.className='wstat';st.textContent=`Nét ${d.strokeNum+2>nS?nS:d.strokeNum+2}/${nS}`},
    onComplete:()=>{if(tok!==WS.tok)return;WS.done[WS.ci]=true;if(WO.mode==='self')weRec(c,WS.mist-m0<3);
      if(WS.ci<cs.length-1){st.className='wstat good';st.textContent='Đúng rồi! Sang chữ tiếp…';setTimeout(()=>{if(tok!==WS.tok)return;WS.ci++;wChar()},800);return}
      wChips();const m=WS.mist,good=m<=cs.length;
      WR[w.h]=Math.max(WR[w.h]||0,WO.mode==='self'?2:1);saveW();track(good,w.i);
      st.className='wstat '+(good?'good':'bad');
      st.textContent=(m===0?'Hoàn hảo, không sai nét nào!':`Xong, sai ${m} nét.`)+(WO.mode==='trace'&&good?' Thử "Tự viết" nhé.':'');
      $('wCount').textContent=wCnt();
      say(w.h)}});
}
$('wMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;WO.mode=b.dataset.m;saveW();wShow()};
$('wLes').onchange=()=>{WS.idx=0;if(WS.data){wBuild(WS.data);wShow()}};
$('wNext').onclick=()=>{if(!WS.list.length)return;WS.idx=(WS.idx+1)%WS.list.length;wShow()};
$('wPrev').onclick=()=>{if(!WS.list.length)return;WS.idx=(WS.idx-1+WS.list.length)%WS.list.length;wShow()};
$('wShuf').onclick=()=>{WS.shuf=!WS.shuf;$('wShuf').classList.toggle('on',WS.shuf);$('wShuf').textContent=WS.shuf?'Theo thứ tự bài':'Trộn thứ tự';WS.idx=0;if(WS.data){wBuild(WS.data);wShow()}};
$('wSay').onclick=()=>{const w=wWord();if(w)say(w.h)};
$('wAgain').onclick=()=>{if(wWord())wShow()};
$('wHint').onclick=()=>{const w=wWord();if(!w||!WS.writer)return;const c=hanChars(w.h)[WS.ci];WS.writer.showOutline();if(WO.mode==='self')$('wStat').textContent=`Đã hiện nét mờ cho chữ ${c}`};
$('wAnim').onclick=()=>{const w=wWord();if(!w||!WS.writer)return;const tok=WS.tok;const c=hanChars(w.h)[WS.ci];
  const prev=WO.mode;WS.writer.cancelQuiz();WS.writer.animateCharacter({onComplete:()=>{if(tok!==WS.tok)return;setTimeout(()=>{if(tok===WS.tok&&prev!=='see')wChar()},600)}})};
let wRz,wLastW=innerWidth;addEventListener('resize',()=>{if(S.tab!=='write'||!WS.data)return;if(Math.abs(innerWidth-wLastW)<40)return;wLastW=innerWidth;clearTimeout(wRz);wRz=setTimeout(()=>{if(WO.mode==='sheet')shShow();else wChar()},250)});


/* Practice sheet: one character per page, many boxes */
const SH={chars:[],idx:0,cells:[],act:-1,tok:0,stats:[]};
function shChars(){const seen=new Map();for(const w of WS.list)for(const c of hanChars(w.h))if(!seen.has(c))seen.set(c,w);return[...seen].map(([c,w])=>({c,w}))}
function shStop(){SH.tok++;for(const x of SH.cells)try{x.wr&&x.wr.cancelQuiz()}catch(e){}}
function shLayout(n){const box=$('wSheet');const W=Math.max(280,box.clientWidth||600),gap=W<500?8:10;
  let cols=Math.max(2,Math.floor((W+gap)/(150+gap)));cols=Math.min(cols,8);const cell=Math.min(180,Math.floor((W-gap*(cols-1))/cols));
  const g=$('shGrid');g.style.setProperty('--cols',cols);g.style.setProperty('--cell',cell+'px');g.style.setProperty('--gap',gap+'px');return cell}
function shShow(){
  shStop();
  if(!WS.data){return}
  SH.chars=shChars();if(!SH.chars.length){$('shGrid').innerHTML='';$('shStat').textContent='Chưa có chữ để luyện.';return}
  if(WO.shKey!==LV+'|'+$('wLes').value){WO.shKey=LV+'|'+$('wLes').value;WO.shIdx=0}
  SH.idx=Math.min(WO.shIdx||0,SH.chars.length-1);
  const n=+(WO.shN||12);$('shN').value=String(n);
  const {c,w}=SH.chars[SH.idx];
  $('shChar').textContent=c;$('shPy').textContent=w.p;$('shWord').textContent=`trong từ ${w.h} · ${w.m}`;
  $('shCount').textContent=`Trang ${SH.idx+1}/${SH.chars.length}`;
  const cell=shLayout(n),nT=n<=12?3:n<=24?5:6;
  const kinds=['demo',...Array(nT).fill('trace'),...Array(n-1-nT).fill('self')];
  const lab={demo:'Mẫu',trace:'Tô',self:'Viết'};
  $('shGrid').innerHTML=kinds.map((k,i)=>`<div class="scell ${k==='demo'?'demo':''}" data-i="${i}"><svg class="tzg" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0v100M0 50h100M0 0l100 100M100 0L0 100"/></svg><i>${lab[k]}</i><div id="shc${i}"></div><b class="m"></b></div>`).join('');
  const ink=getComputedStyle(document.body).color||'#0f1a33';const tok=SH.tok;
  SH.cells=kinds.map((k,i)=>{const wr=HanziWriter.create('shc'+i,c,{width:cell,height:cell,padding:Math.round(cell*.08),showCharacter:k==='demo',showOutline:k==='trace',
    strokeColor:ink,outlineColor:'rgba(120,140,180,.3)',drawingColor:'#1f5be0',drawingWidth:Math.max(8,cell/16),highlightColor:'#3d8bff',
    strokeAnimationSpeed:1.2,delayBetweenStrokes:200,charDataLoader:(ch,ok)=>ok(WS.data[ch])});return{k,wr,done:false,m:0}});
  $('shStat').className='wstat';$('shStat').textContent=`Chữ ${c} có ${WS.data[c].strokes.length} nét. Xem ô Mẫu rồi viết lần lượt từng ô.`;
  say(w.h);
  shActivate(1);setTimeout(()=>{if(tok===SH.tok)SH.cells[0].wr.animateCharacter()},300);
}
function shActivate(i){
  const tok=SH.tok;
  if(SH.act>=0&&SH.cells[SH.act]&&SH.act!==i){try{SH.cells[SH.act].wr.cancelQuiz()}catch(e){}}
  SH.act=i;document.querySelectorAll('.scell').forEach((e,j)=>e.classList.toggle('on',j===i));
  const x=SH.cells[i];if(!x)return;const el=document.querySelector(`.scell[data-i="${i}"]`);
  if(x.done){x.wr.hideCharacter();x.done=false;x.m=0;el.classList.remove('ok','meh');el.querySelector('.m').textContent=''}
  x.m=0;
  x.wr.quiz({showHintAfterMisses:x.k==='trace'?2:3,leniency:1.15,highlightOnComplete:false,
    onMistake:()=>{if(tok!==SH.tok)return;x.m++},
    onComplete:()=>{if(tok!==SH.tok)return;SH.t=Date.now();x.done=true;el.classList.remove('on');el.classList.add(x.m===0?'ok':'meh');el.querySelector('.m').textContent=x.m?`sai ${x.m}`:'✓';
      const wr=SH.cells.filter(y=>y.k!=='demo'),d=wr.filter(y=>y.done).length;
      const nx=SH.cells.findIndex((y,j)=>j>i&&y.k!=='demo'&&!y.done);
      if(nx>=0){$('shStat').className='wstat';$('shStat').textContent=`Đã viết ${d}/${wr.length} ô`;shActivate(nx);return}
      const left=SH.cells.findIndex(y=>y.k!=='demo'&&!y.done);
      if(left>=0){shActivate(left);return}
      const tm=wr.reduce((a,y)=>a+y.m,0),selfM=wr.filter(y=>y.k==='self').reduce((a,y)=>a+y.m,0);
      const {c,w}=SH.chars[SH.idx];WR['#'+c]=1;saveW();track(selfM<=2,w.i);
      $('shStat').className='wstat '+(selfM<=2?'good':'bad');
      $('shStat').textContent=`Xong trang chữ ${c}: ${wr.length} ô, sai tổng ${tm} nét.`+(selfM<=2?' Nhớ rồi đó! Bấm "Trang tiếp".':' Nên viết lại trang này một lần nữa.');
      SH.act=-1;}});
}
$('shGrid').onclick=e=>{const el=e.target.closest('.scell');if(!el)return;const i=+el.dataset.i;const x=SH.cells[i];if(!x)return;
  if(x.k==='demo'){const tok=SH.tok;x.wr.animateCharacter();return}
  if(i!==SH.act&&Date.now()-(SH.t||0)>800)shActivate(i)};
$('shNext').onclick=()=>{if(!SH.chars.length)return;WO.shIdx=(SH.idx+1)%SH.chars.length;saveW();shShow();$('wSheet').scrollIntoView({block:'start'})};
$('shPrev').onclick=()=>{if(!SH.chars.length)return;WO.shIdx=(SH.idx-1+SH.chars.length)%SH.chars.length;saveW();shShow()};
$('shN').onchange=e=>{WO.shN=+e.target.value;saveW();shShow()};
$('shSay').onclick=()=>{const x=SH.chars[SH.idx];if(x)say(x.w.h)};


/* Listening & reading (built from each lesson's sentences, dialogs and words) */
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const LRO={ln:'m',rd:'c'};try{Object.assign(LRO,JSON.parse(localStorage.getItem('lr-opt')||'{}'))}catch(e){}
const saveLR=()=>{try{localStorage.setItem('lr-opt',JSON.stringify(LRO))}catch(e){}};
function lesFill(sel,allLabel,every){const cur=sel.value||'learned';const ls=every?PL().filter(l=>!l.final):PL().filter(unlocked);
  sel.innerHTML=`<option value="learned">Các bài đã mở (${ls.length})</option>`+ls.map(l=>`<option value="${l.id}">${esc(l.title)}</option>`).join('')+(allLabel?`<option value="all">${allLabel}</option>`:'');
  sel.value=[...sel.options].some(o=>o.value===cur)?cur:'learned'}
const lesOf=v=>v==='all'?PL():v==='learned'?(PL().filter(unlocked).length?PL().filter(unlocked):PL().slice(0,1)):PL().filter(l=>l.id===v);
function sentsOf(v){const m=new Map();for(const l of (v[0]==='x'?[LB[v.slice(1)]]:lesOf(v)))for(const st of l.steps){
  if(st.t==='lines')st.items.forEach(x=>m.set(x.h,{h:x.h,p:x.p,v:x.v}));
  if(st.t==='dialog')st.turns.forEach(x=>{m.set(x.h,{h:x.h,p:x.p,v:x.v});if(x.a)m.set(x.a.h,{h:x.a.h,p:x.a.p,v:x.a.v})})}
  return[...m.values()].filter(x=>x.h&&x.v)}
function wordsOf(v){if(v==='all')return AW();if(v==='learned'){const ls=lesOf(v);const hs=new Set();ls.forEach(l=>l.steps.filter(x=>x.t==='words').forEach(x=>x.items.forEach(w=>hs.add(w.h))));const r=W.filter(w=>hs.has(w.h));return r.length>=4?r:AW()}const hs=new Set();for(const l of lesOf(v))l.steps.filter(x=>x.t==='words').forEach(x=>x.items.forEach(w=>hs.add(w.h)));const r=W.filter(w=>hs.has(w.h));return r.length>=4?r:AW()}
const PUN=/[\s，。！？、,.!?：:；;“”"'（）()…—~～]/;
function segment(s){const dict=new Set(W.map(w=>w.h).filter(h=>!/[\s，。]/.test(h)));const out=[];let i=0;const cs=[...s];
  while(i<cs.length){if(PUN.test(cs[i])){i++;continue}let k=Math.min(4,cs.length-i);for(;k>1;k--){const t=cs.slice(i,i+k).join('');if(dict.has(t))break}out.push(cs.slice(i,i+k).join(''));i+=k}return out}
const pick=(a,n,not)=>shuffle(a.filter(x=>!not||!not(x))).slice(0,n);
const sc={gr:{ok:0,bad:0},ln:{ok:0,bad:0},rd:{ok:0,bad:0},ck:{ok:0,bad:0},rv:{ok:0,bad:0}};
function scoreRow(k){return`<div class="score"><span>Đúng <b>${sc[k].ok}</b></span><span>Sai <b>${sc[k].bad}</b></span></div>`}
/* generic multiple choice */
function mcq(box,k,o){
  box.innerHTML=`${o.top}<div class="opts2">${o.opts.map((x,i)=>`<button class="${o.hz?'hzo':''}" data-i="${i}">${esc(x.t)}${x.s?`<small>${esc(x.s)}</small>`:''}</button>`).join('')}</div><div id="${k}Rev"></div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn pri" data-mn="1" hidden>${o.nextT||'Câu tiếp →'}</button></div>${o.noScore?'<div class="score"></div>':scoreRow(k)}`;
  let done=false;
  box.querySelector('.opts2').onclick=e=>{const b=e.target.closest('button');if(!b||done)return;done=true;const x=o.opts[+b.dataset.i];
    box.querySelectorAll('.opts2 button').forEach((y,i)=>{if(o.opts[i].ok)y.classList.add('right')});if(!x.ok)b.classList.add('wrong');
    if(x.ok)sc[k].ok++;else sc[k].bad++;track(x.ok,o.wi);
    $(k+'Rev').innerHTML=o.rev();box.querySelector('[data-mn]').hidden=false;if(!o.noScore)box.querySelector('.score').outerHTML=scoreRow(k);o.after&&o.after(x.ok)};
  box.querySelector('[data-mn]').onclick=o.next;
}
const revS=s=>`<div class="reveal"><div class="hz">${esc(s.h)}</div><b>${esc(s.p)}</b><span>${esc(s.v)}</span></div>`;
/* Listening */
function lnOpen(){lesFill($('lnLes'));for(const b of $('lnMode').querySelectorAll('button'))b.classList.toggle('on',b.dataset.m===LRO.ln);lnNext()}
function lnNext(){const box=$('lnBox'),v=$('lnLes').value,m=LRO.ln;const S2=sentsOf(v);
  const top=(t,extra='')=>`<p class="sub">${t}</p><button class="bigplay" data-act="play" aria-label="Nghe">${PLAY}</button><div class="ctl"><button class="btn" data-act="play">Nghe lại</button><button class="btn" data-act="slow">Nghe chậm</button></div>${extra}`;
  let item,opts,hz=false,wi;
  if(m==='w'){const ws=wordsOf(v);const w=ws[rnd(ws.length)];item={h:w.h,p:w.p,v:w.m};wi=w.i;hz=true;
    opts=shuffle([{t:w.h,ok:true},...pick(AW(),3,x=>x.h===w.h).map(x=>({t:x.h}))]);
    mcq(box,'ln',{top:top('Nghe và chọn từ đúng'),opts,hz,wi,rev:()=>revS(item),next:lnNext})}
  else if(m==='f'){let s,seg,bi,tries=0;
    do{s=S2[rnd(S2.length)];seg=segment(s.h);const can=seg.map((t,i)=>i).filter(i=>W.some(w=>w.h===seg[i]&&w.lv===LV));bi=can.length?can[rnd(can.length)]:-1;tries++}while(bi<0&&tries<30);
    if(bi<0){box.innerHTML='<p>Chưa đủ câu để luyện.</p>';return}
    const ans=seg[bi];const same=AW().filter(w=>w.h!==ans&&[...w.h].length===[...ans].length);const pool=same.length>=3?same:AW().filter(w=>w.h!==ans);
    let k=0;const shown=s.h.replace(/./gu,ch=>ch);const blank=(()=>{let out='',idx=0;for(const t of seg){out+=idx===bi?'<u>？</u>':esc(t);idx++}return out})();
    item=s;opts=shuffle([{t:ans,ok:true},...pick(pool,3).map(x=>({t:x.h}))]);
    mcq(box,'ln',{top:top('Nghe câu, chọn từ còn thiếu',`<div class="sent">${blank}</div>`),opts,hz:true,rev:()=>revS(item),next:lnNext})}
  else if(m==='r'){const q=qReply(lesOf(v));if(!q){box.innerHTML='<p>Chưa có hội thoại.</p>';return}item=q.item;
    mcq(box,'ln',{top:top('Nghe câu A nói, chọn câu B đáp phù hợp'),opts:q.opts,rev:()=>revS(item)+revS(q.ans),next:lnNext})}
  else{const s=S2[rnd(S2.length)];item=s;opts=shuffle([{t:s.v,ok:true},...pick(S2,3,x=>x.h===s.h||x.v===s.v).map(x=>({t:x.v}))]);
    mcq(box,'ln',{top:top('Nghe câu và chọn nghĩa đúng (chưa nhìn chữ)'),opts,rev:()=>revS(item),next:lnNext})}
  box.querySelectorAll('[data-act=play]').forEach(b=>b.onclick=()=>say(item.h));box.querySelector('[data-act=slow]').onclick=()=>say(item.h,.7);
  setTimeout(()=>{if(S.tab==='listen')say(item.h)},250);
}
$('lnMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;LRO.ln=b.dataset.m;saveLR();lnOpen()};
$('lnLes').onchange=lnNext;
/* Reading */
let RD={};
function rdOpen(){lesFill($('rdLes'));for(const b of $('rdMode').querySelectorAll('button'))b.classList.toggle('on',b.dataset.m===LRO.rd);rdNext()}
function rdNext(){const box=$('rdBox'),v=$('rdLes').value,m=LRO.rd;const S2=sentsOf(v);
  if(m==='c'){box.className='q mcq';const s=S2[rnd(S2.length)];
    const opts=shuffle([{t:s.v,ok:true},...pick(S2,3,x=>x.h===s.h||x.v===s.v).map(x=>({t:x.v}))]);
    mcq(box,'rd',{top:`<p class="sub">Đọc câu và chọn nghĩa đúng</p><div class="sent">${esc(s.h)}</div><div class="pyl" id="rdPy"></div><div class="ctl"><button class="btn" data-act="py">Hiện pinyin</button><button class="btn" data-act="play">Nghe</button></div>`,opts,rev:()=>revS(s),next:rdNext});
    box.querySelector('[data-act=py]').onclick=()=>{$('rdPy').textContent=s.p};box.querySelector('[data-act=play]').onclick=()=>say(s.h);return}
  if(m==='o'){box.className='q mcq';let s,seg,t=0;do{s=S2[rnd(S2.length)];seg=segment(s.h);t++}while((seg.length<3||seg.length>9)&&t<40);
    const order=shuffle(seg.map((x,i)=>i));let built=[];
    const draw=(state)=>{box.innerHTML=`<p class="sub">Sắp xếp các từ thành câu có nghĩa:</p><p style="font-size:20px;font-weight:600">${esc(s.v)}</p>
      <div class="ordz ${state||''}">${built.map((i,k)=>`<button class="chipw" data-k="${k}">${esc(seg[i])}</button>`).join('')||'<span class="sub">Chạm từ bên dưới theo đúng thứ tự</span>'}</div>
      <div class="chips">${order.map(i=>`<button class="chipw ${built.includes(i)?'used':''}" data-i="${i}">${esc(seg[i])}</button>`).join('')}</div>
      <div id="rdRev"></div><div class="row" style="justify-content:center;margin-top:14px">${state?`<button class="btn" data-act="play">Nghe câu</button><button class="btn pri" data-act="next">Câu tiếp →</button>`:`<button class="btn" data-act="clr">Xoá</button><button class="btn pri" data-act="chk" ${built.length===seg.length?'':'disabled'}>Kiểm tra</button>`}</div>${scoreRow('rd')}`;
      if(state)$('rdRev').innerHTML=revS(s)};
    draw();
    box.onclick=e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.i!=null&&!b.closest('.ordz')){built.push(+b.dataset.i);draw()}
      else if(b.dataset.k!=null){built.splice(+b.dataset.k,1);draw()}
      else if(b.dataset.act==='clr'){built=[];draw()}
      else if(b.dataset.act==='chk'){const ok=built.map(i=>seg[i]).join('')===seg.join('');if(ok)sc.rd.ok++;else sc.rd.bad++;track(ok);draw(ok?'ok':'bad');say(s.h)}
      else if(b.dataset.act==='play')say(s.h);
      else if(b.dataset.act==='next'){box.onclick=null;rdNext()}};
    return}
  // dialogue reading
  box.className='';box.onclick=null;const ds=[];for(const l of lesOf(v))for(const st of l.steps)if(st.t==='dialog')ds.push({l,st});
  if(!ds.length){box.innerHTML='<p class="note">Chưa có hội thoại.</p>';return}
  RD.i=RD.i!=null&&RD.i<ds.length?RD.i:0;const {l,st}=ds[RD.i];const lines=[];st.turns.forEach(x=>{lines.push({...x,w:'A'});if(x.a)lines.push({...x.a,w:'B'})});
  box.innerHTML=`<div class="dhead"><div><b>${esc(l.title)}</b><div class="note">Đọc to từng câu. Chạm vào câu để xem pinyin, nghĩa và nghe.</div></div><div class="row"><button class="btn" data-act="all">Hiện hết pinyin</button><button class="btn" data-act="playall">Nghe cả bài</button>${ds.length>1?`<button class="btn pri" data-act="nextd">Bài khác →</button>`:''}</div></div>
   <div class="dlgr" id="dlgr">${lines.map((x,i)=>`<div class="dl ${x.w==='B'?'b':''}"><span class="who">${x.w}</span><button class="bub" data-i="${i}"><div class="hz">${esc(x.h)}</div><div class="py">${esc(x.p)}</div><div class="vi">${esc(x.v)}</div></button></div>`).join('')}</div>`;
  let tok=++RD.tok||(RD.tok=1);
  box.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.classList.contains('bub')){b.classList.toggle('open');say(lines[+b.dataset.i].h)}
    else if(b.dataset.act==='all'){$('dlgr').classList.toggle('allpy');b.textContent=$('dlgr').classList.contains('allpy')?'Ẩn pinyin':'Hiện hết pinyin'}
    else if(b.dataset.act==='nextd'){RD.i=(RD.i+1)%ds.length;rdNext()}
    else if(b.dataset.act==='playall'){const my=++RD.tok;const bs=box.querySelectorAll('.bub');for(let i=0;i<lines.length;i++){if(my!==RD.tok||S.tab!=='read')break;bs.forEach(x=>x.classList.remove('now'));bs[i].classList.add('now');bs[i].scrollIntoView({block:'nearest'});await say(lines[i].h);await new Promise(r=>setTimeout(r,350))}bs.forEach(x=>x.classList.remove('now'))}};
}
$('rdMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;LRO.rd=b.dataset.m;saveLR();RD.tok=(RD.tok||0)+1;rdOpen()};
$('rdLes').onchange=()=>{RD.i=0;rdNext()};


/* Mastery: lesson locks, end-of-lesson check, spaced review */
const passed=l=>stepDone(l.id,l.steps.length-1);
function unlocked(l){const P=LESSONS.filter(x=>!x.extra||x===l),i=P.indexOf(l);return i<=0||passed(P[i-1])||l.steps.some((_,k)=>stepDone(l.id,k))}
const pairsOf=ls=>{const r=[];for(const l of ls)for(const st of l.steps)if(st.t==='dialog')st.turns.forEach(t=>{if(t.a)r.push(t)});return r};
function qReply(ls){const P=pairsOf(ls);if(!P.length)return null;const t=P[rnd(P.length)];const all=pairsOf(PL()).map(x=>x.a).filter(a=>a.h!==t.a.h);
  const opts=shuffle([{t:t.a.h,s:t.a.p,ok:true},...pick(all,3).map(a=>({t:a.h,s:a.p}))]);return{item:{h:t.h,p:t.p,v:t.v},ans:t.a,opts}}
/* spaced repetition (Leitner boxes) */
const INT=[0,1,2,4,7,15,30,60];
let SR={};try{SR=JSON.parse(localStorage.getItem('srs-v1')||'{}')}catch(e){}
const saveSR=()=>{try{localStorage.setItem('srs-v1',JSON.stringify(SR))}catch(e){}};
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return dkey(d)};
function srSeed(l){for(const st of l.steps)if(st.t==='words')st.items.forEach(w=>{if(!SR[w.h])SR[w.h]={b:0,d:addDays(1)}});saveSR()}
function srAns(h,ok){const r=SR[h]||(SR[h]={b:0,d:today()});r.b=ok?Math.min(r.b+1,INT.length-1):0;r.d=addDays(ok?INT[r.b]:0);saveSR()}
const srDue=()=>Object.entries(SR).filter(([h,r])=>r.d<=today()).map(([h])=>W.find(w=>w.h===h)).filter(Boolean);
function renderRvCard(){const d=srDue(),n=Object.keys(SR).length;const el=$('rvCard');
  if(!n){el.className='panel rvcard zero';el.innerHTML=`<div><b>Ôn tập ngắt quãng</b><p>Học xong phần từ khoá của một bài, các từ sẽ được đưa vào lịch ôn: ôn sau 1, 2, 4, 7, 15, 30 ngày để nhớ lâu.</p></div>`;return}
  el.className='panel rvcard'+(d.length?'':' zero');
  el.innerHTML=d.length?`<div><b>Ôn tập hôm nay: ${d.length} từ</b><p>Ôn trước rồi mới học bài mới để chắc kiến thức cũ. Đang theo dõi ${n} từ.</p></div><button class="btn pri" id="rvGo">Ôn ngay</button>`:`<div><b>Hôm nay đã ôn xong ✓</b><p>Đang theo dõi ${n} từ. Ngày mai có ${Object.values(SR).filter(r=>r.d<=addDays(1)).length} từ đến hạn.</p></div>`;
  const b=$('rvGo');if(b)b.onclick=()=>{setTab('review');rvStart()}}
let RV={};
function rvStart(){const d=shuffle(srDue()).slice(0,15);RV={q:d,i:0,ok:0,n:d.length,again:new Set()};rvNext()}
function rvNext(){const box=$('rvBox');
  if(RV.i>=RV.q.length){box.innerHTML=`<p class="sub">Kết quả ôn tập</p><div class="pkbig" style="color:var(--ok)">${RV.ok}/${RV.n}</div><p>${RV.again.size?`Có ${RV.again.size} từ sai đã được ôn lại ngay và sẽ quay lại sớm.`:'Nhớ hết rồi! Các từ sẽ giãn lịch ôn ra xa hơn.'}</p><div class="row" style="justify-content:center"><button class="btn pri" id="rvHome">Về lộ trình</button>${srDue().length?'<button class="btn" id="rvMore">Ôn tiếp</button>':''}</div>`;
    $('rvHome').onclick=()=>setTab('home');const m=$('rvMore');if(m)m.onclick=rvStart;return}
  const w=RV.q[RV.i],t=['lw','rv','vm'][rnd(3)],item={h:w.h,p:w.p,v:w.m};const others=pick(AW().length>=4?AW():W,3,x=>x.h===w.h);
  const hd=`<div class="ckhead"><span>Ôn tập · <b>${RV.i+1}/${RV.q.length}</b></span><span>Hộp nhớ ${SR[w.h]?SR[w.h].b:0}/7</span></div>`;
  let o;
  if(t==='lw')o={top:hd+`<p class="sub">Nghe và chọn từ đúng</p><button class="bigplay" id="rvPlay">${PLAY}</button>`,opts:shuffle([{t:w.h,ok:true},...others.map(x=>({t:x.h}))]),hz:true};
  else if(t==='rv')o={top:hd+`<p class="sub">Từ này nghĩa là gì?</p><div class="sent">${esc(w.h)}</div>`,opts:shuffle([{t:w.m,ok:true},...others.map(x=>({t:x.m}))])};
  else o={top:hd+`<p class="sub">Chọn chữ Hán cho nghĩa:</p><div class="sent" style="font-family:inherit;font-weight:700">${esc(w.m)}</div>`,opts:shuffle([{t:w.h,ok:true},...others.map(x=>({t:x.h}))]),hz:true};
  mcq(box,'rv',{...o,wi:w.i,noScore:true,rev:()=>revS(item),after:ok=>{if(ok)RV.ok++;else if(!RV.again.has(w.h)){RV.again.add(w.h);RV.q.push(w)}say(w.h)},next:()=>{RV.i++;rvNext()}});
  const pl=$('rvPlay');if(pl){pl.onclick=()=>say(w.h);setTimeout(()=>say(w.h),200)}}
/* end-of-lesson check */
function ckBuild(l){
  const F=!!l.final,RG=l.range,mine=F?PL().filter(x=>!x.final).slice(...(RG||[0,99])):[l],Sall=sentsOf('all'),A=AW();
  const S1=F?(RG?[...new Map(mine.flatMap(x=>sentsOf('x'+x.id)).map(s=>[s.h,s])).values()]:Sall):sentsOf('x'+l.id);const K=F?(l.review?2:RG?1.8:2.5):1;
  const lw=[];if(F&&!RG)lw.push(...A);else mine.flatMap(m=>m.steps).filter(x=>x.t==='words').forEach(x=>x.items.forEach(w=>{const o=W.find(y=>y.h===w.h);if(o)lw.push(o)}));
  const prev=PL().filter(x=>x!==l&&passed(x)&&LESSONS.indexOf(x)<LESSONS.indexOf(l));
  const pw=[];prev.forEach(x=>x.steps.filter(s=>s.t==='words').forEach(s=>s.items.forEach(w=>{const o=W.find(y=>y.h===w.h);if(o)pw.push(o)})));
  const Q=[];const sk=(n,f)=>{n=Math.round(n*K);for(let i=0;i<n;i++){const q=f();if(q)Q.push(q)}};
  const usedS=new Set(),usedW=new Set();
  const takeS=()=>{const c=S1.filter(s=>!usedS.has(s.h));if(!c.length)return null;const s=c[rnd(c.length)];usedS.add(s.h);return s};
  const takeW=(src)=>{const c=src.filter(w=>!usedW.has(w.h));if(!c.length)return null;const w=c[rnd(c.length)];usedW.add(w.h);return w};
  const mS=s=>shuffle([{t:s.v,ok:true},...pick(Sall,3,x=>x.h===s.h||x.v===s.v).map(x=>({t:x.v}))]);
  sk(3,()=>{const s=takeS();return s&&{sk:'Nghe',kind:'lm',item:s,top:'Nghe câu và chọn nghĩa đúng',opts:mS(s),play:true}});
  sk(2,()=>{const w=takeW(lw);return w&&{sk:'Nghe',kind:'lw',wi:w.i,item:{h:w.h,p:w.p,v:w.m},top:'Nghe và chọn từ đúng',opts:shuffle([{t:w.h,ok:true},...pick(A,3,x=>x.h===w.h).map(x=>({t:x.h}))]),hz:true,play:true}});
  sk(2,()=>{const q=qReply(mine);return q&&{sk:'Nghe',kind:'lr',item:q.item,ans:q.ans,top:'Nghe câu A nói, chọn câu B đáp phù hợp',opts:q.opts,play:true}});
  sk(2,()=>{const s=takeS();return s&&{sk:'Đọc',kind:'rc',item:s,top:'Đọc câu và chọn nghĩa đúng',sent:s.h,opts:mS(s)}});
  sk(2,()=>{const w=takeW(lw);return w&&{sk:'Đọc',kind:'rv',wi:w.i,item:{h:w.h,p:w.p,v:w.m},top:'Từ này nghĩa là gì?',sent:w.h,opts:shuffle([{t:w.m,ok:true},...pick(A,3,x=>x.h===w.h).map(x=>({t:x.m}))])}});
  sk(1,()=>{let s,seg,t=0;do{s=S1[rnd(S1.length)];seg=s?segment(s.h):[];t++}while(s&&(seg.length<3||seg.length>8)&&t<30);return s&&seg.length>=3&&{sk:'Đọc',kind:'ro',item:s,seg}});
  const rq=REQ(),lh=new Set(lw.flatMap(w=>hanChars(w.h)));const wc=F&&!RG?rq:rq.filter(w=>lh.has(w.h));const usedC=new Set();
  sk(F?2.4:1,()=>{const c=wc.filter(w=>!usedC.has(w.h));if(!c.length)return null;const w=c[rnd(c.length)];usedC.add(w.h);return{sk:'Viết',kind:'wr',wi:w.i,item:{h:w.h,p:w.p,v:w.m}}});
  const gq=(F?mine:[l]).flatMap(x=>gramOfL(x)).flatMap(g=>g.q.map(q=>({g,q})));const usedG=new Set();
  sk(gq.length?(F?(l.review?4:2.4):2):0,()=>{const c=gq.filter(x=>!usedG.has(x.q.s));if(!c.length)return null;const x=c[rnd(c.length)];usedG.add(x.q.s);return grQ(x.g,x.q)});
  const cq=mine.flatMap(x=>x.steps.filter(y=>y.t==='compose').flatMap(y=>y.items));const usedQ=new Set();
  sk(cq.length?(F?1.6:1):0,()=>{const c=cq.filter(x=>!usedQ.has(x.h));if(!c.length)return null;const x=c[rnd(c.length)];usedQ.add(x.h);return{sk:'Viết câu',kind:'cw',item:x}});
  const takeSS=()=>{const c=S1.filter(s=>!usedS.has(s.h)&&[...s.h].length<=16);if(!c.length)return takeS();const s=c[rnd(c.length)];usedS.add(s.h);return s};
  sk(1.5,()=>{const s=takeSS();return s&&{sk:'Nghe',kind:'dc',item:s}});
  sk(1.5,()=>{const s=takeSS();return s&&{sk:'Nói',kind:'sp',mode:'read',item:s}});
  sk(1,()=>{const s=takeSS();return s&&{sk:'Nói',kind:'sp',mode:'tr',item:s}});
  const dq=mine.flatMap(x=>x.steps.filter(y=>y.t==='dialog').flatMap(y=>y.turns.filter(t=>t.a&&t.keys)));const usedD=new Set();
  sk(dq.length?1.5:0,()=>{const c=dq.filter(t=>!usedD.has(t.h));if(!c.length)return null;const t=c[rnd(c.length)];usedD.add(t.h);return{sk:'Nói',kind:'sp',mode:'qa',item:{h:t.h,p:t.p,v:t.v},ans:t.a,keys:t.keys}});
  const gx=mine.flatMap(x=>gramOfL(x)).flatMap(g=>g.ex).filter(e=>{const n=segment(e.h).length;return n>=3&&n<=9});const usedE=new Set();
  sk(gx.length?1:0,()=>{const c=gx.filter(e=>!usedE.has(e.h));if(!c.length)return null;const e=c[rnd(c.length)];usedE.add(e.h);return{sk:'Ngữ pháp',kind:'ro',item:e,seg:segment(e.h)}});
  if(pw.length&&!F)sk(2,()=>{const w=takeW(pw);return w&&{sk:'Ôn bài cũ',kind:'rv',wi:w.i,item:{h:w.h,p:w.p,v:w.m},top:'Ôn bài trước: từ này nghĩa là gì?',sent:w.h,opts:shuffle([{t:w.m,ok:true},...pick(A,3,x=>x.h===w.h).map(x=>({t:x.m}))])}});
  return Q}
function rCheck(s,l){
  if(!X.started){const Q=ckBuild(l);X={qs:Q,i:0,ok:0,res:[],started:false};
    const cnt=Q.reduce((a,q)=>(a[q.sk]=(a[q.sk]||0)+1,a),{});const need=Math.ceil(Q.length*ckTH(l)/100);
    B.innerHTML=`<div class="q mcq"><p class="sub">${l.review?'Bài ôn tập':l.final?'Thi cuối cấp':'Kiểm tra cuối bài'}</p><div class="pkbig">${Q.length} câu</div><div class="skl">${Object.entries(cnt).map(([k,n])=>`<span>${k} ${n}</span>`).join('')}</div><p>Cần đúng <b>${need}/${Q.length}</b> (${ckTH(l)}%, và mỗi kỹ năng ≥ ${ckMIN(l)}%) ${l.final?(l.review?`để mở khoá bài tiếp theo. Bài ôn tập lấy từ Bài 1–${l.range[1]}: nghe, nói, đọc, viết và ngữ pháp.`:l.extra?`để đạt đề này (đề luyện thêm, không ảnh hưởng mở khoá). Bài thi lấy từ ${l.range?`Bài ${l.range[0]+1}–${Math.min(l.range[1],PL().filter(x=>!x.final).length)}`:`toàn bộ ${PL().filter(x=>!x.final).length} bài`}, có viết câu và viết tay chữ Hán.`:`để hoàn thành HSK ${l.stage} và mở khoá cấp tiếp theo. Bài thi lấy từ toàn bộ ${PL().filter(x=>!x.final).length} bài, có viết câu và viết tay chữ Hán (dùng ngón tay hoặc Apple Pencil).`):'để hoàn thành bài và mở khoá bài sau.'}${unlocked(l)?'':' Bài này đang khoá: nếu bạn đã biết nội dung, làm đạt bài kiểm tra này để học vượt.'}</p><button class="btn pri wide" id="ckGo">Bắt đầu</button></div>`;
    $('ckGo').onclick=()=>{X.started=true;ckRender(s,l)};return}
  ckRender(s,l)}
async function ckWrite(wrap,hd,q,next){const c=q.item.h;
  const sz=Math.max(220,Math.min(340,(wrap.clientWidth||B.clientWidth||340)-20,innerHeight-330));
  wrap.innerHTML=hd+`<p class="sub">Viết tay chữ Hán theo nghĩa và pinyin (không có nét mờ):</p><p style="font-size:22px;font-weight:700;margin:4px 0">${esc(q.item.p)}</p><p style="margin:0 0 10px">${esc(q.item.v||'')}</p><div class="wpad ckpad" style="--pad:${sz}px;margin:0 auto"><svg class="tzg" viewBox="0 0 100 100" aria-hidden="true"><rect x="1" y="1" width="98" height="98"/><path d="M50 1V99M1 50H99M1 1L99 99M99 1L1 99"/></svg><div id="ckPad"></div></div><p class="wstat" id="ckSt">Đang tải nét chữ…</p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="ckSkip">Không nhớ</button><button class="btn pri" id="ckNx" hidden>Câu tiếp →</button></div>`;
  const st=wrap.querySelector('#ckSt'),nx=wrap.querySelector('#ckNx'),skip=wrap.querySelector('#ckSkip');let done=false,wr=null;
  const fin=ok=>{if(done)return;done=true;try{wr&&wr.cancelQuiz()}catch(e){}if(ok)X.ok++;X.res.push({q,ok});track(ok,q.wi);skip.hidden=true;nx.hidden=false;nx.textContent=X.i<X.qs.length-1?'Câu tiếp →':'Xem kết quả';if(!ok&&wr){wr.showCharacter();wr.animateCharacter()}say(c)};
  nx.onclick=next;skip.onclick=()=>{st.className='wstat bad';st.textContent=`Chữ đúng: ${c}`;fin(false)};
  let data;try{await hwLoad();data=await strokesFor(LV)}catch(e){st.textContent='Chưa tải được nét chữ, bỏ qua câu này.';done=true;X.qs.splice(X.i,1);X.i--;skip.hidden=true;nx.hidden=false;return}
  if(!data[c]){X.qs.splice(X.i,1);X.i--;next();return}
  const ink=getComputedStyle(document.body).color||'#0f1a33';let m=0;const nS=data[c].strokes.length;
  wr=HanziWriter.create('ckPad',c,{width:sz,height:sz,padding:Math.round(sz*.06),showCharacter:false,showOutline:false,strokeColor:ink,outlineColor:'rgba(120,140,180,.28)',drawingColor:'#1f5be0',drawingWidth:Math.max(14,sz/22),highlightColor:'#3d8bff',strokeAnimationSpeed:1.2,delayBetweenStrokes:200,charDataLoader:(ch,ok)=>ok(data[ch])});
  st.className='wstat';st.textContent=`${nS} nét · viết đúng thứ tự nét`;
  wr.quiz({showHintAfterMisses:3,leniency:1.1,highlightOnComplete:true,
    onMistake:d=>{if(done)return;m++;st.className='wstat bad';st.textContent=`Nét ${d.strokeNum+1}/${nS} chưa đúng (sai ${m})`},
    onCorrectStroke:d=>{if(done)return;st.className='wstat';st.textContent=`Nét ${Math.min(d.strokeNum+2,nS)}/${nS}`},
    onComplete:()=>{if(done)return;const ok=m<=2;st.className='wstat '+(ok?'good':'bad');st.textContent=ok?(m?`Đạt (sai ${m} nét)`:'Hoàn hảo!'):`Sai ${m} nét, chưa đạt. Xem lại cách viết.`;weRec(c,ok);if(ok)WR[c]=Math.max(WR[c]||0,2),saveW();fin(ok)}})}
const cwNorm=s=>(s||'').replace(/[\s，。！？、,.!?；;：:“”"'‘’…·（）()《》]/g,'');
function cwRun(wrap,hd,item,fin,next,last,aud){const seg=segment(item.h);const order=shuffle(seg.map((_,i)=>i));let hint=false,done=false;
  const draw=st=>{const v=wrap.querySelector('#cwIn')?wrap.querySelector('#cwIn').value:'';
    wrap.innerHTML=hd+(aud?`<p class="sub">Nghe rồi viết lại câu bằng chữ Hán (gõ Pinyin/viết tay trên bàn phím tiếng Trung):</p><div class="row" style="justify-content:center;margin-bottom:10px"><button class="btn pri" data-cwk="say">▶ Nghe</button><button class="btn" data-cwk="slow">Nghe chậm</button></div>`:`<p class="sub">Viết câu tiếng Trung có nghĩa (gõ bằng bàn phím tiếng Trung Pinyin/viết tay, hoặc chạm thẻ từ gợi ý):</p><p style="font-size:20px;font-weight:600">${esc(item.v)}</p>`)+`<input id="cwIn" class="hz" lang="zh" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="写在这儿…" style="width:100%;font-size:24px;padding:10px 12px;border-radius:12px;border:2px solid ${st==='ok'?'var(--ok)':st==='bad'?'var(--bad)':'rgba(120,140,180,.4)'};background:transparent;color:inherit;box-sizing:border-box" ${done?'readonly':''}>${hint&&!done?`<div class="chips" style="margin-top:10px">${order.map(i=>`<button class="chipw" data-cw="${i}">${esc(seg[i])}</button>`).join('')}</div>`:''}${st?`<p class="wstat ${st==='ok'?'good':'bad'}" style="margin-top:10px">${st==='ok'?'Đúng!':'Chưa khớp với câu mẫu. Câu mẫu:'}</p>`+revS(item):''}<div class="row" style="justify-content:center;margin-top:14px">${st?`${st==='bad'?'<button class="btn" data-cwk="self">Tôi viết đúng ý (tự chấm)</button>':''}${aud?'':'<button class="btn" data-cwk="say">Nghe</button>'}<button class="btn pri" data-cwk="n">${last?'Xem kết quả':'Câu tiếp →'}</button>`:`<button class="btn" data-cwk="h" ${hint?'disabled':''}>Gợi ý thẻ từ</button><button class="btn" data-cwk="x">Xoá</button><button class="btn pri" data-cwk="k">Kiểm tra</button>`}</div>`;
    const inp=wrap.querySelector('#cwIn');inp.value=v;inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!done){e.preventDefault();check()}}};
  const check=()=>{const v=cwNorm(wrap.querySelector('#cwIn').value);if(!v)return;done=true;const ok=v===cwNorm(item.h);fin(ok);draw(ok?'ok':'bad');say(item.h)};
  draw();if(aud)setTimeout(()=>say(item.h),300);wrap.onclick=e=>{const b=e.target.closest('button');if(!b)return;const inp=wrap.querySelector('#cwIn');
    if(b.dataset.cw!=null&&!done){inp.value+=seg[+b.dataset.cw];b.disabled=true}
    else if(b.dataset.cwk==='h'){hint=true;draw()}else if(b.dataset.cwk==='x'){inp.value='';hint&&draw()}
    else if(b.dataset.cwk==='k')check();else if(b.dataset.cwk==='say')say(item.h);else if(b.dataset.cwk==='slow')say(item.h,.7);
    else if(b.dataset.cwk==='self'){fin(true,true);b.remove()}else if(b.dataset.cwk==='n')next()}}
function rCompose(s,l){const list=shuffle(s.items.slice());let i=0,ok=0;const res=[];
  const step=()=>{if(i>=list.length){const pct=Math.round(ok/list.length*100),pass=pct>=80;if(pass)markStep(LS.id,LS.i);const wrong=res.filter(r=>!r.ok);
      B.innerHTML=`<div class="q mcq"><p class="sub">Kết quả viết câu</p><div class="pkbig" style="color:${pass?'var(--ok)':'var(--bad)'}">${pct}%</div><p>${ok}/${list.length} câu đúng. ${pass?'Đạt!':'Chưa đạt 80%, xem lại câu mẫu rồi làm lại.'}</p>${wrong.length?`<div class="cksum"><b>Câu cần xem lại:</b>${wrong.map(r=>revS(r.q)).join('')}</div>`:''}<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="cwAgain">Làm lại</button>${pass?`<button class="btn pri" data-act="next">${nextLabel()}</button>`:''}</div></div>`;
      $('cwAgain').onclick=()=>rCompose(s,l);drawRoad();return}
    const q=list[i];const wrap=document.createElement('div');wrap.className='q mcq';B.innerHTML='';B.appendChild(wrap);let r=null;
    cwRun(wrap,`<div class="ckhead"><span>Câu <b>${i+1}/${list.length}</b> · Viết câu</span><span>Đúng ${ok}</span></div>`,q,(x,self)=>{if(self){if(r&&!r.ok){r.ok=true;ok++}return}r={q,ok:x};res.push(r);if(x)ok++;track(x)},()=>{i++;step();window.scrollTo(0,0)},i===list.length-1)};
  step()}
function spRun(wrap,hd,q,fin,next,last){let ph='ask',buf='',live=false,msg='',cls='';const tgt=q.mode==='qa'?q.ans:q.item;
  const prompt=q.mode==='read'?`<p class="sub">Đọc to câu này (không có pinyin):</p><div class="sent hz">${esc(q.item.h)}</div>`:q.mode==='tr'?`<p class="sub">Nói câu này bằng tiếng Trung:</p><p style="font-size:20px;font-weight:600">${esc(q.item.v)}</p>`:`<p class="sub">Nghe câu hỏi rồi trả lời bằng tiếng Trung (chữ được ẩn):</p><div class="row" style="justify-content:center"><button class="btn" data-sp="play">▶ Nghe câu hỏi</button><button class="btn" data-sp="slow">Nghe chậm</button></div>`;
  const ansH=()=>q.mode==='qa'?revS(q.item)+'<p class="sub" style="margin:8px 0 4px">Câu trả lời mẫu:</p>'+revS(q.ans):revS(q.item);
  const draw=()=>{let btn='';
    if(ph==='ask')btn=dict?`<button class="btn pri" data-sp="mic">${live?'⏹ Dừng':'🎤 Bấm để nói'}</button>`:`<button class="btn pri" data-sp="show">Tôi đã nói xong · xem đáp án</button>`;
    else if(ph==='self')btn=`<button class="btn" data-sp="n0">Chưa đúng</button><button class="btn pri" data-sp="y1">Tôi nói đúng</button>`;
    else btn=`<button class="btn" data-sp="model">Nghe mẫu</button><button class="btn pri" data-sp="next">${last?'Xem kết quả':'Câu tiếp →'}</button>`;
    wrap.innerHTML=hd+prompt+`<p class="wstat ${cls}" style="margin-top:10px">${msg}</p>${ph!=='ask'?ansH():''}<div class="row" style="justify-content:center;margin-top:12px">${btn}</div>`};
  const grade=()=>{let ok,pct;if(q.mode==='qa'){const n=cwNorm(buf);pct=lcsMarks(q.ans.h,buf).pct;ok=(q.keys||[]).some(k=>k&&n.includes(cwNorm(k)))||pct>=60}else{pct=lcsMarks(q.item.h,buf).pct;ok=pct>=(q.mode==='read'?75:60)}
    ph='done';cls=ok?'good':'bad';msg=`${ok?'Đạt':'Chưa đạt'}${q.mode==='qa'?'':' · '+pct+'%'} · máy nghe: <span class="hz">${esc(buf)}</span>`;fin(ok);draw();say(tgt.h)};
  const mic=()=>{if(live){dict.stop().catch(()=>{});return}buf='';try{tts&&tts.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}
    lRoute=(t,v)=>{if(t==='p'){const s=wrap.querySelector('.wstat');if(s)s.textContent='… '+buf+v}else if(t==='f')buf+=v;else if(t==='s'){live=lLive=v==='listening';
      if(live){msg='Đang nghe…';cls='';draw()}else{lRoute=null;if(!buf){msg='Chưa nghe thấy, bấm nói lại.';cls='bad';draw();return}grade()}}};
    dict.start().catch(()=>{lRoute=null;msg='Chưa bật được micro.';cls='bad';draw()})};
  draw();if(q.mode==='qa')setTimeout(()=>say(q.item.h),300);
  wrap.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.sp;
    if(k==='play')say(q.item.h);else if(k==='slow')say(q.item.h,.7);else if(k==='mic')mic();
    else if(k==='show'){ph='self';msg='Tự chấm thật nghiêm: so với câu mẫu.';cls='';draw();say(tgt.h)}
    else if(k==='y1'||k==='n0'){const ok=k==='y1';ph='done';cls=ok?'good':'bad';msg=ok?'Đạt (tự chấm)':'Chưa đạt';fin(ok);draw()}
    else if(k==='model')say(tgt.h);else if(k==='next'){if(live)dict.stop().catch(()=>{});lRoute=null;next()}}}
const ckTH=l=>l.final?85:80,ckMIN=l=>l.final?70:60;
function ckSkills(res){const m={};for(const r of res){const k=r.q.sk==='Ôn bài cũ'?'Đọc':r.q.sk==='Viết câu'?'Viết':r.q.sk;m[k]=m[k]||{k,ok:0,n:0};m[k].n++;if(r.ok)m[k].ok++}return Object.values(m).map(s=>({...s,pct:Math.round(s.ok/s.n*100)}))}
const gramOfL=l=>l?l.steps.filter(x=>x.t==='gram').flatMap(x=>x.items):[];
const fillQ=(q,a)=>q.s.replace('___',a);
function grQ(g,q){return{sk:'Ngữ pháp',kind:'gr',hz:true,top:`Chọn từ đúng điền vào chỗ trống <small class="gn">· ${esc(g.h)}</small>`,sentH:q.s,item:{h:fillQ(q,q.a),p:g.f,v:q.v},opts:shuffle([{t:q.a,ok:true},...q.o.map(t=>({t}))])}}
function grCard(g,n){return`<div class="panel grc"><div class="gn">${n!=null?'Điểm '+(n+1):''}</div><h3>${esc(g.h)}</h3><div class="gf">${esc(g.f)}</div><p>${esc(g.d)}</p><div class="gex">${g.ex.map(e=>`<button data-say="${esc(e.h)}"><span class="hz">${esc(e.h)}</span><b>${esc(e.p)}</b><small>${esc(e.v)}</small></button>`).join('')}</div></div>`}
const gsent=q=>`<div class="gsent hz">${esc(q.sentH).replace('___','<u>？</u>')}</div>`;
function grRun(box,list,done){let i=0,ok=0;const res=[];
  const step=()=>{if(i>=list.length){done(ok,list.length,res);return}const q=list[i];const wrap=document.createElement('div');wrap.className='q mcq';box.innerHTML='';box.appendChild(wrap);
    mcq(wrap,'gr',{top:`<div class="ckhead"><span>Câu <b>${i+1}/${list.length}</b> · Ngữ pháp</span><span>Đúng ${ok}</span></div><p class="sub">${q.top}</p>${gsent(q)}`,opts:q.opts,hz:true,noScore:true,nextT:i<list.length-1?'Câu tiếp →':'Xem kết quả',
      rev:()=>revS(q.item),after:x=>{if(x)ok++;res.push({q,ok:x});say(q.item.h)},next:()=>{i++;step();window.scrollTo(0,0)}})};step()}
function rGram(s,l){const all=s.items;
  B.innerHTML=`<div class="grl">${all.map((g,i)=>grCard(g,i)).join('')}</div><div class="lnext"><p>Đọc kỹ công thức, bấm vào ví dụ để nghe và đọc theo. Sau đó làm bài tập, cần đúng 80%.</p><button class="btn pri" id="grGo">Làm bài tập ngữ pháp (${all.reduce((a,g)=>a+g.q.length,0)} câu)</button></div>`;
  B.querySelector('.grl').onclick=e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say)};
  $('grGo').onclick=()=>{const list=shuffle(all.flatMap(g=>g.q.map(q=>grQ(g,q))));
    grRun(B,list,(ok,n,res)=>{const pct=Math.round(ok/n*100),pass=pct>=80;if(pass)markStep(LS.id,LS.i);const wrong=res.filter(r=>!r.ok);
      B.innerHTML=`<div class="q mcq"><p class="sub">Kết quả ngữ pháp</p><div class="pkbig" style="color:${pass?'var(--ok)':'var(--bad)'}">${pct}%</div><p>${ok}/${n} câu đúng. ${pass?'Đạt!':'Chưa đạt 80%, xem lại công thức rồi làm lại.'}</p>${wrong.length?`<div class="cksum"><b>Câu cần xem lại:</b>${wrong.map(r=>revS(r.q.item)).join('')}</div>`:''}<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="grBack">Xem lại ngữ pháp</button>${pass?`<button class="btn pri" data-act="next">${nextLabel()}</button>`:''}</div></div>`;
      $('grBack').onclick=()=>rGram(s,l);drawRoad()})}}
let GRM='l';
function grOpen(){const sel=$('grLes');const cur=sel.value;lesFill(sel,'Tất cả ngữ pháp HSK 1',true);
  for(const o of [...sel.options])if(o.value!=='learned'&&o.value!=='all'&&!gramOfL(LB[o.value]).length)o.remove();
  if(!cur)sel.value='all';for(const b of $('grMode').querySelectorAll('button'))b.classList.toggle('on',b.dataset.m===GRM);grShow()}
function grShow(){const box=$('grBox'),v=$('grLes').value;const ls=v==='all'?PL():lesOf(v);const G=ls.flatMap(l=>gramOfL(l).map(g=>({g,l})));
  if(!G.length){box.innerHTML='<div class="panel grc"><p>Chưa có điểm ngữ pháp cho lựa chọn này.</p></div>';return}
  if(GRM==='l'){let last='';box.innerHTML=`<div class="grl">${G.map(({g,l},i)=>{const h=l.title!==last?`<h2 style="margin:10px 0 0;font-size:18px">${esc(l.title)}</h2>`:'';last=l.title;return h+grCard(g,i)}).join('')}</div>`;
    box.querySelector('.grl').onclick=e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say)};return}
  const list=shuffle(G.flatMap(({g})=>g.q.map(q=>grQ(g,q)))).slice(0,15);
  grRun(box,list,(ok,n,res)=>{const wrong=res.filter(r=>!r.ok);box.innerHTML=`<div class="q mcq"><p class="sub">Kết quả</p><div class="pkbig">${ok}/${n}</div>${wrong.length?`<div class="cksum"><b>Câu cần xem lại:</b>${wrong.map(r=>revS(r.q.item)).join('')}</div>`:''}<div class="row" style="justify-content:center;margin-top:14px"><button class="btn pri" id="grMore">Làm lượt khác</button></div></div>`;$('grMore').onclick=grShow})}
$('grLes').onchange=grShow;
$('grMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;GRM=b.dataset.m;grOpen()};
function ckRender(s,l){const Q=X.qs;
  if(X.i>=Q.length){const pct=Math.round(X.ok/Q.length*100),SK=ckSkills(X.res),weak=SK.filter(s=>s.pct<ckMIN(l)),pass=pct>=ckTH(l)&&!weak.length;if(pass){markStep(LS.id,LS.i);srSeed(l)}
    const wrong=X.res.filter(r=>!r.ok);
    B.innerHTML=`<div class="q mcq"><p class="sub">Kết quả kiểm tra</p><div class="pkbig" style="color:${pass?'var(--ok)':'var(--bad)'}">${pct}%</div><p>${X.ok}/${Q.length} câu đúng. ${pass?(l.final?(l.review?'Đạt bài ôn tập! Bài tiếp theo đã mở.':l.range?'Đạt bài kiểm tra! Ôn tiếp các bài sau nhé.':'Chúc mừng! Bạn đã đạt bài thi cuối HSK '+l.stage+': nghe, đọc, ngữ pháp, viết câu và viết tay chữ Hán.'):'Đạt! Bài sau đã được mở khoá.'):'Chưa đạt. Xem lại các câu sai bên dưới, ôn lại các bước của bài rồi làm lại.'}</p>
      <div class="skl">${SK.map(s=>`<span style="color:${s.pct>=ckMIN(l)?'var(--ok)':'var(--bad)'}">${s.k} ${s.ok}/${s.n}</span>`).join('')}</div>${weak.length?`<p style="color:var(--bad)">Kỹ năng chưa đạt ${ckMIN(l)}%: <b>${weak.map(s=>s.k).join(', ')}</b>. Ôn lại phần này rồi làm lại.</p>`:''}
      ${!l.final&&xtRd(l)?`<div class="xtcta"><b>★ Bài tập thêm từ bài đọc</b><p class="note" style="margin:4px 0 8px">Đóng vai, viết câu trả lời, viết câu, nghe chép, sắp xếp hội thoại, điền từ. Không bắt buộc, không tính mở khoá.</p><button class="btn" data-xg="menu">Làm bài tập thêm →</button></div>`:''}
      ${wrong.length?`<div class="cksum"><b>Câu cần xem lại:</b>${wrong.map(r=>revS(r.q.item)).join('')}</div>`:''}
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="ckAgain">Làm lại</button>${pass?`<button class="btn pri" data-act="next">${nextLabel()}</button>`:''}</div></div>`;
    $('ckAgain').onclick=()=>{X={};rCheck(s,l)};drawRoad();return}
  const q=Q[X.i];const hd=`<div class="ckhead"><span>Câu <b>${X.i+1}/${Q.length}</b> · ${q.sk}</span><span>Đúng ${X.ok}</span></div><div class="pkbar"><i style="width:${X.i/Q.length*100}%"></i></div>`;
  const wrap=document.createElement('div');wrap.className='q mcq';B.innerHTML='';B.appendChild(wrap);
  const next=()=>{X.i++;ckRender(s,l);window.scrollTo(0,0)};
  if(q.kind==='ro'){const seg=q.seg,order=shuffle(seg.map((_,i)=>i));let built=[],done=false;
    const draw=st=>{wrap.innerHTML=hd+`<p class="sub">Sắp xếp các từ thành câu:</p><p style="font-size:20px;font-weight:600">${esc(q.item.v)}</p><div class="ordz ${st||''}">${built.map((i,k)=>`<button class="chipw" data-bk="${k}">${esc(seg[i])}</button>`).join('')||'<span class="sub">Chạm từ bên dưới theo thứ tự</span>'}</div><div class="chips">${order.map(i=>`<button class="chipw ${built.includes(i)?'used':''}" data-oi="${i}">${esc(seg[i])}</button>`).join('')}</div>${st?revS(q.item):''}<div class="row" style="justify-content:center;margin-top:14px">${st?'<button class="btn pri" data-ck="n">Câu tiếp →</button>':`<button class="btn" data-ck="c">Xoá</button><button class="btn pri" data-ck="k" ${built.length===seg.length?'':'disabled'}>Kiểm tra</button>`}</div>`};
    draw();wrap.onclick=e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.oi!=null&&!done){built.push(+b.dataset.oi);draw()}else if(b.dataset.bk!=null&&!done){built.splice(+b.dataset.bk,1);draw()}
      else if(b.dataset.ck==='c'){built=[];draw()}
      else if(b.dataset.ck==='k'){done=true;const ok=built.map(i=>seg[i]).join('')===seg.join('');if(ok)X.ok++;X.res.push({q,ok});track(ok);draw(ok?'ok':'bad');say(q.item.h)}
      else if(b.dataset.ck==='n')next()};return}
  if(q.kind==='wr'){ckWrite(wrap,hd,q,next);return}
  if(q.kind==='dc'||q.kind==='sp'){let r=null;const f=(x,self)=>{if(self){if(r&&!r.ok){r.ok=true;X.ok++}return}r={q,ok:x};X.res.push(r);if(x)X.ok++;track(x)};if(q.kind==='dc')cwRun(wrap,hd,q.item,f,next,X.i===Q.length-1,true);else spRun(wrap,hd,q,f,next,X.i===Q.length-1);return}
  if(q.kind==='cw'){let r=null;cwRun(wrap,hd,q.item,(x,self)=>{if(self){if(r&&!r.ok){r.ok=true;X.ok++}return}r={q,ok:x};X.res.push(r);if(x)X.ok++;track(x)},next,X.i===Q.length-1);return}
  const top=hd+`<p class="sub">${q.top}</p>`+(q.play?`<button class="bigplay" data-ck="p" aria-label="Nghe">${PLAY}</button><div class="ctl"><button class="btn" data-ck="p">Nghe lại</button><button class="btn" data-ck="s">Nghe chậm</button></div>`:'')+(q.sent?`<div class="sent">${esc(q.sent)}</div>`:'')+(q.kind==='gr'?gsent(q):'');
  mcq(wrap,'ck',{top,opts:q.opts,hz:q.hz,wi:q.wi,noScore:true,nextT:X.i<Q.length-1?'Câu tiếp →':'Xem kết quả',rev:()=>revS(q.item)+(q.ans?revS(q.ans):''),after:ok=>{if(ok)X.ok++;X.res.push({q,ok})},next});
  wrap.querySelectorAll('[data-ck=p]').forEach(b=>b.onclick=()=>say(q.item.h));const sl=wrap.querySelector('[data-ck=s]');if(sl)sl.onclick=()=>say(q.item.h,.7);
  if(q.play)setTimeout(()=>say(q.item.h),250);
}
function rLocked(s,l){const i=LESSONS.indexOf(l),pv=LESSONS[i-1];const ci=l.steps.findIndex(x=>x.t==='check');
  B.innerHTML=`<div class="panel lockp"><div class="big">🔒</div><h3>Bài này đang khoá</h3><p>Học chắc từng bài một: hoàn thành <b>${esc(pv?pv.title:'')}</b> (đạt bài kiểm tra cuối bài) để mở bài này.</p><div class="row" style="justify-content:center"><button class="btn pri" id="lkPrev">Về ${esc(pv?pv.title.replace(/ · .*/,''):'bài trước')}</button>${ci>=0?'<button class="btn" id="lkTest">Đã biết rồi? Làm kiểm tra để học vượt</button>':''}</div></div>`;
  $('lkPrev').onclick=()=>{if(pv){const k=pv.steps.findIndex((_,j)=>!stepDone(pv.id,j));openLesson(pv.id,k<0?0:k)}};
  const t=$('lkTest');if(t)t.onclick=()=>{cleanup();LS.i=ci;renderLesson()}}

/* List */
function renderList(){
  const q=$('q').value.trim().toLowerCase();const qs=strip(q);
  const r=AW().filter(w=>!q||w.h.includes(q)||w.m.toLowerCase().includes(q)||strip(w.p.toLowerCase()).replace(/[\s']/g,'').includes(qs.replace(/[\s']/g,'')));
  $('lc').textContent=`${r.length} từ · bấm vào một từ để mở thẻ của nó`;
  $('words').innerHTML=r.length?r.map(w=>`<button class="w ${isKnown(w.i)?'known':''}" data-i="${w.i}"><span class="c hz">${esc(w.h)}</span><span class="p">${esc(w.p)}</span><span class="m">${esc(w.m)}${w.hv?` · <i>${esc(w.hv)}</i>`:''}</span></button>`).join(''):'<p class="empty">Không tìm thấy từ nào.</p>';
}
$('q').oninput=renderList;
$('words').onclick=e=>{const b=e.target.closest('.w');if(!b)return;const i=+b.dataset.i;
  S.onlyNew=false;$('onlyNew').checked=false;S.pos=deck().indexOf(i);setTab('cards');renderCard();say(W[i].h);window.scrollTo(0,0)};

/* ===== Nhớ chữ: mặt chữ + phiên âm ===== */
(function(){const st=document.createElement('style');st.textContent=`
.tn1{color:#d23c3c}.tn2{color:#d98200}.tn3{color:#1e9a52}.tn4{color:#2d6be0}.tn0{color:var(--mute)}
.mmhz{font-size:76px;line-height:1.15;margin:6px 0;font-family:var(--hz,inherit)}
.mmpy{font-size:28px;font-weight:700;letter-spacing:.5px}
.mmvi{font-size:20px;margin:6px 0}
.mmhv{font-size:15px;text-transform:uppercase;letter-spacing:1.5px;color:var(--mute)}
.mmchars{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0}
.mmch{border:1px solid var(--line);border-radius:12px;padding:8px 12px;min-width:70px;cursor:pointer;background:var(--card)}
.mmch b{display:block;font-size:38px;font-weight:400;line-height:1.2}.mmch span{display:block;font-weight:700}.mmch small{display:block;color:var(--mute);max-width:120px}
.mmrel{font-size:15px;color:var(--mute);margin:8px 0}.mmrel button{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:3px 8px;margin:2px;font-size:18px;cursor:pointer}
.mmin{font-size:24px;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;width:min(340px,90%);text-align:center;background:var(--card);color:var(--ink)}
.mmtone{display:flex;gap:6px;justify-content:center;margin:8px 0;flex-wrap:wrap}
.mmtone button{min-width:58px;font-size:21px;padding:8px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
.mmtone button.on{border-color:var(--blue);background:color-mix(in srgb,var(--blue) 14%,transparent)}
.mmbar{height:7px;background:var(--line);border-radius:4px;overflow:hidden;margin:6px auto 12px;max-width:420px}.mmbar i{display:block;height:100%;background:var(--blue)}
.mmlist{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}.mmlist span{border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--card)}
.sync textarea{width:100%;min-height:96px;font:13px/1.4 ui-monospace,Menlo,monospace;border:1px solid var(--line);border-radius:10px;padding:8px;box-sizing:border-box;background:var(--card);color:var(--ink);word-break:break-all}
.sync .row{flex-wrap:wrap;gap:8px}
`;document.head.appendChild(st)})();
if(typeof TICON==='object')TICON.memo='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M12 9v7M9 13h6"/></svg>';
let MM={};try{MM=JSON.parse(localStorage.getItem('memo-v1')||'{}')}catch(e){}
const saveMM=()=>{try{localStorage.setItem('memo-v1',JSON.stringify(MM))}catch(e){}};
const TVW={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
function markSyl(b,t){b=strip(b);if(!t)return b;let i=b.search(/[ae]/);if(i<0)i=b.indexOf('ou');if(i<0){for(let k=b.length-1;k>=0;k--)if(TVW[b[k]]){i=k;break}}if(i<0)return b;return b.slice(0,i)+TVW[b[i]][t-1]+b.slice(i+1)}
const pyT=p=>String(p).toLowerCase().normalize('NFC').replace(/[\s'’]/g,'');
const pyOk=p=>/^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü' ]+$/i.test(String(p).normalize('NFC'))&&pySyl(p).join('')===pyT(p);
function pyIn(s){s=String(s).toLowerCase().normalize('NFC').replace(/u:|v/g,'ü').replace(/[\s'’·-]/g,'');return s.replace(/([a-zü]+?)([0-5])/g,(m,b,t)=>markSyl(b,(+t)%5))}
const pyHtml=p=>{const S=pySyl(p);return S.length?S.map(s=>`<span class="tn${toneOf(s)}">${esc(s)}</span>`).join(''):esc(p)};
const MCI=[['zh','z'],['ch','c'],['sh','s'],['n','l'],['b','p'],['d','t'],['g','k'],['j','q'],['q','x']],MCF=[['ang','an'],['eng','en'],['ing','in']];
function pyVariants(p){const S=pySyl(p);const out=new Set();if(!S.length)return[];const T=S.join('');
  for(let n=0;n<40&&out.size<8;n++){const s=S.slice(),k=rnd(s.length),t=toneOf(s[k]),b=strip(s[k]);
    if(n%2===0){let nt;do{nt=1+rnd(4)}while(nt===t);s[k]=markSyl(b,nt)}
    else{let nb=null;const c=MCI[rnd(MCI.length)];if(b.startsWith(c[0]))nb=c[1]+b.slice(c[0].length);else if(b.startsWith(c[1])&&!(c[1].length===1&&b.startsWith(c[1]+'h')))nb=c[0]+b.slice(c[1].length);
      if(!nb||rnd(2)){for(const f of MCF){if(b.endsWith(f[0])){nb=b.slice(0,-f[0].length)+f[1];break}if(b.endsWith(f[1])){nb=b.slice(0,-f[1].length)+f[0];break}}}
      if(!nb)continue;s[k]=markSyl(nb,t)}
    const v=s.join('');if(v!==T)out.add(v)}
  return[...out]}
function hzOthers(w,n){const pool=[...new Map([...AW(),...W].map(x=>[x.h,x])).values()].filter(x=>x.h!==w.h&&x.m!==w.m);
  const cs=new Set(hanChars(w.h)),L=[...w.h].length;const a=shuffle(pool.filter(x=>[...x.h].length===L&&hanChars(x.h).some(c=>cs.has(c))));
  const out=[];for(const x of [...a.slice(0,2),...shuffle(pool.filter(x=>[...x.h].length===L)),...shuffle(pool.slice())]){if(out.length>=n)break;if(!out.some(y=>y.h===x.h||y.m===x.m))out.push(x)}return out}
function mmChars(w){const cs=hanChars(w.h),sy=pySyl(w.p),hv=String(w.hv||'').trim().split(/\s+/);
  return cs.map((c,i)=>{const o=W.find(x=>x.h===c);return{c,p:sy.length===cs.length?sy[i]:(o?o.p:''),hv:hv.length===cs.length?hv[i]:'',m:o?o.m:''}})}
const mmRel=w=>{const cs=new Set(hanChars(w.h));return[...new Map([...AW(),...W].map(x=>[x.h,x])).values()].filter(x=>x.h!==w.h&&hanChars(x.h).some(c=>cs.has(c))).slice(0,5)};
let MX={};window._mmState=()=>MX;window._mmT={pyIn,pyT,pyVariants,pyOk,W};
const mmWeak=()=>AW().filter(w=>MM[w.h]&&MM[w.h].l<=1&&MM[w.h].bad>0);
function mmSet(){const v=($('mmSel')||{}).value||'learned';return v==='weak'?mmWeak():wordsOf(v)}
function mmOpen(){if(MX.q&&!MX.end&&MX.lv===LV)return;mmHome()}
function mmHome(){MX={};const box=$('mmBox'),prev=window._mmSel||'learned';
  box.innerHTML=`<p class="sub" style="max-width:560px;margin:0 auto 12px">Mỗi lượt 8 từ: xem chữ, Hán Việt, phiên âm và từng chữ cấu tạo, rồi luyện 4 kiểu (chữ → pinyin, nghe → chữ, nghĩa → chữ, tự gõ pinyin). Sai thì từ đó quay lại cho tới khi nhớ.</p>
  <div class="row" style="justify-content:center"><select id="mmSel" class="sel" aria-label="Chọn nhóm từ"></select></div>
  <div id="mmInfo" style="margin:14px 0;text-align:center"></div>
  <div class="row" style="justify-content:center"><button class="btn pri" id="mmGo">Bắt đầu lượt mới</button></div>
  <div class="panel" style="margin-top:18px;text-align:left"><b>Mẹo nhớ chữ</b><ul class="note" style="margin:6px 0 0;padding-left:20px;line-height:1.6">
  <li>Dựa vào <b>Hán Việt</b>: 学生 = HỌC SINH, 医生 = Y SINH. Cùng chữ 生 thì cùng âm Hán Việt "sinh".</li>
  <li>Nhớ <b>màu thanh điệu</b>: <span class="tn1">thanh 1 đỏ</span>, <span class="tn2">thanh 2 cam</span>, <span class="tn3">thanh 3 xanh lá</span>, <span class="tn4">thanh 4 xanh dương</span>.</li>
  <li>Bấm vào từng chữ để nghe riêng, xem chữ đó còn nằm trong từ nào khác.</li>
  <li>Đọc to pinyin trước khi bấm chọn, rồi nghe lại để so.</li></ul></div>`;
  const sel=$('mmSel');lesFill(sel,'Toàn bộ '+STAGES.find(x=>x.k===LV).n);sel.insertAdjacentHTML('beforeend',`<option value="weak">Từ hay quên (${mmWeak().length})</option>`);
  sel.value=[...sel.options].some(o=>o.value===prev)?prev:'learned';
  const info=()=>{window._mmSel=sel.value;const ws=mmSet(),m=ws.filter(w=>MM[w.h]&&MM[w.h].l>=3).length;
    $('mmInfo').innerHTML=ws.length?`<b>${m}/${ws.length}</b> từ đã nhớ chắc (đúng hết ở 3 lượt)<div class="mmbar"><i style="width:${Math.round(m/ws.length*100)}%"></i></div>`:'Chưa có từ hay quên nào.';$('mmGo').disabled=!ws.length};
  sel.onchange=info;info();$('mmGo').onclick=()=>mmStart()}
function mmStart(list){const ws=list||mmSet();const key=w=>{const r=MM[w.h];return(r?r.l:0)-(r&&r.bad>r.ok?1:0)+Math.random()*.9};
  const P=list?list.slice(0,8):ws.map(w=>[key(w),w]).sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1]);if(!P.length)return mmHome();
  const Q=[];for(const t of ['hp','ph','mh','tp'])shuffle(P.slice()).forEach(w=>Q.push({t:t==='tp'&&!pyOk(w.p)?'hm':t,w}));
  MX={ws:P,i:0,q:Q,qi:0,err:{},lv:LV};mmLearn();window.scrollTo(0,0)}
function mmCard(w){const ch=mmChars(w),rel=mmRel(w);
  return `<div class="mmhz hz">${esc(w.h)}</div><div class="mmpy">${pyHtml(w.p)}</div><div class="mmvi">${esc(w.m)}</div>${w.hv?`<div class="mmhv">Hán Việt: ${esc(w.hv)}</div>`:''}
  ${ch.length>1?`<div class="mmchars">${ch.map(c=>`<div class="mmch" data-ms="${esc(c.c)}"><b class="hz">${esc(c.c)}</b><span class="tn${toneOf(c.p)}">${esc(c.p)}</span>${c.hv?`<small>${esc(c.hv)}</small>`:''}${c.m?`<small>${esc(c.m)}</small>`:''}</div>`).join('')}</div>`:''}
  ${rel.length?`<div class="mmrel">Chữ này còn gặp trong: ${rel.map(x=>`<button class="hz" data-ms="${esc(x.h)}" title="${esc(x.p+' · '+x.m)}">${esc(x.h)}</button>`).join('')}</div>`:''}`}
function mmLearn(){const box=$('mmBox'),w=MX.ws[MX.i],n=MX.ws.length;
  box.innerHTML=`<div class="ckhead"><span>Làm quen · <b>${MX.i+1}/${n}</b></span><span>${esc(STAGES.find(x=>x.k===LV).n)}</span></div><div class="mmbar"><i style="width:${Math.round((MX.i+1)/n*100)}%"></i></div>
  <div style="text-align:center">${mmCard(w)}
  <div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="mmSay">Nghe</button><button class="btn" id="mmSlow">Nghe chậm</button></div>
  <p class="note">Nhìn chữ, đọc to pinyin 2–3 lần, liên tưởng với âm Hán Việt.</p>
  <div class="row" style="justify-content:center;margin-top:8px">${MX.i?'<button class="btn" id="mmPrev">← Trước</button>':''}<button class="btn pri" id="mmNext">${MX.i<n-1?'Từ tiếp →':'Bắt đầu luyện →'}</button></div></div>`;
  $('mmSay').onclick=()=>say(w.h);$('mmSlow').onclick=()=>say(w.h,.7);const pv=$('mmPrev');if(pv)pv.onclick=()=>{MX.i--;mmLearn()};
  $('mmNext').onclick=()=>{if(MX.i<n-1){MX.i++;mmLearn()}else{MX.qi=0;mmQ()}window.scrollTo(0,0)};setTimeout(()=>say(w.h),200)}
function mmOpts(o,hz){return`<div class="opts2">${o.map((x,i)=>`<button class="${hz?'hzo':''}" data-mo="${i}">${x.html||esc(x.t)}</button>`).join('')}</div>`}
function mmQ(){const box=$('mmBox');if(MX.qi>=MX.q.length)return mmEnd();const it=MX.q[MX.qi],w=it.w,N=MX.q.length;
  const hd=`<div class="ckhead"><span>Luyện nhớ · <b>${MX.qi+1}/${N}</b></span><span>${it.t==='tp'?'Gõ pinyin':it.t==='hp'?'Chữ → pinyin':it.t==='ph'?'Nghe → chữ':it.t==='mh'?'Nghĩa → chữ':'Chữ → nghĩa'}</span></div><div class="mmbar"><i style="width:${Math.round(MX.qi/N*100)}%"></i></div>`;
  let top='',opts=null,hz=false;
  if(it.t==='hp'){top=`<p class="sub">Chữ này đọc là gì?</p><div class="mmhz hz">${esc(w.h)}</div>`;let v=pyVariants(w.p);
    if(v.length<3)v=v.concat(pick(AW(),6,x=>x.h===w.h||x.p===w.p).map(x=>x.p));v=[...new Set(v)].slice(0,3);
    opts=shuffle([{t:w.p,html:pyHtml(w.p),ok:true},...v.map(p=>({t:p,html:pyHtml(p)}))])}
  else if(it.t==='ph'){top=`<p class="sub">Nghe và chọn chữ Hán đúng</p><div class="mmpy">${pyHtml(w.p)}</div><div class="row" style="justify-content:center;margin:8px 0"><button class="btn" id="mmPl">Nghe lại</button></div>`;
    opts=shuffle([{t:w.h,ok:true},...hzOthers(w,3).map(x=>({t:x.h}))]);hz=true}
  else if(it.t==='mh'){top=`<p class="sub">Chữ Hán nào có nghĩa là</p><div class="mmvi"><b>${esc(w.m)}</b></div>${w.hv?`<div class="mmhv">gợi ý Hán Việt: ${esc(w.hv)}</div>`:''}`;
    opts=shuffle([{t:w.h,ok:true},...hzOthers(w,3).map(x=>({t:x.h}))]);hz=true}
  else if(it.t==='hm'){top=`<p class="sub">Chữ này nghĩa là gì?</p><div class="mmhz hz">${esc(w.h)}</div>`;
    opts=shuffle([{t:w.m,ok:true},...hzOthers(w,3).map(x=>({t:x.m}))])}
  if(opts){box.innerHTML=`${hd}<div style="text-align:center">${top}</div>${mmOpts(opts,hz)}<div id="mmFb"></div>`;
    let done=false;box.querySelector('.opts2').onclick=e=>{const b=e.target.closest('[data-mo]');if(!b||done)return;done=true;const x=opts[+b.dataset.mo];
      box.querySelectorAll('[data-mo]').forEach((y,i)=>{if(opts[i].ok)y.classList.add('right')});if(!x.ok)b.classList.add('wrong');mmAns(!!x.ok,'')};
    const pl=$('mmPl');if(pl){pl.onclick=()=>say(w.h);setTimeout(()=>say(w.h),200)}return}
  /* tp: tự gõ pinyin */
  const T=pyT(w.p);
  box.innerHTML=`${hd}<div style="text-align:center"><p class="sub">Gõ phiên âm của chữ này</p><div class="mmhz hz">${esc(w.h)}</div>
  <input id="mmIn" class="mmin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="vd: ni3hao3 hoặc nihao" enterkeyhint="done">
  <p class="note">Gõ số 1–4 sau mỗi âm tiết để ghi thanh (5 hoặc không số = thanh nhẹ). Không nhớ thanh thì gõ chữ cái, sau đó chọn thanh. ü gõ là v.</p>
  <div class="row" style="justify-content:center"><button class="btn pri" id="mmChk">Kiểm tra</button><button class="btn" id="mmGive">Không nhớ</button></div><div id="mmTone"></div></div><div id="mmFb"></div>`;
  const inp=$('mmIn');setTimeout(()=>inp.focus(),50);
  const chk=()=>{const raw=inp.value.trim();if(!raw)return;const I=pyIn(raw);inp.disabled=true;$('mmChk').hidden=true;$('mmGive').hidden=true;
    if(I===T)return mmAns(true,'');
    if(strip(I)!==strip(T))return mmAns(false,`Bạn gõ: <b>${esc(raw)}</b>`);
    if(/[0-5]/.test(raw)||I!==strip(I))return mmAns(false,`Đúng chữ cái nhưng <b>sai thanh</b> (bạn gõ: ${pyHtml(I)})`);
    const S=pySyl(T);if(S.join('')!==T)return mmAns(true,'Đúng chữ cái.');
    const sel=S.map(()=>-1);
    const draw=()=>{$('mmTone').innerHTML=`<p class="sub" style="margin-top:10px">Đúng chữ cái! Giờ chọn thanh cho từng âm tiết:</p>${S.map((s,k)=>`<div class="mmtone">${[1,2,3,4,0].map(t=>`<button data-k="${k}" data-tn="${t}" class="${sel[k]===t?'on':''}"><span class="tn${t}">${esc(markSyl(s,t))}</span></button>`).join('')}</div>`).join('')}<div class="row" style="justify-content:center"><button class="btn pri" id="mmTc"${sel.includes(-1)?' disabled':''}>Kiểm tra thanh</button></div>`;
      $('mmTone').querySelectorAll('[data-tn]').forEach(b=>b.onclick=()=>{sel[+b.dataset.k]=+b.dataset.tn;draw()});
      $('mmTc').onclick=()=>{const A=S.map((s,k)=>markSyl(s,sel[k])).join('');$('mmTone').querySelectorAll('button').forEach(b=>b.disabled=true);mmAns(A===T,A===T?'':`Bạn chọn: ${pyHtml(A)}`)}};
    draw()};
  $('mmChk').onclick=chk;inp.onkeydown=e=>{if(e.key==='Enter')chk()};
  $('mmGive').onclick=()=>{inp.disabled=true;$('mmChk').hidden=true;$('mmGive').hidden=true;mmAns(false,'')}}
function mmAns(ok,note){const it=MX.q[MX.qi],w=it.w;track(ok,w.i);
  if(!ok){MX.err[w.h]=(MX.err[w.h]||0)+1;MX.q.splice(Math.min(MX.qi+4,MX.q.length),0,{t:it.t,w})}
  const fb=$('mmFb');fb.innerHTML=`<div class="reveal" style="text-align:center"><p style="margin:4px 0;color:${ok?'var(--ok)':'var(--bad)'};font-weight:700">${ok?'Đúng rồi!':'Chưa đúng, từ này sẽ quay lại sau vài câu.'}</p>${note?`<p style="margin:2px 0">${note}</p>`:''}
    <div class="hz" style="font-size:44px">${esc(w.h)}</div><div class="mmpy" style="font-size:22px">${pyHtml(w.p)}</div><div>${esc(w.m)}${w.hv?` · <span class="mmhv">${esc(w.hv)}</span>`:''}</div></div>
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn pri" id="mmNx">${MX.qi<MX.q.length-1?'Câu tiếp →':'Xem kết quả'}</button></div>`;
  say(w.h);const nx=$('mmNx');nx.onclick=()=>{MX.qi++;mmQ();window.scrollTo(0,0)};setTimeout(()=>nx.focus(),30)}
function mmEnd(){MX.end=true;const good=[],bad=[];
  for(const w of MX.ws){const e=MX.err[w.h]||0,r=MM[w.h]||{l:0,ok:0,bad:0};if(e){r.l=Math.max(0,r.l-1);r.bad++;bad.push(w)}else{r.l=Math.min(5,r.l+1);r.ok++;good.push(w)}r.t=Date.now();MM[w.h]=r;if(typeof srAns==='function')srAns(w.h,!e)}
  saveMM();const box=$('mmBox'),chip=w=>`<span><b class="hz">${esc(w.h)}</b> ${pyHtml(w.p)}</span>`;
  box.innerHTML=`<div style="text-align:center"><p class="sub">Kết quả lượt nhớ chữ</p><div class="pkbig" style="color:var(--ok)">${good.length}/${MX.ws.length}</div><p>từ nhớ đúng ngay từ lần đầu ở cả 4 kiểu luyện</p>
  ${bad.length?`<p><b>Cần ôn thêm:</b></p><div class="mmlist">${bad.map(chip).join('')}</div>`:''}${good.length?`<p><b>Đã nhớ:</b></p><div class="mmlist">${good.map(chip).join('')}</div>`:''}
  <p class="note">Các từ này đã được đưa vào lịch Ôn tập ngắt quãng ở trang Lộ trình.</p>
  <div class="row" style="justify-content:center;margin-top:10px">${bad.length?'<button class="btn pri" id="mmAgain">Luyện lại từ sai</button>':''}<button class="btn${bad.length?'':' pri'}" id="mmMore">Lượt mới</button><button class="btn" id="mmBack">Chọn nhóm từ</button></div></div>`;
  const a=$('mmAgain');if(a)a.onclick=()=>mmStart(bad);$('mmMore').onclick=()=>mmStart();$('mmBack').onclick=mmHome}
$('mmBox').addEventListener('click',e=>{const s=e.target.closest('[data-ms]');if(s)say(s.dataset.ms)});

/* ===== Chuyển tiến độ giữa các máy / app ===== */
const SYNC_KEYS=()=>[KEY,LNK,LPK,SK,STK,TMK,VK,'hsk-level','hsk1-conv-opt','hsk1-speak-opt','lr-opt','pb-mini','srs-v1','write-opt','write-v1','write-err-v1','memo-v1','game-v1','xtra-v1'];
const B64={enc:u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  dec:s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}};
async function gz(u,de){const r=new Blob([u]).stream().pipeThrough(de?new DecompressionStream('gzip'):new CompressionStream('gzip'));return new Uint8Array(await new Response(r).arrayBuffer())}
async function syncMake(){const d={};for(const k of SYNC_KEYS()){const v=localStorage.getItem(k);if(v!=null)d[k]=v}
  const raw=new TextEncoder().encode(JSON.stringify({app:'hsk-vi',v:1,at:Date.now(),d}));
  if(typeof CompressionStream==='function'){try{return'HSKZ1.'+B64.enc(await gz(raw))}catch(e){}}return'HSKJ1.'+B64.enc(raw)}
async function syncRead(code){const m=String(code||'').replace(/\s+/g,'').match(/HSK([ZJ])1\.([A-Za-z0-9_-]+)/);if(!m)throw new Error('Mã không đúng. Hãy dán đủ cả đoạn mã, bắt đầu bằng HSKZ1. hoặc HSKJ1.');
  let u=B64.dec(m[2]);if(m[1]==='Z'){if(typeof DecompressionStream!=='function')throw new Error('Trình duyệt này quá cũ, không mở được mã.');u=await gz(u,true)}
  const o=JSON.parse(new TextDecoder().decode(u));if(o.app!=='hsk-vi'||!o.d)throw new Error('Đây không phải mã tiến độ của app này.');return o}
function syncSum(d){let kn=0,st=0,mins=0;try{kn=(JSON.parse(d[KEY]||'{}').known||[]).length}catch(e){}
  try{const p=JSON.parse(d[LPK]||'{}');for(const k in p)if(Array.isArray(p[k]))st+=p[k].filter(Boolean).length}catch(e){}
  try{const t=JSON.parse(d[TMK]||'{}');const walk=o=>{for(const k in o){const v=o[k];if(typeof v==='number'&&/^\d{4}-\d\d-\d\d$/.test(k))mins+=v;else if(v&&typeof v==='object')walk(v)}};walk(t)}catch(e){}
  return`${st} bước bài học đã xong, ${kn} từ đã thuộc`}
function syncApply(o){const bk={};for(const k of SYNC_KEYS()){const v=localStorage.getItem(k);if(v!=null)bk[k]=v}
  try{localStorage.setItem('sync-backup',JSON.stringify({at:Date.now(),d:bk}))}catch(e){}
  for(const k of SYNC_KEYS()){if(k in o.d)localStorage.setItem(k,o.d[k]);else localStorage.removeItem(k)}syncLock();location.reload()}
function syncLock(){try{Storage.prototype.setItem=function(){};Storage.prototype.removeItem=function(){}}catch(e){}}
function syncRender(){const box=$('syncBox');if(!box)return;let bk=null;try{bk=JSON.parse(localStorage.getItem('sync-backup')||'null')}catch(e){}
  box.innerHTML=`<p style="margin-top:0">Bản web trên Chrome, app ngoài màn hình chính và bản trên Claude <b>mỗi nơi lưu tiến độ riêng</b>. Muốn học tiếp ở chỗ khác: tạo mã ở máy đang học, rồi dán mã đó vào máy mới.</p>
  <p class="note" style="margin:0 0 10px">Máy này: ${syncSum(Object.fromEntries(SYNC_KEYS().map(k=>[k,localStorage.getItem(k)]).filter(x=>x[1]!=null)))}.</p>
  <div class="row"><button class="btn pri" id="syMake">Tạo mã chuyển tiến độ</button><button class="btn" id="syOpen">Nhập mã từ máy khác</button>${bk?'<button class="btn" id="syUndo">Hoàn tác lần nhập trước</button>':''}</div><div id="syArea"></div>`;
  const area=$('syArea');
  $('syMake').onclick=async()=>{area.innerHTML='<p class="note">Đang tạo mã…</p>';const code=await syncMake();
    area.innerHTML=`<p style="margin:12px 0 6px"><b>Mã tiến độ của bạn</b> (${code.length} ký tự). Gửi mã này sang máy kia (Zalo, ghi chú, email cho chính mình…), hoặc tải file.</p><textarea id="syCode" readonly>${esc(code)}</textarea>
    <div class="row" style="margin-top:8px"><button class="btn pri" id="syCopy">Sao chép mã</button>${navigator.share?'<button class="btn" id="syShare">Chia sẻ</button>':''}<button class="btn" id="syFile">Tải file</button></div><p class="note" id="syMsg"></p>`;
    const ta=$('syCode'),msg=$('syMsg');
    $('syCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){try{ta.focus();ta.select();ok=document.execCommand('copy')}catch(e2){}}msg.textContent=ok?'Đã sao chép. Mở app ở máy kia → Lộ trình → Nhập mã → dán vào.':'Không sao chép tự động được: bấm giữ vào ô mã → Chọn tất cả → Sao chép.'};
    const sh=$('syShare');if(sh)sh.onclick=()=>navigator.share({title:'Tiến độ học tiếng Trung',text:code}).catch(()=>{});
    $('syFile').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download='tien-do-hsk-'+today()+'.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}};
  $('syOpen').onclick=()=>{area.innerHTML=`<p style="margin:12px 0 6px"><b>Dán mã từ máy khác</b> vào ô dưới, hoặc mở file mã đã tải.</p><textarea id="syIn" placeholder="HSKZ1.…"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn pri" id="syGo">Kiểm tra mã</button><label class="btn" style="cursor:pointer">Mở file<input type="file" id="syF" accept=".txt,text/plain" hidden></label></div><div id="syRes"></div>`;
    $('syF').onchange=async e=>{const f=e.target.files[0];if(f)$('syIn').value=await f.text()};
    $('syGo').onclick=async()=>{const res=$('syRes');try{const o=await syncRead($('syIn').value);const dt=new Date(o.at);
      res.innerHTML=`<p style="margin:10px 0 6px">Mã tạo lúc <b>${dt.toLocaleString('vi-VN')}</b>: ${syncSum(o.d)}.</p><p class="note">Tiến độ trên máy này sẽ được thay bằng tiến độ trong mã (bản cũ được giữ lại để hoàn tác).</p><button class="btn pri" id="syYes">Dùng tiến độ này</button>`;
      $('syYes').onclick=()=>syncApply(o)}catch(err){res.innerHTML=`<p style="color:var(--bad)">${esc(err.message||String(err))}</p>`}}};
  const u=$('syUndo');if(u)u.onclick=()=>{if(confirm('Quay về tiến độ trước lần nhập mã gần nhất?')){const d=bk.d;localStorage.removeItem('sync-backup');for(const k of SYNC_KEYS()){if(k in d)localStorage.setItem(k,d[k]);else localStorage.removeItem(k)}syncLock();location.reload()}}}
syncRender();

/* ===== Chính tả viết tay & Sổ chữ hay sai ===== */
let WE={};try{WE=JSON.parse(localStorage.getItem('write-err-v1')||'{}')}catch(e){}
const saveWE=()=>{try{localStorage.setItem('write-err-v1',JSON.stringify(WE))}catch(e){}};
function weRec(c,ok){const r=WE[c]||(WE[c]={b:0,g:0,s:0});if(ok){r.g++;r.s=(r.s||0)+1}else{r.b++;r.s=0}r.t=Date.now();saveWE();if(typeof wdBtn==='function')wdBtn()}
const weList=()=>Object.keys(WE).filter(c=>WE[c].b>0&&(WE[c].s||0)<3).sort((a,b)=>(WE[b].b-WE[b].g*.5)-(WE[a].b-WE[a].g*.5));
function dwRun(box,items,o){const st={q:items.map(x=>({w:x,re:false})),i:0,first:{},tok:0,wr:null};const alive=()=>o.alive();
  async function show(){if(!alive())return;if(st.i>=st.q.length)return end();const it=st.q[st.i],w=it.w,cs=hanChars(w.h);let ci=0,wBad=false;
    const sz=Math.max(220,Math.min(360,(box.clientWidth||360)-24,innerHeight-380));
    box.innerHTML=`<div class="q pk">${pBar(st.i,st.q.length)}<p class="sub">${esc(o.title)} · ${st.i+1}/${st.q.length}${it.re?' · <b style="color:var(--bad)">viết lại từ sai</b>':''}</p>
    <div class="row" style="justify-content:center"><button class="btn pri" data-dw="say">▶ Nghe</button><button class="btn" data-dw="slow">Nghe chậm</button></div>
    <p style="font-size:20px;font-weight:700;margin:8px 0 2px;text-align:center">${esc(w.m||'')}</p><p class="sub" style="text-align:center;margin:0">${esc(w.p||'')}</p>
    <div class="wchars" id="dwCh" style="justify-content:center;margin:8px 0"></div>
    <div class="wpad ckpad" style="--pad:${sz}px;margin:6px auto"><svg class="tzg" viewBox="0 0 100 100" aria-hidden="true"><rect x="1" y="1" width="98" height="98"/><path d="M50 1V99M1 50H99M1 1L99 99M99 1L1 99"/></svg><div id="dwPad"></div></div>
    <p class="wstat" id="dwSt">Đang tải nét chữ…</p>
    <div class="row" style="justify-content:center"><button class="btn" data-dw="help">Không nhớ, xem cách viết</button><button class="btn pri" data-dw="next" hidden>Từ tiếp →</button></div>
    <p class="note" style="text-align:center">Tự viết không có nét mờ. Sai 3 nét hoặc phải xem cách viết thì chữ đó tính là sai và được đưa vào "Chữ hay sai".</p></div>`;
    const S=box.querySelector('#dwSt'),chips=()=>{box.querySelector('#dwCh').innerHTML=cs.map((c,i)=>`<span class="${i<ci?'ok':''} ${i===ci?'on':''}">${i<ci?esc(c):'？'}</span>`).join('')};chips();
    box.querySelector('[data-dw=say]').onclick=()=>say(w.h);box.querySelector('[data-dw=slow]').onclick=()=>say(w.h,.7);setTimeout(()=>{if(alive()&&st.q[st.i]===it)say(w.h)},250);
    let data;try{await hwLoad();data=await o.data()}catch(e){S.textContent='Chưa tải được nét chữ. Kiểm tra mạng rồi thử lại.';return}
    if(!alive()||st.q[st.i]!==it)return;
    if(cs.some(c=>!data[c])){st.i++;return show()}
    const tok=++st.tok,ink=getComputedStyle(document.body).color||'#0f1a33';let wr=null,helped=false,m=0;const live=()=>alive()&&tok===st.tok;
    function wc(){const c=cs[ci];chips();box.querySelector('#dwPad').innerHTML='';m=0;helped=false;
      wr=HanziWriter.create('dwPad',c,{width:sz,height:sz,padding:Math.round(sz*.06),showCharacter:false,showOutline:false,strokeColor:ink,outlineColor:'rgba(120,140,180,.3)',drawingColor:'#1f5be0',drawingWidth:Math.max(14,sz/22),highlightColor:'#3d8bff',strokeAnimationSpeed:1.2,delayBetweenStrokes:200,charDataLoader:(ch,f)=>f(data[ch])});
      st.wr=wr;S.className='wstat';S.textContent=`Chữ ${ci+1}/${cs.length} · tự viết, không có nét mờ`;qz()}
    function qz(){const c=cs[ci],nS=data[c].strokes.length;
      wr.quiz({showHintAfterMisses:3,leniency:1.05,highlightOnComplete:true,
        onMistake:d=>{if(!live())return;m++;S.className='wstat bad';S.textContent=`Nét ${d.strokeNum+1}/${nS} chưa đúng (sai ${m})${m>=3?' · đã hiện gợi ý':''}`},
        onCorrectStroke:d=>{if(!live())return;S.className='wstat';S.textContent=`Nét ${Math.min(d.strokeNum+2,nS)}/${nS}`},
        onComplete:()=>{if(!live())return;const good=!helped&&m<3;weRec(c,good);if(!good)wBad=true;else{WR[c]=Math.max(WR[c]||0,2);saveW()}
          ci++;if(ci<cs.length){S.className='wstat '+(good?'good':'bad');S.textContent=good?'Đúng! Chữ tiếp…':`Chữ ${c} cần luyện thêm. Chữ tiếp…`;setTimeout(()=>{if(live())wc()},850);return}
          chips();fin()}})}
    box.querySelector('[data-dw=help]').onclick=()=>{if(!wr||!live())return;helped=true;try{wr.cancelQuiz()}catch(e){}S.className='wstat bad';S.textContent=`Xem cách viết chữ ${cs[ci]} rồi viết lại theo nét mờ`;
      wr.showOutline();wr.animateCharacter({onComplete:()=>{if(!live())return;wr.hideCharacter();qz()}})};
    function fin(){const good=!wBad;track(good,w.i);if(!it.re)st.first[w.h]=good;
      if(!good&&!it.re)st.q.splice(Math.min(st.i+3,st.q.length),0,{w,re:true});
      S.className='wstat '+(good?'good':'bad');S.innerHTML=(good?'Viết đúng cả từ! ':'Có chữ viết sai, từ này sẽ quay lại để viết lại. ')+`<span class="hz" style="font-size:22px">${esc(w.h)}</span> ${esc(w.p||'')}`;
      say(w.h);box.querySelector('[data-dw=help]').hidden=true;const nx=box.querySelector('[data-dw=next]');nx.hidden=false;nx.textContent=st.i<st.q.length-1?'Từ tiếp →':'Xem kết quả';nx.onclick=()=>{st.i++;show();window.scrollTo(0,0)}}
    wc()}
  function end(){const ks=Object.keys(st.first),n=ks.length,k=ks.filter(h=>st.first[h]).length;o.onEnd({pct:n?Math.round(k/n*100):0,k,n})}
  st.stop=()=>{st.tok++;try{st.wr&&st.wr.cancelQuiz()}catch(e){}};show();return st}
/* bước Chính tả trong bài học */
function rDw(s,l){const items=X.dwItems||(X.dwItems=(()=>{const seen=new Set();return shuffle(keyW(l).filter(w=>{const cs=hanChars(w.h);if(!cs.length||cs.length>4||seen.has(w.h))return false;seen.add(w.h);return true})).slice(0,10).map(w=>({h:w.h,p:w.p,m:w.v,i:(W.find(x=>x.h===w.h)||{}).i}))})());
  const tok=LTOK;
  X.dwr=dwRun(B,items,{title:'Chính tả: nghe rồi tự viết',alive:()=>tok===LTOK&&X.dwItems===items,data:()=>strokesFor(l.stage),onEnd:r=>{const pass=r.pct>=70;if(pass)markStep(l.id,LS.i);
    B.innerHTML=pRes('Kết quả chính tả',r.pct,pass,`Tự viết đúng ngay lần đầu ${r.k}/${r.n} từ. ${pass?'Đạt!':'Cần đúng ít nhất 70%. Làm lại nhé.'} Chữ viết sai đã được đưa vào Luyện viết › Chữ hay sai.`,'');$('pAgain').onclick=()=>{X.dwItems=null;rDw(s,l)}}})}
/* tab Luyện viết: Chính tả + Chữ hay sai */
let WD=null;
function dwStop(){if(WD){WD.stop();WD=null}}
function wdBtn(){const b=$('wMode')&&$('wMode').querySelector('[data-m=err]');if(b)b.textContent='6 · Chữ hay sai ('+weList().length+')'}
function wdShow(){dwStop();wdBtn();const box=$('wDict'),err=WO.mode==='err',data=WS.data||{};let items;
  if(err){items=weList().filter(c=>data[c]).slice(0,12).map(c=>{const w=W.find(x=>x.h===c)||W.find(x=>x.h.includes(c))||{h:c,p:'',m:''};
      let p=w.p;if(w.h!==c){const sy=pySyl(w.p),cs=hanChars(w.h);p=sy.length===cs.length?sy[cs.indexOf(c)]:''}
      return{h:c,p,m:w.h===c?w.m:`chữ thiếu trong 「${w.h.split(c).join('＿')}」 · ${w.m}`,i:w.i}});
    if(!items.length){box.innerHTML='<div class="panel" style="text-align:center"><b>Chưa có chữ hay sai 🎉</b><p class="note">Khi bạn tự viết sai một chữ (ở bài học, Chính tả, Tự viết hoặc Kiểm tra), chữ đó sẽ vào đây. Viết đúng 3 lần liên tiếp thì chữ rời khỏi danh sách.</p></div>';return}
    items=items.concat(shuffle(items.slice()))}
  else{const weak=new Set(weList());const L=WS.list.filter(w=>hanChars(w.h).length<=4);
    items=L.map(w=>[(hanChars(w.h).some(c=>weak.has(c))?-2:0)+((WR[w.h]||0)>=2?1:0)+Math.random(),w]).sort((a,b)=>a[0]-b[0]).slice(0,10).map(x=>({h:x[1].h,p:x[1].p,m:x[1].m,i:x[1].i}));
    if(!items.length){box.innerHTML='<p class="note">Chưa có từ để luyện.</p>';return}}
  const tk=WS.tok;
  WD=dwRun(box,items,{title:err?'Chữ hay sai':'Chính tả',alive:()=>WS.tok===tk&&S.tab==='write',data:()=>Promise.resolve(data),onEnd:r=>{
    box.innerHTML=`<div class="q pk" style="text-align:center"><p class="sub">Kết quả ${err?'luyện chữ hay sai':'chính tả'}</p><div class="pkbig" style="color:${r.pct>=70?'var(--ok)':'var(--bad)'}">${r.k}/${r.n}</div><p>${err?`Còn ${weList().length} chữ hay sai. Mỗi chữ cần viết đúng 3 lần liên tiếp mới rời danh sách.`:'từ tự viết đúng ngay lần đầu'}</p><div class="row" style="justify-content:center"><button class="btn pri" id="wdAgain">Lượt mới</button></div></div>`;$('wdAgain').onclick=wdShow;wdBtn()}})}
setTimeout(wdBtn,0);

/* ===== Bài tập thêm từ bài đọc (không tính mở khoá) ===== */
let XT={};try{XT=JSON.parse(localStorage.getItem('xtra-v1')||'{}')}catch(e){}
const saveXT=()=>{try{localStorage.setItem('xtra-v1',JSON.stringify(XT))}catch(e){}};
const xtRd=l=>{const s=l&&l.steps.find(x=>x.t==='rd');return s?s.rd:null};
const XTT=[['ds','✅','Đúng hay sai','Đọc câu nói về bài đọc, chọn đúng hay sai','Đọc hiểu'],
 ['tn','🔘','Trắc nghiệm','Chọn đáp án đúng: câu hỏi bài đọc, ai nói câu này, câu này nghĩa là gì','Đọc hiểu'],
 ['tl','✍️','Viết câu trả lời','Đọc câu hỏi về bài đọc, gõ câu trả lời bằng chữ Hán','Đọc hiểu'],
 ['dt','🧩','Chọn từ điền chỗ trống','Trắc nghiệm chọn từ còn thiếu điền vào câu của bài đọc','Từ và câu'],
 ['sw','🔤','Sắp xếp từ thành câu','Các từ bị xáo lộn, xếp lại thành câu hoàn chỉnh','Từ và câu'],
 ['sx','🔀','Sắp xếp hội thoại','Xếp các câu bị xáo trộn về đúng thứ tự trong bài','Từ và câu'],
 ['py','🔡','Viết phiên âm','Cho câu chữ Hán, viết pinyin có thanh điệu','Viết'],
 ['hz','🀄','Viết chữ Hán từ phiên âm','Cho pinyin, gõ lại câu bằng chữ Hán','Viết'],
 ['vc','📝','Viết câu','Nhìn nghĩa tiếng Việt, viết lại câu trong bài đọc','Viết'],
 ['nc','🎧','Nghe chép','Nghe một câu trong bài đọc rồi chép lại','Viết'],
 ['lp','👂','Nghe chọn phiên âm','Nghe từ, chọn pinyin đúng trong các pinyin na ná (sai thanh, sai âm đầu, âm cuối)','Từ vựng'],
 ['nw','📖','Chọn nghĩa của từ','Nhìn từ tiếng Trung, chọn nghĩa tiếng Việt đúng','Từ vựng'],
 ['tr','🇻🇳','Dịch câu sang tiếng Việt','Đọc câu tiếng Trung, tự gõ bản dịch tiếng Việt rồi so với bản mẫu','Đọc hiểu'],
 ['dv','🎭','Đóng vai','Nhập vai một nhân vật, nghe người kia nói rồi tự nói / gõ lời của mình','Nói'],
 ['hn','🎧','Nghe hội thoại ngắn, trả lời','Nghe 2 người nói (chữ ẩn, nghe tối đa 2 lần) rồi chọn đáp án, giống đề nghe HSK','Luyện thi · Nghe'],
 ['hd','📻','Nghe đoạn dài, trả lời nhiều câu','Nghe cả đoạn (tối đa 2 lần), mỗi đoạn 4–5 câu hỏi','Luyện thi · Nghe'],
 ['gh','🔗','Ghép câu hỏi với câu trả lời','Mỗi lượt 5 câu hỏi và 5 câu trả lời bị xáo, ghép đúng cặp','Luyện thi · Đọc'],
 ['dg','⏱️','Đọc hiểu có tính giờ','Đọc đoạn văn dùng từ đã học, không pinyin, trả lời câu hỏi trong thời gian giới hạn','Luyện thi · Đọc'],
 ['dc','✏️','Dùng từ cho sẵn đặt câu','Đặt câu với từ của bài, Claude chấm và sửa (nếu có)','Luyện thi · Viết'],
 ['sc','🔍','Tìm và sửa câu sai','Câu có một lỗi (trật tự từ / lượng từ), viết lại câu đúng','Luyện thi · Viết'],
 ['vd','📄','Viết đoạn văn ngắn theo đề','6 đề, mỗi đề 5 câu theo từ gợi ý, cuối mỗi đề xem lại cả đoạn văn','Luyện thi · Viết'],
 ['sh','🔁','Nghe rồi nhắc lại','Nghe câu (chữ ẩn), nói lặp lại, máy chấm độ khớp, giống phần 1 thi nói HSKK','Luyện thi · Nói'],
 ['kl','🗣️','Kể lại bài đọc','Theo nghĩa tiếng Việt và từ gợi ý, nói lại từng câu của bài đọc','Luyện thi · Nói'],
 ['hm','💬','Trả lời câu hỏi bằng lời nói','Nghe câu hỏi, nói câu trả lời của bạn, Claude nhận xét (nếu có)','Luyện thi · Nói'],
 ['de','📋','Đề thi thử (10 đề)','10 đề, mỗi đề Nghe 10 · Đọc 10 · Viết 5 · Nói 5 câu, tính giờ 30 phút, chấm điểm từng kỹ năng','Luyện thi · Đề thi thử']];
function xtLines(R){return R.t.map(x=>{const m=x.h.match(/^([^：“"]{1,6})：(.*)$/);const sp=m&&!/说$/.test(m[1])&&!/^["“]/.test(m[2])?m[1]:null;
  const cut=s=>s.replace(/^[^:]{1,24}:\s*/,'');return{sp,h:sp?m[2]:x.h,p:sp?cut(x.p):x.p,v:sp?cut(x.v):x.v,full:x}})}
const xtHan=s=>(s.match(/[\u3400-\u9fff]/g)||[]).length;
const XN=30;
function xtTake(a,n){if(!a.length)return[];let out=[];while(out.length<n){let b=shuffle(a.slice());if(out.length&&b.length>1&&b[0]===out[out.length-1])b.push(b.shift());out=out.concat(b)}return out.slice(0,n)}
function xtPool(l,L){const m=new Map();const add=(x,src)=>{if(!x||!x.h||!xtHan(x.h))return;const k=cwNorm(x.h);if(!m.has(k))m.set(k,Object.assign({full:{h:x.h,p:x.p,v:x.v}},x,{src}))};
  L.forEach(x=>add(x,'rd'));xtSents(L).forEach(x=>add(x,'rd'));
  l.steps.forEach(s=>{if(s.t==='lines'||s.t==='compose')s.items.forEach(x=>add(x,'ln'));if(s.t==='gram')s.items.forEach(g=>(g.ex||[]).forEach(x=>add(x,'gr')));if(s.t==='dialog')s.turns.forEach(t=>{add(t,'dl');add(t.a,'dl')})});return[...m.values()]}
const XSRC={rd:'bài đọc',ln:'câu mẫu',gr:'ví dụ ngữ pháp',dl:'hội thoại của bài'};
function xtSave(l,k,pct){const o=XT[l.id]||(XT[l.id]={});o[k]=Math.max(o[k]||0,pct);saveXT()}
function xtEnd(l,k,ok,n,extra){const pct=n?Math.round(ok/n*100):0;xtSave(l,k,pct);const t=XTT.find(x=>x[0]===k);
  B.innerHTML=`<div class="q pk" style="text-align:center"><p class="sub">Bài tập thêm · ${t[2]}</p><div class="pkbig" style="color:${pct>=80?'var(--ok)':'var(--bad)'}">${pct}%</div><p>${ok}/${n} đúng. ${pct>=80?'Rất tốt!':'Làm lại thêm lần nữa cho chắc nhé.'} Điểm cao nhất: ${XT[l.id][k]}%.</p>${extra||''}
  <div class="row" style="justify-content:center"><button class="btn" data-xg="${k}">Làm lại</button><button class="btn pri" data-xg="menu">Bài tập thêm khác</button></div></div>`}
function rXtra(l){const R=xtRd(l);
  if(!R){B.innerHTML='<p class="note">Bài này chưa có bài đọc nên chưa có bài tập thêm.</p>';return}
  const o=XT[l.id]||{};
  B.innerHTML=`<div class="q pk"><p class="sub">★ Bài tập thêm từ bài đọc</p><p class="note" style="margin:4px 0 12px">Luyện thêm xoay quanh bài đọc đầu bài để nhớ chắc. <b>Không bắt buộc</b>, không tính vào phần mở khoá bài sau. Mỗi phần <b>30 câu</b>, lấy từ bài đọc, câu mẫu, ví dụ ngữ pháp và hội thoại của bài. Làm bao nhiêu lần cũng được, app lưu điểm cao nhất.</p>
  ${['Từ vựng','Đọc hiểu','Từ và câu','Viết','Nói','Luyện thi · Nghe','Luyện thi · Đọc','Luyện thi · Viết','Luyện thi · Nói','Luyện thi · Đề thi thử'].map(g=>`<h3 class="xth">${g}</h3><div class="xtgrid">${XTT.filter(t=>t[4]===g).map(t=>`<button class="xtcard" data-xg="${t[0]}"><b>${t[1]} ${t[2]}</b><span>${t[3]}</span><i style="color:${(o[t[0]]||0)>=80?'var(--ok)':'var(--mute)'}">${o[t[0]]!=null?'Cao nhất '+o[t[0]]+'%':'Chưa làm'}</i></button>`).join('')}</div>`).join('')}</div>`}
function xtGo(l,k){cleanup();const R=xtRd(l),L=xtLines(R),P=xtPool(l,L),tok=LTOK,alive=()=>tok===LTOK&&LS.x;window.scrollTo(0,0);
  if(k==='menu')return rXtra(l);
  const hd=(i,n,ok)=>`<div class="ckhead"><span>${XTT.find(x=>x[0]===k)[2]} · <b>${i+1}/${n}</b></span><span>Đúng ${ok}</span></div>`;
  if(k==='vc'||k==='nc'){const items=xtTake(P.filter(x=>{const n=xtHan(x.h);return n>=3&&n<=(k==='nc'?18:24)}),XN).map(x=>({h:x.h,p:x.p,v:x.v||x.full.v}));let i=0,ok=0;
    const step=()=>{if(!alive())return;if(i>=items.length)return xtEnd(l,k,ok,items.length);const q=items[i];const wrap=document.createElement('div');wrap.className='q mcq';B.innerHTML='';B.appendChild(wrap);let r=null;
      cwRun(wrap,hd(i,items.length,ok),q,(x,self)=>{if(self){if(r===false){r=true;ok++}return}r=x;if(x)ok++;track(x)},()=>{i++;step();window.scrollTo(0,0)},i===items.length-1,k==='nc')};return step()}
  if(k==='dt'){const ws=allW(l).filter(w=>xtHan(w.h)>=1&&!/[\s，]/.test(w.h));const items=[];
    xtTake(P.filter(x=>xtHan(x.h)>=4),XN*8).forEach(x=>{if(items.length>=XN)return;const c=shuffle(ws.filter(w=>x.h.includes(w.h))).sort((a,b)=>b.h.length-a.h.length)[0];if(!c)return;
      const pool=shuffle(ws.filter(w=>w.h!==c.h&&w.h.length===c.h.length&&!x.h.includes(w.h)));if(pool.length<3)return;if(items.length<XN*0.9&&items.some(y=>y.x===x&&y.w.h===c.h))return;items.push({x,w:c,opts:shuffle([c].concat(pool.slice(0,3)))})});
    let i=0,ok=0;const step=()=>{if(!alive())return;if(i>=items.length)return xtEnd(l,k,ok,items.length);const q=items[i];let ans=false;
      B.innerHTML=`<div class="q mcq">${hd(i,items.length,ok)}<p class="sub">Chọn từ đúng điền vào chỗ trống:</p><div class="sent hz" style="font-size:26px;line-height:1.7">${esc(q.x.h.replace(q.w.h,'＿'.repeat(q.w.h.length)))}</div><p class="sub">${esc(q.x.v||q.x.full.v)}</p>
      <div class="opts">${q.opts.map((o,j)=>`<button class="btn" data-xo="${j}" style="font-size:22px"><span class="hz">${esc(o.h)}</span></button>`).join('')}</div><div class="fb" id="xtFb"></div><div class="row" style="justify-content:center"><button class="btn pri" id="xtNx" hidden>${i<items.length-1?'Câu tiếp →':'Xem kết quả'}</button></div></div>`;
      B.querySelectorAll('[data-xo]').forEach(b=>b.onclick=()=>{if(ans)return;ans=true;const o=q.opts[+b.dataset.xo],g=o===q.w;if(g)ok++;track(g);
        B.querySelectorAll('[data-xo]').forEach(x=>{const y=q.opts[+x.dataset.xo];if(y===q.w)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
        $('xtFb').innerHTML=`<span style="color:${g?'var(--ok)':'var(--bad)'}">${g?'Đúng!':'Chưa đúng.'}</span> <span class="hz">${esc(q.w.h)}</span> ${esc(q.w.p)} · ${esc(q.w.v)}<div class="hz" style="margin-top:6px">${esc(q.x.h)}</div><div class="py">${esc(q.x.p)}</div>`;say(q.x.h);$('xtNx').hidden=false});
      $('xtNx').onclick=()=>{i++;step()}};return step()}
  if(k==='sx'){const W2=[];for(let s=0;s+4<=L.length;s++)W2.push(L.slice(s,s+4));l.steps.filter(x=>x.t==='dialog').forEach(d=>{const seq=[];d.turns.forEach(t=>{seq.push({h:t.h,p:t.p,v:t.v,full:t});if(t.a)seq.push({h:t.a.h,p:t.a.p,v:t.a.v,full:t.a})});for(let s=0;s+3<=seq.length;s+=2)W2.push(seq.slice(s,s+(seq.length-s>=4?4:3)))});
    const rounds=xtTake(W2,XN);let i=0,ok=0;
    const step=()=>{if(!alive())return;if(i>=rounds.length)return xtEnd(l,k,ok,rounds.length);const rr=rounds[i],ord=shuffle(rr.map((_,j)=>j));let got=0,bad=0;
      const draw=()=>{B.innerHTML=`<div class="q mcq">${hd(i,rounds.length,ok)}<p class="sub">Chạm các câu theo đúng thứ tự trong bài đọc (${got}/${rr.length}):</p>
        <div class="xtord">${rr.slice(0,got).map(x=>`<div class="xtok"><span class="hz">${esc(x.full.h)}</span><small>${esc(x.full.v)}</small></div>`).join('')}</div>
        <div class="xtpool">${ord.filter(j=>j>=got).map(j=>`<button class="btn xtline" data-xs="${j}"><span class="hz">${esc(rr[j].full.h)}</span></button>`).join('')}</div>
        <div class="fb" id="xtFb">${bad?`<span style="color:var(--bad)">Sai ${bad} lần</span>`:''}</div>${got>=rr.length?`<div class="row" style="justify-content:center"><button class="btn pri" id="xtNx">${i<rounds.length-1?'Lượt tiếp →':'Xem kết quả'}</button></div>`:''}</div>`;
        B.querySelectorAll('[data-xs]').forEach(b=>b.onclick=()=>{const j=+b.dataset.xs;if(j===got){got++;say(rr[j].h);if(got>=rr.length){const g=!bad;if(g)ok++;track(g)}draw()}else{bad++;b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),500);const f=$('xtFb');if(f)f.innerHTML=`<span style="color:var(--bad)">Chưa đúng, thử câu khác. Sai ${bad} lần</span>`}});
        const nx=$('xtNx');if(nx)nx.onclick=()=>{i++;step()}};draw()};return step()}
  if(k==='tl'){const items=R.q.map(q=>({q:{h:q.h,p:q.p,v:q.v},a:q.opts.find(o=>o.ok).t,short:true}));
    L.forEach((x,j)=>{const y=L[j+1];if(x.sp&&y&&y.sp&&y.sp!==x.sp&&/[？?]$/.test(x.h)&&xtHan(y.h)<=26)items.push({q:{h:x.h,p:x.p,v:x.v},a:y.h,ap:y.p,av:y.v,who:x.sp+' hỏi '+y.sp})});
    l.steps.filter(x=>x.t==='dialog').forEach(d=>d.turns.forEach(t=>{if(t.a&&/[？?]/.test(t.h))items.push({q:{h:t.h,p:t.p,v:t.v},a:t.a.h,ap:t.a.p,av:t.a.v,keys:t.keys})}));
    const list=items.slice(0,R.q.length).concat(xtTake(items.slice(R.q.length),XN-R.q.length));let i=0,ok=0;
    const step=()=>{if(!alive())return;if(i>=list.length)return xtEnd(l,k,ok,list.length);const q=list[i];let done=false,res=null;
      const draw=(fb)=>{const v=$('xtIn')?$('xtIn').value:'';B.innerHTML=`<div class="q mcq">${hd(i,list.length,ok)}<p class="sub">${q.who?esc(q.who)+'. Bạn hãy viết câu trả lời thay '+esc(q.who.split(' hỏi ')[1])+':':q.keys?'Trả lời câu hỏi này bằng chữ Hán (trả lời đúng ý là được):':'Trả lời câu hỏi về bài đọc bằng chữ Hán:'}</p>
        <div class="row" style="justify-content:center;align-items:center"><div class="hz" style="font-size:26px">${esc(q.q.h)}</div><button class="btn" data-say="${esc(q.q.h)}">▶</button></div><p class="sub" style="margin:2px 0">${esc(q.q.p)}</p><p class="sub">${esc(q.q.v)}</p>
        <input id="xtIn" class="cwin" type="text" lang="zh-CN" autocomplete="off" placeholder="Gõ câu trả lời bằng chữ Hán…" style="width:100%;font-size:22px;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:inherit" ${done?'disabled':''}>
        ${fb||''}<div class="row" style="justify-content:center;margin-top:10px">${done?(res?'':'<button class="btn" id="xtSelf">Tôi viết đúng ý</button>')+`<button class="btn pri" id="xtNx">${i<list.length-1?'Câu tiếp →':'Xem kết quả'}</button>`:'<button class="btn" id="xtShow">Không biết · xem đáp án</button><button class="btn pri" id="xtOk">Kiểm tra</button>'}</div>
        <details style="margin-top:12px;text-align:left"><summary style="cursor:pointer">Xem lại bài đọc</summary><div class="panel" style="margin-top:8px">${R.t.map(x=>`<div class="hz" style="font-size:19px;padding:4px 0">${esc(x.h)}</div>`).join('')}</div></details></div>`;
        const inp=$('xtIn');inp.value=v;if(!done){inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}};$('xtOk').onclick=check;$('xtShow').onclick=()=>fin(false,'')}
        else{$('xtNx').onclick=()=>{i++;step()};const sf=$('xtSelf');if(sf)sf.onclick=()=>{ok++;res=true;sf.remove()}}};
      const fin=(g,said)=>{done=true;res=g;if(g)ok++;track(g);say(q.a);draw(`<div class="fb" style="text-align:left"><b style="color:${g?'var(--ok)':'var(--bad)'}">${g?'Đúng!':said?'Chưa khớp đáp án. Nếu bạn viết đúng ý theo cách khác, bấm "Tôi viết đúng ý".':'Đáp án:'}</b><div class="hz" style="font-size:22px;margin-top:4px">${esc(q.a)}</div>${q.ap?`<div class="py">${esc(q.ap)}</div><div class="vi">${esc(q.av)}</div>`:''}</div>`)};
      const check=()=>{const v=($('xtIn').value||'').trim();if(!v)return;const n=cwNorm(v),a=cwNorm(q.a);const g=n.includes(a)||(a.length>2&&a.includes(n)&&n.length>=a.length*.7)||lcsMarks(q.a,v).pct>=(q.short?70:60)||(!!q.keys&&n.length>=3&&q.keys.some(k=>k&&n.includes(cwNorm(k)))&&lcsMarks(q.a,v).pct>=40);fin(g,v)};
      draw();setTimeout(()=>{if(alive())say(q.q.h)},300)};return step()}
  {const m=/^de(\d+)$/.exec(k);if(m)return xtSkill(l,'de',R,L,P,alive,+m[1])}
  if(['hn','hd','gh','dg','dc','sc','vd','sh','kl','hm','de'].includes(k))return xtSkill(l,k,R,L,P,alive);
  if(['ds','tn','sw','py','hz','lp','nw','tr'].includes(k))return xtExtra(l,k,R,L,alive,hd);
  if(k==='dv'){const cnt={};L.forEach(x=>{if(x.sp)cnt[x.sp]=(cnt[x.sp]||0)+1});const roles=Object.keys(cnt).filter(s=>cnt[s]>=2).sort((a,b)=>cnt[b]-cnt[a]).slice(0,4);
    const start=me=>{const D=L.filter(x=>x.sp),T=[];l.steps.filter(x=>x.t==='dialog').forEach(d=>d.turns.forEach(t=>{if(t.a)T.push(t)}));let mine=D.filter(x=>x.sp===me).length;const ext=[];
      if(T.length)for(const t of xtTake(T,Math.max(0,XN-mine))){ext.push({sp:'朋友',h:t.h,p:t.p,v:t.v},{sp:me,h:t.a.h,p:t.a.p,v:t.a.v});mine++}xtRole(l,me,D.concat(ext),tok)};
    if(!roles.length)return start('我');
    B.innerHTML=`<div class="q pk" style="text-align:center"><p class="sub">🎭 Đóng vai</p><p>Bạn muốn đóng vai ai? App sẽ đọc lời các nhân vật khác, đến lượt bạn thì app chỉ hiện nghĩa tiếng Việt, bạn tự nói${dict?' (bấm micro)':''} hoặc gõ câu tiếng Trung.</p>
      <div class="row" style="justify-content:center;flex-wrap:wrap">${roles.map(r=>`<button class="btn pri" data-xr="${esc(r)}" style="font-size:20px"><span class="hz">${esc(r)}</span> (${cnt[r]} câu)</button>`).join('')}</div></div>`;
    B.querySelectorAll('[data-xr]').forEach(b=>b.onclick=()=>start(b.dataset.xr))}}
function xtRole(l,me,D,tok){const alive=()=>tok===LTOK&&LS.x;let i=0,ok=0,n=0;const log=[];
  const view=(dock)=>{B.innerHTML=`<div class="q mcq" style="text-align:left"><div class="ckhead"><span>🎭 Bạn là <b class="hz">${esc(me)}</b> · lượt nói ${n+1}/${D.filter(x=>x.sp===me).length}</span><span>Đúng ${ok}/${n}</span></div><div class="chat" style="max-height:none;min-height:0;height:auto">${log.map(x=>x.me?`<div class="msg me"><div class="bub"><div class="hz">${esc(x.said||'…')}</div></div>${x.fb}</div>`:`<div class="msg ai"><div class="av hz">${esc(x.sp.slice(-1))}</div><div class="bub"><small>${esc(x.sp)}</small><div class="hz">${esc(x.h)}</div><div class="py">${esc(x.p)}</div><div class="vi">${esc(x.v)}</div><div class="bact"><button data-say="${esc(x.h)}">Nghe lại</button></div></div></div>`).join('')}</div>${dock||''}</div>`;const c=B.querySelector('.chat');if(c&&c.lastElementChild)c.lastElementChild.scrollIntoView({block:'nearest'})};
  const nextT=async()=>{if(!alive())return;if(i>=D.length){return xtEnd(l,'dv',ok,n,`<p class="note">Thử đóng vai nhân vật khác để luyện cả hai phía của hội thoại.</p>`)}
    const x=D[i];if(x.sp!==me){log.push(x);view('<p class="wstat">Đang nghe…</p>');await Promise.resolve(say(x.h)).catch(()=>{});await wait(300);if(!alive())return;i++;return nextT()}
    turn(x)};
  const turn=x=>{let said='',live=false,done=false;
    const dock=(msg,cls)=>`<div class="panel" style="margin-top:10px"><p class="sub">Đến lượt bạn nói (${esc(me)}):</p><p style="font-size:20px;font-weight:700">${esc(x.v)}</p>
      ${done?'':`<input id="xtIn" type="text" lang="zh-CN" autocomplete="off" placeholder="Gõ câu tiếng Trung…" style="width:100%;font-size:20px;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:inherit">`}
      <p class="wstat ${cls||''}">${msg||''}</p><div class="row" style="justify-content:center;flex-wrap:wrap">${done?`<button class="btn" data-say="${esc(x.h)}">Nghe mẫu</button><button class="btn pri" id="xtNx">Tiếp →</button>`:`${dict?`<button class="btn pri" id="xtMic">${live?'⏹ Dừng':'🎤 Nói'}</button>`:''}<button class="btn" id="xtHint">Gợi ý</button><button class="btn" id="xtSkip">Không nhớ · xem câu</button><button class="btn pri" id="xtOk">Gửi</button>`}</div></div>`;
    const bind=()=>{if(done){$('xtNx').onclick=()=>{i++;nextT()};return}
      const inp=$('xtIn');inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();grade(inp.value)}};$('xtOk').onclick=()=>grade(inp.value);
      $('xtSkip').onclick=()=>fin(false,'');$('xtHint').onclick=()=>{const s=B.querySelector('.wstat');s.innerHTML=`Gợi ý: <span class="hz">${esc(x.h.slice(0,Math.max(2,Math.ceil(x.h.length/3))))}…</span> ${esc(x.p.split(' ').slice(0,3).join(' '))}…`};
      const m=$('xtMic');if(m)m.onclick=()=>{if(live){dict.stop().catch(()=>{});return}said='';try{speechSynthesis.cancel()}catch(e){}
        lRoute=(t,v)=>{if(t==='p'){const s=B.querySelector('.wstat');if(s)s.textContent='… '+said+v}else if(t==='f')said+=v;else if(t==='s'){live=lLive=v==='listening';if(live){view(dock('Đang nghe…'));bind()}else{lRoute=null;if(!said){view(dock('Chưa nghe thấy, bấm nói lại.','bad'));bind();return}grade(said)}}};
        dict.start().catch(()=>{lRoute=null;view(dock('Chưa bật được micro, hãy gõ câu.','bad'));bind()})}};
    const fin=(g,s)=>{done=true;n++;if(g)ok++;track(g);const pct=s?lcsMarks(x.h,s).pct:0;
      log.push({me:1,said:s||'(không nhớ)',fb:`<div class="cfb ${g?'good':'bad'}">${g?'Tốt!':'Câu đúng:'} ${s?pct+'% ':''}<div class="hz cfix">${esc(x.h)}</div>${esc(x.p)}</div>`});view(dock(g?'Đúng ý!':'Nghe mẫu rồi nói lại vài lần nhé.',g?'good':'bad'));bind();say(x.h)};
    const grade=s=>{s=(s||'').trim();if(!s)return;fin(lcsMarks(x.h,s).pct>=60,s)};
    view(dock());bind()};
  nextT()}
function xtMcq(l,k,items,alive,hd){let i=0,ok=0;const step=()=>{if(!alive())return;if(i>=items.length)return xtEnd(l,k,ok,items.length);const q=items[i];let ans=false;
  B.innerHTML=`<div class="q mcq">${hd(i,items.length,ok)}${q.ask}<div class="opts">${q.opts.map((o,j)=>`<button class="btn" data-xo="${j}" style="font-size:${o.big?22:18}px;white-space:normal;height:auto">${o.hz?`<span class="hz">${esc(o.t)}</span>`:esc(o.t)}</button>`).join('')}</div><div class="fb" id="xtFb" style="text-align:left"></div><div class="row" style="justify-content:center"><button class="btn pri" id="xtNx" hidden>${i<items.length-1?'Câu tiếp →':'Xem kết quả'}</button></div></div>`;
  B.querySelectorAll('[data-xo]').forEach(b=>b.onclick=()=>{if(ans)return;ans=true;const o=q.opts[+b.dataset.xo],g=!!o.ok;if(g)ok++;track(g);
    B.querySelectorAll('[data-xo]').forEach(x=>{const y=q.opts[+x.dataset.xo];if(y.ok)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
    $('xtFb').innerHTML=`<b style="color:${g?'var(--ok)':'var(--bad)'}">${g?'Đúng!':'Chưa đúng.'}</b> ${q.fb||''}`;if(q.say)say(q.say);$('xtNx').hidden=false});
  $('xtNx').onclick=()=>{i++;step();window.scrollTo(0,0)};if(q.auto)setTimeout(()=>{if(alive())say(q.auto)},300)};step()}
const xtLineH=x=>`<div class="hz" style="font-size:21px;margin-top:6px">${esc(x.full.h)}</div><div class="py">${esc(x.full.p)}</div><div class="vi">${esc(x.full.v)}</div>`;
const xtPyN=s=>String(s||'').toLowerCase().normalize('NFC').replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü0-9]/g,'').replace(/yí|yì/g,'yī').replace(/bú/g,'bù');
const xtPyIn=s=>xtPyN(pyIn(String(s||'').replace(/[，。！？,.!?:：；;“”"]/g,' ')));
function xtSents(L){const out=[];L.forEach(x=>{const hs=x.h.split(/(?<=[。！？][”"]?)/).map(s=>s.trim()).filter(s=>xtHan(s)),ps=x.p.split(/(?<=[.!?][”"]?)\s+/).map(s=>s.trim()).filter(Boolean);
  if(hs.length>1&&hs.length===ps.length)hs.forEach((h,j)=>out.push({sp:x.sp,h:h.replace(/^[“"]|[”"]$/g,''),p:ps[j].replace(/^[“"]|[”"]$/g,''),v:'',full:x}));else out.push(x)});return out}
function xtExtra(l,k,R,L,alive,hd){const SS=xtSents(L);const ws=allW(l).filter(w=>xtHan(w.h)>=1&&!/[\s，]/.test(w.h));
  if(k==='lp'||k==='nw'){const W0=allW(l).filter(w=>w.h&&w.p&&w.v&&xtHan(w.h));const uniq=[...new Map(W0.map(w=>[w.h,w])).values()];const items=[];
    xtTake(uniq,XN).forEach(w=>{if(k==='lp'){const T=pyT(w.p);let vs=pyVariants(w.p).filter(v=>pyT(v)!==T);vs=[...new Set(vs)].slice(0,3);
        if(vs.length<3)vs=vs.concat(shuffle(uniq.filter(o=>o.h!==w.h&&pyT(o.p)!==T&&o.h.length===w.h.length).map(o=>o.p))).filter((v,i,a)=>a.indexOf(v)===i).slice(0,3);
        items.push({ask:`<p class="sub">Nghe rồi chọn phiên âm đúng của từ:</p><div class="row" style="justify-content:center"><button class="btn pri" data-say="${esc(w.h)}" style="font-size:20px">▶ Nghe</button><button class="btn" data-slow="${esc(w.h)}">Nghe chậm</button></div>`,
          opts:shuffle([{t:w.p,ok:1,big:1}].concat(vs.map(t=>({t,big:1})))),fb:`<span class="hz" style="font-size:24px">${esc(w.h)}</span> <span style="font-size:20px">${pyHtml(w.p)}</span> · ${esc(w.v)}`,say:w.h,auto:w.h})}
      else{const same=uniq.filter(o=>o.h!==w.h&&o.v!==w.v);const pref=shuffle(same.filter(o=>o.h.length===w.h.length)).concat(shuffle(same.filter(o=>o.h.length!==w.h.length)));const ds=[];pref.forEach(o=>{if(ds.length<3&&!ds.some(d=>d.v===o.v))ds.push(o)});
        items.push({ask:`<p class="sub">Chọn nghĩa đúng của từ:</p><div class="hz" style="font-size:44px;text-align:center">${esc(w.h)}</div>`,opts:shuffle([{t:w.v,ok:1}].concat(ds.map(o=>({t:o.v})))),fb:`<span class="hz" style="font-size:24px">${esc(w.h)}</span> ${pyHtml(w.p)} · ${esc(w.v)}`,say:w.h})}});
    return xtMcq(l,k,items,alive,hd)}
  if(k==='tr'){const items=xtTake(xtPool(l,L).filter(x=>xtHan(x.h)>=3&&x.v),XN);let i=0,ok=0;
    const vn=s=>String(s||'').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean);
    const step=()=>{if(!alive())return;if(i>=items.length)return xtEnd(l,k,ok,items.length);const x=items[i];let done=false,res=null,fb='';
      const draw=()=>{const v=$('xtIn')?$('xtIn').value:'';B.innerHTML=`<div class="q mcq">${hd(i,items.length,ok)}<p class="sub">Dịch câu sau sang tiếng Việt:</p><div class="row" style="justify-content:center;align-items:center"><div class="sent hz" style="font-size:26px">${esc(x.h)}</div><button class="btn" data-say="${esc(x.h)}">▶</button></div>
        <details><summary class="sub" style="cursor:pointer">Xem pinyin</summary><div style="font-size:19px">${pyHtml(x.p)||esc(x.p)}</div></details>
        <textarea id="xtIn" rows="2" placeholder="Gõ bản dịch tiếng Việt…" style="width:100%;font-size:19px;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:inherit;margin-top:8px" ${done?'disabled':''}></textarea>
        <div class="fb" style="text-align:left">${fb}</div><div class="row" style="justify-content:center;margin-top:8px">${done?(res===null?'<button class="btn" id="xtNo">Chưa đúng ý</button><button class="btn pri" id="xtYes">Tôi dịch đúng ý</button>':`<button class="btn pri" id="xtNx">${i<items.length-1?'Câu tiếp →':'Xem kết quả'}</button>`):'<button class="btn" id="xtShow">Không biết · xem bản dịch</button><button class="btn pri" id="xtOk">Kiểm tra</button>'}</div></div>`;
        const inp=$('xtIn');inp.value=v;
        if(!done){$('xtOk').onclick=check;$('xtShow').onclick=()=>{inp.value=inp.value||'';judge(false,'Bản dịch mẫu:')};inp.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();check()}};return}
        if(res===null){$('xtYes').onclick=()=>set(true);$('xtNo').onclick=()=>set(false)}else $('xtNx').onclick=()=>{i++;step();window.scrollTo(0,0)}};
      const show=msg=>`<b>${msg}</b><div class="vi" style="font-size:19px;margin-top:4px">${esc(x.v)}</div><div class="py">${esc(x.p)}</div>`;
      const set=g=>{res=g;if(g)ok++;track(g);fb=show(g?'✓ Tính là đúng.':'✗ Tính là chưa đúng. Đọc kỹ bản mẫu:');draw()};
      const judge=(g,msg)=>{done=true;say(x.h);if(g===false&&msg){set(false);fb=show(msg);draw();return}};
      const check=()=>{const v=$('xtIn').value.trim();if(!v)return;done=true;say(x.h);const a=vn(v),t=vn(x.v),hit=t.filter(w=>a.includes(w)).length,pct=t.length?Math.round(hit/t.length*100):0;
        if(pct>=70){fb='';set(true);fb=show(`Đúng ý (trùng ${pct}% từ với bản mẫu).`);draw()}else{fb=show(`Trùng ${pct}% từ với bản mẫu. Dịch khác chữ vẫn có thể đúng ý, bạn tự chấm:`);draw()}};
      draw()};return step()}
  if(k==='ds'){const P=xtPool(l,L);const items=[];xtTake(P.filter(x=>xtHan(x.h)>=4),XN).forEach((x,n)=>{if(items.length>=XN)return;let st=null,truth=n%2===0;
      if(!truth){if(x.sp&&rnd(2)){const o=shuffle([...new Set(L.filter(y=>y.sp&&y.sp!==x.sp).map(y=>y.sp))])[0];if(o)st=`${o}说：“${x.h}”`}
        if(!st){const c=shuffle(ws.filter(w=>x.h.includes(w.h)&&xtHan(w.h)>=1)).sort((a,b)=>b.h.length-a.h.length)[0];const r=c&&shuffle(ws.filter(w=>w.h!==c.h&&w.h.length===c.h.length&&!x.h.includes(w.h)))[0];if(r)st=(x.sp?`${x.sp}说：“`:'')+x.h.replace(c.h,r.h)+(x.sp?'”':'')}
        if(!st)truth=true}
      if(truth)st=(x.sp?`${x.sp}说：“`:'')+x.h+(x.sp?'”':'');items.push({ask:`<p class="sub">Câu sau có <b>đúng</b> như trong ${XSRC[x.src]||'bài'} không? (có thể bị đổi một từ hoặc đổi người nói)</p><div class="sent hz" style="font-size:24px;line-height:1.7">${esc(st)}</div><div class="row" style="justify-content:center"><button class="btn" data-say="${esc(st)}">▶ Nghe</button></div>`,
        opts:[{t:'✓ Đúng',ok:truth},{t:'✗ Sai',ok:!truth}],fb:`Trong ${XSRC[x.src]||'bài'}:${xtLineH(x)}`,say:x.h})});return xtMcq(l,k,items,alive,hd)}
  if(k==='tn'){const sps=[...new Set(L.filter(x=>x.sp).map(x=>x.sp))],pad=['阿明','王丽','小张','小月','李小姐','大卫','王老师','小李'];const items=R.q.map(q=>({ask:`<p class="sub">Chọn đáp án đúng theo bài đọc:</p><div class="hz" style="font-size:26px">${esc(q.h)}</div><p class="sub" style="margin:2px 0">${esc(q.p)}</p><p class="sub">${esc(q.v)}</p>`,opts:shuffle(q.opts.map(o=>({t:o.t,ok:o.ok,hz:1,big:1}))),say:q.opts.find(o=>o.ok).t}));
    const P=xtPool(l,L);const dl=shuffle(L.filter(x=>x.sp&&xtHan(x.h)>=4));dl.slice(0,10).forEach(x=>{const others=shuffle([...new Set(sps.concat(pad))].filter(s=>s!==x.sp)).slice(0,3);
      items.push({ask:`<p class="sub">Ai nói câu này trong bài đọc?</p><div class="sent hz" style="font-size:24px">${esc(x.h)}</div><p class="sub">${esc(x.v)}</p>`,opts:shuffle([{t:x.sp,ok:1,hz:1,big:1}].concat(others.map(t=>({t,hz:1,big:1})))),fb:xtLineH(x),say:x.h})});
    const need=XN-items.length;xtTake(P.filter(x=>xtHan(x.h)>=3&&(x.v||'').length),Math.max(0,need)).forEach(x=>{const others=shuffle(P.filter(y=>y!==x&&y.v&&y.v!==x.v)).slice(0,3);
      items.push({ask:`<p class="sub">Câu này nghĩa là gì?</p><div class="sent hz" style="font-size:24px">${esc(x.h)}</div><div class="row" style="justify-content:center"><button class="btn" data-say="${esc(x.h)}">▶ Nghe</button></div>`,opts:shuffle([{t:x.v,ok:1}].concat(others.map(y=>({t:y.v})))),fb:xtLineH(x),say:x.h})});
    return xtMcq(l,k,items.slice(0,R.q.length).concat(shuffle(items.slice(R.q.length))).slice(0,XN),alive,hd)}
  if(k==='sw'){const items=xtTake(xtPool(l,L).filter(x=>{const s=segment(x.h);return s.length>=3&&s.length<=12}),XN);let i=0,ok=0;
    const step=()=>{if(!alive())return;if(i>=items.length)return xtEnd(l,k,ok,items.length);const x=items[i],seg=segment(x.h),ord=shuffle(seg.map((_,j)=>j));let pick=[],done=false;
      const draw=()=>{const rest=ord.filter(j=>!pick.includes(j));const got=pick.map(j=>seg[j]).join(''),tgt=seg.join('');const g=done&&got===tgt;
        B.innerHTML=`<div class="q mcq">${hd(i,items.length,ok)}<p class="sub">Sắp xếp các từ thành câu đúng. Chạm từ để đặt vào câu, chạm lại để bỏ ra.</p><p style="font-size:19px;font-weight:600">${x.v?esc(x.v):'<span class="sub">Nghĩa cả câu trong bài: </span>'+esc(x.full.v)}</p>
        <div class="xtbuild">${pick.map((j,n)=>`<button class="btn hz" data-xp="${n}" style="font-size:22px" ${done?'disabled':''}>${esc(seg[j])}</button>`).join('')||'<span class="note">Câu của bạn sẽ hiện ở đây</span>'}</div>
        <div class="xtchips">${rest.map(j=>`<button class="btn hz" data-xw="${j}" style="font-size:22px" ${done?'disabled':''}>${esc(seg[j])}</button>`).join('')}</div>
        <div class="fb" style="text-align:left">${done?`<b style="color:${g?'var(--ok)':'var(--bad)'}">${g?'Đúng!':'Chưa đúng. Câu đúng:'}</b>${xtLineH(x)}`:''}</div>
        <div class="row" style="justify-content:center">${done?`<button class="btn pri" id="xtNx">${i<items.length-1?'Câu tiếp →':'Xem kết quả'}</button>`:`<button class="btn" id="xtClr">Xếp lại</button><button class="btn pri" id="xtOk" ${rest.length?'disabled':''}>Kiểm tra</button>`}</div></div>`;
        B.querySelectorAll('[data-xw]').forEach(b=>b.onclick=()=>{pick.push(+b.dataset.xw);say(seg[+b.dataset.xw]);draw()});B.querySelectorAll('[data-xp]').forEach(b=>b.onclick=()=>{pick.splice(+b.dataset.xp,1);draw()});
        if(done){$('xtNx').onclick=()=>{i++;step();window.scrollTo(0,0)};return}$('xtClr').onclick=()=>{pick=[];draw()};
        $('xtOk').onclick=()=>{done=true;const gg=pick.map(j=>seg[j]).join('')===tgt;if(gg)ok++;track(gg);say(x.h);draw()}};draw()};return step()}
  if(k==='py'||k==='hz'){let pool=xtPool(l,L).filter(x=>{const n=xtHan(x.h);return n>=3&&n<=(k==='py'?14:16)&&!/[A-Za-z]/.test(x.h)&&x.p});if(pool.length<XN)pool=pool.concat(allW(l).filter(w=>xtHan(w.h)>=2&&w.p).map(w=>({h:w.h,p:w.p,v:w.v,full:{h:w.h,p:w.p,v:w.v}})));const items=xtTake(pool,XN);let i=0,ok=0;
    const step=()=>{if(!alive())return;if(i>=items.length)return xtEnd(l,k,ok,items.length);const x=items[i];let done=false,fb='';
      const draw=()=>{const v=$('xtIn')?$('xtIn').value:'';B.innerHTML=`<div class="q mcq">${hd(i,items.length,ok)}
        ${k==='py'?`<p class="sub">Viết phiên âm (pinyin) có thanh điệu cho câu này. Gõ dấu thanh (nǐ hǎo) hoặc số (ni3 hao3), thanh nhẹ không cần số.</p><div class="sent hz" style="font-size:28px">${esc(x.h)}</div><p class="sub">${esc(x.v||x.full.v)}</p>`
          :`<p class="sub">Viết câu bằng chữ Hán theo phiên âm (gõ bằng bàn phím tiếng Trung):</p><div class="sent" style="font-size:24px">${pyHtml(x.p)||esc(x.p)}</div><details><summary class="sub" style="cursor:pointer">Xem nghĩa</summary><p class="sub">${esc(x.v||x.full.v)}</p></details>`}
        <input id="xtIn" type="text" ${k==='hz'?'lang="zh-CN"':'autocapitalize="off" spellcheck="false"'} autocomplete="off" placeholder="${k==='py'?'vd: ni3 hao3 / nǐ hǎo':'Gõ chữ Hán…'}" style="width:100%;font-size:22px;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:inherit" ${done?'disabled':''}>
        ${k==='py'&&!done?`<div class="row" style="justify-content:center;gap:6px;margin-top:8px">${['ā','á','ǎ','à','ē','é','ě','è','ī','í','ǐ','ì','ō','ó','ǒ','ò','ū','ú','ǔ','ù','ü','ǘ','ǚ','ǜ'].map(c=>`<button class="btn" data-xk="${c}" style="min-width:40px;padding:6px">${c}</button>`).join('')}</div>`:''}
        <div class="fb" style="text-align:left">${fb}</div><div class="row" style="justify-content:center;margin-top:8px">${done?`<button class="btn pri" id="xtNx">${i<items.length-1?'Câu tiếp →':'Xem kết quả'}</button>`:`<button class="btn" id="xtShow">Không biết · xem đáp án</button><button class="btn pri" id="xtOk">Kiểm tra</button>`}</div></div>`;
        const inp=$('xtIn');inp.value=v;if(done){$('xtNx').onclick=()=>{i++;step();window.scrollTo(0,0)};return}
        B.querySelectorAll('[data-xk]').forEach(b=>b.onclick=()=>{inp.value+=b.dataset.xk;inp.focus()});
        inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}};$('xtOk').onclick=check;$('xtShow').onclick=()=>fin(false,'Đáp án:')};
      const fin=(g,msg)=>{done=true;if(g)ok++;track(g);say(x.h);fb=`<b style="color:${g?'var(--ok)':'var(--bad)'}">${msg}</b><div class="hz" style="font-size:22px;margin-top:4px">${esc(x.h)}</div><div style="font-size:19px">${pyHtml(x.p)||esc(x.p)}</div><div class="vi">${esc(x.v||x.full.v)}</div>`;draw()};
      const check=()=>{const v=($('xtIn').value||'').trim();if(!v)return;
        if(k==='hz'){const g=cwNorm(v)===cwNorm(x.h);fin(g,g?'Đúng!':`Chưa đúng (khớp ${lcsMarks(x.h,v).pct}%). Câu đúng:`);return}
        const a=xtPyIn(v),t=xtPyN(x.p);if(a===t)return fin(true,'Đúng cả âm và thanh điệu!');fin(false,strip(a)===strip(t)?'Đúng âm nhưng sai thanh điệu. Xem lại các dấu thanh:':'Chưa đúng. Phiên âm đúng:')};
      draw()};return step()}}

/* ===== 11 phần luyện 4 kỹ năng kiểu đề thi ===== */
async function xtClaude(prompt){if(!samp)return null;try{const opts={modelTier:'quick',cache:false};if(typeof samp.json==='function')return await samp.json(prompt,opts);const o=await samp(prompt,opts);const t=o.text||'';return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch(e){return null}}
const xtLvN=l=>'HSK '+l.stage;
async function xtPlay(list,rate){for(const h of list){await Promise.resolve(say(h,rate)).catch(()=>{});await wait(450)}}
function xtListen(box,onDone){if(!dict)return false;let buf='';try{speechSynthesis.cancel()}catch(e){}
  lRoute=(t,v)=>{if(t==='p'){box.textContent='… '+buf+v}else if(t==='f')buf+=v;else if(t==='s'){lLive=v==='listening';if(lLive)box.textContent='Đang nghe… nói xong bấm Dừng';else{lRoute=null;onDone(buf)}}};
  dict.start().catch(()=>{lRoute=null;onDone(null)});return true}
const xtIn=(ph,zh)=>`<input id="xtIn" type="text" ${zh?'lang="zh-CN"':''} autocomplete="off" placeholder="${ph}" style="width:100%;font-size:21px;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:inherit;margin-top:8px">`;
const xtRev=x=>`<div class="hz" style="font-size:21px;margin-top:6px">${esc(x.h)}</div>${x.p?`<div class="py">${esc(x.p)}</div>`:''}${x.v?`<div class="vi">${esc(x.v)}</div>`:''}`;
function xtPairs(l,L,R){const out=[];l.steps.filter(x=>x.t==='dialog').forEach(d=>d.turns.forEach(t=>{if(t.a)out.push({q:{h:t.h,p:t.p,v:t.v},a:{h:t.a.h,p:t.a.p,v:t.a.v},keys:t.keys})}));
  L.forEach((x,j)=>{const y=L[j+1];if(x.sp&&y&&y.sp&&y.sp!==x.sp&&/[？?]$/.test(x.h))out.push({q:{h:x.h,p:x.p,v:x.v,sp:x.sp},a:{h:y.h,p:y.p,v:y.v,sp:y.sp}})});
  R.q.forEach(q=>{const a=q.opts.find(o=>o.ok);out.push({q:{h:q.h,p:q.p,v:q.v},a:{h:a.t,p:'',v:''},rq:1})});return out}
function xtSwapWord(l,h){const ws=allW(l).filter(w=>xtHan(w.h)&&!/[\s，]/.test(w.h));const c=shuffle(ws.filter(w=>h.includes(w.h))).sort((a,b)=>b.h.length-a.h.length)[0];if(!c)return null;const r=shuffle(ws.filter(w=>w.h!==c.h&&w.h.length===c.h.length&&!h.includes(w.h)))[0];return r?{s:h.replace(c.h,r.h),c,r}:null}
/* --- runner chung --- */
function xtRun(l,k,items,alive,o){o=o||{};let i=0,ok=0,tot=0;const sec={};const t0=Date.now();let timer=null;
  const left=()=>o.time?Math.max(0,o.time-Math.floor((Date.now()-t0)/1000)):null;
  const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const fin=()=>{clearInterval(timer);if(!alive())return;const pct=tot?Math.round(ok/tot*100):0;const sk=o.sk||k;xtSave(l,sk,pct);if(sk!==k)xtSave(l,k,pct);const t=XTT.find(x=>x[0]===k);
    const secH=Object.keys(sec).length>1?`<div class="skl">${Object.entries(sec).map(([s,v])=>`<span style="color:${v.n&&v.ok/v.n>=.8?'var(--ok)':'var(--bad)'}">${s} ${v.ok}/${v.n}</span>`).join('')}</div>`:'';
    B.innerHTML=`<div class="q pk" style="text-align:center"><p class="sub">Bài tập thêm · ${t[2]}${o.lab?' · '+o.lab:''}</p><div class="pkbig" style="color:${pct>=80?'var(--ok)':'var(--bad)'}">${pct}%</div><p>${ok}/${tot} đúng${o.time?` · thời gian ${fmt(Math.floor((Date.now()-t0)/1000))}`:''}. ${pct>=80?'Rất tốt!':'Làm lại thêm lần nữa cho chắc nhé.'} Điểm cao nhất: ${XT[l.id][sk]}%.</p>${secH}
      <div class="row" style="justify-content:center"><button class="btn" data-xg="${sk}">Làm lại</button>${sk!==k?`<button class="btn" data-xg="${k}">Chọn đề khác</button>`:''}<button class="btn pri" data-xg="menu">Bài tập thêm khác</button></div></div>`};
  if(o.time)timer=setInterval(()=>{if(!alive()){clearInterval(timer);return}const s=left(),e=$('xtClock');if(e)e.textContent='⏱ '+fmt(s);if(!s){for(let j=i;j<items.length;j++){const w=items[j].w==null?1:items[j].w;tot+=w;const sc=items[j].sec;if(sc){(sec[sc]=sec[sc]||{ok:0,n:0}).n+=w}}i=items.length;fin()}},500);
  const step=()=>{if(!alive())return clearInterval(timer);if(i>=items.length)return fin();const it=items[i],w=it.w==null?1:it.w;
    const scoreN=items.reduce((a,x)=>a+(x.w==null?1:x.w),0),posN=items.slice(0,i).reduce((a,x)=>a+(x.w==null?1:x.w),0);
    const hd=`<div class="ckhead"><span>${XTT.find(x=>x[0]===k)[2]}${o.lab?' · '+o.lab:''}${it.sec?' · '+esc(it.sec):''} · <b>${Math.min(posN+1,scoreN)}/${scoreN}</b></span><span>${o.time?`<b id="xtClock">⏱ ${fmt(left())}</b> · `:''}Đúng ${ok}</span></div>`;
    const wrap=document.createElement('div');wrap.className='q mcq';B.innerHTML='';B.appendChild(wrap);let doneOnce=false;
    it.render(wrap,hd,(g,n)=>{if(doneOnce)return;doneOnce=true;const gg=typeof g==='number'?g:(g?w:0);ok+=gg;tot+=w;if(w)track(gg>=w);if(it.sec){const s=sec[it.sec]=sec[it.sec]||{ok:0,n:0};s.ok+=gg;s.n+=w}},
      ()=>{i++;step();window.scrollTo(0,0)},(adj)=>{ok+=adj;if(it.sec)sec[it.sec].ok+=adj},i===items.length-1)};
  step()}
const xtNxt=last=>`<button class="btn pri" data-xn="1">${last?'Xem kết quả':'Câu tiếp →'}</button>`;
/* MCQ có âm thanh giới hạn lượt nghe */
function rMcq(q){return(wrap,hd,done,next,adj,last)=>{let ans=false;const st=q.pst||{n:0};const lim=q.plays||0;
  const draw=()=>{wrap.innerHTML=hd+(q.audio?`<div class="row" style="justify-content:center;margin:6px 0"><button class="btn pri" data-xa="1" ${lim&&st.n>=lim&&!ans?'disabled':''}>▶ ${q.audioLab||'Nghe'}${lim?` (còn ${Math.max(0,lim-st.n)} lượt)`:''}</button></div>`:'')+(q.ask||'')+
    `<div class="opts">${q.opts.map((o,j)=>`<button class="btn ${ans?(o.ok?'right':o.picked?'wrong':''):''}" data-xo="${j}" style="font-size:${o.hz?22:18}px;white-space:normal;height:auto" ${ans?'disabled':''}>${o.hz?`<span class="hz">${esc(o.t)}</span>`:esc(o.t)}</button>`).join('')}</div>
    <div class="fb" style="text-align:left">${ans?`<b style="color:${q.g?'var(--ok)':'var(--bad)'}">${q.g?'Đúng!':'Chưa đúng.'}</b> ${q.fb||''}`:''}</div><div class="row" style="justify-content:center">${ans?xtNxt(last):''}</div>`;
    const a=wrap.querySelector('[data-xa]');if(a)a.onclick=async()=>{if(!ans&&lim){if(st.n>=lim)return;st.n++}draw();await xtPlay(q.audio)};
    wrap.querySelectorAll('[data-xo]').forEach(b=>b.onclick=()=>{if(ans)return;ans=true;const o=q.opts[+b.dataset.xo];o.picked=1;q.g=!!o.ok;done(q.g);draw();if(q.say)say(q.say)});
    const n=wrap.querySelector('[data-xn]');if(n)n.onclick=next};
  draw();if(q.audio&&q.auto!==false&&(!lim||st.n===0)){if(lim)st.n++;draw();setTimeout(()=>xtPlay(q.audio),300)}}}
/* nói / gõ: shadow, kể lại, trả lời mở */
function rSpeak(x,mode,l){return(wrap,hd,done,next,adj,last)=>{let ph='ask',said='',res=null,note='',live=false;
  const prompt=mode==='sh'?`<p class="sub">Nghe rồi <b>nói lặp lại</b> câu này (chữ được ẩn):</p><div class="row" style="justify-content:center"><button class="btn" data-xk="p">▶ Nghe</button><button class="btn" data-xk="s">Nghe chậm</button></div>`
    :mode==='kl'?`<p class="sub">Kể lại bài đọc: nói câu này bằng tiếng Trung theo gợi ý (nói theo cách của bạn cũng được).</p><p style="font-size:20px;font-weight:700">${esc(x.v)}</p>${x.kw&&x.kw.length?`<p class="sub">Từ gợi ý: ${x.kw.map(w=>`<span class="hz" style="font-size:20px;margin:0 4px">${esc(w)}</span>`).join('')}</p>`:''}`
    :`<p class="sub">Nghe câu hỏi rồi <b>trả lời bằng lời nói</b> (3 câu trở xuống, nói thật ý của bạn):</p><div class="row" style="justify-content:center"><button class="btn" data-xk="p">▶ Nghe câu hỏi</button><label class="chk"><input type="checkbox" data-xk="t"> Hiện chữ</label></div><div class="hz" id="xtQ" style="font-size:24px;display:none">${esc(x.h)}</div>`;
  const tgt=mode==='hm'?x.a:x;
  const draw=()=>{wrap.innerHTML=hd+prompt+`<p class="wstat" id="xtSt">${ph==='ask'?(dict?'Bấm micro rồi nói, hoặc gõ câu.':'Gõ câu (hoặc dùng micro trên bàn phím).'):''}</p>
    ${ph==='ask'?xtIn('Hoặc gõ câu tiếng Trung…',1)+`<div class="row" style="justify-content:center;margin-top:8px">${dict?`<button class="btn pri" data-xk="m">${live?'⏹ Dừng':'🎤 Nói'}</button>`:''}<button class="btn" data-xk="g">Gửi</button><button class="btn" data-xk="x">Không biết</button></div>`
     :`<div class="panel" style="text-align:left"><p class="sub" style="margin:0">Bạn nói:</p><div class="hz" style="font-size:21px">${esc(said||'(không trả lời)')}</div>${note}<p class="sub" style="margin:8px 0 0">${mode==='hm'?'Câu trả lời mẫu:':'Câu mẫu:'}</p>${xtRev(tgt)}</div>
      <div class="row" style="justify-content:center;margin-top:8px"><button class="btn" data-say="${esc(tgt.h)}">Nghe mẫu</button>${res===null?'<button class="btn" data-xk="n">Chưa đúng</button><button class="btn pri" data-xk="y">Tôi nói đúng / đúng ý</button>':xtNxt(last)}</div>`}`;
    wrap.onclick=async e=>{const b=e.target.closest('[data-xk]');if(!b)return;const kk=b.dataset.xk;
      if(kk==='p')say(x.h);else if(kk==='s')say(x.h,.7);else if(kk==='t'){const q=wrap.querySelector('#xtQ');q.style.display=b.checked?'block':'none'}
      else if(kk==='m'){if(live){dict.stop().catch(()=>{});return}live=true;draw();xtListen(wrap.querySelector('#xtSt'),s=>{live=false;if(!s){draw();wrap.querySelector('#xtSt').textContent='Chưa nghe thấy, thử lại hoặc gõ câu.';return}grade(s)})}
      else if(kk==='g'){const v=(wrap.querySelector('#xtIn').value||'').trim();if(v)grade(v)}else if(kk==='x'){said='';res=false;done(false);ph='done';draw();say(tgt.h)}
      else if(kk==='y'){res=true;done(true);draw()}else if(kk==='n'){res=false;done(false);draw()}};
    const nb=wrap.querySelector('[data-xn]');if(nb)nb.onclick=e=>{e.stopPropagation();next()}};
  const grade=async s=>{said=s;ph='done';const pct=lcsMarks(tgt.h,s).pct,n=cwNorm(s);
    if(mode==='sh'){res=pct>=75;note=`<p class="wstat ${res?'good':'bad'}">Khớp ${pct}% ${res?'· Tốt!':'· cần ≥75%, nghe lại rồi nói lại.'}</p>`;done(res);draw();say(x.h);return}
    if(mode==='kl'){const kw=(x.kw||[]).filter(w=>n.includes(cwNorm(w))).length;res=pct>=55||(x.kw&&x.kw.length&&kw===x.kw.length&&n.length>=3)?true:null;note=`<p class="wstat">Khớp ${pct}% với câu mẫu · dùng ${kw}/${(x.kw||[]).length} từ gợi ý.${res?' Tốt!':' Nếu nói đúng ý theo cách khác, tự chấm bên dưới.'}</p>`;if(res)done(true);draw();return}
    const ks=(x.keys||[]).filter(k=>k&&n.includes(cwNorm(k)));const kOk=n.length>=3&&(ks.some(k=>xtHan(k)>=2)||(ks.length>0&&pct>=35));
    if(kOk||pct>=50){res=true;note=`<p class="wstat good">Đúng ý câu hỏi.</p>`;done(true);draw();return}
    note='<p class="wstat">Claude đang xem câu trả lời…</p>';draw();
    const r=samp?await xtClaude(`Bạn là giáo viên tiếng Trung chấm bài nói ${xtLvN(l)} cho người Việt. Câu hỏi: "${x.h}". Người học trả lời (qua nhận dạng giọng nói, có thể sai chữ đồng âm): "${s}". Trả lời có đúng ý, hợp lý với câu hỏi không? Trả về JSON {"ok":true/false,"sua":"câu trả lời đã sửa cho tự nhiên, đúng ngữ pháp (chữ Hán)","nhanxet":"nhận xét ngắn bằng tiếng Việt"}.`):null;
    if(r&&typeof r.ok==='boolean'){res=r.ok;done(res);note=`<p class="wstat ${res?'good':'bad'}">${res?'Đúng ý!':'Chưa đúng ý.'} ${esc(r.nhanxet||'')}</p>${r.sua?`<div class="hz" style="font-size:19px">✎ ${esc(r.sua)}</div>`:''}`}else{res=null;note='<p class="wstat">Câu trả lời khác câu mẫu. Đọc câu mẫu rồi tự chấm.</p>'}
    draw()};
  draw();if(mode!=='kl')setTimeout(()=>say(x.h),300)}}
/* viết: đặt câu với từ / sửa câu sai */
function rWrite(x,mode,l){return(wrap,hd,done,next,adj,last)=>{let ph='ask',v='',res=null,note='';
  const prompt=mode==='sc'?`<p class="sub">Câu sau có <b>một lỗi</b> (sai trật tự từ hoặc sai lượng từ). Viết lại câu đúng:</p><div class="sent hz" style="font-size:26px">${esc(x.bad)}</div><p class="sub">${esc(x.v||(x.full&&x.full.v)||'')}</p><details><summary class="sub" style="cursor:pointer">Gợi ý loại lỗi</summary><p class="sub">${esc(x.hint)}</p></details>`
    :`${x.topic?`<p class="sub">Đề: <b>${esc(x.topic)}</b> · câu ${x.ti}/5</p>`:''}<p class="sub">Đặt một câu tiếng Trung có dùng từ:</p><div class="row" style="justify-content:center;align-items:baseline;gap:10px"><span class="hz" style="font-size:36px">${esc(x.w.h)}</span><span style="font-size:19px">${pyHtml(x.w.p)||esc(x.w.p)}</span></div><p class="sub" style="text-align:center">${esc(x.w.v)}</p>`;
  const draw=()=>{wrap.innerHTML=hd+prompt+(ph==='ask'?xtIn(mode==='sc'?'Gõ câu đúng…':'Gõ câu của bạn…',1)+`<div class="row" style="justify-content:center;margin-top:8px"><button class="btn" data-xk="x">Không biết · xem đáp án</button><button class="btn pri" data-xk="g">Kiểm tra</button></div>`
    :`<div class="panel" style="text-align:left"><p class="sub" style="margin:0">Bạn viết:</p><div class="hz" style="font-size:21px">${esc(v||'(bỏ qua)')}</div>${note}<p class="sub" style="margin:8px 0 0">${mode==='sc'?'Câu đúng:':'Câu ví dụ:'}</p>${(x.ex||[x]).filter(e=>e&&e.h).map(xtRev).join('')}</div><div class="row" style="justify-content:center;margin-top:8px">${res===null?'<button class="btn" data-xk="n">Chưa đúng</button><button class="btn pri" data-xk="y">Câu của tôi đúng</button>':xtNxt(last)}</div>`);
    const inp=wrap.querySelector('#xtIn');if(inp)inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}};
    wrap.onclick=e=>{const b=e.target.closest('[data-xk],[data-xn]');if(!b)return;if(b.dataset.xn)return next();const kk=b.dataset.xk;if(kk==='g')check();else if(kk==='x'){v='';res=false;ph='done';done(false);draw()}else if(kk==='y'){res=true;done(true);draw()}else if(kk==='n'){res=false;done(false);draw()}}};
  const check=async()=>{v=(wrap.querySelector('#xtIn').value||'').trim();if(!v)return;ph='done';const n=cwNorm(v);
    if(mode==='sc'){res=n===cwNorm(x.h);note=`<p class="wstat ${res?'good':'bad'}">${res?'Sửa đúng!':'Chưa đúng.'}</p>`;done(res);draw();say(x.h);if(x.onRes)x.onRes(v,res);return}
    if(!n.includes(cwNorm(x.w.h))){res=false;note='<p class="wstat bad">Câu chưa có từ được yêu cầu.</p>';done(false);draw();if(x.onRes)x.onRes(v,false);return}
    if(xtHan(v)<xtHan(x.w.h)+2){res=false;note='<p class="wstat bad">Câu quá ngắn, hãy viết câu đầy đủ (có chủ ngữ, động từ…).</p>';done(false);draw();if(x.onRes)x.onRes(v,false);return}
    if((x.ex||[]).some(e=>cwNorm(e.h)===n)){res=true;note='<p class="wstat good">Đúng!</p>';done(true);draw();if(x.onRes)x.onRes(v,true);return}
    note=samp?'<p class="wstat">Claude đang chấm câu…</p>':'<p class="wstat">Câu có dùng đúng từ. So với câu ví dụ rồi tự chấm ngữ pháp.</p>';draw();
    const r=samp?await xtClaude(`Bạn là giáo viên tiếng Trung chấm câu ${xtLvN(l)} của người Việt. Yêu cầu: đặt câu có dùng từ "${x.w.h}" (${x.w.v}). Câu của người học: "${v}". Câu có đúng ngữ pháp, dùng từ đúng nghĩa không? Trả về JSON {"ok":true/false,"sua":"câu đã sửa (chữ Hán), giống câu gốc nếu đã đúng","nhanxet":"nhận xét ngắn bằng tiếng Việt"}.`):null;
    if(r&&typeof r.ok==='boolean'){res=r.ok;done(res);note=`<p class="wstat ${res?'good':'bad'}">${res?'Đúng!':'Chưa đúng.'} ${esc(r.nhanxet||'')}</p>${r.sua&&!res?`<div class="hz" style="font-size:19px">✎ ${esc(r.sua)}</div>`:''}`}else res=null;
    if(x.onRes)x.onRes(v,res);draw()};
  draw()}}
/* ghép câu hỏi – trả lời */
function rMatch(ps){return(wrap,hd,done,next,adj,last)=>{const L2=shuffle(ps.map((_,i)=>i)),R2=shuffle(ps.map((_,i)=>i));let sel=null,ok=0,bad={},got={},fin=false;
  const draw=(msg)=>{wrap.innerHTML=hd+`<p class="sub">Chạm một câu hỏi bên trái rồi chạm câu trả lời phù hợp bên phải.</p><div class="xtmatch"><div>${L2.map(i=>`<button class="btn xtline ${got[i]?'right':''} ${sel===i?'on':''}" data-ml="${i}" ${got[i]?'disabled':''}><span class="hz">${esc(ps[i].q.h)}</span></button>`).join('')}</div><div>${R2.map(i=>`<button class="btn xtline ${got[i]?'right':''}" data-mr="${i}" ${got[i]?'disabled':''}><span class="hz">${esc(ps[i].a.h)}</span></button>`).join('')}</div></div>
    <p class="wstat">${msg||''}</p>${fin?`<div class="panel" style="text-align:left">${ps.map(p=>`<div style="margin-bottom:8px"><span class="hz">${esc(p.q.h)}</span> → <span class="hz">${esc(p.a.h)}</span><div class="vi">${esc(p.q.v)}${p.a.v?' → '+esc(p.a.v):''}</div></div>`).join('')}</div><div class="row" style="justify-content:center">${xtNxt(last)}</div>`:''}`;
    wrap.querySelectorAll('[data-ml]').forEach(b=>b.onclick=()=>{sel=+b.dataset.ml;say(ps[sel].q.h);draw()});
    wrap.querySelectorAll('[data-mr]').forEach(b=>b.onclick=()=>{if(sel===null)return draw('Chọn câu hỏi bên trái trước.');const j=+b.dataset.mr;
      if(j===sel||cwNorm(ps[j].a.h)===cwNorm(ps[sel].a.h)){got[sel]=1;if(!bad[sel])ok++;say(ps[sel].a.h);sel=null;if(Object.keys(got).length===ps.length){fin=true;done(ok)}draw(fin?`Đúng ngay lần đầu ${ok}/${ps.length} cặp.`:'Đúng!')}
      else{bad[sel]=1;draw('Chưa đúng, thử câu khác.')}});
    const n=wrap.querySelector('[data-xn]');if(n)n.onclick=next};draw()}}
/* sắp xếp từ (dùng trong đề thi) */
function rSw(x){return(wrap,hd,done,next,adj,last)=>{const seg=segment(x.h),ord=shuffle(seg.map((_,j)=>j));let pick=[],fin=false,g=false;
  const draw=()=>{const rest=ord.filter(j=>!pick.includes(j));wrap.innerHTML=hd+`<p class="sub">Sắp xếp các từ thành câu:</p><p style="font-size:18px;font-weight:600">${esc(x.v||'')}</p><div class="xtbuild">${pick.map((j,n)=>`<button class="btn hz" data-xp="${n}" style="font-size:22px" ${fin?'disabled':''}>${esc(seg[j])}</button>`).join('')}</div><div class="xtchips">${rest.map(j=>`<button class="btn hz" data-xw="${j}" style="font-size:22px">${esc(seg[j])}</button>`).join('')}</div>
    <div class="fb" style="text-align:left">${fin?`<b style="color:${g?'var(--ok)':'var(--bad)'}">${g?'Đúng!':'Câu đúng:'}</b>${xtRev(x)}`:''}</div><div class="row" style="justify-content:center">${fin?xtNxt(last):`<button class="btn pri" data-xk="ok" ${rest.length?'disabled':''}>Kiểm tra</button>`}</div>`;
    wrap.querySelectorAll('[data-xw]').forEach(b=>b.onclick=()=>{pick.push(+b.dataset.xw);draw()});wrap.querySelectorAll('[data-xp]').forEach(b=>b.onclick=()=>{pick.splice(+b.dataset.xp,1);draw()});
    const k=wrap.querySelector('[data-xk]');if(k)k.onclick=()=>{fin=true;g=pick.map(j=>seg[j]).join('')===seg.join('');done(g);say(x.h);draw()};const n=wrap.querySelector('[data-xn]');if(n)n.onclick=next};draw()}}
/* sinh câu hỏi */
function xtGenListen(l,L,R,P,n){const pairs=xtPairs(l,L,R).filter(p=>!p.rq);const out=[];const sents=P.filter(x=>xtHan(x.h)>=3&&x.v);
  const A=xtTake(pairs,n),S=xtTake(sents,n);
  for(let i=0;i<n;i++){const kind=i%3;
    if(kind!==1&&pairs.length>=4){const p=A[i];const others=shuffle(pairs.filter(o=>cwNorm(o.a.h)!==cwNorm(p.a.h)&&cwNorm(o.q.h)!==cwNorm(p.q.h)));
      if(kind===0)out.push(rMcq({audio:[p.q.h,p.a.h],plays:2,audioLab:'Nghe hội thoại',ask:'<p class="sub">Nghe đoạn hội thoại (chữ được ẩn). <b>Người thứ hai trả lời thế nào?</b></p>',opts:shuffle([{t:p.a.h,ok:1,hz:1}].concat(others.slice(0,3).map(o=>({t:o.a.h,hz:1})))),fb:xtRev(p.q)+xtRev(p.a)}));
      else out.push(rMcq({audio:[p.q.h,p.a.h],plays:2,audioLab:'Nghe hội thoại',ask:'<p class="sub">Nghe đoạn hội thoại. <b>Người thứ nhất hỏi điều gì?</b></p>',opts:shuffle([{t:p.q.v,ok:1}].concat(others.filter(o=>o.q.v!==p.q.v).slice(0,3).map(o=>({t:o.q.v})))),fb:xtRev(p.q)+xtRev(p.a)}))}
    else{const x=S[i];const others=shuffle(sents.filter(y=>y.v!==x.v)).slice(0,3);out.push(rMcq({audio:[x.h],plays:2,ask:'<p class="sub">Nghe câu (chữ được ẩn), <b>chọn nghĩa đúng</b>:</p>',opts:shuffle([{t:x.v,ok:1}].concat(others.map(y=>({t:y.v})))),fb:xtRev(x)}))}}
  return out}
function xtChunks(l,L){const C=[];for(let s=0;s<L.length;s+=5){const c=L.slice(s,s+6);if(c.length>=3)C.push(c)}
  l.steps.filter(x=>x.t==='dialog').forEach(d=>{const seq=[];d.turns.forEach(t=>{seq.push({h:t.h,p:t.p,v:t.v,sp:'A'});if(t.a)seq.push({h:t.a.h,p:t.a.p,v:t.a.v,sp:'B'})});for(let s=0;s<seq.length;s+=6){const c=seq.slice(s,s+6);if(c.length>=4)C.push(c)}});return C}
function xtChunkQs(c,P,lab,audio,l0){const out=[];const inC=new Set(c.map(x=>cwNorm(x.h)));const outside=shuffle(P.filter(x=>!inC.has(cwNorm(x.h))&&xtHan(x.h)>=3));const st={n:0};
  const base=audio?{audio:c.map(x=>x.h),plays:2,pst:st,audioLab:lab}:{};const ctx=audio?'':`<div class="panel xtpass">${c.map(x=>`<p class="hz">${esc((x.sp&&x.sp.length>1?x.sp+'：':'')+x.h)}</p>`).join('')}</div>`;const W=audio?'đoạn vừa nghe':'đoạn văn';
  const pickIn=shuffle(c.filter(x=>xtHan(x.h)>=3));
  if(audio&&pickIn[0]&&outside.length>=3)out.push({...base,ask:ctx+`<p class="sub">Câu nào <b>có</b> trong ${W}?</p>`,opts:shuffle([{t:pickIn[0].h,ok:1,hz:1}].concat(outside.slice(0,3).map(y=>({t:y.h,hz:1})))),fb:xtRev(pickIn[0])});
  if(pickIn[1]&&pickIn[1].v){const o=c.filter(y=>y!==pickIn[1]&&xtHan(y.h)>=2).slice(0,3);if(o.length===3)out.push({...base,ask:ctx+`<p class="sub">Trong ${W}, câu nào có nghĩa: <b>${esc(pickIn[1].v)}</b></p>`,opts:shuffle([{t:pickIn[1].h,ok:1,hz:1}].concat(o.map(y=>({t:y.h,hz:1})))),fb:xtRev(pickIn[1])})}
  if(audio&&outside.length>=4&&c.length>=3){const ins=shuffle(c).slice(0,3);out.push({...base,ask:ctx+`<p class="sub">Câu nào <b>KHÔNG</b> có trong ${W}?</p>`,opts:shuffle([{t:outside[3].h,ok:1,hz:1}].concat(ins.map(y=>({t:y.h,hz:1})))),fb:xtRev(outside[3])})}
  const j=rnd(Math.max(1,c.length-1));if(c[j+1]){const o=shuffle(c.filter((y,k)=>k!==j+1&&k!==j)).slice(0,3);if(o.length===3)out.push({...base,ask:ctx+`<p class="sub">Trong ${W}, câu nào đứng <b>ngay sau</b> câu «<span class="hz">${esc(c[j].h)}</span>»?</p>`,opts:shuffle([{t:c[j+1].h,ok:1,hz:1}].concat(o.map(y=>({t:y.h,hz:1})))),fb:xtRev(c[j])+xtRev(c[j+1])})}
  const sps=[...new Set(c.filter(x=>x.sp&&x.sp.length>1).map(x=>x.sp))];const xs=c.filter(x=>x.sp&&x.sp.length>1);
  if(xs.length&&sps.length>=2){const x=xs[rnd(xs.length)];const pad=shuffle(['阿明','王丽','小张','小月','大卫','李小姐','小李'].filter(s=>!sps.includes(s)));const opt=[...new Set(sps.concat(pad))].filter(s=>s!==x.sp).slice(0,3);out.push({...base,ask:ctx+`<p class="sub">Ai nói câu «<span class="hz">${esc(x.h)}</span>»?</p>`,opts:shuffle([{t:x.sp,ok:1,hz:1}].concat(opt.map(t=>({t,hz:1})))),fb:xtRev(x)})}
  if(!audio&&l0){const ws=allW(l0).filter(w=>xtHan(w.h)&&!/[\s，]/.test(w.h));for(const x of shuffle(c.slice())){const w=shuffle(ws.filter(z=>x.h.includes(z.h))).sort((a,b)=>b.h.length-a.h.length)[0];if(!w)continue;const pool=shuffle(ws.filter(z=>z.h!==w.h&&z.h.length===w.h.length&&!x.h.includes(z.h)));if(pool.length<3)continue;
      const ctx2=`<div class="panel xtpass">${c.map(y=>`<p class="hz">${esc((y.sp&&y.sp.length>1?y.sp+'：':'')+(y===x?y.h.replace(w.h,'【＿＿】'):y.h))}</p>`).join('')}</div>`;
      out.push({ask:ctx2+'<p class="sub">Chọn từ điền vào chỗ 【＿＿】 trong đoạn văn:</p>',opts:shuffle([{t:w.h,ok:1,hz:1}].concat(pool.slice(0,3).map(z=>({t:z.h,hz:1})))),fb:xtRev(x)});break}}
  return out}
function xtGenTrue(l,x,src){const sw=xtSwapWord(l,x.h);const truth=!sw||rnd(2)===0;const st=truth?x.h:sw.s;return rMcq({ask:`<p class="sub">Câu sau có <b>đúng</b> như trong ${src||'bài'} không?</p><div class="sent hz" style="font-size:24px">${esc(st)}</div>`,opts:[{t:'✓ Đúng',ok:truth},{t:'✗ Sai',ok:!truth}],fb:'Câu gốc:'+xtRev(x),say:x.h})}
function xtGenBlank(l,x){const ws=allW(l).filter(w=>xtHan(w.h)&&!/[\s，]/.test(w.h));const c=shuffle(ws.filter(w=>x.h.includes(w.h))).sort((a,b)=>b.h.length-a.h.length)[0];if(!c)return null;const pool=shuffle(ws.filter(w=>w.h!==c.h&&w.h.length===c.h.length&&!x.h.includes(w.h)));if(pool.length<3)return null;
  return rMcq({ask:`<p class="sub">Chọn từ điền vào chỗ trống:</p><div class="sent hz" style="font-size:24px">${esc(x.h.replace(c.h,'＿'.repeat(c.h.length)))}</div>`,opts:shuffle([{t:c.h,ok:1,hz:1}].concat(pool.slice(0,3).map(w=>({t:w.h,hz:1})))),fb:xtRev(x),say:x.h})}
function xtMakeErr(x){const seg=segment(x.h);const MW=['个','本','张','杯','件','双','条','只','辆','位','家','碗','瓶','岁','口','门','次','块','节','套'];
  const mi=seg.findIndex(s=>MW.includes(s));if(mi>=0&&rnd(2)){const r=shuffle(MW.filter(m=>m!==seg[mi]&&!['岁','次','块','节','口'].includes(m)))[0];const b=seg.slice();b[mi]=r;return{bad:b.join(''),hint:'Sai lượng từ'}}
  if(seg.length<3)return null;for(let t=0;t<8;t++){const j=rnd(seg.length-1);if(seg[j]===seg[j+1])continue;const b=seg.slice();[b[j],b[j+1]]=[b[j+1],b[j]];const s=b.join('');if(s!==seg.join(''))return{bad:s,hint:'Sai trật tự từ: có hai từ/cụm từ đứng sai vị trí'}}return null}
/* điều phối các phần mới */
function xtSkill(l,k,R,L,P,alive,exN){const N=XN;
  if(k==='hn')return xtRun(l,k,xtGenListen(l,L,R,P,N).map(r=>({render:r})),alive);
  if(k==='hd'){const C=xtChunks(l,L);let items=[];let ci=0,g=0;const order=shuffle(C.slice());while(items.length<N&&g<60){const c=order[ci%order.length];const rnum=Math.floor(ci/order.length);ci++;g++;
      items=items.concat(xtChunkQs(c,P,`Nghe đoạn ${ci}`,true).slice(0,5).map(q=>({sec:'Đoạn '+ci+(rnum?' (lần '+(rnum+1)+')':''),render:rMcq(q)})))}
    return xtRun(l,k,items,alive)}
  if(k==='gh'){const ps=xtPairs(l,L,R);const uniq=[...new Map(ps.map(p=>[cwNorm(p.q.h),p])).values()];const rounds=[];let pool=xtTake(uniq,N*2),need=N;
    while(need>0&&pool.length){const r=[];const seen=new Set();while(r.length<Math.min(5,need)&&pool.length){const p=pool.shift();const a=cwNorm(p.a.h);if(seen.has(a)||r.includes(p)){continue}seen.add(a);r.push(p)}if(r.length<2)break;rounds.push(r);need-=r.length}
    return xtRun(l,k,rounds.map(r=>({w:r.length,render:rMatch(r)})),alive)}
  if(k==='dg'){const src=P.filter(x=>x.src!=='rd'&&xtHan(x.h)>=3),C=[];const s2=shuffle(src.slice());for(let s=0;s+5<=s2.length;s+=6)C.push(s2.slice(s,s+6));xtChunks(l,L).slice(0,3).forEach(c=>C.push(c));
    let items=[];let ci=0;const order=shuffle(C);while(items.length<N&&ci<80){const c=order[ci%order.length];ci++;const qs=xtChunkQs(c,P,'',false,l).slice(0,4);
      const sw=c.find(x=>xtSwapWord(l,x.h));if(sw){const w=xtSwapWord(l,sw.h);const others=shuffle(c.filter(y=>y!==sw)).slice(0,2);const ctx=`<div class="panel xtpass">${c.map(x=>`<p class="hz">${esc((x.sp&&x.sp.length>1?x.sp+'：':'')+x.h)}</p>`).join('')}</div>`;
        qs.push({ask:ctx+'<p class="sub">Theo đoạn văn, câu nào <b>sai</b> (bị đổi một từ)?</p>',opts:shuffle([{t:w.s,ok:1,hz:1},{t:sw.h,hz:1}].concat(others.map(y=>({t:y.h,hz:1})))),fb:'Câu gốc:'+xtRev(sw)})}
      items=items.concat(qs.map(q=>({sec:'Đoạn '+ci,render:rMcq(q)})))}
    return xtRun(l,k,items.slice(0,Math.max(N,items.length>N?N:items.length)),alive,{time:N*35})}
  if(k==='dc'||k==='vd'){const ws=[...new Map(allW(l).filter(w=>xtHan(w.h)&&w.p&&w.v).map(w=>[w.h,w])).values()];const pref=ws.filter(w=>xtHan(w.h)>=2);const W2=xtTake(pref.length>=10?pref:ws,N);
    const exOf=w=>shuffle(P.filter(x=>x.h.includes(w.h))).slice(0,2);
    if(k==='dc')return xtRun(l,k,W2.map(w=>({render:rWrite({w,ex:exOf(w)},'dc',l)})),alive);
    const topics=[l.title.replace(/^Bài \d+ · /,''),l.desc,'Một ngày của tôi (dùng từ của bài)','Kể cho bạn về chủ đề của bài','Viết tin nhắn cho bạn về chủ đề của bài','Kể lại bài đọc theo cách của bạn'];const items=[];
    for(let t=0;t<6;t++){const sent=[];for(let j=0;j<5;j++){const w=W2[t*5+j];const ti=j+1;items.push({sec:'Đề '+(t+1),render:rWrite({w,ex:exOf(w),topic:topics[t],ti,onRes:(v)=>{sent[j]=v}},'vd',l)})}
      items.push({w:0,sec:'Đề '+(t+1),render:(wrap,hd,done,next,adj,last)=>{const para=sent.filter(Boolean).join('');done(0);
        wrap.innerHTML=hd+`<p class="sub">Đoạn văn của bạn · đề: <b>${esc(topics[t])}</b></p><div class="panel hz" style="font-size:21px;line-height:1.8">${esc(para||'(chưa viết)')}</div><p class="wstat" id="xtCm">${samp&&para?'Claude đang nhận xét đoạn văn…':'Đọc lại đoạn văn: các câu có nối ý với nhau không? Có thể thêm 先…然后…, 因为…所以… để liền mạch hơn.'}</p><div class="row" style="justify-content:center">${xtNxt(last)}</div>`;
        wrap.querySelector('[data-xn]').onclick=next;
        if(samp&&para)xtClaude(`Bạn là giáo viên tiếng Trung. Người Việt học ${xtLvN(l)} viết đoạn văn theo đề "${topics[t]}": "${para}". Hãy sửa lỗi và nhận xét ngắn. Trả về JSON {"sua":"đoạn văn đã sửa (chữ Hán)","nhanxet":"2-3 câu nhận xét bằng tiếng Việt"}.`).then(r=>{const e=wrap.querySelector('#xtCm');if(!e)return;e.innerHTML=r?`${esc(r.nhanxet||'')}${r.sua?`<div class="hz" style="font-size:20px;margin-top:6px">✎ ${esc(r.sua)}</div>`:''}`:'Chưa nhận được nhận xét của Claude.'})}})}
    return xtRun(l,k,items,alive)}
  if(k==='sc'){const items=[];xtTake(P.filter(x=>segment(x.h).length>=4&&xtHan(x.h)<=18),N*3).forEach(x=>{if(items.length>=N)return;const e=xtMakeErr(x);if(e)items.push({render:rWrite(Object.assign({},x,e,{ex:[x]}),'sc',l)})});return xtRun(l,k,items,alive)}
  if(k==='sh')return xtRun(l,k,xtTake(P.filter(x=>{const n=xtHan(x.h);return n>=3&&n<=16}),N).map(x=>({render:rSpeak(x,'sh',l)})),alive);
  if(k==='kl'){const ws=allW(l).filter(w=>xtHan(w.h)>=2);const base=L.filter(x=>xtHan(x.h)>=3&&x.v);let seq=base.slice();while(seq.length<N)seq=seq.concat(base);
    return xtRun(l,k,seq.slice(0,N).map((x,i)=>({sec:i<base.length?'Lần 1':'Lần 2',render:rSpeak(Object.assign({},x,{kw:ws.filter(w=>x.h.includes(w.h)).map(w=>w.h).slice(0,3)}),'kl',l)})),alive)}
  if(k==='hm'){const ps=xtPairs(l,L,R).filter(p=>/[？?吗呢]/.test(p.q.h));return xtRun(l,k,xtTake(ps.length?ps:xtPairs(l,L,R),N).map(p=>({render:rSpeak({h:p.q.h,p:p.q.p,v:p.q.v,a:p.a,keys:p.keys},'hm',l)})),alive)}
  if(k==='de'&&!exN){const o=XT[l.id]||{};const done=[...Array(10)].filter((_,i)=>o['de'+(i+1)]!=null).length;
    B.innerHTML=`<div class="q pk"><p class="sub">📋 Đề thi thử · ${done}/10 đề đã làm</p><p class="note" style="margin:4px 0 12px">10 đề khác nhau, mỗi đề 30 câu: Nghe 10 · Đọc 10 · Viết 5 · Nói 5, làm trong 30 phút. Mỗi đề luôn giữ nguyên câu hỏi nên làm lại sẽ thấy mình tiến bộ.</p>
      <div class="xtgrid">${[...Array(10)].map((_,i)=>{const v=o['de'+(i+1)];return`<button class="xtcard" data-xg="de${i+1}"><b>Đề ${i+1}</b><span>30 câu · 30 phút</span><i style="color:${(v||0)>=80?'var(--ok)':'var(--mute)'}">${v!=null?'Cao nhất '+v+'%':'Chưa làm'}</i></button>`}).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:12px"><button class="btn" data-xg="menu">← Bài tập thêm</button></div></div>`;return}
  if(k==='de'){const MR=Math.random;let sd=(exN*7919+[...l.id].reduce((a,c)=>a*31+c.charCodeAt(0),7))>>>0;Math.random=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};const it=[];try{xtGenListen(l,L,R,P,7).forEach(r=>it.push({sec:'Nghe',render:r}));const c=shuffle(xtChunks(l,L))[0];if(c)xtChunkQs(c,P,'Nghe đoạn',true).slice(0,3).forEach(q=>it.push({sec:'Nghe',render:rMcq(q)}));
    {let g=0;while(it.length<10&&g<20){g++;xtGenListen(l,L,R,P,3).slice(g%3,g%3+1).forEach(r=>it.push({sec:'Nghe',render:r}))}}
    R.q.forEach(q=>{const a=q.opts.find(o=>o.ok);it.push({sec:'Đọc',render:rMcq({ask:`<p class="sub">Đọc hiểu: chọn đáp án đúng theo bài đọc</p><div class="hz" style="font-size:24px">${esc(q.h)}</div>`,opts:shuffle(q.opts.map(o=>({t:o.t,ok:o.ok,hz:1}))),say:a.t})})});
    const rp=shuffle(P.filter(x=>xtHan(x.h)>=4));let r0=0;while(it.filter(x=>x.sec==='Đọc').length<10&&r0<rp.length){const x=rp[r0++];const g=r0%2?xtGenTrue(l,x,XSRC[x.src]):xtGenBlank(l,x);if(g)it.push({sec:'Đọc',render:g})}
    xtTake(P.filter(x=>{const s=segment(x.h).length;return s>=3&&s<=10}),3).forEach(x=>it.push({sec:'Viết',render:rSw(x)}));
    const ws=shuffle(allW(l).filter(w=>xtHan(w.h)>=2&&w.p&&w.v));ws.slice(0,2).forEach(w=>it.push({sec:'Viết',render:rWrite({w,ex:shuffle(P.filter(x=>x.h.includes(w.h))).slice(0,2)},'dc',l)}));
    xtTake(P.filter(x=>{const n=xtHan(x.h);return n>=3&&n<=14}),3).forEach(x=>it.push({sec:'Nói',render:rSpeak(x,'sh',l)}));
    xtTake(xtPairs(l,L,R).filter(p=>!p.rq),2).forEach(p=>it.push({sec:'Nói',render:rSpeak({h:p.q.h,p:p.q.p,v:p.q.v,a:p.a,keys:p.keys},'hm',l)}));
    }finally{Math.random=MR}
    return xtRun(l,k,it,alive,{time:30*60,sk:'de'+exN,lab:'Đề '+exN})}}

window._xt={xtLines,xtSents,xtPyIn,xtPyN,xtRd,segment,lb:id=>LB[id]};
document.addEventListener('click',e=>{const b=e.target.closest('[data-xg]');if(!b||!B.contains(b))return;const l=LB[LS.id];if(!l)return;e.stopPropagation();LS.x=1;xtGo(l,b.dataset.xg)},true);

window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
