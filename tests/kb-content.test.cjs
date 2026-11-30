const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/study-content.js'),'utf8'),context);
const topics=context.window.KB,ids=new Set(topics.map(t=>t.id));
function strings(v){return typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];}
test('all rewritten topics have concise explanation, contrasting examples and frequent mistakes',()=>{
  assert.equal(topics.length,79);assert.equal(ids.size,topics.length);
  for(const topic of topics)for(const lang of ['ru','kz']){
    const t=topic[lang];for(const field of ['title','short','good','bad'])assert.ok(t[field]?.trim(),topic.id+': '+field);
    assert.ok(t.short.length<1300,topic.id+': overly long definition');assert.notEqual(t.good,t.bad,topic.id);
    assert.ok(t.mistakes.length>0);assert.doesNotMatch(t.short,/\|.*\|/);
  }
});
test('all student-facing internal links resolve to existing pages and knowledge topics',()=>{
  for(const value of strings(context.window.STUDY_CONTENT))for(const [,href]of value.matchAll(/\]\(([^)]+)\)/g)){
    if(/^https?:/.test(href))continue;
    const url=new URL(href,'https://school.invalid/kb.html');assert.ok(fs.existsSync(path.join(root,url.pathname.slice(1))),href);
    if(url.pathname==='/kb.html'&&url.hash)assert.ok(ids.has(url.hash.slice(1)),href);
    if(url.searchParams.has('version'))assert.ok(['1.0','1.5','2.0'].includes(url.searchParams.get('version')),href);
  }
  for(const t of topics)for(const lang of ['ru','kz'])for(const link of t[lang].links||[])assert.ok(ids.has(link.href.split('#')[1]),link.href);
});
test('practical tools explain actions instead of requiring an external registration',()=>{
  for(const t of topics.filter(t=>t.block==='toolkit'&&t.id!=='tool-software-map'))for(const lang of ['ru','kz']){
    assert.ok(t[lang].steps.length>=2,t.id);assert.ok(t[lang].steps.every(s=>s.trim()),t.id);
  }
});
test('templates make preparation and data optional and keep expected/actual results separate',()=>{
  for(const id of ['test-case','bug-report']){
    const t=topics.find(t=>t.id===id);
    assert.match(t.ru.template,/Предусловия: \(необязательно/);assert.match(t.ru.template,/Тестовые данные: \(необязательно/);
    assert.match(t.ru.template,/Ожидаемый результат/);assert.match(t.ru.template,/Фактический результат/);
    assert.match(t.kz.template,/Алғышарт: \(міндетті емес/);assert.match(t.kz.template,/Тест дерегі: \(міндетті емес/);
    assert.doesNotMatch(t.ru.template,/RU.*KZ/);
  }
});
test('published automation snippets and workbench presets compile in the real supported classroom language',async()=>{
  const {compile}=await import('../server/language.mjs');let checked=0;
  for(const t of topics)for(const lang of ['ru','kz'])if(t[lang].code){assert.ok(compile(t[lang].code).length,t.id);checked++;}
  assert.equal(checked,12);
  const workbenchSource=fs.readFileSync(path.join(root,'js/labs/workbench.js'),'utf8');
  const match=workbenchSource.match(/const examples=\[([\s\S]*?)\n  \];/);
  assert.ok(match,'examples array found in workbench.js');
  const examples=vm.runInNewContext(`[${match[1]}]`,{tr:(ru)=>ru});
  assert.equal(examples.length,10);
  for(const example of examples){
    assert.ok(example.title.trim());
    const compiled=compile(example.code);
    assert.equal(compiled.length,1,example.title);
  }
});
test('documented API bodies and cart IDs match the real teaching store',()=>{
  const {createStore}=require('../js/labs/store.js');const state={};
  const store=createStore({seed:[{id:3,price:1200,inStock:true,name:{ru:'Капучино',kz:'Капучино'}}],read:(k,f)=>state[k]??f,write:(k,v)=>state[k]=v});
  const body=topics.find(t=>t.id==='api-client').ru.requestBody;
  const result=store.handle({method:'POST',path:'/cart/items',body});assert.equal(result.status,201);
  assert.ok(result.body.items[0].id);assert.equal(result.body.items[0].itemId,undefined);
  const before=JSON.stringify(store.cartBody());
  assert.equal(store.handle({method:'POST',path:'/cart/items',body:JSON.stringify({productId:3,quantity:0,size:'M'})}).status,400);
  assert.equal(JSON.stringify(store.cartBody()),before);
  assert.equal(store.handle({method:'DELETE',path:'/cart/items/'+result.body.items[0].id}).status,204);
});
test('reset instructions distinguish local cart/price reset from account removal',()=>{
  const t=topics.find(t=>t.id==='api-client');assert.match(t.ru.steps.join(' '),/не удаляет аккаунты/);assert.match(t.kz.steps.join(' '),/аккаунт.*жоймайды/i);
});
test('test design topics explain every technique with tables and enough real examples',()=>{
  const data=context.window.STUDY_CONTENT,real=id=>(data.examples[id]||[]).slice(2);
  assert.ok(!ids.has('decision-table'),'«Сочетания условий» merged into design-techniques');
  for(const lang of ['ru','kz']){
    const eq=topics.find(t=>t.id==='eq-boundary')[lang].more,dt=topics.find(t=>t.id==='design-techniques')[lang].more;
    assert.ok((eq.match(/\n\|---/g)||[]).length>=2,'eq-boundary '+lang+': tables of invalid classes and real fields');
    assert.ok((dt.match(/\n\|---/g)||[]).length>=4,'design-techniques '+lang+': overview, decision table, transitions, pairwise');
    assert.match(dt,/Error guessing/,'design-techniques '+lang+': error guessing');
    assert.doesNotMatch(topics.find(t=>t.id==='principles')[lang].more,/пара 9|9-сабақ/);
  }
  assert.ok(real('eq-boundary').length>=8&&real('design-techniques').length>=10,'enough examples');
  for(let p=1;p<=7;p++)assert.ok(real('principles').filter(r=>r.ru[0].startsWith(`Принцип ${p} ·`)).length>=3,`principle ${p}: 3 examples`);
  for(const key of ['Таблица решений','Переходы','Попарное','По сценарию','Предугадывание'])assert.ok(real('design-techniques').filter(r=>r.ru[0].startsWith(key)).length>=2,key+': 2+ examples');
});
test('merged duplicate topics are gone and their old links redirect',()=>{
  const kb=fs.readFileSync(path.join(root,'js/kb.js'),'utf8');
  for(const [from,to] of [['decision-table','design-techniques'],['client-server','api-basics'],['api-first-request','api-client'],['tool-bugtracker','tracker'],['tool-youtrack','tool-jira']]){
    assert.ok(!ids.has(from)&&ids.has(to),from);assert.ok(kb.includes(`'${from}': '${to}'`),from+' redirect');
  }
  assert.ok(!('banks' in context.window.STUDY_CONTENT),'unused example banks removed');
});
test('topics of pairs 1–8 have a «Подробнее» section and at least 4 real examples',()=>{
  const data=context.window.STUDY_CONTENT;
  const early=topics.filter(t=>t.pairs.qa.some(n=>n<=8)||(!t.pairs.qa.length&&['k1','tools'].includes(t.block)));
  for(const t of early){
    for(const lang of ['ru','kz'])assert.ok(t[lang].more?.trim(),`${t.id} ${lang}: «Подробнее»`);
    assert.ok((data.examples[t.id]||[]).length-2>=4,`${t.id}: 4+ examples`);
  }
});
