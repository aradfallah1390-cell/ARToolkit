(() => {
  const gcd = (a,b) => { a=Math.abs(a); b=Math.abs(b); while(b) [a,b]=[b,a%b]; return a; };
  const frac = (n,d=1) => { if(d===0) throw Error('مخرج کسر نمی‌تواند صفر باشد.'); const g=gcd(n,d)*(d<0?-1:1); n/=g; d/=g; return d===1?String(n):`${n}/${d}`; };
  const integer = (v,name,min=-1e12,max=1e12) => { const n=Number(v); if(!Number.isSafeInteger(n)||n<min||n>max) throw Error(`${name} باید عدد صحیح معتبر باشد.`); return n; };
  const result = (answer, steps, extra={}) => ({answer:String(answer),steps,...extra});
  const isPrime = n => { if(n<2)return false; for(let d=2;d*d<=n;d++)if(n%d===0)return false; return true; };
  function factorize(n){const factors=[];let d=2,rest=n;while(d*d<=rest){if(rest%d===0){let e=0;while(rest%d===0){rest/=d;e++;}factors.push([d,e]);}d=d===2?3:d+2;}if(rest>1)factors.push([rest,1]);return factors;}
  function simplifyPolynomial(source){
    let text=String(source||'').trim().replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/²/g,'^2').replace(/³/g,'^3').replace(/\s+/g,'');
    if(!text||text.length>250)throw Error('عبارت جبری باید کوتاه و غیرخالی باشد.');
    const tokens=text.match(/(?:\d+|[A-Za-z]|[()+\-*/^])/g)||[];
    if(tokens.join('')!==text)throw Error('از عدد صحیح، متغیر تک‌حرفی، پرانتز و عملگرهای + − * / ^ استفاده کن.');
    let pos=0;
    const rational=(n,d=1)=>{if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||d===0)throw Error('عددهای عبارت بیش از محدودهٔ دقیق محاسبه‌اند.');if(d<0){n=-n;d=-d;}const g=gcd(n,d)||1;return {n:n/g,d:d/g};};
    const rAdd=(a,b)=>rational(a.n*b.d+b.n*a.d,a.d*b.d);
    const rMul=(a,b)=>rational(a.n*b.n,a.d*b.d);
    const rNeg=a=>({n:-a.n,d:a.d});
    const rZero=a=>a.n===0;
    const constant=n=>new Map([['',rational(n)]]);
    const variable=x=>new Map([[x,rational(1)]]);
    const monoDegree=k=>k? k.split('*').reduce((s,p)=>s+Number(p.split('^')[1]||1),0):0;
    const monoMultiply=(a,b)=>{const powers={};for(const token of [a,b])if(token)for(const part of token.split('*')){const [name,power]=part.split('^');powers[name]=(powers[name]||0)+Number(power||1);}return Object.keys(powers).sort().map(name=>powers[name]===1?name:`${name}^${powers[name]}`).join('*');};
    const add=(a,b,sign=1)=>{const out=new Map(a);for(const [k,v]of b)out.set(k,rAdd(out.get(k)||rational(0),sign===1?v:rNeg(v)));for(const [k,v]of out)if(rZero(v))out.delete(k);return out;};
    const multiply=(a,b)=>{const out=new Map();for(const [ka,va]of a)for(const [kb,vb]of b){const k=monoMultiply(ka,kb);out.set(k,rAdd(out.get(k)||rational(0),rMul(va,vb)));}for(const [k,v]of out)if(rZero(v))out.delete(k);return out;};
    const scale=(a,k)=>new Map([...a].map(([m,c])=>[m,rMul(c,k)]));
    const power=(a,n)=>{let out=constant(1);for(let i=0;i<n;i++)out=multiply(out,a);return out;};
    function primary(){const t=tokens[pos++];if(t==='('){const v=expression();if(tokens[pos++]!==')')throw Error('پرانتز بسته نشده است.');return v;}if(t===undefined)throw Error('عبارت ناقص است.');if(/^\d/.test(t))return constant(Number(t));if(/^[A-Za-z]$/.test(t))return variable(t);throw Error(`جزء نامعتبر: ${t}`);}
    function exponent(){let value=primary();if(tokens[pos]==='^'){pos++;const token=tokens[pos++];if(!/^\d+$/.test(token||''))throw Error('توان باید عدد صحیح نامنفی باشد.');const n=Number(token);if(n>12)throw Error('توان باید حداکثر ۱۲ باشد.');value=power(value,n);}return value;}
    function unary(){if(tokens[pos]==='+'){pos++;return unary();}if(tokens[pos]==='-'){pos++;return scale(unary(),rational(-1));}return exponent();}
    function term(){let value=unary();while(tokens[pos]==='*'||tokens[pos]==='/'){const op=tokens[pos++],right=unary();if(op==='*')value=multiply(value,right);else{if(right.size!==1||!right.has('')||rZero(right.get('')))throw Error('در این ابزار تقسیم فقط بر عدد ثابتِ غیرصفر پشتیبانی می‌شود.');const d=right.get('');value=scale(value,rational(d.d,d.n));}}return value;}
    function expression(){let value=term();while(tokens[pos]==='+'||tokens[pos]==='-'){const op=tokens[pos++],right=term();value=add(value,right,op==='+'?1:-1);}return value;}
    const poly=expression();if(pos!==tokens.length)throw Error('بین عددها و متغیرها عملگر ضرب (*) بگذار.');
    const entries=[...poly].filter(([,c])=>!rZero(c)).sort((a,b)=>monoDegree(b[0])-monoDegree(a[0])||a[0].localeCompare(b[0]));
    const termText=(mono,c)=>{const sign=c.n<0?'-':'+',n=Math.abs(c.n),coef=mono&&n===c.d?'':(c.d===1?String(n):`${n}/${c.d}`),variables=mono?mono.replace(/\*/g,'·').replace(/\^(\d+)/g,(m,e)=>e==='2'?'²':e==='3'?'³':`^${e}`):'';return {sign,text:coef+variables};};
    let answer='';for(const [mono,c]of entries){const t=termText(mono,c);answer+=(answer?(t.sign==='-'?' − ':' + '):(t.sign==='-'?'-':''))+t.text;}
    if(!answer)answer='۰';
    return {answer,steps:[`عبارت ورودی: ${text}.`,'پرانتزها و توان‌ها را باز و جمله‌های هم‌نوع را جمع می‌کنیم.',`شکل ساده‌شده: ${answer}.` ]};
  }
  function solve(method,v={}){
    switch(method){
      case 'arithmetic_series': {
        const a=integer(v.first,'جملهٔ اول'),b=integer(v.last,'جملهٔ آخر'),d=integer(v.step??1,'اختلاف مشترک');
        if(!d)throw Error('اختلاف مشترک نمی‌تواند صفر باشد.');const delta=b-a;
        if(delta!==0&&(delta*d<0||delta%d!==0))throw Error('جملهٔ آخر در دنباله قرار نمی‌گیرد.');
        const n=delta===0?1:delta/d+1, num=n*(a+b), sum=num%2===0?String(num/2):frac(num,2);
        return result(sum,[`تعداد جمله‌ها: (${b}−${a})÷${d}+۱ = ${n}.`,`مجموع: n(a₁+aₙ)÷۲ = ${n}×(${a}+${b})÷۲ = ${sum}.`],{count:n});
      }
      case 'geometric_series': {
        const a=Number(v.first),r=Number(v.ratio),n=integer(v.terms,'تعداد جمله‌ها',1,10000);if(!Number.isFinite(a)||!Number.isFinite(r))throw Error('جملهٔ اول و قدرنسبت باید عدد معتبر باشند.');const sum=Math.abs(r-1)<1e-12?a*n:a*(Math.pow(r,n)-1)/(r-1);return result(Number(sum.toPrecision(12)),[Math.abs(r-1)<1e-12?'چون قدرنسبت ۱ است، مجموع برابر n×a₁ می‌شود.':'از فرمول مجموع دنبالهٔ هندسی Sₙ=a₁(rⁿ−۱)/(r−۱) استفاده می‌کنیم.',`مجموع برابر ${Number(sum.toPrecision(12))} است.`]);
      }
      case 'sum_of_squares': {
        const a=integer(v.start??1,'ابتدای بازه',1,100000),b=integer(v.end,'انتهای بازه',1,100000);if(b<a)throw Error('انتهای بازه باید از ابتدا کوچک‌تر نباشد.');const f=n=>n*(n+1)*(2*n+1)/6,sum=f(b)-f(a-1);return result(sum,[`از فرمول مجموع مربع‌ها S(n)=n(n+۱)(۲n+۱)÷۶ استفاده می‌کنیم.`,`S(${b})−S(${a-1})=${sum}.`]);
      }
      case 'fraction_operation': {
        const an=integer(v.a_num,'صورت کسر اول'),ad=integer(v.a_den,'مخرج کسر اول'),bn=integer(v.b_num,'صورت کسر دوم'),bd=integer(v.b_den,'مخرج کسر دوم');if(!ad||!bd)throw Error('مخرج کسر صفر نباشد.');const g=(x,y)=>{x=Math.abs(x);y=Math.abs(y);while(y)[x,y]=[y,x%y];return x;},make=(n,d)=>{if(d<0){n=-n;d=-d;}const z=g(n,d);return [n/z,d/z];},A=make(an,ad),B=make(bn,bd),op=v.operation;let n,d;if(op==='+'){n=A[0]*B[1]+B[0]*A[1];d=A[1]*B[1]}else if(op==='−'){n=A[0]*B[1]-B[0]*A[1];d=A[1]*B[1]}else if(op==='×'){n=A[0]*B[0];d=A[1]*B[1]}else if(op==='÷'){if(B[0]===0)throw Error('تقسیم بر کسر صفر تعریف نشده است.');n=A[0]*B[1];d=A[1]*B[0]}else throw Error('عملگر نامعتبر است.');const out=make(n,d),text=frac(out[0],out[1]);return result(text,[`کسرها ${frac(A[0],A[1])} و ${frac(B[0],B[1])} هستند.`,op==='÷'?'تقسیم را به ضرب در معکوس کسر دوم تبدیل می‌کنیم.':op==='×'?'صورت‌ها و مخرج‌ها را جداگانه ضرب می‌کنیم.':'کسرها را هم‌مخرج می‌کنیم و صورت‌ها را جمع یا تفریق می‌کنیم.',`پاسخ ساده‌شده: ${text}.`]);
      }
      case 'compare_fractions': {
        const raw=String(v.fractions||''),items=raw.split(';').map(part=>part.trim()).filter(Boolean).map(part=>{const pair=part.replace('/',',').split(',').map(x=>integer(x.trim(),'صورت یا مخرج کسر'));if(pair.length!==2||pair[1]===0)throw Error('هر کسر را به شکل صورت/مخرج وارد کن و مخرج صفر نباشد.');return {n:pair[0],d:pair[1],value:pair[0]/pair[1],text:frac(pair[0],pair[1])};});
        if(items.length<2||items.length>10)throw Error('بین ۲ تا ۱۰ کسر وارد کن.');items.sort((a,b)=>a.value-b.value);const answer=items.map(x=>x.text).join(' < ');return result(answer,[`کسرهای واردشده: ${raw}.`,'با مخرج مشترک یا ضرب متقاطع، مقدار کسرها را مقایسه می‌کنیم.',`ترتیب از کوچک به بزرگ: ${answer}.`]);
      }
      case 'alternating_series': {
        const a=integer(v.first,'جملهٔ اول'),d=integer(v.step,'اختلاف جمله‌ها'),n=integer(v.terms,'تعداد جمله‌ها',1,100000);if(!d&&n>1)throw Error('اختلاف جمله‌ها نباید صفر باشد.');let sum=0;for(let i=0;i<n;i++)sum+=(i%2?-1:1)*(a+i*d);return result(sum,[`تعداد جمله‌ها ${n} است و علامت جمله‌ها یکی‌درمیان عوض می‌شود.`,`جفت‌کردن جمله‌ها باعث ساده‌شدن مجموع می‌شود؛ هر جفت برابر ${-d} است.`,`مجموع نهایی ${sum} است.`]);
      }
      case 'triangle_missing': {
        const a=Number(v.a),b=Number(v.b);if(!Number.isFinite(a)||!Number.isFinite(b)||a<=0||b<=0||a>=180||b>=180)throw Error('دو زاویه باید بین صفر و ۱۸۰ باشند.');const m=180-a-b;if(m<=0||m>=180)throw Error('با این دو زاویه مثلثی ساخته نمی‌شود.');return result(`${m} درجه`,['مجموع زاویه‌های داخلی هر مثلث ۱۸۰ درجه است.',`زاویهٔ سوم = ۱۸۰−(${a}+${b})=${m} درجه.`]);
      }
      case 'isosceles_triangle': {
        const angle=Number(v.vertex_angle);if(!Number.isFinite(angle)||angle<=0||angle>=180)throw Error('زاویهٔ رأس باید بین صفر و ۱۸۰ باشد.');const base=(180-angle)/2;return result(`هر زاویهٔ قاعده ${base} درجه`,['در مثلث متساوی‌الساقین، زاویه‌های قاعده برابرند.',`هر زاویهٔ قاعده = (۱۸۰−${angle})÷۲ = ${base} درجه.`]);
      }
      case 'rhombus_diagonals': {
        const a=Number(v.angle_a);if(!Number.isFinite(a)||a<=0||a>=180)throw Error('زاویهٔ لوزی باید بین صفر و ۱۸۰ باشد.');const half=a/2;return result(`نیم‌زاویه=${half}°؛ محل برخورد قطرها=۹۰°`,['قطرهای لوزی زاویه‌های رأس‌ها را نصف می‌کنند.',`زاویهٔ بین ضلع و قطر در رأس A برابر ${a}÷۲=${half} درجه است.`,'قطرهای لوزی بر هم عمودند؛ پس زاویهٔ محل برخورد ۹۰ درجه است.']);
      }
      case 'simplify_algebra': return simplifyPolynomial(v.expression);
      case 'isosceles_triangle': {
        const angle=Number(v.vertex_angle);if(!Number.isFinite(angle)||angle<=0||angle>=180)throw Error('زاویهٔ رأس باید بین صفر و ۱۸۰ باشد.');const base=(180-angle)/2;return result(`هر زاویهٔ قاعده ${base} درجه`,['در مثلث متساوی‌الساقین، زاویه‌های قاعده برابرند.',`هر زاویهٔ قاعده = (۱۸۰−${angle})÷۲ = ${base} درجه.`]);
      }
      case 'rhombus_diagonals': {
        const a=Number(v.angle_a);if(!Number.isFinite(a)||a<=0||a>=180)throw Error('زاویهٔ لوزی باید بین صفر و ۱۸۰ باشد.');const half=a/2;return result(`نیم‌زاویه=${half}°؛ محل برخورد قطرها=۹۰°`,['قطرهای لوزی زاویه‌های رأس‌ها را نصف می‌کنند.',`زاویهٔ بین ضلع و قطر در رأس A برابر ${a}÷۲=${half} درجه است.`,'قطرهای لوزی بر هم عمودند؛ پس زاویهٔ محل برخورد ۹۰ درجه است.']);
      }
      case 'simplify_algebra': return simplifyPolynomial(v.expression);
      case 'factor_monomials': {
        const keys=['coef1','x1','y1','z1','coef2','x2','y2','z2'],[c1,ax,ay,az,c2,bx,by,bz]=keys.map(k=>integer(v[k],k));if([ax,ay,az,bx,by,bz].some(x=>x<0)||c1===0||c2===0)throw Error('ضریب‌ها نباید صفر و توان‌ها نباید منفی باشند.');const g=gcd(c1,c2),ex=Math.min(ax,bx),ey=Math.min(ay,by),ez=Math.min(az,bz);const mono=(c,x,y,z)=>`${c<0?'−':''}${Math.abs(c)===1&&(x+y+z)>0?'':Math.abs(c)}${x?'x'+(x===1?'':'^'+x):''}${y?'y'+(y===1?'':'^'+y):''}${z?'z'+(z===1?'':'^'+z):''}`;const common=mono(g,ex,ey,ez),one=mono(c1/g,ax-ex,ay-ey,az-ez),two=mono(Math.abs(c2/g),bx-ex,by-ey,bz-ez),expr=`${common}(${one} ${c2<0?'−':'+'} ${two})`;const original=`${mono(c1,ax,ay,az)} ${c2<0?'−':'+'} ${mono(Math.abs(c2),bx,by,bz)}`;return result(expr,[`ب.م.م ضرایب برابر ${g} است.`,`کمترین توان‌های مشترک: x^${ex}، y^${ey} و z^${ez}.`,`عامل مشترک را خارج می‌کنیم: ${expr}.`],{originalExpression:original});
      }
      case 'combine_polynomials': {
        const [a,b,c,d,e,f]=['a','b','c','d','e','f'].map(k=>integer(v[k],k)),sgn=v.operation==='−'?-1:1,co=[a+sgn*d,b+sgn*e,c+sgn*f];const text=co.map((k,i)=>{if(!k)return '';const suf=['x²','x',''][i];return `${k<0?'−':'+'}${Math.abs(k)===1&&suf?'':Math.abs(k)}${suf}`;}).join('').replace(/^\+/,'')||'۰';return result(text,[`ضریب x²: ${a} ${v.operation} ${d} = ${co[0]}.`,`ضریب x: ${b} ${v.operation} ${e} = ${co[1]}.`,`عدد ثابت: ${c} ${v.operation} ${f} = ${co[2]}.`,`عبارت نهایی: ${text}.`]);
      }
      case 'regular_polygon_from_angle': {
        const a=Number(v.angle);if(!Number.isFinite(a)||a<=0||a>=180)throw Error('زاویه باید بین صفر و ۱۸۰ باشد.');const n=v.kind==='داخلی'?360/(180-a):360/a;if(!Number.isInteger(n)||n<3)throw Error('با این زاویه تعداد ضلع صحیح و حداقل ۳ به دست نمی‌آید.');return result(`${n} ضلع`,[`رابطهٔ تعداد ضلع‌ها با زاویهٔ ${v.kind}: ${v.kind==='داخلی'?'n=360÷(180−زاویهٔ داخلی)':'n=360÷زاویهٔ خارجی'}.`,`تعداد ضلع‌ها n=${n}.`]);
      }
      case 'vector_equation': {
        const k=integer(v.coefficient,'ضریب بردار');if(!k)throw Error('ضریب بردار مجهول صفر نباشد.');const u=String(v.u||'').split(/[،,]/).map(Number),w=String(v.v||'').split(/[،,]/).map(Number);if(u.length!==2||w.length!==2||[...u,...w].some(x=>!Number.isSafeInteger(x)))throw Error('بردارها را به‌شکل x,y وارد کن.');const x=(w[0]-u[0])/k,y=(w[1]-u[1])/k;return result(`(${x}، ${y})`,[`از kX+u=v، داریم kX=v−u=(${w[0]-u[0]}،${w[1]-u[1]}).`,`X=(${x}،${y}).`]);
      }
      case 'telescoping_sum': {
        const a=integer(v.start??1,'ابتدای بازه',1,100000),b=integer(v.end,'انتهای بازه',1,100000);
        if(b<a)throw Error('انتهای بازه باید از ابتدا کوچک‌تر نباشد.');if(b-a>10000)throw Error('بازه بیش از حد بزرگ است.');
        const n=b-a+1,d=a*(b+1),g=gcd(n,d),answer=frac(n/g,d/g);return result(answer,['هر جمله را به تفاضل دو کسر تبدیل می‌کنیم: ۱/[k(k+۱)] = ۱/k − ۱/(k+۱).',`جمله‌های میانی حذف می‌شوند: ۱/${a} − ۱/${b+1}.`,`پاسخ دقیق: ${answer}.`]);
      }
      case 'chapter2_prime_reasoning': {
        const q=String(v.question??'all');
        const answers={
          '1':{answer:'۲۲۱ مرکب است و ۲۲۷ عدد اول است.',steps:['برای ۲۲۱ کافی است مقسوم‌علیه‌های اول تا ریشهٔ دوم آن را بررسی کنیم؛ √۲۲۱≈۱۴٫۹.','۲۲۱ بر ۱۳ بخش‌پذیر است: ۲۲۱=۱۳×۱۷؛ پس مرکب است.','برای ۲۲۷ باید اعداد اول ۲،۳،۵،۷،۱۱ و ۱۳ بررسی شوند؛ هیچ‌کدام آن را تقسیم نمی‌کنند؛ پس ۲۲۷ اول است.']},
          '2':{answer:'کوچک‌ترین عدد با دقیقاً ۳ شمارنده، ۴ است؛ نمونه‌ها: ۴، ۹ و ۲۵.',steps:['عددی دقیقاً ۳ شمارنده دارد اگر و فقط اگر مربع یک عدد اول باشد: n=p².','شمارنده‌های p² فقط ۱، p و p² هستند.','کوچک‌ترین عدد اول ۲ است؛ بنابراین کوچک‌ترین عدد ۲²=۴ است.']},
          '3':{answer:'سه نمونهٔ کوچک‌تر از ۵۰: ۶، ۸ و ۱۰.',steps:['عدد با دقیقاً ۴ شمارنده دو شکل دارد: p³ یا p×q که p و q دو عدد اول متمایزند.','۶=۲×۳ و شمارنده‌هایش ۱،۲،۳،۶ هستند.','۸=۲³ و شمارنده‌هایش ۱،۲،۴،۸ هستند.','۱۰=۲×۵ و شمارنده‌هایش ۱،۲،۵،۱۰ هستند.']},
          '4':{answer:'کمینه ۶، بیشینه ۹۵ و تنها عدد بخش‌پذیر بر ۳ و ۵ برابر ۱۵ است.',steps:['n حاصل‌ضرب دو عدد اول متمایز و کوچک‌تر از ۱۰۰ است.','کمترین انتخاب ۲×۳=۶ است.','بیشترین حاصل‌ضرب مجاز ۵×۱۹=۹۵ است.','برای بخش‌پذیری هم‌زمان بر ۳ و ۵، دو عامل باید ۳ و ۵ باشند؛ پس n=۱۵.']},
          '5':{answer:'تنها عدد موردنظر ۱۸۷ است.',steps:['عددهای سه‌رقمی با صدگان ۱ و یکان ۷ عبارت‌اند از ۱۰۷،۱۱۷،۱۲۷،۱۳۷،۱۴۷،۱۵۷،۱۶۷،۱۷۷،۱۸۷ و ۱۹۷.','۱۱۷،۱۴۷ و ۱۷۷ بر ۳ بخش‌پذیرند و حذف می‌شوند.','۱۸۷=۱۱×۱۷ مرکب است و بر ۲،۳ یا ۵ بخش‌پذیر نیست.','بقیهٔ گزینه‌های باقی‌مانده اول‌اند؛ بنابراین پاسخ ۱۸۷ است.']},
          '6':{answer:'سه عدد طبیعی متوالی نمی‌توانند همگی اول باشند؛ اما سه عدد فرد متوالیِ ۳،۵ و ۷ همگی اول‌اند.',steps:['در هر سه عدد طبیعی متوالی، یکی بر ۳ بخش‌پذیر است.','اگر آن عدد بزرگ‌تر از ۳ باشد، مرکب است؛ اگر خود ۳ باشد، سه‌تایی ۲،۳،۴ به دست می‌آید که ۴ مرکب است.','در سه عدد فرد متوالی نیز یکی بر ۳ بخش‌پذیر است؛ تنها حالت ممکن برای اول بودن هر سه، ۳،۵،۷ است.']},
          '7':{answer:'برای غربال اعداد کوچک‌تر از ۱۰۰، حذف مضرب‌های ۲،۳،۵ و ۷ کافی است.',steps:['اگر عددی مرکب و کوچک‌تر از ۱۰۰ باشد، دست‌کم یک عامل اول حداکثر برابر ریشهٔ آن دارد.','ریشهٔ عددهای کوچک‌تر از ۱۰۰ از ۱۰ کمتر است.','اعداد اول کوچک‌تر یا مساوی ۱۰ فقط ۲،۳،۵ و ۷ هستند؛ پس حذف مضرب‌های این چهار عدد کافی است.']},
          '8':{answer:'عددهای موردنظر ۱۲۱ و ۱۴۳ هستند.',steps:['هر عدد مرکب بین ۱۰۰ و ۱۵۰ که بر ۲،۳،۵ و ۷ بخش‌پذیر نباشد، باید عامل اول ۱۱ داشته باشد؛ زیرا ریشهٔ ۱۵۰ کمتر از ۱۳ است.','مضرب‌های ۱۱ در این بازه: ۱۱۰،۱۲۱،۱۳۲ و ۱۴۳ هستند.','۱۱۰ و ۱۳۲ بر ۲ بخش‌پذیرند؛ ۱۲۱=۱۱² و ۱۴۳=۱۱×۱۳ باقی می‌مانند.']},
          '9':{answer:'فقط زوج B و C نسبت به هم اول‌اند.',steps:['A دارای عامل اول ۳ و ۵ است؛ B نیز عامل اول ۳ دارد؛ پس A و B نسبت به هم اول نیستند.','A و C عامل اول مشترک ۵ دارند؛ پس نسبت به هم اول نیستند.','B عامل‌های اول ۳ و ۷ دارد و C عامل اول ۵ دارد؛ عامل اول مشترکی ندارند؛ پس B و C نسبت به هم اول‌اند.']},
          '10':{answer:'کمترین حاصل‌ضرب ۶ و بیشترین ۷۷ است؛ حاصل‌ضرب‌های بخش‌پذیر بر ۳ و ناپذیر بر ۵: ۶،۲۱ و ۳۳.',steps:['کمترین انتخاب دو عدد اول متمایز از مجموعه، ۲×۳=۶ است.','بیشترین انتخاب ۷×۱۱=۷۷ است.','برای بخش‌پذیری بر ۳ باید عامل ۳ انتخاب شود؛ عامل دوم می‌تواند ۲،۷ یا ۱۱ باشد، نه ۵.','پس حاصل‌ضرب‌ها ۳×۲=۶، ۳×۷=۲۱ و ۳×۱۱=۳۳ هستند.']},
          '11':{answer:'کل شمارنده‌ها ۱۲، شمارنده‌های زوج ۸، شمارنده‌های فرد ۴ و شمارنده‌های بخش‌پذیر بر ۳ برابر ۶ است.',steps:['n=۲²×۳×۷ است؛ تعداد کل شمارنده‌ها (۲+۱)(۱+۱)(۱+۱)=۱۲ است.','برای شمارندهٔ زوج، توان ۲ باید ۱ یا ۲ باشد: ۲×۲×۲=۸ حالت.','برای شمارندهٔ فرد، توان ۲ صفر است: ۱×۲×۲=۴ حالت.','برای بخش‌پذیری بر ۳، توان ۳ باید دقیقاً ۱ باشد؛ توان ۲ سه انتخاب و توان ۷ دو انتخاب دارد: ۳×۱×۲=۶.']},
          '12':{answer:'دو عامل اول متمایز ۵ و ۷ هستند. عددهای کمتر از ۱۰۰ که فقط از این دو عامل ساخته می‌شوند: ۵،۷،۲۵،۳۵ و ۴۹؛ اگر هر دو عامل باید حضور داشته باشند، فقط ۳۵.',steps:['چون حاصل‌ضرب دو عامل اول ۳۵ است، آن دو عدد اول ۵ و ۷ هستند.','توان‌های مجاز با شرط کمتر از ۱۰۰ عبارت‌اند از ۵،۷،۵²=۲۵،۵×۷=۳۵ و ۷²=۴۹.','اگر شرط «دقیقاً دو عامل اول متمایز» برای تک‌تک عددها برقرار باشد، هر دو عامل باید حضور داشته باشند و پاسخ فقط ۳۵ است.']},
          '13':{answer:'عددهای مرکب موردنظر ۴۹،۷۷ و ۹۱ هستند.',steps:['عدد مرکب کوچک‌تر از ۱۰۰ یک عامل اول حداکثر برابر ریشهٔ ۹۹ دارد؛ این عامل باید ۷ باشد، چون بخش‌پذیری بر ۲،۳ و ۵ ممنوع است.','مضرب‌های ۷ بین ۲۰ و ۱۰۰ که بر ۲،۳ و ۵ بخش‌پذیر نیستند: ۴۹،۷۷ و ۹۱.','تجزیه‌ها: ۴۹=۷²، ۷۷=۷×۱۱ و ۹۱=۷×۱۳.']},
          '14':{answer:'زوج‌های عامل ۲۱۰: (۲،۱۰۵)،(۳،۷۰)،(۵،۴۲)،(۶،۳۵)،(۷،۳۰)،(۱۰،۲۱)،(۱۴،۱۵). همهٔ زوج‌ها نسبت به هم اول‌اند؛ زوج‌های با هر دو عضو مرکب: (۶،۳۵)،(۱۰،۲۱)،(۱۴،۱۵).',steps:['۲۱۰=۲×۳×۵×۷ است و هر عامل اول فقط یک بار در تجزیه ظاهر می‌شود.','زوج‌های عاملِ بدون تکرار به ترتیب بالا هستند.','چون هر عامل اول در هر زوج فقط در یکی از دو عدد قرار می‌گیرد، ب.م.م هر زوج ۱ است.','برای مرکب بودن هر دو عضو، زوج‌های ۶ و۳۵، ۱۰ و۲۱، ۱۴ و۱۵ مناسب‌اند.']},
          '15':{answer:'کمترین عدد ۴۲ و بیشترین عدد کوچک‌تر از ۱۰۰۰ برابر ۸۸۲ است.',steps:['چون عدد بر ۲،۳ و ۷ بخش‌پذیر است و دقیقاً سه عامل اول متمایز دارد، تجزیهٔ آن فقط به صورت ۲ᵃ×۳ᵇ×۷ᶜ است؛ a,b,c≥۱.','برای کمینه، هر سه توان را ۱ می‌گیریم: ۲×۳×۷=۴۲.','برای بیشینهٔ کمتر از ۱۰۰۰، ۲×۳²×۷²=۸۸۲ است.','با افزایش هر یک از توان‌های این حاصل‌ضرب، مقدار از ۱۰۰۰ عبور می‌کند؛ پس بیشینه ۸۸۲ است.']}
        };
        if(q==='all'){
          const steps=Object.keys(answers).flatMap(key=>['سؤال '+key+' — '+answers[key].answer,...answers[key].steps.map((step,index)=>'  '+(index+1)+') '+step)]);
          return result('پاسخ‌نامهٔ مرحله‌ای هر ۱۵ سؤال فصل دوم آماده شد.',steps,{count:15});
        }
        if(!answers[q])throw Error('شمارهٔ سؤال باید بین ۱ تا ۱۵ یا «همه» باشد.');
        return result(answers[q].answer,answers[q].steps,{question:Number(q)});
      }
      case 'prime_report': {
        const n=integer(v.n,'عدد',1,1000000000000),f=factorize(n),text=f.map(([p,e])=>e===1?String(p):`${p}^${e}`).join(' × ')||'۱';
        const prime=n>=2&&f.length===1&&f[0][0]===n&&f[0][1]===1;
        return result(`${prime?'اول':'مرکب'}؛ ${text}`,[`مقسوم‌علیه‌های اول را حداکثر تا جذر ${n} بررسی می‌کنیم.`,`تجزیه: ${n} = ${text}.`,n===1?'عدد ۱ نه اول است و نه مرکب.':prime?'فقط دو شمارندهٔ مثبت ۱ و خودش را دارد.':'بیش از دو شمارندهٔ مثبت دارد؛ پس مرکب است.'],{isPrime:prime,factorization:f});
      }
      case 'divisor_report': {
        const n=integer(v.n,'عدد',1,1000000000000),f=factorize(n),count=f.reduce((a,x)=>a*(x[1]+1),1),odd=f.filter(x=>x[0]!==2).reduce((a,x)=>a*(x[1]+1),1),even=n%2===0?count-odd:0;
        return result(`کل: ${count}؛ فرد: ${odd}؛ زوج: ${even}`,[`تجزیه: ${n} = ${f.map(([p,e])=>e===1?p:`${p}^${e}`).join(' × ')||'۱'}.`,'برای هر عامل اول، یک واحد به توان آن اضافه و همه را در هم ضرب می‌کنیم.',`تعداد کل ${count}؛ شمارنده‌های فرد ${odd}؛ شمارنده‌های زوج ${even}.`],{count,odd,even});
      }
      case 'sieve': {
        const n=integer(v.limit,'کران غربال',2,100000),mark=Array(n+1).fill(true);mark[0]=mark[1]=false;
        for(let p=2;p*p<=n;p++)if(mark[p])for(let x=p*p;x<=n;x+=p)mark[x]=false;
        const ps=[];for(let i=2;i<=n;i++)if(mark[i])ps.push(i);
        return result(`${ps.length} عدد اول`,[`مضرب‌های مرکب را از مربع هر عدد اول خط می‌زنیم.`,`اعداد اول تا ${n}: ${ps.join('، ')}.`],{primes:ps});
      }
      case 'gcd_lcm': {
        const a=integer(v.a,'عدد اول'),b=integer(v.b,'عدد دوم');if(a===0&&b===0)throw Error('برای هر دو عدد صفر این محاسبه تعریف نشده است.');
        let x=Math.abs(a),y=Math.abs(b);while(y)[x,y]=[y,x%y];const g=x,l=(a===0||b===0)?0:Math.abs(a/g*b);
        return result(`ب.م.م=${g}؛ ک.م.م=${l}؛ نسبت به هم اول: ${g===1?'بله':'خیر'}`,[`ب.م.م(${a}،${b})=${g}.`,`ک.م.م=|${a}×${b}|÷${g}=${l}.`,g===1?'چون ب.م.م ۱ است، دو عدد نسبت به هم اول‌اند.':'چون ب.م.م بیش از ۱ است، نسبت به هم اول نیستند.']);
      }
      case 'polygon': {
        const n=integer(v.n,'تعداد ضلع‌ها',3,100000),sum=(n-2)*180,inside=frac(sum,n),outside=frac(360,n),diags=n*(n-3)/2;
        return result(`مجموع داخلی=${sum}°؛ هر داخلی=${inside}°؛ هر خارجی=${outside}°؛ قطرها=${diags}`,[`مجموع زاویه‌های داخلی: (n−۲)×۱۸۰ = ${sum} درجه.`,`مجموع زاویه‌های خارجی هر چندضلعی محدب ۳۶۰ درجه است.`,`در حالت منتظم: هر داخلی ${inside}° و هر خارجی ${outside}° است.`,`تعداد قطرها: n(n−۳)÷۲ = ${diags}.`]);
      }
      case 'parallel_angle': {
        const a=Number(v.angle);if(!Number.isFinite(a)||a<=0||a>=180)throw Error('زاویه باید بین صفر و ۱۸۰ باشد.');const r=v.relation;
        const equal=['متناظر','متناوب داخلی','متناوب خارجی','متقابل به رأس'].includes(r),sup=['داخلی هم‌جهت','مجاور'].includes(r);if(!equal&&!sup)throw Error('نوع رابطه شناخته‌شده نیست.');const z=equal?a:180-a;
        return result(`${z} درجه`,[equal?`زاویه‌های ${r} برابرند.`:`مجموع زاویه‌های ${r} برابر ۱۸۰ درجه است.`,`زاویهٔ خواسته‌شده ${z} درجه است.`]);
      }
      case 'quadrilateral': {
        const aa=[v.a,v.b,v.c].map(Number);if(aa.some(x=>!Number.isFinite(x)||x<=0||x>=180))throw Error('در چهارضلعی محدب، هر زاویه باید بین صفر و ۱۸۰ درجه باشد.');const m=360-aa.reduce((a,b)=>a+b,0);if(m<=0||m>=180)throw Error('با این داده‌ها چهارضلعی محدب معتبر تشکیل نمی‌شود.');
        return result(`${m} درجه`,['مجموع زاویه‌های داخلی چهارضلعی ۳۶۰ درجه است.',`زاویهٔ چهارم = ۳۶۰ − (${aa.join('+')}) = ${m} درجه.`,'نوع چهارضلعی فقط با این سه زاویه تعیین نمی‌شود.']);
      }
      case 'linear_equation': {
        const [a,b,c,d]=['a','b','c','d'].map(k=>integer(v[k],k));const p=a-c,q=d-b;
        if(p===0)return result(q===0?'بی‌نهایت جواب':'بدون جواب',[q===0?'دو طرف معادله یکسان‌اند و هر x جواب است.':'ضرایب x برابرند ولی ثابت‌ها برابر نیستند؛ معادله ناسازگار است.']);
        return result(`x=${frac(q,p)}`,[`جمله‌های x را یک‌طرف می‌بریم: (${a}−${c})x = ${d}−(${b}).`,`پس ${p}x=${q} و x=${frac(q,p)}.`,'جواب را در معادلهٔ اصلی جایگذاری و دو طرف را مقایسه کن.']);
      }
      case 'identity': {
        const a=integer(v.a,'a'),b=integer(v.b,'b');let formula,ans,steps;
        if(v.kind==='square_sum'){formula='(a+b)² = a²+2ab+b²';ans=(a+b)**2;}
        else if(v.kind==='square_difference'){formula='(a−b)² = a²−2ab+b²';ans=(a-b)**2;}
        else if(v.kind==='difference_squares'){formula='a²−b² = (a−b)(a+b)';ans=a*a-b*b;}
        else throw Error('اتحاد انتخاب‌شده معتبر نیست.');steps=[`از اتحاد ${formula} استفاده می‌کنیم.`,`با a=${a} و b=${b} مقدار عبارت ${ans} است.`];return result(ans,steps);
      }
      case 'vector': {
        const parseVector=s=>String(s||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[−–]/g,'-').split(/[،,]/).map(Number);const vectors=[v.v1,v.v2].map(parseVector);if(vectors.some(z=>z.length!==2||z.some(n=>!Number.isSafeInteger(n))))throw Error('هر بردار را به‌شکل x,y وارد کن.');
        const coeff=String(v.coefficients||'1,1').split(/[،,]/).map(Number);if(coeff.length!==2||coeff.some(n=>!Number.isSafeInteger(n)))throw Error('دو ضریب صحیح، مانند ۲,-۱ وارد کن.');
        const x=vectors.reduce((s,z,i)=>s+z[0]*coeff[i],0),y=vectors.reduce((s,z,i)=>s+z[1]*coeff[i],0);
        return result(`(${x}، ${y})`,[`مؤلفهٔ افقی: ${coeff[0]}×${vectors[0][0]} + ${coeff[1]}×${vectors[1][0]} = ${x}.`,`مؤلفهٔ عمودی: ${coeff[0]}×${vectors[0][1]} + ${coeff[1]}×${vectors[1][1]} = ${y}.`,`بردار نهایی (${x}، ${y}).`]);
      }
      case 'coordinate_reflection': {
        const x=integer(v.x,'x'),y=integer(v.y,'y'),map={'محور طول‌ها':[-x,y],'محور عرض‌ها':[x,-y],'مبدأ مختصات':[-x,-y],'نیمساز ناحیهٔ اول و سوم':[y,x],'نیمساز ناحیهٔ دوم و چهارم':[-y,-x]},p=map[v.axis];if(!p)throw Error('محور تقارن معتبر نیست.');return result(`(${p[0]}، ${p[1]})`,[`نقطهٔ اولیه (${x}، ${y}) است.`,`قرینه نسبت به ${v.axis}: (${p[0]}، ${p[1]}).`]);
      }
      case 'coordinate_quadrant': {
        const x=integer(v.x,'x'),y=integer(v.y,'y');let q=x===0&&y===0?'مبدأ مختصات':x===0?'محور عرض‌ها':y===0?'محور طول‌ها':x>0&&y>0?'ناحیهٔ اول':x<0&&y>0?'ناحیهٔ دوم':x<0&&y<0?'ناحیهٔ سوم':'ناحیهٔ چهارم';return result(q,[`علامت x برابر ${Math.sign(x)} و علامت y برابر ${Math.sign(y)} است.`,`پس نقطه روی ${q} قرار دارد.`]);
      }
      default: throw Error('ابزار حل انتخاب‌شده شناخته‌شده نیست.');
    }
  }
  const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
  const chapters={'1':'عددهای صحیح و گویا','2':'عددهای اول','3':'چندضلعی‌ها','4':'جبر و معادله','5':'بردار و مختصات'};
  const validTypes=['محاسباتی','کاربردی','مفهومی و استدلالی','چالشی و چندمرحله‌ای','سناریومحور و خلاقانه'];
  function generateQuestion(chapter='همه',level='متوسط',type='همه'){
    if(chapter!=='همه'&&!chapters[chapter])throw Error('جزوه‌های استاد فقط فصل‌های ۱ تا ۵ را پوشش می‌دهند.');
    if(!['پایه','متوسط','تکمیلی'].includes(level))throw Error('سطح معتبر نیست.');
    if(type!=='همه'&&!validTypes.includes(type))throw Error('دستهٔ سؤال معتبر نیست.');
    const ch=chapter==='همه'?String(rand(1,5)):chapter,hard=level!=='پایه',extra=level==='تکمیلی';
    let q,a,steps,skill,ref;
    if(ch==='1'){
      const mode=rand(0,5);
      if(mode===0){const first=rand(1,7),step=rand(2,5),n=rand(8,extra?24:14),last=first+step*(n-1),r=solve('arithmetic_series',{first,last,step});q=`مجموع دنبالهٔ ${first} + … + ${last} را که اختلاف مشترک آن ${step} است، بدون جمع‌کردن جمله‌به‌جمله پیدا کن.`;a=r.answer;steps=r.steps;skill='جمع دنبالهٔ حسابی';ref='فصل اول سری سوم، ص ۱';}
      else if(mode===1){const start=rand(1,3),end=rand(start+4,extra?12:9),r=solve('telescoping_sum',{start,end});q=`مجموع ۱/(${start}×${start+1}) + … + ۱/(${end}×${end+1}) را با حذف جمله‌های میانی حساب کن.`;a=r.answer;steps=r.steps;skill='کسرهای تلسکوپی';ref='فصل اول سری سوم، ص ۲';}
      else if(mode===2){const n=rand(6,15),r=solve('alternating_series',{first:1,step:2,terms:n});q=`حاصل ۱ − ۳ + ۵ − ۷ + … با ${n} جمله را با جفت‌کردن جمله‌ها پیدا کن.`;a=r.answer;steps=r.steps;skill='جمع دنبالهٔ متناوب';ref='فصل اول سری سوم، ص ۱';}
      else if(mode===3){const lo=rand(1,3),hi=rand(12,extra?24:16),r=solve('sum_of_squares',{start:lo,end:hi});q=`مجموع ${lo}² + … + ${hi}² را با فرمول مجموع مربع‌ها محاسبه کن.`;a=r.answer;steps=r.steps;skill='مجموع مربع‌ها';ref='فصل اول سری سوم، ص ۱';}
      else if(mode===4){const fractions=Array.from({length:4},()=>`${rand(-9,12)}/${rand(2,13)}`).join(';'),r=solve('compare_fractions',{fractions});q=`کسرهای ${fractions.replaceAll(';','،')} را از کوچک به بزرگ مرتب کن و روش مقایسه را توضیح بده.`;a=r.answer;steps=r.steps;skill='مقایسه و مرتب‌سازی کسرها';ref='فصل اول سری دوم، ص ۱';}
      else {const first=rand(1,5),ratio=rand(2,3),terms=rand(3,8),last=first*ratio**(terms-1),r=solve('geometric_series',{first,ratio,terms});q=`مجموع دنبالهٔ هندسی ${first} + … + ${last} را با قدرنسبت ${ratio} و ${terms} جمله حساب کن.`;a=r.answer;steps=r.steps;skill='مجموع دنبالهٔ هندسی';ref='الگوی تکمیلی بر اساس فصل اول سری سوم';}
    }else if(ch==='2'){
      const mode=rand(0,3);
      if(mode===0){const n=2**rand(1,3)*3**rand(1,2)*5**rand(0,1),r=solve('divisor_report',{n});q=`بدون نوشتن همهٔ شمارنده‌ها، تعداد کل و تعداد شمارنده‌های زوج و فرد ${n} را پیدا کن.`;a=r.answer;steps=r.steps;skill='تعداد شمارنده‌های زوج و فرد';ref='فصل دوم سری سوم، ص ۱–۲';}
      else if(mode===1){const n=rand(101,499),r=solve('prime_report',{n});q=`مشخص کن ${n} اول است یا مرکب؛ با آزمون مقسوم‌علیه‌های اول تا جذر عدد استدلال کن.`;a=r.answer;steps=r.steps;skill='آزمون اول‌بودن و تجزیه';ref='فصل دوم، ص ۱';}
      else if(mode===2){const x=rand(20,130),y=rand(20,150),r=solve('gcd_lcm',{a:x,b:y});q=`برای دو عدد ${x} و ${y}، ب.م.م و ک.م.م را پیدا کن و نسبت به هم اول بودنشان را بررسی کن.`;a=r.answer;steps=r.steps;skill='ب.م.م و ک.م.م';ref='فصل دوم سری دوم، ص ۲';}
      else {const n=rand(100,250),r=solve('sieve',{limit:n}),k=rand(5,Math.min(20,r.primes.length));a=String(r.primes[k-1]);q=`با روش غربال اراتستن تا ${n}، عدد اول شمارهٔ ${k} را پیدا کن و علت شروع خط‌زدن مضرب‌ها از مربع عدد اول را توضیح بده.`;steps=r.steps.concat([`عدد اول شمارهٔ ${k} برابر ${a} است.`]);skill='غربال اراتستن';ref='فصل دوم سری دوم، ص ۱';}
    }else if(ch==='3'){
      const mode=level==='تکمیلی'?rand(0,7):rand(0,4);
      if(mode===0){const n=[5,6,7,8,9,10,12,15][rand(0,7)],r=solve('polygon',{n});q=`برای چندضلعی منتظم ${n} ضلعی، مجموع زاویه‌های داخلی، هر زاویهٔ داخلی و خارجی، تعداد قطرها و محورهای تقارن را پیدا کن.`;a=r.answer;steps=r.steps;skill='زاویه‌ها، قطرها و تقارن چندضلعی';ref='فصل سوم سری دوم، ص ۱';}
      else if(mode===1){const x=rand(35,75),y=rand(35,85),r=solve('triangle_missing',{a:x,b:y});q=`در مثلثی دو زاویهٔ داخلی ${x} و ${y} درجه‌اند. زاویهٔ سوم را بیاب.`;a=r.answer;steps=r.steps;skill='مجموع زاویه‌های مثلث';ref='فصل سوم، ص ۱';}
      else if(mode===2){const x=rand(35,145),rel=['متناظر','متناوب داخلی','متناوب خارجی','داخلی هم‌جهت'][rand(0,3)],r=solve('parallel_angle',{angle:x,relation:rel});q=`دو خط موازی با قاطع قطع شده‌اند. اگر یک زاویه ${x} درجه باشد، زاویهٔ ${rel} آن را با دلیل پیدا کن.`;a=r.answer;steps=r.steps;skill='زاویه‌های خطوط موازی';ref='فصل سوم سری دوم، ص ۱';}
      else if(mode===3){const n=rand(3,10),r=solve('polygon',{n});q=`برای یک چندضلعی منتظم ${n} ضلعی، محورهای تقارن را تعیین کن و تعداد قطرهای آن را حساب کن.`;a=`محورهای تقارن: ${n}؛ قطرها: ${r.answer}`;steps=[`در چندضلعی منتظم، تعداد محورهای تقارن برابر تعداد ضلع‌هاست: ${n}.`,...r.steps.slice(-1)];skill='محور تقارن و قطرهای چندضلعی';ref='فصل سوم، ص ۲';}
      else if(mode===4){const e=[30,36,40,45,60,72][rand(0,5)],r=solve('regular_polygon_from_angle',{angle:e,kind:'خارجی'});q=`زاویهٔ خارجی یک چندضلعی منتظم ${e} درجه است. تعداد ضلع‌ها را بیاب.`;a=r.answer;steps=r.steps;skill='تعداد ضلع از زاویهٔ خارجی';ref='فصل سوم سری دوم، ص ۱';}
      else if(mode===5){const angle=[48,60,72,80,100,120,132][rand(0,6)],r=solve('rhombus_diagonals',{angle_a:angle});q=`در لوزی ABCD، زاویهٔ A برابر ${angle} درجه است و قطرها در O همدیگر را قطع می‌کنند. زاویهٔ نیم‌شده در A و زاویهٔ AOB را پیدا کن.`;a=r.answer;steps=r.steps;skill='ویژگی قطرهای لوزی';ref='فصل سوم، ص ۱';}
      else if(mode===6){const angle=[36,48,60,72,90,100,120][rand(0,6)],r=solve('isosceles_triangle',{vertex_angle:angle});q=`در مثلث متساوی‌الساقین، زاویهٔ رأس ${angle} درجه است. دو زاویهٔ قاعده را بیاب و دلیل برابری آن‌ها را بنویس.`;a=r.answer;steps=r.steps;skill='زاویه‌های مثلث متساوی‌الساقین';ref='فصل سوم، ص ۲';}
      else {let aa,bb,cc,rr;do{aa=rand(20,150);bb=rand(20,150);cc=rand(20,150);try{rr=solve('quadrilateral',{a:aa,b:bb,c:cc});}catch{rr=null;}}while(!rr);q=`سه زاویهٔ یک چهارضلعی محدب ${aa}°، ${bb}° و ${cc}° هستند. زاویهٔ چهارم را حساب کن و توضیح بده چرا نوع چهارضلعی فقط از این اطلاعات تعیین نمی‌شود.`;a=rr.answer;steps=rr.steps;skill='زاویهٔ چهارضلعی و کفایت داده‌ها';ref='فصل سوم مجموعهٔ اصلی، ص ۱';}
    }else if(ch==='4'){
      const mode=level==='تکمیلی'?rand(0,4):rand(0,3);
      if(mode===0){const x=rand(-9,9),y=rand(-9,9),kind=['square_sum','square_difference','difference_squares'][rand(0,2)],r=solve('identity',{a:x,b:y,kind}),expr=kind==='square_sum'?'(a+b)²':kind==='square_difference'?'(a−b)²':'a²−b²';q=`با اتحاد مناسب مقدار ${expr} را برای a=${x} و b=${y} حساب کن.`;a=r.answer;steps=r.steps;skill='اتحادها';ref='فصل چهارم، ص ۱';}
      else if(mode===1){const x=rand(-8,12),aa=rand(2,8),b=rand(-12,12);let cc=rand(1,7);if(cc===aa)cc=aa===1?2:1;const d=(aa-cc)*x+b,r=solve('linear_equation',{a:aa,b,c:cc,d});q=`معادلهٔ ${aa}x + (${b}) = ${cc}x + (${d}) را حل و جواب را بررسی کن.`;a=r.answer;steps=r.steps;skill='معادلهٔ خطی دوطرفه';ref='فصل چهارم، ص ۲–۳';}
      else if(mode===2){const g=rand(2,8),c1=g*rand(2,8),c2=g*rand(2,8),ax=rand(1,3),ay=rand(0,3),az=rand(0,2),bx=rand(0,3),by=rand(1,3),bz=rand(0,2),r=solve('factor_monomials',{coef1:c1,x1:ax,y1:ay,z1:az,coef2:c2,x2:bx,y2:by,z2:bz});q=`عبارت ${r.originalExpression} را با خارج‌کردن عامل مشترک تجزیه کن.`;a=r.answer;steps=r.steps;skill='تجزیهٔ عبارت جبری';ref='فصل چهارم، ص ۱';}
      else if(mode===3){const vals={a:rand(-5,5),b:rand(-5,5),c:rand(-8,8),d:rand(-5,5),e:rand(-5,5),f:rand(-8,8),operation:rand(0,1)?'+':'−'},r=solve('combine_polynomials',vals);q=`چندجمله‌ای‌های (${vals.a}x²+${vals.b}x+${vals.c}) ${vals.operation} (${vals.d}x²+${vals.e}x+${vals.f}) را ساده کن.`;a=r.answer;steps=r.steps;skill='جمع و تفریق چندجمله‌ای‌ها';ref='فصل چهارم، ص ۱';}
      else {const expression='(x^2-1)^2+(-x^2+x+1)*((-x^2+x+1)+2*(x^2-1))',r=solve('simplify_algebra',{expression});q='اگر A=x²−۱ و B=−x²+x+۱ باشد، عبارت A²+B(B+2A) را برحسب x ساده کن.';a=r.answer;steps=r.steps;skill='ساده‌سازی نمادین عبارت‌های چندپرانتزی';ref='فصل چهارم، ص ۲';}
    }else{
      const mode=rand(0,3);
      if(mode===0){const v1=`${rand(-5,8)},${rand(-5,8)}`,v2=`${rand(-5,8)},${rand(-5,8)}`,coefficients=`${rand(-2,3)||1},${rand(-2,3)||1}`,r=solve('vector',{v1,v2,coefficients});q=`دو بردار (${v1}) و (${v2}) و ضرایب ${coefficients} داده شده‌اند. ترکیب خطی متناظر را حساب کن.`;a=r.answer;steps=r.steps;skill='ترکیب خطی بردارها';ref='فصل پنجم، ص ۱';}
      else if(mode===1){const x=rand(-8,8),y=rand(-8,8),axis=['محور طول‌ها','محور عرض‌ها','مبدأ مختصات','نیمساز ناحیهٔ اول و سوم','نیمساز ناحیهٔ دوم و چهارم'][rand(0,4)],r=solve('coordinate_reflection',{x,y,axis});q=`قرینهٔ نقطهٔ (${x}،${y}) را نسبت به ${axis} پیدا کن.`;a=r.answer;steps=r.steps;skill='قرینهٔ نقطه در دستگاه مختصات';ref='فصل پنجم، ص ۱';}
      else if(mode===2){const x=rand(-9,9),y=rand(-9,9),r=solve('coordinate_quadrant',{x,y});q=`نقطهٔ P=(${x}،${y}) در کدام ناحیه یا محور قرار دارد؟ دلیل را با علامت مختصه‌ها بیان کن.`;a=r.answer;steps=r.steps;skill='تشخیص ناحیهٔ مختصات';ref='فصل پنجم، ص ۱';}
      else {const k=[-3,-2,2,3][rand(0,3)],ux=rand(-5,5),uy=rand(-5,5),x=rand(-5,5),y=rand(-5,5),vx=k*x+ux,vy=k*y+uy,r=solve('vector_equation',{coefficient:k,u:`${ux},${uy}`,v:`${vx},${vy}`});q=`معادلهٔ برداری ${k}X + (${ux}،${uy}) = (${vx}،${vy}) را حل کن.`;a=r.answer;steps=r.steps;skill='حل معادلهٔ برداری';ref='فصل پنجم، ص ۲';}
    }
    let actual=type==='همه'?validTypes[rand(0,4)]:type;
    if(actual==='سناریومحور و خلاقانه'){
      const context={'1':'در بازی طراحی مسیر، امتیازها و حرکت‌های یک مهره به‌صورت عددهای گویا ثبت شده‌اند. ','2':'در سامانهٔ کدگذاری مدرسه باید ویژگی‌های عددی یک کد بررسی شود. ','3':'برای طراحی کف‌پوش یک فضای مدرسه، زاویه‌ها و تقارن قطعه‌ها اهمیت دارد. ','4':'در برنامه‌نویسی یک بازی، عبارت‌های جبری برای امتیاز و هزینه به کار رفته‌اند. ','5':'یک پهپاد نقشه‌بردار چند جابه‌جایی برداری انجام داده است. '}[ch];q=context+q;
    }
    if(actual==='کاربردی')q='یک مسئلهٔ کاربردی از مباحث کلاس: '+q;
    if(actual==='مفهومی و استدلالی'&&!q.includes('دلیل')&&!q.includes('توضیح'))q+=' روش و دلیل درستی پاسخ را توضیح بده.';
    if(actual==='چالشی و چندمرحله‌ای')q+=' سپس نتیجه را با روش دیگری بررسی کن یا شرط مسئله را توجیه کن.';
    return {source:'جزوه‌های استاد - الگوی تألیفی',source_title:'تمرین تألیفی بر اساس تیپ‌های جزوهٔ استاد',chapter_id:ch,chapter:chapters[ch],chapter_title:chapters[ch],lesson:skill,title:skill,level,question:q,answer:String(a),steps,question_type:actual,reference_page:ref,originality:'تألیفی بر اساس مهارت و ساختار تیپ‌های جزوه'};
  }
  function generateExam({chapter='همه',level='متوسط',count=10,questionType='همه'}={}){
    if(!Number.isInteger(count)||count<1||count>500)throw Error('تعداد سؤال باید بین ۱ تا ۵۰۰ باشد.');const items=[];for(let i=0;i<count;i++)items.push(generateQuestion(chapter,level,questionType));return items;
  }
  const sources=[
    {title:'فصل اول - عددهای صحیح و گویا، سری دوم',file:'chapter1_rational_exam_set2.pdf',chapter:'۱',pages:'۲ صفحه',skills:'عددهای گویا، محور، عملیات و کسرها'},
    {title:'فصل اول - دنباله‌ها و کسرهای پیشرفته، سری سوم',file:'chapter1_rational_advanced_set3.pdf',chapter:'۱',pages:'۴ صفحه',skills:'جمع دنباله، کسر تلسکوپی، سری‌ها'},
    {title:'فصل دوم - عددهای اول، مجموعهٔ اصلی',file:'chapter2_primes_core.pdf',chapter:'۲',pages:'۳ صفحه',skills:'آزمون اول‌بودن، غربال، شمارنده‌ها'},
    {title:'فصل دوم - عددهای اول، سری دوم',file:'chapter2_primes_set2.pdf',chapter:'۲',pages:'۲ صفحه',skills:'غربال، ب.م.م و ک.م.م'},
    {title:'فصل دوم - عددهای اول، سطح تیزهوشان',file:'chapter2_primes_tizhooshan_set3.pdf',chapter:'۲',pages:'۳ صفحه',skills:'شمارنده‌ها و استدلال ترکیبی'},
    {title:'فصل سوم - چندضلعی‌ها، مجموعهٔ اصلی',file:'chapter3_polygons_core.pdf',chapter:'۳',pages:'۳ صفحه',skills:'زاویه‌ها، تقارن و اثبات'},
    {title:'فصل سوم - چندضلعی‌ها، سری دوم',file:'chapter3_polygons_advanced_set2.pdf',chapter:'۳',pages:'۳ صفحه',skills:'کاشی‌کاری، چندضلعی منتظم و اثبات'},
    {title:'فصل چهارم - جبر و معادله',file:'chapter4_algebra_equations_set1.pdf',chapter:'۴',pages:'۴ صفحه',skills:'اتحاد، تجزیه، جایگذاری و معادله'},
    {title:'فصل پنجم - بردار و مختصات',file:'chapter5_vectors_coordinates_set1.pdf',chapter:'۵',pages:'۲ صفحه',skills:'مختصات، قرینه و ترکیب بردار'},
    {title:'آزمون مهرماه - باهنر ۱',file:'bahonar1_mehr_grade8_exam.pdf',chapter:'۱ تا ۳',pages:'۲ صفحه',skills:'آزمون ترکیبی و سؤال‌های تصویری'}
  ];
  window.AR_TEACHER_MATERIALS={solve,generateQuestion,generateExam,sources,chapters,validTypes};
})();
