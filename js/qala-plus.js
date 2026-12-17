/* qala coffe 2.0: club sandwiches, guest reviews and delivery at a time. Loaded after data.js, before coffee-app.js. */
(function(){
  'use strict';
  const V=window.QAVersions;if(!V)return;
  const advanced=V.current==='2.0',read=V.read,write=V.write;
  const strict=()=>window.__qalaStrict===true;
  const kz=()=>read('qc_lang','ru')==='kz',tr=(r,k)=>kz()?k:r;
  const ALG={'глютен':'глютен','молоко':'сүт','яйцо':'жұмыртқа','рыба':'балық','горчица':'қыша','кунжут':'күнжіт'};
  const BREADS=[['Белый','Ақ нан',0,['глютен']],['Цельнозерновой','Тұтас дәнді нан',100,['глютен']],['Без глютена','Глютенсіз нан',300,[]]];
  const EXTRAS=[['Сыр','Ірімшік',300,['молоко'],false],['Бекон','Бекон',400,[],true],['Яйцо','Жұмыртқа',200,['яйцо'],false],['Авокадо','Авокадо',500,[],false],['Халапеньо','Халапеньо',150,[],false]];
  const CLUBS=[
    {id:41,ru:'Клаб классический',kz:'Классикалық клаб',price:2200,veg:false,desc:['Три слоя тоста, курица и бекон.','Үш қабат тост, тауық пен бекон.'],parts:[['Курица','Тауық',[]],['Бекон','Бекон',[]],['Томат','Қызанақ',[]],['Салат','Салат жапырағы',[]],['Сыр чеддер','Чеддер ірімшігі',['молоко']],['Соус айоли','Айоли соусы',['яйцо']]]},
    {id:42,ru:'Клаб с индейкой',kz:'Күркетауық клабы',price:2400,veg:false,desc:['Индейка, свежие овощи и горчичный соус.','Күркетауық, жаңа көкөністер және қыша соусы.'],parts:[['Индейка','Күркетауық',[]],['Томат','Қызанақ',[]],['Огурец','Қияр',[]],['Салат','Салат жапырағы',[]],['Сыр','Ірімшік',['молоко']],['Горчичный соус','Қыша соусы',['горчица']]]},
    {id:43,ru:'Клаб с лососем',kz:'Лосось клабы',price:2900,veg:false,desc:['Слабосолёный лосось и сливочный сыр.','Сәл тұздалған лосось және кілегейлі ірімшік.'],parts:[['Лосось','Лосось',['рыба']],['Сливочный сыр','Кілегейлі ірімшік',['молоко']],['Огурец','Қияр',[]],['Салат','Салат жапырағы',[]],['Каперсы','Каперс',[]]]},
    {id:44,ru:'Вегги-клаб',kz:'Вегги-клаб',price:2000,veg:true,desc:['Без мяса и рыбы: овощи, авокадо и хумус.','Етсіз және балықсыз: көкөніс, авокадо және хумус.'],parts:[['Томат','Қызанақ',[]],['Огурец','Қияр',[]],['Авокадо','Авокадо',[]],['Салат','Салат жапырағы',[]],['Хумус','Хумус',['кунжут']]]},
    {id:45,ru:'Клаб BBQ',kz:'BBQ клабы',price:2700,veg:false,desc:['Говядина, чеддер и луковые кольца.','Сиыр еті, чеддер және пияз сақиналары.'],parts:[['Говядина','Сиыр еті',[]],['Сыр чеддер','Чеддер ірімшігі',['молоко']],['Лук фри','Қуырылған пияз',['глютен']],['Салат','Салат жапырағы',[]],['Соус BBQ','BBQ соусы',[]]]}
  ];
  const GUEST_REVIEWS=[
    ['Айгерим',5,'2026-12-10','Капучино как в Италии, бариста знает своё дело.','Капучино Италиядағыдай, бариста ісін біледі.'],
    ['Данияр',4,'2026-12-08','Клаб с индейкой сытный, но хотелось бы больше соуса.','Күркетауық клабы тойымды, бірақ соусы көбірек болса екен.'],
    ['Мария',5,'2026-12-05','Заказываю ко времени на обед — всегда привозят вовремя.','Түскі асқа уақытқа тапсырыс беремін — әрдайым уақытында әкеледі.'],
    ['Ерлан',3,'2026-12-01','Кофе хороший, но доставка шла почти час.','Кофе жақсы, бірақ жеткізу бір сағатқа жуық болды.'],
    ['Асель',5,'2026-11-28','Лучший раф в городе!','Қаладағы ең жақсы раф!'],
    ['Тимур',2,'2026-11-25','Перепутали заказ: вместо латте привезли капучино.','Тапсырысты шатастырды: латтенің орнына капучино әкелді.'],
    ['Жанар',4,'2026-11-20','Уютно и быстро, сырники отличные.','Жайлы әрі тез, сүзбе құймақ керемет.'],
    ['Олжас',5,'2026-11-16','Вегги-клаб — открытие года.','Вегги-клаб — жылдың ашылуы.'],
    ['Дина',4,'2026-11-12','Цены выше средних, но качество того стоит.','Бағасы орташадан жоғары, бірақ сапасы тұрарлық.'],
    ['Алихан',5,'2026-11-08','Матча латте без горечи, как я люблю.','Матча латте ащы емес, мен ұнататындай.']
  ].map(([author,stars,date,ru,kzText])=>({author,stars,date,text:{ru,kz:kzText}}));
  const club=id=>CLUBS.find(c=>c.id===Number(id));
  const partKz=(c,ru)=>(c.parts.find(p=>p[0]===ru)||[ru,ru])[1];
  const extraKz=ru=>(EXTRAS.find(e=>e[0]===ru)||[ru,ru])[1];
  const breadKz=ru=>(BREADS.find(b=>b[0]===ru)||[ru,ru])[1];
  if(advanced&&typeof PRODUCTS!=='undefined'&&!PRODUCTS.some(p=>p.id===41)){
    CLUBS.forEach((c,i)=>PRODUCTS.push({id:c.id,name:{ru:c.ru,kz:c.kz},desc:{ru:c.desc[0],kz:c.desc[1]},price:c.price,category:'club',img:'img/sandwich.svg',pop:7+i%2,hit:i===0,inStock:true,diet:'regular',allergens:[...new Set(['глютен',...c.parts.flatMap(p=>p[2])])].map(a=>`${a} / ${ALG[a]}`),nutrition:{calories:520+i*40},ingredients:{ru:c.parts.map(p=>p[0]).join(', '),kz:c.parts.map(p=>p[1]).join(', ')},volumes:{S:0,M:0,L:0},catalogVolume:0,club:true}));
  }

  /* ---------- club: price and composition of a cart line ---------- */
  function extrasSum(extras){return Object.entries(extras||{}).reduce((s,[n,q])=>s+(EXTRAS.find(e=>e[0]===n)?.[2]||0)*q,0);}
  function clubDelta(item){
    const c=club(item.id),x=item.club;if(!c||!x)return 0;
    let delta=(BREADS.find(b=>b[0]===x.bread)?.[2]||0)+extrasSum(x.extras);
    if(!strict()&&c.id===42)delta-=150*(x.removed||[]).length;
    return delta;
  }
  function clubDetails(item){
    const c=club(item.id),x=item.club;if(!c||!x)return '';
    const bread=!strict()&&c.id===42?'Белый':x.bread;
    const out=[`${tr('Хлеб','Нан')}: ${tr(bread,breadKz(bread))}`];
    if((x.removed||[]).length)out.push(`${tr('без','жоқ')}: ${x.removed.map(n=>tr(n,partKz(c,n))).join(', ')}`);
    const ex=Object.entries(x.extras||{}).filter(([,q])=>q>0);
    if(ex.length)out.push('+ '+ex.map(([n,q])=>tr(n,extraKz(n))+(q>1?' ×'+q:'')).join(', '));
    return out.join(' · ');
  }
  function sameClub(a,b){
    if(a.id!==b.id||!a.club||!b.club)return false;
    const key=(x,withRemoved)=>JSON.stringify([x.bread,withRemoved?[...(x.removed||[])].sort():[],Object.entries(x.extras||{}).filter(([,q])=>q>0).sort()]);
    const withRemoved=strict()||a.id!==43;
    return key(a.club,withRemoved)===key(b.club,withRemoved);
  }

  /* ---------- pages ---------- */
  function pages(ctx){
    const {esc,money,toast,log,saveCart,cart,$}=ctx;
    const out={};
    out.club=el=>{
      if(!advanced){location.replace('menu.html');return;}
      const c=club(new URLSearchParams(location.search).get('id'));
      if(!c){
        el.innerHTML=`<section class="section"><div class="section-head"><div><span class="eyebrow">CLUB SANDWICH</span><h1>${tr('Клаб-сэндвичи','Клаб-сэндвичтер')}</h1></div><span class="coffee-sticker">${CLUBS.length}</span></div><p>${tr('Собери свой: убери лишнее из состава, добавь добавки и выбери хлеб.','Өзіңдікін жина: құрамнан артығын алып таста, қоспа қос, нан таңда.')}</p><div class="menu-grid">${CLUBS.map(c=>`<article class="card"><a class="card-img" href="club.html?id=${c.id}"><img src="img/sandwich.svg" alt="${esc(tr(c.ru,c.kz))}"></a><div class="card-body"><h3><a href="club.html?id=${c.id}">${esc(tr(c.ru,c.kz))}</a></h3><p class="muted">${esc(tr(c.parts.map(p=>p[0]).join(', '),c.parts.map(p=>p[1]).join(', ')))}</p><div class="card-foot"><strong class="price">${money(c.price)}</strong><a class="btn btn-small" href="club.html?id=${c.id}">${tr('Собрать','Жинау')}</a></div></div></article>`).join('')}</div></section>`;
        return;
      }
      const kept=new Set(c.parts.map(p=>p[0])),extras={};let bread='Белый';
      const limit=!strict()&&c.id===43?3:2,offered=EXTRAS.filter(e=>strict()||c.id!==44?!(c.veg&&e[4]):true);
      el.innerHTML=`<section class="section club-page"><a href="club.html">← ${tr('Клаб-сэндвичи','Клаб-сэндвичтер')}</a><div class="product"><div class="product-img"><img src="img/sandwich.svg" alt="${esc(tr(c.ru,c.kz))}"></div><div class="product-info"><span class="eyebrow">CLUB SANDWICH</span><h1>${esc(tr(c.ru,c.kz))}</h1><p>${esc(tr(c.desc[0],c.desc[1]))}</p>
        <label>${tr('Хлеб','Нан')}<select id="club-bread">${BREADS.map(b=>`<option value="${b[0]}">${esc(tr(b[0],b[1]))}${b[2]?` +${b[2]} ₸`:''}</option>`).join('')}</select></label>
        <fieldset class="club-box"><legend>${tr('Состав — сними галочку, чтобы убрать','Құрамы — алып тастау үшін белгіні алып таста')}</legend>${c.parts.map(p=>`<label class="check"><input type="checkbox" data-part="${esc(p[0])}" checked> ${esc(tr(p[0],p[1]))}</label>`).join('')}</fieldset>
        <fieldset class="club-box"><legend>${tr('Добавки','Қоспалар')}</legend>${offered.map(e=>`<div class="club-extra"><span>${esc(tr(e[0],e[1]))} +${e[2]} ₸</span><button type="button" class="btn btn-ghost btn-small" data-less="${e[0]}" aria-label="${tr('Меньше','Азайту:')} ${esc(tr(e[0],e[1]))}">−</button><output data-testid="count-${e[0]}">0</output><button type="button" class="btn btn-ghost btn-small" data-more="${e[0]}" aria-label="${tr('Добавить','Қосу:')} ${esc(tr(e[0],e[1]))}">+</button></div>`).join('')}</fieldset>
        <p class="food-facts" data-testid="club-allergens"></p><p class="err" data-testid="club-message" id="club-message" aria-live="polite"></p>
        <div class="buy"><strong class="price big" data-testid="club-price" id="club-price"></strong><button class="btn" id="club-add">${tr('Добавить в корзину','Себетке қосу')}</button></div></div></div></section>`;
      const draw=()=>{
        const shownExtras=Object.fromEntries(Object.entries(extras).filter(([n])=>strict()||c.id!==41||n!=='Авокадо'));
        const removed=c.parts.map(p=>p[0]).filter(n=>!kept.has(n));
        $('club-price').textContent=money(c.price+clubDelta({id:c.id,club:{bread,removed,extras:shownExtras}}));
        const parts=!strict()&&c.id===41?c.parts:c.parts.filter(p=>kept.has(p[0]));
        const set=new Set([...BREADS.find(b=>b[0]===bread)[3],...parts.flatMap(p=>p[2]),...Object.entries(extras).filter(([,q])=>q>0).flatMap(([n])=>EXTRAS.find(e=>e[0]===n)[3])]);
        const list=[...set].map(a=>tr(a,ALG[a]));
        el.querySelector('[data-testid="club-allergens"]').textContent=`${tr('Аллергены','Аллергендер')}: ${list.join(', ')||tr('нет','жоқ')}`;
        offered.forEach(e=>{const q=extras[e[0]]||0;el.querySelector(`[data-testid="count-${e[0]}"]`).textContent=q;el.querySelector(`[data-more="${e[0]}"]`).disabled=q>=limit;el.querySelector(`[data-less="${e[0]}"]`).disabled=q<=0;});
      };
      $('club-bread').onchange=e=>{bread=e.target.value;draw();};
      el.querySelectorAll('[data-part]').forEach(box=>box.onchange=()=>{
        const n=box.dataset.part;$('club-message').textContent='';
        if(box.checked)kept.add(n);
        else if(kept.size-1<2&&(strict()||c.id!==45)){box.checked=true;$('club-message').textContent=tr('Оставь в составе хотя бы 2 ингредиента','Құрамда кемінде 2 ингредиент қалдыр');}
        else kept.delete(n);
        draw();
      });
      el.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{const n=b.dataset.more;extras[n]=Math.min(limit,(extras[n]||0)+1);draw();});
      el.querySelectorAll('[data-less]').forEach(b=>b.onclick=()=>{const n=b.dataset.less;extras[n]=Math.max(0,(extras[n]||0)-1);draw();});
      $('club-add').onclick=()=>{
        const removed=c.parts.map(p=>p[0]).filter(n=>!kept.has(n));
        const next={id:c.id,size:'M',syrup:false,syrupType:'',milk:'regular',combo:false,qty:1,club:{bread,removed,extras:Object.fromEntries(Object.entries(extras).filter(([,q])=>q>0))}};
        const items=cart(),same=items.find(i=>sameClub(i,next));
        if(same)same.qty=Math.min(10,same.qty+1);else items.push(next);
        saveCart(items);log('cart.item.added',{productId:c.id,qty:1,configuration:next.club});toast(tr('Добавлено в корзину','Себетке қосылды'));
      };
      draw();
    };
    out.reviews=el=>{
      if(!advanced){location.replace('menu.html');return;}
      let filter='all',sort='new';
      el.innerHTML=`<section class="section guest-reviews"><span class="eyebrow">WHAT GUESTS SAY</span><h1>${tr('Отзывы гостей','Қонақтар пікірі')}</h1>
        <p class="rating-line"><strong class="coffee-sticker" data-testid="rating-average" id="rating-average"></strong> <span>${tr('из 5','5-тен')}</span> · <span data-testid="reviews-count" id="reviews-count"></span></p>
        <div class="toolbar"><label>${tr('Показать','Көрсету')} <select id="rv-filter"><option value="all">${tr('Все оценки','Барлық баға')}</option>${[5,4,3,2,1].map(n=>`<option value="${n}">${n} ★</option>`).join('')}</select></label><label>${tr('Сортировка','Сұрыптау')} <select id="rv-sort"><option value="new">${tr('Сначала новые','Алдымен жаңалары')}</option><option value="high">${tr('Сначала высокие','Алдымен жоғарылары')}</option><option value="low">${tr('Сначала низкие','Алдымен төмендері')}</option></select></label></div>
        <div id="rv-list" class="rv-list"></div>
        <h2>${tr('Оставить отзыв','Пікір қалдыру')}</h2><form id="rv-form" class="form" novalidate><label>${tr('Имя','Аты')}<input id="rv-name" autocomplete="off"></label><label>${tr('Ваша оценка','Сіздің бағаңыз')}<select id="rv-stars"><option value="">${tr('Выбери оценку','Бағаны таңда')}</option>${[5,4,3,2,1].map(n=>`<option value="${n}">${n} ★</option>`).join('')}</select></label><label>${tr('Текст отзыва','Пікір мәтіні')}<textarea id="rv-text" maxlength="500"></textarea></label><p class="err" data-testid="form-error" id="rv-error" aria-live="polite"></p><button class="btn">${tr('Отправить отзыв','Пікірді жіберу')}</button><p data-testid="form-success" id="rv-success" data-testid="form-success" role="status"></p></form></section>`;
      const all=()=>read('qc_guest_reviews',[]).concat(GUEST_REVIEWS);
      const day=d=>{const today=new Date().toLocaleDateString('en-CA');return d===today?tr('сегодня','бүгін'):d.split('-').reverse().join('.');};
      const draw=()=>{
        const list=all(),forAverage=strict()?list:list.filter(r=>r.stars>1);
        const avg=forAverage.reduce((s,r)=>s+r.stars,0)/Math.max(1,forAverage.length);
        $('rating-average').textContent=avg.toFixed(1).replace('.',',');
        $('reviews-count').textContent=`${tr('Отзывов','Пікірлер')}: ${list.length}`;
        let shown=list.filter(r=>filter==='all'||(strict()?r.stars===Number(filter):r.stars>=Number(filter)));
        const byDate=(a,b)=>b.date.localeCompare(a.date)||(b.seq||0)-(a.seq||0);
        if(sort==='new')shown.sort(byDate);
        else if(sort==='high')shown.sort((a,b)=>b.stars-a.stars||byDate(a,b));
        else shown.sort((a,b)=>(!strict()&&(Boolean(b.mine)-Boolean(a.mine)))||a.stars-b.stars||byDate(a,b));
        $('rv-list').innerHTML=shown.map(r=>`<article class="rv" data-testid="review"><p><strong>${esc(r.author)}</strong> · <span data-testid="review-stars">${tr('Оценка','Баға')}: ${r.stars}</span> <span aria-hidden="true">${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}</span> · <span class="muted">${day(r.date)}</span></p><p>${esc(typeof r.text==='string'?r.text:r.text[kz()?'kz':'ru'])}</p></article>`).join('')||`<p>${tr('Отзывов с такой оценкой нет','Мұндай бағамен пікір жоқ')}</p>`;
      };
      $('rv-filter').onchange=e=>{filter=e.target.value;draw();};
      $('rv-sort').onchange=e=>{sort=e.target.value;draw();};
      $('rv-form').onsubmit=e=>{
        e.preventDefault();const name=$('rv-name').value.trim(),text=$('rv-text').value.trim();let stars=$('rv-stars').value;const errors=[];
        if(name.length<(strict()?2:1)||name.length>40)errors.push(tr('Имя: от 2 до 40 символов','Аты: 2-ден 40 таңбаға дейін'));
        if(!stars){if(strict())errors.push(tr('Выбери оценку','Бағаны таңда'));else stars='5';}
        if((strict()?text.length<10:text.length<=10)||text.length>500)errors.push(tr('Отзыв: от 10 до 500 символов','Пікір: 10-нан 500 таңбаға дейін'));
        $('rv-error').textContent=errors.join('. ');$('rv-success').textContent='';
        if(errors.length){log('review.rejected',{errors:errors.length});return;}
        const mine=read('qc_guest_reviews',[]);mine.unshift({author:name,stars:Number(stars),text,date:new Date().toLocaleDateString('en-CA'),mine:true,seq:Date.now()});write('qc_guest_reviews',mine);
        $('rv-form').reset();$('rv-success').textContent=tr('Спасибо! Отзыв опубликован','Рақмет! Пікір жарияланды');log('review.published',{stars:Number(stars)});draw();
      };
      draw();
    };
    return out;
  }

  /* ---------- checkout: delivery as soon as possible or at a time today ---------- */
  const pad=n=>String(n).padStart(2,'0'),toMin=s=>{const [h,m]=String(s||'').split(':').map(Number);return Number.isFinite(h)&&Number.isFinite(m)?h*60+m:null;},fmt=m=>`${pad(Math.floor(m/60))}:${pad(m%60)}`;
  const realNow=()=>{const d=new Date();return fmt(d.getHours()*60+d.getMinutes());};
  let touchedSlot=false;
  function slots(now){
    const n=toMin(now)??toMin(realNow());let start=n+60;
    start=!strict()&&start%30?start-start%30:Math.ceil(start/30)*30;start=Math.max(start,8*60);
    const end=strict()?21*60+30:22*60,list=[];for(let t=start;t<=end;t+=30)list.push(fmt(t));
    if(!list.length&&!strict())return{list:['08:00','08:30','09:00','09:30','10:00'],late:true};
    return{list,late:false};
  }
  const when={
    html(){touchedSlot=false;const now=new URLSearchParams(location.search).get('now')||realNow();return `<fieldset class="when-box"><legend>${tr('Когда доставить','Қашан жеткізу')}</legend><label class="check"><input type="radio" name="when" value="asap" checked> ${tr('Как можно скорее','Мүмкіндігінше тез')}</label><label class="check"><input type="radio" name="when" value="slot"> ${tr('Ко времени','Уақытқа')}</label><label>${tr('Время доставки','Жеткізу уақыты')}<select id="f-slot" disabled></select></label><p class="note" id="slot-note" data-testid="slot-note"></p><label class="when-now">${tr('Учебное время','Оқу уақыты')}<input id="f-now" type="time" value="${now}"></label><span class="err" data-error="when" data-testid="when-error"></span></fieldset>`;},
    bind($){
      const fill=()=>{const s=$('f-slot'),{list}=slots($('f-now').value),keep=s.value;s.innerHTML=list.map(t=>`<option>${t}</option>`).join('');if(list.includes(keep))s.value=keep;const slot=document.querySelector('input[name="when"]:checked').value==='slot';s.disabled=!slot||!list.length;$('slot-note').textContent=!list.length?tr('Сегодня ко времени заказать уже нельзя — выбери «Как можно скорее»','Бүгін уақытқа тапсырыс беру мүмкін емес — «Мүмкіндігінше тез» таңда'):'';};
      document.querySelectorAll('input[name="when"]').forEach(r=>r.onchange=()=>{if(r.value==='slot'&&r.checked)touchedSlot=true;fill();});
      $('f-now').onchange=fill;$('f-now').oninput=fill;fill();
    },
    mode(){return document.querySelector('input[name="when"]:checked')?.value||'asap';},
    check($){
      if(when.mode()!=='slot')return '';
      const s=$('f-slot');if(!s.options.length)return tr('Сегодня ко времени заказать уже нельзя','Бүгін уақытқа тапсырыс беру мүмкін емес');if(!s.value)return tr('Выбери время доставки','Жеткізу уақытын таңда');
      const today=new Date().toLocaleDateString('en-CA');
      if($('f-date').value&&$('f-date').value!==today&&strict())return tr('Ко времени — только на сегодня','Уақытқа — тек бүгінге');
      return '';
    },
    text($){
      const slot=$('f-slot')?.value,label=time=>`${tr('сегодня к','бүгін')} ${time}${kz()?' дейін':''}`;
      if(when.mode()==='slot')return label(!strict()&&/:30$/.test(slot)?slot.replace(':30',':00'):slot);
      if(!strict()&&touchedSlot&&slot)return label(slot);
      return tr('как можно скорее','мүмкіндігінше тез');
    }
  };
  window.QAPlus=Object.freeze({clubs:CLUBS,isClub:id=>Boolean(club(id)),clubDelta,clubDetails,sameClub,pages,when});
})();
