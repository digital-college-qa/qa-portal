const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const load=file=>import(pathToFileURL(path.join(__dirname,'../barista',file)).href+'?v=6');
/* Полный снимок смены: им проверяем, что пауза и повтор ничего не меняют. */
const snap=shift=>JSON.stringify([shift.p,shift.stash||shift.w]);
const plain=x=>JSON.parse(JSON.stringify(x));

/* Бот работает теми же действиями, что и игрок. source: по чеку или по планшету. */
function bot(shift,orders){
  const {SHOT,FULL,RECIPE,level}=orders;
  const step=(until,max=60)=>{for(let t=0;t<max&&!until();t+=.02)shift.tick(.02);assert.ok(until(),'не дождались');};
  const go=(held,target)=>assert.ok(shift.drop(held,target),JSON.stringify(held)+' → '+target);
  function cook(line,opts={}){
    const w=shift.w;
    go({k:'new',size:opts.size||line.size},'spout0');
    const cup=shift.cupAt('spout0'),id=cup.id,ref={k:'cup',id};
    step(()=>w.pf[0].fresh&&w.pf[0].at==='stand');
    go({k:'pf',i:0},'group0');shift.toggleGroup(0);step(()=>cup.coffee>=SHOT);shift.toggleGroup(0);
    if(line.drink==='americano'){go(ref,'water');shift.toggleWater();step(()=>level(cup)>=FULL);shift.toggleWater();}
    else{
      go({k:'carton',type:line.milk},'pitcher');
      if(line.drink==='raf'){go(ref,'pitcher');go({k:'pitcher'},'syrup');shift.pumpSyrup();step(()=>shift.w.pump===0);}
      else go(ref,'m0');
      go({k:'pitcher'},'steam');shift.holdSteam(true);
      const [a,b]=RECIPE[line.drink].foam;step(()=>shift.w.pitcher.foam>=(a+b)/2);shift.holdSteam(false);
      go({k:'pitcher'},'cup:'+id);shift.holdPour(true);step(()=>level(cup)>=FULL);shift.holdPour(false);step(()=>shift.w.pitcher.at==='rest');
      if(line.syrup){go(ref,'syrup');shift.pumpSyrup();step(()=>shift.w.pump===0);}
    }
    go(ref,'tray');return cup;
  }
  const accept=()=>{step(()=>shift.w.story==='intro'||shift.w.orders.some(o=>o.state==='offered'),40);
    if(shift.w.story==='intro'){shift.startStory();step(()=>shift.w.orders.some(o=>o.state==='offered'));}
    const o=shift.w.orders.find(o=>o.state==='offered');shift.accept(o.id);shift.activate(o.id);
    step(()=>!shift.guest(o.guestId).walk);return o;};
  const hand=o=>{shift.activate(o.id);go({k:'tray'},'guest:'+o.guestId);};
  const each=(lines,fn)=>lines.forEach(l=>{for(let i=0;i<l.qty;i++)fn(l);});
  return {step,go,cook,accept,hand,each};
}

test('the tilted pitcher pours from the lowered spout into every cup, including the syrup station',async()=>{
  const {CUP,SPOT,pourPose}=await load('art.js');
  for(const size of Object.keys(CUP))for(const at of ['m0','m1','syrup']){
    const [x,y]=SPOT[at],cup={size,at},rim=y-CUP[size].h;
    for(const amount of [1.6,1.25,0.85,0.02]){
      let prevY=-Infinity;
      for(const progress of [0,.15,.4,.65,.85,1]){
        const p=pourPose(cup,amount,progress);
        assert.ok(p.x<p.spoutX&&p.spoutX<x,'носик со стороны стакана');
        assert.ok(p.spoutX>x-CUP[size].w,'струя внутри горлышка');
        assert.ok(p.spoutY>prevY&&p.spoutY<rim,'носик опускается и не задевает стакан');
        // Возвращаем начало струи в координаты рисунка питчера.
        const dx=p.spoutX-p.x,dy=p.spoutY-p.y+60;
        assert.ok(Math.abs(dx*Math.cos(p.tilt)+dy*Math.sin(p.tilt)-70)<1e-6);
        assert.ok(Math.abs(dy*Math.cos(p.tilt)-dx*Math.sin(p.tilt)+59)<1e-6);
        prevY=p.spoutY;
      }
    }
  }
});

test('the stream stops and the pitcher returns if the milk runs out first',async()=>{
  const orders=await load('orders.js'),{Shift}=await load('world.js'),sh=new Shift({seed:7}),b=bot(sh,orders);
  b.accept();b.go({k:'new',size:'L'},'m1');b.go({k:'carton',type:'oat'},'pitcher');
  const cup=sh.cupAt('m1');
  sh.w.pitcher.amt=.04;
  b.go({k:'pitcher'},'cup:'+cup.id);sh.holdPour(true);sh.drain();
  b.step(()=>!sh.w.pour);
  assert.equal(sh.w.pitcher.amt,0);assert.ok(cup.milk>0&&cup.milkType==='oat');
  assert.equal(sh.drain().filter(e=>e.type==='empty').length,1);
  b.step(()=>sh.w.pitcher.at==='rest');
  assert.equal(sh.holdPour(true),false);
});

test('screens repeat exactly and show at most one inaccuracy under its own condition',async()=>{
  const {buildOrder,orderBase,line,STORY_47,nextOrder,newDirector,KINDS,UNLOCK}=await load('orders.js');
  const story=buildOrder(STORY_47);
  assert.equal(story.no,47);assert.equal(story.total,2400);assert.equal(story.lines[0].qty,2);
  assert.equal(story.screens.tablet.lines[0].qty,1);assert.equal(story.screens.tablet.no,47);
  assert.equal(buildOrder({...STORY_47,lines:[line('cappuccino')]}).defect,null);
  assert.equal(buildOrder({no:68,guest:'courier',lines:[line('americano')]}).screens.board.no,86);
  const seen=new Set();let total=0,defects=0;
  for(let seed=1;seed<=40;seed++){
    const d=newDirector(seed);let last=null,gap=0;const gaps=[];
    for(let n=0;n<200;n++){
      const o=nextOrder(d);total++;gap++;
      assert.deepEqual(plain(buildOrder(orderBase(o))),plain(o),'повтор совпадает с исходным заказом');
      const wrong=[];
      o.lines.forEach((l,i)=>{const s=o.screens.tablet.lines[i];if(s.drink!==l.drink)wrong.push('drink');else for(const f of ['size','qty','milk','syrup'])if(s[f]!==l[f])wrong.push(f);});
      if(o.screens.labels.some(s=>s.size!==o.lines[s.line].size))wrong.push('size');
      if(o.screens.board.no!==o.no)wrong.push('board');
      assert.equal(wrong.length,o.defect?1:0,JSON.stringify(o));
      for(const l of o.lines){
        if(n<UNLOCK.latte)assert.notEqual(l.drink,'latte');
        if(n<UNLOCK.sizes)assert.equal(l.size,'M');
        if(n<UNLOCK.syrup)assert.equal(l.syrup,null);
        if(n<UNLOCK.oat)assert.notEqual(l.milk,'oat');
        if(n<UNLOCK.raf)assert.notEqual(l.drink,'raf');
      }
      if(n===2)assert.equal(o.defect.kind,'qty');
      if(o.defect){defects++;seen.add(o.defect.kind);assert.notEqual(o.defect.kind,last,'один вид не идёт подряд');last=o.defect.kind;if(n>2)gaps.push(gap);gap=0;}
    }
    assert.ok(new Set(gaps).size>1&&Math.min(...gaps)>=2&&Math.max(...gaps)<=7,'интервалы '+gaps);
  }
  assert.equal(seen.size,KINDS.length);
  const rate=total/defects;assert.ok(rate>4&&rate<5,'в среднем одна неточность на '+rate.toFixed(2));
});

test('comparison accepts only the two values that really differ',async()=>{
  const {buildOrder,comparePick,STORY_47}=await load('orders.js');
  const o=buildOrder(STORY_47),v=(field,value,line=0)=>({field,value,line});
  assert.equal(comparePick(o,'tablet',v('qty',2),v('qty',1)),'found');
  assert.equal(comparePick(o,'tablet',v('size','M'),v('size','M')),'same');
  assert.equal(comparePick(o,'tablet',v('qty',2),v('size','M')),'different-fields');
  assert.equal(comparePick(o,'label',v('qty',2),v('qty',1)),'other-line');
});

test('order 47: one cup is returned with the receipt, the second completes it; two cups catch the bus',async()=>{
  const orders=await load('orders.js'),{Shift}=await load('world.js');
  for(const attentive of [false,true]){
    const shift=new Shift({seed:7}),b=bot(shift,orders);
    for(let i=0;i<2;i++){const o=b.accept();assert.equal(o.defect,null);b.each(o.lines,b.cook);b.hand(o);}
    assert.equal(shift.p.served,2);
    const o=b.accept(),screen=plain(o.screens);assert.equal(o.no,47);
    if(attentive){shift.markFound(o.id);assert.equal(shift.p.found,1);b.each(o.lines,b.cook);b.hand(o);}
    else{
      const cup=b.cook(o.screens.tablet.lines[0]);shift.drain();b.hand(o);
      const e=shift.drain().find(e=>e.type==='rejected');
      assert.equal(e.verdict.problem.field,'missing');assert.equal(e.verdict.misled,true);
      assert.deepEqual(shift.tray(o.id).map(c=>c.id),[cup.id],'первый стакан остался на подносе');
      assert.deepEqual(plain(o.screens),screen);
      b.cook(o.lines[0]);b.hand(o);
    }
    assert.equal(shift.p.served,3);
    const saule=shift.w.guests.find(g=>g.key==='saule');
    assert.equal(!!saule.rides,attentive);
    for(const cup of [saule.drinkCup,saule.secondCup]){
      assert.equal(cup.size,'M');assert.ok(cup.foam>0&&cup.coffee>0&&cup.milk>0);
    }
    b.step(()=>shift.w.orders.some(o=>o.state==='offered'),30);
  }
});

test('a correct order made wrong by the player can be fixed one cup at a time',async()=>{
  const orders=await load('orders.js'),{Shift}=await load('world.js'),shift=new Shift({seed:3}),b=bot(shift,orders);
  shift.startReplay({no:52,guest:'courier',channel:'desk',lines:[orders.line('americano'),orders.line('latte')]});
  const o=shift.order();b.step(()=>!shift.guest(o.guestId).walk);
  const good=b.cook(o.lines[0]),bad=b.cook(o.lines[1],{size:'S'});
  shift.drain();b.hand(o);
  const {verdict}=shift.drain().find(e=>e.type==='rejected');
  assert.deepEqual(plain(verdict.problem),{field:'size',expected:'M',got:'S',line:1,cup:bad.id});assert.equal(verdict.misled,false);
  b.go({k:'cup',id:bad.id},'bin');assert.deepEqual(shift.tray(o.id).map(c=>c.id),[good.id]);
  b.cook(o.lines[1]);b.hand(o);
  assert.equal(shift.w.orders.length,0);assert.equal(shift.p.tips,0,'повтор не начисляет чаевые');assert.equal(shift.p.history.length,0);
});

test('every inaccuracy: following the screen is explained, following the receipt is accepted unmarked',async()=>{
  const orders=await load('orders.js'),{Shift}=await load('world.js'),{line}=orders;
  const cases={
    qty:{no:50,guest:'courier',channel:'phone',lines:[line('americano','S',2)]},
    size:{no:51,guest:'courier',channel:'phone',lines:[line('latte','L')]},
    syrup:{no:52,guest:'courier',channel:'phone',edit:'syrup-removed',lines:[line('latte','M')]},
    milk:{no:53,guest:'courier',channel:'phone',edit:'milk-changed',lines:[line('cappuccino','M',1,'oat')]},
    drink:{no:54,guest:'courier',channel:'phone',lines:[line('cappuccino'),line('americano')]},
    board:{no:68,guest:'courier',channel:'desk',lines:[line('americano')]},
  };
  assert.deepEqual(Object.keys(cases),plain(orders.KINDS));
  for(const [kind,base]of Object.entries(cases)){
    const shift=new Shift({seed:1}),b=bot(shift,orders);
    const start=()=>{shift.startReplay(base);const o=shift.order();assert.equal(o.defect.kind,kind);b.step(()=>!shift.guest(o.guestId).walk);return o;};
    if(kind!=='board'){
      const o=start(),lines=kind==='size'?[line('latte','M')]:o.screens.tablet.lines;
      b.each(lines,b.cook);shift.drain();b.hand(o);
      const e=shift.drain().find(e=>e.type==='rejected');assert.ok(e?.verdict.misled,kind);
    }
    const o=start();b.each(o.lines,b.cook);shift.drain();b.hand(o);
    assert.ok(shift.drain().some(e=>e.type==='served'),kind);
  }
});

test('nothing moves without tick, and switching orders keeps every cup',async()=>{
  const orders=await load('orders.js'),{Shift}=await load('world.js');
  const shift=new Shift({seed:9,progress:{...(await load('world.js')).newProgress(),served:14}}),b=bot(shift,orders);
  const first=b.accept(),second=b.accept();
  shift.activate(first.id);b.go({k:'new',size:'M'},'spout0');b.go({k:'pf',i:0},'group0');shift.toggleGroup(0);
  shift.activate(second.id);b.go({k:'new',size:'L'},'c0');
  for(let i=0;i<50;i++)shift.tick(.02);
  const frozen=snap(shift);
  shift.nextLabel();orders.comparePick(first,'tablet',{field:'no',value:1},{field:'no',value:1});shift.activate(first.id);shift.activate(second.id);
  assert.equal(snap(shift),frozen);
  assert.ok(shift.cupAt('spout0').coffee>.05);assert.equal(shift.cupAt('spout0').order,first.id);assert.equal(shift.cupAt('c0').order,second.id);
  const before=snap(shift);shift.startReplay({no:47,guest:'saule',channel:'phone',story:'47',lines:[orders.line('cappuccino','M',2)]});
  for(let i=0;i<100;i++)shift.tick(.05);
  assert.equal(snap(shift),before,'своя очередь ждёт, пока идёт повтор');shift.endReplay();assert.equal(snap(shift),before);
});

test('guests keep coming after the hundredth order and nothing piles up',async()=>{
  const orders=await load('orders.js'),{Shift}=await load('world.js');
  const shift=new Shift({seed:20261223}),b=bot(shift,orders);let most=0,served=0;
  while(shift.p.served<160){
    const o=b.accept();b.each(o.lines,b.cook);b.hand(o);served++;
    assert.equal(shift.p.served,served);
    const w=shift.w;most=Math.max(most,w.guests.length);
    assert.ok(w.orders.length<=5&&w.cups.length<=12&&shift.p.history.length<=10&&shift.drain().length<=60);
  }
  assert.ok(most<=9,'гостей одновременно '+most);
  assert.ok(snap(shift).length<30000,'сохранение '+snap(shift).length);
  b.accept();
});

test('busy mode: a guest may leave, the place is freed and the next one comes; calm mode never expires',async()=>{
  const orders=await load('orders.js'),{Shift,newProgress}=await load('world.js');
  const shift=new Shift({seed:4,progress:{...newProgress(),served:6,calm:false}}),b=bot(shift,orders),o=b.accept();
  b.go({k:'new',size:'M'},'c0');
  for(let i=0;i<60*400&&shift.order(o.id);i++)shift.tick(1/60);
  assert.equal(shift.order(o.id),null);assert.equal(shift.w.cups.length,0);b.accept();
  const calm=new Shift({seed:4,progress:{...newProgress(),served:6}}),c=bot(calm,orders),x=c.accept();
  for(let i=0;i<20*900;i++)calm.tick(.05);
  assert.ok(calm.order(x.id));assert.ok(calm.w.guests.length<=5);
});

test('three save slots keep only progress; a new start is always clean',async()=>{
  const data=new Map(),store={getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
  Object.defineProperty(globalThis,'localStorage',{value:store,configurable:true,writable:true});
  const orders=await load('orders.js'),{Shift,newProgress}=await load('world.js'),saves=await load('saves.js');
  assert.deepEqual(saves.SLOTS,[1,2,3]);assert.equal(saves.any(),false);
  const shift=new Shift({seed:7}),b=bot(shift,orders);
  for(let i=0;i<4;i++){const o=b.accept();b.each(o.lines,b.cook);b.hand(o);}
  b.accept();b.go({k:'new',size:'M'},'c0');
  assert.ok(saves.write(2,shift.p));assert.equal(saves.read(1),null);assert.equal(saves.read(3),null);
  const raw=JSON.parse(data.get('qala_barista_v1_slot2'));assert.deepEqual(Object.keys(raw).sort(),['at','progress'],'гости и стаканы не сохраняются');
  const got=saves.read(2).progress;assert.deepEqual(plain(got),plain(shift.p));
  const again=new Shift({seed:8,progress:got}),c=bot(again,orders);
  assert.equal(again.w.cups.length+again.w.guests.length+again.w.orders.length,0);
  const next=c.accept();assert.ok(next.no>got.history[0].base.no,'номера заказов продолжаются');assert.ok(!next.story);
  assert.equal(saves.read(2).progress.served,4,'игра после загрузки не меняет ячейку');
  saves.remove(2);assert.equal(saves.any(),false);
  // Сохранение перед историей № 47: после загрузки она начинается с начала.
  const story=new Shift({seed:3,progress:{...newProgress(),served:2}});let intro=false;for(let i=0;i<500&&!intro;i++){story.tick(.02);intro=story.drain().some(e=>e.type==='story-intro');}assert.ok(intro);
  // Испорченная запись и прежнее автосохранение.
  data.set('qala_barista_v1_slot3','{oops');assert.equal(saves.read(3),null);
  data.set('qala_barista_v1_slot3',JSON.stringify({at:1,progress:{served:'x',tips:-5,owned:{plant:true,evil:true},history:[{},null,{base:{no:45,guest:'student',channel:'desk',lines:[orders.line('americano')]}}]}}));
  assert.deepEqual([saves.read(3).progress.served,saves.read(3).progress.tips,Object.keys(saves.read(3).progress.owned),saves.read(3).progress.history.length],[0,0,['plant'],1]);
  data.clear();data.set('qala_barista_v1',JSON.stringify({v:1,progress:shift.p,world:{broken:true}}));
  saves.migrate();assert.equal(saves.read(1).progress.served,4);assert.equal(data.has('qala_barista_v1'),false);
});
