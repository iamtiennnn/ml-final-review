const paths={
book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
exam:'M14 3H5v18h14V8l-5-5v5h5M9 12h6m-6 4h4',
saved:'M6 3h12v18l-6-4-6 4Z',
history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2',
search:'M17 17l4 4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
moon:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7 7-7-7 7-7',
question:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.2-1 2M12 17h.01',
time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
check:'M4 13l5 5L20 6',close:'M6 6l12 12M6 18 18 6',down:'M6 9l6 6 6-6',
pen:'M14 6l4 4M4 20l4-1L21 6l-3-3L5 16l-1 4Z',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
flag:'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
shuffle:'M3 6h3c5 0 7 12 12 12h3l-3-3m0 6 3-3M3 18h3c1.6 0 2.6-1.3 3.7-3M14 9c1-2 2-3 4-3h3l-3-3m0 6 3-3',
layers:'M2 7l10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
};
function icon(name,size=19,solid=false){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'}
// Draw the loss surface from back to front so that nearer ridges hide the mesh behind them.
function landscape(){
 const canvas=document.querySelector('#terrain');if(!canvas)return;
 const c=canvas.getContext('2d');canvas.width=1560;canvas.height=640;c.scale(2,2);
 const hill=(x,y,a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
 function point(i,j){
 const u=i/70,v=j/42,x=u*860-48+v*84;
 const z=160*hill(x,v,520,.32,110,.28)+108*hill(x,v,272,.57,130,.26)+130*hill(x,v,750,.71,110,.31)-48*hill(x,v,447,.77,125,.23);
 return [x,146+206*v-z+12*Math.sin(x/77+v*4)];
 }
 const line=(x,y,X,Y,color,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 for(let i=0;i<19;i++)for(let j=0;j<9;j++)dot(i*44,j*44,1,'#faecdd40');
 for(const [x,y] of [[238,82],[664,46],[390,42],[100,143],[710,109],[327,115]]){line(x-4,y,x+4,y,'#ffe7d685');line(x,y-4,x,y+4,'#ffe7d685')}
 for(let j=0;j<43;j++){
 const row=Array.from({length:71},(_,i)=>point(i,j));
 c.beginPath();row.forEach(([x,y])=>c.lineTo(x,y));c.lineTo(920,500);c.lineTo(-80,500);c.closePath();
 const g=c.createLinearGradient(0,38,0,320);g.addColorStop(0,'#9d4838');g.addColorStop(.44,'#482a35');g.addColorStop(1,'#142036');c.fillStyle=g;c.fill();
 row.slice(1).forEach(([x,y],i)=>{
 const [a,b]=row[i],alpha=Math.min(.99,.22+j*.028)*(1-.45*j/42);
 const color=y<100?'255,173,106':'255,107,54';
 line(a,b,x,y,'rgba('+color+','+alpha+')',.91);
 if(j<42)line(a,b,...point(i,j+1),'rgba('+color+','+alpha*.87+')',.78)
 });
 }
 for(const [i,j,h] of [[17,28,27],[26,20,61],[33,30,40],[44,13,27],[51,27,55],[58,32,39],[37,15,78],[66,25,28]]){
 const [x,y]=point(i,j);line(x,y,x,y-h,'#ff9d68a0',1);dot(x,y,2.5,'#ffd8ab');c.shadowBlur=20;c.shadowColor='#ff642d';dot(x,y-h,5,'#ff753d');dot(x,y-h,2.6,'#fff0c7');c.shadowBlur=0;
 }
}
const colors={2:'#407ce4',3:'#9260df',4:'#0aab94',5:'#219860',6:'#eb8430',7:'#5273da',8:'#d35587',9:'#118fae',10:'#775bda',12:'#db6246'};
function figure(t){
 const color=colors[t];
 const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const line=(d,w=2,o=1,dash='')=>'<path d="'+d+'" stroke="currentColor" stroke-width="'+w+'" opacity="'+o+'" stroke-dasharray="'+dash+'" fill="none"/>';
 const dot=(x,y,r=3,o=1,fill='currentColor')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" opacity="'+o+'"/>';
 const rect=(x,y,w,h,r,o)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="currentColor" opacity="'+o+'"/>';
 const dots=pts=>pts.map(([x,y,o])=>dot(x,y,3.15,o)).join('');
 const grid=arr(7,i=>line('M'+(18+14*i)+' 10v56',.8,.13))+arr(5,i=>line('M18 '+(10+14*i)+'h84',.8,.13));
 let s='';
 if(t===2)s=[33,21,9].map((y,i)=>'<path d="M21 '+(y+14)+'l39-14 39 14v6L60 '+(y+34)+' 21 '+(y+20)+'Z" fill="currentColor" opacity="'+(.3+i*.25)+'" stroke="var(--base)" stroke-width="2"/>'+line('M21 '+(y+14)+'l39 14 39-14M60 '+(y+28)+'v6',1.4,.8).replace('currentColor','white')).join('')+line('M42 23l18 7 19-7-19-7Z',1.5).replace('currentColor','white');
 if(t===3)s=grid+line('M14 64 108 12',2.6)+dots([[24,49,.55],[37,57,1],[44,33,.6],[55,47,.7],[70,27,1],[72,40,.5],[86,14,.65],[95,28,.9],[32,40,.45]]);
 if(t===4)s=dot(60,38,29,.08)+line('M89 38a29 29 0 1 1-58 0 29 29 0 1 1 58 0',1.4,.8,'4 4')+dots([[24,22,.5],[44,26,1],[49,51,.8],[36,61,.65],[68,15,.7],[75,44,1],[18,47,.6],[103,29,1],[78,60,.6]])+dot(60,38,6,1,'#ff7546')+dot(91,12,3,1,'#ff9567')+dot(99,56,3,1,'#ff9567')+dot(65,56,3,1,'#ff9567');
 if(t===5)s=line('M60 16v9H31v13m29-13h29v13M31 38v11H15v12m16-12h16v12m42-23v11H73v12m16-12h16v12',2,.65)+rect(49,5,22,13,4,1)+rect(21,31,20,13,4,.8)+rect(79,31,20,13,4,.8)+arr(4,i=>rect([7,39,65,97][i],56,16,12,4,.55));
 if(t===6)s=grid+'<path d="M9 64C43 64 41 10 60 10S77 64 111 64" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2.5"/>'+line('M60 10V64M40 41v23m40 0V41',1.4,.8,'3 3');
 if(t===7)s=line('M35 68 83 6',2.6)+line('M14 68 62 6M56 68 104 6',1.5,.65,'4 4')+dots([[19,36,1],[28,22,.6],[37,38,1],[45,14,1],[73,49,.8],[90,55,.7],[101,36,1],[94,21,.6]])+dot(37,38,7,.16)+dot(73,49,7,.16);
 if(t===8)s=arr(4,i=>arr(4,j=>rect(29+16*i,7+16*j,14,14,3,i===j?.95:.12+(i+j)%3*.11)));
 if(t===9)s=[[30,25],[88,29],[56,57]].map(([x,y],k)=>dot(x,y,19,.09)+arr(8,i=>dot(x+Math.sin(i*2.4+k)*Math.sqrt(i)*5,y+Math.cos(i*2.4+k)*Math.sqrt(i)*5,2.8,1-.065*i))).join('');
 if(t===10)s=arr(3,i=>arr(4,j=>line('M20 '+(16+i*22)+' 59 '+(8+j*20)+' 99 '+(16+i*22),1.3,.35)))+arr(3,i=>dot(20,16+i*22,5)+dot(99,16+i*22,5))+arr(4,i=>dot(59,8+i*20,5,.85));
 if(t===12)s=line('M19 38 48 12 91 20 102 49 56 61Z M48 12 56 61 91 20',2,.6)+[[19,38],[48,12],[91,20],[102,49],[56,61]].map(([x,y])=>dot(x,y,10,.2)+dot(x,y,6)).join('');
 return '<svg class="figure" viewBox="0 0 120 76" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+s+'</svg>';
}
