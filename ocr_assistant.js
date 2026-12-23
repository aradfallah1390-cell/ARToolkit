(()=>{
'use strict';
const $=selector=>document.querySelector(selector);
const imageCanvas=$('#ocrPreviewCanvas');
const ocrText=$('#ocrRecognized');
const status=$('#ocrStatus');
const shapeButton=$('#ocrDetectShape');
const shapePanel=$('#ocrShapeResult');
const shapePreview=$('#ocrShapePreview');
const shapeInfo=$('#ocrShapeInfo');
const saveShapeButton=$('#ocrShapeSave');
const suggestButton=$('#ocrSuggestCorrections');
const applyAllButton=$('#ocrApplyCorrections');
const correctionList=$('#ocrCorrectionList');
const correctionInfo=$('#ocrCorrectionInfo');
const solveChoice=$('#ocrSolveAfterTransfer');
let currentShape=null;
let currentSuggestions=[];
if(!imageCanvas||!ocrText||!shapeButton||!suggestButton)return;
const dictionary=[
['اعداد',12],['عدد',12],['طبیعی',9],['صحیح',10],['گویا',8],['ناگویا',8],['اول',8],['مرکب',7],['زوج',7],['فرد',7],['توان',10],['ریشه',10],['رادیکال',8],['کسر',10],['صورت',8],['مخرج',8],['ضرب',9],['تقسیم',9],['جمع',8],['تفریق',8],['مساوی',12],['معادله',12],['عبارت',10],['جبری',9],['تجزیه',9],['مختصات',10],['بردار',9],['محور',9],['صفحه',8],['نقطه',10],['خط',7],['پاره',7],['زاویه',12],['مثلث',12],['مربع',12],['مستطیل',12],['متوازی',8],['لوزی',8],['ذوزنقه',8],['چندضلعی',9],['دایره',12],['شعاع',12],['قطر',11],['وتر',8],['محیط',12],['مساحت',12],['حجم',10],['مساحت',12],['قاعده',10],['ارتفاع',11],['ضلع',10],['رأس',10],['رئوس',8],['چهارضلعی',10],['مجموع',11],['میانگین',8],['احتمال',8],['درصد',9],['نسبت',9],['تناسب',9],['کسرها',8],['مجموعه',8],['اشتراک',8],['اجتماع',8],['تفاضل',7],['الگو',7],['جدول',8],['نمودار',8],['تعداد',10],['محاسبه',12],['حاصل',9],['تقریب',9],['دقیق',8],['پاسخ',10],['پرسش',8],['سؤال',10],['تمرین',8],['کتاب',7],['ریاضی',12],['هندسه',11],['فرمول',10],['اندازه',10],['زاویهها',6],['مکعب',9],['کره',8],['استوانه',8],['مخروط',8],['منشور',8],['وجه',8],['یال',7],['رسم',8],['شکل',12],['چند',7],['کدام',8],['برابر',11],['مقابل',9],['داخلی',8],['خارجی',8],['موازی',9],['عمود',9],['متقاطع',8],['خطی',8],['درجه',9],['سانتی',6],['محیطی',8],['قطرها',7]
];
const frequencies=new Map(dictionary.map(item=>[item[0],item[1]]));
const confusionGroups=['بتثنپی','تط','جچحخ','دذ','رزژ','سش','صض','طظ','عغ','فق','کگ','هۀة','اآأإ','وی'];
function normalizeWord(value){
 return String(value||'').normalize('NFKC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ۀة]/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ی').replace(/ـ/g,'').replace(/[\u200c\u200e\u200f]/g,'').toLowerCase();
}
function substitutionCost(a,b){
 if(a===b)return 0;
 for(const group of confusionGroups)if(group.includes(a)&&group.includes(b))return 0.38;
 return 1;
}
function weightedDistance(a,b){
 const previous=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const current=[i];
  for(let j=1;j<=b.length;j++){
   current[j]=Math.min(previous[j]+1,current[j-1]+1,previous[j-1]+substitutionCost(a[i-1],b[j-1]));
  }
  for(let j=0;j<=b.length;j++)previous[j]=current[j];
 }
 return previous[b.length];
}
const contextPairs={
 'مساحت|مثلث':2,'مساحت|مربع':2,'مساحت|دایره':2,'محیط|دایره':2,'محیط|مثلث':2,
 'طول|ضلع':2,'اندازه|زاویه':2,'مجموع|زاویه':2,'مجموع|اعداد':2,'حل|معادله':2,
 'ریشه|دوم':2,'عدد|صحیح':2,'عدد|اول':2,'عبارت|جبری':2,'نقطه|مختصات':2,
 'محاسبه|حجم':2,'حجم|مکعب':2,'قاعده|ارتفاع':2,'قطر|دایره':2,'شعاع|دایره':2
};
function contextBonus(previous,next,candidate){
 let bonus=0;
 if(previous&&contextPairs[normalizeWord(previous)+'|'+candidate])bonus+=0.18;
 if(next&&contextPairs[candidate+'|'+normalizeWord(next)])bonus+=0.18;
 return bonus;
}
function repairTextSpacing(value){
 const parts=Array.from(String(value||'').matchAll(/[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF‌]+|\\s+|[^\\s]+/g),m=>m[0]);
 const out=[];
 for(let i=0;i<parts.length;i++){
  const part=parts[i];
  if(!/^[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF‌]+$/.test(part)){out.push(part);continue;}
  let joined='',best=null,bestEnd=i;
  for(let j=i;j<Math.min(parts.length,i+11);j+=2){
   const word=parts[j];
   if(!word||! /^[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF‌]+$/.test(word))break;
   joined+=normalizeWord(word);
   if(joined.length>=3&&frequencies.has(joined)){best=joined;bestEnd=j;}
   if(j+1<parts.length&&parts[j+1].includes('\\n'))break;
   if(j+2<parts.length&&!/^\\s+$/.test(parts[j+1]||''))break;
  }
  if(best){out.push(best);i=bestEnd;}else out.push(part);
 }
 return out.join('');
}
function findSuggestions(value){
 const text=String(value||'');
 const matches=Array.from(text.matchAll(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF‌]+/g)).slice(0,240);
 const found=[];
 for(let i=0;i<matches.length;i++){
  const match=matches[i],raw=match[0],word=normalizeWord(raw);
  if(word.length<4||frequencies.has(word))continue;
  const previous=i>0?normalizeWord(matches[i-1][0]):'';
  const next=i<matches.length-1?normalizeWord(matches[i+1][0]):'';
  let best=null,second=null;
  for(const [candidate,frequency] of dictionary){
   if(Math.abs(candidate.length-word.length)>2)continue;
   const distance=weightedDistance(word,candidate);
   const limit=word.length>=8?2.15:word.length>=5?1.55:1.15;
   if(distance>limit)continue;
   const score=(1-distance/Math.max(word.length,candidate.length))*0.82+Math.min(frequency,12)*0.008+contextBonus(previous,next,candidate);
   const item={start:match.index,end:match.index+raw.length,raw,candidate,distance,score};
   if(!best||score>best.score){second=best;best=item;}else if(!second||score>second.score)second=item;
  }
  if(best&&best.score>=0.48)found.push(best);
  if(found.length>=30)break;
 }
 return found;
}
function showSuggestions(){
 const value=ocrText.value;
 currentSuggestions=findSuggestions(value);
 correctionList.replaceChildren();
 correctionInfo.hidden=false;
 applyAllButton.disabled=currentSuggestions.length===0;
 if(!currentSuggestions.length){
  correctionInfo.textContent='واژهٔ مشکوک روشنی پیدا نشد. این به معنی درست‌بودن قطعی OCR نیست؛ متن را با تصویر مقایسه کن.';
  const empty=document.createElement('p');empty.className='muted';empty.textContent='پیشنهادی برای اصلاح خودکار پیدا نشد.';correctionList.append(empty);return;
 }
 correctionInfo.textContent='مدل سبک محلی '+currentSuggestions.length+' پیشنهاد پیدا کرد. برای جایگزینی هر واژه روی پیشنهادش بزن یا همه را یک‌جا اعمال کن.';
 currentSuggestions.forEach(item=>{
  const row=document.createElement('div');row.className='ocr-correction-row';
  const label=document.createElement('span');label.dir='rtl';label.textContent='«'+item.raw+'»  ←  «'+item.candidate+'»';
  const button=document.createElement('button');button.type='button';button.className='btn';button.textContent='جایگزین کن';
  button.addEventListener('click',()=>{ocrText.value=ocrText.value.slice(0,item.start)+item.candidate+ocrText.value.slice(item.end);showSuggestions();});
  row.append(label,button);correctionList.append(row);
 });
}
suggestButton.addEventListener('click',showSuggestions);
applyAllButton.addEventListener('click',()=>{
 if(!currentSuggestions.length)return;
 let value=ocrText.value;
 [...currentSuggestions].sort((a,b)=>b.start-a.start).forEach(item=>{value=value.slice(0,item.start)+item.candidate+value.slice(item.end);});
 ocrText.value=value;showSuggestions();
 if(status)status.textContent='پیشنهادهای انتخاب‌شده اعمال شدند؛ متن را با تصویر اصلی بررسی کن.';
});
let spacingRepairTimer=null;
ocrText.addEventListener('input',()=>{
 if(spacingRepairTimer)clearTimeout(spacingRepairTimer);
 spacingRepairTimer=setTimeout(()=>{
  const before=ocrText.value,caret=ocrText.selectionStart,fixed=repairTextSpacing(before);
  if(fixed!==before){ocrText.value=fixed;try{ocrText.setSelectionRange(Math.min(fixed.length,caret),Math.min(fixed.length,caret));}catch{}}
  if(ocrText.value.trim())showSuggestions();else{currentSuggestions=[];if(correctionInfo)correctionInfo.hidden=true;if(correctionList)correctionList.replaceChildren();if(applyAllButton)applyAllButton.disabled=true;}
 },420);
});
function setShapeEnabled(){
 shapeButton.disabled=!(imageCanvas.width>1&&imageCanvas.height>1&&$('#ocrImageWrap')&&!$('#ocrImageWrap').hidden);
}
new MutationObserver(setShapeEnabled).observe(imageCanvas,{attributes:true,attributeFilter:['width','height']});
new MutationObserver(setShapeEnabled).observe($('#ocrImageWrap'),{attributes:true,attributeFilter:['hidden']});
setShapeEnabled();
function otsuThreshold(hist,total){
 let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];
 let sumB=0,wB=0,best=-1,threshold=128;
 for(let t=0;t<256;t++){
  wB+=hist[t];if(!wB)continue;const wF=total-wB;if(!wF)break;
  sumB+=t*hist[t];const mB=sumB/wB,mF=(sum-sumB)/wF;
  const between=wB*wF*(mB-mF)*(mB-mF);
  if(between>best){best=between;threshold=t;}
 }
 return threshold;
}
function convexHull(points){
 if(points.length<3)return points;
 const sorted=points.slice().sort((a,b)=>a.x===b.x?a.y-b.y:a.x-b.x);
 const cross=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);
 const lower=[],upper=[];
 for(const point of sorted){while(lower.length>=2&&cross(lower[lower.length-2],lower[lower.length-1],point)<=0)lower.pop();lower.push(point);}
 for(let i=sorted.length-1;i>=0;i--){const point=sorted[i];while(upper.length>=2&&cross(upper[upper.length-2],upper[upper.length-1],point)<=0)upper.pop();upper.push(point);}
 lower.pop();upper.pop();return lower.concat(upper);
}
function polygonArea(points){
 let area=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];area+=a.x*b.y-b.x*a.y;}return Math.abs(area/2);
}
function perimeter(points){
 let total=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];total+=Math.hypot(a.x-b.x,a.y-b.y);}return total;
}
function pointLineDistance(point,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;if(!dx&&!dy)return Math.hypot(point.x-a.x,point.y-a.y);
 return Math.abs(dy*point.x-dx*point.y+b.x*a.y-b.y*a.x)/Math.hypot(dx,dy);
}
function rdp(points,epsilon){
 if(points.length<3)return points;
 let max=0,index=0;const start=points[0],end=points[points.length-1];
 for(let i=1;i<points.length-1;i++){const d=pointLineDistance(points[i],start,end);if(d>max){max=d;index=i;}}
 if(max<=epsilon)return [start,end];
 const left=rdp(points.slice(0,index+1),epsilon),right=rdp(points.slice(index),epsilon);
 return left.slice(0,-1).concat(right);
}
function simplifyClosed(points,epsilon){
 if(points.length<4)return points;
 let ai=0,bi=1,max=-1;
 for(let i=0;i<points.length;i++){
  const d=Math.hypot(points[i].x-points[ai].x,points[i].y-points[ai].y);
  if(d>max){max=d;bi=i;}
 }
 const first=points[0],second=points[bi];
 let pathA=[],i=0;while(true){pathA.push(points[i]);if(i===bi)break;i=(i+1)%points.length;if(pathA.length>points.length)break;}
 let pathB=[],j=bi;while(true){pathB.push(points[j]);if(j===0)break;j=(j+1)%points.length;if(pathB.length>points.length)break;}
 const a=rdp(pathA,epsilon),b=rdp(pathB,epsilon);
 let result=a.slice(0,-1).concat(b.slice(0,-1));
 if(result.length>14){
  const reduced=[];const step=result.length/12;for(let k=0;k<12;k++)reduced.push(result[Math.floor(k*step)]);result=reduced;
 }
 return result;
}
function extractLargestShape(source){
 const maxSide=420,scale=Math.min(1,maxSide/Math.max(source.width,source.height));
 const w=Math.max(1,Math.round(source.width*scale)),h=Math.max(1,Math.round(source.height*scale));
 const temp=document.createElement('canvas');temp.width=w;temp.height=h;
 const tctx=temp.getContext('2d',{willReadFrequently:true});tctx.drawImage(source,0,0,w,h);
 const image=tctx.getImageData(0,0,w,h),data=image.data,total=w*h,hist=new Uint32Array(256);
 let border=0,borderCount=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,g=Math.round(data[i]*0.299+data[i+1]*0.587+data[i+2]*0.114);
  hist[g]++;
  if(x===0||y===0||x===w-1||y===h-1){border+=g;borderCount++;}
 }
 const threshold=Math.max(80,Math.min(210,otsuThreshold(hist,total))),background=border/(borderCount||1);
 const darkBackground=background<127;
 const binary=new Uint8Array(total);
 for(let i=0;i<total;i++){const p=i*4,g=data[p]*0.299+data[p+1]*0.587+data[p+2]*0.114;binary[i]=darkBackground?g>threshold-20:g<threshold+20?1:0;}
 const seen=new Uint8Array(total),queue=new Int32Array(total),candidates=[];
 const offsets=[-w-1,-w,-w+1,-1,1,w-1,w,w+1];
 for(let start=0;start<total;start++){
  if(!binary[start]||seen[start])continue;
  let head=0,tail=0;queue[tail++]=start;seen[start]=1;
  let minX=w,maxX=0,minY=h,maxY=0,count=0;
  const edge=[];
  while(head<tail){
   const index=queue[head++],x=index%w,y=(index/w)|0;count++;
   if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
   const boundary=x===0||x===w-1||y===0||y===h-1||!binary[index-1]||!binary[index+1]||!binary[index-w]||!binary[index+w];
   if(boundary&&edge.length<6000)edge.push({x,y});
   for(let k=0;k<8;k++){
    const nx=x+(k%3)-1,ny=y+Math.floor(k/3)-1;if(nx<0||nx>=w||ny<0||ny>=h)continue;
    const ni=ny*w+nx;if(binary[ni]&&!seen[ni]){seen[ni]=1;queue[tail++]=ni;}
   }
  }
  const bw=maxX-minX+1,bh=maxY-minY+1,boxArea=bw*bh,density=count/(boxArea||1);
  if(count<65||bw<26||bh<26||boxArea<1300||bw/bh>5||bh/bw>5||density>0.42||edge.length<18)continue;
  const hull=convexHull(edge);if(hull.length<3)continue;
  const area=polygonArea(hull),ratio=area/(boxArea||1),per=perimeter(hull),circularity=per?4*Math.PI*area/(per*per):0;
  if(ratio<0.12||ratio>1.01||circularity<0.12)continue;
  const cx=hull.reduce((sum,p)=>sum+p.x,0)/hull.length,cy=hull.reduce((sum,p)=>sum+p.y,0)/hull.length;
  const radii=hull.map(p=>Math.hypot(p.x-cx,p.y-cy)),mean=radii.reduce((a,b)=>a+b,0)/radii.length;
  const variance=radii.reduce((sum,r)=>sum+(r-mean)*(r-mean),0)/radii.length;
  const radialVariation=mean?Math.sqrt(variance)/mean:1;
  const points=simplifyClosed(hull,Math.max(2,Math.max(bw,bh)*0.035));
  let kind='چندضلعی',circle=false,ellipse=false;
  if(points.length>=7&&circularity>0.68&&radialVariation<0.24){if(Math.abs(bw/bh-1)<0.16){kind='دایره';circle=true;}else{kind='بیضی';ellipse=true;}}
  else if(points.length===3)kind='مثلث';
  else if(points.length===4){
   const angles=[];
   for(let i=0;i<4;i++){const p=points[i],a=points[(i+3)%4],b=points[(i+1)%4],u={x:a.x-p.x,y:a.y-p.y},v={x:b.x-p.x,y:b.y-p.y};const den=Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y);angles.push(den?Math.acos(Math.max(-1,Math.min(1,(u.x*v.x+u.y*v.y)/den)))*180/Math.PI:0);}
   const sides=points.map((p,i)=>Math.hypot(p.x-points[(i+1)%4].x,p.y-points[(i+1)%4].y));
   const rightAngles=angles.every(a=>Math.abs(a-90)<19);
   const uniform=sides.every(s=>Math.abs(s-sides[0])<Math.max(5,sides[0]*0.18));
   kind=rightAngles?(uniform?'مربع':'مستطیل'):(uniform?'لوزی':'چهارضلعی');
  }else if(points.length===5)kind='پنج‌ضلعی';
  else if(points.length===6)kind='شش‌ضلعی';
  candidates.push({kind,circle,ellipse,points,cx,cy,radius:mean,bounds:{minX,minY,maxX,maxY},score:boxArea*circularity,count,scale,w,h});
 }
 candidates.sort((a,b)=>b.score-a.score);
 return candidates[0]||null;
}
function createShapeSvg(shape){
 const width=360,height=250,pad=34;
 let drawing='';
 if(shape.circle||shape.ellipse){
  const sx=(width-pad*2)/Math.max(1,shape.bounds.maxX-shape.bounds.minX),sy=(height-pad*2)/Math.max(1,shape.bounds.maxY-shape.bounds.minY),scale=Math.min(sx,sy);
  const cx=width/2,cy=height/2,r=Math.min(88,shape.radius*scale);
  drawing=shape.circle?'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#65c8df22" stroke="#f6cb70" stroke-width="4"/>':'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+Math.min(126,(shape.bounds.maxX-shape.bounds.minX)*scale/2)+'" ry="'+Math.min(100,(shape.bounds.maxY-shape.bounds.minY)*scale/2)+'" fill="#65c8df22" stroke="#f6cb70" stroke-width="4"/>';
 }else{
  const xs=shape.points.map(p=>p.x),ys=shape.points.map(p=>p.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const sx=(width-pad*2)/Math.max(1,maxX-minX),sy=(height-pad*2)/Math.max(1,maxY-minY),scale=Math.min(sx,sy);
  const ox=(width-(maxX-minX)*scale)/2-minX*scale,oy=(height-(maxY-minY)*scale)/2-minY*scale;
  const pts=shape.points.map(p=>(p.x*scale+ox).toFixed(1)+','+(p.y*scale+oy).toFixed(1)).join(' ');
  drawing='<polygon points="'+pts+'" fill="#65c8df22" stroke="#f6cb70" stroke-width="4" stroke-linejoin="round"/>';
  shape.points.forEach((p,i)=>{
   const x=(p.x*scale+ox).toFixed(1),y=(p.y*scale+oy).toFixed(1);
   drawing+='<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="#ff637f"/><text x="'+x+'" y="'+(Number(y)-10)+'" text-anchor="middle" fill="#f3f6fc" font-size="12">'+(i+1)+'</text>';
  });
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="500" viewBox="0 0 360 250" role="img" aria-label="بازسازی تقریبی '+shape.kind+'"><rect width="360" height="250" rx="18" fill="#0d192a"/>'+drawing+'</svg>';
}
$('#ocrClear')?.addEventListener('click',()=>{setTimeout(()=>{currentShape=null;shapePanel.hidden=true;currentSuggestions=[];if(correctionInfo)correctionInfo.hidden=true;if(correctionList)correctionList.replaceChildren();if(applyAllButton)applyAllButton.disabled=true;},0);});
$('#ocrFile')?.addEventListener('change',()=>{currentShape=null;shapePanel.hidden=true;});
shapeButton.addEventListener('click',()=>{
 if(imageCanvas.width<2||imageCanvas.height<2){if(status)status.textContent='ابتدا یک تصویر انتخاب کن.';return;}
 shapeButton.disabled=true;
 if(status)status.textContent='در حال تحلیل خطوط و پیدا کردن مرز شکل…';
 setTimeout(()=>{
  try{
   const shape=extractLargestShape(imageCanvas);
   if(!shape){currentShape=null;shapePanel.hidden=true;if(status)status.textContent='شکل بسته و واضحی پیدا نشد. فقط خود شکل را برش بده، کنتراست را بیشتر کن و دوباره امتحان کن.';return;}
   currentShape=shape;shapePreview.innerHTML=createShapeSvg(shape);
   shapeInfo.textContent='شکل تشخیص‌داده‌شده: '+shape.kind+' · '+(shape.circle?'مرز دایره‌ای تقریبی':shape.ellipse?'مرز بیضوی تقریبی':shape.points.length+' رأس تقریبی')+' . بازسازی شماتیک است؛ اندازهٔ واقعی از روی عکس محاسبه نمی‌شود.';
   shapePanel.hidden=false;
   if(status)status.textContent='شکل پیدا و بازسازی شد. اگر چند شکل در تصویر باشد، بزرگ‌ترین شکل واضح انتخاب می‌شود.';
  }catch(error){if(status)status.textContent='تشخیص شکل کامل نشد: '+(error&&error.message?error.message:'خطای ناشناخته');}
  finally{setShapeEnabled();}
 },20);
});
saveShapeButton.addEventListener('click',()=>{
 if(!currentShape)return;
 const svg=createShapeSvg(currentShape),blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob);
 const link=document.createElement('a');link.href=url;link.download='ARcalculator-shape.svg';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
});
function extractMathCandidate(text){
 const lines=String(text||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
 const viable=lines.filter(line=>/[0-9۰-۹٠-٩]/.test(line)&&/[=+\-−×÷*/^√]/.test(line));
 if(!viable.length)return '';
 viable.sort((a,b)=>((b.match(/[=+\-−×÷*/^√]/g)||[]).length+(b.match(/[0-9۰-۹٠-٩]/g)||[]).length)-((a.match(/[=+\-−×÷*/^√]/g)||[]).length+(a.match(/[0-9۰-۹٠-٩]/g)||[]).length));
 const candidate=viable[0].replace(/[^\d۰-۹٠-٩xXπ√().,\s=+\-−×÷*/^]/g,'').replace(/\s+/g,' ').trim();
 return candidate.length>=3?candidate:'';
}
const transferButton=$('#ocrSendToMath');
window.AR_OCR_ASSISTANT={repairTextSpacing,findSuggestions,extractMathCandidate,normalizeWord};
})();