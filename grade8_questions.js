(() => {
  const curriculum = window.AR_GRADE8_CURRICULUM;
  if (!curriculum) throw new Error('بانک سرفصل‌های ریاضی هشتم بارگذاری نشده است.');
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = values => values[rand(0, values.length - 1)];
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const frac = (a, b) => { const g = gcd(a, b); a /= g; b /= g; return b === 1 ? String(a) : `${a}/${b}`; };
  const prime = n => { if (n < 2) return false; for (let d=2; d*d<=n; d++) if(n%d===0)return false; return true; };
  const factorize = n => { const f=[]; for(let d=2;d*d<=n;d++)while(n%d===0){f.push(d);n/=d;} if(n>1)f.push(n); return f; };
  const lessonById = Object.fromEntries(curriculum.lessons.map(x => [x.id, x]));
  const classify = (question, level) => {
    const kind = /ربات|بازی|پارک|دمای|امتیاز|کیسه|نقشه|دوچرخه/.test(question) ? 'سناریومحور و خلاقانه'
      : /اگر|چند حالت|مسیر|انتخاب|فاصله|شعاع/.test(question) ? 'کاربردی'
      : /دلیل|چرا|آیا|تشخیص|وضعیت|معیار/.test(question) ? 'مفهومی و استدلالی'
      : /طراحی|بساز|راه‌های|روش‌های/.test(question) ? 'خلاقانه' : 'محاسباتی';
    return ['متوسط','تکمیلی'].includes(level) && kind === 'محاسباتی' ? 'چالشی و چندمرحله‌ای' : kind;
  };

  function generate(lessonId, level='متوسط', source='وزارتی') {
    const item = lessonById[lessonId];
    if (!item) throw new Error('درس انتخاب‌شده پیدا نشد.');
    const advanced = level === 'تکمیلی' || source === 'تکمیلی';
    let question='', answer='', steps=[];
    switch (lessonId) {
      case 'g8-integers': {
        const a=rand(-60,60), b=rand(-60,60), c=rand(-30,30);
        question=advanced?(Math.random()<.5?`دمای ایستگاه ${a} درجه است و تغییرهای پیاپی آن با عبارت ${a} − (${b} + ${c}) نمایش داده می‌شوند. دمای نهایی را پیدا کن.`:`حاصل ${a} − (${b} + ${c}) را حساب کن.`):`حاصل ${a} + (${b}) را حساب کن.`;
        answer=String(advanced?a-(b+c):a+b);
        steps=advanced?[`ابتدا پرانتز: ${b}+(${c})=${b+c}.`,`سپس ${a}−${b+c}=${answer}.`]:['قانون جمع عددهای صحیح را با توجه به علامت‌ها اجرا می‌کنیم.',`حاصل ${answer} است.`]; break;
      }
      case 'g8-rational-intro': {
        const v=Array.from({length:advanced?4:3},()=>({a:rand(-12,12),b:rand(2,12)}));
        const val=x=>x.a/x.b;
        const ordered=[...v].sort((a,b)=>val(a)-val(b));
        question='عددهای زیر را از کوچک به بزرگ مرتب کن: '+v.map(x=>`${x.a}/${x.b}`).join(' ، ');
        answer=ordered.map(x=>frac(x.a,x.b)).join(' < ');
        steps=['کسرها را با مخرج مشترک یا مقدار اعشاری مقایسه می‌کنیم.',`ترتیب درست: ${answer}.`]; break;
      }
      case 'g8-rational-add-sub': {
        const a=rand(-8,12),b=rand(2,10),c=rand(-8,12),d=rand(2,10), subtract=advanced;
        const n=subtract?a*d-c*b:a*d+c*b, den=b*d;
        question=`حاصل ${a}/${b} ${subtract?'−':'+'} (${c}/${d}) را ساده کن.`;
        answer=frac(n,den); steps=[`مخرج مشترک ${den} است.`,`صورت‌ها را ${subtract?'تفریق':'جمع'} و کسر را ساده می‌کنیم: ${answer}.`]; break;
      }
      case 'g8-rational-mul-div': {
        const a=rand(1,9),b=rand(2,10),c=rand(1,9),d=rand(2,10), div=advanced||Math.random()<.5;
        question=`حاصل ${a}/${b} ${div?'÷':'×'} ${c}/${d} را ساده کن.`;
        answer=div?frac(a*d,b*c):frac(a*c,b*d);
        steps=div?['تقسیم را به ضرب در معکوس کسر دوم تبدیل می‌کنیم.',`حاصل ساده‌شده: ${answer}.`]:['صورت‌ها و مخرج‌ها را جداگانه ضرب می‌کنیم.',`حاصل ساده‌شده: ${answer}.`]; break;
      }
      case 'g8-prime-review': {
        const n=rand(2,150); question=`عدد ${n} اول است یا مرکب؟`;
        answer=prime(n)?'اول':'مرکب'; const fs=factorize(n);
        steps=[`تجزیهٔ عدد: ${fs.join(' × ')}.`,prime(n)?'فقط دو شمارندهٔ مثبت دارد.':'بیش از دو شمارندهٔ مثبت دارد.']; break;
      }
      case 'g8-prime-determine': {
        const fs=Array.from({length:advanced?4:3},()=>pick([2,3,5,7,11,13])); const n=fs.reduce((a,b)=>a*b,1), f=factorize(n);
        question=`عدد ${n} را به عامل‌های اول تجزیه کن.`; answer=f.join(' × '); steps=['عدد را پی‌درپی بر کوچک‌ترین عامل اولِ مقسوم‌علیه تقسیم می‌کنیم.',`${n} = ${answer}.`]; break;
      }
      case 'g8-polygons-symmetry': {
        const n=rand(3,advanced?20:14); question=advanced?`یک چندضلعی منتظم ${n} ضلعی چند محور تقارن و چند دوران غیرکامل دارد؟`:`یک چندضلعی منتظم ${n} ضلعی چند محور تقارن دارد؟`;
        answer=advanced?`محور تقارن: ${n}؛ دوران غیرکامل: ${n-1}`:String(n);
        steps=[`تعداد محورهای تقارن چندضلعی منتظم با تعداد ضلع‌ها برابر است: ${n}.`,...(advanced?[`تعداد دوران‌های غیرصفر که شکل را بر خودش منطبق می‌کند ${n-1} است.`]:[])]; break;
      }
      case 'g8-parallel-perpendicular': {
        const a=pick(Array.from({length:150},(_,i)=>i+15).filter(x=>x!==90)), same=Math.random()<.5;
        question=`دو خط موازی با یک خط مورب قطع شده‌اند. زاویهٔ ${same?'داخلی هم‌جهت':'متناوب داخلی'} با زاویهٔ ${a} درجه چند درجه است؟`;
        answer=`${same?180-a:a} درجه`; steps=['زاویه‌های متناوب داخلی برابرند.','زاویه‌های داخلی هم‌جهت مکمل‌اند و مجموعشان ۱۸۰ درجه است.',`پاسخ: ${answer}.`]; break;
      }
      case 'g8-quadrilaterals': {
        const a=rand(70,100),b=rand(70,100),c=rand(70,100); question=`سه زاویهٔ یک چهارضلعی ${a}، ${b} و ${c} درجه‌اند. زاویهٔ چهارم را پیدا کن.`;
        answer=`${360-a-b-c} درجه`; steps=['مجموع زاویه‌های داخلی چهارضلعی ۳۶۰ درجه است.',`۳۶۰−(${a}+${b}+${c})=${360-a-b-c}.`]; break;
      }
      case 'g8-interior-angles': {
        const n=advanced?5:rand(5,10), total=(n-2)*180;
        if(advanced){let known=Array.from({length:4},()=>rand(90,130)),sum=known.reduce((a,b)=>a+b,0),missing=total-sum;while(missing<=0||missing>=180){known=Array.from({length:4},()=>rand(90,130));sum=known.reduce((a,b)=>a+b,0);missing=total-sum;}question=`مجموع زاویه‌های داخلی یک پنج‌ضلعی ۵۴۰ درجه است. اگر چهار زاویه ${known.join('، ')} درجه باشند، زاویهٔ پنجم را پیدا کن.`;answer=`${missing} درجه`;steps=['مجموع زاویه‌های داخلی پنج‌ضلعی ۵۴۰ درجه است.',`مجموع زاویه‌های معلوم ${sum} درجه است.`,`زاویهٔ مجهول: ۵۴۰−${sum}=${missing} درجه.`];}
        else{question=`مجموع زاویه‌های داخلی یک چندضلعی ${n} ضلعی چند درجه است؟`;answer=`${total} درجه`;steps=['فرمول: (n−۲)×۱۸۰.',`(${n}−۲)×۱۸۰=${total} درجه.`];} break;
      }
      case 'g8-exterior-angles': {
        const n=pick([3,4,5,6,8,9,10,12,15,18]); question=`هر زاویهٔ خارجی یک چندضلعی منتظم ${n} ضلعی چند درجه است؟`;
        answer=`${360/n} درجه`; steps=['مجموع زاویه‌های خارجی هر چندضلعی ۳۶۰ درجه است.',`۳۶۰÷${n}=${360/n} درجه.`]; break;
      }
      case 'g8-algebra-simplify': {
        const a=rand(-8,10),b=rand(-8,10),c=rand(-12,12),d=rand(-12,12); question=`عبارت ${a}x + (${b}x) + ${c} + (${d}) را ساده کن.`;
        answer=`${a+b}x ${c+d<0?'−':'+'} ${Math.abs(c+d)}`; steps=[`ضریب x: ${a}+(${b})=${a+b}.`,`عدد ثابت: ${c}+(${d})=${c+d}.`,`عبارت ساده: ${answer}.`]; break;
      }
      case 'g8-algebra-substitute': {
        const a=rand(-6,8),b=rand(-12,12),x=rand(-5,6); question=`مقدار ${a}x + (${b}) را به‌ازای x=${x} پیدا کن.`;
        answer=String(a*x+b); steps=[`به‌جای x عدد ${x} قرار می‌دهیم.`,`حاصل ${a}×${x}+(${b})=${answer} است.`]; break;
      }
      case 'g8-algebra-factor': {
        const k=rand(2,9),a=rand(2,9),b=rand(1,9); question=`عبارت ${k*a}x + ${k*b} را تجزیه کن.`;
        answer=`${k}(${a}x + ${b})`; steps=[`عامل مشترک ${k} است.`,`پس عبارت برابر ${answer} است.`]; break;
      }
      case 'g8-equations': {
        const x=rand(-8,12),a=rand(2,7),b=rand(-12,12),rhs=a*x+b; question=`معادلهٔ ${a}x + (${b}) = ${rhs} را حل کن.`;
        answer=`x = ${x}`; steps=[`از دو طرف ${b} را کم می‌کنیم: ${a}x=${rhs-b}.`,`بر ${a} تقسیم می‌کنیم: x=${x}.`]; break;
      }
      case 'g8-vector-add': {
        const a=rand(-8,8),b=rand(-8,8),c=rand(-8,8),d=rand(-8,8); question=advanced&&Math.random()<.5?`یک ربات روی صفحهٔ مختصات ابتدا جابه‌جایی (${a}،${b}) و سپس (${c}،${d}) را انجام می‌دهد. بردار جابه‌جایی نهایی را بیاب.`:`بردارهای (${a}،${b}) و (${c}،${d}) را جمع کن.`;
        answer=`(${a+c}، ${b+d})`; steps=[`مؤلفهٔ افقی: ${a}+(${c})=${a+c}.`,`مؤلفهٔ عمودی: ${b}+(${d})=${b+d}.`]; break;
      }
      case 'g8-vector-scale': {
        const k=rand(-5,6),a=rand(-8,8),b=rand(-8,8); question=`حاصل ضرب عدد ${k} در بردار (${a}،${b}) را پیدا کن.`;
        answer=`(${k*a}، ${k*b})`; steps=[`هر مؤلفه را در ${k} ضرب می‌کنیم.`,`بردار جدید ${answer} است.`]; break;
      }
      case 'g8-unit-vectors': {
        const a=rand(-9,9),b=rand(-9,9); question=`بردار (${a}،${b}) را برحسب بردارهای واحد i و j بنویس.`;
        answer=`${a}i ${b<0?'−':'+'} ${Math.abs(b)}j`; steps=['مؤلفهٔ اول ضریب i و مؤلفهٔ دوم ضریب j است.',`پس بردار برابر ${answer} است.`]; break;
      }
      case 'g8-pythagoras': {
        const t=pick([[3,4,5],[5,12,13],[6,8,10],[8,15,17],[7,24,25],[9,12,15],[9,40,41],[12,35,37],[20,21,29]]),s=rand(1,3),a=t[0]*s,b=t[1]*s,c=t[2]*s; question=advanced&&Math.random()<.5?`در پارکی دو مسیر عمود برهم به طول ${a} و ${b} متر ساخته شده‌اند. طول مسیر مورب بین دو انتها چقدر است؟`:`در یک مثلث قائم‌الزاویه، دو ضلع قائم ${a} و ${b} هستند. وتر را پیدا کن.`;
        answer=String(c); steps=[`وتر²=${a}²+${b}²=${c*c}.`,`وتر=√${c*c}=${c}.`]; break;
      }
      case 'g8-congruent-shapes': {
        const a=rand(6,12),b=rand(6,12),low=Math.abs(a-b)+2,high=Math.min(12,a+b-4),c=rand(low,high),ok=Math.random()<.5; question=`سه ضلع متناظر دو مثلث (${a}،${b}،${c}) و (${a}،${b}،${ok?c:c+2}) هستند. آیا با معیار ض‌ض‌ض هم‌نهشت‌اند?`;
        answer=ok?'بله':'خیر'; steps=['در معیار ض‌ض‌ض، هر سه ضلع متناظر باید برابر باشند.',ok?'هر سه جفت برابرند.':'یک ضلع متناظر برابر نیست.']; break;
      }
      case 'g8-congruent-triangles': {
        const type=pick(['ض‌ض‌ض','ض‌ز‌ض','ز‌ض‌ز']),a=rand(4,12),b=rand(5,14),ang=pick([35,45,55,65,75]);
        question=`دو مثلث داده‌های متناظر ${type==='ض‌ض‌ض'?`سه ضلع ${a}، ${b} و ${a+b-2}`:type==='ض‌ز‌ض'?`دو ضلع ${a} و ${b} و زاویهٔ بین آن‌ها ${ang} درجه`:`دو زاویهٔ ${ang} و ${90-ang} درجه و ضلع بین آن‌ها ${a}`} را برابر دارند. معیار هم‌نهشتی چیست؟`;
        answer=type; steps=['سه معیار مورد استفاده: ض‌ض‌ض، ض‌ز‌ض و ز‌ض‌ز.',`معیار متناسب با داده‌ها ${type} است.`]; break;
      }
      case 'g8-right-congruence': {
        const h=rand(12,25),leg=rand(5,h-2),which=Math.random()<.5; question=which?`دو مثلث قائم‌الزاویه وترهای برابر ${h} و یک ضلع قائم متناظر برابر ${leg} دارند. معیار هم‌نهشتی چیست؟`:`دو مثلث قائم‌الزاویه وتر برابر ${h} و زاویهٔ تند متناظر برابر ۴۰ درجه دارند. معیار هم‌نهشتی چیست؟`;
        answer=which?'وتر و یک ضلع':'وتر و یک زاویهٔ تند'; steps=['هر دو مثلث قائم‌الزاویه‌اند.',`معیار مناسب: ${answer}.`]; break;
      }
      case 'g8-powers': {
        const a=rand(2,9),m=rand(2,6),n=rand(2,5); question=`حاصل ${a}^${m} × ${a}^${n} را به‌صورت یک توان بنویس.`;
        answer=`${a}^${m+n} = ${a**(m+n)}`; steps=['در ضرب توان‌های هم‌پایه، توان‌ها جمع می‌شوند.',`${a}^${m}×${a}^${n}=${answer}.`]; break;
      }
      case 'g8-divide-powers': {
        const a=rand(2,9),m=rand(5,10),n=rand(1,4); question=`حاصل ${a}^${m} ÷ ${a}^${n} را به‌صورت یک توان بنویس.`;
        answer=`${a}^${m-n} = ${a**(m-n)}`; steps=['در تقسیم توان‌های هم‌پایه، توان مخرج را از توان صورت کم می‌کنیم.',`${a}^${m}÷${a}^${n}=${answer}.`]; break;
      }
      case 'g8-root-approx': {
        const a=rand(4,15),n=a*a+rand(1,2*a),v=Math.sqrt(n); question=`√${n} را بین دو عدد صحیح متوالی محصور کن و تا دو رقم اعشار تقریب بزن.`;
        answer=`${Math.floor(v)} < √${n} < ${Math.ceil(v)}؛ تقریب ≈ ${v.toFixed(2)}`; steps=[`${a}²=${a*a} و ${(a+1)}²=${(a+1)**2}.`,`پس ریشه بین ${a} و ${a+1} است؛ تقریب ${v.toFixed(2)}.`]; break;
      }
      case 'g8-radical-line': {
        const a=rand(2,15); let b=rand(2,15), n=a*a+b*b; while(Number.isInteger(Math.sqrt(n))){b++; n=a*a+b*b;}
        const v=Math.sqrt(n); question=`با ضلع‌های قائم ${a} و ${b} طول وتر را به‌شکل رادیکالی بنویس و بازهٔ آن را مشخص کن.`;
        answer=`√${n}؛ ${Math.floor(v)} < √${n} < ${Math.ceil(v)}`; steps=[`طبق فیثاغورس، طول وتر √(${a}²+${b}²)=√${n} است.`,`ریشه بین ${Math.floor(v)} و ${Math.ceil(v)} قرار می‌گیرد.`]; break;
      }
      case 'g8-radical-ops': {
        const a=rand(2,30),b=rand(2,30),n=a*b; question=`حاصل √${a} × √${b} را به‌صورت یک رادیکال بنویس.`;
        answer=`√${n}`; steps=['عددهای زیر رادیکال را در هم ضرب می‌کنیم.',`√${a}×√${b}=√${n}.`]; break;
      }
      case 'g8-data-groups': {
        const values=[]; while(values.length<4){const candidate=rand(1,9);if(!values.includes(candidate))values.push(candidate);} values.sort((a,b)=>a-b); const freq=values.map(()=>rand(1,6)),i=rand(0,3); question=`جدول فراوانی: ${values.map((v,j)=>`${v} با فراوانی ${freq[j]}`).join('؛ ')}. فراوانی مقدار ${values[i]} و تعداد کل داده‌ها را بنویس.`;
        answer=`فراوانی ${values[i]}: ${freq[i]}؛ کل: ${freq.reduce((a,b)=>a+b,0)}`; steps=[`فراوانی مقدار ${values[i]} برابر ${freq[i]} است.`,`تعداد کل برابر مجموع فراوانی‌ها: ${freq.join('+')}=${freq.reduce((a,b)=>a+b,0)}.`]; break;
      }
      case 'g8-mean': {
        const v=Array.from({length:5},()=>rand(4,25)); question=`میانگین داده‌های ${v.join('، ')} را حساب کن.`;
        answer=frac(v.reduce((a,b)=>a+b,0),v.length); steps=[`مجموع داده‌ها ${v.reduce((a,b)=>a+b,0)} است.`,`تعداد داده‌ها ${v.length} است.`,`میانگین = ${answer}.`]; break;
      }
      case 'g8-probability': {
        const n=rand(8,30),f=rand(1,n-1),good=advanced?n-f:f; question=advanced&&Math.random()<.5?`در کیسه‌ای ${n} مهره وجود دارد که ${f} مهره آبی‌اند. احتمال بیرون نیامدن مهرهٔ آبی را ساده کن.`:`از ${n} حالت هم‌شانس، ${f} حالت مطلوب است. ${advanced?'احتمال رخ‌ندادن رویداد':'احتمال رویداد'} را ساده کن.`;
        answer=frac(good,n); steps=[`تعداد حالت‌های موردنظر ${good} از ${n} حالت است.`,`احتمال = ${good}/${n} = ${answer}.`]; break;
      }
      case 'g8-counting': {
        const a=rand(3,8),b=rand(2,6),c=advanced?rand(2,5):1; question=advanced?`از ${a} مسیر، ${b} گزینه و ${c} رنگ مستقل چند انتخاب می‌توان ساخت؟`:`با ${a} مسیر و ${b} وسیله چند انتخاب متفاوت می‌توان ساخت؟`;
        answer=String(a*b*c); steps=['طبق اصل ضرب، تعداد حالت‌های مستقل را در هم ضرب می‌کنیم.',`${a}×${b}${advanced?'×'+c:''}=${answer}.`]; break;
      }
      case 'g8-circle-line': {
        const r=rand(3,12),pos=pick(['داخل','مماس','خارج']),d=pos==='داخل'?r-1:pos==='مماس'?r:r+2; question=`شعاع دایره ${r} و فاصلهٔ عمودی مرکز تا خط ${d} است. خط چه وضعیتی دارد؟`;
        answer=pos==='داخل'?'قاطع':pos==='مماس'?'مماس':'خارج از دایره'; steps=[`فاصلهٔ مرکز تا خط ${d} و شعاع ${r} است.`,`اگر فاصله کمتر از شعاع باشد قاطع، برابر باشد مماس و بیشتر باشد خارج از دایره است.`,`نتیجه: ${answer}.`]; break;
      }
      case 'g8-central-angle': {
        const n=pick([3,4,5,6,8,9,10,12]); question=`کمانی که ${1}/${n} محیط دایره است، زاویهٔ مرکزی چند درجه دارد?`;
        answer=`${360/n} درجه`; steps=['زاویهٔ مرکزی متناسب با سهم کمان از دایرهٔ کامل است.',`۳۶۰÷${n}=${360/n} درجه.`]; break;
      }
      case 'g8-inscribed-angle': {
        const a=rand(20,160); question=`اگر زاویهٔ مرکزی روبه‌روی یک کمان ${a} درجه باشد، زاویهٔ محاطی روبه‌روی همان کمان چند درجه است؟`;
        answer=`${a/2} درجه`; steps=['زاویهٔ محاطی روبه‌روی یک کمان نصف زاویهٔ مرکزی همان کمان است.',`${a}÷۲=${a/2} درجه.`]; break;
      }
      default: throw new Error('برای این درس مولد سؤال وجود ندارد.');
    }
    return { ...item, level, source, source_title: source === 'وزارتی' ? 'تمرین تألیفی هم‌راستا با کتاب رسمی ریاضی هشتم' : 'تمرین تکمیلی تألیفی هم‌راستا با ریاضی هشتم', question, answer, steps, skills: [...(item.skills || [])], question_type: classify(question, level), format: 'تشریحی', originality: 'تألیفی؛ بدون بازنشر متن منبع' };
  }

  function generateExam({source='ترکیبی', chapter='همه', lesson='همه', level='همه', count=10, questionType='همه'}={}) {
    if (!Number.isInteger(count) || count < 1 || count > 500) throw new Error('تعداد سؤال باید عدد صحیحی بین ۱ تا ۵۰۰ باشد.');
    if (!['وزارتی','تکمیلی','ترکیبی'].includes(source)) throw new Error('منبع سؤال معتبر نیست.');
    const validTypes=['همه','محاسباتی','کاربردی','مفهومی و استدلالی','چالشی و چندمرحله‌ای','سناریومحور و خلاقانه'];
    if(!validTypes.includes(questionType)) throw new Error('دستهٔ سؤال معتبر نیست.');
    const eligible=curriculum.lessons.filter(x=>(chapter==='همه'||x.chapter_id===chapter)&&(lesson==='همه'||x.id===lesson));
    if(!eligible.length) throw new Error('برای فیلتر انتخاب‌شده درسی پیدا نشد.');
    const items=[]; let attempts=0; const maxAttempts=Math.max(1000,count*100);
    while(items.length<count && attempts<maxAttempts){
      attempts++;
      const item=pick(eligible);
      let qlevel=source==='تکمیلی'?'تکمیلی':level==='همه'?pick(['پایه','متوسط','تکمیلی']):level;
      if(source==='وزارتی'&&qlevel==='تکمیلی')qlevel=pick(['پایه','متوسط']);
      const qsource=qlevel==='تکمیلی'||source==='تکمیلی'?'تکمیلی':'وزارتی';
      const generated=generate(item.id,qlevel,qsource);
      if(questionType==='همه'||generated.question_type===questionType)items.push(generated);
    }
    if(items.length<count)throw new Error('برای این ترکیب فیلتر، سؤال کافی تولید نشد؛ دستهٔ سؤال یا تعداد را تغییر بده.');
    return items;
  }
  window.AR_GRADE8_QUESTIONS={generate,generateExam};
})();
