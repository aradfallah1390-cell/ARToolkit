
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const normalizeFaText=value=>String(value??'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/ـ/g,'').replace(/[٠-٩]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]).replace(/‏|‎/g,'');
function normalizeVisiblePersian(rootNode=document.body){if(!rootNode)return;const walker=document.createTreeWalker(rootNode,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode()){const node=walker.currentNode;if(node.parentElement?.closest('script,style,textarea,input,code,pre,[dir="ltr"],.formula'))continue;nodes.push(node)}nodes.forEach(n=>{const v=normalizeFaText(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v})}
document.addEventListener('DOMContentLoaded',()=>normalizeVisiblePersian());
new MutationObserver(records=>{for(const r of records){for(const node of r.addedNodes){if(node.nodeType===Node.TEXT_NODE){if(!node.parentElement?.closest('script,style,textarea,input,code,pre,[dir="ltr"],.formula'))node.nodeValue=normalizeFaText(node.nodeValue)}else if(node.nodeType===Node.ELEMENT_NODE)normalizeVisiblePersian(node)}}}).observe(document.documentElement,{childList:true,subtree:true});

function showView(name){$$('.view').forEach(v=>v.classList.toggle('active',v.id===name));$$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===name));window.scrollTo({top:0,behavior:'smooth'});if(name==='home')window.rotateMathFact?.();if(name==='geometry'){requestAnimationFrame(resizeCanvas)}if(name==='hypercube'){requestAnimationFrame(()=>window.resizeHypercubeCanvas?.())}if(name==='analyticGeometry'){requestAnimationFrame(()=>window.drawAnalytic?.())}}
$$('.nav-btn').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));$$('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));

const lessons=window.AR_LESSONS||[];
const lessonGrid=$('#lessonGrid'), lessonSearch=$('#lessonSearch'), lessonCategory=$('#lessonCategory'), lessonDetail=$('#lessonDetail');
[...new Set(lessons.map(x=>x.cat))].sort().forEach(cat=>lessonCategory.add(new Option(cat,cat)));
function renderLessons(){const q=lessonSearch.value.trim().toLocaleLowerCase('fa');const cat=lessonCategory.value;lessonGrid.innerHTML='';const results=lessons.filter(l=>(cat==='all'||l.cat===cat)&&(!q||(l.title+l.cat+l.summary+l.example).toLocaleLowerCase('fa').includes(q)));results.forEach(l=>{const b=document.createElement('button');b.className='lesson-card';b.innerHTML=`<strong>${l.title}</strong><small>${l.cat} · سطح ${l.level}</small><p>${l.summary}</p>`;b.addEventListener('click',()=>showLesson(l,b));lessonGrid.append(b)});if(!results.length)lessonGrid.innerHTML='<div class="notice">مطلبی پیدا نشد؛ عبارت دیگری را جست‌وجو کن.</div>';}
function showLesson(l,button){$$('.lesson-card').forEach(x=>x.classList.remove('active'));button?.classList.add('active');let step=0;lessonDetail.innerHTML=`<h3>${l.title}</h3><p class="muted">${l.cat} · سطح ${l.level}</p><p>${l.summary}</p><div class="lesson-illustration">${lessonVisualSVG(l)}<p>نمای کمکی برای دیدن رابطهٔ ریاضی؛ فرمول و مراحل نوشتاری مرجع محاسبه هستند.</p></div><div class="formula">${l.formula}</div><p><b style="color:var(--yellow)">مثال:</b> ${l.example}</p><p><b style="color:var(--yellow)">نکته:</b> ${l.tip}</p><div class="step-visual"><div class="steps-track" id="lessonTrack"></div><div class="lesson-step-text" id="lessonStepText"></div></div><div class="lesson-actions"><button class="btn" id="lessonPrev">مرحلهٔ قبل</button><button class="btn primary" id="lessonNext">مرحلهٔ بعد</button><button class="btn yellow" id="lessonPlay">پخش خودکار</button><button class="btn" id="lessonCopy">کپی مثال</button></div>`;const update=()=>{const track=$('#lessonTrack');track.innerHTML='';l.steps.forEach((_,i)=>{const dot=document.createElement('span');dot.className='step-dot '+(i<step?'done':i===step?'current':'');track.append(dot);if(i<l.steps.length-1){const line=document.createElement('i');line.className='track-line';track.append(line)}});$('#lessonStepText').textContent=`مرحلهٔ ${step+1} از ${l.steps.length}: ${l.steps[step]}`;$('#lessonPrev').disabled=step===0;$('#lessonNext').disabled=step===l.steps.length-1;};let timer=null;update();$('#lessonPrev').onclick=()=>{step=Math.max(0,step-1);update()};$('#lessonNext').onclick=()=>{step=Math.min(l.steps.length-1,step+1);update()};$('#lessonPlay').onclick=()=>{if(timer){clearInterval(timer);timer=null;$('#lessonPlay').textContent='پخش خودکار'}else{if(step===l.steps.length-1){step=0;update()}$('#lessonPlay').textContent='توقف پخش';timer=setInterval(()=>{if(step<l.steps.length-1){step++;update()}else{clearInterval(timer);timer=null;$('#lessonPlay').textContent='پخش خودکار'}},1350)}};$('#lessonCopy').onclick=async()=>{try{await navigator.clipboard.writeText(l.example);$('#lessonCopy').textContent='کپی شد'}catch{ $('#lessonCopy').textContent='امکان کپی نبود'}};}
lessonSearch.addEventListener('input',renderLessons);lessonCategory.addEventListener('change',renderLessons);renderLessons();
const g8Source=$('#g8Source'),g8Chapter=$('#g8Chapter'),g8Lesson=$('#g8Lesson'),g8Level=$('#g8Level'),g8Type=$('#g8Type');
const g8Data=window.AR_GRADE8_CURRICULUM;
g8Data.chapters.forEach(ch=>g8Chapter.add(new Option(`فصل ${ch.id} ــ ${ch.title}`,ch.id)));
function g8RefreshLessons(){const old=g8Lesson.value;g8Lesson.innerHTML='';g8Lesson.add(new Option('همهٔ درس‌ها','همه'));g8Data.lessons.filter(x=>g8Chapter.value==='همه'||x.chapter_id===g8Chapter.value).forEach(x=>g8Lesson.add(new Option(`${x.title} · صفحه ${x.page}`,x.id)));if([...g8Lesson.options].some(o=>o.value===old))g8Lesson.value=old;}
function g8RefreshLevels(){const vals=g8Source.value==='وزارتی'?[['همه','همهٔ سطح‌ها'],['پایه','پایه'],['متوسط','متوسط']]:g8Source.value==='تکمیلی'?[['تکمیلی','تکمیلی']]:[['همه','همهٔ سطح‌ها'],['پایه','پایه'],['متوسط','متوسط'],['تکمیلی','تکمیلی']];g8Level.innerHTML='';vals.forEach(([v,t])=>g8Level.add(new Option(t,v)));g8Lesson.disabled=['جزوه‌های استاد','هندسه مفهومی'].includes(g8Source.value);g8Chapter.disabled=false;g8Chapter.value=g8Source.value==='هندسه مفهومی'&& !['3','6','9','همه'].includes(g8Chapter.value)?'همه':g8Chapter.value;}
let g8ExamItems=[],g8ShowAnswers=false;
function g8RenderExam(){const list=$('#g8ExamList');list.innerHTML='';g8ExamItems.forEach((q,i)=>{const card=document.createElement('article');card.className='panel stack';const head=document.createElement('div');head.className='muted';head.textContent=`سؤال ${i+1} · فصل ${q.chapter_id}: ${q.chapter_title||q.chapter} · ${q.title||q.lesson} · ${q.source||'وزارتی'} · سطح ${q.level} · ${q.question_type}${q.reference_page?' · ارجاع: '+q.reference_page:(q.page?' · صفحه '+q.page:'')}`;const body=document.createElement('div');body.className='quiz-question';body.textContent=q.question;card.append(head,body);if(q.diagram){const fig=document.createElement('div');fig.className='question-diagram-wrap';fig.innerHTML=q.diagram;card.append(fig);}if(g8ShowAnswers){const answer=document.createElement('div');answer.className='result';answer.textContent=`پاسخ: ${q.answer}`;const steps=document.createElement('ol');steps.style.lineHeight='2';q.steps.forEach(step=>{const li=document.createElement('li');li.textContent=step;steps.append(li)});card.append(answer,steps)}list.append(card)});$('#g8Answers').textContent=g8ShowAnswers?'پنهان‌کردن پاسخ‌نامه':'نمایش پاسخ‌نامه';}
function g8Generate(){try{if(g8Source.value==='جزوه‌های استاد'&&g8Chapter.value!=='همه'&&!['1','2','3','4','5'].includes(g8Chapter.value))throw Error('جزوه‌های بارگذاری‌شده فقط فصل‌های ۱ تا ۵ را پوشش می‌دهند.');if(g8Source.value==='جزوه‌های استاد'&&g8Lesson.value!=='همه')throw Error('برای الگوهای جزوهٔ استاد، فیلتر درس را روی «همهٔ درس‌ها» بگذار.');g8ExamItems=g8Source.value==='جزوه‌های استاد'?window.AR_TEACHER_MATERIALS.generateExam({chapter:g8Chapter.value,level:g8Level.value==='همه'?'متوسط':g8Level.value,count:Number($('#g8Count').value),questionType:g8Type.value}):g8Source.value==='هندسه مفهومی'?window.AR_GEOMETRY_QUESTIONS.generateExam({chapter:g8Chapter.value,level:g8Level.value,count:Number($('#g8Count').value),questionType:g8Type.value}):window.AR_GRADE8_QUESTIONS.generateExam({source:g8Source.value,chapter:g8Chapter.value,lesson:g8Lesson.value,level:g8Level.value,questionType:g8Type.value,count:Number($('#g8Count').value)});g8ShowAnswers=false;g8RenderExam();$('#g8ExamStatus').textContent=`${g8ExamItems.length} سؤال ساخته شد · ${g8Data.edition} · منبع: ${g8Source.options[g8Source.selectedIndex].text}`;}catch(e){g8ExamItems=[];g8ShowAnswers=false;g8RenderExam();$('#g8ExamStatus').textContent=e.message;}}
g8Source.addEventListener('change',()=>{g8RefreshLevels();g8Generate()});g8Chapter.addEventListener('change',()=>{g8RefreshLessons();g8Generate()});g8Lesson.addEventListener('change',g8Generate);g8Level.addEventListener('change',g8Generate);g8Type.addEventListener('change',g8Generate);$('#g8Generate').addEventListener('click',g8Generate);$('#g8Answers').addEventListener('click',()=>{if(!g8ExamItems.length)return;g8ShowAnswers=!g8ShowAnswers;g8RenderExam()});$('#g8Clear').addEventListener('click',()=>{g8ExamItems=[];g8ShowAnswers=false;$('#g8ExamList').innerHTML='';$('#g8ExamStatus').textContent='برگه پاک شد.'});g8RefreshLessons();g8RefreshLevels();

// حل‌گر تیپ‌های جزوهٔ استاد و فهرست منابع اصلی
const tm=$('#tmMethod'), tmFields=$('#tmFields');
const tmSpecs={
 arithmetic_series:{fields:[['first','جملهٔ اول','۱'],['last','جملهٔ آخر','۹۹۹'],['step','اختلاف مشترک','۲']]},
 geometric_series:{fields:[['first','جملهٔ اول','۳'],['ratio','قدرنسبت','۲'],['terms','تعداد جمله‌ها','۶']]},sum_of_squares:{fields:[['start','ابتدای بازه','۱'],['end','انتهای بازه','۱۰']]},
 fraction_operation:{fields:[['a_num','صورت کسر اول','۱'],['a_den','مخرج کسر اول','۲'],['b_num','صورت کسر دوم','۱'],['b_den','مخرج کسر دوم','۳'],['operation','عملگر','+','select',['+','−','×','÷']]]},compare_fractions:{fields:[['fractions','کسرها به صورت صورت/مخرج؛ با ; جدا کن','۳/۴; -۲/۵; ۱/۲']]},alternating_series:{fields:[['first','جملهٔ اول','۱'],['step','اختلاف جمله‌ها','۲'],['terms','تعداد جمله‌ها','۱۰']]},
 telescoping_sum:{fields:[['start','ابتدای بازه','۱'],['end','انتهای بازه','۹']]},
 chapter2_prime_reasoning:{fields:[['question','شماره سؤال','all','select',['all','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15']]]},
 prime_report:{fields:[['n','عدد','۲۲۷']]},divisor_report:{fields:[['n','عدد','۷۲۰']]},sieve:{fields:[['limit','کران غربال','۱۸۰']]},
 gcd_lcm:{fields:[['a','عدد اول','۸۴'],['b','عدد دوم','۱۲۰']]},polygon:{fields:[['n','تعداد ضلع‌ها','۷']]},regular_polygon_from_angle:{fields:[['angle','اندازهٔ زاویه','۴۰'],['kind','نوع زاویه','خارجی','select',['خارجی','داخلی']]]},
 parallel_angle:{fields:[['angle','زاویهٔ داده‌شده','۵۲'],['relation','نوع رابطه','متناوب داخلی','select',['متناظر','متناوب داخلی','متناوب خارجی','متقابل به رأس','داخلی هم‌جهت','مجاور']]]},
 quadrilateral:{fields:[['a','زاویهٔ اول','۸۲'],['b','زاویهٔ دوم','۹۵'],['c','زاویهٔ سوم','۱۱۸']]},triangle_missing:{fields:[['a','زاویهٔ اول','۷۰'],['b','زاویهٔ دوم','۵۵']]},isosceles_triangle:{fields:[['vertex_angle','زاویهٔ رأس','۷۲']]},rhombus_diagonals:{fields:[['angle_a','زاویهٔ رأس A','۷۲']]},simplify_algebra:{fields:[['expression','عبارت (ضرب با *، توان با ^؛ تقسیم فقط بر عدد ثابت)','(x^2-1)^2+(-x^2+x+1)*((-x^2+x+1)+2*(x^2-1))']]},
 linear_equation:{fields:[['a','ضریب x در چپ','۳'],['b','عدد ثابت چپ','۲'],['c','ضریب x در راست','۱'],['d','عدد ثابت راست','۱۰']]},
 combine_polynomials:{fields:[['a','ضریب x² چندجمله‌ای اول','۲'],['b','ضریب x چندجمله‌ای اول','۳'],['c','عدد ثابت اول','۴'],['d','ضریب x² چندجمله‌ای دوم','۱'],['e','ضریب x چندجمله‌ای دوم','−۲'],['f','عدد ثابت دوم','۵'],['operation','عملگر','+','select',['+','−']]]},
 identity:{fields:[['a','مقدار a','۷'],['b','مقدار b','۳'],['kind','نوع اتحاد','difference_squares','select',['square_sum','square_difference','difference_squares']]]},factor_monomials:{fields:[['coef1','ضریب جملهٔ اول','۹'],['x1','توان x جملهٔ اول','۲'],['y1','توان y جملهٔ اول','۱'],['z1','توان z جملهٔ اول','۳'],['coef2','ضریب جملهٔ دوم','۱۲'],['x2','توان x جملهٔ دوم','۱'],['y2','توان y جملهٔ دوم','۲'],['z2','توان z جملهٔ دوم','۲']]},
 vector:{fields:[['v1','بردار اول x,y','۳,۲'],['v2','بردار دوم x,y','−۵,۴'],['coefficients','ضرایب دو بردار','۲,−۱']]},vector_equation:{fields:[['coefficient','ضریب بردار مجهول','۲'],['u','بردار معلوم u','۱,۲'],['v','بردار معلوم v','۷,۸']]},
 coordinate_reflection:{fields:[['x','مختصه x','۳'],['y','مختصه y','−۲'],['axis','محور قرینه','محور طول‌ها','select',['محور طول‌ها','محور عرض‌ها','مبدأ مختصات','نیمساز ناحیهٔ اول و سوم','نیمساز ناحیهٔ دوم و چهارم']]]},
 coordinate_quadrant:{fields:[['x','مختصه x','−۳'],['y','مختصه y','۵']]}
};
const tmNames={compare_fractions:'مقایسهٔ کسرها',alternating_series:'مجموع متناوب',triangle_missing:'زاویهٔ سوم مثلث',isosceles_triangle:'زاویه‌های مثلث متساوی‌الساقین',rhombus_diagonals:'زاویه‌های قطرهای لوزی',simplify_algebra:'ساده‌سازی نمادین عبارت جبری',factor_monomials:'تجزیه با عامل مشترک',arithmetic_series:'مجموع دنبالهٔ حسابی',geometric_series:'مجموع دنبالهٔ هندسی',sum_of_squares:'مجموع مربع‌ها',fraction_operation:'عملیات روی کسرها',combine_polynomials:'ساده‌سازی چندجمله‌ای',regular_polygon_from_angle:'تعداد ضلع چندضلعی',vector_equation:'معادلهٔ برداری',telescoping_sum:'مجموع کسرهای تلسکوپی',chapter2_prime_reasoning:'پاسخ‌نامهٔ استدلالی فصل دوم (۱۵ سؤال)',prime_report:'تشخیص عدد اول و تجزیه',divisor_report:'تعداد شمارنده‌های زوج و فرد',sieve:'غربال اعداد اول',gcd_lcm:'ب.م.م و ک.م.م',polygon:'چندضلعی منتظم',parallel_angle:'زاویه‌های خطوط موازی',quadrilateral:'زاویهٔ چهارضلعی',linear_equation:'معادلهٔ خطی دوطرفه',identity:'اتحادها',vector:'ترکیب خطی بردارها',coordinate_reflection:'قرینهٔ نقطه',coordinate_quadrant:'ناحیهٔ مختصات'};
window.AR_TEACHER_SOLVER={specs:tmSpecs,names:tmNames,solve:(method,values)=>window.AR_TEACHER_MATERIALS.solve(method,values)};
function tmRenderFields(){const spec=tmSpecs[tm.value];tmFields.innerHTML='';spec.fields.forEach(([id,label,placeholder,kind,options])=>{const wrap=document.createElement('label');wrap.className='field';wrap.textContent=label;let input;if(kind==='select'){input=document.createElement('select');options.forEach((op,i)=>{const labels={square_sum:'مربع مجموع',square_difference:'مربع تفاضل',difference_squares:'تفاضل دو مربع',all:'همهٔ ۱۵ سؤال'};const opt=new Option(labels[op]||op,op);input.add(opt)});}else{input=document.createElement('input');input.value=placeholder;input.id='tmf_'+id;input.inputMode='decimal';input.dir='ltr';}if(kind==='select')input.value=placeholder;input.dataset.field=id;input.id='tmf_'+id;wrap.append(input);tmFields.append(wrap)});}
tm.addEventListener('change',tmRenderFields);tmRenderFields();
function tmParseValue(id,value){const s=String(value).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[−–]/g,'-').trim();if(['axis','relation','kind','question','v1','v2','coefficients','operation','u','v','fractions','expression'].includes(id))return s;const n=Number(s);if(!Number.isFinite(n))throw Error(`ورودی «${id}» عدد معتبر نیست.`);return n;}
$('#tmSolve').onclick=()=>{try{const values={};tmFields.querySelectorAll('[data-field]').forEach(x=>values[x.dataset.field]=tmParseValue(x.dataset.field,x.value));if(values.kind==='مربع مجموع')values.kind='square_sum';else if(values.kind==='مربع تفاضل')values.kind='square_difference';else if(values.kind==='تفاضل دو مربع')values.kind='difference_squares';const r=window.AR_TEACHER_MATERIALS.solve(tm.value,values);$('#tmResult').textContent=`پاسخ: ${r.answer}`;$('#tmSteps').innerHTML='';r.steps.forEach(step=>{const li=document.createElement('li');li.textContent=step;$('#tmSteps').append(li)});}catch(e){$('#tmResult').textContent='خطا: '+e.message;$('#tmSteps').innerHTML='';}};
$('#tmExample').onclick=()=>{const spec=tmSpecs[tm.value];spec.fields.forEach(([id,label,placeholder,kind,options])=>{const el=$('#tmf_'+id);if(el)el.value=placeholder});$('#tmResult').textContent='نمونهٔ ورودی بازنشانی شد؛ حالا «حل مسئله» را بزن.';$('#tmSteps').innerHTML='';};
let tmCurrentQuestion=null,tmAnswerVisible=false;
$('#tmMakeQuestion').onclick=()=>{try{tmCurrentQuestion=window.AR_TEACHER_MATERIALS.generateQuestion($('#tmQuestionChapter').value,$('#tmQuestionLevel').value,$('#tmQuestionType').value);tmAnswerVisible=false;$('#tmQuestion').textContent=tmCurrentQuestion.question;$('#tmQuestionAnswer').textContent=`مهارت: ${tmCurrentQuestion.title} · ارجاع: ${tmCurrentQuestion.reference_page}`;}catch(e){$('#tmQuestion').textContent=e.message;}};
$('#tmShowAnswer').onclick=()=>{if(!tmCurrentQuestion)return;tmAnswerVisible=!tmAnswerVisible;$('#tmQuestionAnswer').textContent=tmAnswerVisible?`پاسخ: ${tmCurrentQuestion.answer}\n\n${tmCurrentQuestion.steps.map((s,i)=>`${i+1}. ${s}`).join('\n')}`:`مهارت: ${tmCurrentQuestion.title} · ارجاع: ${tmCurrentQuestion.reference_page}`;};
const tmSourceGrid=$('#tmSources');window.AR_TEACHER_MATERIALS.sources.forEach(src=>{const card=document.createElement('article');card.className='card';const h=document.createElement('h3');h.textContent=src.title;const p=document.createElement('p');p.textContent=`فصل ${src.chapter} · ${src.pages} · ${src.skills}`;const a=document.createElement('a');a.className='btn';a.href=`teacher_resources/original_pdfs/${encodeURIComponent(src.file)}`;a.target='_blank';a.rel='noopener';a.download=src.file;a.textContent='دانلود / مشاهدهٔ PDF اصلی';card.append(h,p,a);tmSourceGrid.append(card)});

function calculateExpression(source, ansValue=0){
  const normalized=source
    .replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
    .replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c))
    .replace(/[٫،]/g,'.').replace(/×/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-')
    .replace(/π/g,'pi').replace(/²/g,'^2').replace(/³/g,'^3').replace(/\s+/g,'');
  const tokens=normalized.match(/(?:\d+(?:\.\d*)?|\.\d+)|[A-Za-z_][A-Za-z_0-9]*|\*\*|[()+\-*/%^,!√]/g)||[];
  if(tokens.join('')!==normalized)throw Error('عبارت شامل نویسهٔ پشتیبانی‌نشده است.');
  let pos=0;
  const peek=()=>tokens[pos],take=()=>tokens[pos++];
  const isNum=t=>t!==undefined&&(/^\d/.test(t)||t[0]==='.');
  const fact=n=>{if(!Number.isInteger(n)||n<0||n>170)throw Error('فاکتوریل فقط برای عدد صحیح بین ۰ و ۱۷۰ تعریف می‌شود.');let r=1;for(let i=2;i<=n;i++)r*=i;return r;};
  const integerArg=n=>{if(!Number.isSafeInteger(n))throw Error('این تابع فقط عدد صحیح امن می‌پذیرد.');return n;};
  const gcdPair=(a,b)=>{a=Math.abs(integerArg(a));b=Math.abs(integerArg(b));while(b)[a,b]=[b,a%b];return a;};
  const gcd=(...values)=>values.map(integerArg).reduce(gcdPair);
  const lcm=(...values)=>values.map(integerArg).reduce((a,b)=>a===0||b===0?0:Math.abs(a/gcdPair(a,b)*b));
  const combination=(n,k)=>{n=integerArg(n);k=integerArg(k);if(n<0||k<0||k>n||n>170)throw Error('برای ترکیب باید ۰≤r≤n≤۱۷۰ باشد.');k=Math.min(k,n-k);let v=1;for(let i=1;i<=k;i++)v=v*(n-k+i)/i;return Math.round(v);};
  const permutation=(n,k)=>{n=integerArg(n);k=integerArg(k);if(n<0||k<0||k>n||n>170)throw Error('برای جایگشت باید ۰≤r≤n≤۱۷۰ باشد.');let v=1;for(let i=0;i<k;i++)v*=n-i;return v;};
  const funcs={sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,exp:Math.exp,ln:Math.log,log:Math.log10,log2:Math.log2,logb:(x,b)=>{if(x<=0||b<=0||b===1)throw Error('پایه و ورودی لگاریتم باید مثبت باشند و پایه ۱ نباشد.');return Math.log(x)/Math.log(b);},sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,sind:x=>Math.sin(x*Math.PI/180),cosd:x=>Math.cos(x*Math.PI/180),tand:x=>Math.tan(x*Math.PI/180),asind:x=>Math.asin(x)*180/Math.PI,acosd:x=>Math.acos(x)*180/Math.PI,atand:x=>Math.atan(x)*180/Math.PI,floor:Math.floor,ceil:Math.ceil,round:Math.round,min:Math.min,max:Math.max,hypot:Math.hypot,fact:fact,ncr:combination,npr:permutation,gcd:gcd,lcm:lcm};
  const domain={sqrt:'جذر عدد منفی در اعداد حقیقی تعریف نشده است.',ln:'لگاریتم فقط برای عدد مثبت تعریف می‌شود.',log:'لگاریتم فقط برای عدد مثبت تعریف می‌شود.',log2:'لگاریتم فقط برای عدد مثبت تعریف می‌شود.',logb:'پایهٔ لگاریتم باید مثبت و مخالف ۱ باشد و ورودی مثبت باشد.',asin:'ورودی arcsin باید بین -۱ و ۱ باشد.',acos:'ورودی arccos باید بین -۱ و ۱ باشد.',asind:'ورودی arcsin باید بین -۱ و ۱ باشد.',acosd:'ورودی arccos باید بین -۱ و ۱ باشد.'};
  const startsOperand=t=>t!==undefined&&(isNum(t)||t==='('||t==='√'||/^[A-Za-z_]/.test(t));
  function primary(){
    const t=take();
    if(t==='('){const v=expr();if(take()!==')')throw Error('پرانتز بسته نشده است.');return v;}
    if(t==='√'){return Math.sqrt(checkSqrt(postfix()));}
    if(isNum(t))return Number(t);
    if(t==='pi')return Math.PI;
    if(t==='tau')return Math.PI*2;
    if(t==='e')return Math.E;
    if(t==='ans')return Number(ansValue);
    if(t!==undefined&&Object.hasOwn(funcs,t)){
      if(take()!=='(')throw Error('بعد از نام تابع باید پرانتز بیاید؛ مثلاً '+t+'(x).');
      const args=[];
      if(peek()!==')'){args.push(expr());while(peek()===','){take();args.push(expr());}}
      if(take()!==')')throw Error('پرانتز تابع بسته نشده است.');
      if(['logb','ncr','npr'].includes(t)&&args.length!==2)throw Error('این تابع دقیقاً دو ورودی می‌خواهد.');
      if(!['min','max','hypot','gcd','lcm'].includes(t)&&!['logb','ncr','npr'].includes(t)&&args.length!==1)throw Error('این تابع دقیقاً یک ورودی می‌خواهد.');
      if(['min','max','hypot','gcd','lcm'].includes(t)&&args.length<2)throw Error('این تابع دست‌کم دو ورودی می‌خواهد.');
      const out=funcs[t](...args);
      if(Number.isNaN(out)||(!Number.isFinite(out)&&t!=='exp'))throw Error(domain[t]||'ورودی تابع خارج از دامنهٔ تعریف است.');
      if((t==='tan'||t==='tand')&&Math.abs(out)>1e14)throw Error('tan در این زاویه تعریف‌نشده است.');
      return out;
    }
    if(t===undefined)throw Error('عبارت ناقص است.');
    throw Error('«'+t+'» شناخته‌شده نیست.');
  }
  function checkSqrt(v){if(v<0)throw Error(domain.sqrt);return v;}
  function postfix(){
    let v=primary();
    for(;;){
      if(peek()==='!'){take();v=fact(v);}
      else if(peek()==='%'&&!startsOperand(tokens[pos+1])){take();v=v/100;}
      else break;
    }
    return v;
  }
  function power(){let v=postfix();if(peek()==='^'||peek()==='**'){take();v=Math.pow(v,unary());}return v;}
  function unary(){if(peek()==='+'||peek()==='-'){const op=take();return (op==='-'?-1:1)*unary();}return power();}
  function term(){
    let v=unary();
    for(;;){
      const t=peek();
      if(t==='*'||t==='/'||t==='%'){
        take();const r=unary();
        if((t==='/'||t==='%')&&r===0)throw Error('تقسیم بر صفر تعریف نشده است.');
        v=t==='*'?v*r:t==='/'?v/r:v%r;
      }else if(startsOperand(t)&&t!=='√'||t==='√'){
        v=v*unary();
      }else break;
    }
    return v;
  }
  function expr(){let v=term();while(peek()==='+'||peek()==='-'){const op=take(),r=term();v=op==='+'?v+r:v-r;}return v;}
  if(!tokens.length)throw Error('عبارت خالی است.');
  const result=expr();
  if(pos!==tokens.length)throw Error('بخشی از عبارت قابل پردازش نیست؛ پرانتزها و عملگرها را بررسی کن.');
  if(!Number.isFinite(result))throw Error('نتیجه در محدودهٔ عددهای حقیقی قابل نمایش نیست.');
  return Number(result.toPrecision(12));
}
let webLastAnswer=0;$('#calcRun').onclick=()=>{try{webLastAnswer=calculateExpression($('#calcInput').value,webLastAnswer);$('#calcResult').textContent=String(webLastAnswer);$('#calcError').textContent='';window.ARUISounds?.play('success');}catch(e){window.ARUISounds?.play('error');$('#calcError').textContent=e.message;$('#calcResult').textContent='—'}};$('#calcInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('#calcRun').click()});$('#calcClear').onclick=()=>{$('#calcInput').value='';$('#calcResult').textContent='—';$('#calcError').textContent=''};$('#calcCopy').onclick=()=>navigator.clipboard?.writeText($('#calcResult').textContent);

let rootSteps=[],rootStep=0,rootTimer=null;
function rootInfo(n){if(n<0||!Number.isFinite(n))throw Error('عدد باید نامنفی باشد.');if(n===0)return {a:0,lower:0,upper:0,d:0,approx:0,actual:0};const a=Math.floor(Math.sqrt(n)),lower=a*a,upper=(a+1)*(a+1),d=n-lower,approx=a+(a===0?0:d/(2*a));return {a,lower,upper,d,approx,actual:Math.sqrt(n)}}
function simplifyRootExact(n){if(!Number.isSafeInteger(n)||n<0||n>1000000000000)throw Error('عدد باید صحیح و بین صفر تا یک تریلیون باشد.');if(n===0)return {outside:0,inside:1};let rest=n,outside=1;for(let p=2;p*p<=rest;p++){let count=0;while(rest%(p*p)===0){rest/=p*p;count++;}if(count)outside*=p**count;}return {outside,inside:rest};}
$('#rootExactRun').onclick=()=>{try{const n=Number($('#rootExactInput').value),v=simplifyRootExact(n);$('#rootExactResult').textContent=v.inside===1?`√${n} = ${v.outside}`:`√${n} = ${v.outside}√${v.inside}`;}catch(e){$('#rootExactResult').textContent=e.message;}};
function updateRoot(){const n=Number($('#rootInput').value),v=rootInfo(n),fraction=v.upper===v.lower?0:(v.approx-v.a);$('#rootScale').innerHTML='';if(v.a===0&&n===0){$('#rootVisualText').textContent='ریشهٔ صفر برابر صفر است.'}else{$('#rootScale').innerHTML=`<i class="root-tick" style="left:0%"><span>${v.a}</span></i><i class="root-tick" style="left:100%"><span>${v.a+1}</span></i><i class="root-marker" style="left:${Math.max(0,Math.min(100,fraction*100))}%"></i>`;$('#rootVisualText').textContent=`√${n} بین ${v.a} و ${v.a+1} قرار دارد؛ نقطهٔ قرمز محل تخمین را نشان می‌دهد.`}rootSteps=[`دو مربع کامل اطراف ${n} را پیدا کن: ${v.lower} و ${v.upper}.`,`ریشهٔ مربع پایین‌تر را بگیر: a=${v.a}.`,`اختلاف d را حساب کن: ${n} − ${v.lower} = ${v.d}.`,`تقریب را بساز: ${v.a} + ${v.d}/(2×${v.a||1}) = ${v.approx.toFixed(7)}.`,`مقدار دقیق‌تر با ماشین‌حساب: ${v.actual.toFixed(7)}.`];rootStep=0;updateRootStep();$('#rootResult').textContent=`√${n} ≈ ${v.approx.toFixed(7)}  |  مقدار دقیق‌تر: ${v.actual.toFixed(7)}`}
function updateRootStep(){$('#rootStep').textContent=`مرحلهٔ ${rootStep+1} از ${rootSteps.length}: ${rootSteps[rootStep]||''}`;$('#rootNext').disabled=rootStep>=rootSteps.length-1}
$('#rootCalculate').onclick=()=>{try{updateRoot()}catch(e){$('#rootResult').textContent=e.message}};$('#rootNext').onclick=()=>{rootStep=Math.min(rootSteps.length-1,rootStep+1);updateRootStep()};$('#rootPlay').onclick=()=>{if(rootTimer){clearInterval(rootTimer);rootTimer=null;$('#rootPlay').textContent='پخش مراحل';return}if(!rootSteps.length)updateRoot();if(rootStep===rootSteps.length-1)rootStep=0;$('#rootPlay').textContent='توقف';rootTimer=setInterval(()=>{if(rootStep<rootSteps.length-1){rootStep++;updateRootStep()}else{clearInterval(rootTimer);rootTimer=null;$('#rootPlay').textContent='پخش مراحل'}},1200)};updateRoot();

let correctCount=0,quizAnswer=0,quizExplanation='',quizAliases=[];
function newQuiz(){const type=Math.floor(Math.random()*5);let q,a,e,diagram='';if(type===0){const n=12+Math.floor(Math.random()*78);q=`${n} × ۹ = ؟`;a=n*9;e=`در ۱۰ ضرب کن و خود عدد را کم کن: ${n*10}−${n}=${a}.`}else if(type===1){const n=[16,24,28,32,36,44,48,64][Math.floor(Math.random()*8)];q=`${n} × ۲۵ = ؟`;a=n*25;e=`ضرب در ۲۵ برابر تقسیمِ حاصل‌ضرب در ۱۰۰ بر ۴ است: ${n}×۱۰۰÷۴=${a}.`}else if(type===2){const n=15+10*Math.floor(Math.random()*8);q=`${n}² = ؟`;a=n*n;e=`${n}×${n}=${a}.`}else if(type===3){const n=[80,120,160,200,240,360][Math.floor(Math.random()*6)],p=[5,10,15,20,25][Math.floor(Math.random()*5)];q=`${p}٪ از ${n} = ؟`;a=n*p/100;e=`${n}×${p}÷۱۰۰=${a}.`}else{let item;for(let i=0;i<20;i++){item=window.AR_GEOMETRY_QUESTIONS?.generate({chapter:'همه',level:'متوسط'});const answerDigits=String(item?.answer||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));const match=answerDigits.match(/-?\d+(?:\.\d+)?/);if(match){a=Number(match[0]);break}}if(item&&Number.isFinite(a)){q=item.question;e=item.steps.join(' ');diagram=item.diagram||'';}else{q='مجموع زاویه‌های داخلی یک مثلث چند درجه است؟';a=180;e='مجموع زاویه‌های داخلی هر مثلث برابر ۱۸۰ درجه است.';}}quizAnswer=a;quizExplanation=e;$('#quizQuestion').textContent=q;const holder=$('#quizDiagram');if(holder){holder.innerHTML=diagram?`<div class="question-diagram-wrap">${diagram}</div>`:'';holder.hidden=!diagram;}$('#quizAnswer').value='';$('#quizFeedback').textContent='پاسخ را وارد کن و «بررسی جواب» را بزن.'}
$('#quizNew').onclick=newQuiz;$('#quizCheck').onclick=()=>{const v=Number($('#quizAnswer').value.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace('٫','.'));if(!Number.isFinite(v)){ $('#quizFeedback').textContent='جواب را به‌صورت عدد وارد کن.';return}if(Math.abs(v-quizAnswer)<0.011){window.ARUISounds?.play('success');correctCount++;$('#quizFeedback').innerHTML=`<span class="good"><b>درست است.</b></span><br>${quizExplanation}`}else {window.ARUISounds?.play('error');$('#quizFeedback').innerHTML=`<span class="bad"><b>این جواب درست نیست.</b></span><br>پاسخ درست: <b>${quizAnswer}</b><br>${quizExplanation}`;}$('#quizCount').textContent=`پاسخ‌های درست: ${correctCount}`};newQuiz();

const canvas=$('#geometryCanvas'),ctx=canvas.getContext('2d');
let points=[],edges=[],polygons=[],pending=[],pendingLine=[],geometryMode='add',dragPoint=-1,undoStates=[],redoStates=[];
let geometryWidth=0,geometryHeight=0;
function geometryState(){return {points:points.map(p=>({...p})),edges:edges.map(e=>e.slice()),polygons:polygons.map(p=>p.slice()),pending:pending.slice(),pendingLine:pendingLine.slice()}}
function restoreGeometry(state){points=state.points;edges=state.edges;polygons=state.polygons;pending=state.pending;pendingLine=state.pendingLine;drawGeometry()}
function saveGeometry(){undoStates.push(geometryState());if(undoStates.length>80)undoStates.shift();redoStates=[]}
function resizeCanvas(){const ratio=Math.max(1,window.devicePixelRatio||1),w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);if(w!==geometryWidth||h!==geometryHeight){geometryWidth=w;geometryHeight=h;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);drawGeometry()}}
function geometryTransform(){const scale=Math.min(geometryWidth/1100,geometryHeight/460);return{scale,ox:(geometryWidth-1100*scale)/2,oy:(geometryHeight-460*scale)/2}}
function toScreen(p){const t=geometryTransform();return{x:t.ox+p.x*1100*t.scale,y:t.oy+p.y*460*t.scale}}
function drawGeometry(){
 const w=geometryWidth||canvas.clientWidth,h=geometryHeight||canvas.clientHeight;if(!w||!h)return;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#101114';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#282a30';ctx.lineWidth=1;
 for(let x=0;x<w;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 polygons.forEach(poly=>{if(poly.length<3)return;ctx.beginPath();poly.forEach((i,j)=>{const p=toScreen(points[i]);j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)});ctx.closePath();ctx.fillStyle='#e5393526';ctx.fill();ctx.strokeStyle='#ffc928';ctx.lineWidth=2.5;ctx.stroke()});
 edges.forEach(([a,b])=>{if(!points[a]||!points[b])return;const A=toScreen(points[a]),B=toScreen(points[b]);ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.strokeStyle='#e53935';ctx.lineWidth=2.3;ctx.stroke()});
 const draft=pending.length?pending:pendingLine;draft.forEach((i,j)=>{if(j===0)return;const a=toScreen(points[draft[j-1]]),b=toScreen(points[i]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle='#ffc928';ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([])});
 points.forEach((p,i)=>{const q=toScreen(p);ctx.beginPath();ctx.arc(q.x,q.y,5.5,0,Math.PI*2);ctx.fillStyle='#ffc928';ctx.fill();ctx.fillStyle='#f4f4f0';ctx.font='12px Tahoma';ctx.fillText(String(i+1),q.x+8,q.y-8)});
 let totalLength=0,area=0;edges.forEach(([a,b])=>{if(points[a]&&points[b]){const dx=(points[a].x-points[b].x)*1100,dy=(points[a].y-points[b].y)*460;totalLength+=Math.hypot(dx,dy)/55}});
 polygons.forEach(poly=>{let twiceArea=0;for(let i=0;i<poly.length;i++){const a=points[poly[i]],b=points[poly[(i+1)%poly.length]];twiceArea+=(a.x*1100)*(b.y*460)-(b.x*1100)*(a.y*460)}area+=Math.abs(twiceArea)/2/(55*55)});
 $('#geometryCount').textContent=`رأس‌ها: ${points.length} · خط‌ها: ${edges.length}`;$('#geometryPerimeter').textContent=`مجموع طول خط‌ها: ${totalLength.toFixed(2)}`;$('#geometryArea').textContent=`مساحت شکل‌ها: ${area.toFixed(2)}`;
}
function canvasPoint(ev){const r=canvas.getBoundingClientRect(),t=geometryTransform(),x=ev.clientX-r.left,y=ev.clientY-r.top;return{x:Math.max(0,Math.min(1,(x-t.ox)/(1100*t.scale))),y:Math.max(0,Math.min(1,(y-t.oy)/(460*t.scale)))}}
function nearPoint(p){let best=-1,dist=18;const q=toScreen(p);points.forEach((v,i)=>{const z=toScreen(v),d=Math.hypot(q.x-z.x,q.y-z.y);if(d<dist){best=i;dist=d}});return best}
function getOrAddPoint(p){const i=nearPoint(p);if(i>=0)return i;points.push(p);return points.length-1}
function addEdge(a,b){if(a===b)return;const key=[Math.min(a,b),Math.max(a,b)].join(':');if(!edges.some(([x,y])=>[Math.min(x,y),Math.max(x,y)].join(':')===key))edges.push([a,b])}
function deleteGeometryVertex(index){if(index<0||index>=points.length)return;saveGeometry();points.splice(index,1);edges=edges.filter(([a,b])=>a!==index&&b!==index).map(([a,b])=>[a-(a>index),b-(b>index)]);polygons=polygons.map(poly=>poly.filter(v=>v!==index).map(v=>v-(v>index))).filter(poly=>poly.length>=3);pending=pending.filter(v=>v!==index).map(v=>v-(v>index));pendingLine=pendingLine.filter(v=>v!==index).map(v=>v-(v>index));polygons.forEach(poly=>poly.forEach((v,i)=>addEdge(v,poly[(i+1)%poly.length])));drawGeometry()}
canvas.addEventListener('contextmenu',ev=>ev.preventDefault());
canvas.addEventListener('pointerdown',ev=>{const p=canvasPoint(ev),i=nearPoint(p);if(ev.button===2){deleteGeometryVertex(i);return}if(ev.button!==0)return;
 if(geometryMode==='move'){dragPoint=i;if(i>=0){saveGeometry();canvas.setPointerCapture(ev.pointerId)}}
 else if(geometryMode==='add'){saveGeometry();points.push(p);drawGeometry()}
 else if(geometryMode==='delete'){deleteGeometryVertex(i)}
 else if(geometryMode==='line'){saveGeometry();const id=getOrAddPoint(p);if(!pendingLine.length)pendingLine=[id];else{addEdge(pendingLine[0],id);pendingLine=[]}drawGeometry()}
 else if(geometryMode==='polygon'){saveGeometry();const id=getOrAddPoint(p);if(pending[pending.length-1]!==id)pending.push(id);drawGeometry()}
});
canvas.addEventListener('pointermove',ev=>{if(geometryMode==='move'&&dragPoint>=0&&(ev.buttons||ev.pressure)){points[dragPoint]=canvasPoint(ev);drawGeometry()}});canvas.addEventListener('pointerup',()=>{dragPoint=-1});canvas.addEventListener('pointercancel',()=>{dragPoint=-1});
$$('[data-tool]').forEach(b=>b.onclick=()=>{geometryMode=b.dataset.tool;$$('[data-tool]').forEach(x=>x.classList.toggle('active',x===b))});
$('#closePolygon').onclick=()=>{const ids=pending.slice();if(ids.length>1&&ids[0]===ids[ids.length-1])ids.pop();if(ids.length<3){alert('برای بستن شکل حداقل سه رأس انتخاب کن.');return}saveGeometry();polygons.push(ids);ids.forEach((v,i)=>addEdge(v,ids[(i+1)%ids.length]));pending=[];geometryMode='move';$$('[data-tool]').forEach(x=>x.classList.toggle('active',x.dataset.tool==='move'));drawGeometry()};
$('#undoGeometry').onclick=()=>{if(!undoStates.length)return;redoStates.push(geometryState());restoreGeometry(undoStates.pop())};$('#redoGeometry').onclick=()=>{if(!redoStates.length)return;undoStates.push(geometryState());restoreGeometry(redoStates.pop())};
$('#clearGeometry').onclick=()=>{if(!points.length&&!edges.length&&!polygons.length&&!pending.length&&!pendingLine.length)return;saveGeometry();points=[];edges=[];polygons=[];pending=[];pendingLine=[];drawGeometry()};
$('#regularPolygon').onclick=()=>{const n=Number($('#regularSides').value);if(!Number.isInteger(n)||n<3||n>200){alert('تعداد ضلع باید عدد صحیحی بین ۳ تا ۲۰۰ باشد.');return}resizeCanvas();saveGeometry();const cx=.5,cy=.5,r=147.2,start=points.length,ids=[];for(let i=0;i<n;i++){const a=i*2*Math.PI/n-Math.PI/2;points.push({x:cx+r*Math.cos(a)/1100,y:cy+r*Math.sin(a)/460});ids.push(start+i)}polygons.push(ids);ids.forEach((v,i)=>addEdge(v,ids[(i+1)%ids.length]));geometryMode='move';$$('[data-tool]').forEach(x=>x.classList.toggle('active',x.dataset.tool==='move'));drawGeometry()};
$('#exportGeometry').onclick=()=>{const w=geometryWidth||canvas.clientWidth,h=geometryHeight||canvas.clientHeight;let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#101114"/>`;polygons.forEach(poly=>{svg+=`<polygon points="${poly.map(i=>{const q=toScreen(points[i]);return `${q.x},${q.y}`}).join(' ')}" fill="#e53935" fill-opacity=".15" stroke="#ffc928" stroke-width="2"/>`});edges.forEach(([a,b])=>{const A=toScreen(points[a]),B=toScreen(points[b]);svg+=`<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#e53935" stroke-width="2"/>`});points.forEach((p,i)=>{const q=toScreen(p);svg+=`<circle cx="${q.x}" cy="${q.y}" r="5" fill="#ffc928"/><text x="${q.x+8}" y="${q.y-8}" fill="#f4f4f0">${i+1}</text>`});svg+='</svg>';const a=document.createElement('a'),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));a.href=url;a.download='ARcalculator-geometry.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};


// حل‌گر هندسه: ابتدا هدف، سپس شکل و در نهایت هر تعداد دادهٔ معلوم
const geoShape=$('#geoShape'),geoTarget=$('#geoTarget'),geoKnownFields=$('#geoKnownFields'),geoPreview=$('#geoPreview'),geoUnit=$('#geoUnit');
const geoDefinitions={
 square:{fields:[['a','طول ضلع'],['area','مساحت'],['perimeter','محیط'],['diagonal','قطر']],targets:['area','perimeter','a','diagonal']},
 rectangle:{fields:[['a','طول'],['b','عرض'],['area','مساحت'],['perimeter','محیط'],['diagonal','قطر']],targets:['area','perimeter','a','b','diagonal']},
 circle:{fields:[['radius','شعاع'],['diameter','قطر'],['circumference','محیط دایره'],['area','مساحت']],targets:['area','circumference','radius','diameter']},
 triangle:{fields:[['a','قاعده / ضلع a'],['b','ضلع b'],['c','ضلع c'],['height','ارتفاع بر قاعده a'],['area','مساحت'],['perimeter','محیط']],targets:['area','perimeter','a','b','c','height']},
 parallelogram:{fields:[['a','قاعده'],['b','ضلع کناری'],['height','ارتفاع عمود بر قاعده'],['area','مساحت'],['perimeter','محیط']],targets:['area','perimeter','a','b','height']},
 trapezoid:{fields:[['a','قاعدهٔ بزرگ/اول'],['b','قاعدهٔ کوچک/دوم'],['height','ارتفاع عمود'],['c','ضلع کناری اول'],['d','ضلع کناری دوم'],['area','مساحت'],['perimeter','محیط']],targets:['area','perimeter','a','b','c','d','height']},
 rhombus:{fields:[['a','طول ضلع'],['height','ارتفاع'],['d1','قطر اول'],['d2','قطر دوم'],['area','مساحت'],['perimeter','محیط']],targets:['area','perimeter','a','height','d1','d2']}
};
const geoTargetLabels={area:'مساحت',perimeter:'محیط',circumference:'محیط دایره',a:'طول ضلع / قاعده a',b:'عرض / ضلع b',c:'ضلع c',d:'ضلع d',height:'ارتفاع',diagonal:'قطر',radius:'شعاع',diameter:'قطر دایره',d1:'قطر اول',d2:'قطر دوم'};
function geoUnitFor(key){return key==='area'?`${geoUnit.value}²`:geoUnit.value;}
function geoPreviewValue(key){const input=geoKnownFields.querySelector(`[data-geo-field="${key}"]`);const labels={square:{a:'ضلع'},rectangle:{a:'طول',b:'عرض'},circle:{radius:'شعاع',diameter:'قطر'},triangle:{a:'قاعده',b:'ضلع b',c:'ضلع c',height:'ارتفاع'},parallelogram:{a:'قاعده',b:'ضلع کناری',height:'ارتفاع'},trapezoid:{a:'قاعده اول',b:'قاعده دوم',height:'ارتفاع'},rhombus:{a:'ضلع',d1:'قطر اول',d2:'قطر دوم'}};const label=labels[geoShape.value]?.[key]||geoTargetLabels[key]||key;if(key===geoTarget.value)return `${label}: مجهول`;if(!input||!input.value.trim())return label;try{return `${label}: ${geoFormat(geoNumber(input.value))} ${geoUnitFor(key)}`;}catch{return label;}}
function geoRenderPreview(){const name={square:'مربع',rectangle:'مستطیل',circle:'دایره',triangle:'مثلث',parallelogram:'متوازی‌الأضلاع',trapezoid:'ذوزنقه',rhombus:'لوزی'}[geoShape.value];const text=key=>geoPreviewValue(key);const shapes={
 square:`<polygon class="shape-fill" points="70,60 270,60 270,260 70,260"/><text class="measure" x="170" y="42">${text('a')}</text><text class="measure" x="300" y="165">${text('a')}</text>`,
 rectangle:`<polygon class="shape-fill" points="55,92 285,92 285,238 55,238"/><text class="measure" x="170" y="72">${text('a')}</text><text class="measure" x="315" y="171">${text('b')}</text>`,
 circle:`<circle class="shape-fill" cx="170" cy="160" r="100"/><path class="guide" d="M170 160 L270 160"/><text class="measure" x="221" y="145">${text('radius')}</text><text class="measure" x="170" y="285">${text('diameter')}</text>`,
 triangle:`<polygon class="shape-fill" points="170,45 55,260 285,260"/><path class="guide" d="M170 45 L170 260"/><text class="measure" x="170" y="286">${text('a')}</text><text class="measure" x="92" y="143">${text('b')}</text><text class="measure" x="248" y="143">${text('c')}</text><text class="measure" x="187" y="195">${text('height')}</text>`,
 parallelogram:`<polygon class="shape-fill" points="100,65 300,65 240,255 40,255"/><path class="guide" d="M100 65 L100 255"/><text class="measure" x="170" y="285">${text('a')}</text><text class="measure" x="275" y="155">${text('b')}</text><text class="measure" x="82" y="165">${text('height')}</text>`,
 trapezoid:`<polygon class="shape-fill" points="105,70 235,70 300,255 40,255"/><path class="guide" d="M105 70 L105 255"/><text class="measure" x="170" y="48">${text('a')}</text><text class="measure" x="170" y="285">${text('b')}</text><text class="measure" x="86" y="165">${text('height')}</text>`,
 rhombus:`<polygon class="shape-fill" points="170,35 300,160 170,285 40,160"/><path class="guide" d="M40 160 L300 160 M170 35 L170 285"/><text class="measure" x="250" y="90">${text('a')}</text><text class="measure" x="170" y="148">${text('d1')}</text><text class="measure" x="188" y="215">${text('d2')}</text>`
 };geoPreview.innerHTML=`<svg viewBox="0 0 340 320" xmlns="http://www.w3.org/2000/svg" role="presentation"><text class="shape-name" x="170" y="310">${name}</text>${shapes[geoShape.value]||''}</svg>`;const target=geoTargetLabels[geoTarget.value]||'مقدار موردنظر';$('#geoPreviewNote').textContent=`شکل انتخاب‌شده: ${name}. هدف محاسبه: ${target}. اندازه‌های نوشته‌شده روی شکل، با ورودی‌ها تغییر می‌کنند. این تصویر شماتیک است و نسبت دقیق اندازه‌ها را نمایش نمی‌دهد.`;}
let geoRenderedShape=null;function geoRenderFields(){const def=geoDefinitions[geoShape.value],previous=geoTarget.value,oldValues={};if(geoRenderedShape===geoShape.value)geoKnownFields.querySelectorAll('[data-geo-field]').forEach(el=>{oldValues[el.dataset.geoField]=el.value});geoKnownFields.innerHTML='';def.fields.forEach(([key,label])=>{const wrap=document.createElement('label');wrap.className='field';wrap.dataset.fieldKey=key;wrap.textContent=label+` (در صورت معلوم‌بودن، ${geoUnitFor(key)})`;const input=document.createElement('input');input.type='number';input.step='any';input.min='0';input.inputMode='decimal';input.placeholder='اگر می‌دانی وارد کن';input.dataset.geoField=key;input.dir='ltr';input.value=oldValues[key]||'';wrap.append(input);geoKnownFields.append(wrap)});geoRenderedShape=geoShape.value;geoTarget.innerHTML='';def.targets.forEach(key=>geoTarget.add(new Option(geoTargetLabels[key],key)));if(def.targets.includes(previous))geoTarget.value=previous;geoSetTargetField();geoRenderPreview();}function geoSetTargetField(){geoKnownFields.querySelectorAll('[data-geo-field]').forEach(input=>{const isTarget=input.dataset.geoField===geoTarget.value;input.disabled=isTarget;input.placeholder=isTarget?'این مقدار مجهول است':'اگر می‌دانی وارد کن';input.closest('.field')?.classList.toggle('target-field',isTarget);});}
function geoNumber(v){const s=String(v).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[−–]/g,'-').replace(/٫/g,'.').trim();if(!s)return null;const n=Number(s);if(!Number.isFinite(n)||n<=0)throw Error('همهٔ اندازه‌های واردشده باید عدد مثبت و معتبر باشند.');return n;}
function geoSolve(shape,known){
 const v={...known},steps=[];const put=(key,value,reason)=>{if(!Number.isFinite(value)||value<=0)throw Error(`داده‌های واردشده برای این شکل، مقدار معتبر و مثبتِ ${geoTargetLabels[key]||key} نمی‌سازند؛ ورودی‌ها را بررسی کن.`);if(v[key]!==undefined){const tol=Math.max(1,Math.abs(value),Math.abs(v[key]))*1e-6;if(Math.abs(v[key]-value)>tol)throw Error(`داده‌های واردشده با هم سازگار نیستند؛ مقدار ${geoTargetLabels[key]||key} از دو راه متفاوت به دست آمده است.`);return false;}v[key]=value;steps.push(reason);return true;};
 let changed=true,round=0;while(changed&&round++<12){changed=false;
  if(shape==='square'){
   if(v.a===undefined){if(v.area!==undefined)changed|=put('a',Math.sqrt(v.area),'از مساحت: ضلع = √مساحت.');else if(v.perimeter!==undefined)changed|=put('a',v.perimeter/4,'از محیط: ضلع = محیط ÷ ۴.');else if(v.diagonal!==undefined)changed|=put('a',v.diagonal/Math.SQRT2,'از قطر: ضلع = قطر ÷ √۲.');}
   if(v.a!==undefined){changed|=put('area',v.a*v.a,'مساحت مربع = ضلع × ضلع.');changed|=put('perimeter',4*v.a,'محیط مربع = ۴ × ضلع.');changed|=put('diagonal',v.a*Math.SQRT2,'قطر مربع = ضلع × √۲.');}
  }else if(shape==='rectangle'){
   if(v.diagonal!==undefined&&v.a!==undefined&&v.b===undefined&&v.diagonal<=v.a)throw Error('قطر مستطیل باید از هر ضلع بزرگ‌تر باشد.');
   if(v.diagonal!==undefined&&v.b!==undefined&&v.a===undefined&&v.diagonal<=v.b)throw Error('قطر مستطیل باید از هر ضلع بزرگ‌تر باشد.');
   if(v.area!==undefined&&v.perimeter!==undefined&&v.a===undefined&&v.b===undefined){const half=v.perimeter/2,disc=half*half-4*v.area;if(disc<0)throw Error('مساحت و محیط واردشده با هیچ مستطیلی سازگار نیستند.');changed|=put('a',(half+Math.sqrt(disc))/2,'با مساحت و محیط، ضلع بزرگ‌تر از معادلهٔ درجهٔ دوم به دست آمد.');changed|=put('b',(half-Math.sqrt(disc))/2,'با مساحت و محیط، ضلع کوچک‌تر از معادلهٔ درجهٔ دوم به دست آمد.');}
   if(v.a!==undefined&&v.b!==undefined){changed|=put('area',v.a*v.b,'مساحت مستطیل = طول × عرض.');changed|=put('perimeter',2*(v.a+v.b),'محیط مستطیل = ۲ × (طول + عرض).');changed|=put('diagonal',Math.hypot(v.a,v.b),'قطر مستطیل از قضیهٔ فیثاغورس به‌دست می‌آید.');}
   for(const [knownKey,unknownKey] of [['a','b'],['b','a']]){if(v[unknownKey]===undefined){if(v.area!==undefined&&v[knownKey]!==undefined)changed|=put(unknownKey,v.area/v[knownKey],'ضلع مجهول = مساحت ÷ ضلع معلوم.');else if(v.perimeter!==undefined&&v[knownKey]!==undefined)changed|=put(unknownKey,v.perimeter/2-v[knownKey],'ضلع مجهول از محیط = محیط ÷ ۲ منهای ضلع معلوم.');else if(v.diagonal!==undefined&&v[knownKey]!==undefined&&v.diagonal>v[knownKey])changed|=put(unknownKey,Math.sqrt(v.diagonal**2-v[knownKey]**2),'ضلع مجهول با قضیهٔ فیثاغورس محاسبه شد.');}}
  }else if(shape==='circle'){
   if(v.radius===undefined){if(v.diameter!==undefined)changed|=put('radius',v.diameter/2,'شعاع = قطر ÷ ۲.');else if(v.area!==undefined)changed|=put('radius',Math.sqrt(v.area/Math.PI),'شعاع = √(مساحت ÷ π).');else if(v.circumference!==undefined)changed|=put('radius',v.circumference/(2*Math.PI),'شعاع = محیط ÷ ۲π.');}
   if(v.radius!==undefined){changed|=put('diameter',2*v.radius,'قطر = ۲ × شعاع.');changed|=put('circumference',2*Math.PI*v.radius,'محیط دایره = ۲π × شعاع.');changed|=put('area',Math.PI*v.radius**2,'مساحت دایره = π × شعاع به توان ۲.');}
  }else if(shape==='triangle'){
   if(v.height!==undefined&&v.b!==undefined&&v.height>v.b+Math.max(1,v.b)*1e-6)throw Error('ارتفاع واردشده نمی‌تواند از ضلع b بزرگ‌تر باشد.');
   if(v.height!==undefined&&v.c!==undefined&&v.height>v.c+Math.max(1,v.c)*1e-6)throw Error('ارتفاع واردشده نمی‌تواند از ضلع c بزرگ‌تر باشد.');
   if(v.a!==undefined&&v.height!==undefined)changed|=put('area',v.a*v.height/2,'مساحت مثلث = (قاعده × ارتفاع) ÷ ۲.');
   if(v.area!==undefined&&v.a!==undefined)changed|=put('height',2*v.area/v.a,'ارتفاع = ۲ × مساحت ÷ قاعده.');
   if(v.a!==undefined&&v.b!==undefined&&v.c!==undefined){const sum=v.a+v.b+v.c;if(v.a+v.b<=v.c||v.a+v.c<=v.b||v.b+v.c<=v.a)throw Error('سه ضلع واردشده نمی‌توانند یک مثلث واقعی بسازند.');changed|=put('perimeter',sum,'محیط مثلث = مجموع سه ضلع.');const q=sum/2,ar=Math.sqrt(q*(q-v.a)*(q-v.b)*(q-v.c));changed|=put('area',ar,'مساحت با فرمول هرون از سه ضلع محاسبه شد.');changed|=put('height',2*ar/v.a,'ارتفاع نسبت به قاعدهٔ a از مساحت محاسبه شد.');}
   if(v.perimeter!==undefined){const sides=['a','b','c'].filter(k=>v[k]!==undefined);if(sides.length===2){const missing=['a','b','c'].find(k=>v[k]===undefined);changed|=put(missing,v.perimeter-v[sides[0]]-v[sides[1]],'ضلع سوم = محیط منهای دو ضلع معلوم.');}}
  }else if(shape==='parallelogram'){
   if(v.b!==undefined&&v.height!==undefined&&v.height>v.b+Math.max(1,v.b)*1e-6)throw Error('ارتفاع متوازی‌الأضلاع نمی‌تواند از ضلع کناری بلندتر باشد.');
   if(v.a!==undefined&&v.height!==undefined)changed|=put('area',v.a*v.height,'مساحت متوازی‌الأضلاع = قاعده × ارتفاع عمود.');
   if(v.area!==undefined&&v.a!==undefined)changed|=put('height',v.area/v.a,'ارتفاع = مساحت ÷ قاعده.');
   if(v.area!==undefined&&v.height!==undefined)changed|=put('a',v.area/v.height,'قاعده = مساحت ÷ ارتفاع.');
   if(v.a!==undefined&&v.b!==undefined)changed|=put('perimeter',2*(v.a+v.b),'محیط متوازی‌الأضلاع = ۲ × مجموع دو ضلع مجاور.');
   if(v.perimeter!==undefined&&v.a!==undefined)changed|=put('b',v.perimeter/2-v.a,'ضلع کناری = محیط ÷ ۲ منهای قاعده.');
  }else if(shape==='trapezoid'){
   if(v.height!==undefined&&v.c!==undefined&&v.height>v.c+Math.max(1,v.c)*1e-6)throw Error('ارتفاع ذوزنقه نمی‌تواند از ضلع کناری اول بلندتر باشد.');
   if(v.height!==undefined&&v.d!==undefined&&v.height>v.d+Math.max(1,v.d)*1e-6)throw Error('ارتفاع ذوزنقه نمی‌تواند از ضلع کناری دوم بلندتر باشد.');
   if(v.a!==undefined&&v.b!==undefined&&v.height!==undefined)changed|=put('area',(v.a+v.b)*v.height/2,'مساحت ذوزنقه = (مجموع دو قاعده × ارتفاع) ÷ ۲.');
   if(v.area!==undefined&&v.a!==undefined&&v.b!==undefined)changed|=put('height',2*v.area/(v.a+v.b),'ارتفاع = ۲ × مساحت ÷ مجموع دو قاعده.');
   if(v.area!==undefined&&v.b!==undefined&&v.height!==undefined)changed|=put('a',2*v.area/v.height-v.b,'قاعدهٔ اول = ۲ × مساحت ÷ ارتفاع منهای قاعدهٔ دوم.');
   if(v.area!==undefined&&v.a!==undefined&&v.height!==undefined)changed|=put('b',2*v.area/v.height-v.a,'قاعدهٔ دوم = ۲ × مساحت ÷ ارتفاع منهای قاعدهٔ اول.');
   if(v.a!==undefined&&v.b!==undefined&&v.c!==undefined&&v.d!==undefined)changed|=put('perimeter',v.a+v.b+v.c+v.d,'محیط ذوزنقه = مجموع چهار ضلع.');
   if(v.perimeter!==undefined&&v.a!==undefined&&v.b!==undefined&&v.c!==undefined)changed|=put('d',v.perimeter-v.a-v.b-v.c,'ضلع چهارم = محیط منهای سه ضلع دیگر.');
  }else if(shape==='rhombus'){
   if(v.a!==undefined&&v.height!==undefined&&v.height>v.a+Math.max(1,v.a)*1e-6)throw Error('ارتفاع لوزی نمی‌تواند از طول ضلع بیشتر باشد.');
   if(v.d1!==undefined&&v.d2!==undefined)changed|=put('a',Math.hypot(v.d1,v.d2)/2,'ضلع لوزی از نصف ریشهٔ مجموع مربع قطرها به دست می‌آید.');
   if(v.a!==undefined){changed|=put('perimeter',4*v.a,'محیط لوزی = ۴ × ضلع.');}
   if(v.a!==undefined&&v.height!==undefined)changed|=put('area',v.a*v.height,'مساحت لوزی = ضلع × ارتفاع.');
   if(v.d1!==undefined&&v.d2!==undefined)changed|=put('area',v.d1*v.d2/2,'مساحت لوزی = (قطر اول × قطر دوم) ÷ ۲.');
   if(v.area!==undefined&&v.a!==undefined)changed|=put('height',v.area/v.a,'ارتفاع = مساحت ÷ ضلع.');
   if(v.area!==undefined&&v.height!==undefined)changed|=put('a',v.area/v.height,'ضلع = مساحت ÷ ارتفاع.');
   if(v.area!==undefined&&v.d1!==undefined)changed|=put('d2',2*v.area/v.d1,'قطر دوم = ۲ × مساحت ÷ قطر اول.');
   if(v.area!==undefined&&v.d2!==undefined)changed|=put('d1',2*v.area/v.d2,'قطر اول = ۲ × مساحت ÷ قطر دوم.');
   if(v.a!==undefined&&v.d1!==undefined&&v.d2===undefined){if(2*v.a<=v.d1)throw Error('قطر اول باید از صفر بزرگ‌تر و از دو برابر ضلع کوچک‌تر باشد.');changed|=put('d2',Math.sqrt(4*v.a*v.a-v.d1*v.d1),'قطر دوم از رابطهٔ قطرهای عمود لوزی محاسبه شد.');}
   if(v.a!==undefined&&v.d2!==undefined&&v.d1===undefined){if(2*v.a<=v.d2)throw Error('قطر دوم باید از صفر بزرگ‌تر و از دو برابر ضلع کوچک‌تر باشد.');changed|=put('d1',Math.sqrt(4*v.a*v.a-v.d2*v.d2),'قطر اول از رابطهٔ قطرهای عمود لوزی محاسبه شد.');}
  }
 }
 return {values:v,steps};
}
function geoFormat(n){return new Intl.NumberFormat('fa-IR',{maximumFractionDigits:6}).format(n);}
function geoMissingHint(shape,target){const hints={square:'برای مربع، واردکردن هرکدام از ضلع، مساحت، محیط یا قطر کافی است.',rectangle:'برای مستطیل، معمولاً طول و عرض لازم‌اند؛ یا مساحت/محیط/قطر را همراه با یکی از ضلع‌ها وارد کن.',circle:'برای دایره، شعاع، قطر، محیط یا مساحت به‌تنهایی کافی است.',triangle:target==='area'?'برای مساحت، قاعده و ارتفاع را وارد کن؛ یا هر سه ضلع را بده.':target==='perimeter'?'برای محیط، هر سه ضلع را وارد کن.':target==='height'?'برای ارتفاع، قاعده و مساحت را وارد کن؛ یا هر سه ضلع را بده.':'برای ضلع مجهول، محیط و دو ضلع دیگر را وارد کن.',parallelogram:target==='area'?'برای مساحت، قاعده و ارتفاع عمود لازم است.':'برای محیط، دو ضلع مجاور را وارد کن؛ برای ارتفاع، مساحت و قاعده را بده.',trapezoid:target==='area'?'برای مساحت، دو قاعده و ارتفاع لازم است.':target==='perimeter'?'برای محیط، هر چهار ضلع را وارد کن.':'برای ارتفاع، مساحت و هر دو قاعده را وارد کن.',rhombus:target==='area'?'برای مساحت، ضلع و ارتفاع یا هر دو قطر را وارد کن.':'برای محیط، ضلع را وارد کن؛ برای قطرها، اطلاعات بیشتری مثل ضلع و قطر دیگر لازم است.'};return hints[shape]||'اندازه‌های مستقل بیشتری وارد کن.';}
geoShape.addEventListener('change',geoRenderFields);geoTarget.addEventListener('change',()=>{geoSetTargetField();geoRenderPreview()});geoUnit.addEventListener('change',geoRenderFields);geoKnownFields.addEventListener('input',geoRenderPreview);geoRenderFields();
$('#geoCalculate').onclick=()=>{const out=$('#geoResult'),list=$('#geoSteps');list.innerHTML='';try{const known={};geoKnownFields.querySelectorAll('[data-geo-field]').forEach(el=>{if(el.disabled)return;const n=geoNumber(el.value);if(n!==null)known[el.dataset.geoField]=n;});if(!Object.keys(known).length)throw Error('هنوز هیچ اندازه‌ای وارد نکرده‌ای. دست‌کم یک مقدار معلوم وارد کن.');const result=geoSolve(geoShape.value,known),target=geoTarget.value,value=result.values[target];if(value===undefined){const hint=geoMissingHint(geoShape.value,target);throw Error(`با داده‌های فعلی، ${geoTargetLabels[target]} به‌طور یکتا به دست نمی‌آید. ${hint}`);}out.textContent=`${geoTargetLabels[target]} = ${geoFormat(value)} ${geoUnitFor(target)}`;window.ARUISounds?.play('success');geoRenderSolvedDiagram(geoShape.value,result.values,known,target);result.steps.forEach(step=>{const li=document.createElement('li');li.textContent=step;list.append(li)});const derived=Object.entries(result.values).filter(([k])=>!Object.hasOwn(known,k));if(derived.length){const li=document.createElement('li');li.textContent='مقادیر دیگری که از داده‌ها به دست آمدند: '+derived.map(([k,v])=>`${geoTargetLabels[k]||({a:'a',b:'b',c:'c',d:'d',d1:'قطر اول',d2:'قطر دوم',height:'ارتفاع',circumference:'محیط دایره'}[k]||k)} = ${geoFormat(v)} ${geoUnitFor(k)}`).join('، ');list.append(li);}}catch(e){window.ARUISounds?.play('error');out.textContent='نیاز به اطلاعات بیشتر: '+e.message;$('#geoSolvedDiagram').innerHTML='<div class="muted">با واردکردن داده‌های کافی و سازگار، شکلِ حل‌شده و نشانه‌های آن نمایش داده می‌شود.</div>';}};
$('#geoClear').onclick=()=>{geoKnownFields.querySelectorAll('input').forEach(el=>el.value='');geoRenderPreview();$('#geoResult').textContent='ورودی‌ها پاک شدند؛ اندازه‌های معلوم را وارد کن.';$('#geoSteps').innerHTML='';};
window.addEventListener('resize',resizeCanvas);requestAnimationFrame(resizeCanvas);
function oddSquare(n){const g=Array.from({length:n},()=>Array(n).fill(0));let r=0,c=Math.floor(n/2);for(let v=1;v<=n*n;v++){g[r][c]=v;const nr=(r-1+n)%n,nc=(c+1)%n;if(g[nr][nc])r=(r+1)%n;else{r=nr;c=nc}}return g}
function baseSquare(n){if(n%2)return oddSquare(n);if(n%4===0){const g=Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>r*n+c+1));for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(r%4===c%4||(r%4+c%4)===3)g[r][c]=n*n+1-g[r][c];return g}const h=n/2,m=h*h,b=oddSquare(h),g=Array.from({length:n},()=>Array(n).fill(0));for(let r=0;r<h;r++)for(let c=0;c<h;c++){const v=b[r][c];g[r][c]=v;g[r][c+h]=v+2*m;g[r+h][c]=v+3*m;g[r+h][c+h]=v+m}const k=(n-2)/4;for(let r=0;r<h;r++){for(let c=0;c<k;c++)[g[r][c],g[r+h][c]]=[g[r+h][c],g[r][c]];for(let c=n-k+1;c<n;c++)[g[r][c],g[r+h][c]]=[g[r+h][c],g[r][c]]}[g[k][0],g[k+h][0]]=[g[k+h][0],g[k][0]];[g[k][k],g[k+h][k]]=[g[k+h][k],g[k][k]];return g}
function makeMagic(n){let g=baseSquare(n);const pairs=[];for(let i=0;i<Math.floor(n/2);i++)pairs.push([i,n-1-i]);for(let i=pairs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]]}const p=Array(n).fill(0);pairs.forEach(([a,b],i)=>{if(Math.random()<.5)[a,b]=[b,a];p[i]=a;p[n-1-i]=b});if(n%2)p[Math.floor(n/2)]=Math.floor(n/2);g=g.map((_,r)=>p.map(c=>g[p[r]][c]));const turns=Math.floor(Math.random()*4);for(let t=0;t<turns;t++)g=g[0].map((_,c)=>g.map(row=>row[c]).reverse());if(Math.random()<.5)g=g.map(row=>row.slice().reverse());if(Math.random()<.5)g=g.map(row=>row.map(v=>n*n+1-v));return g}
function magicTarget(n){return n*(n*n+1)/2}function verifyMagic(g){const n=g.length;if(!n||g.some(row=>!Array.isArray(row)||row.length!==n))return false;const target=magicTarget(n),seen=new Set();let min=Infinity,max=-Infinity;for(const row of g)for(const value of row){if(!Number.isInteger(value)||seen.has(value))return false;seen.add(value);if(value<min)min=value;if(value>max)max=value;}if(seen.size!==n*n||min!==1||max!==n*n)return false;for(let r=0;r<n;r++)if(g[r].reduce((a,b)=>a+b,0)!==target)return false;for(let c=0;c<n;c++){let sum=0;for(let r=0;r<n;r++)sum+=g[r][c];if(sum!==target)return false}let d1=0,d2=0;for(let i=0;i<n;i++){d1+=g[i][i];d2+=g[i][n-1-i]}return d1===target&&d2===target}
let magicData=null,magicSeen=new Set();function generateMagicUI(){let n=Number($('#magicSize').value);if(!Number.isInteger(n)||n<3||n>100){$('#magicStatus').textContent='اندازه باید عدد صحیحی بین ۳ تا ۱۰۰ باشد.';return}let g,key,tries=0;do{g=makeMagic(n);key=JSON.stringify(g);tries++}while(magicSeen.has(key)&&tries<12);magicSeen.add(key);magicData=g;renderMagic();$('#magicTarget').textContent=`مجموع جادویی: ${magicTarget(n).toLocaleString('fa-IR')}`;$('#magicStatus').textContent=`مربع ${n}×${n} ساخته شد و بررسی اولیه ${verifyMagic(g)?'موفق بود':'نیازمند بررسی است'}.`}
function magicDigits(value){const s=String(value);return $('#magicDigits')?.value==='en'?s:s.replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]);}
function parseMagicCell(value){const s=String(value).trim().replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));return /^\d+$/.test(s)?Number(s):NaN;}
function renderMagic(){
 if(!Array.isArray(magicData)||!magicData.length)return;
 const n=magicData.length,table=document.createElement('table');table.className='magic-table';
 const cell=Math.round(44*Number($('#magicZoom')?.value||100)/100);table.style.setProperty('--magic-cell',`${cell}px`);
 const thead=document.createElement('thead'),hr=document.createElement('tr'),corner=document.createElement('th');corner.textContent='ردیف';hr.append(corner);
 for(let c=0;c<n;c++){const th=document.createElement('th');th.textContent=magicDigits(c+1);hr.append(th)}thead.append(hr);
 const body=document.createElement('tbody');
 magicData.forEach((row,r)=>{const tr=document.createElement('tr'),rh=document.createElement('th');rh.textContent=magicDigits(r+1);tr.append(rh);
  row.forEach((v,c)=>{const td=document.createElement('td');td.textContent=magicDigits(v);td.contentEditable='true';td.spellcheck=false;td.inputMode='numeric';td.dataset.row=String(r);td.dataset.col=String(c);if(r===c||r+c===n-1)td.classList.add('diagonal');
   td.addEventListener('blur',()=>{const val=parseMagicCell(td.textContent);magicData[r][c]=val;if(!Number.isInteger(val)||val<1||val>n*n){td.classList.add('invalid');$('#magicStatus').textContent=`مقدار خانهٔ ردیف ${magicDigits(r+1)} و ستون ${magicDigits(c+1)} باید عدد صحیحی از ۱ تا ${magicDigits(n*n)} باشد.`;}else{td.classList.remove('invalid');$('#magicStatus').textContent='تغییر ثبت شد؛ برای بررسی کامل، دکمهٔ «بررسی اعتبار» را بزن.';}});
   td.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();td.blur();}});tr.append(td);
  });body.append(tr);
 });table.append(thead,body);const wrap=$('#magicTableWrap');wrap.innerHTML='';wrap.append(table);
 $('#magicSummary').hidden=false;$('#magicSummary').textContent=`اندازه: ${magicDigits(n)} × ${magicDigits(n)} · تعداد خانه‌ها: ${magicDigits(n*n)} · مجموع هدف: ${magicDigits(magicTarget(n))}`;
}
function magicEditedGrid(){if(!magicData)return null;return magicData.map(row=>row.map(v=>Number(v)));}
function saveMagicPng(){if(!magicData){$('#magicStatus').textContent='ابتدا یک مربع بساز.';return;}const n=magicData.length,cell=Math.max(22,Math.min(64,Math.round(42*Number($('#magicZoom')?.value||100)/100))),pad=28,w=Math.min(4096,n*cell+pad*2),h=w,scale=(w-pad*2)/(n*cell);const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);g.fillStyle='#0c1728';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.font=`700 ${Math.max(9,Math.min(18,cell*.38))}px Tahoma`;for(let r=0;r<n;r++)for(let col=0;col<n;col++){const x=pad+col*cell,y=pad+r*cell;g.fillStyle=(r===col||r+col===n-1)?'#314c68':((r+col)%2?'#1a2e47':'#14253b');g.fillRect(x,y,cell,cell);g.strokeStyle='#405570';g.strokeRect(x,y,cell,cell);g.fillStyle='#f3f6fb';g.fillText(String(magicData[r][col]),x+cell/2,y+cell/2,cell-4);}const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download=`magic-square-${n}x${n}.png`;a.click();}
$('#magicGenerate').onclick=generateMagicUI;$('#magicVerify').onclick=()=>{if(!magicData){$('#magicStatus').textContent='ابتدا مربع بساز.';return}let valid=verifyMagic(magicData);$('#magicStatus').textContent=valid?'مربع معتبر است؛ تمام سطرها، ستون‌ها، دو قطر و یکتایی اعداد تأیید شد.':'مربع معتبر نیست؛ خانه‌های ویرایش‌شده یا الگوریتم را بررسی کن.'};$('#magicClear').onclick=()=>{magicData=null;$('#magicTableWrap').innerHTML='<div class="muted" style="padding:35px;text-align:center">جدول پاک شد.</div>';$('#magicTarget').textContent='مجموع جادویی: —';$('#magicStatus').textContent='';$('#magicSummary').hidden=true;};$('#magicSave').onclick=()=>{if(!magicData){$('#magicStatus').textContent='ابتدا مربع بساز.';return}const csv=magicData.map(r=>r.join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=`magic-square-${magicData.length}.csv`;a.click();URL.revokeObjectURL(a.href)};
$('#magicSavePng').onclick=saveMagicPng;$('#magicZoom').addEventListener('input',()=>{const v=Number($('#magicZoom').value);$('#magicZoomValue').textContent=magicDigits(v)+'٪';if(magicData)renderMagic()});$('#magicDigits').addEventListener('change',()=>{if(magicData)renderMagic()});
(()=>{
 const canvas=$('#hypercubeCanvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');
 const slider=$('#hcDimension'),output=$('#hcDimensionValue');
 let dimension=4,angle=0,running=true,last=0,raf=0,visible=!document.hidden,dpr=1;
 const choose=(n,k)=>{if(k<0||k>n)return 0;k=Math.min(k,n-k);let value=1;for(let i=1;i<=k;i++)value=value*(n-k+i)/i;return Math.round(value)};
 const expectedEdges=n=>n===0?0:n*(2**(n-1));
 function updateCounts(){
  const vertices=2**dimension,edges=expectedEdges(dimension);
  const faces=dimension>=2?choose(dimension,2)*2**(dimension-2):0;
  const cells=dimension>=3?choose(dimension,3)*2**(dimension-3):0;
  output.textContent=dimension.toLocaleString('fa-IR');
  $('#hcVertices').textContent=vertices.toLocaleString('fa-IR');
  $('#hcEdges').textContent=edges.toLocaleString('fa-IR');
  $('#hcFaces').textContent=faces.toLocaleString('fa-IR');
  $('#hcCells').textContent=cells.toLocaleString('fa-IR');
  $('#hcNote').textContent=dimension===0
   ?'بُعد صفر فقط یک نقطه دارد؛ نه یال، نه وجه و نه حجم. با افزایش بُعد، رأس‌ها و یال‌های ساختار ساخته می‌شوند.'
   :'فرافکنی زندهٔ بُعد '+dimension+': تمام '+edges.toLocaleString('fa-IR')+' یالِ واقعی ساخته و رسم می‌شوند. خطوط مستقیم‌اند؛ هم‌پوشانی احتمالی فقط نتیجهٔ فرافکنی چندبُعدی است.';
 }
 function resizeHypercubeCanvas(){
  const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);
  dpr=Math.max(1,Math.min(2.5,window.devicePixelRatio||1));
  const bitmapWidth=Math.round(width*dpr),bitmapHeight=Math.round(height*dpr);
  if(canvas.width!==bitmapWidth||canvas.height!==bitmapHeight){canvas.width=bitmapWidth;canvas.height=bitmapHeight;}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  render();
 }
 // Symmetric 3D directions: canonical axes for 1–3D, tetrahedral projection for 4D,
 // and evenly distributed directions for higher-dimensional projections.
 function projectAxis(n,index){
  if(n===1)return [1,0,0];
  if(n===2)return index===0?[1,0,0]:[0,1,0];
  if(n===3)return [[1,0,0],[0,1,0],[0,0,1]][index];
  if(n===4){
   const tetra=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]][index];
   const q=1/Math.sqrt(3);
   return [tetra[0]*q,tetra[1]*q,tetra[2]*q];
  }
  const y=1-2*(index+.5)/n;
  const radius=Math.sqrt(Math.max(0,1-y*y));
  const phi=index*Math.PI*(3-Math.sqrt(5));
  return [radius*Math.cos(phi),y,radius*Math.sin(phi)];
 }
 function projectVertices(){
  if(dimension===0)return [{x:0,y:0,z:0}];
  const axes=Array.from({length:dimension},(_,index)=>projectAxis(dimension,index));
  const vertices=new Array(1<<dimension);
  const angleA=angle*.72,angleB=angle*.49;
  const cosA=Math.cos(angleA),sinA=Math.sin(angleA);
  const cosB=Math.cos(angleB),sinB=Math.sin(angleB);
  const yaw=angle*.28,pitch=angle*.16;
  const cosYaw=Math.cos(yaw),sinYaw=Math.sin(yaw);
  const cosPitch=Math.cos(pitch),sinPitch=Math.sin(pitch);
  for(let mask=0;mask<vertices.length;mask++){
   const coordinates=new Float64Array(dimension);
   for(let axis=0;axis<dimension;axis++)coordinates[axis]=(mask&(1<<axis))?1:-1;
   if(dimension>=2){
    const first=coordinates[0],last=coordinates[dimension-1];
    coordinates[0]=first*cosA-last*sinA;
    coordinates[dimension-1]=first*sinA+last*cosA;
   }
   if(dimension>=4){
    const first=coordinates[1],last=coordinates[dimension-2];
    coordinates[1]=first*cosB-last*sinB;
    coordinates[dimension-2]=first*sinB+last*cosB;
   }
   let x=0,y=0,z=0;
   for(let axis=0;axis<dimension;axis++){
    x+=coordinates[axis]*axes[axis][0];
    y+=coordinates[axis]*axes[axis][1];
    z+=coordinates[axis]*axes[axis][2];
   }
   const rotatedX=x*cosYaw-z*sinYaw;
   const rotatedZ=x*sinYaw+z*cosYaw;
   const rotatedY=y*cosPitch-rotatedZ*sinPitch;
   const finalZ=y*sinPitch+rotatedZ*cosPitch;
   vertices[mask]={x:rotatedX,y:rotatedY,z:finalZ};
  }
  return vertices;
 }
 function makeEdges(points){
  const edges=[];
  for(let axis=0;axis<dimension;axis++){
   const bit=1<<axis;
   for(let mask=0;mask<points.length;mask++){
    if(mask&bit)continue;
    const a=points[mask],b=points[mask|bit];
    edges.push({a,b,axis,depth:(a.z+b.z)/2,mask});
   }
  }
  return edges;
 }
 function render(){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  ctx.clearRect(0,0,width,height);
  const projected=projectVertices();
  if(dimension===0){
   const cx=width/2,cy=height/2-5;
   const glow=ctx.createRadialGradient(cx,cy,1,cx,cy,28);
   glow.addColorStop(0,'rgba(255,211,111,.42)');
   glow.addColorStop(1,'rgba(255,211,111,0)');
   ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,28,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#ffd36f';ctx.beginPath();ctx.arc(cx,cy,6,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#fff1c7';ctx.lineWidth=1.5;ctx.stroke();
   ctx.fillStyle='#e7eff8';ctx.font='13px Tahoma';ctx.textAlign='center';
   ctx.fillText('نقطهٔ صفر‌بُعدی',cx,cy+42);
   ctx.fillText('فضای صفر‌بُعدی · ۱ نقطه · ۰ یال',cx,height-12);
   window.__arHypercubeFrameStats={dimension:0,vertices:1,expectedEdges:0,renderedEdges:0,angle};
   return;
  }
  const iso=projected.map(point=>{
   const depth=6-point.z*.24;
   const perspective=6/depth;
   return {
    x:((point.x-point.y)*.70710678)*perspective,
    y:((point.x+point.y)*.40824829-point.z*.81649658)*perspective,
    z:point.z
   };
  });
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const point of iso){minX=Math.min(minX,point.x);maxX=Math.max(maxX,point.x);minY=Math.min(minY,point.y);maxY=Math.max(maxY,point.y);}
  const spanX=Math.max(1e-8,maxX-minX),spanY=Math.max(1e-8,maxY-minY);
  const scale=Math.min(width*.82/spanX,height*.76/spanY);
  const centerX=(minX+maxX)/2,centerY=(minY+maxY)/2;
  const points=iso.map(point=>({x:width/2+(point.x-centerX)*scale,y:height/2+(point.y-centerY)*scale,z:point.z}));
  const edges=makeEdges(points);
  const expected=expectedEdges(dimension);
  if(edges.length!==expected){
   $('#hcNote').textContent='خطای رسم: '+edges.length+' یال به‌جای '+expected+'.';
   return;
  }
  edges.sort((a,b)=>a.depth-b.depth);
  const minDepth=Math.min(...points.map(point=>point.z));
  const maxDepth=Math.max(...points.map(point=>point.z));
  const depthRange=Math.max(1e-8,maxDepth-minDepth);
  const lineWidth=dimension>=6?1.1:dimension>=4?1.45:2;
  ctx.lineCap='round';ctx.lineJoin='round';
  // A dark underlay preserves contrast without changing any edge geometry.
  ctx.strokeStyle='rgba(4,12,22,.94)';ctx.lineWidth=lineWidth+2;
  for(const edge of edges){ctx.beginPath();ctx.moveTo(edge.a.x,edge.a.y);ctx.lineTo(edge.b.x,edge.b.y);ctx.stroke();}
  // Every edge remains a straight segment between its actual projected vertices.
  // Depth changes only tone and opacity, never visibility or position.
  for(const edge of edges){
   const t=Math.max(0,Math.min(1,(edge.depth-minDepth)/depthRange));
   ctx.globalAlpha=.58+.42*t;
   ctx.strokeStyle=t>.48?'#ffd36f':'#8ba0bb';
   ctx.lineWidth=lineWidth;
   ctx.beginPath();ctx.moveTo(edge.a.x,edge.a.y);ctx.lineTo(edge.b.x,edge.b.y);ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.fillStyle='#e7eff8';ctx.font='12px Tahoma';ctx.textAlign='center';
  ctx.fillText('فرافکنی '+dimension+' بُعدی · '+points.length.toLocaleString('fa-IR')+' رأس · '+edges.length.toLocaleString('fa-IR')+' یال',width/2,height-12);
  window.__arHypercubeFrameStats={dimension,vertices:points.length,expectedEdges:expected,renderedEdges:edges.length,angle};
 }
 slider.addEventListener('input',()=>{
  const next=Number(slider.value);
  if(!Number.isInteger(next)||next<0||next>7)return;
  dimension=next;updateCounts();render();
 });
 $('#hcPause').addEventListener('click',()=>{
  running=!running;
  $('#hcPause').textContent=running?'توقف چرخش':'ادامهٔ چرخش';
  if(running&&visible&&!raf){last=0;raf=requestAnimationFrame(frame);}
 });
 $('#hcReset').addEventListener('click',()=>{angle=0;last=0;render();});
 function frame(timestamp){
  raf=0;if(!running||!visible)return;
  const delta=last?Math.min(50,timestamp-last):16.7;
  angle+=.00024*delta;
  render();last=timestamp;
  raf=requestAnimationFrame(frame);
 }
 document.addEventListener('visibilitychange',()=>{
  visible=!document.hidden;
  if(visible&&running&&!raf){last=0;raf=requestAnimationFrame(frame);}
 });
 if('ResizeObserver'in window)new ResizeObserver(resizeHypercubeCanvas).observe(canvas);
 else window.addEventListener('resize',resizeHypercubeCanvas);
 slider.value=String(dimension);
 updateCounts();
 requestAnimationFrame(resizeHypercubeCanvas);
 raf=requestAnimationFrame(frame);
 window.resizeHypercubeCanvas=resizeHypercubeCanvas;
})();

// V11 floating mathematical keypad
(()=>{const panel=$('#webMathKeypad'),toggle=$('#webKeypadToggle'),grid=$('#webKeypadGrid');if(!panel||!toggle||!grid)return;const keys=['7','8','9','÷','⌫','4','5','6','×','(', '1','2','3','−',')','0','.','+','^','√(','π','e','!','%','Ans','sqrt(','sin(','cos(','tan(','log(','ln(','کسر','توان','جذر','پاک‌کردن','='];
keys.forEach(k=>{const b=document.createElement('button');b.className='btn';b.textContent=k;b.style.padding='7px 3px';b.addEventListener('click',()=>{const input=$('#calcInput');if(k==='='){$('#calcRun').click();return}if(k==='⌫')input.value=input.value.slice(0,-1);else if(k==='پاک‌کردن')input.value='';else if(k==='کسر')input.value+='()/()';else if(k==='توان')input.value+='^()';else if(k==='جذر')input.value+='sqrt()';else input.value+=({'÷':'/','×':'*','−':'-','√(':'sqrt(','π':'pi','Ans':'ans'}[k]??k);input.focus();});grid.append(b)});
const show=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden))};toggle.addEventListener('click',show);$('#webKeypadClose').addEventListener('click',()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false')});document.addEventListener('keydown',e=>{if(e.key==='Escape')panel.hidden=true});})();
// V11 additional browser tools
(()=>{
 const num=id=>Number($(id).value);
 $('#statsRun').addEventListener('click',()=>{try{const a=$('#statsValues').value.split(/[،,;\s]+/).filter(Boolean).map(Number);if(!a.length||a.some(x=>!Number.isFinite(x)))throw Error('فهرست عددی معتبر وارد کن.');const s=[...a].sort((x,y)=>x-y),sum=a.reduce((x,y)=>x+y,0),mean=sum/a.length,median=s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2,counts=new Map();a.forEach(x=>counts.set(x,(counts.get(x)||0)+1));const maxCount=Math.max(...counts.values()),modes=[...counts].filter(x=>x[1]===maxCount).map(x=>x[0]);const variance=a.reduce((v,x)=>v+(x-mean)**2,0)/a.length;$('#statsResult').textContent=`تعداد: ${a.length}
میانگین: ${mean}
میانه: ${median}
نما: ${maxCount===1?'ندارد':modes.join('، ')}
دامنه: ${s.at(-1)-s[0]}
واریانس جامعه: ${variance}`;}catch(e){$('#statsResult').textContent='خطا: '+e.message}});
 $('#numberTheoryRun').addEventListener('click',()=>{
   const original=num('#numberTheoryValue');
   const result=$('#numberTheoryResult');
   if(!Number.isSafeInteger(original)||original<1||original>1000000000){
     result.textContent='عدد صحیح بین ۱ تا ۱٬۰۰۰٬۰۰۰٬۰۰۰ وارد کن.';return;
   }
   let n=original;const factors=[];
   for(let p=2;p*p<=n&&p<=31623;p+=(p===2?1:2)){
     if(n%p===0){let exponent=0;while(n%p===0){n/=p;exponent++}factors.push(`${p}${exponent>1?'^'+exponent:''}`)}
   }
   if(n>1)factors.push(String(n));
   const divisors=[];
   for(let d=1;d*d<=original;d++){
     if(original%d===0){divisors.push(d);if(d!==original/d)divisors.push(original/d)}
   }
   divisors.sort((a,b)=>a-b);
   const prime=original>1&&divisors.length===2;
   result.textContent=`تجزیهٔ اول: ${original} = ${factors.length?factors.join(' × '):'۱'}
تعداد شمارنده‌های مثبت: ${divisors.length}
شمارنده‌ها: ${divisors.join(' ، ')}
زوج: ${original%2===0?'بله':'خیر'}
اول: ${prime?'بله':'خیر'}`;
 });
 $('#primeRangeRun').addEventListener('click',()=>{
   const first=num('#primeRangeStart'),second=num('#primeRangeEnd');
   const output=$('#primeRangeResult');
   if(!Number.isSafeInteger(first)||!Number.isSafeInteger(second)||Math.abs(first)>1000000000||Math.abs(second)>1000000000){
     output.textContent='هر دو ورودی باید عدد صحیح باشند و قدر مطلقشان حداکثر ۱٬۰۰۰٬۰۰۰٬۰۰۰ باشد.';return;
   }
   let low=Math.min(first,second),high=Math.max(first,second);
   if(high-low>100000){output.textContent='فاصلهٔ دو عدد نباید بیشتر از ۱۰۰٬۰۰۰ باشد.';return;}
   low=Math.max(2,low);
   if(low>high){output.textContent='در این بازه عدد اولی وجود ندارد.';return;}
   const limit=Math.floor(Math.sqrt(high));
   const compositeBase=new Uint8Array(limit+1),basePrimes=[];
   for(let p=2;p<=limit;p++){
     if(!compositeBase[p]){
       basePrimes.push(p);
       if(p*p<=limit)for(let k=p*p;k<=limit;k+=p)compositeBase[k]=1;
     }
   }
   const marked=new Uint8Array(high-low+1);
   for(const p of basePrimes){
     const begin=Math.max(p*p,Math.ceil(low/p)*p);
     for(let k=begin;k<=high;k+=p)marked[k-low]=1;
   }
   const primes=[];
   for(let i=0;i<marked.length;i++)if(!marked[i])primes.push(low+i);
   output.textContent=primes.length
     ? `تعداد اعداد اول: ${primes.length}
${primes.join(' ، ')}`
     : 'در این بازه عدد اولی پیدا نشد.';
 });
 $('#linearRun').addEventListener('click',()=>{const [a,b,c,d]=['#eqA','#eqB','#eqC','#eqD'].map(num),coef=a-c,rhs=d-b;if(Math.abs(coef)<1e-12){$('#linearResult').textContent=Math.abs(rhs)<1e-12?'بی‌نهایت جواب دارد.':'جوابی ندارد.';return}const x=rhs/coef;$('#linearResult').textContent=`${a}x + ${b} = ${c}x + ${d}
(${a}-${c})x = ${d}-${b}
${coef}x = ${rhs}
x = ${x}`});
 $('#unitRun').addEventListener('click',()=>{const v=num('#unitValue'),kind=$('#unitKind').value,ops={'km-m':[x=>x*1000,'متر'],'m-cm':[x=>x*100,'سانتی‌متر'],'kg-g':[x=>x*1000,'گرم'],'hour-min':[x=>x*60,'دقیقه'],'c-f':[x=>x*9/5+32,'درجهٔ فارنهایت'],'f-c':[x=>(x-32)*5/9,'درجهٔ سلسیوس']};if(!Number.isFinite(v)){$('#unitResult').textContent='مقدار معتبر وارد کن.';return}const [fn,label]=ops[kind];$('#unitResult').textContent=`نتیجه: ${fn(v)} ${label}`});
})();

// V12 lesson visuals: diagrams are generated from each lesson's category and stay lightweight/offline.
function lessonVisualSVG(lesson){
 const cat=String(lesson.cat||'').toLowerCase();
 if(cat.includes('رادیکال')||cat.includes('توان')) return `<svg viewBox="0 0 620 150" role="img" aria-label="نمای رابطهٔ ریشه و مربع کامل"><path d="M65 95 L95 95 L120 125 L162 32 L505 32" fill="none" stroke="#ffd36f" stroke-width="6" stroke-linecap="round"/><rect x="220" y="45" width="90" height="70" rx="8" fill="#ff526b" fill-opacity=".2" stroke="#ff526b" stroke-width="2"/><rect x="330" y="45" width="90" height="70" rx="8" fill="#62b7f5" fill-opacity=".2" stroke="#62b7f5" stroke-width="2"/><g fill="#f4f4f0" font-size="25" text-anchor="middle"><text x="265" y="90">a²</text><text x="375" y="90">b</text></g><text x="500" y="105" fill="#ffd36f" font-size="23" text-anchor="middle">a√b</text></svg>`;
 if(cat.includes('هندسه')||cat.includes('زاویه')||cat.includes('مختصات')) return `<svg viewBox="0 0 620 150" role="img" aria-label="شکل هندسی کمکی"><path d="M170 120 L300 25 L450 120 Z" fill="#ffd36f" fill-opacity=".13" stroke="#ffd36f" stroke-width="4"/><path d="M300 25 L300 120" stroke="#62b7f5" stroke-width="3" stroke-dasharray="7 6"/><path d="M300 105 L315 105 L315 120" fill="none" stroke="#ff526b" stroke-width="3"/><g fill="#f4f4f0" font-size="21"><text x="285" y="143">قاعده</text><text x="310" y="75">ارتفاع</text></g></svg>`;
 if(cat.includes('کسر')||cat.includes('درصد')) return `<svg viewBox="0 0 620 150" role="img" aria-label="نمای مدل کسر"><g transform="translate(175 30)"><rect width="90" height="90" rx="8" fill="none" stroke="#ffd36f" stroke-width="3"/><path d="M30 0 V90 M60 0 V90 M0 30 H90 M0 60 H90" stroke="#536176" stroke-width="2"/><path d="M0 0 H90 V30 H0 Z M0 30 H30 V60 H0 Z" fill="#62b7f5" fill-opacity=".9"/></g><text x="330" y="82" fill="#ffd36f" font-size="34">۳/۹ = ۱/۳</text><text x="330" y="115" fill="#cbd5e1" font-size="18">صورت و مخرج را با یک عدد مشترک ساده کن</text></svg>`;
 return `<svg viewBox="0 0 620 150" role="img" aria-label="نمودار راه‌حل"><path d="M60 115 H560 M95 25 V125" stroke="#536176" stroke-width="2"/><path d="M100 108 L205 82 L310 63 L415 37 L520 15" fill="none" stroke="#ffd36f" stroke-width="4"/><g fill="#ff526b"><circle cx="100" cy="108" r="6"/><circle cx="205" cy="82" r="6"/><circle cx="310" cy="63" r="6"/><circle cx="415" cy="37" r="6"/><circle cx="520" cy="15" r="6"/></g><text x="560" y="140" fill="#cbd5e1" font-size="16" text-anchor="end">رابطه، مرحله‌به‌مرحله</text></svg>`;
}

// Draw an annotated solution figure after the geometry solver succeeds.
function geoRenderSolvedDiagram(shape,v,known,target){
 const box=$('#geoSolvedDiagram'),u=geoUnit.value;
 const fmt=k=>v[k]===undefined?'؟':`${geoFormat(v[k])} ${k==='area'?u+'²':u}`;
 const col=k=>k===target?'#ffd36f':(Object.hasOwn(known,k)?'#8ed2ff':'#ffd36f');
 const name={square:'مربع',rectangle:'مستطیل',circle:'دایره',triangle:'مثلث',parallelogram:'متوازی‌الأضلاع',trapezoid:'ذوزنقه',rhombus:'لوزی'}[shape];
 const line=(x1,y1,x2,y2,stroke='#ffd36f',width=4,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
 const text=(x,y,t,color='#f4f4f0',size=18)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle" font-family="Tahoma,Segoe UI,sans-serif">${t}</text>`;
 let drawing='',detail='';
 if(shape==='square'){
  drawing=`<polygon points="150,55 385,55 385,290 150,290" fill="#ffd36f18" stroke="#ffd36f" stroke-width="4"/>${text(267,38,'ضلع a = '+fmt('a'),col('a'))}${text(420,180,'a = '+fmt('a'),col('a'))}${text(267,185,'مساحت = '+fmt('area'),col('area'),20)}`;
  detail=`مساحت با مربع‌کردن ضلع به دست می‌آید: a² = ${fmt('area')}.`;
 }else if(shape==='rectangle'){
  drawing=`<polygon points="100,85 445,85 445,260 100,260" fill="#ffd36f18" stroke="#ffd36f" stroke-width="4"/>${line(100,260,445,85,'#62b7f5',3,'8 6')}${line(100,85,125,85,'#ff526b',3)}${line(100,85,100,110,'#ff526b',3)}<rect x="108" y="96" width="36" height="36" fill="#62b7f522" stroke="#62b7f5" stroke-width="2"/><rect x="407" y="210" width="30" height="30" fill="#ff526b22" stroke="#ff526b" stroke-width="2"/>${text(270,65,'طول a = '+fmt('a'),col('a'))}${text(465,185,'عرض b = '+fmt('b'),col('b'))}${text(282,170,'قطر d = '+fmt('diagonal'),col('diagonal'))}${text(270,310,'a² + b² = d²','#ffd36f',22)}`;
  detail=`قطر مستطیل با قضیهٔ فیثاغورس محاسبه می‌شود؛ علامت‌های کوچک، زاویه‌های قائمهٔ شکل را نشان می‌دهند.`;
 }else if(shape==='circle'){
  drawing=`<circle cx="270" cy="175" r="112" fill="#ffd36f18" stroke="#ffd36f" stroke-width="4"/>${line(270,175,382,175,'#62b7f5',4)}<circle cx="270" cy="175" r="5" fill="#ff526b"/>${text(326,158,'شعاع = '+fmt('radius'),col('radius'))}${text(270,315,'قطر = '+fmt('diameter'),col('diameter'))}${text(270,30,'مساحت = '+fmt('area'),col('area'),18)}`;
  detail=`مساحت دایره از πr² و محیط آن از ۲πr محاسبه می‌شود.`;
 }else if(shape==='triangle'){
  const sideValues=[v.a,v.b,v.c].filter(x=>Number.isFinite(x)).sort((a,b)=>a-b);
  const isRight=sideValues.length===3&&Math.abs(sideValues[0]**2+sideValues[1]**2-sideValues[2]**2)<Math.max(1,sideValues[2]**2)*1e-5;
  drawing=`<polygon points="270,40 90,280 450,280" fill="#ffd36f18" stroke="#ffd36f" stroke-width="4"/>${line(270,40,270,280,'#62b7f5',2,'7 6')}${line(270,262,288,262,'#ff526b',3)}${line(288,262,288,280,'#ff526b',3)}${text(270,315,'قاعده a = '+fmt('a'),col('a'))}${text(160,150,'b = '+fmt('b'),col('b'))}${text(380,150,'c = '+fmt('c'),col('c'))}${text(300,192,'h = '+fmt('height'),col('height'))}`;
  if(isRight){drawing+=`<rect x="90" y="230" width="46" height="46" fill="#62b7f533" stroke="#62b7f5" stroke-width="2"/><rect x="365" y="75" width="46" height="46" fill="#ff526b22" stroke="#ff526b" stroke-width="2"/>${text(112,258,geoFormat(sideValues[0])+'²','#8ed2ff',17)}${text(388,103,geoFormat(sideValues[1])+'²','#ff9eaa',17)}${text(270,20,geoFormat(sideValues[2])+'² = '+geoFormat(sideValues[0])+'² + '+geoFormat(sideValues[1])+'²','#ffd36f',18)}`;detail='سه ضلع رابطهٔ فیثاغورس را برقرار می‌کنند؛ مربع‌های روی ضلع‌های قائم، مجذور طول دو ضلع قائم را نمایش می‌دهند.';}else{detail='ارتفاع بر قاعده عمود است؛ نشانهٔ گوشهٔ راست محل برخورد ارتفاع و قاعده را نشان می‌دهد.';}
 }else if(shape==='parallelogram'){
  drawing=`<polygon points="175,70 445,70 365,275 95,275" fill="#ffd36f18" stroke="#ffd36f" stroke-width="4"/>${line(175,70,175,275,'#62b7f5',2,'7 6')}${line(175,260,190,260,'#ff526b',3)}${line(190,260,190,275,'#ff526b',3)}${text(290,48,'قاعده a = '+fmt('a'),col('a'))}${text(148,185,'ارتفاع = '+fmt('height'),col('height'))}${text(270,315,'مساحت = '+fmt('area'),col('area'),20)}`;
  detail='ارتفاع متوازی‌الأضلاع باید بر قاعده عمود باشد، نه برابر طول ضلع مایل.';
 }else if(shape==='trapezoid'){
  drawing=`<polygon points="185,70 355,70 460,275 80,275" fill="#ffd36f18" stroke="#ffd36f" stroke-width="4"/>${line(185,70,185,275,'#62b7f5',2,'7 6')}${line(185,260,200,260,'#ff526b',3)}${line(200,260,200,275,'#ff526b',3)}${text(270,48,'قاعدهٔ اول = '+fmt('a'),col('a'))}${text(270,310,'قاعدهٔ دوم = '+fmt('b'),col('b'))}${text(145,180,'ارتفاع = '+fmt('height'),col('height'))}`;
  detail='برای مساحت ذوزنقه، مجموع دو قاعده را در ارتفاع عمود ضرب و بر ۲ تقسیم می‌کنیم.';
 }else{
  drawing=`<polygon points="270,35 430,175 270,315 110,175" fill="#ffd36f18" stroke="#ffd36f" stroke-width="4"/>${line(110,175,430,175,'#62b7f5',2,'7 6')}${line(270,35,270,315,'#62b7f5',2,'7 6')}${text(270,150,'قطر اول = '+fmt('d1'),col('d1'))}${text(270,205,'قطر دوم = '+fmt('d2'),col('d2'))}${text(270,340,'A = '+fmt('area'),col('area'),18)}`;
  detail='در لوزی، دو قطر بر هم عمودند و مساحت برابر نصف حاصل‌ضرب قطرهاست.';
 }
 const targetName=geoTargetLabels[target]||target;
 box.innerHTML=`<div><svg viewBox="0 0 540 360" role="img" aria-label="${name} همراه اندازه‌ها"><rect x="0" y="0" width="540" height="360" rx="12" fill="#0d121b"/>${drawing}${text(270,352,`${targetName} = ${fmt(target)}`,'#ffd36f',17)}</svg></div><div class="legend"><div><b>${name} · پاسخ تصویری</b></div><div class="known">● مقدارهای واردشده با رنگ آبی نشان داده شده‌اند.</div><div class="derived">● مقدارهای محاسبه‌شده یا هدف با رنگ طلایی نمایش داده می‌شوند.</div><p>${detail}</p><p>هدف این محاسبه: <b>${targetName}</b></p><p>این شکل شماتیک است؛ اندازه‌های نوشته‌شده حاصل محاسبه‌اند، نه مقیاس فیزیکی نمایشگر.</p></div>`;
}

// Interactive analytic geometry plot.
(()=>{
 const canvas=$('#analyticCanvas');if(!canvas)return;const ctx=canvas.getContext('2d');
 const num=id=>{const el=$(id);if(!el||el.value.trim()==='')return null;const v=Number(el.value);return Number.isFinite(v)?v:null};
 function drawAnalytic(){const w=canvas.clientWidth||900,h=canvas.clientHeight||420,dpr=Math.max(1,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#10141d';ctx.fillRect(0,0,w,h);
  const coords=['#agX1','#agY1','#agX2','#agY2','#agXP','#agYP'].map(num);if(coords.slice(0,4).some(v=>v===null)){ctx.fillStyle='#d0d5df';ctx.textAlign='center';ctx.fillText('مختصات A و B را وارد کن',w/2,h/2);return}
  const [x1,y1,x2,y2,xp,yp]=coords;let xs=[x1,x2],ys=[y1,y2];if(xp!==null&&yp!==null){xs.push(xp);ys.push(yp)}const spanX=Math.max(4,Math.max(...xs)-Math.min(...xs)),spanY=Math.max(4,Math.max(...ys)-Math.min(...ys));const xMin=Math.min(...xs)-spanX*.25,xMax=Math.max(...xs)+spanX*.25,yMin=Math.min(...ys)-spanY*.25,yMax=Math.max(...ys)+spanY*.25;const sx=(w-90)/(xMax-xMin),sy=(h-70)/(yMax-yMin),scale=Math.min(sx,sy);const cx=w/2-(xMin+xMax)/2*scale,cy=h/2+(yMin+yMax)/2*scale;const P=(x,y)=>({x:cx+x*scale,y:cy-y*scale});
  ctx.strokeStyle='#293243';ctx.lineWidth=1;for(let x=Math.ceil(xMin);x<=xMax;x++){const q=P(x,0).x;ctx.beginPath();ctx.moveTo(q,16);ctx.lineTo(q,h-32);ctx.stroke()}for(let y=Math.ceil(yMin);y<=yMax;y++){const q=P(0,y).y;ctx.beginPath();ctx.moveTo(44,q);ctx.lineTo(w-24,q);ctx.stroke()}
  ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.6;let o=P(0,0);ctx.beginPath();ctx.moveTo(34,o.y);ctx.lineTo(w-20,o.y);ctx.moveTo(o.x,12);ctx.lineTo(o.x,h-24);ctx.stroke();
  const A=P(x1,y1),B=P(x2,y2);ctx.strokeStyle='#ff526b';ctx.lineWidth=3;ctx.beginPath();if(Math.abs(x2-x1)<1e-9){const xa=P(x1,yMin),xb=P(x1,yMax);ctx.moveTo(xa.x,xa.y);ctx.lineTo(xb.x,xb.y)}else{const m=(y2-y1)/(x2-x1),ya=y1+m*(xMin-x1),yb=y1+m*(xMax-x1),pa=P(xMin,ya),pb=P(xMax,yb);ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y)}ctx.stroke();
  const mark=(pt,label,color)=>{ctx.beginPath();ctx.fillStyle=color;ctx.arc(pt.x,pt.y,6,0,2*Math.PI);ctx.fill();ctx.fillStyle='#f4f4f0';ctx.font='13px Tahoma';ctx.textAlign='left';ctx.fillText(label,pt.x+8,pt.y-8)};mark(A,'A','#8ed2ff');mark(B,'B','#8ed2ff');if(xp!==null&&yp!==null)mark(P(xp,yp),'P','#ffd36f');
 }
 window.drawAnalytic=drawAnalytic;$('#agCalculate').addEventListener('click',()=>{const [x1,y1,x2,y2,xp,yp]=['#agX1','#agY1','#agX2','#agY2','#agXP','#agYP'].map(num);const out=$('#agResult');if([x1,y1,x2,y2].some(v=>v===null)){out.textContent='هر چهار مختصات A و B را با عدد معتبر پر کن.';return}const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy);if(d===0){out.textContent='دو نقطه یکی هستند؛ برای تعیین خط باید دو نقطهٔ متفاوت انتخاب شوند.';drawAnalytic();return}const mx=(x1+x2)/2,my=(y1+y2)/2,m= Math.abs(dx)<1e-12?null:dy/dx,b=m===null?null:y1-m*x1;let lines=[`فاصلهٔ AB = √((${x2}−${x1})² + (${y2}−${y1})²) = ${d.toFixed(7)}`,`نقطهٔ وسط = (${mx.toFixed(7)} ، ${my.toFixed(7)})`,`شیب خط = ${m===null?'تعریف‌نشده؛ خط عمودی':m.toFixed(7)}`,`معادلهٔ خط = ${m===null?`x = ${x1}`:`y = ${m.toFixed(7)}x ${b>=0?'+':''}${b.toFixed(7)}`}`];if(xp!==null||yp!==null){if(xp===null||yp===null){out.textContent='برای نقطهٔ P هر دو مختصات x و y را وارد کن یا هر دو را خالی بگذار.';drawAnalytic();return}const dist=m===null?Math.abs(xp-x1):Math.abs(m*xp-yp+b)/Math.sqrt(m*m+1);lines.push(`فاصلهٔ P از خط AB = ${dist.toFixed(7)}`)}out.textContent=lines.join('\n');drawAnalytic()});window.addEventListener('resize',drawAnalytic);requestAnimationFrame(drawAnalytic);
})();

// Solid geometry: dynamic inputs, formulas and an SVG drawing for each supported solid.
(()=>{
 const shape=$('#solidShape'),fields=$('#solidFields'),unit=$('#solidUnit'),result=$('#solidResult'),drawing=$('#solidDrawing'),formula=$('#solidFormulaNote');if(!shape)return;
 const defs={
  cube:[['a','ضلع معلوم'],['volume','حجم معلوم'],['surface','مساحت کل معلوم'],['spaceDiagonal','قطر فضایی معلوم']],
  cuboid:[['l','طول'],['w','عرض'],['h','ارتفاع']],
  sphere:[['r','شعاع معلوم'],['diameter','قطر معلوم'],['volume','حجم معلوم'],['surface','مساحت سطح معلوم']],
  cylinder:[['r','شعاع'],['h','ارتفاع']],
  cone:[['r','شعاع'],['h','ارتفاع (اختیاری)'],['slant','مولد (اختیاری)']],
  frustum:[['r1','شعاع قاعدهٔ پایین'],['r2','شعاع قاعدهٔ بالا'],['h','ارتفاع']],
  pyramid:[['a','ضلع قاعده'],['h','ارتفاع']]
 };
 const names={cube:'مکعب',cuboid:'مکعب‌مستطیل',sphere:'کره',cylinder:'استوانه',cone:'مخروط',frustum:'مخروط ناقص',pyramid:'هرم قاعده‌مربع'};
 const fmt=n=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:6}).format(n);
 let lastSolidShape=null;function build(){const keep=lastSolidShape===shape.value,old={};if(keep)fields.querySelectorAll('input[id^=\"solid_\"]').forEach(el=>{old[el.id.slice(6)]=el.value});fields.innerHTML='';defs[shape.value].forEach(([key,label])=>{const wrap=document.createElement('label');wrap.className='field';wrap.textContent=`${label}`;const input=document.createElement('input');input.type='number';input.min='0';input.step='any';input.inputMode='decimal';input.dir='ltr';input.id='solid_'+key;input.placeholder='اگر می‌دانی وارد کن';input.value=old[key]||'';wrap.append(input);fields.append(wrap)});result.textContent='اندازه‌ها را وارد کن.';formula.textContent='فرمول و مدل جسم پس از انتخاب اندازه‌ها نمایش داده می‌شوند.';lastSolidShape=shape.value;drawSolid({})}
 function drawSolid(v){const type=shape.value;let art='';if(type==='cube'||type==='cuboid')art=`<svg viewBox="0 0 420 300" role="img" aria-label="${names[type]}"><g fill="#62b7f5" fill-opacity=".12" stroke="#ffd36f" stroke-width="4"><path d="M85 95 L250 95 L250 250 L85 250 Z"/><path d="M85 95 L150 45 L315 45 L250 95 M250 95 L315 45 L315 200 L250 250 M315 200 L150 200 L85 250" fill="#62b7f5" fill-opacity=".05"/></g><path d="M85 95 L150 45 L315 45 L315 200" fill="none" stroke="#ffd36f" stroke-width="4"/><text x="170" y="282" fill="#8ed2ff" font-size="17" text-anchor="middle">${type==='cube'?'a':'l × w × h'}</text></svg>`;
 else if(type==='sphere')art=`<svg viewBox="0 0 420 300" role="img" aria-label="کره"><defs><radialGradient id="sphereGrad"><stop offset="0" stop-color="#62b7f5" stop-opacity=".06"/><stop offset="1" stop-color="#62b7f5" stop-opacity=".5"/></radialGradient></defs><circle cx="210" cy="145" r="105" fill="url(#sphereGrad)" stroke="#ffd36f" stroke-width="4"/><ellipse cx="210" cy="145" rx="105" ry="34" fill="none" stroke="#8ed2ff" stroke-width="2" stroke-dasharray="7 5"/><path d="M210 145 L315 145" stroke="#ff526b" stroke-width="4"/><circle cx="210" cy="145" r="5" fill="#fff"/><text x="260" y="130" fill="#8ed2ff" font-size="17">r=${v.r||'?'}</text></svg>`;
 else if(type==='cylinder')art=`<svg viewBox="0 0 420 300" role="img" aria-label="استوانه"><ellipse cx="210" cy="70" rx="105" ry="35" fill="#62b7f5" fill-opacity=".2" stroke="#ffd36f" stroke-width="4"/><path d="M105 70 V230 M315 70 V230" stroke="#ffd36f" stroke-width="4"/><path d="M105 230 A105 35 0 0 0 315 230" fill="none" stroke="#ffd36f" stroke-width="4"/><path d="M105 230 A105 35 0 0 1 315 230" fill="none" stroke="#8ed2ff" stroke-dasharray="7 5" stroke-width="2"/><path d="M210 70 V230 M210 70 L315 70" stroke="#8ed2ff" stroke-width="2"/><text x="220" y="155" fill="#8ed2ff" font-size="17">h=${v.h||'?'}</text><text x="270" y="58" fill="#8ed2ff" font-size="17">r=${v.r||'?'}</text></svg>`;
 else if(type==='cone')art=`<svg viewBox="0 0 420 300" role="img" aria-label="مخروط"><path d="M210 35 L95 245 M210 35 L325 245" stroke="#ffd36f" stroke-width="4"/><ellipse cx="210" cy="245" rx="115" ry="36" fill="#62b7f5" fill-opacity=".2" stroke="#ffd36f" stroke-width="4"/><path d="M210 35 V245 M210 245 H325" stroke="#8ed2ff" stroke-width="2" stroke-dasharray="7 5"/><text x="220" y="150" fill="#8ed2ff" font-size="17">h=${v.h||'?'}</text><text x="270" y="265" fill="#8ed2ff" font-size="17">r=${v.r||'?'}</text></svg>`;
 else if(type==='frustum')art=`<svg viewBox="0 0 420 300" role="img" aria-label="مخروط ناقص"><ellipse cx="210" cy="80" rx="64" ry="23" fill="#62b7f5" fill-opacity=".2" stroke="#ffd36f" stroke-width="4"/><path d="M146 80 L75 240 M274 80 L345 240" stroke="#ffd36f" stroke-width="4"/><ellipse cx="210" cy="240" rx="135" ry="38" fill="#62b7f5" fill-opacity=".2" stroke="#ffd36f" stroke-width="4"/><path d="M210 80 V240 M210 240 H345" stroke="#8ed2ff" stroke-width="2" stroke-dasharray="7 5"/><text x="225" y="160" fill="#8ed2ff" font-size="17">h=${v.h||'?'}</text><text x="270" y="63" fill="#8ed2ff" font-size="16">r₂</text><text x="355" y="242" fill="#8ed2ff" font-size="16">r₁</text></svg>`;
 else art=`<svg viewBox="0 0 420 300" role="img" aria-label="هرم قاعده مربع"><path d="M210 32 L90 225 L210 275 L330 225 Z M210 32 L210 275 M210 32 L90 225 M210 32 L330 225" fill="#62b7f5" fill-opacity=".12" stroke="#ffd36f" stroke-width="4"/><path d="M90 225 L330 225" stroke="#8ed2ff" stroke-width="2" stroke-dasharray="7 5"/><text x="222" y="160" fill="#8ed2ff" font-size="17">h=${v.h||'?'}</text><text x="210" y="292" fill="#8ed2ff" font-size="17" text-anchor="middle">a=${v.a||'?'}</text></svg>`;
 drawing.innerHTML=art;
 }
 function calculate(){const v={};for(const [k] of defs[shape.value]){const raw=$('#solid_'+k).value;if(raw.trim()==='')continue;v[k]=Number(raw);if(!Number.isFinite(v[k])||v[k]<=0){result.textContent='مقادیر معلوم باید مثبت و محدود باشند.';return}}
 const pi=Math.PI;let values={},f='',knownCandidates=[];
 const agree=(items,label)=>{if(!items.length)throw Error(`برای ${label} حداقل یک مقدار مستقل وارد کن.`);const base=items[0][1];if(items.some(([,n])=>Math.abs(n-base)>Math.max(1,Math.abs(base))*1e-6))throw Error(`مقادیر معلوم ${label} با هم سازگار نیستند.`);return base};
 switch(shape.value){
 case'cube':{if(v.a)knownCandidates.push(['ضلع',v.a]);if(v.volume)knownCandidates.push(['حجم',Math.cbrt(v.volume)]);if(v.surface)knownCandidates.push(['مساحت کل',Math.sqrt(v.surface/6)]);if(v.spaceDiagonal)knownCandidates.push(['قطر فضایی',v.spaceDiagonal/Math.sqrt(3)]);const a=agree(knownCandidates,'مکعب');values={ضلع:a,حجم:a**3,مساحت_کل:6*a*a,قطر_وجه:a*Math.SQRT2,قطر_فضایی:a*Math.sqrt(3),مجموع_طول_یال‌ها:12*a};f='V = a³ ؛ S = 6a²';break}
 case'cuboid':{const {l,w,h}=v;if(!(l&&w&&h))throw Error('برای مکعب‌مستطیل طول، عرض و ارتفاع لازم‌اند.');values={حجم:l*w*h,مساحت_کل:2*(l*w+l*h+w*h),قطر_فضایی:Math.sqrt(l*l+w*w+h*h),مجموع_طول_یال‌ها:4*(l+w+h)};f='V = lwh ؛ S = 2(lw + lh + wh)';break}
 case'sphere':{if(v.r)knownCandidates.push(['شعاع',v.r]);if(v.diameter)knownCandidates.push(['قطر',v.diameter/2]);if(v.volume)knownCandidates.push(['حجم',Math.cbrt(3*v.volume/(4*pi))]);if(v.surface)knownCandidates.push(['مساحت',Math.sqrt(v.surface/(4*pi))]);const r=agree(knownCandidates,'کره');values={شعاع:r,قطر:2*r,حجم:4*pi*r**3/3,مساحت_سطح:4*pi*r*r};f='V = 4πr³/3 ؛ S = 4πr²';break}
 case'cylinder':{const {r,h}=v;if(!(r&&h))throw Error('برای استوانه شعاع قاعده و ارتفاع لازم‌اند.');values={حجم:pi*r*r*h,مساحت_جانبی:2*pi*r*h,مساحت_کل:2*pi*r*(r+h),مساحت_قاعده:pi*r*r};f='V = πr²h ؛ S = 2πr(r+h)';break}
 case'cone':{const {r,h,slant}=v;if(!r||(!h&&!slant))throw Error('برای مخروط شعاع و ارتفاع یا شعاع و مولد لازم‌اند.');const height=h||Math.sqrt(Math.max(0,slant*slant-r*r));if(h&&slant&&Math.abs(Math.hypot(r,h)-slant)>Math.max(1,slant)*1e-6)throw Error('ارتفاع و مولد با هم سازگار نیستند.');if(slant&&slant<=r)throw Error('مولد باید از شعاع بزرگ‌تر باشد.');const l=Math.hypot(r,height);values={ارتفاع:height,مولد:l,حجم:pi*r*r*height/3,مساحت_جانبی:pi*r*l,مساحت_کل:pi*r*(r+l)};f='l = √(r²+h²) ؛ V = πr²h/3';drawSolid({r,h:height});break}
 case'frustum':{const {r1,r2,h}=v;if(!(r1>0&&r2>0&&h>0))throw Error('برای مخروط ناقص دو شعاع قاعده و ارتفاع لازم‌اند.');const l=Math.hypot(h,Math.abs(r1-r2));values={ارتفاع: h,مولد:l,مساحت_قاعده_پایین:pi*r1*r1,مساحت_قاعده_بالا:pi*r2*r2,حجم:pi*h*(r1*r1+r1*r2+r2*r2)/3,مساحت_جانبی:pi*(r1+r2)*l,مساحت_کل:pi*(r1+r2)*l+pi*(r1*r1+r2*r2)};f='V = πh(r₁²+r₁r₂+r₂²)/3 ؛ l = √(h²+(r₁−r₂)²)';break}
 case'pyramid':{const {a,h}=v;if(!(a>0&&h>0))throw Error('برای هرم قاعده‌مربع ضلع قاعده و ارتفاع لازم‌اند.');const sl=Math.hypot(h,a/2);values={حجم:a*a*h/3,مساحت_قاعده:a*a,ارتفاع_مایل:sl,مساحت_کل:a*a+2*a*sl};f='V = a²h/3 ؛ s = √(h²+(a/2)²)';break}
 }
 const lunit=unit.value,lines=Object.entries(values).map(([k,val])=>`${k.replaceAll('_',' ')}: ${fmt(val)} ${k==='حجم'?lunit+'³':k.includes('مساحت')||k.includes('سطح')?lunit+'²':lunit}`);result.textContent=`${names[shape.value]}\n`+lines.join('\n');formula.innerHTML=`<strong>فرمول‌ها</strong><br><span dir="ltr">${f}</span><br>واحدها: طول ${lunit} · مساحت ${lunit}² · حجم ${lunit}³`;if(shape.value!=='cone')drawSolid(v);else drawSolid({r:v.r,h:values.ارتفاع});}
 shape.addEventListener('change',build);unit.addEventListener('change',build);$('#solidCalculate').addEventListener('click',calculate);build();
})();

// Browser-only Persian OCR: image + multi-page PDF, with geometry-aware line and paragraph spacing.
(()=>{
 const fileInput=$('#ocrFile');if(!fileInput)return;
 const recognizeButton=$('#ocrRecognize'),clearButton=$('#ocrClear'),status=$('#ocrStatus');
 const previewWrap=$('#ocrImageWrap'),canvas=$('#ocrPreviewCanvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
 const cropButton=$('#ocrCrop'),rotateButton=$('#ocrRotate'),resetButton=$('#ocrResetImage'),contrast=$('#ocrContrast');
 const pageControls=$('#ocrPdfControls'),pageLabel=$('#ocrPdfPageLabel'),prevPage=$('#ocrPdfPrev'),nextPage=$('#ocrPdfNext');
 let initialCanvas=null,originalCanvas=null,workingCanvas=null,worker=null,workerPromise=null,scriptPromise=null,pdfjsPromise=null,pdfDocument=null,pdfPage=1,selection=null,dragStart=null,activeFile=null;
 const TESSERACT_CDN='https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
 const TESSERACT_FALLBACK='https://unpkg.com/tesseract.js@7.0.0/dist/tesseract.min.js';
 const PDFJS_CDN='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
 const PDFJS_WORKER='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
 function setStatus(message){status.textContent=message;}
 function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 function copyCanvas(source){const c=makeCanvas(source.width,source.height);c.getContext('2d').drawImage(source,0,0);return c;}
 function drawPreview(){if(!workingCanvas)return;canvas.width=workingCanvas.width;canvas.height=workingCanvas.height;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(workingCanvas,0,0);if(selection){ctx.save();ctx.strokeStyle='#ff3038';ctx.lineWidth=Math.max(2,canvas.width/500);ctx.setLineDash([8,5]);ctx.strokeRect(selection.x,selection.y,selection.w,selection.h);ctx.restore();}}
 function setImageControls(on){recognizeButton.disabled=!on;cropButton.disabled=!on||!!pdfDocument;rotateButton.disabled=!on;resetButton.disabled=!on;contrast.disabled=!on;}
 function applyContrast(value){if(!originalCanvas)return;const factor=(259*(value+255))/(255*(259-value));const image=originalCanvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,originalCanvas.width,originalCanvas.height);const d=image.data;for(let i=0;i<d.length;i+=4){for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,factor*(d[i+k]-128)+128));}workingCanvas=makeCanvas(originalCanvas.width,originalCanvas.height);workingCanvas.getContext('2d').putImageData(image,0,0);selection=null;drawPreview();}
 function loadScript(url){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=url;script.async=true;script.crossOrigin='anonymous';script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('بارگیری کتابخانهٔ OCR ناموفق بود.'));};document.head.append(script);});}
 async function loadTesseract(){if(window.Tesseract)return window.Tesseract;if(scriptPromise)return scriptPromise;scriptPromise=(async()=>{try{await loadScript(TESSERACT_CDN)}catch{await loadScript(TESSERACT_FALLBACK)}if(!window.Tesseract||typeof window.Tesseract.createWorker!=='function')throw new Error('موتور OCR بارگیری نشد.');return window.Tesseract;})();try{return await scriptPromise}catch(e){scriptPromise=null;throw e;}}
 async function loadPdfJs(){if(pdfjsPromise)return pdfjsPromise;pdfjsPromise=import(PDFJS_CDN).then(api=>{api.GlobalWorkerOptions.workerSrc=PDFJS_WORKER;return api;}).catch(()=>{pdfjsPromise=null;throw new Error('کتابخانهٔ خواندن PDF بارگیری نشد؛ اتصال اینترنت را بررسی کن.');});return pdfjsPromise;}
 async function getWorker(){if(worker)return worker;if(workerPromise)return workerPromise;workerPromise=(async()=>{const api=await loadTesseract();const instance=await api.createWorker('fas',1,{logger:event=>{if(!event?.status)return;const pct=Number.isFinite(event.progress)?` ${Math.round(event.progress*100)}٪`:'';if(event.status==='loading language traineddata')setStatus('در حال بارگیری مدل فارسی…'+pct);else if(event.status==='loading tesseract core')setStatus('در حال آماده‌سازی موتور OCR…'+pct);else if(event.status==='recognizing text')setStatus('در حال تشخیص متن فارسی…'+pct);else setStatus('آماده‌سازی OCR: '+event.status+pct);}});await instance.setParameters({preserve_interword_spaces:'1',user_defined_dpi:'300'});worker=instance;return instance;})();try{return await workerPromise}catch(e){workerPromise=null;throw e;}}
 function cleanPersianText(value){return String(value||'').replace(/[^؀-ۿݐ-ݿࢠ-ࣿ‌‏‪-‮0-9۰-۹٠-٩xX\s.,،؛:!?؟()\[\]{}+\-−=×÷/%^√π٪<>≤≥±≠∑∫°]/g,'').replace(/[ \t]+/g,' ').trim();}
 function formatRecognizedLines(data){
   const lines=(data?.lines||[]).map(line=>({text:cleanPersianText(line.text),top:Number(line.bbox?.y0)||0,bottom:Number(line.bbox?.y1)||0,height:Math.max(1,(Number(line.bbox?.y1)||0)-(Number(line.bbox?.y0)||0))})).filter(line=>line.text).sort((a,b)=>a.top-b.top);
   if(!lines.length){const raw=cleanPersianText(data?.text).replace(/\n{3,}/g,'\n\n');return window.AR_OCR_ASSISTANT?.repairTextSpacing?.(raw)||raw;}
   const heights=lines.map(x=>x.height).sort((a,b)=>a-b),median=heights[Math.floor(heights.length/2)]||24;
   let output='',previous=null;
   for(const line of lines){if(previous){const gap=line.top-previous.bottom;output+=(gap>median*0.9?'\n\n':'\n');}output+=line.text;previous=line;}
   const formatted=output.trim();return window.AR_OCR_ASSISTANT?.repairTextSpacing?.(formatted)||formatted;
 }
 async function renderPdfPage(number){
   if(!pdfDocument)return;
   const page=await pdfDocument.getPage(number),viewport=page.getViewport({scale:Math.min(2.2,2200/page.getViewport({scale:1}).width)}),c=makeCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
   await page.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport}).promise;
   initialCanvas=copyCanvas(c);originalCanvas=copyCanvas(c);workingCanvas=copyCanvas(c);selection=null;
   contrast.value='100';$('#ocrContrastValue').textContent='۱۰۰٪';drawPreview();previewWrap.hidden=false;
   pageLabel.textContent=`صفحه ${number} از ${pdfDocument.numPages}`;prevPage.disabled=number<=1;nextPage.disabled=number>=pdfDocument.numPages;
   setImageControls(true);cropButton.disabled=true;
 }
 async function extractPdfText(page){
   try{const content=await page.getTextContent(),items=(content.items||[]).filter(x=>String(x.str||'').trim());if(items.length<4)return '';
     const rows=[];for(const item of items){const y=Number(item.transform?.[5])||0;let row=rows.find(r=>Math.abs(r.y-y)<4);if(!row){row={y,items:[]};rows.push(row);}row.items.push(item);}
     rows.sort((a,b)=>b.y-a.y);const raw=rows.map(row=>row.items.map(x=>cleanPersianText(x.str)).filter(Boolean).join(' ')).filter(Boolean).join('\n').trim();return window.AR_OCR_ASSISTANT?.repairTextSpacing?.(raw)||raw;
   }catch{return '';}
 }
 fileInput.addEventListener('change',async()=>{
   const file=fileInput.files?.[0];if(!file){setImageControls(false);return;}
   activeFile=file;pdfDocument=null;pageControls.hidden=true;pageLabel.textContent='';
   if(file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')){
     if(file.size>35*1024*1024){setStatus('حجم PDF باید کمتر از ۳۵ مگابایت باشد.');setImageControls(false);return;}
     try{setStatus('در حال بازکردن فایل PDF…');const api=await loadPdfJs();pdfDocument=await api.getDocument({data:await file.arrayBuffer(),useSystemFonts:true}).promise;if(pdfDocument.numPages>80){pdfDocument=null;throw new Error('برای جلوگیری از مصرف بیش از حد حافظه، هر بار حداکثر ۸۰ صفحه انتخاب کن.');}pdfPage=1;pageControls.hidden=false;await renderPdfPage(1);setStatus(`فایل PDF با ${pdfDocument.numPages} صفحه باز شد. با «خواندن متن فارسی» همهٔ صفحه‌ها به‌ترتیب پردازش می‌شوند.`);}catch(error){pdfDocument=null;pageControls.hidden=true;setImageControls(false);setStatus('فایل PDF باز نشد: '+String(error?.message||error));}
     return;
   }
   if(!/^image\/(png|jpeg|webp|bmp)$/.test(file.type)||file.size>20*1024*1024){setStatus('فقط تصویر PNG، JPG، WEBP یا BMP تا حجم ۲۰ مگابایت یا فایل PDF تا ۳۵ مگابایت پذیرفته می‌شود.');setImageControls(false);return;}
   const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const scale=Math.min(1,2400/Math.max(img.naturalWidth,img.naturalHeight));initialCanvas=makeCanvas(Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)));initialCanvas.getContext('2d').drawImage(img,0,0,initialCanvas.width,initialCanvas.height);originalCanvas=copyCanvas(initialCanvas);URL.revokeObjectURL(url);contrast.value='100';$('#ocrContrastValue').textContent='۱۰۰٪';applyContrast(100);previewWrap.hidden=false;setImageControls(true);pageControls.hidden=true;setStatus('تصویر آماده است. می‌توانی آن را برش بدهی، بچرخانی یا کنتراست را تغییر دهی.');};img.onerror=()=>{URL.revokeObjectURL(url);setStatus('تصویر قابل خواندن نیست.');setImageControls(false);};img.src=url;
 });
 prevPage.addEventListener('click',async()=>{if(pdfDocument&&pdfPage>1){pdfPage--;await renderPdfPage(pdfPage);}});
 nextPage.addEventListener('click',async()=>{if(pdfDocument&&pdfPage<pdfDocument.numPages){pdfPage++;await renderPdfPage(pdfPage);}});
 canvas.addEventListener('pointerdown',event=>{if(!workingCanvas)return;const r=canvas.getBoundingClientRect(),x=(event.clientX-r.left)*canvas.width/r.width,y=(event.clientY-r.top)*canvas.height/r.height;dragStart={x,y};selection={x,y,w:0,h:0};canvas.setPointerCapture(event.pointerId);drawPreview();});
 canvas.addEventListener('pointermove',event=>{if(!dragStart)return;const r=canvas.getBoundingClientRect(),x=(event.clientX-r.left)*canvas.width/r.width,y=(event.clientY-r.top)*canvas.height/r.height;selection={x:Math.min(dragStart.x,x),y:Math.min(dragStart.y,y),w:Math.abs(x-dragStart.x),h:Math.abs(y-dragStart.y)};drawPreview();});
 const finishCropDrag=()=>{dragStart=null;};canvas.addEventListener('pointerup',finishCropDrag);canvas.addEventListener('pointercancel',finishCropDrag);
 cropButton.addEventListener('click',()=>{if(!workingCanvas||!selection||selection.w<12||selection.h<12){setStatus('برای برش، یک ناحیهٔ بزرگ‌تر روی تصویر انتخاب کن.');return;}const c=makeCanvas(Math.round(selection.w),Math.round(selection.h));c.getContext('2d').drawImage(workingCanvas,selection.x,selection.y,selection.w,selection.h,0,0,c.width,c.height);workingCanvas=c;originalCanvas=copyCanvas(c);selection=null;drawPreview();setStatus('برش تصویر اعمال شد.');});
 rotateButton.addEventListener('click',()=>{if(!workingCanvas)return;const c=makeCanvas(workingCanvas.height,workingCanvas.width),g=c.getContext('2d');g.translate(c.width/2,c.height/2);g.rotate(Math.PI/2);g.drawImage(workingCanvas,-workingCanvas.width/2,-workingCanvas.height/2);workingCanvas=c;originalCanvas=copyCanvas(c);selection=null;contrast.value='100';$('#ocrContrastValue').textContent='۱۰۰٪';drawPreview();setStatus('تصویر ۹۰ درجه چرخانده شد.');});
 resetButton.addEventListener('click',()=>{if(!initialCanvas)return;originalCanvas=copyCanvas(initialCanvas);contrast.value='100';$('#ocrContrastValue').textContent='۱۰۰٪';applyContrast(100);setStatus('تصویر اصلی بازنشانی شد.');});
 contrast.addEventListener('input',()=>{const v=Number(contrast.value);$('#ocrContrastValue').textContent=v.toLocaleString('fa-IR')+'٪';applyContrast(v);});
 recognizeButton.addEventListener('click',async()=>{
   if(!workingCanvas&&!pdfDocument)return;recognizeButton.disabled=true;let output=[];
   const publishPartial=()=>{const partial=output.join('\n\n━━━━━━━━━━━━━━━━━━━━\n\n');$('#ocrRecognized').value=partial;$('#ocrRecognized').dispatchEvent(new Event('input',{bubbles:true}));};
   $('#ocrRecognized').value='';$('#ocrRecognized').dispatchEvent(new Event('input',{bubbles:true}));
   try{
     setStatus('در حال آماده‌سازی موتور فارسی…');const active=await getWorker();
     const first=pdfDocument?1:0,last=pdfDocument?pdfDocument.numPages:1;
     for(let pageNo=first;pageNo<=last;pageNo++){
       let pageCanvas=workingCanvas;
       if(pdfDocument){
         setStatus(`در حال خواندن متن PDF · صفحه ${pageNo} از ${last}…`);
         const page=await pdfDocument.getPage(pageNo),nativeText=await extractPdfText(page);
         if(nativeText.length>40){output.push(`【صفحه ${pageNo}】\n${nativeText}`);publishPartial();continue;}
         const viewport=page.getViewport({scale:Math.min(2.2,2200/page.getViewport({scale:1}).width)}),c=makeCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
         await page.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport}).promise;pageCanvas=c;
       }else setStatus('در حال تشخیص متن فارسی…');
       const result=await active.recognize(pageCanvas),pageText=formatRecognizedLines(result?.data);
       if(pageText){output.push(pdfDocument?`【صفحه ${pageNo}】\n${pageText}`:pageText);publishPartial();}
     }
     const finalText=output.join('\n\n━━━━━━━━━━━━━━━━━━━━\n\n');$('#ocrRecognized').value=finalText;$('#ocrRecognized').dispatchEvent(new Event('input',{bubbles:true}));
     if(finalText)setStatus(pdfDocument?`خواندن ${last} صفحه تمام شد. فاصلهٔ خطوط و جدایی پاراگراف‌ها تا حد امکان از مختصات متن حفظ شده‌اند؛ خروجی را بازبینی کن.`:'خواندن متن فارسی تمام شد. شکست خطوط و فاصلهٔ پاراگراف‌ها از مختصات خطوط بازسازی شده‌اند؛ خروجی را بازبینی کن.');
     else setStatus('متن قابل تشخیصی پیدا نشد؛ تصویر واضح‌تر یا برش دقیق‌تر را امتحان کن.');
   }catch(error){setStatus('OCR اجرا نشد: '+String(error?.message||error)+'؛ اتصال اینترنت و اجازهٔ بارگیری مدل فارسی را بررسی کن.');}
   finally{recognizeButton.disabled=!workingCanvas&&!pdfDocument;}
 });
 $('#ocrSendToMath').addEventListener('click',()=>{const value=$('#ocrRecognized').value.trim();if(!value){setStatus('ابتدا متن را تشخیص بده یا در کادر ویرایش وارد کن.');return;}$('#ocrSolverQuestion').value=value;const candidate=window.AR_OCR_ASSISTANT?.extractMathCandidate?.(value)||'';$('#ocrMathInput').value=candidate;$('#ocrMathInput').dispatchEvent(new Event('input',{bubbles:true}));$('#ocrSolverClassification').textContent='متن منتقل شد. برای تشخیص تیپ مسئله، «تشخیص نوع مسئله» را بزن؛ اگر عبارت ساده‌ای پیدا شده باشد، در کادر محاسبه هم قرار گرفته است.';document.querySelector('[data-view="ocrSolver"]')?.click();document.querySelector('#ocrSolverAnalyze')?.click();setStatus('متن به محیط مستقل حل سؤال منتقل شد؛ نوع مسئله و ورودی‌های احتمالی آماده شدند.');});
 clearButton.addEventListener('click',()=>{fileInput.value='';activeFile=null;pdfDocument=null;pdfPage=1;initialCanvas=originalCanvas=workingCanvas=null;selection=dragStart=null;canvas.width=1;canvas.height=1;previewWrap.hidden=true;pageControls.hidden=true;setImageControls(false);$('#ocrRecognized').value='';$('#ocrSolverQuestion').value='';$('#ocrMathInput').value='';$('#ocrSolution').textContent='پس از واردکردن عبارت ریاضی، پاسخ و مراحل حل اینجا نمایش داده می‌شوند.';$('#ocrSolverResult').textContent='پاسخ و مراحل حل اینجا نمایش داده می‌شود.';$('#ocrSolverSteps').replaceChildren();renderMathPreview('');setStatus('تصویر، فایل و متن پاک شدند.');});
 function renderMathPreview(raw){const box=$('#ocrMathPreview');box.replaceChildren();const value=String(raw||'');if(!value){box.textContent='پیش‌نمایش متغیر x با قلم ریاضی';return;}let plain='';const flush=()=>{if(plain){box.append(document.createTextNode(plain));plain='';}};const separators=' \t\n([{=+-*/×÷,;:)]}';for(let i=0;i<value.length;i++){const ch=value[i],isVariable=(ch==='x'||ch==='X')&&(i===0||separators.includes(value[i-1]))&&(i===value.length-1||separators.includes(value[i+1]));if(isVariable){flush();const span=document.createElement('span');span.className='math-variable';span.textContent=ch;box.append(span);}else plain+=ch;}flush();}
 $('#ocrMathInput').addEventListener('input',event=>renderMathPreview(event.target.value));
 function solveEditedMath(raw){const text=normalizeFaText(raw).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-').replace(/²/g,'^2').replace(/³/g,'^3').trim();if(!text)throw Error('عبارت خالی است.');if(!text.includes('=')){const value=calculateExpression(text);return `نتیجه: ${value}\n\nعبارت در موتور محاسباتی مرورگر ارزیابی شد.`;}const parts=text.split('=');if(parts.length!==2)throw Error('معادله باید دقیقاً یک علامت مساوی داشته باشد.');if(!/[xX]/.test(text)){const left=calculateExpression(parts[0]),right=calculateExpression(parts[1]),equal=Math.abs(left-right)<1e-10*Math.max(1,Math.abs(left),Math.abs(right));return `سمت چپ: ${left}\nسمت راست: ${right}\n\n${equal?'تساوی برقرار است.':'دو طرف برابر نیستند.'}`;}const f=x=>calculateExpression(parts[0].replace(/[xX]/g,`(${x})`))-calculateExpression(parts[1].replace(/[xX]/g,`(${x})`));const f0=f(0),f1=f(1),fm=f(-1),f2=f(2),A=(f1+fm)/2-f0,B=(f1-fm)/2,C=f0;if(Math.abs((4*A+2*B+C)-f2)>1e-7*Math.max(1,Math.abs(f2)))throw Error('این نسخه معادله‌های خطی و درجهٔ دوم عددی را حل می‌کند؛ این عبارت در این الگو قرار نمی‌گیرد.');if(Math.abs(A)<1e-10){if(Math.abs(B)<1e-10)throw Error(Math.abs(C)<1e-10?'دو طرف معادله همواره برابرند.':'این معادله جواب ندارد.');const x=-C/B;return `جواب: x = ${x}\n\nمراحل:\n۱. دو طرف را به یک طرف منتقل می‌کنیم.\n۲. ضریب x برابر ${B} و جملهٔ ثابت برابر ${C} است.\n۳. x = −(${C}) ÷ (${B}) = ${x}.`;}const D=B*B-4*A*C;if(D<0)return `معادله در اعداد حقیقی جواب ندارد.\nممیّز: ${D}`;const x1=(-B+Math.sqrt(D))/(2*A),x2=(-B-Math.sqrt(D))/(2*A);return `جواب‌ها: x₁ = ${x1} ، x₂ = ${x2}\n\nمراحل:\n۱. ضرایب: a=${A}، b=${B}، c=${C}.\n۲. ممیّز: Δ=b²−۴ac=${D}.\n۳. از فرمول درجهٔ دوم استفاده می‌کنیم.`;}
 $('#ocrSolveEdited').addEventListener('click',()=>{const expression=$('#ocrMathInput').value.trim();try{$('#ocrSolution').textContent=solveEditedMath(expression);}catch(error){$('#ocrSolution').textContent='حل نشد: '+error.message;}});
})();

let deferredInstallPrompt=null;const installButton=$('#installAppBtn');
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstallPrompt=event;installButton.hidden=false});
installButton?.addEventListener('click',async()=>{if(!deferredInstallPrompt){$('#ocrStatus').textContent='برای نصب دستی، از منوی مرورگر گزینهٔ Install app یا Add to Home Screen را انتخاب کن.';return}deferredInstallPrompt.prompt();const choice=await deferredInstallPrompt.userChoice;installButton.hidden=true;deferredInstallPrompt=null;});
window.addEventListener('appinstalled',()=>{installButton.hidden=true;deferredInstallPrompt=null});
if('serviceWorker' in navigator && location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));}
