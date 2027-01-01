'use strict';
const $=s=>document.querySelector(s),root=$('#app'),modal=$('dialog'),key='mlstudy-v1';
const state={done:[],saved:[],wrong:[],history:[],dark:false,run:null};
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
let messageTimer;
function toast(m){$('#toast').textContent=m;clearTimeout(messageTimer);messageTimer=setTimeout(()=>$('#toast').textContent='',3000)}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('Trình duyệt không cho lưu dữ liệu. Hãy bật bộ nhớ trang web.')}}
const all=Object.fromEntries(questions.map(q=>[q.id,q]));
const topic=t=>lessons.find(x=>x.id==t);
const uniq=qs=>[...new Map(qs.map(q=>[q.title,q])).values()];
const pool=uniq([...questions].reverse()).reverse();
const byTopic=t=>pool.filter(q=>q.t==t);
const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const years=['20211','20221','20222'];
const source=q=>q.source==='extra'?'Mở rộng · L'+q.t+' · Bài '+((q.n-1)%5+1):'Kỳ '+q.source+(q.source==='20221'?' · Trang ':' · Câu ')+q.n;
const toggle=(a,id)=>{if(a.includes(id))a.splice(a.indexOf(id),1);else a.push(id)};
const button=(act,label,cls='btn',title='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+label+'</button>';
const tool=(act,i,label,active=false)=>button(act,icon(i,20,active),'tool'+(active?' on':''),label);
const link=(url,label,cls='btn')=>'<a class="'+cls+'" href="#'+url+'">'+label+'</a>';
const back=(url='home',txt='Chủ đề')=>link(url,icon('back',17)+txt,'back');
const head=(title,sub)=>'<div class="head"><h1>'+title+'</h1><p>'+sub+'</p></div>';
const badge=t=>'<span class="badge" style="--c:'+colors[t]+'">L'+t+'</span>';
const pad=n=>String(n).padStart(2,'0');
const time=s=>pad(Math.floor(s/60))+':'+pad(s%60);
const seconds=r=>Math.max(0,Math.ceil((r.end-Date.now())/1000));
const totals=r=>r.ids.filter(id=>r.answers[id]).length;
const bookmarks=id=>tool('bookmark:'+id,'saved',state.saved.includes(id)?'Bỏ lưu câu này':'Lưu câu hỏi',state.saved.includes(id));
function chrome(page){
 document.documentElement.classList.toggle('dark',state.dark);
 $('nav').innerHTML=[['home','book','Chủ đề'],['exams','exam','Luyện đề'],['saved','saved','Đã lưu'],['history','history','Lịch sử']].map(([url,i,title])=>link(url,icon(i,18)+title,((page==='lesson'?'home':page==='quiz'?'exams':page==='result'?'history':page)===url?'active':'navlink'))).join('');
 $('.tools').innerHTML=tool('search','search','Tìm kiếm (/)')+'<i></i>'+tool('theme',state.dark?'sun':'moon','Đổi giao diện');
}
function resume(){const r=state.run;return r?'<div class="resume"><div><b>'+r.name+'</b><small>Đã trả lời '+totals(r)+'/'+r.ids.length+(r.end?' · Đồng hồ vẫn chạy':'')+'</small></div>'+link('quiz','Tiếp tục '+icon('next',16),'btn primary')+'</div>':''}
let filter='all';
function cards(){
 const visible=lessons.filter(l=>filter==='all'||state.done.includes(l.id)===(filter==='done'));
 return visible.map(l=>link('lesson/'+l.id,'<div class="art" style="--c:'+colors[l.id]+'">'+badge(l.id)+figure(l.id)+'</div><h3>'+l.name+'</h3><p>'+l.desc+'</p><div class="cardfoot">'+icon('question',16)+byTopic(l.id).length+' câu hỏi'+(state.done.includes(l.id)?'<span class="green">'+icon('check',15)+' Đã học</span>':'')+'<span class="go">'+icon('next',19)+'</span></div>','card')).join('')||'<p>Chưa có bài nào trong nhóm này.</p>';
}
function home(){
 const next=lessons.find(l=>!state.done.includes(l.id))||lessons[0];
 return '<section class="hero"><canvas id="terrain" aria-hidden="true"></canvas><div class="intro"><div class="eyebrow"><i></i>ÔN TẬP CUỐI KỲ</div><h1>Nhập môn Học máy</h1><div class="meta"><span>'+icon('book')+'10 chủ đề</span><span>'+icon('layers')+pool.length+' câu hỏi</span><span>'+icon('exam')+'3 đề thi</span></div><div class="actions">'+link('lesson/'+next.id,(state.done.length===0?'Bắt đầu học':state.done.length===10?'Ôn lại từ đầu':'Học tiếp')+icon('next',18),'btn primary')+link('exams',icon('pen',17)+'Luyện đề','btn ghost')+'</div></div></section>'+resume()+
 '<div class="row sectionhead"><h2>Chủ đề ôn tập</h2><div class="progress"><div class="track"><span style="width:'+state.done.length*10+'%"></span></div>'+state.done.length+'/10 đã học</div><label class="filter">'+icon('filter',17)+'<select id="filter" aria-label="Lọc chủ đề">'+[['all','Tất cả'],['open','Chưa học'],['done','Đã học']].map(([k,v])=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'+icon('down',15)+'</label></div><div class="cards">'+cards()+'</div><p class="note">Gồm 79 câu khác nhau từ 3 kỳ thi và 50 câu mở rộng. Các câu trùng giữa các kỳ được gộp khi ôn theo chủ đề.</p>';
}
function pdfLink(id,label){
 const url=window.pdfSources?.[id];
 return url?'<a href="'+url+'" target="_blank" rel="noopener" class="btn pdf">'+icon('exam',16)+label+'</a>':'';
}
function lesson(l){
 if(chapterData[l.id])return chapterLesson(l);
 const done=state.done.includes(l.id),next=lessons[lessons.indexOf(l)+1];
 return back()+'<div class="layout"><article class="panel article"><div class="row">'+badge(l.id)+'<small>Slide '+l.pages+'</small>'+pdfLink(l.id,'Slide gốc')+'</div><h1>'+l.name+'</h1>'+l.parts.map(([h,p],i)=>'<h2 id="part'+i+'">'+(i+1)+'. '+h+'</h2><p>'+p+'</p>').join('')+'<div class="formula">'+l.formula+'</div><h2 id="part3">Ví dụ · '+l.example+'</h2><p>'+l.solution+'</p><aside class="tip"><b>Dễ nhầm</b><p>'+l.tip+'</p></aside><div class="actions">'+button('done:'+l.id,icon('check')+(done?'Đã học · Bỏ đánh dấu':'Đánh dấu đã học'),done?'btn':'btn primary')+link(next?'lesson/'+next.id:'exams',next?'Bài tiếp theo '+icon('next'):'Luyện đề '+icon('next'))+'</div></article><aside class="panel side" style="--c:'+colors[l.id]+'">'+figure(l.id)+'<h3>Trong bài này</h3>'+[...l.parts.map(p=>p[0]),'Ví dụ và lưu ý'].map((h,i)=>button('scroll:'+i,h,'textbtn')).join('')+'<hr>'+button('start:t'+l.id,'Luyện '+byTopic(l.id).length+' câu '+icon('next'),'btn primary full')+button('start:d'+l.id,'5 câu mở rộng','btn full')+'<small>Xem lời giải ngay sau khi kiểm tra từng câu.</small></aside></div>';
}
function exams(){
 return head('Luyện đề','Chọn một đề theo kỳ thi hoặc tạo lượt ôn tổng hợp từ 10 chủ đề.')+resume()+
 '<div class="panel mix"><div><h2>'+icon('shuffle',23)+' Ôn tập tổng hợp</h2><p>Trộn câu hỏi từ nhiều chủ đề, không lặp câu trong một lượt.</p></div><div class="actions"><select aria-label="Số câu" id="amount">'+[10,20,30,45].map(n=>'<option value="'+n+'">'+n+' câu</option>').join('')+'</select>'+button('start:mix','Bắt đầu '+icon('next',17),'btn primary')+'</div></div>'+
 '<h2 class="blocktitle">Đề cuối kỳ</h2><div class="cards">'+years.map((y,i)=>'<section class="panel exam"><small>ĐỀ '+pad(i+1)+'</small><h2>Học kỳ '+y+'</h2><div class="row">'+icon('question',17)+questions.filter(q=>q.source===y).length+' câu '+icon('time',17)+'60 phút</div><p>'+['Bản chụp bắt đầu từ câu 2 và kết thúc ở câu 45.','Gộp ảnh trùng, tra cứu theo trang PDF vì số câu bị lặp.','Dịch từ tiếng Anh. Bỏ câu 34 bị mất nội dung và phần cuối bị cắt.'][i]+'</p>'+button('start:'+y,'Thi thử '+icon('next',17),'btn primary full')+button('start:p'+y,'Luyện từng câu','btn full')+pdfLink(y,'Mở đề gốc')+'</section>').join('')+'</div><div class="panel mix"><div><h3>Câu hỏi mở rộng</h3><p>50 bài tự soạn, mỗi chủ đề 5 câu.</p></div>'+button('start:extra','Luyện ngay '+icon('next',17))+'</div><p class="note">Các đề được biên soạn lại từ ảnh chụp. Một số câu bị khuất lựa chọn hoặc có cách hiểu khác nhau đã được diễn đạt rõ hơn và bổ sung phương án. Đáp án và lời giải dùng để tham khảo. Thi thử chấm đồng đều trên thang 10, chỉ tính đúng khi chọn đủ và không chọn thừa. Đồng hồ 60 phút tiếp tục chạy khi đóng trang.</p>';
}
function openBox(html){modal.innerHTML='<div class="box">'+tool('close','close','Đóng')+html+'</div>';if(!modal.open)modal.showModal()}
function ask(h,p,a,yes){openBox('<h2>'+h+'</h2><p>'+p+'</p><div class="actions">'+button('close','Quay lại')+button(a,yes,'btn primary')+'</div>')}
let pending;
function start(mode){
 let list,name,timed=years.includes(mode);
 if(mode==='mix'){
 const count=+$('#amount').value;
 const by=lessons.map(l=>shuffle(byTopic(l.id)));
 list=shuffle(Array.from({length:count},(_,i)=>by[i%10].pop()));
 name='Ôn tập tổng hợp';
 }else if(mode==='extra'){list=shuffle(questions.filter(q=>q.source==='extra'));name='Câu hỏi mở rộng'}
 else if(['saved','wrong'].includes(mode)){list=state[mode].map(id=>all[id]);name=mode==='saved'?'Câu đã lưu':'Ôn lại câu sai'}
 else if(mode.startsWith('r')){const entry=state.history.find(r=>r.start==mode.slice(1)); list=entry.ids.filter(id=>entry.answers[id]!==all[id].key).map(id=>all[id]);name='Làm lại câu chưa đúng'}
 else if(mode.startsWith('t')||mode.startsWith('d')){const t=mode.slice(1);list=shuffle(byTopic(t).filter(q=>mode[0]==='t'||q.source==='extra'));name='L'+t+' · '+topic(t).name}
 else {const y=mode.replace('p','');list=questions.filter(q=>q.source===y);name=(timed?'Thi thử':'Luyện đề')+' · '+y}
 if(!list.length)return;
 pending={name,ids:list.map(q=>q.id),answers:{},checked:[],flags:[],index:0,timed};
 if(state.run||timed)ask(name,(state.run?'Bắt đầu lượt mới sẽ thay bài đang làm “'+state.run.name+'”. ':'')+(timed?'Bạn có 60 phút cho '+list.length+' câu. Hết giờ, hệ thống tự nộp và hiện lời giải.':'Kết quả của lượt đang làm sẽ không được lưu.'),'launch',timed?'Bắt đầu thi':'Bắt đầu lượt mới');else launch();
}
function go(hash){if(location.hash==='#'+hash)render();else location.hash=hash}
function launch(){
 const now=Date.now();state.run={...pending,start:now,end:pending.timed?now+3600000:null};save();go('quiz');
}
function choices(q,ans='',show=false){
 return '<div class="choices">'+q.opts.map((v,i)=>{
 const ch='abcde'[i],sel=ans.includes(ch),good=q.key.includes(ch);
 return '<button class="choice '+(show?(good?'right':sel?'bad':''):(sel?'picked':''))+'" aria-pressed="'+sel+'" data-act="pick:'+ch+'" '+(show?'disabled':'')+'><b>'+ch.toUpperCase()+'</b><span>'+v+'</span>'+(show&&good?icon('check'):sel?icon(show?'close':'check'):'')+'</button>'
 }).join('')+'</div>'+(show?'<div class="explain '+(ans===q.key?'ok':'')+'"><b>'+(ans===q.key?'Chính xác':ans?'Chưa đúng':'Chưa trả lời')+' · Đáp án '+q.key.toUpperCase().split('').join(', ')+'</b><p>'+q.ex+'</p></div>':'');
}
function quiz(){
 const r=state.run;if(!r)return exams();
 const i=r.index,q=all[r.ids[i]],ans=r.answers[q.id]||'',show=r.checked.includes(q.id),last=i===r.ids.length-1;
 return '<div class="row quizhead">'+back('exams','Luyện đề')+'<strong>'+r.name+'</strong>'+(r.end?'<b id="clock">'+time(seconds(r))+'</b>':'')+'</div><div class="layout"><section class="panel test"><div class="row">'+badge(q.t)+'<small>'+source(q)+'</small><div class="push"></div>'+tool('flag','flag','Đánh dấu xem lại',r.flags.includes(q.id))+bookmarks(q.id)+'</div><h3>Câu '+(i+1)+' / '+r.ids.length+' · '+(q.key.length>1?'Chọn nhiều đáp án':'Chọn một đáp án')+'</h3><h2>'+q.title+'</h2>'+choices(q,ans,show)+'<div class="actions">'+(i?button('jump:'+(i-1),icon('back',16)+'Trước'):'')+'<div class="push"></div>'+(!r.timed&&!show&&ans?button('check','Kiểm tra','btn primary'):last?button('submit','Nộp bài','btn primary'):button('jump:'+(i+1),'Câu tiếp '+icon('next',16),'btn primary'))+'</div></section><aside class="panel side"><h3>Đã trả lời '+totals(r)+'/'+r.ids.length+'</h3><div class="numbers">'+r.ids.map((id,j)=>button('jump:'+j,j+1,'num '+(i===j?'here ':'')+(r.flags.includes(id)?'flagged ':'')+(r.checked.includes(id)?r.answers[id]===all[id].key?'correct':'incorrect':r.answers[id]?'filled':''))).join('')+'</div><small>Chấm cam là câu đánh dấu xem lại.</small>'+button('submit','Nộp bài','btn full')+button('exit','Thoát và lưu bài','btn full')+'</aside></div>';
}
function submit(expired=false){
 const r=state.run;if(!r)return;
 r.score=0;
 for(const id of r.ids){
 const good=r.answers[id]===all[id].key;
 if(good)r.score++;
 const equivalents=state.wrong.filter(old=>all[old].title===all[id].title);
 for(const old of equivalents)toggle(state.wrong,old);
 if(!good)state.wrong.push(id);
 }
 r.duration=expired?3600:Math.floor((Date.now()-r.start)/1000);r.expired=expired;
 state.history.unshift(r);state.history=state.history.slice(0,60);state.run=null;save();modal.close();go('result/'+r.start);
}
const grade=r=>(10*r.score/r.ids.length).toFixed(1).replace('.',',');
const date=r=>new Date(r.start).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});
function review(q,ans='',i=''){
 return '<section class="panel review"><div class="row">'+badge(q.t)+'<small>'+source(q)+'</small><div class="push"></div>'+bookmarks(q.id)+'</div><h3>'+i+q.title+'</h3>'+choices(q,ans,true)+link('lesson/'+q.t,'Ôn lại '+topic(q.t).name+icon('next',16),'back')+'</section>';
}
function result(r){
 if(!r)return historyPage();
 const skipped=r.ids.length-totals(r);
 return '<div class="narrow">'+back('history','Lịch sử')+'<section class="panel summary"><small>'+(r.expired?'Đã hết giờ · ':'')+date(r)+' · '+time(r.duration)+'</small><h2>'+r.name+'</h2><strong>'+grade(r)+' / 10</strong><p>'+r.score+' đúng · '+(totals(r)-r.score)+' sai · '+skipped+' bỏ trống</p><div class="actions">'+(r.score<r.ids.length?button('start:r'+r.start,'Làm lại câu chưa đúng','btn primary'):'')+link('exams','Luyện đề khác')+'</div></section><div class="row blocktitle"><h2>Lời giải</h2><label><input type="checkbox" id="onlywrong"> Chỉ câu chưa đúng</label></div><div class="reviews">'+r.ids.map((id,i)=>'<div class="'+(r.answers[id]===all[id].key?'passed':'missed')+'">'+review(all[id],r.answers[id],(i+1)+'. ')+'</div>').join('')+'</div></div>';
}
function historyPage(){
 return '<div class="narrow">'+head('Lịch sử làm bài','Lưu 60 lượt gần nhất trong trình duyệt này.')+resume()+(state.history.map(r=>link('result/'+r.start,'<div><b>'+r.name+'</b><small>'+date(r)+' · '+r.score+'/'+r.ids.length+' câu đúng</small></div><strong>'+grade(r)+'/10</strong>'+icon('next'),'panel record')).join('')||empty('Bạn chưa nộp bài nào.'))+'</div>';
}
function empty(m){return '<div class="panel empty">'+icon('book',32)+'<p>'+m+'</p>'+link('exams','Đến luyện đề','btn primary')+'</div>'}
function saved(mode){
 const arr=state[mode];
 return '<div class="narrow">'+head('Sổ ôn tập','Lưu câu cần nhớ hoặc luyện lại các câu sai và bỏ trống.')+'<div class="actions tabs">'+['saved','wrong'].map(m=>link(m,(m==='saved'?'Đã lưu':'Cần ôn lại')+' ('+state[m].length+')','btn '+(m===mode?'selected':''))).join('')+'<div class="push"></div>'+(arr.length?button('start:'+mode,'Luyện '+arr.length+' câu','btn primary'):'')+'</div>'+(arr.map(id=>review(all[id],state.history.find(r=>r.ids.includes(id))?.answers[id])).join('')||empty(mode==='saved'?'Bấm biểu tượng dấu trang ở câu hỏi để lưu vào đây.':'Chưa có câu sai hoặc bỏ trống.'))+'</div>';
}
function render(top=true){
 let [page='home',id]=location.hash.slice(1).split('/');page=page||'home';
 if(page==='wrong')chrome('saved');else chrome(page);
 if(modal.open)modal.close();
 root.innerHTML=page==='lesson'&&topic(id)?lesson(topic(id)):page==='exams'?exams():page==='quiz'?quiz():page==='result'?result(state.history.find(r=>r.start==id)):page==='history'?historyPage():['saved','wrong'].includes(page)?saved(page):home();
 landscape();if(top)scrollTo(0,0);syncChapter();
}
function search(){
 openBox('<h2>Tìm kiếm</h2><input id="query" type="search" placeholder="Nhập tên bài, công thức hoặc câu hỏi…" aria-label="Tìm kiếm"><div id="matches"></div>');
 const input=$('#query');input.focus();
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d');
 input.oninput=()=>{
 const v=norm(input.value.trim());
 $('#matches').innerHTML=lessons.filter(l=>norm('L'+l.id+' '+l.name+' '+l.desc+' '+(chapters[l.id]||[l.parts,l.formula,l.example,l.solution,l.tip].join(' '))).includes(v)).map(l=>link('lesson/'+l.id,badge(l.id)+l.name,'match')).join('')+(v?pool.filter(q=>norm(q.title+' '+q.ex).includes(v)).slice(0,25).map(q=>button('preview:'+q.id,badge(q.t)+q.title,'match')).join(''):'')||'<p>Không tìm thấy kết quả.</p>';
 };input.oninput();
}
function tick(){
 const r=state.run;if(!r?.end)return false;
 const left=seconds(r);
 if(!left){submit(true);return true}
 if($('#clock'))$('#clock').textContent=time(left);return false;
}
document.addEventListener('click',e=>{
 if(tick())return;
 const a=e.target.closest('a');
 if(a&&modal.open)modal.close();
 if(e.target===modal)modal.close();
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const [action,id]=b.dataset.act.split(':'),r=state.run;
 if(action==='theme'){state.dark=!state.dark;save();chrome(location.hash.slice(1).split('/')[0].replace('wrong','saved')||'home');return}
 if(action==='close'){modal.close();return}
 if(action==='search'){search();return}
 if(action==='preview'){openBox(review(all[id]));return}
 if(action==='scroll'){jumpChapter(+id);return}
 if(action==='done'){toggle(state.done,+id);save();
 if(chapterData[id]){
  const read=state.done.includes(+id);
  b.innerHTML=icon('check')+(read?'Đã học · Bỏ đánh dấu':'Đánh dấu đã học');
  b.classList.toggle('selected',read);
 }else render(false);
 toast(state.done.includes(+id)?'Đã hoàn thành L'+id:'Đã bỏ đánh dấu');return}
 if(action==='bookmark'){
 toggle(state.saved,id);save();b.outerHTML=bookmarks(id);
 if(location.hash==='#saved'&&!modal.open)render(false);
 toast(state.saved.includes(id)?'Đã lưu câu hỏi':'Đã bỏ lưu');return
 }
 if(action==='start'){start(id);return}
 if(action==='launch'){modal.close();launch();return}
 if(!r)return;
 const q=all[r.ids[r.index]];
 if(action==='submit'){ask('Nộp bài?', 'Bạn đã trả lời '+totals(r)+'/'+r.ids.length+' câu. Câu bỏ trống được tính là chưa đúng.','finish','Nộp và xem điểm');return}
 if(action==='finish'){submit();return}
 if(action==='exit'){go('exams');return}
 if(action==='flag')toggle(r.flags,q.id);
 if(action==='pick'&&!r.checked.includes(q.id)){
 let arr=(r.answers[q.id]||'').split('');
 if(q.key.length>1)toggle(arr,id);else arr=[id];
 r.answers[q.id]=arr.sort().join('');
 }
 if(action==='check'&&r.answers[q.id]&&!r.timed&&!r.checked.includes(q.id))r.checked.push(q.id);
 if(action==='jump')r.index=+id;
 save();render(action==='jump');
});
document.addEventListener('change',e=>{
 if(e.target.id==='filter'){filter=e.target.value;$('.cards').innerHTML=cards()}
 if(e.target.id==='onlywrong')$('.reviews').classList.toggle('hidepassed',e.target.checked);
});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!modal.open){e.preventDefault();search()}});
window.addEventListener('hashchange',()=>render());
window.addEventListener('pageshow',()=>tick());
setInterval(tick,500);render();tick();
// An optional, machine-specific PDF index is kept outside version control.
if(location.protocol==='file:'){
 const local=document.createElement('script');
 local.src='local.js';
 local.onload=()=>{if(/^#(lesson|exams)/.test(location.hash)&&!modal.open)render(false)};
 document.head.append(local);
}
