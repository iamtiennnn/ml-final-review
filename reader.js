// Chapter text is bundled with the page so file:// and GitHub Pages behave alike.
const chapterData = {};
for (const [id, raw] of Object.entries(chapters)) {
  const [intro, ...sections] = raw.trim().split('\n# ');
  chapterData[id] = {intro, sections: sections.map(section => {
    const [title, ...lines] = section.trim().split('\n');
    return {title, lines};
  })};
}
const inline = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
  .replace(/x_d/g,'x<sub>d</sub>').replace(/θⱼ꜀/g,'θ<sub>j,c</sub>')
  .replace(/wⱼₕ/g,'w<sub>j,h</sub>');

// Trace the example from the ID3 exercise with the two features of a new customer.
function decisionTree(){
  return '<section class="decision"><div class="kicker">'+icon('layers',17)+' Đi từ gốc tới lá</div>'+
    '<h3>Khách này có mua máy tính?</h3><p>Đổi thu nhập và tuổi. Các ô đậm màu cho biết cây đã dùng câu hỏi nào để dự đoán.</p>'+
    '<div class="tree-fields"><label>Thu nhập<select class="income"><option value="low">Thấp</option><option value="high">Cao</option></select></label>'+
    '<label>Tuổi<select class="age"><option value="young">Trẻ</option><option value="middle">Trung niên</option><option value="older">Lớn tuổi</option></select></label></div>'+
    '<div class="tree-view" aria-live="polite">'+treePath(false,false)+'</div></section>';
}
function treePath(high,middle){
  const node=(label,x,y,active,tail='')=>'<g transform="translate('+x+' '+y+')" class="'+(active?'chosen':'')+'"><rect x="-53" y="-16" width="106" height="32" rx="9"/><text y="5">'+label+'</text>'+tail+'</g>';
  const edge=(path,label,x,y,active)=>'<g class="'+(active?'chosen':'')+'"><path d="'+path+'"/><text x="'+x+'" y="'+y+'">'+label+'</text></g>';
  const result=high?'Thu nhập cao → Mua. Cây đã tới lá nên thay đổi tuổi không ảnh hưởng kết quả.':
    middle?'Thu nhập thấp → Trung niên → Mua.':'Thu nhập thấp → Trẻ hoặc lớn tuổi → Không mua.';
  return '<svg viewBox="0 0 350 247" aria-hidden="true">'+
    edge('M175 38V51H65V100','Cao',89,80,high)+edge('M175 38V51H235V100','Thấp',263,80,!high)+
    edge('M235 125V143H166V205','Trung niên',115,177,!high&&middle)+edge('M235 125V143H288V205','Còn lại',320,177,!high&&!middle)+
    node('Thu nhập?',175,21,true)+node('Mua',65,116,high)+node('Tuổi?',235,116,!high)+
    node('Mua',166,221,!high&&middle)+node('Không mua',288,221,!high&&!middle)+'</svg><p>'+result+'</p>';
}
document.addEventListener('change',e=>{
  const tree=e.target.closest('.decision');
  if(tree)tree.querySelector('.tree-view').innerHTML=treePath(tree.querySelector('.income').value==='high',tree.querySelector('.age').value==='middle');
});

function lessonBlocks(lines) {
  const html=[];
  for (let i=0;i<lines.length;i++) {
    const line=lines[i].trim();
    const text=line.slice(1).trim();
    if(line.startsWith('|')){
      const rows=[];
      while (i<lines.length && lines[i].startsWith('|')) {
        rows.push(lines[i++].slice(1).split('|').map(inline));
      }
      i--;
      const [labels,...body]=rows;
      html.push('<div class="data-table" tabindex="0" role="region" aria-label="Bảng số liệu có thể cuộn ngang"><table><thead><tr>'+
        labels.map(col=>'<th scope="col">'+col+'</th>').join('')+'</tr></thead><tbody>'+
        body.map(row=>'<tr>'+row.map(col=>'<td>'+col+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
    } else if(/^\d+\. /.test(line)){
      const steps=[];
      while (i<lines.length && /^\d+\. /.test(lines[i])) {
        steps.push('<li>'+inline(lines[i++].replace(/^\d+\. /,''))+'</li>');
      }
      i--;
      html.push('<ol class="walk">'+steps.join('')+'</ol>');
    } else if(line[0]==='?'){
      const [prompt,hint,solution]=text.split('~').map(inline);
      html.push('<aside class="challenge"><div class="kicker">'+icon('question',17)+' Tự kiểm tra</div><p>'+prompt+
        '</p><details><summary>Gợi ý</summary><p>'+hint+'</p></details><details><summary>Xem lời giải</summary><p>'+solution+'</p></details></aside>');
    } else if(line[0]==='='){
      html.push('<div class="equation">'+inline(text)+'</div>');
    } else if(line[0]==='!'){
      html.push('<aside class="takeaway"><b>Lưu ý</b> '+inline(text)+'</aside>');
    } else if(line[0]==='@'){
      html.push(text==='tree'?decisionTree():labMarkup(text));
    } else if(line)html.push('<p>'+inline(line)+'</p>');
  }
  return html.join('');
}

function chapterLesson(l){
  const {sections,intro}=chapterData[l.id];
  const next=lessons[lessons.indexOf(l)+1],done=state.done.includes(l.id);
  const items=sections.map((s,i)=>'<button data-act="scroll:'+i+'" class="toc-item"><span>'+pad(i+1)+'</span>'+s.title+'</button>').join('');
  const current=sections.map((s,i)=>'<option value="'+i+'">'+(i+1)+'. '+s.title+'</option>').join('');
  const practice=button('start:t'+l.id,'Luyện '+byTopic(l.id).length+' câu '+icon('next',17),'btn primary full');
  return back()+'<div class="readgrid" style="--c:'+colors[l.id]+'">'+
    '<div class="mobilebar"><label>'+icon('book',17)+'<select aria-label="Chuyển mục trong bài" id="chapter-select"><option value="-1">Mục lục · '+sections.length+' phần</option>'+current+'</select>'+icon('down',16)+'</label>'+button('start:t'+l.id,'Luyện tập','btn primary')+'</div>'+
    '<article class="panel reader"><div class="row">'+badge(l.id)+'<small>Slide '+l.pages+'</small>'+pdfLink(l.id,'Slide gốc')+'</div><h1>'+l.name+'</h1>'+
    '<p class="introtext">'+intro+'</p>'+
    sections.map((s,i)=>'<section class="unit" id="part'+i+'"><h2><span>'+pad(i+1)+'</span>'+s.title+'</h2>'+lessonBlocks(s.lines)+'</section>').join('')+
    '<div class="finish"><h3>Ôn lại kiến thức</h3><p>Chọn đáp án và bấm <strong>Kiểm tra</strong> để xem lời giải từng câu.</p><div class="actions">'+
    practice+button('start:d'+l.id,'5 câu mở rộng')+'</div></div><div class="actions bottom-actions">'+
    button('done:'+l.id,icon('check')+(done?'Đã học · Bỏ đánh dấu':'Đánh dấu đã học'),done?'btn selected':'btn')+
    link(next?'lesson/'+next.id:'exams',next?'Tiếp theo · L'+next.id+icon('next',17):'Luyện đề '+icon('next',17))+'</div></article>'+
    '<aside class="panel contents"><div class="toc-top"><h3>Trong bài này</h3>'+figure(l.id)+'</div><div class="toc-list">'+items+'</div><hr>'+
    practice+button('start:d'+l.id,'5 câu mở rộng','btn full')+'</aside></div>';
}

function jumpChapter(i){
  const dest=i<0?document.querySelector('.reader'):document.getElementById('part'+i);
  if(dest)dest.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
let readerFrame;
function syncChapter(){
  const mobile=document.querySelector('#chapter-select');
  if(!mobile)return;
  const units=[...document.querySelectorAll('.unit')];
  let index=units.filter(el=>el.getBoundingClientRect().top<=115).length-1;
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)index=units.length-1;
  mobile.value=index;
  document.querySelectorAll('.toc-item').forEach((el,i)=>{
    const selected=i===Math.max(0,index);
    if(selected && !el.hasAttribute('aria-current')){
      el.setAttribute('aria-current','location');
      const list=el.closest('.toc-list');
      if(el.offsetTop<list.scrollTop || el.offsetTop+el.offsetHeight>list.scrollTop+list.clientHeight)
        list.scrollTop=el.offsetTop-10;
    }else if(!selected)el.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',()=>{
  if(readerFrame||!document.querySelector('.reader'))return;
  readerFrame=requestAnimationFrame(()=>{syncChapter();readerFrame=null});
},{passive:true});
document.addEventListener('change',e=>{if(e.target.id==='chapter-select')jumpChapter(+e.target.value)});

const vi=(n,d=3)=>n.toLocaleString('vi-VN',{maximumFractionDigits:d});
const pct=n=>vi(100*n,2)+'%';
const frac=(a,b)=>b?pct(a/b):'Không xác định';
const segment=(a,b)=>'<div class="segment" aria-hidden="true"><i style="width:'+(100*a/(a+b||1))+'%"></i></div>';
const stat=(title,value)=>'<div><small>'+title+'</small><b>'+value+'</b></div>';
const labConfigs={
  entropy:['Thử thay tỷ lệ khách mua','Giữ tổng 10 khách, kéo thanh trượt từ 0 đến 10. Khi nào câu trả lời khó đoán nhất?',[
    ['Khách mua',0,10,1,6]
  ],([n])=>{
    const p=n/10, h=p>0&&p<1?-p*Math.log2(p)-(1-p)*Math.log2(1-p):0;
    return segment(n,10-n)+'<div class="legend"><span>'+n+' mua</span><span>'+(10-n)+' không mua</span></div>'+
      '<div class="statline">'+stat('Entropy',vi(h)+' bit')+stat('Đoán lớp đa số',pct(Math.max(p,1-p))+' đúng')+'</div>'+
      '<p>'+(h===1?'Hai lớp cân bằng. Dù đoán lớp nào bạn cũng chỉ đúng một nửa.':h===0?'Nút thuần, nhãn đã chắc chắn nên không cần chia tiếp.':'Lớp đông chiếm '+pct(Math.max(p,1-p))+'. Tỷ lệ càng lệch về một lớp, entropy càng thấp.')+'</p>'
  }],
  bayes:['Tỷ lệ spam ban đầu quan trọng thế nào?','Giữ nguyên P(T | S) = 80% và P(T | ¬S) = 10%. Thay tỷ lệ spam trong 1.000 thư.',[
    ['Spam trong 1.000 thư',0,1000,10,100]
  ],([s])=>{
    const a=s*.8,b=(1000-s)*.1;
    return segment(a,b)+'<div class="legend"><span>'+vi(a)+' spam có T</span><span>'+vi(b)+' thư thường có T</span></div>'+
      '<div class="statline">'+stat('Trước khi đọc thư',pct(s/1000))+stat('Đã thấy từ “quà”',frac(a,a+b))+'</div>'+
      '<p>P(S | T) = '+vi(a)+' / ('+vi(a)+' + '+vi(b)+') = '+frac(a,a+b)+'. Chỉ tính trên '+vi(a+b)+' thư có từ “quà”.</p>';
  }],
  svm:['Kéo điểm qua hai mặt lề','Giữ nhãn thật y = +1. Thay đổi điểm số f(x) và quan sát khi nào ξ bắt đầu tăng.',[
    ['Điểm f(x)',-2,2,.1,.6]
  ],([f])=>{
    const note=f<0?'Sai lớp. Điểm nằm về phía âm.':f===0?'Điểm ở đúng biên quyết định.':f<1?'Đúng lớp, nhưng còn thiếu lề.':f===1?'Đúng trên lề dương.':'Đúng lớp và vượt lề.';
    return '<div class="svmScale"><i style="left:'+((f+2)*25)+'%"></i><span>−1</span><span>0</span><span>+1</span></div>'+
      '<div class="statline">'+stat('m = y × f(x)',vi(f))+stat('ξ = max(0, 1 − m)',vi(Math.max(0,1-f)))+'</div><p>'+note+'</p>'
  }],
  metrics:['Thử đổi số thư bắt đúng và báo nhầm','Giữ 50 spam và 150 thư thường. Thử tăng FP khi TP cố định, rồi quan sát chỉ số nào giảm.',[
    ['TP · Bắt đúng spam',0,50,1,30],['FP · Báo nhầm',0,150,1,10]
  ],([tp,fp])=>{
    const fn=50-tp,tn=150-fp;
    return '<p>FN = 50 − '+tp+' = '+fn+' · TN = 150 − '+fp+' = '+tn+'</p><div class="statline">'+
      stat('Accuracy',frac(tp+tn,200))+stat('Precision',frac(tp,tp+fp))+stat('Recall',frac(tp,50))+stat('F1',frac(2*tp,2*tp+fp+fn))+'</div>'+
      '<p>'+(tp+fp===0?'Máy chưa gắn cờ thư nào. Mẫu số của precision bằng 0.':'Trong '+(tp+fp)+' thư bị gắn cờ có '+tp+' spam. Còn '+fn+' spam bị bỏ sót.')+'</p>'
  }],
  clusters:['Theo dõi tâm qua từng vòng','Kéo từ lúc khởi tạo tới khi hội tụ. Hình tròn là mẫu, hình thoi là tâm. Khi hòa, ưu tiên tâm A.',[
    ['Vòng lặp',0,3,1,0]
  ],([step])=>{
    const x=[0,2,3,9,10], sets=[[],[0],[0,2,3],[0,2,3]],a=sets[step],b=x.filter(n=>!a.includes(n));
    const mean=arr=>arr.reduce((m,n)=>m+n,0)/arr.length;
    const u=step?mean(a):0,v=step?mean(b):2;
    const sse=x.reduce((sum,n)=>sum+(n-(a.includes(n)?u:v))**2,0);
    const mark=(n,cls,s)=>'<i class="'+cls+'" style="left:'+n*10+'%">'+s+'</i>';
    return '<div class="clusterAxis">'+x.map(n=>mark(n,step?a.includes(n)?'a':'b':'',n)).join('')+mark(u,'center a','A')+mark(v,'center b','B')+'</div>'+
      '<div class="statline">'+stat('Tâm A',vi(u))+stat('Tâm B',vi(v))+stat('SSE sau cập nhật',step?vi(sse):'Chưa gán')+'</div><p>'+
      ['Hai tâm ở 0 và 2. Chưa có điểm nào được gán.','A giữ điểm 0. B nhận 2, 3, 9, 10 nên tâm chuyển từ 2 tới 6.','2 và 3 chuyển sang A. Tâm mới bằng 5/3 và 9,5.','Không đổi nhóm hay tâm. Thuật toán dừng.'][step]+'</p>'
  }],
  neuron:['Cùng một đầu vào, ba hàm kích hoạt','Thử z âm, bằng 0 rồi dương. Để ý độ dốc của sigmoid khi z ở xa 0.',[
    ['Đầu vào z',-6,6,.1,.5]
  ],([z])=>{
    const s=1/(1+Math.exp(-z));
    return '<div class="statline">'+stat('ReLU',vi(Math.max(0,z)))+stat('Sigmoid',vi(s,4))+stat('tanh',vi(Math.tanh(z),6))+'</div>'+
      '<p>Đạo hàm sigmoid ≈ '+vi(s*(1-s),4)+'. '+(z===0?'Sigmoid có độ dốc lớn nhất tại đây. ReLU không khả vi ở 0.':z>0?'ReLU giữ z, độ dốc bằng 1.':'ReLU cho 0, độ dốc bằng 0.')+'</p>'
  }],
  rules:['Đổi ngưỡng lọc luật','Dùng lại 6 hóa đơn. Chọn số lần tối thiểu và mức tin cậy để xem những luật hai mục nào còn lại.',[
    ['Ngưỡng đếm',1,6,1,2],['Minconf (%)',0,100,5,60]
  ],([min,conf])=>{
    const bills=['ABE','AB','AC','ABC','B','CE'],items=[...'ABCE'],kept=[];
    for(const a of items)for(const b of items){
      if(a===b)continue;
      const left=bills.filter(t=>t.includes(a)),count=left.filter(t=>t.includes(b)).length;
      if(count>=min && 100*count>=conf*left.length)
        kept.push('<li><strong>'+a+' → '+b+'</strong> · '+count+'/6 hóa đơn · confidence '+frac(count,left.length)+'</li>');
    }
    return '<p><strong>'+kept.length+' luật đạt</strong> với support ≥ '+min+'/6 và confidence ≥ '+conf+'%.</p>'+
      (kept.length?'<ul>'+kept.join('')+'</ul>':'<p>Thử giảm một trong hai ngưỡng. Cặp xuất hiện nhiều nhất chỉ có trong 3 hóa đơn.</p>');
  }]
};
function labMarkup(name){
  const [title,instruction,fields,compute]=labConfigs[name];
  return '<section class="lab" data-lab="'+name+'"><div class="kicker">'+icon('filter',17)+' Thử với số liệu</div><h3>'+title+'</h3><p>'+instruction+'</p>'+
    fields.map(([label,min,max,step,value])=>'<label>'+label+'<output>'+vi(value)+'</output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" aria-label="'+label+'"></label>').join('')+
    '<div class="lab-result" aria-live="polite">'+compute(fields.map(field=>field[4]))+'</div><button class="reset-lab" type="button">Đặt lại số liệu</button></section>';
}
function drawLab(lab,reset){
  const numbers=Array.from(lab.querySelectorAll('input'),input=>{
    if(reset)input.value=input.defaultValue;
    input.previousElementSibling.value=vi(input.valueAsNumber);
    return input.valueAsNumber;
  });
  lab.querySelector('.lab-result').innerHTML=labConfigs[lab.dataset.lab][3](numbers);
}
document.addEventListener('input',e=>{if(e.target.matches('.lab input'))drawLab(e.target.closest('.lab'),false)});
document.addEventListener('click',e=>{if(e.target.matches('.reset-lab'))drawLab(e.target.closest('.lab'),true)});
