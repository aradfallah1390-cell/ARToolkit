(()=>{
'use strict';
const $=s=>document.querySelector(s);
const question=$('#ocrSolverQuestion'),method=$('#ocrSolverMethod'),fields=$('#ocrSolverFields');
const classifyButton=$('#ocrSolverAnalyze'),solveButton=$('#ocrSolverSolve'),resultBox=$('#ocrSolverResult'),stepsBox=$('#ocrSolverSteps'),classification=$('#ocrSolverClassification');
if(!question||!method||!fields||!classifyButton||!solveButton)return;
const api=window.AR_TEACHER_SOLVER;
if(!api||!window.AR_TEACHER_MATERIALS){classification.textContent='موتور حل‌گر بارگیری نشده است؛ صفحه را تازه‌سازی کن.';return;}
const specs=api.specs,names=api.names;
const labels={square_sum:'مربع مجموع',square_difference:'مربع تفاضل',difference_squares:'تفاضل دو مربع',all:'همهٔ ۱۵ سؤال'};
const numberFields=new Set(['first','last','step','ratio','terms','start','end','a_num','a_den','b_num','b_den','n','limit','a','b','angle','c','vertex_angle','angle_a','x','y','coef1','x1','y1','z1','coef2','x2','y2','z2','coefficient','d','e','f']);
const rules=[
 {id:'sieve',re:/غربال|اعداد اول کوچک‌تر|اعداد اول کمتر/,why:'عبارت «غربال» یا جست‌وجوی اعداد اول'},
 {id:'divisor_report',re:/شمارنده|مقسوم.?علیه|تعداد مقسوم/,why:'شمارش شمارنده‌ها'},
 {id:'prime_report',re:/عدد.{0,8}(اول|مرکب)|اول.{0,10}(مرکب|تجزیه)|تجزیه.{0,12}عامل اول|عامل.?های اول/,why:'اول‌بودن یا تجزیه به عوامل اول'},
 {id:'gcd_lcm',re:/ب.?م.?م|ک.?م.?م|نسبت به هم اول/,why:'ب.م.م، ک.م.م یا نسبت به هم اول'},
 {id:'fraction_operation',re:/کسر.{0,18}(جمع|تفریق|ضرب|تقسیم)|(?:جمع|تفریق|ضرب|تقسیم).{0,18}کسر/,why:'عملیات روی کسرها'},
 {id:'compare_fractions',re:/مقایسه.{0,15}کسر|مرتب.?سازی.{0,15}کسر/,why:'مقایسه و مرتب‌سازی کسرها'},
 {id:'regular_polygon_from_angle',re:/زاویه.{0,20}(داخلی|خارجی).{0,25}(چندضلعی|ضلع)|چندضلعی.{0,25}زاویه.{0,15}(داخلی|خارجی)/,why:'تعداد ضلع از زاویهٔ داخلی یا خارجی'},
 {id:'quadrilateral',re:/چهارضلعی|مجموع.{0,12}زاویه.{0,12}(چهار|مجهول)/,why:'زاویهٔ مجهول چهارضلعی'},
 {id:'triangle_missing',re:/زاویه.{0,18}(مثلث|سوم مثلث)|مثلث.{0,18}زاویه.{0,12}مجهول/,why:'زاویهٔ سوم مثلث'},
 {id:'isosceles_triangle',re:/متساوی.?الساقین/,why:'مثلث متساوی‌الساقین'},
 {id:'rhombus_diagonals',re:/لوزی.{0,25}(قطر|زاویه)|قطر.{0,20}لوزی/,why:'قطرها و زاویه‌های لوزی'},
 {id:'parallel_angle',re:/خطوط? موازی|دو خط موازی|متناوب داخلی|متناظر|متقابل به رأس/,why:'زاویه‌های خطوط موازی'},
 {id:'polygon',re:/چندضلعی|قطرهای? یک چندضلعی/,why:'ویژگی‌های چندضلعی'},
 {id:'arithmetic_series',re:/دنباله.{0,20}(حسابی|اختلاف مشترک)|اختلاف مشترک/,why:'دنبالهٔ حسابی'},
 {id:'geometric_series',re:/دنباله.{0,20}(هندسی|قدرنسبت)|قدرنسبت/,why:'دنبالهٔ هندسی'},
 {id:'sum_of_squares',re:/مجموع.{0,15}مربع|جمع.{0,15}مربع/,why:'مجموع مربع‌ها'},
 {id:'alternating_series',re:/متناوب|یکی در میان/,why:'دنبالهٔ متناوب'},
 {id:'telescoping_sum',re:/تلسکوپی|۱\s*\/\s*\(?k\s*\(?k\s*\+\s*۱/,why:'مجموع تلسکوپی'},
 {id:'linear_equation',re:/معادله|مجهول.{0,8}x/,why:'معادلهٔ خطی'},
 {id:'simplify_algebra',re:/ساده.?کن|ساده.?سازی.{0,15}(عبارت|جبری)|عبارت جبری/,why:'ساده‌سازی عبارت جبری'},
 {id:'combine_polynomials',re:/چندجمله.?ای|جمع.{0,10}عبارت.{0,10}جبری|تفریق.{0,10}چندجمله/,why:'جمع یا تفریق چندجمله‌ای‌ها'},
 {id:'identity',re:/اتحاد|مربع مجموع|مربع تفاضل|تفاضل دو مربع/,why:'اتحادهای جبری'},
 {id:'factor_monomials',re:/عامل مشترک|تجزیه.{0,12}عامل/,why:'تجزیه با عامل مشترک'},
 {id:'vector_equation',re:/معادله.{0,10}بردار|بردار مجهول/,why:'معادلهٔ برداری'},
 {id:'vector',re:/بردار|ترکیب خطی/,why:'عملیات برداری'},
 {id:'coordinate_reflection',re:/قرینه.{0,15}(نقطه|مختصات)|بازتاب.{0,15}مختصات/,why:'قرینهٔ نقطه در مختصات'},
 {id:'coordinate_quadrant',re:/ناحیه.{0,15}مختصات|ربع.{0,15}مختصات/,why:'تشخیص ناحیهٔ مختصات'}
];
const normalizeDigits=s=>String(s||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[−–]/g,'-').replace(/[٫،]/g,'.');
function classify(text){
 const value=String(text||'').replace(/\s+/g,' ');
 if(/تمرینات تکمیلی/.test(value)&&/(عددهای اول|اعداد اول|شمارنده|غربال)/.test(value))return {id:'chapter2_prime_reasoning',why:'تشخیص مجموعهٔ تمرین‌های استدلالی فصل دوم'};
 for(const rule of rules)if(rule.re.test(value))return rule;
 return null;
}
function extractNumbers(text){
 const cleaned=normalizeDigits(text).replace(/(?:سؤال|تمرین|شماره|صفحه|فصل)\s*\d+/g,' ');
 return Array.from(cleaned.matchAll(/-?\d+(?:\.\d+)?/g),m=>m[0]).slice(0,12);
}
function extractFractions(text){
 const normalized=normalizeDigits(text).replace(/[⁄]/g,'/');
 return Array.from(normalized.matchAll(/(-?\d+)\s*\/\s*(-?\d+)/g),m=>m[1]+'/'+m[2]);
}
function renderFields(){
 const spec=specs[method.value];fields.replaceChildren();
 if(!spec)return;
 spec.fields.forEach(([id,label,placeholder,kind,options])=>{
  const wrap=document.createElement('label');wrap.className='field';wrap.textContent=label;
  let input;
  if(kind==='select'){
   input=document.createElement('select');
   options.forEach(value=>input.add(new Option(labels[value]||value,value)));
   input.value=placeholder;
  }else{
   input=document.createElement('input');input.type='text';input.placeholder=placeholder||'مقدار را وارد کن';input.value='';input.inputMode=numberFields.has(id)?'decimal':'text';input.dir='ltr';
  }
  input.dataset.field=id;input.id='ocrsf_'+id;wrap.append(input);fields.append(wrap);
 });
}
function setField(id,value){
 const el=fields.querySelector('[data-field="'+id+'"]');
 if(el&&value!==undefined&&value!==null&&String(value)!=='')el.value=String(value);
}
function fillSuggestedValues(id,text){
 const nums=extractNumbers(text),fractions=extractFractions(text);
 const first=()=>nums[0],n=(i)=>nums[i];
 if(id==='chapter2_prime_reasoning')setField('question','all');
 else if(id==='prime_report'||id==='divisor_report'||id==='sieve'||id==='polygon')setField(id==='sieve'?'limit':id==='polygon'?'n':'n',first());
 else if(id==='gcd_lcm'){setField('a',n(0));setField('b',n(1));}
 else if(id==='triangle_missing'){setField('a',n(0));setField('b',n(1));}
 else if(id==='quadrilateral'){setField('a',n(0));setField('b',n(1));setField('c',n(2));}
 else if(id==='isosceles_triangle')setField('vertex_angle',first());
 else if(id==='rhombus_diagonals')setField('angle_a',first());
 else if(id==='regular_polygon_from_angle'){setField('angle',first());setField('kind',/داخلی/.test(text)?'داخلی':'خارجی');}
 else if(id==='parallel_angle')setField('angle',first());
 else if(id==='coordinate_reflection'||id==='coordinate_quadrant'){setField('x',n(0));setField('y',n(1));}
 else if(id==='fraction_operation'&&fractions.length>=2){
  const [a,b]=fractions;const [an,ad]=a.split('/'),[bn,bd]=b.split('/');
  setField('a_num',an);setField('a_den',ad);setField('b_num',bn);setField('b_den',bd);
  const op=text.match(/[+−\-×÷]/);if(op)setField('operation',op[0]==='-'?'−':op[0]);
 }else if(id==='compare_fractions'&&fractions.length>=2)setField('fractions',fractions.join('; '));
 else if(id==='simplify_algebra'){
  const candidate=window.AR_OCR_ASSISTANT?.extractMathCandidate?.(text)||'';
  setField('expression',candidate);
 }else if(id==='arithmetic_series'){setField('first',n(0));setField('last',n(1));setField('step',n(2));}
 else if(id==='geometric_series'){setField('first',n(0));setField('ratio',n(1));setField('terms',n(2));}
 else if(id==='sum_of_squares'){setField('start',n(0));setField('end',n(1));}
 else if(id==='alternating_series'){setField('first',n(0));setField('step',n(1));setField('terms',n(2));}
 else if(id==='telescoping_sum'){setField('start',n(0));setField('end',n(1));}
}
function analyze(){
 const text=question.value.trim();
 if(!text){classification.textContent='متن سؤال خالی است.';return;}
 const rule=classify(text);
 if(!rule){method.value='';fields.replaceChildren();classification.textContent='نوع سؤال از روی واژه‌های موجود با اطمینان کافی تشخیص داده نشد. از فهرست نوع حل‌گر، روش مناسب را دستی انتخاب کن.';return;}
 method.value=rule.id;renderFields();fillSuggestedValues(rule.id,text);
 classification.textContent='نوع احتمالی: '+(names[rule.id]||rule.id)+' · دلیل تشخیص: '+rule.why+'. اعداد استخراج‌شده پیشنهادی‌اند؛ قبل از حل، آن‌ها را با متن اصلی سؤال تطبیق بده.';
}
function readValues(){
 const values={};
 fields.querySelectorAll('[data-field]').forEach(el=>{
  const id=el.dataset.field,value=String(el.value||'').trim();
  if(!value)throw new Error('ورودی «'+id+'» خالی است.');
  if(numberFields.has(id)){
   const number=Number(normalizeDigits(value));
   if(!Number.isFinite(number))throw new Error('ورودی «'+id+'» باید عدد معتبر باشد.');
   values[id]=number;
  }else values[id]=value;
 });
 return values;
}
function solve(){
 try{
  if(!method.value)throw new Error('ابتدا نوع مسئله را تشخیص بده یا از فهرست انتخاب کن.');
  const values=readValues();
  if(method.value==='prime_report'){
   const detected=extractNumbers(question.value);
   if(detected.length>1){
    const reports=detected.slice(0,8).map(raw=>api.solve('prime_report',{n:Number(raw)}));
    resultBox.textContent='نتیجهٔ بررسی '+reports.length+' عدد: '+reports.map((item,index)=>detected[index]+' ← '+item.answer).join('؛ ');
    stepsBox.replaceChildren();
    reports.forEach((item,index)=>item.steps.forEach(step=>{const li=document.createElement('li');li.textContent='عدد '+detected[index]+': '+step;stepsBox.append(li);}));
    return;
   }
  }
  const output=api.solve(method.value,values);
  resultBox.textContent='پاسخ: '+output.answer;
  stepsBox.replaceChildren();
  (output.steps||[]).forEach(step=>{const li=document.createElement('li');li.textContent=step;stepsBox.append(li);});
  classification.textContent+=' نتیجه بر اساس داده‌های فعلی محاسبه شد؛ داده‌ها را با صورت سؤال مقایسه کن.';
 }catch(error){resultBox.textContent='حل انجام نشد: '+(error&&error.message?error.message:'ورودی نامعتبر است.');stepsBox.replaceChildren();}
}
method.add(new Option('ابتدا نوع مسئله را انتخاب کن',''));
Object.keys(specs).forEach(id=>method.add(new Option(names[id]||id,id)));
method.addEventListener('change',renderFields);
classifyButton.addEventListener('click',analyze);
solveButton.addEventListener('click',solve);
$('#ocrSolverClear')?.addEventListener('click',()=>{question.value='';method.value='';fields.replaceChildren();resultBox.textContent='پاسخ و مراحل حل اینجا نمایش داده می‌شود.';stepsBox.replaceChildren();classification.textContent='متن سؤال پاک شد.';});
$('#ocrSolverBackToOCR')?.addEventListener('click',()=>document.querySelector('[data-view="questionOCR"]')?.click());
$('#ocrSolverOpenTeacher')?.addEventListener('click',()=>{
 const detected=classify(question.value),target=detected|| (method.value?{id:method.value}:null);
 if(target){
  const teacherMethod=$('#tmMethod');
  if(teacherMethod){teacherMethod.value=target.id;teacherMethod.dispatchEvent(new Event('change',{bubbles:true}));}
  fields.querySelectorAll('[data-field]').forEach(el=>{const dest=$('#tmf_'+el.dataset.field);if(dest)dest.value=el.value;});
 }
 document.querySelector('[data-view="teacherLab"]')?.click();
});
window.AR_OCR_SOLVER={classify,analyze,solve};
})();